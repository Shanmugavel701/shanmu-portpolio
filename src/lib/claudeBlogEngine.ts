import { BlogPost } from "./blogStorage";

/**
 * TypeScript browser port of AgriciDaniel/claude-blog:
 * - 5-category 100-point Quality & SEO/GEO/E-E-A-T rubric
 * - AI Citation Readiness scoring (AI Overview 40%, Perplexity 35%, ChatGPT 25%)
 * - Two-tier AI-Slop & Prose Hygiene linter + 1-click cleaner
 * - 12 Answer-First Blog Writing Studio templates & block generators
 */

export type ClaudeContentType =
  | "how-to-guide"
  | "listicle"
  | "case-study"
  | "comparison"
  | "pillar-page"
  | "product-review"
  | "thought-leadership"
  | "roundup"
  | "tutorial"
  | "news-analysis"
  | "data-research"
  | "faq-knowledge";

export type QualityPriority = "critical" | "high" | "medium" | "low";

export interface ClaudeCategoryScore {
  id: "contentQuality" | "seoOptimization" | "eeatSignals" | "technicalElements" | "aiCitationReadiness";
  label: string;
  score: number;
  maxScore: number;
  percent: number;
  summary: string;
}

export interface ClaudeQualityIssue {
  id: string;
  category: ClaudeCategoryScore["id"];
  priority: QualityPriority;
  title: string;
  detail: string;
  fixHint: string;
  passed: boolean;
}

export interface AiCitationEngineBreakdown {
  overall: number;
  aiOverview: { score: number; label: string; strength: string };
  perplexity: { score: number; label: string; strength: string };
  chatgpt: { score: number; label: string; strength: string };
}

export interface ProseHygieneReport {
  emDashCount: number;
  enDashCount: number;
  doubleHyphenCount: number;
  totalPunctuationIssues: number;
  aiPhrasesFound: { phrase: string; count: number }[];
  triggerWordsFound: { word: string; count: number }[];
  transitionWordCount: number;
  cleanScore: number; // 0-100
}

export interface ClaudeBlogAnalysisResult {
  overallScore: number; // 0-100
  band: "Exceptional" | "Strong" | "Acceptable" | "Below Standard" | "Rewrite";
  passesQualityFloor: boolean; // >= 70
  passesDeliveryGate: boolean; // >= 90 and zero critical issues
  fleschReadingEase: number;
  readabilityLabel: string;
  avgSentenceWords: number;
  longParagraphsCount: number;
  passiveHeadingViolations: number;
  categories: ClaudeCategoryScore[];
  issues: ClaudeQualityIssue[];
  aiCitation: AiCitationEngineBreakdown;
  proseHygiene: ProseHygieneReport;
  criticalCount: number;
  highCount: number;
  detectedTemplate: ClaudeContentType;
  targetWordRange: [number, number];
}

// =========================================================================
// Lexicons ported from AgriciDaniel/claude-blog (scripts/analyze_blog.py)
// =========================================================================

export const AI_PHRASES: string[] = [
  "in today's digital landscape",
  "it's important to note",
  "in conclusion",
  "dive into",
  "deep dive",
  "game-changer",
  "navigate the landscape",
  "revolutionize",
  "leverage",
  "comprehensive guide",
  "in the ever-evolving",
  "in the ever-evolving world of",
  "seamlessly",
  "seamless integration",
  "cutting-edge",
  "harness the power",
  "harness the power of",
  "at its core",
  "rich tapestry",
  "empower",
  "state-of-the-art",
];

export const AI_TRIGGER_WORDS: string[] = [
  "delve",
  "tapestry",
  "multifaceted",
  "testament",
  "pivotal",
  "robust",
  "cutting-edge",
  "furthermore",
  "indeed",
  "moreover",
  "utilize",
  "leverage",
  "comprehensive",
  "landscape",
  "crucial",
  "foster",
  "illuminate",
  "underscore",
  "embark",
  "endeavor",
  "facilitate",
  "paramount",
  "nuanced",
  "intricate",
  "meticulous",
  "realm",
];

export const TRANSITION_WORDS: string[] = [
  "however",
  "therefore",
  "furthermore",
  "moreover",
  "additionally",
  "consequently",
  "nevertheless",
  "meanwhile",
  "similarly",
  "likewise",
  "nonetheless",
  "accordingly",
  "subsequently",
  "hence",
  "thus",
  "in contrast",
  "on the other hand",
  "for example",
  "for instance",
  "in addition",
  "as a result",
  "in other words",
  "that said",
  "in particular",
  "specifically",
  "alternatively",
  "conversely",
  "in fact",
  "notably",
  "importantly",
  "significantly",
];

export const TIER1_DOMAINS: string[] = [
  "nature.com",
  "science.org",
  ".gov",
  ".edu",
  "who.int",
  "nih.gov",
  "cdc.gov",
  "bls.gov",
  "census.gov",
  "europa.eu",
  "un.org",
  "ieee.org",
  "acm.org",
  "arxiv.org",
  "developers.google.com",
  "w3.org",
  "ietf.org",
  "iso.org",
  "oecd.org",
  "worldbank.org",
];

export const TIER2_DOMAINS: string[] = [
  "reuters.com",
  "apnews.com",
  "bbc.com",
  "nytimes.com",
  "economist.com",
  "forbes.com",
  "hbr.org",
  "mckinsey.com",
  "gartner.com",
  "statista.com",
  "pewresearch.org",
  "gallup.com",
  "ahrefs.com",
  "sparktoro.com",
  "seerinteractive.com",
  "brightedge.com",
  "semrush.com",
  "moz.com",
];

const TEMPLATE_WORD_RANGES: Record<ClaudeContentType, [number, number]> = {
  "how-to-guide": [1200, 2800],
  listicle: [1200, 2500],
  "case-study": [1200, 2800],
  comparison: [1200, 2500],
  "pillar-page": [2200, 4500],
  "product-review": [1000, 2200],
  "thought-leadership": [800, 1800],
  roundup: [1000, 2200],
  tutorial: [1200, 2800],
  "news-analysis": [600, 1200],
  "data-research": [1200, 3000],
  "faq-knowledge": [900, 2200],
};

