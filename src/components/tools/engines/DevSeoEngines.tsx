import { useState, useMemo } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";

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
      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:border-gold"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

// ── 1. JSON Formatter ───────────────────────────────────────────────────────
export function JsonFormatterTool() {
  const [input, setInput] = useState('{"brand":"VelzX","city":"Coimbatore","local":true,"tools":50}');
  const [error, setError] = useState("");

  const format = (spaces: number) => {
    try {
      const parsed = JSON.parse(input);
      setInput(spaces === 0 ? JSON.stringify(parsed) : JSON.stringify(parsed, null, spaces));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => format(2)} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">Format (2 Spaces)</button>
        <button type="button" onClick={() => format(4)} className="rounded-lg border border-border px-4 py-2 text-xs font-semibold">Format (4 Spaces)</button>
        <button type="button" onClick={() => format(0)} className="rounded-lg border border-border px-4 py-2 text-xs font-semibold">Minify</button>
        <CopyBtn text={input} />
      </div>
      {error && <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600">{error}</p>}
      <textarea rows={9} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 font-mono text-xs" />
    </div>
  );
}

// ── 2. Password Generator ───────────────────────────────────────────────────
export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [nums, setNums] = useState(true);
  const [syms, setSyms] = useState(true);
  const [pwd, setPwd] = useState("V9x#kL2!mQ7@pR4$");

  const generate = () => {
    let chars = "";
    if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (lower) chars += "abcdefghijklmnopqrstuvwxyz";
    if (nums) chars += "0123456789";
    if (syms) chars += "!@#$%^&*()-_=+[]{}";
    if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    setPwd(Array.from(arr, (n) => chars[n % chars.length]).join(""));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-gold/50 bg-gold/10 p-4">
        <code className="font-mono text-base sm:text-lg font-semibold text-foreground break-all">{pwd}</code>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={generate} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground">
            <RefreshCw className="h-3.5 w-3.5" /> Generate
          </button>
          <CopyBtn text={pwd} />
        </div>
      </div>
      <div className="space-y-3 text-xs">
        <label className="block space-y-1">
          <span>Length: <strong>{length}</strong></span>
          <input type="range" min={8} max={64} value={length} onChange={(e) => setLength(+e.target.value)} className="w-full max-w-sm block" />
        </label>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> Lowercase</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={nums} onChange={(e) => setNums(e.target.checked)} /> Numbers</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={syms} onChange={(e) => setSyms(e.target.checked)} /> Symbols</label>
        </div>
      </div>
    </div>
  );
}

// ── 3. Meta Tag Generator ───────────────────────────────────────────────────
export function MetaTagGeneratorTool() {
  const [title, setTitle] = useState("Website Developer in Coimbatore | VelzX");
  const [desc, setDesc] = useState("Custom WordPress, WooCommerce & SEO systems engineered for sub-1.5s speed and inbound leads.");
  const [url, setUrl] = useState("https://www.velzx.com/");
  const [ogImg, setOgImg] = useState("https://www.velzx.com/og-image.jpg");

  const code = `<title>${title}</title>\n<meta name="description" content="${desc}" />\n<link rel="canonical" href="${url}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${ogImg}" />\n<meta name="twitter:card" content="summary_large_image" />`;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="SEO Title (≤60 chars)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Canonical URL" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </div>
      <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Meta Description (≤160 chars)" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
      <input type="text" value={ogImg} onChange={(e) => setOgImg(e.target.value)} placeholder="OG Image URL" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      <div className="rounded-xl border border-border bg-background p-4 space-y-1">
        <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">Google SERP Preview</p>
        <p className="text-xs text-emerald-700 truncate">{url}</p>
        <p className="text-base font-semibold text-blue-700">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <div className="relative">
        <pre className="overflow-x-auto rounded-xl border border-border bg-secondary/40 p-4 text-xs font-mono">{code}</pre>
        <div className="mt-2 flex justify-end"><CopyBtn text={code} /></div>
      </div>
    </div>
  );
}

