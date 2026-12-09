import { useState, useMemo, useEffect } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Copy, Check, RotateCcw } from "lucide-react";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ── 1. Resume Builder (ATS PDF) ─────────────────────────────────────────────
export function ResumeBuilderTool() {
  const [name, setName] = useState("Arjun Karthik");
  const [role, setRole] = useState("Full-Stack Web Developer");
  const [contactLine, setContactLine] = useState("Coimbatore, India | arjun@example.com | +91 98765 43210");
  const [summary, setSummary] = useState("Performance-driven developer with 3+ years of experience building fast WordPress, React, and WooCommerce web applications.");
  const [experience, setExperience] = useState("Web Developer — VelzX Studio (2023–Present)\n• Improved page load speed from 6.2s to 1.1s across 10+ client sites.\n• Built custom WooCommerce checkout flows increasing conversion by 40%.");
  const [education, setEducation] = useState("B.E. Computer Science — Anna University (2019–2023) · 8.6 CGPA");
  const [skills, setSkills] = useState("React, TypeScript, WordPress, WooCommerce, Tailwind CSS, Technical SEO, Node.js");

  const exportPdf = async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const page = pdf.addPage([595.28, 841.89]);
    let y = 785;

    const writeWrapped = (text: string, size: number, isBold = false, color = rgb(0.15, 0.15, 0.15)) => {
      const f = isBold ? bold : font;
      for (const line of text.split(/\r?\n/)) {
        const words = line.split(" ");
        let cur = "";
        for (const w of words) {
          const nxt = cur ? `${cur} ${w}` : w;
          if (nxt.length > 84) {
            page.drawText(cur, { x: 48, y, size, font: f, color });
            y -= size + 5;
            cur = w;
          } else cur = nxt;
        }
        page.drawText(cur, { x: 48, y, size, font: f, color });
        y -= size + 5;
      }
    };

    writeWrapped(name.toUpperCase(), 18, true, rgb(0.08, 0.18, 0.14));
    writeWrapped(role, 12, true, rgb(0.55, 0.42, 0.15));
    writeWrapped(contactLine, 9.5, false, rgb(0.35, 0.35, 0.35));
    y -= 10;

    for (const [heading, content] of [
      ["PROFESSIONAL SUMMARY", summary],
      ["EXPERIENCE", experience],
      ["EDUCATION", education],
      ["SKILLS", skills],
    ] as const) {
      writeWrapped(heading, 10.5, true, rgb(0.08, 0.18, 0.14));
      writeWrapped(content, 10);
      y -= 8;
    }

    const bytes = await pdf.save();
    downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), `${name.toLowerCase().replace(/\s+/g, "-")}-resume.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Target Role" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </div>
      <input type="text" value={contactLine} onChange={(e) => setContactLine(e.target.value)} placeholder="Location | Email | Phone" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Summary" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
      <textarea rows={4} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Experience" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
      <div className="grid gap-3 sm:grid-cols-2">
        <textarea rows={2} value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Education" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
        <textarea rows={2} value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
      </div>
      <button type="button" onClick={exportPdf} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
        <Download className="h-3.5 w-3.5" /> Download ATS Resume PDF
      </button>
    </div>
  );
}

// ── 2. Cover Letter Generator ───────────────────────────────────────────────
export function CoverLetterTool() {
  const [name, setName] = useState("Priya Dharshini");
  const [role, setRole] = useState("Frontend Developer");
  const [company, setCompany] = useState("Zoho Corp");
  const [skills, setSkills] = useState("React, TypeScript, Core Web Vitals optimization");
  const [copied, setCopied] = useState(false);

  const letter = `Dear Hiring Manager at ${company},\n\nI am writing to express my strong interest in the ${role} position at ${company}. With hands-on experience in ${skills}, I specialize in shipping fast, accessible, and conversion-focused web products.\n\nIn my recent projects, I improved page load speeds, streamlined user journeys, and collaborated closely with product teams to deliver measurable business impact on schedule.\n\nI would welcome the opportunity to bring this execution focus to ${company}. Thank you for your time and consideration.\n\nSincerely,\n${name}`;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Target Role" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company Name" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Top Skills" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </div>
      <textarea readOnly rows={9} value={letter} className="w-full rounded-xl border border-border bg-secondary/40 p-4 text-sm leading-relaxed" />
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(letter);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied Letter" : "Copy Cover Letter"}
      </button>
    </div>
  );
}

// ── 3. CGPA / Percentage Converter ──────────────────────────────────────────
export function CgpaConverterTool() {
  const [cgpa, setCgpa] = useState(8.5);
  const [factor, setFactor] = useState(9.5);

  const pct = useMemo(() => Math.min(100, Math.max(0, cgpa * factor)), [cgpa, factor]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">CGPA (out of 10)</span>
          <input type="number" step="0.01" min={0} max={10} value={cgpa} onChange={(e) => setCgpa(+e.target.value || 0)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">University Formula</span>
          <select value={factor} onChange={(e) => setFactor(+e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
            <option value={9.5}>CBSE / Standard (CGPA × 9.5)</option>
            <option value={10}>Anna University / Engineering (CGPA × 10)</option>
          </select>
        </label>
      </div>
      <div className="rounded-xl border border-gold/50 bg-gold/10 p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Equivalent Percentage</p>
        <p className="mt-1 font-sans text-3xl font-semibold text-foreground">{pct.toFixed(2)}%</p>
      </div>
    </div>
  );
}

// ── 4. Typing Speed Test ────────────────────────────────────────────────────
const SAMPLE_PASSAGE =
  "Fast websites rank higher on Google and convert more visitors into customers. Clean code, compressed WebP images, and local browser tools keep everything instant and private.";

export function TypingSpeedTool() {
  const [typed, setTyped] = useState("");
  const [startMs, setStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());

  useEffect(() => {
    if (!startMs || typed.length >= SAMPLE_PASSAGE.length) return;
    const id = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(id);
  }, [startMs, typed.length]);

  const elapsedMin = startMs ? Math.max((nowMs - startMs) / 60000, 1 / 60) : 0;
  const wordsTyped = typed.trim() ? typed.trim().split(/\s+/).length : 0;
  const wpm = startMs ? Math.round(wordsTyped / elapsedMin) : 0;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === SAMPLE_PASSAGE[i]) correct++;
  }
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <p className="text-[0.65rem] uppercase text-muted-foreground">Speed</p>
          <p className="font-sans text-2xl font-semibold text-primary">{wpm} WPM</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <p className="text-[0.65rem] uppercase text-muted-foreground">Accuracy</p>
          <p className="font-sans text-2xl font-semibold text-foreground">{accuracy}%</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <p className="text-[0.65rem] uppercase text-muted-foreground">Progress</p>
          <p className="font-sans text-2xl font-semibold text-foreground">{Math.min(100, Math.round((typed.length / SAMPLE_PASSAGE.length) * 100))}%</p>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm leading-relaxed select-none">
        {SAMPLE_PASSAGE}
      </div>
      <textarea
        rows={4}
        value={typed}
        onChange={(e) => {
          if (!startMs) {
            setStartMs(Date.now());
            setNowMs(Date.now());
          }
          setTyped(e.target.value);
        }}
        placeholder="Start typing the passage above..."
        className="w-full rounded-xl border border-border bg-background p-4 text-sm focus:border-gold focus:outline-none"
      />
      <button
        type="button"
        onClick={() => { setTyped(""); setStartMs(null); }}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-medium hover:border-gold"
      >
        <RotateCcw className="h-3.5 w-3.5" /> Reset Test
      </button>
    </div>
  );
}

// ── 5. Biodata Maker ─────────────────────────────────────────────────────────
export function BiodataMakerTool() {
  const [fullName, setFullName] = useState("Karthik Subramanian");
  const [dob, setDob] = useState("15 May 1998");
  const [education, setEducation] = useState("B.E. Mechanical Engineering, PSG Tech Coimbatore");
  const [occupation, setOccupation] = useState("Senior Product Engineer · Chennai");
  const [family, setFamily] = useState("Father: Subramanian (Business)\nMother: Lakshmi (Homemaker)\n1 Younger Sister");
  const [contact, setContact] = useState("Coimbatore, Tamil Nadu | +91 98765 43210");

  const exportPdf = async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const page = pdf.addPage([595.28, 841.89]);
    let y = 780;
    page.drawText("BIODATA", { x: 250, y, size: 18, font: bold, color: rgb(0.08, 0.18, 0.14) });
    y -= 40;
    const rows: [string, string][] = [
      ["Name", fullName],
      ["Date of Birth", dob],
      ["Education", education],
      ["Occupation", occupation],
      ["Family Details", family],
      ["Contact", contact],
    ];
    for (const [k, v] of rows) {
      page.drawText(`${k}:`, { x: 55, y, size: 11, font: bold, color: rgb(0.15, 0.15, 0.15) });
      let lineY = y;
      for (const line of v.split(/\r?\n/)) {
        page.drawText(line, { x: 180, y: lineY, size: 11, font, color: rgb(0.2, 0.2, 0.2) });
        lineY -= 16;
      }
      y = lineY - 10;
    }
    const bytes = await pdf.save();
    downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "biodata.pdf");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={dob} onChange={(e) => setDob(e.target.value)} placeholder="Date of Birth" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Education" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input type="text" value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="Occupation" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      </div>
      <textarea rows={3} value={family} onChange={(e) => setFamily(e.target.value)} placeholder="Family Details" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
      <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Address / Contact" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      <button type="button" onClick={exportPdf} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
        <Download className="h-3.5 w-3.5" /> Download Biodata PDF
      </button>
    </div>
  );
}
