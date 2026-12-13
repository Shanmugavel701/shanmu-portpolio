import { useState, useMemo } from "react";
import { Copy, Check, Sparkles, Hash, AtSign, FileText, Flame } from "lucide-react";

type SocialPlatform = "instagram" | "youtube" | "x" | "tiktok";
type ContentTone = "Viral & Hooky" | "Luxury & Editorial" | "Educational" | "Founder Story";

const PLATFORM_META: Record<
  SocialPlatform,
  { name: string; handlePrefix: string; bioLimit: number; descLimit: number; hashtagTip: string }
> = {
  instagram: {
    name: "Instagram",
    handlePrefix: "@",
    bioLimit: 150,
    descLimit: 2200,
    hashtagTip: "Best with 5–12 niche + medium tags",
  },
  youtube: {
    name: "YouTube",
    handlePrefix: "@",
    bioLimit: 1000,
    descLimit: 5000,
    hashtagTip: "Best with 3–5 targeted hashtags in description",
  },
  x: {
    name: "X (Twitter)",
    handlePrefix: "@",
    bioLimit: 160,
    descLimit: 280,
    hashtagTip: "Best with 1–2 relevant hashtags (clean feed)",
  },
  tiktok: {
    name: "TikTok",
    handlePrefix: "@",
    bioLimit: 80,
    descLimit: 2200,
    hashtagTip: "Best with 4–6 trend + niche tags",
  },
};

function cleanSlug(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 18);
}

function cleanPascal(str: string) {
  return str
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
}

