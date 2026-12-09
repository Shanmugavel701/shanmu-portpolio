import { useState, useMemo } from "react";

// ── 1. Unit Converter (with Indian Land Units) ─────────────────────────────
const UNIT_GROUPS: Record<string, { label: string; toBase: Record<string, number> }> = {
  area: {
    label: "Area (incl. Cent & Acre)",
    toBase: {
      "Sq. Feet (sq.ft)": 1,
      "Sq. Meter (sq.m)": 10.7639104,
      "Cent (Tamil Nadu)": 435.6,
      "Ground (2400 sq.ft)": 2400,
      "Acre": 43560,
      "Hectare": 107639.104,
    },
  },
  length: {
    label: "Length",
    toBase: {
      "Meter (m)": 1,
      "Kilometer (km)": 1000,
      "Centimeter (cm)": 0.01,
      "Millimeter (mm)": 0.001,
      "Inch (in)": 0.0254,
      "Foot (ft)": 0.3048,
      "Mile (mi)": 1609.344,
    },
  },
  weight: {
    label: "Weight",
    toBase: {
      "Kilogram (kg)": 1,
      "Gram (g)": 0.001,
      "Pound (lb)": 0.45359237,
      "Ounce (oz)": 0.02834952,
      "Metric Ton": 1000,
    },
  },
  data: {
    label: "Digital Storage",
    toBase: {
      "Byte (B)": 1,
      "Kilobyte (KB)": 1024,
      "Megabyte (MB)": 1048576,
      "Gigabyte (GB)": 1073741824,
      "Terabyte (TB)": 1099511627776,
    },
  },
};