// ── 4. Keyword Density Checker ──────────────────────────────────────────────
const STOP = new Set(["the", "and", "for", "with", "that", "this", "from", "are", "was", "your", "you", "into", "can"]);

export function KeywordDensityTool() {
  const [text, setText] = useState("WordPress development in Coimbatore helps local businesses rank on Google. Fast WordPress websites improve SEO and conversion rates.");

  const topWords = useMemo(() => {
    const words = text.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
    const total = words.length || 1;
    const counts: Record<string, number> = {};
    for (const w of words) {
      if (!STOP.has(w)) counts[w] = (counts[w] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count, pct: ((count / total) * 100).toFixed(1) }));
  }, [text]);

  return (
    <div className="space-y-4">
      <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 text-sm" />
      <div className="grid gap-2 sm:grid-cols-2">
        {topWords.map((item) => (
          <div key={item.word} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs">
            <span className="font-semibold">{item.word}</span>
            <span className="text-muted-foreground">{item.count}× ({item.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 5. Base64 Encode / Decode ───────────────────────────────────────────────
export function Base64Tool() {
  const [plain, setPlain] = useState("VelzX Coimbatore — 100% Local Tools");
  const [encoded, setEncoded] = useState(() => btoa(unescape(encodeURIComponent("VelzX Coimbatore — 100% Local Tools"))));
  const [err, setErr] = useState("");

  const encode = (val: string) => {
    setPlain(val);
    setErr("");
    try {
      const bytes = new TextEncoder().encode(val);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      setEncoded(btoa(bin));
    } catch {
      setErr("Encoding error");
    }
  };

  const decode = (val: string) => {
    setEncoded(val);
    setErr("");
    try {
      const bin = atob(val.trim());
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      setPlain(new TextDecoder().decode(bytes));
    } catch {
      setErr("Invalid Base64 string");
    }
  };

  return (
    <div className="space-y-3">
      {err && <p className="text-xs text-rose-500">{err}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Plain Text (UTF-8)</span>
          <textarea rows={6} value={plain} onChange={(e) => encode(e.target.value)} className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs" />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Base64</span>
          <textarea rows={6} value={encoded} onChange={(e) => decode(e.target.value)} className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs" />
        </div>
      </div>
    </div>
  );
}

// ── 6. Color Picker / HEX-RGB ───────────────────────────────────────────────
export function ColorPickerTool() {
  const [hex, setHex] = useState("#142d24");

  const rgbVal = useMemo(() => {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return { r: 20, g: 45, b: 36 };
    return {
      r: parseInt(clean.slice(0, 2), 16) || 0,
      g: parseInt(clean.slice(2, 4), 16) || 0,
      b: parseInt(clean.slice(4, 6), 16) || 0,
    };
  }, [hex]);

  const rgbStr = `rgb(${rgbVal.r}, ${rgbVal.g}, ${rgbVal.b})`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-14 w-20 rounded-lg border border-border cursor-pointer" />
        <input type="text" value={hex} onChange={(e) => setHex(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm w-36" />
        <CopyBtn text={hex} />
        <CopyBtn text={rgbStr} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-border bg-background p-4">HEX: <strong>{hex.toUpperCase()}</strong></div>
        <div className="rounded-xl border border-border bg-background p-4">RGB: <strong>{rgbStr}</strong></div>
      </div>
    </div>
  );
}

// ── 7. UTM Link Builder ─────────────────────────────────────────────────────
export function UtmBuilderTool() {
  const [base, setBase] = useState("https://www.velzx.com/services");
  const [source, setSource] = useState("instagram");
  const [medium, setMedium] = useState("social");
  const [campaign, setCampaign] = useState("coimbatore-launch");

  const fullUrl = useMemo(() => {
    try {
      const u = new URL(base);
      if (source) u.searchParams.set("utm_source", source);
      if (medium) u.searchParams.set("utm_medium", medium);
      if (campaign) u.searchParams.set("utm_campaign", campaign);
      return u.toString();
    } catch {
      return "Enter a valid URL starting with https://";
    }
  }, [base, source, medium, campaign]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="url" value={base} onChange={(e) => setBase(e.target.value)} placeholder="Website URL" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={source} onChange={(e) => setSource(e.target.value)} placeholder="utm_source (e.g. google)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="utm_medium (e.g. cpc)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="utm_campaign" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold/10 p-4">
        <code className="text-xs break-all">{fullUrl}</code>
        <CopyBtn text={fullUrl} />
      </div>
    </div>
  );
}

// ── 8. Robots.txt Generator ─────────────────────────────────────────────────
export function RobotsTxtTool() {
  const [sitemap, setSitemap] = useState("https://www.velzx.com/sitemap.xml");
  const [disallow, setDisallow] = useState("/admin/");
  const [allowAi, setAllowAi] = useState(true);

  const output = `User-agent: *\nAllow: /\n${disallow
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `Disallow: ${p}`)
    .join("\n")}\n\n${
    allowAi
      ? "User-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\n"
      : "User-agent: GPTBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\n"
  }Sitemap: ${sitemap}`;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={sitemap} onChange={(e) => setSitemap(e.target.value)} placeholder="Sitemap URL" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={disallow} onChange={(e) => setDisallow(e.target.value)} placeholder="Disallow paths (comma separated)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </div>
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={allowAi} onChange={(e) => setAllowAi(e.target.checked)} />
        Allow AI Search Crawlers (GPTBot, ClaudeBot, PerplexityBot)
      </label>
      <pre className="rounded-xl border border-border bg-secondary/40 p-4 text-xs font-mono overflow-x-auto">{output}</pre>
      <div className="flex justify-end"><CopyBtn text={output} /></div>
    </div>
  );
}

// ── 9. AI Token Counter ─────────────────────────────────────────────────────
export function AiTokenCounterTool() {
  const [prompt, setPrompt] = useState("Write a 500-word local SEO guide for businesses in Coimbatore, Tamil Nadu.");
  const words = prompt.trim() ? prompt.trim().split(/\s+/).length : 0;
  const estTokens = Math.max(0, Math.ceil(prompt.length / 4));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-center">
          <p className="text-[0.65rem] uppercase text-muted-foreground">Est. Tokens</p>
          <p className="font-sans text-2xl font-semibold text-primary">{estTokens}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <p className="text-[0.65rem] uppercase text-muted-foreground">Words</p>
          <p className="font-sans text-2xl font-semibold">{words}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <p className="text-[0.65rem] uppercase text-muted-foreground">Est. Input Cost</p>
          <p className="font-sans text-2xl font-semibold">${((estTokens / 1000000) * 1.25).toFixed(5)}</p>
        </div>
      </div>
      <textarea rows={6} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 text-sm" />
    </div>
  );
}

// ── 10. JWT Decoder ─────────────────────────────────────────────────────────
export function JwtDecoderTool() {
  const [token, setToken] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ2ZWx6eC11c2VyIiwibmFtZSI6IlNoYW5tdSIsImlhdCI6MTc2MDAwMDAwMH0.signature"
  );

  const decoded = useMemo(() => {
    try {
      const parts = token.trim().split(".");
      if (parts.length < 2) return null;
      const parsePart = (b64: string) =>
        JSON.parse(atob(b64.replace(/-/g, "+").replace(/_/g, "/")));
      const hPart = parts[0];
      const pPart = parts[1];
      if (!hPart || !pPart) return null;
      return { header: parsePart(hPart), payload: parsePart(pPart) };
    } catch {
      return null;
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <textarea rows={3} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste JWT here..." className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs" />
      {decoded ? (
        <div className="grid gap-4 md:grid-cols-2">
          <pre className="rounded-xl border border-border bg-secondary/40 p-4 font-mono text-xs overflow-x-auto">{JSON.stringify(decoded.header, null, 2)}</pre>
          <pre className="rounded-xl border border-border bg-secondary/40 p-4 font-mono text-xs overflow-x-auto">{JSON.stringify(decoded.payload, null, 2)}</pre>
        </div>
      ) : (
        <p className="text-xs text-rose-500">Invalid JWT format.</p>
      )}
    </div>
  );
}
