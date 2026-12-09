import { useState, useMemo } from "react";
import { Copy, Check } from "lucide-react";

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:border-gold"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

// ── 1. Word & Character Counter ─────────────────────────────────────────────
export function WordCounterTool() {
  const [text, setText] = useState(
    "Shanmugavel builds fast, SEO-ready WordPress and custom web applications in Coimbatore, India."
  );

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim()).length : 0;
    const readSec = Math.ceil((words / 200) * 60);
    return { words, chars, charsNoSpaces, sentences, paragraphs, readSec };
  }, [text]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {[
          ["Words", stats.words],
          ["Characters", stats.chars],
          ["No Spaces", stats.charsNoSpaces],
          ["Sentences", stats.sentences],
          ["Paragraphs", stats.paragraphs],
          ["Read Time", `${stats.readSec}s`],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-xl border border-border bg-background/70 p-3 text-center">
            <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className="mt-1 font-sans text-xl font-semibold text-foreground">{val}</p>
          </div>
        ))}
      </div>
      <textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here..."
        className="w-full rounded-xl border border-border bg-background p-4 text-sm text-foreground focus:border-gold focus:outline-none"
      />
      <div className="flex justify-between items-center">
        <button type="button" onClick={() => setText("")} className="text-xs text-muted-foreground hover:text-foreground">
          Clear text
        </button>
        <CopyBtn text={text} />
      </div>
    </div>
  );
}

// ── 2. Case Converter ───────────────────────────────────────────────────────
export function CaseConverterTool() {
  const [text, setText] = useState("Fast WordPress Websites for Growing Indian Brands");

  const transform = (mode: string) => {
    if (mode === "upper") setText(text.toUpperCase());
    else if (mode === "lower") setText(text.toLowerCase());
    else if (mode === "title")
      setText(text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()));
    else if (mode === "sentence")
      setText(text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()));
    else if (mode === "camel") {
      const words = text.trim().toLowerCase().split(/[\s_-]+/);
      setText(words.map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(""));
    } else if (mode === "snake")
      setText(text.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^\w]/g, ""));
    else if (mode === "kebab")
      setText(text.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, ""));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          ["UPPERCASE", "upper"],
          ["lowercase", "lower"],
          ["Title Case", "title"],
          ["Sentence case", "sentence"],
          ["camelCase", "camel"],
          ["snake_case", "snake"],
          ["kebab-case", "kebab"],
        ].map(([label, mode]) => (
          <button
            key={mode}
            type="button"
            onClick={() => transform(mode)}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:border-gold"
          >
            {label}
          </button>
        ))}
      </div>
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-xl border border-border bg-background p-4 text-sm text-foreground focus:border-gold focus:outline-none"
      />
      <div className="flex justify-end">
        <CopyBtn text={text} />
      </div>
    </div>
  );
}

// ── 3. Lorem Ipsum Generator ────────────────────────────────────────────────
const LOREM_SENTENCES = [
  "Design systems unify typography, spacing, and color tokens across every customer touchpoint.",
  "Fast loading speeds improve search visibility and reduce mobile bounce rates immediately.",
  "Clear hierarchy guides visitors from core value propositions directly to conversion actions.",
  "Local browser execution keeps sensitive drafts private with zero cloud uploads required.",
  "Semantic markup and structured metadata help search engines understand page intent accurately.",
];

export function LoremIpsumTool() {
  const [count, setCount] = useState(3);
  const [unit, setUnit] = useState<"paragraphs" | "sentences">("paragraphs");

  const output = useMemo(() => {
    if (unit === "sentences") {
      return Array.from({ length: count }, (_, i) => LOREM_SENTENCES[i % LOREM_SENTENCES.length] ?? "").join(" ");
    }
    return Array.from({ length: count }, (_, p) =>
      Array.from({ length: 4 }, (__, s) => LOREM_SENTENCES[(p + s) % LOREM_SENTENCES.length] ?? "").join(" ")
    ).join("\n\n");
  }, [count, unit]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="number"
          min={1}
          max={30}
          value={count}
          onChange={(e) => setCount(Math.max(1, Math.min(30, +e.target.value || 1)))}
          className="w-24 rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
        <select
          value={unit}
          onChange={(e) => setUnit(e.target.value as "paragraphs" | "sentences")}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="paragraphs">Paragraphs</option>
          <option value="sentences">Sentences</option>
        </select>
        <CopyBtn text={output} />
      </div>
      <textarea
        readOnly
        rows={8}
        value={output}
        className="w-full rounded-xl border border-border bg-background p-4 text-sm text-foreground"
      />
    </div>
  );
}

