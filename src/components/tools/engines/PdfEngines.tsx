import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  Upload,
  Download,
  Trash2,
  FileText,
  ArrowUp,
  ArrowDown,
  ScanText,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

async function loadPdfJs() {
  const pdfjsLib = await import("pdfjs-dist");
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
  return pdfjsLib;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Normalizes Unicode characters unsupported by pdf-lib WinAnsi StandardFonts
 * so Word-to-PDF never crashes on symbols like ₹, smart quotes, dashes, or bullets.
 */
function toWinAnsiSafe(text: string): string {
  return text
    .replace(/₹/g, "Rs.")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/•/g, "*")
    .replace(/…/g, "...")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/✓|✔/g, "[OK]")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

async function renderPdfPageToCanvas(
  pdfDoc: any,
  pageNum: number,
  scale = 1.8
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  await page.render({ canvas, canvasContext: ctx || undefined, viewport }).promise;
  return canvas;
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
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/60 p-7 text-center transition-colors hover:border-gold">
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
interface QueuedPdf {
  id: string;
  file: File;
  pages: number | null;
  error?: string;
}

export function MergePdfTool() {
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const addFiles = async (list: File[]) => {
    setError("");
    const added: QueuedPdf[] = [];
    for (const file of list) {
      let pages: number | null = null;
      let fileError: string | undefined;
      try {
        const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        pages = doc.getPageCount();
      } catch {
        fileError = "Encrypted or unreadable PDF";
      }
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        pages,
        ...(fileError ? { error: fileError } : {}),
      });
    }
    setItems((prev) => [...prev, ...added]);
  };

  const move = (idx: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      const tmp = next[idx]!;
      next[idx] = next[target]!;
      next[target] = tmp;
      return next;
    });
  };

  const merge = async () => {
    setError("");
    if (items.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }
    setBusy(true);
    setStatus("Merging PDFs locally in browser RAM...");
    try {
      const merged = await PDFDocument.create();
      for (const item of items) {
        try {
          const bytes = await item.file.arrayBuffer();
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const pages = await merged.copyPages(doc, doc.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        } catch (err: any) {
          throw new Error(`Cannot merge "${item.file.name}": ${err?.message || "file may be password-protected."}`);
        }
      }
      const out = await merged.save();
      downloadBlob(new Blob([out as unknown as BlobPart], { type: "application/pdf" }), "merged-document.pdf");
      setStatus(`Merged ${items.length} PDFs (${merged.getPageCount()} total pages).`);
    } catch (err: any) {
      setStatus("");
      setError(err?.message || "Could not merge one of the PDFs.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PdfDrop multiple onFiles={addFiles} label="Drop 2 or more PDF files to merge" />

      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-foreground">
                  {idx + 1}. {item.file.name}
                </span>{" "}
                <span className="text-muted-foreground">
                  ({(item.file.size / 1024).toFixed(0)} KB
                  {item.pages !== null ? ` · ${item.pages} page${item.pages === 1 ? "" : "s"}` : ""})
                </span>
                {item.error && <p className="text-[11px] text-rose-500 mt-0.5">{item.error}</p>}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="rounded p-1 hover:bg-secondary disabled:opacity-30 cursor-pointer"
                  title="Move Up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  className="rounded p-1 hover:bg-secondary disabled:opacity-30 cursor-pointer"
                  title="Move Down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                  className="rounded p-1 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        disabled={busy || items.length < 2}
        onClick={merge}
        className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink hover:opacity-90 disabled:opacity-50 cursor-pointer"
      >
        {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
        {busy ? "Merging..." : "Merge & Download PDF"}
      </button>

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-rose-500 font-medium">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
      {status && !error && (
        <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {status}
        </p>
      )}
    </div>
  );
}

// ── 2. Split PDF ────────────────────────────────────────────────────────────
export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [range, setRange] = useState("1");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleFile = async (f: File) => {
    setFile(f);
    setError("");
    setStatus("Reading PDF pages...");
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const count = doc.getPageCount();
      setTotalPages(count);
      setRange(count > 1 ? `1-${Math.min(2, count)}` : "1");
      setStatus(`Loaded "${f.name}" — ${count} page${count === 1 ? "" : "s"} detected.`);
    } catch (err: any) {
      setTotalPages(0);
      setStatus("");
      setError(`Could not read PDF: ${err?.message || "It may be password-protected or corrupted."}`);
    }
  };

  const parseIndices = (): number[] => {
    const indices = new Set<number>();
    for (const part of range.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      if (trimmed.includes("-")) {
        const [aStr, bStr] = trimmed.split("-");
        const a = parseInt((aStr || "").trim(), 10);
        const b = parseInt((bStr || "").trim(), 10);
        if (!isNaN(a) && !isNaN(b)) {
          const start = Math.min(a, b);
          const end = Math.max(a, b);
          for (let p = Math.max(1, start); p <= Math.min(totalPages, end); p++) {
            indices.add(p - 1);
          }
        }
      } else {
        const n = parseInt(trimmed, 10);
        if (!isNaN(n) && n >= 1 && n <= totalPages) indices.add(n - 1);
      }
    }
    return Array.from(indices).sort((a, b) => a - b);
  };

  const splitRange = async () => {
    if (!file) return;
    setError("");
    const list = parseIndices();
    if (!list.length) {
      setError(`Enter valid page numbers between 1 and ${totalPages} (e.g. 1-3, 5).`);
      return;
    }
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(doc, list);
      copied.forEach((p) => outDoc.addPage(p));
      const bytes = await outDoc.save();
      downloadBlob(
        new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        `extracted-${file.name}`
      );
      setStatus(`Extracted ${copied.length} page(s) into a new PDF.`);
    } catch (err: any) {
      setError(err?.message || "Failed to extract pages from this PDF.");
    } finally {
      setBusy(false);
    }
  };

  const splitAllIndividual = async () => {
    if (!file || totalPages < 1) return;
    setError("");
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const base = file.name.replace(/\.pdf$/i, "");
      for (let i = 0; i < totalPages; i++) {
        const outDoc = await PDFDocument.create();
        const [page] = await outDoc.copyPages(doc, [i]);
        if (page) outDoc.addPage(page);
        const bytes = await outDoc.save();
        downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), `${base}-page-${i + 1}.pdf`);
      }
      setStatus(`Downloaded ${totalPages} individual single-page PDFs.`);
    } catch (err: any) {
      setError(err?.message || "Failed to split pages.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PdfDrop
        onFiles={(list) => {
          if (list[0]) handleFile(list[0]);
        }}
        label="Drop a PDF file to extract or split pages"
      />
      {file && totalPages > 0 && (
        <div className="space-y-4 rounded-xl border border-border bg-background/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block space-y-1.5 flex-1 min-w-[200px]">
              <span className="text-xs font-semibold text-foreground">
                Page Range to Extract (1 to {totalPages})
              </span>
              <input
                type="text"
                value={range}
                onChange={(e) => setRange(e.target.value)}
                placeholder="e.g. 1-3, 5"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRange(Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n % 2 === 1).join(","))}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-[11px] font-medium hover:border-gold cursor-pointer"
            >
              Odd Pages
            </button>
            <button
              type="button"
              onClick={() => setRange(Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n % 2 === 0).join(","))}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-[11px] font-medium hover:border-gold cursor-pointer"
            >
              Even Pages
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={splitRange}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {busy ? "Splitting..." : "Extract Selected Pages"}
            </button>
            {totalPages > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={splitAllIndividual}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs font-semibold hover:border-gold disabled:opacity-50 cursor-pointer"
              >
                Split Every Page ({totalPages} PDFs)
              </button>
            )}
          </div>
        </div>
      )}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-rose-500 font-medium">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
      {status && !error && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}