// =========================================================================
// Text / HTML Parsing Helpers
// =========================================================================

function stripHtmlTags(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!cleaned) return 0;
  if (cleaned.length <= 3) return 1;
  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export function computeFleschReadingEase(text: string): {
  score: number;
  avgSentenceWords: number;
  label: string;
} {
  const words = text.split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w));
  if (words.length < 15) {
    return { score: 0, avgSentenceWords: 0, label: "Too Short" };
  }
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = Math.max(1, sentences.length);
  const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);

  const avgSentenceWords = words.length / sentenceCount;
  const avgSyllablesPerWord = totalSyllables / words.length;
  const raw = 206.835 - 1.015 * avgSentenceWords - 84.6 * avgSyllablesPerWord;
  const score = Math.max(0, Math.min(100, Math.round(raw)));

  let label = "Difficult";
  if (score >= 70) label = "Easy / Conversational";
  else if (score >= 60) label = "Optimal (Target 60-70)";
  else if (score >= 50) label = "Acceptable (Plain English)";
  else if (score >= 35) label = "Dense / Academic";

  return { score, avgSentenceWords: Number(avgSentenceWords.toFixed(1)), label };
}

export function detectTemplateFromTitle(title: string): ClaudeContentType {
  const t = title.toLowerCase();
  if (/^\d+\s+|top\s+\d+|best\s+\d+|\d+\s+ways|\d+\s+tools/.test(t)) return "listicle";
  if (/\bvs\.?\b|versus|compared|comparison|alternative to/.test(t)) return "comparison";
  if (/case study|results|how we\s+\w+/.test(t)) return "case-study";
  if (/review|hands-on|tested/.test(t)) return "product-review";
  if (/tutorial|walkthrough|build\s+a|implement\s+/.test(t)) return "tutorial";
  if (/complete guide|everything about|ultimate guide|pillar/.test(t)) return "pillar-page";
  if (/how to|guide to|steps to/.test(t)) return "how-to-guide";
  if (/faq|questions about|answers to/.test(t)) return "faq-knowledge";
  if (/survey|study|benchmark|research|we analyzed/.test(t)) return "data-research";
  if (/update|announcement|released|news/.test(t)) return "news-analysis";
  if (/roundup|experts|perspectives/.test(t)) return "roundup";
  return "how-to-guide";
}

// =========================================================================
// Prose Hygiene & Two-Tier AI-Slop Linter + Auto-Cleaner
// =========================================================================

export function lintProseAndAiSlop(html: string): ProseHygieneReport {
  const plain = stripHtmlTags(html || "");
  const lower = plain.toLowerCase();

  const emDashCount = (plain.match(/\u2014/g) || []).length;
  const enDashCount = (plain.match(/\u2013/g) || []).length;
  const doubleHyphenCount = (plain.match(/\s--\s/g) || []).length;
  const totalPunctuationIssues = emDashCount + enDashCount + doubleHyphenCount;

  const aiPhrasesFound: { phrase: string; count: number }[] = [];
  for (const phrase of AI_PHRASES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = lower.match(new RegExp(`\\b${escaped}\\b`, "gi"));
    if (matches && matches.length > 0) {
      aiPhrasesFound.push({ phrase, count: matches.length });
    }
  }

  const triggerWordsFound: { word: string; count: number }[] = [];
  for (const word of AI_TRIGGER_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = lower.match(new RegExp(`\\b${escaped}\\b`, "gi"));
    if (matches && matches.length > 0) {
      triggerWordsFound.push({ word, count: matches.length });
    }
  }

  let transitionWordCount = 0;
  for (const tw of TRANSITION_WORDS) {
    const escaped = tw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = lower.match(new RegExp(`\\b${escaped}\\b`, "gi"));
    if (matches) transitionWordCount += matches.length;
  }

  const totalAiFlags =
    aiPhrasesFound.reduce((a, b) => a + b.count, 0) +
    Math.floor(triggerWordsFound.reduce((a, b) => a + b.count, 0) / 2);

  const penalty = Math.min(100, totalPunctuationIssues * 8 + totalAiFlags * 6);
  const cleanScore = Math.max(0, 100 - penalty);

  return {
    emDashCount,
    enDashCount,
    doubleHyphenCount,
    totalPunctuationIssues,
    aiPhrasesFound,
    triggerWordsFound,
    transitionWordCount,
    cleanScore,
  };
}

/**
 * Strips claude-blog forbidden prose punctuation (em-dash, en-dash, ASCII double hyphens)
 * safely inside text nodes without altering HTML tags or attributes.
 */
export function cleanProseHygiene(html: string): {
  cleanedHtml: string;
  replacementsCount: number;
} {
  let replacementsCount = 0;

  // Replace only outside HTML tag markers <...>
  const cleanedHtml = (html || "").replace(/(<[^>]+>)|([^<]+)/g, (full, tag, textPart) => {
    if (tag) return tag;
    if (!textPart) return full;

    let updatedText = textPart;
    const emMatches = updatedText.match(/\s*\u2014\s*/g);
    if (emMatches) {
      replacementsCount += emMatches.length;
      updatedText = updatedText.replace(/\s*\u2014\s*/g, ", ");
    }
    const enMatches = updatedText.match(/\s*\u2013\s*/g);
    if (enMatches) {
      replacementsCount += enMatches.length;
      updatedText = updatedText.replace(/\s*\u2013\s*/g, "-");
    }
    const doubleHyphenMatches = updatedText.match(/\s--\s/g);
    if (doubleHyphenMatches) {
      replacementsCount += doubleHyphenMatches.length;
      updatedText = updatedText.replace(/\s--\s/g, ", ");
    }
    return updatedText;
  });

  return { cleanedHtml, replacementsCount };
}