// ── 4. Remove Duplicate Lines ───────────────────────────────────────────────
export function RemoveDuplicateLinesTool() {
  const [input, setInput] = useState("apple\nbanana\napple\norange\nbanana\ngrape");
  const [sortAZ, setSortAZ] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const { output, removed } = useMemo(() => {
    const lines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = ignoreCase ? trimmed.toLowerCase() : trimmed;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(trimmed);
      }
    }
    if (sortAZ) unique.sort((a, b) => a.localeCompare(b));
    return { output: unique.join("\n"), removed: lines.length - unique.length };
  }, [input, sortAZ, ignoreCase]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
          Case-insensitive
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={sortAZ} onChange={(e) => setSortAZ(e.target.checked)} />
          Sort A–Z
        </label>
        <span className="text-muted-foreground">Removed {removed} duplicate/blank lines</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={8}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste lines here..."
          className="w-full rounded-xl border border-border bg-background p-3 text-sm"
        />
        <textarea
          readOnly
          rows={8}
          value={output}
          className="w-full rounded-xl border border-border bg-secondary/40 p-3 text-sm"
        />
      </div>
      <div className="flex justify-end">
        <CopyBtn text={output} />
      </div>
    </div>
  );
}

// ── 5. Text to Slug ─────────────────────────────────────────────────────────
const STOP_WORDS = new Set(["a", "an", "the", "and", "or", "in", "on", "of", "for", "to", "with"]);

export function TextToSlugTool() {
  const [input, setInput] = useState("How Much Does a Business Website Cost in India (2027)?");
  const [sep, setSep] = useState<"-" | "_">("-");
  const [stripStops, setStripStops] = useState(false);

  const output = useMemo(() => {
    return input
      .split(/\r?\n/)
      .map((line) => {
        let words = line
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        if (stripStops) words = words.filter((w) => !STOP_WORDS.has(w));
        return words.join(sep);
      })
      .join("\n");
  }, [input, sep, stripStops]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2">
          Separator:
          <select value={sep} onChange={(e) => setSep(e.target.value as "-" | "_")} className="rounded border border-border bg-background px-2 py-1">
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={stripStops} onChange={(e) => setStripStops(e.target.checked)} />
          Remove SEO stop-words
        </label>
      </div>
      <textarea rows={3} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-xl border border-border bg-background p-3 text-sm" />
      <div className="flex items-center justify-between rounded-xl border border-gold/40 bg-gold/10 px-4 py-3">
        <code className="text-sm font-medium text-foreground break-all">{output || "your-slug-here"}</code>
        <CopyBtn text={output} />
      </div>
    </div>
  );
}

