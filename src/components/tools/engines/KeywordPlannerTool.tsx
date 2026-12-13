import { useState, useMemo } from "react";
import { Search, Copy, Check, Download, Sparkles, Filter } from "lucide-react";

type SearchIntent = "All" | "Commercial" | "Local SEO" | "AEO Question" | "Comparison" | "Long-Tail";

interface KeywordIdea {
  keyword: string;
  intent: Exclude<SearchIntent, "All">;
  difficulty: "Low" | "Medium" | "High";
  wordCount: number;
}

export function KeywordPlannerTool() {
  const [seedKeyword, setSeedKeyword] = useState("wordpress developer");
  const [cityOrRegion, setCityOrRegion] = useState("Coimbatore");
  const [audienceModifier, setAudienceModifier] = useState("small business");
  const [intentFilter, setIntentFilter] = useState<SearchIntent>("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);

  // Keyword Combinator Inputs
  const [colA, setColA] = useState("best, affordable, custom, fast");
  const [colB, setColB] = useState("website design, ecommerce store, wordpress site");
  const [colC, setColC] = useState("in india, near me, for startups");
  const [mode, setMode] = useState<"planner" | "combinator">("planner");

  const keywordIdeas = useMemo<KeywordIdea[]>(() => {
    const seed = seedKeyword.trim().toLowerCase() || "website developer";
    const city = cityOrRegion.trim() || "India";
    const aud = audienceModifier.trim().toLowerCase() || "small business";

    const raw: Omit<KeywordIdea, "wordCount">[] = [
      // Commercial / Buying
      { keyword: `best ${seed}`, intent: "Commercial", difficulty: "High" },
      { keyword: `hire ${seed}`, intent: "Commercial", difficulty: "Medium" },
      { keyword: `${seed} pricing`, intent: "Commercial", difficulty: "Medium" },
      { keyword: `${seed} cost in ${city}`, intent: "Commercial", difficulty: "Low" },
      { keyword: `affordable ${seed} for ${aud}`, intent: "Commercial", difficulty: "Low" },
      { keyword: `custom ${seed} agency`, intent: "Commercial", difficulty: "Medium" },
      { keyword: `freelance ${seed} rates`, intent: "Commercial", difficulty: "Low" },

      // Local SEO
      { keyword: `${seed} in ${city}`, intent: "Local SEO", difficulty: "Low" },
      { keyword: `best ${seed} near me`, intent: "Local SEO", difficulty: "Medium" },
      { keyword: `top ${seed} company ${city}`, intent: "Local SEO", difficulty: "Low" },
      { keyword: `${city} ${seed} services`, intent: "Local SEO", difficulty: "Low" },

      // AEO / Questions
      { keyword: `how much does a ${seed} cost`, intent: "AEO Question", difficulty: "Low" },
      { keyword: `how to choose the best ${seed}`, intent: "AEO Question", difficulty: "Low" },
      { keyword: `what does a ${seed} do for ${aud}`, intent: "AEO Question", difficulty: "Low" },
      { keyword: `why hire a custom ${seed}`, intent: "AEO Question", difficulty: "Low" },
      { keyword: `is a ${seed} worth it for ${aud}`, intent: "AEO Question", difficulty: "Low" },

      // Comparison
      { keyword: `${seed} vs diy builder`, intent: "Comparison", difficulty: "Low" },
      { keyword: `freelance ${seed} vs agency`, intent: "Comparison", difficulty: "Low" },
      { keyword: `best ${seed} alternatives`, intent: "Comparison", difficulty: "Medium" },

      // Long-Tail
      { keyword: `${seed} for ${aud} with seo`, intent: "Long-Tail", difficulty: "Low" },
      { keyword: `fast loading ${seed} checklist`, intent: "Long-Tail", difficulty: "Low" },
      { keyword: `${seed} portfolio and case studies`, intent: "Long-Tail", difficulty: "Low" },
      { keyword: `high converting ${seed} specialist`, intent: "Long-Tail", difficulty: "Low" },
    ];

    return raw.map((r) => ({
      ...r,
      wordCount: r.keyword.split(/\s+/).filter(Boolean).length,
    }));
  }, [seedKeyword, cityOrRegion, audienceModifier]);

  const combinedKeywords = useMemo(() => {
    const a = colA.split(",").map((x) => x.trim()).filter(Boolean);
    const b = colB.split(",").map((x) => x.trim()).filter(Boolean);
    const c = colC.split(",").map((x) => x.trim()).filter(Boolean);
    const out: string[] = [];
    for (const x of a.length ? a : [""]) {
      for (const y of b.length ? b : [""]) {
        for (const z of c.length ? c : [""]) {
          const phrase = [x, y, z].filter(Boolean).join(" ").trim();
          if (phrase) out.push(phrase);
        }
      }
    }
    return Array.from(new Set(out));
  }, [colA, colB, colC]);

  const filteredIdeas = useMemo(
    () => (intentFilter === "All" ? keywordIdeas : keywordIdeas.filter((k) => k.intent === intentFilter)),
    [keywordIdeas, intentFilter]
  );

  const toggleSelect = (kw: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(kw)) next.delete(kw);
      else next.add(kw);
      return next;
    });
  };

  const activeListForExport = () => {
    if (mode === "combinator") return combinedKeywords;
    if (selected.size > 0) return Array.from(selected);
    return filteredIdeas.map((k) => k.keyword);
  };

  const copyKeywords = async () => {
    await navigator.clipboard.writeText(activeListForExport().join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportCsv = () => {
    const rows =
      mode === "combinator"
        ? ["Keyword", ...combinedKeywords.map((k) => `"${k.replace(/"/g, '""')}"`)]
        : [
            "Keyword,Intent,Difficulty,WordCount",
            ...filteredIdeas
              .filter((item) => selected.size === 0 || selected.has(item.keyword))
              .map(
                (item) =>
                  `"${item.keyword.replace(/"/g, '""')}",${item.intent},${item.difficulty},${item.wordCount}`
              ),
          ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `velzx-keywords-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="space-y-6">
      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("planner")}
            className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              mode === "planner"
                ? "bg-primary text-primary-foreground border border-gold shadow-md"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            SEO &amp; AEO Keyword Research
          </button>
          <button
            type="button"
            onClick={() => setMode("combinator")}
            className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              mode === "combinator"
                ? "bg-primary text-primary-foreground border border-gold shadow-md"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Keyword Mixer / Combinator
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyKeywords}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold hover:border-gold cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied
              ? "Copied!"
              : selected.size > 0 && mode === "planner"
              ? `Copy Selected (${selected.size})`
              : "Copy All"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink hover:opacity-90 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {mode === "planner" ? (
        <div className="space-y-6">
          {/* Seed Inputs */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Seed Keyword / Topic
                </label>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    value={seedKeyword}
                    onChange={(e) => setSeedKeyword(e.target.value)}
                    placeholder="e.g. wordpress developer"
                    className={`${inputCls} pl-8`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Target City / Market
                </label>
                <input
                  value={cityOrRegion}
                  onChange={(e) => setCityOrRegion(e.target.value)}
                  placeholder="e.g. Coimbatore, Dubai, India"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Audience Modifier
                </label>
                <input
                  value={audienceModifier}
                  onChange={(e) => setAudienceModifier(e.target.value)}
                  placeholder="e.g. small business, ecommerce"
                  className={inputCls}
                />
              </div>
            </div>

            {/* Intent Filter Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-border/60">
              <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1 mr-1">
                <Filter className="h-3 w-3" />
                Intent:
              </span>
              {(["All", "Commercial", "Local SEO", "AEO Question", "Comparison", "Long-Tail"] as SearchIntent[]).map(
                (intent) => (
                  <button
                    key={intent}
                    type="button"
                    onClick={() => setIntentFilter(intent)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                      intentFilter === intent
                        ? "bg-gold text-ink font-bold"
                        : "bg-secondary/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {intent}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Results Table */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="py-3 px-4 w-10">Pick</th>
                    <th className="py-3 px-4">Keyword Phrase ({filteredIdeas.length})</th>
                    <th className="py-3 px-4">Search Intent</th>
                    <th className="py-3 px-4">Est. Competition</th>
                    <th className="py-3 px-4 text-right">Words</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredIdeas.map((item) => {
                    const checked = selected.has(item.keyword);
                    return (
                      <tr
                        key={item.keyword}
                        onClick={() => toggleSelect(item.keyword)}
                        className={`cursor-pointer transition-colors ${
                          checked ? "bg-gold/10" : "hover:bg-secondary/20"
                        }`}
                      >
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {}}
                            className="accent-amber-500 cursor-pointer"
                            aria-label={`Select ${item.keyword}`}
                          />
                        </td>
                        <td className="py-3 px-4 font-medium text-foreground">{item.keyword}</td>
                        <td className="py-3 px-4">
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary dark:text-emerald-300">
                            {item.intent}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.difficulty === "Low"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : item.difficulty === "Medium"
                                ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                                : "bg-red-500/15 text-red-500"
                            }`}
                          >
                            {item.difficulty}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-muted-foreground">{item.wordCount}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Combinator Mode */
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gold mb-1.5">
                Group A (Modifiers)
              </label>
              <textarea
                rows={4}
                value={colA}
                onChange={(e) => setColA(e.target.value)}
                placeholder="Comma separated..."
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gold mb-1.5">
                Group B (Core Service / Product)
              </label>
              <textarea
                rows={4}
                value={colB}
                onChange={(e) => setColB(e.target.value)}
                placeholder="Comma separated..."
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gold mb-1.5">
                Group C (Location / Audience)
              </label>
              <textarea
                rows={4}
                value={colC}
                onChange={(e) => setColC(e.target.value)}
                placeholder="Comma separated..."
                className={inputCls}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              Generated Combinations ({combinedKeywords.length})
            </h3>
            <div className="flex flex-wrap gap-2 max-h-80 overflow-y-auto">
              {combinedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-lg border border-border bg-secondary/30 px-3 py-1.5 text-xs font-medium"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