// =========================================================================
// Main 5-Category 100-Point Analyzer + AI Citation Readiness Scorer
// =========================================================================

export function analyzeClaudeBlogQuality(
  post: BlogPost,
  customFocusKeyword?: string,
  templateOverride?: ClaudeContentType
): ClaudeBlogAnalysisResult {
  const html = post.content || "";
  const plain = stripHtmlTags(html);
  const words = plain.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lowerPlain = plain.toLowerCase();

  const focusKeyword = (
    customFocusKeyword ||
    post.tags?.[0] ||
    post.category ||
    ""
  ).trim();
  const detectedTemplate = templateOverride || detectTemplateFromTitle(post.title || "");
  const targetWordRange = TEMPLATE_WORD_RANGES[detectedTemplate] || [1200, 3000];

  const { score: fleschScore, avgSentenceWords, label: readabilityLabel } =
    computeFleschReadingEase(plain);
  const proseHygiene = lintProseAndAiSlop(html);

  // Extract structure metrics
  const headingsMatches = Array.from(html.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi));
  const headingLevels = headingsMatches.map((m) => Number(m[1]));
  const headingTexts = headingsMatches.map((m) => stripHtmlTags(m[2] || ""));
  const h2Count = headingLevels.filter((l) => l === 2).length;
  const h3Count = headingLevels.filter((l) => l === 3).length;
  const h1Count = headingLevels.filter((l) => l === 1).length;

  // Check heading hierarchy skips (e.g., H1 -> H3 without H2, or H2 -> H4)
  let headingSkips = 0;
  let prevLevel = 1; // post H1 is template title
  for (const lvl of headingLevels) {
    if (lvl - prevLevel > 1) headingSkips++;
    prevLevel = lvl;
  }
  const hierarchyClean = headingSkips === 0 && h2Count >= 2;

  // Paragraphs count & length check (40-80 words optimal)
  const paragraphs = Array.from(html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)).map((m) =>
    stripHtmlTags(m[1] || "").trim()
  );
  const nonEmptyParagraphs = paragraphs.filter((p) => p.length > 0);
  const longParagraphsCount = nonEmptyParagraphs.filter(
    (p) => p.split(/\s+/).filter(Boolean).length > 110
  ).length;

  // Links & Citations
  const anchorMatches = Array.from(html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi));
  let internalLinksCount = 0;
  let externalLinksCount = 0;
  let tier1Sources = 0;
  let tier2Sources = 0;
  const uniqueExtDomains = new Set<string>();

  for (const m of anchorMatches) {
    const href = (m[1] || "").trim().toLowerCase();
    if (!href || href.startsWith("#")) continue;
    if (href.startsWith("/") || href.includes("velzx.com") || href.includes("shanmu")) {
      internalLinksCount++;
    } else if (href.startsWith("http")) {
      externalLinksCount++;
      try {
        const hostname = new URL(href).hostname.replace(/^www\./, "");
        uniqueExtDomains.add(hostname);
        if (TIER1_DOMAINS.some((d) => hostname.endsWith(d))) tier1Sources++;
        else if (TIER2_DOMAINS.some((d) => hostname.endsWith(d))) tier2Sources++;
      } catch {
        // ignore invalid url
      }
    }
  }

  // Quantitative stats & citations
  const statMatches = plain.match(/\b\d+(?:\.\d+)?%|\₹[\d,]+|\$[\d,]+|\b\d+(?:,\d{3})+\b/g) || [];
  const totalStats = statMatches.length;

  // Engagement structures
  const tableCount = (html.match(/<table[\s>]/gi) || []).length;
  const hasThead = /<thead[\s>]/i.test(html) || /<th[\s>]/i.test(html);
  const listCount = (html.match(/<(?:ul|ol)[\s>]/gi) || []).length;
  const listItemCount = (html.match(/<li[\s>]/gi) || []).length;
  const blockquoteCount = (html.match(/<blockquote[\s>]/gi) || []).length;
  const codeBlockCount = (html.match(/<pre[\s>]/gi) || []).length;
  const hasKeyTakeaways =
    /key takeaways|tl;dr|quick summary|short answer|executive summary/i.test(lowerPlain);
  const hasFaqSection =
    /\bfaq\b|frequently asked questions/i.test(lowerPlain) ||
    headingTexts.filter((h) => h.trim().endsWith("?")).length >= 2;
  const firstParagraphWords = (nonEmptyParagraphs[0] || "").split(/\s+/).filter(Boolean).length;
  const hasAnswerFirstOpener =
    nonEmptyParagraphs.length >= 1 &&
    firstParagraphWords >= 18 &&
    firstParagraphWords <= 95;
  const hasExamples = /\b(for example|for instance|case study|benchmark|in our test)\b/i.test(
    lowerPlain
  );

  // Images & WebP signals
  const imgTags = Array.from(html.matchAll(/<img([^>]*)>/gi));
  const imagesMissingAlt = imgTags.filter((m) => {
    const attrs = m[1] || "";
    return !/alt\s*=\s*["'][^"']+["']/i.test(attrs);
  }).length;
  const webpImagesCount =
    imgTags.filter((m) => /\.webp/i.test(m[1] || "")).length +
    (/\.webp/i.test(post.coverImage || "") ? 1 : 0);
  const totalMedia = imgTags.length + (post.coverImage ? 1 : 0);

  // =========================================================================
  // 1. Content Quality (30 pts)
  // =========================================================================
  let depthPts = 0;
  if (wordCount >= targetWordRange[0]) depthPts = 7;
  else if (wordCount >= 750) depthPts = 5;
  else if (wordCount >= 400) depthPts = 3;
  else if (wordCount >= 150) depthPts = 1;

  let readPts = 0;
  if (fleschScore >= 60 && fleschScore <= 75) readPts = 7;
  else if (fleschScore >= 50 && fleschScore < 85) readPts = 5;
  else if (fleschScore >= 35) readPts = 3;

  const originalityPts =
    (hasExamples ? 2 : 0) +
    (totalStats >= 3 ? 2 : totalStats >= 1 ? 1 : 0) +
    (proseHygiene.aiPhrasesFound.length === 0 ? 1 : 0);

  const structurePts =
    (nonEmptyParagraphs.length >= 4 && longParagraphsCount === 0 ? 2 : longParagraphsCount <= 1 ? 1 : 0) +
    (h2Count >= 3 ? 2 : h2Count >= 1 ? 1 : 0);

  const engagementPts = Math.min(
    4,
    (hasKeyTakeaways ? 2 : 0) +
      (listItemCount >= 3 ? 1 : 0) +
      (blockquoteCount > 0 || tableCount > 0 || codeBlockCount > 0 ? 1 : 0)
  );

  const grammarPts = Math.min(
    3,
    (proseHygiene.transitionWordCount >= 4 ? 1 : 0) +
      (proseHygiene.totalPunctuationIssues === 0 ? 1 : 0) +
      (proseHygiene.triggerWordsFound.length <= 2 ? 1 : 0)
  );

  const contentQualityScore = Math.min(
    30,
    depthPts + readPts + originalityPts + structurePts + engagementPts + grammarPts
  );

  // =========================================================================
  // 2. SEO Optimization (25 pts)
  // =========================================================================
  const headingHierarchyPts = hierarchyClean ? 5 : h2Count >= 1 ? 3 : 0;

  const titleStr = (post.seoTitle || post.title || "").trim();
  const titlePts =
    titleStr.length >= 35 && titleStr.length <= 65
      ? 4
      : titleStr.length >= 20
      ? 2
      : 0;

  const kwLower = focusKeyword.toLowerCase();
  const semanticPts =
    kwLower &&
    lowerPlain.slice(0, 500).includes(kwLower) &&
    headingTexts.some((h) => h.toLowerCase().includes(kwLower))
      ? 4
      : kwLower && lowerPlain.includes(kwLower)
      ? 2
      : 0;

  const internalPts =
    internalLinksCount >= 3 && internalLinksCount <= 10
      ? 4
      : internalLinksCount >= 1
      ? 2
      : 0;

  const slugStr = (post.slug || "").trim();
  const slugValid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugStr) && slugStr.length <= 65;
  const slugPts = slugValid ? 3 : slugStr.length > 0 ? 1 : 0;

  const metaDesc = (post.seoDescription || post.excerpt || "").trim();
  const metaPts =
    metaDesc.length >= 120 && metaDesc.length <= 165
      ? 3
      : metaDesc.length >= 60
      ? 1
      : 0;

  const externalPts =
    externalLinksCount >= 2 ? 2 : externalLinksCount >= 1 ? 1 : 0;

  const seoOptimizationScore = Math.min(
    25,
    headingHierarchyPts +
      titlePts +
      semanticPts +
      internalPts +
      slugPts +
      metaPts +
      externalPts
  );

  // =========================================================================
  // 3. E-E-A-T Signals (15 pts)
  // =========================================================================
  const authorPts = post.author?.name ? 4 : 0;
  const citationPts = Math.min(
    4,
    externalLinksCount >= 3 ? 3 : externalLinksCount >= 1 ? 2 : 0 + (tier1Sources + tier2Sources > 0 ? 1 : 0)
  );
  const trustPts =
    (post.publishedAt ? 2 : 0) + (post.author?.avatar ? 1 : 0) + (post.category ? 1 : 0);
  const evidencePts =
    (totalStats >= 2 ? 2 : totalStats >= 1 ? 1 : 0) + (hasExamples ? 1 : 0);

  const eeatScore = Math.min(15, authorPts + citationPts + trustPts + evidencePts);

  // =========================================================================
  // 4. Technical Elements (15 pts)
  // =========================================================================
  const schemaPts =
    (titleStr.length > 0 && metaDesc.length > 0 ? 2 : 1) +
    (hasFaqSection || Boolean(post.publishedAt) ? 2 : 0);
  const mediaPts =
    totalMedia > 0 && imagesMissingAlt === 0
      ? webpImagesCount > 0
        ? 3
        : 2
      : totalMedia > 0
      ? 1
      : 0;
  const structuredHtmlPts = tableCount > 0 || listCount >= 2 ? 2 : listCount >= 1 ? 1 : 0;
  const speedSignalsPts = totalMedia > 0 && webpImagesCount >= 1 ? 2 : 1;
  const mobilePacingPts = longParagraphsCount === 0 && nonEmptyParagraphs.length >= 3 ? 2 : 1;
  const ogSocialPts = post.coverImage && titleStr && metaDesc ? 2 : 1;

  const technicalScore = Math.min(
    15,
    schemaPts + mediaPts + structuredHtmlPts + speedSignalsPts + mobilePacingPts + ogSocialPts
  );

  // =========================================================================
  // 5. AI Citation Readiness / GEO (15 pts)
  // =========================================================================
  const selfContainedSections = Math.min(h2Count, 4);
  const citableEvidencePts =
    (totalStats >= 3 ? 2 : totalStats >= 1 ? 1 : 0) + (externalLinksCount >= 2 ? 2 : externalLinksCount >= 1 ? 1 : 0);
  const purposePts = hasAnswerFirstOpener ? 3 : wordCount >= 100 ? 1 : 0;
  const entityPts =
    (post.tags?.length >= 2 ? 1 : 0) +
    (/\bis\b|\brefers to\b|\bmeans\b|\bdefined as\b/i.test(lowerPlain) ? 2 : 1);
  const extractablePts =
    (hasThead && tableCount > 0 ? 2 : tableCount > 0 || listCount >= 2 ? 1 : 0) +
    (selfContainedSections >= 2 ? 1 : 0);
  const crawlerPts = 2; // SSR TanStack Start route & clean canonical

  const aiCitationScore = Math.min(
    15,
    citableEvidencePts + purposePts + entityPts + extractablePts + crawlerPts
  );

  const categories: ClaudeCategoryScore[] = [
    {
      id: "contentQuality",
      label: "Content Quality",
      score: contentQualityScore,
      maxScore: 30,
      percent: Math.round((contentQualityScore / 30) * 100),
      summary: `${wordCount} words • Flesch ${fleschScore} • ${h2Count} H2 sections`,
    },
    {
      id: "seoOptimization",
      label: "SEO Optimization",
      score: seoOptimizationScore,
      maxScore: 25,
      percent: Math.round((seoOptimizationScore / 25) * 100),
      summary: `H-hierarchy ${hierarchyClean ? "clean" : "needs H2"} • ${internalLinksCount} internal links`,
    },
    {
      id: "eeatSignals",
      label: "E-E-A-T Signals",
      score: eeatScore,
      maxScore: 15,
      percent: Math.round((eeatScore / 15) * 100),
      summary: `${externalLinksCount} external refs • ${totalStats} quantitative stats`,
    },
    {
      id: "technicalElements",
      label: "Technical & Schema",
      score: technicalScore,
      maxScore: 15,
      percent: Math.round((technicalScore / 15) * 100),
      summary: `${imagesMissingAlt} missing alt • ${webpImagesCount} WebP visual(s)`,
    },
    {
      id: "aiCitationReadiness",
      label: "AI Citation / GEO",
      score: aiCitationScore,
      maxScore: 15,
      percent: Math.round((aiCitationScore / 15) * 100),
      summary: `${tableCount} tables • Answer-First ${hasAnswerFirstOpener ? "Yes" : "No"}`,
    },
  ];

  const overallScore =
    contentQualityScore + seoOptimizationScore + eeatScore + technicalScore + aiCitationScore;

  let band: ClaudeBlogAnalysisResult["band"] = "Rewrite";
  if (overallScore >= 90) band = "Exceptional";
  else if (overallScore >= 80) band = "Strong";
  else if (overallScore >= 70) band = "Acceptable";
  else if (overallScore >= 60) band = "Below Standard";

  // =========================================================================
  // AI Citation Engine Breakdown (ai_citation_score.py weights: 40/35/25)
  // =========================================================================
  const aiOverviewScore = Math.min(
    100,
    Math.round(
      (citableEvidencePts / 4) * 25 +
        (purposePts / 3) * 20 +
        ((selfContainedSections / 4) * 20) +
        (schemaPts / 4) * 15 +
        10 + // crawlability
        (totalMedia > 0 && imagesMissingAlt === 0 ? 10 : 4)
    )
  );

  const perplexityScore = Math.min(
    100,
    Math.round(
      Math.min(30, externalLinksCount * 10) +
        Math.min(25, tier1Sources * 14 + tier2Sources * 7 + (externalLinksCount > 0 ? 8 : 0)) +
        Math.min(25, totalStats >= 4 ? 25 : totalStats * 7) +
        Math.min(10, uniqueExtDomains.size * 4) +
        (hasExamples ? 10 : 4)
    )
  );

  const chatgptScore = Math.min(
    100,
    Math.round(
      Math.min(25, externalLinksCount * 8 + (totalStats > 0 ? 5 : 0)) +
        (hasAnswerFirstOpener ? 15 : 6) +
        (hierarchyClean ? 5 : 2) +
        Math.min(20, selfContainedSections * 5 + (hasExamples ? 4 : 0)) +
        (entityPts * 5) +
        Math.min(10, (tableCount > 0 ? 5 : 0) + (listItemCount >= 3 ? 5 : 2)) +
        10
    )
  );

  const aiOverall = Math.round(
    aiOverviewScore * 0.4 + perplexityScore * 0.35 + chatgptScore * 0.25
  );

  const aiCitation: AiCitationEngineBreakdown = {
    overall: aiOverall,
    aiOverview: {
      score: aiOverviewScore,
      label: "Google AI Overview (40%)",
      strength: aiOverviewScore >= 75 ? "Citation Ready" : "Needs Answer-First & Schema",
    },
    perplexity: {
      score: perplexityScore,
      label: "Perplexity Search (35%)",
      strength: perplexityScore >= 75 ? "Strong Sources" : "Add Tier 1-2 External Refs & Stats",
    },
    chatgpt: {
      score: chatgptScore,
      label: "ChatGPT Search (25%)",
      strength: chatgptScore >= 75 ? "Well Structured" : "Add Tables / Entity Definitions",
    },
  };

  // =========================================================================
  // Prioritized Actionable Issues (Critical / High / Medium / Low)
  // =========================================================================
  const issues: ClaudeQualityIssue[] = [
    {
      id: "cb-word-depth",
      category: "contentQuality",
      priority: wordCount < 350 ? "critical" : wordCount < targetWordRange[0] ? "medium" : "low",
      title: `Content Depth (${wordCount} / ${targetWordRange[0]}+ words for ${detectedTemplate})`,
      detail:
        wordCount >= targetWordRange[0]
          ? "Article meets recommended comprehensive depth for search intent."
          : `Target at least ${targetWordRange[0]} words to outperform shallow competitors.`,
      fixHint: "Insert an Answer-First Outline or expand subtopics with real metrics & steps.",
      passed: wordCount >= targetWordRange[0],
    },
    {
      id: "cb-answer-first",
      category: "aiCitationReadiness",
      priority: !hasAnswerFirstOpener ? "critical" : "low",
      title: "Answer-First Opening (GEO Readiness)",
      detail: hasAnswerFirstOpener
        ? "Strong opening paragraph gives immediate direct answer within 20-95 words."
        : "Missing concise Answer-First opening paragraph needed for Google AI Overview snippets.",
      fixHint: "Start with a direct 40-75 word answer before background story.",
      passed: hasAnswerFirstOpener,
    },
    {
      id: "cb-key-takeaways",
      category: "contentQuality",
      priority: !hasKeyTakeaways ? "high" : "low",
      title: "Key Takeaways / TL;DR Summary Box",
      detail: hasKeyTakeaways
        ? "Summary / Key Takeaways block detected for rapid reader scanning."
        : "No Key Takeaways or Short Answer box detected near top of article.",
      fixHint: "Use 'Insert Key Takeaways Box' in Writing Studio.",
      passed: hasKeyTakeaways,
    },
    {
      id: "cb-heading-hierarchy",
      category: "seoOptimization",
      priority: headingSkips > 0 || h2Count < 2 ? "critical" : "low",
      title: "Heading Hierarchy (H2 -> H3 Scannability)",
      detail:
        hierarchyClean
          ? `${h2Count} H2 and ${h3Count} H3 tags in clean hierarchical order.`
          : `${headingSkips > 0 ? "Detected skipped heading level. " : ""}${h2Count} H2 headings (target >= 2).`,
      fixHint: `Ensure clean H2 sections without jumping directly from ${h1Count > 0 ? "H1" : "H2"} to H4.`,
      passed: hierarchyClean,
    },
    {
      id: "cb-readability",
      category: "contentQuality",
      priority: fleschScore > 0 && fleschScore < 45 ? "high" : "medium",
      title: `Flesch Readability (${fleschScore}/100 - ${readabilityLabel})`,
      detail: `Average sentence length is ${avgSentenceWords} words; ${longParagraphsCount} oversized paragraph(s) > 110 words.`,
      fixHint: "Aim for Flesch 60-70 with 40-80 word paragraphs and clear transitions.",
      passed: fleschScore >= 55 && longParagraphsCount === 0,
    },
    {
      id: "cb-prose-slop",
      category: "contentQuality",
      priority: proseHygiene.totalPunctuationIssues > 0 || proseHygiene.aiPhrasesFound.length >= 2 ? "high" : "low",
      title: "AI-Slop & Prose Hygiene Check",
      detail:
        proseHygiene.totalPunctuationIssues === 0 && proseHygiene.aiPhrasesFound.length === 0
          ? "Zero em/en-dash violations and zero AI cliché phrases detected."
          : `Found ${proseHygiene.totalPunctuationIssues} dash violations (—/–/--) and ${proseHygiene.aiPhrasesFound.length} AI cliché phrase(s).`,
      fixHint: "Click 'Clean Prose Hygiene' to automatically remove forbidden dashes.",
      passed: proseHygiene.totalPunctuationIssues === 0 && proseHygiene.aiPhrasesFound.length === 0,
    },
    {
      id: "cb-external-citations",
      category: "eeatSignals",
      priority: externalLinksCount === 0 ? "high" : "medium",
      title: `External Authority Citations & Stats (${externalLinksCount} links, ${totalStats} stats)`,
      detail:
        externalLinksCount >= 2 && totalStats >= 2
          ? `Includes ${externalLinksCount} external citations (${tier1Sources + tier2Sources} high-authority) & ${totalStats} numbers.`
          : "Perplexity and E-E-A-T favor articles backed by verifiable stats and 2+ external sources.",
      fixHint: "Link key industry claims to authoritative documentation or research studies.",
      passed: externalLinksCount >= 2 && totalStats >= 2,
    },
    {
      id: "cb-structured-data",
      category: "aiCitationReadiness",
      priority: tableCount === 0 && !hasFaqSection ? "medium" : "low",
      title: "Extractable Tables & FAQ Structure",
      detail:
        tableCount > 0 || hasFaqSection
          ? `Detected ${tableCount} comparison/data table(s) and ${hasFaqSection ? "FAQ block" : "structured lists"}.`
          : "No HTML comparison tables or FAQ Q&A block detected for AI snippet extraction.",
      fixHint: "Insert a Comparison Table or FAQ Schema Block from the Writing Studio.",
      passed: tableCount > 0 && hasFaqSection,
    },
    {
      id: "cb-internal-links",
      category: "seoOptimization",
      priority: internalLinksCount < 2 ? "high" : "low",
      title: `Internal Cluster Linking (${internalLinksCount} internal links)`,
      detail:
        internalLinksCount >= 3
          ? "Strong topic-cluster internal linking signals."
          : "Target 3-8 internal links to related services, tools, or other blog guides.",
      fixHint: "Add contextual links to /services, /tools, or related /blog/... posts.",
      passed: internalLinksCount >= 3,
    },
    {
      id: "cb-media-alt",
      category: "technicalElements",
      priority: imagesMissingAlt > 0 || totalMedia === 0 ? "critical" : "low",
      title: "WebP Media & Descriptive Alt Attributes",
      detail:
        totalMedia > 0 && imagesMissingAlt === 0
          ? `${totalMedia} visual(s) with complete alt text (${webpImagesCount} WebP).`
          : `${totalMedia === 0 ? "No cover/body image set. " : ""}${imagesMissingAlt} image(s) missing descriptive alt text.`,
      fixHint: "Upload images via our auto-WebP optimizer and ensure every image has alt text.",
      passed: totalMedia > 0 && imagesMissingAlt === 0,
    },
  ];

  const criticalCount = issues.filter((i) => !i.passed && i.priority === "critical").length;
  const highCount = issues.filter((i) => !i.passed && i.priority === "high").length;

  return {
    overallScore,
    band,
    passesQualityFloor: overallScore >= 70,
    passesDeliveryGate: overallScore >= 90 && criticalCount === 0,
    fleschReadingEase: fleschScore,
    readabilityLabel,
    avgSentenceWords,
    longParagraphsCount,
    passiveHeadingViolations: proseHygiene.triggerWordsFound.length,
    categories,
    issues,
    aiCitation,
    proseHygiene,
    criticalCount,
    highCount,
    detectedTemplate,
    targetWordRange,
  };
}

