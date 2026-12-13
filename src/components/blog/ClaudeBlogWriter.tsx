import { useMemo, useState } from "react";
import { BlogPost } from "@/lib/blogStorage";
import {
  CLAUDE_BLOG_TEMPLATES,
  ClaudeContentType,
  analyzeClaudeBlogQuality,
  buildComparisonTableHtml,
  buildFaqBlockHtml,
  buildKeyTakeawaysHtml,
  buildTemplateOutlineHtml,
  cleanProseHygiene,
  detectTemplateFromTitle,
} from "@/lib/claudeBlogEngine";
import {
  BookOpen,
  CheckCircle2,
  Eraser,
  FilePlus2,
  HelpCircle,
  LayoutList,
  Plus,
  Sparkles,
  Table2,
  Wand2,
  AlertTriangle,
} from "lucide-react";

interface ClaudeBlogWriterProps {
  post: BlogPost;
  onUpdatePost: (updated: BlogPost) => void;
  onToast: (msg: string) => void;
  onJumpToSeo?: () => void;
}

export function ClaudeBlogWriter({
  post,
  onUpdatePost,
  onToast,
  onJumpToSeo,
}: ClaudeBlogWriterProps) {
  const initialTemplate = useMemo(
    () => detectTemplateFromTitle(post.title || ""),
    [post.title]
  );
  const [selectedTemplate, setSelectedTemplate] = useState<ClaudeContentType>(initialTemplate);
  const [topicInput, setTopicInput] = useState(post.title || "");
  const [keywordInput, setKeywordInput] = useState(post.tags?.[0] || post.category || "");
  const [audienceInput, setAudienceInput] = useState("founders, marketers, and web teams");

  const analysis = useMemo(
    () => analyzeClaudeBlogQuality(post, keywordInput, selectedTemplate),
    [post, keywordInput, selectedTemplate]
  );

  const hasExistingBody = (post.content || "").replace(/<[^>]*>/g, "").trim().length > 30;

  const handleGenerateOutline = (mode: "replace" | "append") => {
    const topic = topicInput.trim() || post.title || "Modern Web Performance";
    const kw = keywordInput.trim() || topic;
    const generated = buildTemplateOutlineHtml(
      selectedTemplate,
      topic,
      kw,
      audienceInput.trim() || "business leaders"
    );

    const autoSlug = generated.suggestedTitle
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);

    const nextContent =
      mode === "replace" || !hasExistingBody
        ? generated.html
        : `${post.content || ""}${generated.html}`;

    const nextTags = post.tags?.length
      ? post.tags
      : kw
      ? [kw]
      : [post.category || "Guide"];

    onUpdatePost({
      ...post,
      title: post.title.trim() ? post.title : generated.suggestedTitle,
      slug: post.slug.trim() ? post.slug : autoSlug,
      excerpt: post.excerpt.trim() ? post.excerpt : generated.suggestedExcerpt,
      tags: nextTags,
      content: nextContent,
    });

    onToast(
      mode === "replace"
        ? `Generated ${selectedTemplate} Answer-First draft!`
        : `Appended ${selectedTemplate} sections to editor!`
    );
  };

  const handleInsertBlock = (blockType: "takeaways" | "table" | "faq" | "answerSection") => {
    const topic = topicInput.trim() || post.title || "this strategy";
    const kw = keywordInput.trim() || topic;

    let snippet = "";
    let label = "";

    if (blockType === "takeaways") {
      snippet = buildKeyTakeawaysHtml(topic, kw);
      label = "Key Takeaways box";
    } else if (blockType === "table") {
      snippet = buildComparisonTableHtml("Recommended Approach", "Legacy Approach");
      label = "Comparison Matrix table";
    } else if (blockType === "faq") {
      snippet = buildFaqBlockHtml(topic, kw);
      label = "FAQ schema section";
    } else {
      snippet = `<h2>How ${kw} Works in Practice</h2><p>In short, executing ${kw} requires prioritizing core performance metrics and structured proof before adding secondary optimizations.</p><ul><li><strong>Primary step:</strong> Establish a baseline audit in under 15 minutes.</li><li><strong>Measurable benchmark:</strong> Track improvements across conversion and load latency.</li></ul>`;
      label = "Answer-First H2 section";
    }

    const currentHtml = post.content || "";
    const nextHtml =
      blockType === "takeaways" && currentHtml.trim().length > 0
        ? `${snippet}${currentHtml}`
        : `${currentHtml}${snippet}`;

    onUpdatePost({
      ...post,
      content: nextHtml,
    });
    onToast(`Inserted ${label} into article body!`);
  };

  const handleCleanProse = () => {
    const { cleanedHtml, replacementsCount } = cleanProseHygiene(post.content || "");
    if (replacementsCount === 0) {
      onToast("Prose is already clean — zero forbidden dashes found.");
      return;
    }
    onUpdatePost({
      ...post,
      content: cleanedHtml,
    });
    onToast(`Cleaned ${replacementsCount} em-dash/en-dash punctuation issue(s)!`);
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              claude-blog Writing Studio • Answer-First &amp; GEO Framework
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Structured Blog Briefs, 12 Editorial Templates &amp; Prose Hygiene
            </h3>
            <p className="text-xs text-emerald-100/80 max-w-2xl leading-relaxed">
              Generate Answer-First outlines engineered for Google AI Overviews, Perplexity citations, and high reader retention, then insert them directly into your live TipTap editor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-center">
              <div className="text-lg font-extrabold text-white leading-none">
                {analysis.overallScore}/100
              </div>
              <div className="text-[10px] uppercase tracking-wider text-emerald-200 mt-1">
                {analysis.band}
              </div>
            </div>
            {onJumpToSeo && (
              <button
                type="button"
                onClick={onJumpToSeo}
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors cursor-pointer"
              >
                Open Full Quality Audit →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Brief Builder + 12 Template Picker (Col 8) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Brief Inputs Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-700" />
                <h4 className="font-display text-base font-bold text-slate-900">
                  1. Article Brief &amp; Angle
                </h4>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                Feeds outline headings &amp; Answer-First lead
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Topic / Working Headline
                </label>
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="e.g. WordPress Speed vs Custom React"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Primary Focus Keyword
                </label>
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="e.g. custom React architecture"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Target Audience
                </label>
                <input
                  type="text"
                  value={audienceInput}
                  onChange={(e) => setAudienceInput(e.target.value)}
                  placeholder="e.g. B2B SaaS founders in India"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 12 claude-blog Templates Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <LayoutList className="h-4 w-4 text-emerald-700" />
                <h4 className="font-display text-base font-bold text-slate-900">
                  2. Choose Content Template (12 Proven Formats)
                </h4>
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold">
                Auto-match: {initialTemplate}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CLAUDE_BLOG_TEMPLATES.map((tpl) => {
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500/20"
                        : "border-slate-200 bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{tpl.name}</span>
                      {isSelected && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{tpl.intent}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-slate-400">
                      <span>{tpl.wordTarget}</span>
                      <span>{tpl.sectionsCount} blocks</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleGenerateOutline(hasExistingBody ? "append" : "replace")}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {hasExistingBody
                  ? "Append Template Sections to Draft"
                  : "Generate Complete Answer-First Draft"}
              </button>

              {hasExistingBody && (
                <button
                  type="button"
                  onClick={() => handleGenerateOutline("replace")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Replace Existing Body with Clean Outline
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Modular GEO Block Inserters & Prose Hygiene (Col 4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Modular Block Inserters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <h4 className="font-display text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5 flex items-center gap-2">
              <FilePlus2 className="h-4 w-4 text-emerald-700" />
              One-Click High-Citation Blocks
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Insert formatted TipTap elements that boost AI Citation Readiness and E-E-A-T structure.
            </p>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleInsertBlock("takeaways")}
                className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-300 p-3 text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">Key Takeaways / TL;DR Box</div>
                  <div className="text-[10px] text-slate-500">Prepends summary callout near top</div>
                </div>
                <Plus className="h-4 w-4 text-emerald-700 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleInsertBlock("table")}
                className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-300 p-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Table2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">Structured Comparison Table</div>
                    <div className="text-[10px] text-slate-500">Semantic &lt;thead&gt; grid for AI snippets</div>
                  </div>
                </div>
                <Plus className="h-4 w-4 text-emerald-700 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleInsertBlock("faq")}
                className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-300 p-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="h-4 w-4 text-purple-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">FAQ Schema Q&amp;A Block</div>
                    <div className="text-[10px] text-slate-500">3 H3 question/answer pairs</div>
                  </div>
                </div>
                <Plus className="h-4 w-4 text-emerald-700 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleInsertBlock("answerSection")}
                className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-300 p-3 text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">Answer-First H2 Section</div>
                  <div className="text-[10px] text-slate-500">Direct lead + actionable bullets</div>
                </div>
                <Plus className="h-4 w-4 text-emerald-700 shrink-0" />
              </button>
            </div>
          </div>

          {/* Prose Hygiene & Anti-Slop Cleaner */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                <Eraser className="h-4 w-4 text-amber-600" />
                Prose Hygiene &amp; AI-Slop Scanner
              </h4>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  analysis.proseHygiene.cleanScore >= 85
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {analysis.proseHygiene.cleanScore}% Clean
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                <div className="text-sm font-bold text-slate-900">
                  {analysis.proseHygiene.totalPunctuationIssues}
                </div>
                <div className="text-[10px] text-slate-500">Dash Violations (—/–/--)</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                <div className="text-sm font-bold text-slate-900">
                  {analysis.fleschReadingEase}
                </div>
                <div className="text-[10px] text-slate-500">Flesch Ease (Target 60+)</div>
              </div>
            </div>

            {analysis.proseHygiene.aiPhrasesFound.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900 space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  AI Cliché Phrases Detected:
                </div>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {analysis.proseHygiene.aiPhrasesFound.slice(0, 6).map((p) => (
                    <span
                      key={p.phrase}
                      className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold border border-amber-200"
                    >
                      &ldquo;{p.phrase}&rdquo; ({p.count})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.proseHygiene.triggerWordsFound.length > 0 && (
              <div className="text-[11px] text-slate-600">
                <span className="font-bold text-slate-700">Trigger words to review: </span>
                {analysis.proseHygiene.triggerWordsFound
                  .slice(0, 6)
                  .map((w) => `${w.word} (${w.count})`)
                  .join(", ")}
              </div>
            )}

            <button
              type="button"
              onClick={handleCleanProse}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <Eraser className="h-3.5 w-3.5" />
              1-Click Strip Em/En Dashes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