// ── 3. Compress PDF (Smart Visual + Lossless Modes) ─────────────────────────
export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"smart" | "lossless">("smart");
  const [quality, setQuality] = useState<number>(0.65);
  const [scale, setScale] = useState<number>(1.35);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ before: number; after: number; note?: string } | null>(null);

  const compress = async (f: File) => {
    setFile(f);
    setBusy(true);
    setError("");
    setResult(null);
    setProgress("Loading PDF...");

    try {
      const arrayBuf = await f.arrayBuffer();

      if (mode === "lossless") {
        const doc = await PDFDocument.load(arrayBuf, { ignoreEncryption: true });
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
        doc.setProducer("");
        const bytes = await doc.save({ useObjectStreams: true });
        const outBytes = bytes.byteLength < f.size ? bytes : new Uint8Array(arrayBuf);
        setResult({
          before: f.size,
          after: outBytes.byteLength,
          ...(bytes.byteLength >= f.size
            ? { note: "PDF was already losslessly packed — try Smart Visual Compression for larger size reduction." }
            : {}),
        });
        downloadBlob(new Blob([outBytes as unknown as BlobPart], { type: "application/pdf" }), `compressed-${f.name}`);
      } else {
        // Smart Visual Compression via pdfjs-dist canvas re-encoding (ideal for scanned/heavy PDFs)
        const pdfjsLib = await loadPdfJs();
        const srcPdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuf) }).promise;
        const outPdf = await PDFDocument.create();
        const total = srcPdf.numPages;

        for (let p = 1; p <= total; p++) {
          setProgress(`Optimizing page ${p} of ${total}...`);
          const canvas = await renderPdfPageToCanvas(srcPdf, p, scale);
          const jpgBlob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
          if (!jpgBlob) continue;
          const jpgBytes = await jpgBlob.arrayBuffer();
          const jpgImg = await outPdf.embedJpg(jpgBytes);
          // Preserve physical point dimensions at standard 72 DPI proportionality
          const pageW = (canvas.width / scale);
          const pageH = (canvas.height / scale);
          const page = outPdf.addPage([pageW, pageH]);
          page.drawImage(jpgImg, { x: 0, y: 0, width: pageW, height: pageH });
        }

        const outBytes = await outPdf.save({ useObjectStreams: true });
        setResult({
          before: f.size,
          after: outBytes.byteLength,
          ...(outBytes.byteLength >= f.size
            ? { note: "File was already tightly compressed; try lowering DPI or JPEG Quality slider." }
            : {}),
        });
        downloadBlob(new Blob([outBytes as unknown as BlobPart], { type: "application/pdf" }), `compressed-${f.name}`);
      }
      setProgress("");
    } catch (err: any) {
      setProgress("");
      setError(`Compression failed: ${err?.message || "Unable to process this PDF."}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compression Mode Selector */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("smart")}
          className={`rounded-xl border p-3.5 text-left cursor-pointer transition-all ${
            mode === "smart" ? "border-gold bg-gold/10" : "border-border bg-background hover:border-gold/50"
          }`}
        >
          <p className="text-xs font-bold text-foreground">Smart Image Compression (50–85% Smaller)</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Best for scanned PDFs, invoices &amp; image-heavy documents.
          </p>
        </button>
        <button
          type="button"
          onClick={() => setMode("lossless")}
          className={`rounded-xl border p-3.5 text-left cursor-pointer transition-all ${
            mode === "lossless" ? "border-gold bg-gold/10" : "border-border bg-background hover:border-gold/50"
          }`}
        >
          <p className="text-xs font-bold text-foreground">Lossless Metadata &amp; Stream Optimization</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Keeps 100% selectable text layers intact; strips hidden metadata.
          </p>
        </button>
      </div>

      {mode === "smart" && (
        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-border bg-background/60 p-4 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-foreground">
              Compression Level (JPEG Quality: {Math.round(quality * 100)}%)
            </span>
            <input
              type="range"
              min={0.35}
              max={0.9}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-foreground">Resolution Clarity</span>
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs"
            >
              <option value={1.0}>Maximum Compression (72 DPI)</option>
              <option value={1.35}>Balanced / Recommended (~100 DPI)</option>
              <option value={1.8}>High Readability (~130 DPI)</option>
            </select>
          </label>
        </div>
      )}

      <PdfDrop
        onFiles={(list) => {
          if (list[0]) compress(list[0]);
        }}
        label={busy ? progress || "Compressing PDF..." : "Drop a PDF to compress & download"}
      />

      {file && result && (
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-xs space-y-1">
          <div>
            Original: <strong>{(result.before / 1024).toFixed(1)} KB</strong> → Compressed:{" "}
            <strong>{(result.after / 1024).toFixed(1)} KB</strong>{" "}
            {result.after < result.before && (
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                ({(((result.before - result.after) / result.before) * 100).toFixed(1)}% smaller)
              </span>
            )}
          </div>
          {result.note && <p className="text-[11px] text-muted-foreground">{result.note}</p>}
        </div>
      )}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-rose-500 font-medium">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// ── 4. PDF to Word (.doc) with Real PDF.js Text Extraction + Scanned OCR ────
export function PdfToWordTool() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extracted, setExtracted] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [isScannedPdf, setIsScannedPdf] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [renderedImages, setRenderedImages] = useState<string[]>([]);

  const handlePdf = async (f: File) => {
    setPdfFile(f);
    setBusy(true);
    setError("");
    setExtracted("");
    setIsScannedPdf(false);
    setRenderedImages([]);
    setStatus("Parsing PDF streams with PDF.js...");

    try {
      const pdfjsLib = await loadPdfJs();
      const bytes = new Uint8Array(await f.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
      setPageCount(doc.numPages);

      const pageTexts: string[] = [];
      let totalChars = 0;

      for (let p = 1; p <= doc.numPages; p++) {
        const page = await doc.getPage(p);
        const textContent = await page.getTextContent();

        // Reconstruct lines properly by sorting/grouping text items by vertical Y coordinate
        const items = textContent.items as Array<{ str?: string; transform?: number[] }>;
        let lastY: number | null = null;
        let pageLines: string[] = [];
        let currentLine = "";

        for (const it of items) {
          const str = it.str || "";
          const y = it.transform ? Math.round(it.transform[5] ?? 0) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
            if (currentLine.trim()) pageLines.push(currentLine.trim());
            currentLine = str;
          } else {
            currentLine += (currentLine && str && !currentLine.endsWith(" ") && !str.startsWith(" ") ? " " : "") + str;
          }
          if (y !== null) lastY = y;
        }
        if (currentLine.trim()) pageLines.push(currentLine.trim());

        const pageText = pageLines.join("\n").trim();
        totalChars += pageText.length;
        pageTexts.push(`--- Page ${p} ---\n${pageText}`);
      }

      if (totalChars >= 25) {
        setExtracted(pageTexts.join("\n\n"));
        setStatus(`Extracted clean text from ${doc.numPages} page(s) of "${f.name}".`);
      } else {
        // Scanned image PDF detected (no embedded text layer)
        setIsScannedPdf(true);
        setStatus(
          `"${f.name}" (${doc.numPages} page${doc.numPages === 1 ? "" : "s"}) is a scanned image PDF with no selectable text layer. Click "Run OCR Text Recognition" below or export pages directly to Word!`
        );
        // Generate previews for page snapshots so user can also download image-backed .doc immediately
        const imgs: string[] = [];
        const previewLimit = Math.min(doc.numPages, 10);
        for (let p = 1; p <= previewLimit; p++) {
          const canvas = await renderPdfPageToCanvas(doc, p, 1.6);
          imgs.push(canvas.toDataURL("image/jpeg", 0.88));
        }
        setRenderedImages(imgs);
      }
    } catch (err: any) {
      setStatus("");
      setError(`Could not parse PDF: ${err?.message || "Ensure the file is a valid unencrypted PDF."}`);
    } finally {
      setBusy(false);
    }
  };

  const runOcr = async () => {
    if (!pdfFile) return;
    setBusy(true);
    setError("");
    setOcrProgress("Initializing local Tesseract OCR engine...");
    try {
      const [pdfjsLib, { createWorker }] = await Promise.all([
        loadPdfJs(),
        import("tesseract.js"),
      ]);
      const bytes = new Uint8Array(await pdfFile.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: bytes }).promise;

      const worker = await createWorker("eng", 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setOcrProgress(`Recognizing text (${Math.round((m.progress || 0) * 100)}%)...`);
          }
        },
      });

      const ocrPages: string[] = [];
      for (let p = 1; p <= doc.numPages; p++) {
        setOcrProgress(`OCR Scanning Page ${p} of ${doc.numPages}...`);
        const canvas = await renderPdfPageToCanvas(doc, p, 2.0);
        const { data } = await worker.recognize(canvas);
        ocrPages.push(`--- Page ${p} ---\n${(data.text || "").trim()}`);
      }

      await worker.terminate();
      const combined = ocrPages.join("\n\n");
      setExtracted(combined || "No text could be recognized on the scanned pages.");
      setStatus(`OCR completed across ${doc.numPages} scanned page(s)!`);
      setOcrProgress("");
    } catch (err: any) {
      setOcrProgress("");
      setError(`OCR failed: ${err?.message || "Check internet access for OCR language model on first run."}`);
    } finally {
      setBusy(false);
    }
  };

  const downloadTextDoc = () => {
    const safeHtml = extracted
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .split(/\n{2,}/)
      .map((para) => `<p style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5;margin:0 0 10pt;">${para.replace(/\n/g, "<br/>")}</p>`)
      .join("\n");

    const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${pdfFile?.name || "Document"}</title></head><body>${safeHtml}</body></html>`;
    const baseName = pdfFile?.name.replace(/\.pdf$/i, "") || "extracted-document";
    downloadBlob(new Blob(["\ufeff", wordHtml], { type: "application/msword" }), `${baseName}.doc`);
  };

  const downloadImageBackedDoc = () => {
    const imgBlocks = renderedImages
      .map(
        (src, i) =>
          `<div style="page-break-after:always;text-align:center;"><img src="${src}" alt="Page ${i + 1}" style="max-width:100%;height:auto;" /></div>`
      )
      .join("\n");
    const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${pdfFile?.name || "Scanned Document"}</title></head><body>${imgBlocks}</body></html>`;
    const baseName = pdfFile?.name.replace(/\.pdf$/i, "") || "scanned-document";
    downloadBlob(new Blob(["\ufeff", wordHtml], { type: "application/msword" }), `${baseName}-pages.doc`);
  };

  return (
    <div className="space-y-4">
      <PdfDrop
        onFiles={(list) => {
          if (list[0]) handlePdf(list[0]);
        }}
        label={busy && !ocrProgress ? "Parsing PDF..." : "Drop any PDF (Text or Scanned) to convert into Word"}
      />

      {status && (
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-gold shrink-0" />
          <span>{status}</span>
        </p>
      )}

      {error && (
        <p className="text-xs font-medium text-rose-500 flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {/* Scanned PDF Options */}
      {isScannedPdf && !extracted && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
          <p className="text-xs font-semibold text-foreground">
            Scanned PDF Detected ({pageCount} page{pageCount === 1 ? "" : "s"}) — Choose Conversion Method:
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={runOcr}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-xs font-bold text-ink hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <ScanText className="h-3.5 w-3.5" />}
              {ocrProgress || "Run OCR Text Recognition (Editable Word)"}
            </button>
            {renderedImages.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={downloadImageBackedDoc}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs font-semibold hover:border-gold cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                Download Word (.doc) with Page Images
              </button>
            )}
          </div>
        </div>
      )}

      {extracted && (
        <>
          <textarea
            rows={10}
            value={extracted}
            onChange={(e) => setExtracted(e.target.value)}
            className="w-full rounded-xl border border-border bg-background p-4 text-xs sm:text-sm leading-relaxed font-sans"
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={downloadTextDoc}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink hover:opacity-90 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" /> Download Word (.doc)
            </button>
            {renderedImages.length > 0 && (
              <button
                type="button"
                onClick={downloadImageBackedDoc}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs font-semibold hover:border-gold cursor-pointer"
              >
                Download Image-Preserved Word (.doc)
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ── 5. Word (.docx / .txt / .md) to PDF ─────────────────────────────────────
export function WordToPdfTool() {
  const [title, setTitle] = useState("Project Proposal & Scope");
  const [body, setBody] = useState(
    "Prepared locally in browser RAM using VelzX Word-to-PDF.\n\nDrop a .docx, .txt, or .md file above, or paste your document text below and click Export A4 PDF."
  );
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleTxtOrDoc = async (f: File) => {
    setError("");
    setStatus(`Reading "${f.name}"...`);
    const cleanName = f.name.replace(/\.[^.]+$/, "");
    setTitle(cleanName);

    try {
      if (f.name.toLowerCase().endsWith(".docx")) {
        const mammoth = await import("mammoth");
        const res = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
        const text = (res.value || "").trim();
        if (!text) {
          setError("The .docx file contained no readable text paragraphs.");
          return;
        }
        setBody(text);
        setStatus(`Extracted text from "${f.name}" cleanly.`);
      } else if (
        f.name.toLowerCase().endsWith(".txt") ||
        f.name.toLowerCase().endsWith(".md") ||
        f.type.startsWith("text/")
      ) {
        setBody(await f.text());
        setStatus(`Loaded text from "${f.name}".`);
      } else {
        setError("Legacy binary .doc files cannot be parsed directly in browser — please save as .docx or paste the text below.");
      }
    } catch (err: any) {
      setStatus("");
      setError(`Could not parse file: ${err?.message || "Invalid Word document."}`);
    }
  };

  const exportPdf = async () => {
    setError("");
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      let page = pdf.addPage([595.28, 841.89]); // A4
      let y = 785;

      const safeTitle = toWinAnsiSafe(title || "Document");
      const safeBody = toWinAnsiSafe(body || "");

      page.drawText(safeTitle, { x: 48, y, size: 17, font: bold, color: rgb(0.05, 0.16, 0.11) });
      y -= 30;

      const lines = safeBody.split(/\r?\n/);
      for (const rawLine of lines) {
        const words = rawLine.split(" ");
        let current = "";
        for (const w of words) {
          const next = current ? `${current} ${w}` : w;
          if (font.widthOfTextAtSize(next, 11) > 495) {
            if (y < 55) {
              page = pdf.addPage([595.28, 841.89]);
              y = 790;
            }
            page.drawText(current, { x: 48, y, size: 11, font, color: rgb(0.15, 0.15, 0.15) });
            y -= 16;
            current = w;
          } else {
            current = next;
          }
        }
        if (y < 55) {
          page = pdf.addPage([595.28, 841.89]);
          y = 790;
        }
        page.drawText(current, { x: 48, y, size: 11, font, color: rgb(0.15, 0.15, 0.15) });
        y -= 16;
      }

      const bytes = await pdf.save();
      downloadBlob(
        new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        `${safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "document"}.pdf`
      );
      setStatus("A4 PDF exported successfully!");
    } catch (err: any) {
      setError(`Export failed: ${err?.message || "Unable to build PDF."}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PdfDrop
        accept=".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        onFiles={(list) => {
          if (list[0]) handleTxtOrDoc(list[0]);
        }}
        label="Drop a .docx, .txt, or .md file to convert to PDF"
      />
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Document Title"
        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-semibold"
      />
      <textarea
        rows={8}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="w-full rounded-xl border border-border bg-background p-4 text-sm leading-relaxed"
      />
      <button
        type="button"
        disabled={busy}
        onClick={exportPdf}
        className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink hover:opacity-90 disabled:opacity-50 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" />
        {busy ? "Generating PDF..." : "Export A4 PDF"}
      </button>
      {error && (
        <p className="text-xs text-rose-500 font-medium flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
      {status && !error && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}

// ── 6. PDF to JPG / PNG (Full Page Canvas Renderer via PDF.js) ──────────────
interface RenderedPageImage {
  pageNum: number;
  url: string;
  width: number;
  height: number;
}

export function PdfToJpgTool() {
  const [images, setImages] = useState<RenderedPageImage[]>([]);
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [scale, setScale] = useState<number>(2.0);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [baseName, setBaseName] = useState("page");

  const renderAllPages = async (f: File) => {
    setBusy(true);
    setError("");
    setImages([]);
    setBaseName(f.name.replace(/\.pdf$/i, "") || "page");
    setInfo("Rendering PDF pages in high resolution...");

    try {
      const pdfjsLib = await loadPdfJs();
      const buf = new Uint8Array(await f.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: buf }).promise;
      const rendered: RenderedPageImage[] = [];

      for (let p = 1; p <= doc.numPages; p++) {
        setInfo(`Rendering page ${p} of ${doc.numPages}...`);
        const canvas = await renderPdfPageToCanvas(doc, p, scale);
        const mime = format === "png" ? "image/png" : "image/jpeg";
        const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, 0.92));
        if (blob) {
          rendered.push({
            pageNum: p,
            url: URL.createObjectURL(blob),
            width: canvas.width,
            height: canvas.height,
          });
        }
      }

      setImages(rendered);
      setInfo(`Rendered ${rendered.length} page(s) from "${f.name}" as ${format.toUpperCase()}.`);
    } catch (err: any) {
      setInfo("");
      setError(`Could not render PDF: ${err?.message || "Please check that this is a valid unencrypted PDF."}`);
    } finally {
      setBusy(false);
    }
  };

  const downloadAll = () => {
    for (const img of images) {
      const a = document.createElement("a");
      a.href = img.url;
      a.download = `${baseName}-page-${img.pageNum}.${format === "png" ? "png" : "jpg"}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-border bg-background/60 p-4 text-xs">
        <label className="space-y-1">
          <span className="font-semibold text-foreground">Output Image Format</span>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as "jpeg" | "png")}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs"
          >
            <option value="jpeg">JPG (.jpg) — Compact &amp; Universal</option>
            <option value="png">PNG (.png) — Sharp Lossless Text</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-foreground">Render Resolution</span>
          <select
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs"
          >
            <option value={1.5}>Standard (1.5x)</option>
            <option value={2.0}>HD Quality (2.0x - Recommended)</option>
            <option value={3.0}>Ultra Print (3.0x)</option>
          </select>
        </label>
      </div>

      <PdfDrop
        onFiles={(list) => {
          if (list[0]) renderAllPages(list[0]);
        }}
        label={busy ? info || "Rendering pages..." : "Drop any PDF to convert every page to JPG / PNG"}
      />

      {error && (
        <p className="text-xs text-rose-500 font-medium flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      {info && !error && <p className="text-xs text-muted-foreground">{info}</p>}

      {images.length > 0 && (
        <div className="space-y-4">
          {images.length > 1 && (
            <button
              type="button"
              onClick={downloadAll}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink hover:opacity-90 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download All {images.length} Pages
            </button>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img) => (
              <div key={img.pageNum} className="rounded-xl border border-border bg-background p-3 space-y-2 shadow-xs">
                <img
                  src={img.url}
                  alt={`Page ${img.pageNum}`}
                  className="max-h-56 w-full object-contain rounded border border-border/50 bg-white"
                />
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>
                    Page {img.pageNum} ({img.width}×{img.height}px)
                  </span>
                  <a
                    href={img.url}
                    download={`${baseName}-page-${img.pageNum}.${format === "png" ? "png" : "jpg"}`}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:text-gold"
                  >
                    <Download className="h-3.5 w-3.5" /> Save {format === "png" ? "PNG" : "JPG"}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
