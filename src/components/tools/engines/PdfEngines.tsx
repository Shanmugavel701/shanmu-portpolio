import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Upload, Download, Trash2, FileText } from "lucide-react";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function PdfDrop({
  onFiles,
  multiple = false,
  accept = ".pdf,application/pdf",
  label = "Drop PDF file(s) here or click to choose",
}: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  label?: string;
}) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/60 p-8 text-center transition-colors hover:border-gold">
      <Upload className="h-7 w-7 text-gold" />
      <p className="mt-2 text-sm font-medium text-foreground">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground">0 bytes uploaded · Runs strictly in browser RAM</p>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          if (list.length) onFiles(list);
          e.target.value = "";
        }}
      />
    </label>
  );
}

// ── 1. Merge PDF ────────────────────────────────────────────────────────────
export function MergePdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("");

  const merge = async () => {
    if (files.length < 2) {
      setStatus("Please add at least 2 PDF files.");
      return;
    }
    setStatus("Merging in browser RAM...");
    try {
      const merged = await PDFDocument.create();
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBlob(new Blob([out as unknown as BlobPart], { type: "application/pdf" }), "merged.pdf");
      setStatus(`Merged ${files.length} PDFs (${merged.getPageCount()} pages total).`);
    } catch {
      setStatus("Could not merge one of the PDFs (it may be password-protected).");
    }
  };

  return (
    <div className="space-y-4">
      <PdfDrop multiple onFiles={(list) => setFiles((p) => [...p, ...list])} label="Drop 2 or more PDF files to merge" />
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, idx) => (
            <li key={`${f.name}-${idx}`} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs">
              <span>{idx + 1}. {f.name} ({(f.size / 1024).toFixed(0)} KB)</span>
              <button type="button" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))} className="text-rose-500">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={merge} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
        <Download className="h-3.5 w-3.5" /> Merge &amp; Download PDF
      </button>
      {status && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}

// ── 2. Split PDF ────────────────────────────────────────────────────────────
export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [range, setRange] = useState("1-2");
  const [status, setStatus] = useState("");

  const handleFile = async (f: File) => {
    setFile(f);
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const count = doc.getPageCount();
      setTotalPages(count);
      setRange(count > 1 ? `1-${Math.min(2, count)}` : "1");
      setStatus(`Loaded ${count} pages.`);
    } catch {
      setStatus("Could not read PDF.");
    }
  };

  const split = async () => {
    if (!file) return;
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const indices = new Set<number>();
    for (const part of range.split(",")) {
      const trimmed = part.trim();
      if (trimmed.includes("-")) {
        const parts = trimmed.split("-").map((n) => parseInt(n.trim(), 10));
        const a = parts[0];
        const b = parts[1];
        if (a !== undefined && b !== undefined && !isNaN(a) && !isNaN(b)) {
          for (let p = Math.max(1, a); p <= Math.min(totalPages, b); p++) indices.add(p - 1);
        }
      } else {
        const n = parseInt(trimmed, 10);
        if (!isNaN(n) && n >= 1 && n <= totalPages) indices.add(n - 1);
      }
    }
    if (!indices.size) {
      setStatus("Enter valid page numbers (e.g. 1-3, 5).");
      return;
    }
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(doc, Array.from(indices).sort((a, b) => a - b));
    copied.forEach((p) => outDoc.addPage(p));
    const bytes = await outDoc.save();
    downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "extracted-pages.pdf");
    setStatus(`Extracted ${copied.length} page(s).`);
  };

  return (
    <div className="space-y-4">
      <PdfDrop onFiles={(list) => { if (list[0]) handleFile(list[0]); }} />
      {file && (
        <div className="space-y-3">
          <label className="block space-y-1.5 max-w-sm">
            <span className="text-xs font-medium text-muted-foreground">Page Range (1 to {totalPages})</span>
            <input type="text" value={range} onChange={(e) => setRange(e.target.value)} placeholder="e.g. 1-3, 5" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <button type="button" onClick={split} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
            <Download className="h-3.5 w-3.5" /> Extract Pages to PDF
          </button>
        </div>
      )}
      {status && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}

// ── 3. Compress PDF ─────────────────────────────────────────────────────────
export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [stripMeta, setStripMeta] = useState(true);
  const [result, setResult] = useState<{ before: number; after: number } | null>(null);

  const compress = async (f: File) => {
    setFile(f);
    const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
    if (stripMeta) {
      doc.setTitle("");
      doc.setAuthor("");
      doc.setSubject("");
      doc.setKeywords([]);
      doc.setCreator("");
      doc.setProducer("");
    }
    const bytes = await doc.save({ useObjectStreams: true });
    setResult({ before: f.size, after: bytes.byteLength });
    downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), `optimized-${f.name}`);
  };

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} />
        Strip embedded metadata &amp; enable object-stream compression
      </label>
      <PdfDrop onFiles={(list) => { if (list[0]) compress(list[0]); }} label="Drop a PDF to optimize & download" />
      {file && result && (
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-xs">
          Original: <strong>{(result.before / 1024).toFixed(1)} KB</strong> → Optimized:{" "}
          <strong>{(result.after / 1024).toFixed(1)} KB</strong>
        </div>
      )}
    </div>
  );
}