export function SocialMediaGeneratorTool() {
  const [platform, setPlatform] = useState<SocialPlatform>("instagram");
  const [brandOrTopic, setBrandOrTopic] = useState("VelzX Web & AI");
  const [niche, setNiche] = useState("Web Development & Digital Growth");
  const [audience, setAudience] = useState("Small Business Owners & Startup Founders");
  const [keywords, setKeywords] = useState("WordPress, SEO, Shopify, Ecommerce, AI Tools");
  const [tone, setTone] = useState<ContentTone>("Viral & Hooky");
  const [cta, setCta] = useState("Comment 'SCALE' or click link in bio for a free audit");

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const meta = PLATFORM_META[platform];

  const output = useMemo(() => {
    const baseSlug = cleanSlug(brandOrTopic) || "velzxstudio";
    const nicheSlug = cleanSlug(niche.split(" ")[0] || "growth");
    const pascalTopic = cleanPascal(brandOrTopic) || "VelzX";
    const kwList = keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
    const primaryKw = kwList[0] || niche;

    // 1. Names & Handles
    const handles = [
      `${meta.handlePrefix}${baseSlug}`,
      `${meta.handlePrefix}${baseSlug}.official`,
      `${meta.handlePrefix}the${baseSlug}`,
      `${meta.handlePrefix}${baseSlug}.${nicheSlug}`,
      `${meta.handlePrefix}${baseSlug}hq`,
      `${meta.handlePrefix}growwith${baseSlug}`,
    ];

    const channelNames = [
      `${brandOrTopic} | ${niche}`,
      `${pascalTopic} — ${primaryKw} Lab`,
      `${brandOrTopic} Official`,
      `Scale With ${brandOrTopic}`,
    ];

    // 2. Platform Bio
    let bio = "";
    if (platform === "instagram") {
      bio = `🚀 Helping ${audience}\n⚡ ${niche}\n🔥 Daily tips on ${kwList.slice(0, 3).join(" · ")}\n👇 ${cta.slice(0, 48)}`;
    } else if (platform === "youtube") {
      bio = `Welcome to ${brandOrTopic}! We break down practical playbooks on ${niche} built specifically for ${audience}.\n\nNew deep-dive videos every week covering ${kwList.join(", ")}.\n\n📩 Business & Collaborations: ${cta}`;
    } else if (platform === "x") {
      bio = `Building & sharing real playbooks on ${niche} for ${audience}. Topics: ${kwList.slice(0, 3).join(", ")}. ${cta}`;
    } else {
      bio = `⚡ ${niche} for ${audience}\n🎯 ${kwList.slice(0, 2).join(" & ")}\n👇 Start here`;
    }

    // 3. Hooks
    const hooks =
      tone === "Luxury & Editorial"
        ? [
            `Why top 1% brands in ${niche} quietly outperform everyone else.`,
            `Stop building generic ${primaryKw} assets. Here is the refined architecture we use instead.`,
            `The subtle ${primaryKw} shift that doubled conversion rates for ${audience}.`,
            `3 timeless principles behind high-converting ${niche}.`,
          ]
        : tone === "Educational"
        ? [
            `Step-by-step ${primaryKw} checklist for ${audience} (Save this).`,
            `How to master ${primaryKw} in 2026 without wasting budget.`,
            `5 mistakes ${audience} make with ${niche} — and how to fix them fast.`,
            `Everything I wish I knew before starting ${niche}.`,
          ]
        : tone === "Founder Story"
        ? [
            `How we went from 0 to scaling ${audience} using ${primaryKw}.`,
            `An honest breakdown of what actually worked in ${niche} this year.`,
            `Nobody talks about this hard truth in ${niche}...`,
            `Why I rebuilt our entire ${primaryKw} system from scratch.`,
          ]
        : [
            `Stop scrolling if you're struggling with ${primaryKw} as a ${audience.split("&")[0]?.trim()}!`,
            `This 1 ${primaryKw} tweak saved our clients hours every week 👇`,
            `Steal this exact ${niche} framework before your competitors do.`,
            `Don't launch another ${primaryKw} campaign until you check these 3 things!`,
          ];

    // 4. Full Caption / Description
    let description = "";
    if (platform === "youtube") {
      description = `${hooks[0]}\n\nIn this video, we break down ${niche} for ${audience} — covering ${kwList.join(", ")} with real examples you can implement today.\n\n⏱️ TIMESTAMPS:\n00:00 — Why ${primaryKw} matters now\n01:15 — The 3-Step Framework\n04:30 — Live Walkthrough & Checklist\n07:45 — Next Steps\n\n🚀 NEXT STEP:\n${cta}\n\n#${cleanSlug(niche)} #${cleanSlug(primaryKw)} #${baseSlug}`;
    } else if (platform === "x") {
      description = `${hooks[0]}\n\nHere are 3 levers for ${audience}:\n1. Audit your ${primaryKw} speed & clarity\n2. Cut friction in your core offer\n3. Track conversion metrics weekly\n\n${cta} #${cleanSlug(primaryKw)}`;
    } else {
      description = `${hooks[0]}\n\nMost ${audience} overlook the fundamentals of ${niche}. Focus on these 3 pillars:\n✅ Clear positioning around ${primaryKw}\n✅ Fast, mobile-first execution\n✅ Consistent weekly iteration\n\nSave this post for your next launch! 📌\n\n👉 ${cta}`;
    }

    // 5. Hashtags
    const coreTags = kwList.map((k) => `#${cleanSlug(k)}`).filter((t) => t.length > 1);
    const nicheTags = [
      `#${cleanSlug(niche)}`,
      `#${cleanSlug(primaryKw)}tips`,
      `#${cleanSlug(primaryKw)}strategy`,
      `#${baseSlug}`,
      `#${nicheSlug}growth`,
    ];
    const broadTags =
      platform === "instagram"
        ? ["#businessgrowth", "#digitalmarketing", "#entrepreneurship", "#marketingtips", "#reelsindia"]
        : platform === "tiktok"
        ? ["#fyp", "#learnontiktok", "#businesstok", "#marketinghacks", "#growthmindset"]
        : platform === "youtube"
        ? ["#shorts", "#tutorial", "#businesstips"]
        : ["#buildinpublic", "#startup", "#growth"];

    const allHashtags = Array.from(new Set([...coreTags, ...nicheTags, ...broadTags]));

    return { handles, channelNames, bio, hooks, description, coreTags, nicheTags, broadTags, allHashtags };
  }, [platform, brandOrTopic, niche, audience, keywords, tone, cta, meta.handlePrefix]);

  const copy = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="space-y-6">
      {/* Platform Switcher */}
      <div className="flex flex-wrap items-center gap-2.5">
        {(Object.keys(PLATFORM_META) as SocialPlatform[]).map((key) => {
          const active = platform === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setPlatform(key)}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground border border-gold shadow-md"
                  : "border border-border bg-card text-muted-foreground hover:border-gold/50 hover:text-foreground"
              }`}
            >
              {PLATFORM_META[key].name}
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] items-start">
        {/* Left Inputs */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-2xl font-semibold">Content Brief</h2>
            <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
              {meta.name} Optimized
            </span>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Brand / Creator Name or Topic
            </label>
            <input value={brandOrTopic} onChange={(e) => setBrandOrTopic(e.target.value)} className={inputCls} />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Niche / Category
            </label>
            <input value={niche} onChange={(e) => setNiche(e.target.value)} className={inputCls} />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Target Audience
            </label>
            <input value={audience} onChange={(e) => setAudience(e.target.value)} className={inputCls} />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Keywords (Comma separated)
            </label>
            <input value={keywords} onChange={(e) => setKeywords(e.target.value)} className={inputCls} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Writing Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as ContentTone)}
                className={inputCls}
              >
                <option value="Viral & Hooky">Viral &amp; Hooky</option>
                <option value="Luxury & Editorial">Luxury &amp; Editorial</option>
                <option value="Educational">Educational</option>
                <option value="Founder Story">Founder Story</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Call to Action (CTA)
              </label>
              <input value={cta} onChange={(e) => setCta(e.target.value)} className={inputCls} />
            </div>
          </div>
        </div>

        {/* Right Outputs */}
        <div className="space-y-5">
          {/* Names & Handles */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <AtSign className="h-4 w-4 text-gold" />
                {meta.name} Profile Names &amp; Handles
              </h3>
              <button
                type="button"
                onClick={() => copy("handles", [...output.channelNames, ...output.handles].join("\n"))}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
              >
                {copiedId === "handles" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedId === "handles" ? "Copied" : "Copy All"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {output.handles.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => copy(`h-${h}`, h)}
                  className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs font-mono hover:border-gold cursor-pointer"
                  title="Click to copy handle"
                >
                  {copiedId === `h-${h}` ? `✓ ${h}` : h}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {output.channelNames.map((n) => (
                <span key={n} className="rounded-lg bg-gold/10 px-2.5 py-1 text-[11px] font-semibold text-gold">
                  {n}
                </span>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" />
                Optimized {meta.name} Bio
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    output.bio.length <= meta.bioLimit
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/15 text-amber-600"
                  }`}
                >
                  {output.bio.length}/{meta.bioLimit} chars
                </span>
              </h3>
              <button
                type="button"
                onClick={() => copy("bio", output.bio)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
              >
                {copiedId === "bio" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedId === "bio" ? "Copied" : "Copy Bio"}
              </button>
            </div>
            <p className="whitespace-pre-line rounded-xl border border-border/70 bg-secondary/20 p-3.5 text-xs leading-relaxed">
              {output.bio}
            </p>
          </div>

          {/* Hooks */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5 shadow-sm">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Flame className="h-4 w-4 text-gold" />
              Scroll-Stopping Hooks ({tone})
            </h3>
            <div className="space-y-2">
              {output.hooks.map((hook, idx) => (
                <div
                  key={hook}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-secondary/20 px-3.5 py-2 text-xs"
                >
                  <span>
                    <strong className="text-gold mr-1.5">{idx + 1}.</strong>
                    {hook}
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(`hook-${idx}`, hook)}
                    className="shrink-0 text-[11px] font-semibold text-muted-foreground hover:text-gold cursor-pointer"
                  >
                    {copiedId === `hook-${idx}` ? "Copied ✓" : "Copy"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Full Post Caption / Video Description */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <FileText className="h-4 w-4 text-gold" />
                {platform === "youtube" ? "YouTube Video Description" : `${meta.name} Post Caption`}
                <span className="text-[10px] font-mono text-muted-foreground">
                  {output.description.length}/{meta.descLimit} chars
                </span>
              </h3>
              <button
                type="button"
                onClick={() => copy("desc", output.description)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
              >
                {copiedId === "desc" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedId === "desc" ? "Copied" : "Copy Caption"}
              </button>
            </div>
            <p className="whitespace-pre-line rounded-xl border border-border/70 bg-secondary/20 p-3.5 text-xs leading-relaxed">
              {output.description}
            </p>
          </div>

          {/* Hashtags */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Hash className="h-4 w-4 text-gold" />
                  Hashtag Cluster
                </h3>
                <p className="text-[11px] text-muted-foreground">{meta.hashtagTip}</p>
              </div>
              <button
                type="button"
                onClick={() => copy("tags", output.allHashtags.join(" "))}
                className="inline-flex items-center gap-1 rounded-md bg-gold px-3 py-1.5 text-[11px] font-bold text-ink hover:opacity-90 cursor-pointer"
              >
                {copiedId === "tags" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedId === "tags" ? "Copied All Tags" : "Copy All Hashtags"}
              </button>
            </div>
            <p className="rounded-xl border border-border/70 bg-secondary/20 p-3.5 text-xs font-mono text-emerald-600 dark:text-emerald-300 leading-relaxed">
              {output.allHashtags.join(" ")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