// =========================================================================
// 12 claude-blog Templates & TipTap-Ready Block Generators
// =========================================================================

export interface ClaudeTemplateDef {
  id: ClaudeContentType;
  name: string;
  intent: string;
  wordTarget: string;
  sectionsCount: number;
}

export const CLAUDE_BLOG_TEMPLATES: ClaudeTemplateDef[] = [
  { id: "how-to-guide", name: "How-To Guide", intent: "Step-by-step actionable execution", wordTarget: "1,200 - 2,800 words", sectionsCount: 6 },
  { id: "listicle", name: "Listicle / Top Picks", intent: "Curated comparisons & best-of tools", wordTarget: "1,200 - 2,500 words", sectionsCount: 7 },
  { id: "case-study", name: "Client Case Study", intent: "E-E-A-T proof with before/after metrics", wordTarget: "1,200 - 2,800 words", sectionsCount: 6 },
  { id: "comparison", name: "X vs Y Comparison", intent: "Commercial evaluation & decision matrix", wordTarget: "1,200 - 2,500 words", sectionsCount: 7 },
  { id: "pillar-page", name: "Topic Pillar Hub", intent: "Authoritative deep hub linking cluster posts", wordTarget: "2,200 - 4,500 words", sectionsCount: 9 },
  { id: "product-review", name: "Hands-On Review", intent: "Tested verdict, benchmarks, pros & cons", wordTarget: "1,000 - 2,200 words", sectionsCount: 7 },
  { id: "thought-leadership", name: "Thought Leadership", intent: "Practitioner perspective & industry shifts", wordTarget: "800 - 1,800 words", sectionsCount: 6 },
  { id: "roundup", name: "Expert Roundup", intent: "Multi-source synthesis & trend insights", wordTarget: "1,000 - 2,200 words", sectionsCount: 6 },
  { id: "tutorial", name: "Technical Tutorial", intent: "Code implementation & troubleshooting", wordTarget: "1,200 - 2,800 words", sectionsCount: 6 },
  { id: "news-analysis", name: "News & Update Brief", intent: "Fast timely impact analysis", wordTarget: "600 - 1,200 words", sectionsCount: 5 },
  { id: "data-research", name: "Original Data Study", intent: "Proprietary benchmarks & citations", wordTarget: "1,200 - 3,000 words", sectionsCount: 7 },
  { id: "faq-knowledge", name: "FAQ Knowledge Base", intent: "Comprehensive categorized Q&A", wordTarget: "900 - 2,200 words", sectionsCount: 6 },
];