export function UnitConverterTool() {
  const [group, setGroup] = useState("area");
  const currentGroup = UNIT_GROUPS[group] ?? UNIT_GROUPS["area"]!;
  const units = Object.keys(currentGroup.toBase);
  const [fromUnit, setFromUnit] = useState("Cent (Tamil Nadu)");
  const [toUnit, setToUnit] = useState("Sq. Feet (sq.ft)");
  const [val, setVal] = useState(5);

  const handleGroupChange = (g: string) => {
    setGroup(g);
    const targetGroup = UNIT_GROUPS[g] ?? UNIT_GROUPS["area"]!;
    const keys = Object.keys(targetGroup.toBase);
    setFromUnit(keys[0] ?? "");
    setToUnit(keys[1] ?? keys[0] ?? "");
  };

  const result = useMemo(() => {
    const map = currentGroup.toBase;
    const f = map[fromUnit] || 1;
    const t = map[toUnit] || 1;
    return (val * f) / t;
  }, [currentGroup, fromUnit, toUnit, val]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {Object.entries(UNIT_GROUPS).map(([id, g]) => (
          <button
            key={id}
            type="button"
            onClick={() => handleGroupChange(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
              group === id ? "bg-primary text-primary-foreground" : "border border-border bg-background"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Value</span>
          <input type="number" value={val} onChange={(e) => setVal(+e.target.value || 0)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">From</span>
          <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">To</span>
          <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </label>
      </div>
      <div className="rounded-xl border border-gold/50 bg-gold/10 p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Converted Result</p>
        <p className="mt-1 font-sans text-3xl font-semibold text-foreground">
          {result.toLocaleString("en-IN", { maximumFractionDigits: 4 })} {toUnit}
        </p>
      </div>
    </div>
  );
}

// ── 2. Currency Converter (Offline Reference Rates + Editable Rate) ─────────
const RATES_TO_INR: Record<string, number> = {
  INR: 1,
  USD: 85.5,
  AED: 23.28,
  GBP: 108.4,
  EUR: 91.8,
  SGD: 63.7,
  AUD: 55.2,
  CAD: 60.8,
};

export function CurrencyConverterTool() {
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const defaultRate = (RATES_TO_INR[from] || 1) / (RATES_TO_INR[to] || 1);
  const [customRate, setCustomRate] = useState<string>("");

  const activeRate = customRate ? +customRate || defaultRate : defaultRate;
  const converted = amount * activeRate;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Amount</span>
          <input type="number" value={amount} onChange={(e) => setAmount(+e.target.value || 0)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">From</span>
          <select value={from} onChange={(e) => { setFrom(e.target.value); setCustomRate(""); }} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
            {Object.keys(RATES_TO_INR).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">To</span>
          <select value={to} onChange={(e) => { setTo(e.target.value); setCustomRate(""); }} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
            {Object.keys(RATES_TO_INR).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Rate Override (optional)</span>
          <input type="number" step="0.01" placeholder={defaultRate.toFixed(4)} value={customRate} onChange={(e) => setCustomRate(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
        </label>
      </div>
      <div className="rounded-xl border border-gold/50 bg-gold/10 p-5">
        <p className="text-xs text-muted-foreground">1 {from} = {activeRate.toFixed(4)} {to} (offline reference rate)</p>
        <p className="mt-1 font-sans text-3xl font-semibold text-foreground">
          {converted.toLocaleString("en-IN", { maximumFractionDigits: 2 })} {to}
        </p>
      </div>
    </div>
  );
}

// ── 3. Tamil Unicode ↔ Bamini / Legacy Font Converter ───────────────────────
const BAMINI_TO_UNICODE_MAP: [RegExp, string][] = [
  [/nfs/g, "கொ"], [/Nfs/g, "கோ"], [/nis/g, "கௌ"],
  [/nf/g, "கெ"], [/Nf/g, "கே"], [/if/g, "கை"],
  [/fh/g, "கா"], [/fp/g, "கி"], [/fP/g, "கீ"],
  [/F/g, "கு"], [/\$/g, "கூ"], [/f;/g, "க்"], [/f/g, "க"],
  [/q/g, "ங"], [/r;/g, "ச்"], [/rh/g, "சா"], [/rp/g, "சி"], [/rP/g, "சீ"], [/R/g, "சு"], [/r/g, "ச"],
  [/l;/g, "ட்"], [/lh/g, "டா"], [/b/g, "டி"], [/B/g, "டீ"], [/L/g, "டு"], [/l/g, "ட"],
  [/z;/g, "ண்"], [/zh/g, "ணா"], [/zp/g, "ணி"], [/zP/g, "ணீ"], [/Z/g, "ணு"], [/z/g, "ண"],
  [/j;/g, "த்"], [/jh/g, "தா"], [/jp/g, "தி"], [/jP/g, "தீ"], [/J/g, "து"], [/j/g, "த"],
  [/e;/g, "ந்"], [/eh/g, "நா"], [/ep/g, "நி"], [/eP/g, "நீ"], [/E/g, "நு"], [/e/g, "ந"],
  [/g;/g, "ப்"], [/gh/g, "பா"], [/gp/g, "பி"], [/gP/g, "பீ"], [/G/g, "பு"], [/g/g, "ப"],
  [/k;/g, "ம்"], [/kh/g, "மா"], [/kp/g, "மி"], [/kP/g, "மீ"], [/K/g, "மு"], [/k/g, "ம"],
  [/a;/g, "ய்"], [/ah/g, "யா"], [/ap/g, "யி"], [/aP/g, "யீ"], [/A/g, "யு"], [/a/g, "ய"],
  [/u;/g, "ர்"], [/uh/g, "ரா"], [/up/g, "ரி"], [/uP/g, "ரீ"], [/U/g, "ரு"], [/u/g, "ர"],
  [/y;/g, "ல்"], [/yh/g, "லா"], [/yp/g, "லி"], [/yP/g, "லீ"], [/Y/g, "லு"], [/y/g, "ல"],
  [/t;/g, "வ்"], [/th/g, "வா"], [/tp/g, "வி"], [/tP/g, "வீ"], [/T/g, "வு"], [/t/g, "வ"],
  [/o;/g, "ழ்"], [/oh/g, "ழா"], [/op/g, "ழி"], [/oP/g, "ழீ"], [/O/g, "ழு"], [/o/g, "ழ"],
  [/s;/g, "ள்"], [/sh/g, "ளா"], [/sp/g, "ளி"], [/sP/g, "ளீ"], [/S/g, "ளு"], [/s/g, "ள"],
  [/w;/g, "ற்"], [/wh/g, "றா"], [/wp/g, "றி"], [/wP/g, "றீ"], [/W/g, "று"], [/w/g, "ற"],
  [/d;/g, "ன்"], [/dh/g, "னா"], [/dp/g, "னி"], [/dP/g, "னீ"], [/D/g, "னு"], [/d/g, "ன"],
  [/m/g, "அ"], [/M/g, "ஆ"], [/,/g, "இ"], [/</g, "ஈ"], [/c/g, "உ"], [/C/g, "ஊ"],
  [/v/g, "எ"], [/V/g, "ஏ"], [/I/g, "ஐ"], [/x/g, "ஒ"], [/X/g, "ஓ"],
];

export function TamilFontConverterTool() {
  const [direction, setDirection] = useState<"bamini-to-unicode" | "unicode-to-bamini">("bamini-to-unicode");
  const [input, setInput] = useState("tzf;fk; jkpo;ehL");

  const output = useMemo(() => {
    if (direction === "bamini-to-unicode") {
      let res = input;
      for (const [pattern, uni] of BAMINI_TO_UNICODE_MAP) {
        res = res.replace(pattern, uni);
      }
      return res;
    }
    let res = input;
    for (const [pattern, uni] of BAMINI_TO_UNICODE_MAP) {
      const token = pattern.source.replace(/\\/g, "");
      res = res.split(uni).join(token);
    }
    return res;
  }, [input, direction]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => { setDirection("bamini-to-unicode"); setInput("tzf;fk; jkpo;ehL"); }}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${direction === "bamini-to-unicode" ? "bg-primary text-primary-foreground" : "border border-border bg-background"}`}
        >
          Bamini → Tamil Unicode
        </button>
        <button
          type="button"
          onClick={() => { setDirection("unicode-to-bamini"); setInput("வணக்கம் தமிழ்நாடு"); }}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${direction === "unicode-to-bamini" ? "bg-primary text-primary-foreground" : "border border-border bg-background"}`}
        >
          Tamil Unicode → Bamini
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 text-sm" />
        <textarea readOnly rows={6} value={output} className="w-full rounded-xl border border-border bg-secondary/40 p-4 text-sm" />
      </div>
    </div>
  );
}

// ── 4. Time Zone Converter ──────────────────────────────────────────────────
const ZONES = [
  { label: "Coimbatore / India (IST)", tz: "Asia/Kolkata" },
  { label: "Dubai / UAE (GST)", tz: "Asia/Dubai" },
  { label: "Singapore (SGT)", tz: "Asia/Singapore" },
  { label: "London / UK (GMT/BST)", tz: "Europe/London" },
  { label: "New York / US East (EST/EDT)", tz: "America/New_York" },
  { label: "San Francisco / US West (PST/PDT)", tz: "America/Los_Angeles" },
];

export function TimeZoneConverterTool() {
  const [isoLocal, setIsoLocal] = useState(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });

  const dateObj = useMemo(() => {
    const d = new Date(isoLocal);
    return isNaN(d.getTime()) ? new Date() : d;
  }, [isoLocal]);

  return (
    <div className="space-y-5">
      <label className="block space-y-1.5 max-w-xs">
        <span className="text-xs font-medium text-muted-foreground">Pick Local Date &amp; Time</span>
        <input type="datetime-local" value={isoLocal} onChange={(e) => setIsoLocal(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ZONES.map((z) => (
          <div key={z.tz} className="rounded-xl border border-border bg-background/70 p-4">
            <p className="text-xs font-semibold text-gold">{z.label}</p>
            <p className="mt-1 font-sans text-xl font-semibold text-foreground">
              {new Intl.DateTimeFormat("en-IN", {
                timeZone: z.tz,
                dateStyle: "medium",
                timeStyle: "short",
              }).format(dateObj)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