// ── 4. PDF to Word (.doc) ───────────────────────────────────────────────────
export function PdfToWordTool() {
  const [extracted, setExtracted] = useState("");
  const [status, setStatus] = useState("");

  const handlePdf = async (f: File) => {
    setStatus("Extracting readable text locally...");
    const buf = new Uint8Array(await f.arrayBuffer());
    const raw = new TextDecoder("latin1").decode(buf);
    // Extract literal strings inside PDF text blocks BT ... ET
    const matches = raw.match(/\(([^()\\]{2,120})\)/g) || [];
    const cleaned = matches
      .map((m) => m.slice(1, -1).replace(/[^\x20-\x7E\n]/g, " "))
      .filter((s) => s.trim().length > 1)
      .join(" ");
    setExtracted(cleaned || "No plain text streams found (this PDF may be scanned images or compressed streams).");
    setStatus(`Scanned ${f.name}.`);
  };

  const downloadDoc = () => {
    const html = `<html><head><meta charset="utf-8"></head><body><pre style="font-family:sans-serif;white-space:pre-wrap;">${extracted.replace(/</g, "&lt;")}</pre></body></html>`;
    downloadBlob(new Blob([html], { type: "application/msword" }), "extracted-document.doc");
  };

  return (
    <div className="space-y-4">
      <PdfDrop onFiles={(list) => { if (list[0]) handlePdf(list[0]); }} label="Drop a text-based PDF to extract into Word" />
      {status && <p className="text-xs text-muted-foreground">{status}</p>}
      {extracted && (
        <>
          <textarea rows={8} value={extracted} onChange={(e) => setExtracted(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 text-sm" />
          <button type="button" onClick={downloadDoc} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
            <FileText className="h-3.5 w-3.5" /> Download Word (.doc)
          </button>
        </>
      )}
    </div>
  );
}

// ── 5. Word / Text to PDF ───────────────────────────────────────────────────
export function WordToPdfTool() {
  const [title, setTitle] = useState("Project Proposal & Scope");
  const [body, setBody] = useState(
    "Prepared locally in browser RAM using VelzX Word-to-PDF.\n\nPaste your document text or load a .txt file below, then click Export PDF."
  );

  const handleTxtOrDoc = async (f: File) => {
    if (f.name.endsWith(".txt") || f.name.endsWith(".md")) {
      setTitle(f.name.replace(/\.[^.]+$/, ""));
      setBody(await f.text());
    } else {
      setTitle(f.name);
      setBody("Loaded binary file. Paste plain text here for clean A4 PDF pagination.");
    }
  };

  const exportPdf = async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    let page = pdf.addPage([595.28, 841.89]); // A4
    let y = 780;

    page.drawText(title, { x: 50, y, size: 18, font: bold, color: rgb(0.08, 0.18, 0.14) });
    y -= 32;

    const lines = body.split(/\r?\n/);
    for (const rawLine of lines) {
      const words = rawLine.split(" ");
      let current = "";
      for (const w of words) {
        const next = current ? `${current} ${w}` : w;
        if (next.length > 82) {
          if (y < 60) { page = pdf.addPage([595.28, 841.89]); y = 790; }
          page.drawText(current, { x: 50, y, size: 11, font, color: rgb(0.15, 0.15, 0.15) });
          y -= 16;
          current = w;
        } else {
          current = next;
        }
      }
      if (y < 60) { page = pdf.addPage([595.28, 841.89]); y = 790; }
      page.drawText(current, { x: 50, y, size: 11, font, color: rgb(0.15, 0.15, 0.15) });
      y -= 16;
    }

    const bytes = await pdf.save();
    downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), `${title.toLowerCase().replace(/\s+/g, "-") || "document"}.pdf`);
  };

  return (
    <div className="space-y-4">
      <PdfDrop accept=".txt,.md,.doc,.docx" onFiles={(list) => { if (list[0]) handleTxtOrDoc(list[0]); }} label="Drop a .txt / .md file or type directly below" />
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document Title" className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-semibold" />
      <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-xl border border-border bg-background p-4 text-sm" />
      <button type="button" onClick={exportPdf} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
        <Download className="h-3.5 w-3.5" /> Export A4 PDF
      </button>
    </div>
  );
}

// ── 6. PDF to JPG (Embedded JPEG Extractor) ─────────────────────────────────
export function PdfToJpgTool() {
  const [images, setImages] = useState<string[]>([]);
  const [info, setInfo] = useState("");

  const inspectPdf = async (f: File) => {
    const buf = new Uint8Array(await f.arrayBuffer());
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    // Scan for JPEG SOI (FF D8 FF) and EOI (FF D9) markers inside PDF streams
    const found: string[] = [];
    for (let i = 0; i < buf.length - 4; i++) {
      if (buf[i] === 0xff && buf[i + 1] === 0xd8 && buf[i + 2] === 0xff) {
        for (let j = i + 4; j < buf.length - 1; j++) {
          if (buf[j] === 0xff && buf[j + 1] === 0xd9) {
            const slice = buf.slice(i, j + 2);
            if (slice.length > 2048) {
              found.push(URL.createObjectURL(new Blob([slice], { type: "image/jpeg" })));
            }
            i = j;
            break;
          }
        }
      }
    }
    setImages(found);
    setInfo(
      found.length
        ? `Found ${found.length} embedded JPEG image(s) across ${doc.getPageCount()} pages.`
        : `PDF has ${doc.getPageCount()} pages, with no raw embedded JPEG streams.`
    );
  };

  return (
    <div className="space-y-4">
      <PdfDrop onFiles={(list) => { if (list[0]) inspectPdf(list[0]); }} label="Drop a PDF to extract embedded JPG images" />
      {info && <p className="text-xs text-muted-foreground">{info}</p>}
      {images.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {images.map((url, idx) => (
            <div key={url} className="rounded-xl border border-border bg-background p-3 space-y-2">
              <img src={url} alt={`Extracted ${idx + 1}`} className="max-h-48 w-full object-contain rounded" />
              <a href={url} download={`page-image-${idx + 1}.jpg`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                <Download className="h-3.5 w-3.5" /> Download JPG #{idx + 1}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