export function buildKeyTakeawaysHtml(topic: string, keyword: string): string {
  const focus = keyword || topic || "this topic";
  return `<blockquote><p><strong>Key Takeaways:</strong></p><ul><li><strong>Direct Answer:</strong> Understanding ${focus} saves teams measurable implementation time and eliminates guesswork.</li><li><strong>Core Strategy:</strong> Prioritize measurable benchmarks, clean architecture, and repeatable execution workflows.</li><li><strong>Next Step:</strong> Follow the structured framework below and verify results against real production metrics.</li></ul></blockquote><p></p>`;
}

export function buildFaqBlockHtml(topic: string, keyword: string): string {
  const focus = keyword || topic || "this subject";
  return `<h2>Frequently Asked Questions</h2><h3>What is the fastest way to get started with ${focus}?</h3><p>Start by auditing your current baseline metrics and applying the core setup steps outlined above before scaling advanced customizations.</p><h3>How long does it take to see measurable results from ${focus}?</h3><p>Most teams observe initial technical improvements immediately upon deployment, while organic growth and compounding traffic typically strengthen over 4 to 12 weeks.</p><h3>What common mistakes should be avoided with ${focus}?</h3><p>Avoid skipping validation benchmarks, leaving unoptimized media assets in production, or relying on generic templates without verified evidence.</p>`;
}