// ── 6. Local Paraphrasing & Grammar Checker ─────────────────────────────────
export function GrammarParaphraseTool() {
  const [text, setText] = useState(
    "In order to improve your website speed, it is very important that you actually optimize images and remove bloated plugins."
  );
  const [mode, setMode] = useState<"concise" | "formal" | "simple">("concise");

  const analysis = useMemo(() => {
    const issues: string[] = [];
    if (/\s{2,}/.test(text)) issues.push("Multiple consecutive spaces detected.");
    if (/\b(\w+)\s+\1\b/i.test(text)) issues.push("Repeated consecutive word detected.");
    if (/\b(very|really|actually|basically|literally)\b/i.test(text))
      issues.push("Filler adverbs found (very, really, actually, basically).");
    if (/\b(in order to|due to the fact that|at this point in time)\b/i.test(text))
      issues.push("Wordy phrase detected (e.g., 'in order to' → 'to').");
    if (/\b(is|was|were|are|been)\s+\w+ed\b/i.test(text))
      issues.push("Possible passive voice detected—consider active verbs.");

    let rewritten = text.replace(/\s{2,}/g, " ").replace(/\b(\w+)\s+\1\b/gi, "$1");
    if (mode === "concise") {
      rewritten = rewritten
        .replace(/\bin order to\b/gi, "to")
        .replace(/\bdue to the fact that\b/gi, "because")
        .replace(/\b(very|really|actually|basically)\s+/gi, "")
        .replace(/\bit is important that you\b/gi, "you should");
    } else if (mode === "formal") {
      rewritten = rewritten
        .replace(/\bcan't\b/gi, "cannot")
        .replace(/\bwon't\b/gi, "will not")
        .replace(/\bdon't\b/gi, "do not")
        .replace(/\bget\b/gi, "obtain")
        .replace(/\bfix\b/gi, "resolve");
    } else {
      rewritten = rewritten
        .replace(/\butilize\b/gi, "use")
        .replace(/\boptimize\b/gi, "speed up")
        .replace(/\bimplement\b/gi, "build");
    }
    return { issues, rewritten: rewritten.trim() };
  }, [text, mode]);

  return (
    <div className="space-y-4">
      <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 text-sm" />
      <div className="flex flex-wrap gap-2">
        {(["concise", "formal", "simple"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize ${
              mode === m ? "bg-primary text-primary-foreground" : "border border-border bg-background"
            }`}
          >
            {m} Rewrite
          </button>
        ))}
      </div>
      {analysis.issues.length > 0 && (
        <ul className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs space-y-1 text-foreground">
          {analysis.issues.map((iss) => (
            <li key={iss}>• {iss}</li>
          ))}
        </ul>
      )}
      <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-gold">Local Rewrite</span>
          <CopyBtn text={analysis.rewritten} />
        </div>
        <p className="text-sm leading-relaxed text-foreground">{analysis.rewritten}</p>
      </div>
    </div>
  );
}

// ── 7. Text Compare (Diff Checker) ──────────────────────────────────────────
export function TextCompareTool() {
  const [left, setLeft] = useState("Line 1: WordPress Site\nLine 2: 6.8s Load Time\nLine 3: Old Checkout");
  const [right, setRight] = useState("Line 1: Custom WordPress Site\nLine 2: 1.1s Load Time\nLine 3: 1-Page Checkout\nLine 4: +140% Conversion");

  const diff = useMemo(() => {
    const a = left.split(/\r?\n/);
    const b = right.split(/\r?\n/);
    const maxLen = Math.max(a.length, b.length);
    const rows: { type: "same" | "removed" | "added"; text: string }[] = [];
    for (let i = 0; i < maxLen; i++) {
      const aLine = a[i];
      const bLine = b[i];
      if (aLine === bLine) {
        if (aLine !== undefined) rows.push({ type: "same", text: aLine });
      } else {
        if (aLine !== undefined) rows.push({ type: "removed", text: aLine });
        if (bLine !== undefined) rows.push({ type: "added", text: bLine });
      }
    }
    return rows;
  }, [left, right]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <textarea rows={6} value={left} onChange={(e) => setLeft(e.target.value)} placeholder="Original text" className="w-full rounded-xl border border-border bg-background p-3 text-xs font-mono" />
        <textarea rows={6} value={right} onChange={(e) => setRight(e.target.value)} placeholder="Modified text" className="w-full rounded-xl border border-border bg-background p-3 text-xs font-mono" />
      </div>
      <div className="rounded-xl border border-border bg-background p-3 font-mono text-xs space-y-1">
        {diff.map((row, idx) => (
          <div
            key={idx}
            className={`px-2 py-1 rounded ${
              row.type === "added"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : row.type === "removed"
                ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                : "text-muted-foreground"
            }`}
          >
            {row.type === "added" ? "+ " : row.type === "removed" ? "- " : "  "}
            {row.text}
          </div>
        ))}
      </div>
    </div>
  );
}