export function buildComparisonTableHtml(labelA = "Option A", labelB = "Option B"): string {
  return `<h2>Quick Comparison Matrix</h2><table><thead><tr><th>Evaluation Criteria</th><th>${labelA}</th><th>${labelB}</th><th>Recommended Use Case</th></tr></thead><tbody><tr><td>Setup Speed</td><td>Fast (under 30 mins)</td><td>Moderate (1 to 2 hours)</td><td>Choose ${labelA} for rapid launch</td></tr><tr><td>Performance &amp; Core Web Vitals</td><td>95+ Lighthouse Score</td><td>85 to 92 Lighthouse Score</td><td>Choose ${labelA} for strict speed SLAs</td></tr><tr><td>Scalability &amp; Custom Control</td><td>High (Modular API)</td><td>Standard (Preset Config)</td><td>Choose based on team engineering capacity</td></tr></tbody></table><p></p>`;
}

export function buildTemplateOutlineHtml(
  templateId: ClaudeContentType,
  topic: string,
  keyword: string,
  audience = "founders and growth teams"
): { html: string; suggestedTitle: string; suggestedExcerpt: string } {
  const cleanTopic = topic.trim() || "High-Converting Web Architecture";
  const kw = keyword.trim() || cleanTopic;

  const intro = `<p>If you are evaluating <strong>${kw}</strong> for ${audience}, the most reliable path forward is combining clear technical benchmarks with answer-first execution. Below is the exact framework used in production to deliver measurable outcomes without unnecessary complexity.</p>${buildKeyTakeawaysHtml(cleanTopic, kw)}`;

  switch (templateId) {
    case "comparison":
      return {
        suggestedTitle: `${cleanTopic}: Complete Side-by-Side Comparison`,
        suggestedExcerpt: `Compare ${cleanTopic} across speed, pricing, and real-world maintainability to pick the best option for ${audience}.`,
        html: `${intro}${buildComparisonTableHtml(cleanTopic.split(/\s+vs\.?\s+/i)[0] || "Solution A", cleanTopic.split(/\s+vs\.?\s+/i)[1] || "Solution B")}<h2>How Each Option Performs Under Real Traffic</h2><p>In real production deployments, latency, developer maintainability, and total cost of ownership matter more than surface-level feature lists.</p><h2>Which One Should You Choose?</h2><ul><li><strong>Choose Option A</strong> if speed, clean HTML output, and long-term SEO control are top priorities.</li><li><strong>Choose Option B</strong> if your team wants out-of-the-box presets with minimal engineering setup.</li></ul>${buildFaqBlockHtml(cleanTopic, kw)}<h2>Final Verdict</h2><p>Document your priority constraints first, test a single workflow in staging, and commit to the platform that keeps maintenance overhead lowest.</p>`,
      };

    case "case-study":
      return {
        suggestedTitle: `How We Transformed ${cleanTopic}: Real Metrics & Breakdown`,
        suggestedExcerpt: `Inside our real-world ${kw} implementation: baseline bottlenecks, architecture changes, and verified performance gains.`,
        html: `${intro}<h2>The Initial Challenge &amp; Baseline Metrics</h2><p>Before optimization, slow asset delivery, bloated scripts, and unclear conversion flows created measurable friction for visitors on mobile networks.</p><h2>The Implementation Strategy</h2><ol><li><strong>Audit Bottlenecks:</strong> Isolated largest blocking payloads and redundant network calls.</li><li><strong>Optimize Core Delivery:</strong> Converted media to compressed WebP and eliminated render-blocking JavaScript.</li><li><strong>Restructure Hierarchy:</strong> Rebuilt key landing blocks around answer-first clarity and clean internal links.</li></ol><h2>Verified Results &amp; Before/After Impact</h2><table><thead><tr><th>Metric</th><th>Before</th><th>After</th><th>Net Gain</th></tr></thead><tbody><tr><td>Page Load Time</td><td>4.8s</td><td>1.1s</td><td>77% faster</td></tr><tr><td>Conversion Rate</td><td>1.4%</td><td>3.2%</td><td>+128% lift</td></tr></tbody></table>${buildFaqBlockHtml(cleanTopic, kw)}`,
      };

    case "listicle":
      return {
        suggestedTitle: `7 Proven ${cleanTopic} Strategies That Actually Work`,
        suggestedExcerpt: `A practical breakdown of the highest-impact ${kw} approaches evaluated by real performance benchmarks and team ROI.`,
        html: `${intro}<h2>1. Start With Answer-First Clarity</h2><p>Give readers the core decision or benchmark within the first 60 words before diving into nuance.</p><h2>2. Standardize Technical Hygiene</h2><p>Ensure clean heading order, descriptive alt attributes, and compressed WebP assets across every page.</p><h2>3. Back Every Claim With Measurable Proof</h2><p>Pair qualitative insights with verifiable data points, internal cluster links, and structured comparison tables.</p><h2>How We Evaluated Each Approach</h2><p>Each method was scored against implementation speed, measurable SEO visibility, and long-term maintenance cost for ${audience}.</p>${buildFaqBlockHtml(cleanTopic, kw)}`,
      };

    case "faq-knowledge":
      return {
        suggestedTitle: `${cleanTopic}: Complete FAQ & Practical Answers`,
        suggestedExcerpt: `Clear, verified answers to the most important ${kw} questions for ${audience}.`,
        html: `${intro}${buildFaqBlockHtml(cleanTopic, kw)}<h2>Implementation Checklist</h2><ul><li>Audit existing page speed and structural headings before making major edits.</li><li>Verify every external claim with primary documentation or real test metrics.</li></ul>`,
      };

    case "pillar-page":
      return {
        suggestedTitle: `The Definitive Guide to ${cleanTopic} for ${audience}`,
        suggestedExcerpt: `Master ${kw} from fundamentals to advanced architecture with benchmarks, comparison tables, and an execution roadmap.`,
        html: `${intro}<h2>What Is ${cleanTopic} &amp; Why It Matters</h2><p>${cleanTopic} defines the foundation for reliable performance, clear user journeys, and sustained organic authority.</p><h2>Core Pillars of Successful Execution</h2><h3>Pillar 1: Clean Technical Foundation</h3><p>Maintain valid heading hierarchies, responsive WebP media, and clean semantic HTML.</p><h3>Pillar 2: Evidence-Backed Authority (E-E-A-T)</h3><p>Demonstrate first-hand implementation experience with documented metrics and authoritative external citations.</p>${buildComparisonTableHtml("Starter Setup", "Enterprise Setup")}${buildFaqBlockHtml(cleanTopic, kw)}<h2>Recommended Next Steps</h2><p>Explore our related <a href="/services">engineering services</a> or test benchmarks with our <a href="/tools">free online tools</a>.</p>`,
      };

    default:
      return {
        suggestedTitle: `How to Master ${cleanTopic}: Step-by-Step Practical Guide`,
        suggestedExcerpt: `Learn how ${audience} can execute ${kw} step by step with verified checklists, real examples, and common pitfalls to avoid.`,
        html: `${intro}<h2>Why ${cleanTopic} Matters Right Now</h2><p>Organizations that execute ${kw} consistently outperform competitors on both conversion clarity and search engine trust.</p><h2>Step 1: Audit Your Current Baseline</h2><p>Measure existing performance, structural gaps, and reader intent before making targeted changes.</p><h2>Step 2: Implement the Core Framework</h2><ul><li><strong>Structure First:</strong> Organize H2 sections around specific questions readers actually search.</li><li><strong>Visual Proof:</strong> Add compressed WebP visuals and structured tables where data is compared.</li><li><strong>Internal Authority:</strong> Connect supporting guides using descriptive anchor text.</li></ul><h2>Step 3: Validate Quality &amp; Measure Outcomes</h2><p>Run automated SEO, readability, and citation readiness checks prior to publishing to hit a 90+ quality benchmark.</p>${buildFaqBlockHtml(cleanTopic, kw)}<h2>Key Next Action</h2><p>Apply the checklist above to your highest-priority page today and track conversion improvements over the next 30 days.</p>`,
      };
  }
}
