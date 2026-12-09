import { useState, useEffect, useRef } from "react";
import { PDFDocument } from "pdf-lib";
import QRCode from "qrcode";
import { Upload, Download, Trash2 } from "lucide-react";

function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ImageDrop({
  onFiles,
  multiple = false,
  label = "Drop image(s) here or click to choose",
}: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  label?: string;
}) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/60 p-8 text-center transition-colors hover:border-gold">
      <Upload className="h-7 w-7 text-gold" />
      <p className="mt-2 text-sm font-medium text-foreground">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        JPG, PNG, WebP, AVIF · Processed locally in browser RAM (0 bytes uploaded)
      </p>
      <input
        type="file"
        accept="image/*"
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

// ── 1. Image Compressor ─────────────────────────────────────────────────────
export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg">("image/webp");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    loadImageFile(file).then((img) => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (cancelled || !blob) return;
          setOutBlob(blob);
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        format,
        quality / 100
      );
    });
    return () => {
      cancelled = true;
    };
  }, [file, quality, format]);

  const savedPct =
    file && outBlob ? Math.max(0, Math.round(((file.size - outBlob.size) / file.size) * 100)) : 0;

  return (
    <div className="space-y-5">
      <ImageDrop onFiles={(f) => { if (f[0]) setFile(f[0]); }} />
      {file && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Quality: {quality}%</span>
              <input type="range" min={10} max={98} value={quality} onChange={(e) => setQuality(+e.target.value)} className="w-full" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Output Format</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as "image/webp" | "image/jpeg")} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="image/webp">WebP (Smallest)</option>
                <option value="image/jpeg">JPEG</option>
              </select>
            </label>
          </div>
          {outBlob && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/40 bg-gold/10 p-4">
              <div className="text-xs space-y-1">
                <p>Original: <strong>{(file.size / 1024).toFixed(1)} KB</strong> → Compressed: <strong>{(outBlob.size / 1024).toFixed(1)} KB</strong></p>
                <p className="text-primary font-semibold">Saved {savedPct}%</p>
              </div>
              <button
                type="button"
                onClick={() => downloadBlob(outBlob, `compressed.${format === "image/webp" ? "webp" : "jpg"}`)}
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-ink"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          )}
          {previewUrl && <img src={previewUrl} alt="Compressed preview" className="max-h-72 rounded-xl border border-border object-contain mx-auto" />}
        </div>
      )}
    </div>
  );
}

// ── 2. Image Resizer ────────────────────────────────────────────────────────
export function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [w, setW] = useState(1200);
  const [h, setH] = useState(630);
  const [lock, setLock] = useState(true);

  const handleFile = async (f: File) => {
    setFile(f);
    const img = await loadImageFile(f);
    setOrigW(img.width);
    setOrigH(img.height);
    setW(img.width);
    setH(img.height);
  };

  const handleExport = async () => {
    if (!file) return;
    const img = await loadImageFile(file);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, w);
    canvas.height = Math.max(1, h);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `resized-${w}x${h}.png`);
    }, "image/png");
  };

  return (
    <div className="space-y-5">
      <ImageDrop onFiles={(f) => { if (f[0]) handleFile(f[0]); }} />
      {file && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">Original dimensions: {origW} × {origH} px</p>
          <div className="flex flex-wrap gap-2">
            {[
              ["OG Image (1200×630)", 1200, 630],
              ["Instagram Square (1080×1080)", 1080, 1080],
              ["YouTube Thumb (1280×720)", 1280, 720],
            ].map(([label, pw, ph]) => (
              <button
                key={String(label)}
                type="button"
                onClick={() => { setLock(false); setW(Number(pw)); setH(Number(ph)); }}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs hover:border-gold"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Width (px)</span>
              <input
                type="number"
                value={w}
                onChange={(e) => {
                  const nw = Math.max(1, +e.target.value || 1);
                  setW(nw);
                  if (lock && origW) setH(Math.round((nw / origW) * origH));
                }}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Height (px)</span>
              <input
                type="number"
                value={h}
                onChange={(e) => {
                  const nh = Math.max(1, +e.target.value || 1);
                  setH(nh);
                  if (lock && origH) setW(Math.round((nh / origH) * origW));
                }}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
            Lock aspect ratio
          </label>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
            <Download className="h-3.5 w-3.5" /> Resize &amp; Download PNG
          </button>
        </div>
      )}
    </div>
  );
}

// ── 3. JPG ↔ PNG ↔ WebP Converter ───────────────────────────────────────────
export function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState<"image/png" | "image/jpeg" | "image/webp">("image/webp");

  const convert = async () => {
    if (!file) return;
    const img = await loadImageFile(file);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (target === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);
    const ext = target === "image/png" ? "png" : target === "image/jpeg" ? "jpg" : "webp";
    canvas.toBlob((b) => b && downloadBlob(b, `converted.${ext}`), target, 0.9);
  };

  return (
    <div className="space-y-5">
      <ImageDrop onFiles={(f) => { if (f[0]) setFile(f[0]); }} />
      {file && (
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs text-muted-foreground">Loaded: <strong>{file.name}</strong></span>
          <select value={target} onChange={(e) => setTarget(e.target.value as typeof target)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="image/webp">Convert to WebP</option>
            <option value="image/png">Convert to PNG</option>
            <option value="image/jpeg">Convert to JPG</option>
          </select>
          <button type="button" onClick={convert} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
            <Download className="h-3.5 w-3.5" /> Convert &amp; Download
          </button>
        </div>
      )}
    </div>
  );
}

// ── 4. Image to PDF ─────────────────────────────────────────────────────────
export function ImageToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const generatePdf = async () => {
    if (!files.length) return;
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      for (const file of files) {
        const img = await loadImageFile(file);
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const jpgBlob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.92));
        if (!jpgBlob) continue;
        const bytes = await jpgBlob.arrayBuffer();
        const embedded = await pdf.embedJpg(bytes);
        const page = pdf.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }
      const pdfBytes = await pdf.save();
      downloadBlob(new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }), "images-combined.pdf");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <ImageDrop multiple onFiles={(list) => setFiles((prev) => [...prev, ...list])} label="Drop 1 or more images to convert into PDF" />
      {files.length > 0 && (
        <div className="space-y-3">
          <ul className="space-y-2">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs">
                <span>{idx + 1}. {f.name} ({(f.size / 1024).toFixed(0)} KB)</span>
                <button type="button" onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))} className="text-rose-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" disabled={busy} onClick={generatePdf} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
            <Download className="h-3.5 w-3.5" /> {busy ? "Generating PDF..." : "Generate & Download PDF"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── 5. Background Remover (Local Chroma/Edge Mask) ──────────────────────────
export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState(38);
  const [previewUrl, setPreviewUrl] = useState("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    loadImageFile(file).then((img) => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      // Sample top-left pixel as background color
      const bgR = d[0] ?? 255, bgG = d[1] ?? 255, bgB = d[2] ?? 255;
      const maxDist = tolerance * 2.5;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.sqrt(
          Math.pow((d[i] ?? 0) - bgR, 2) + Math.pow((d[i + 1] ?? 0) - bgG, 2) + Math.pow((d[i + 2] ?? 0) - bgB, 2)
        );
        if (dist < maxDist) {
          d[i + 3] = 0;
        } else if (dist < maxDist + 20) {
          d[i + 3] = Math.round(((dist - maxDist) / 20) * 255);
        }
      }
      ctx.putImageData(imageData, 0, 0);
      canvas.toBlob((blob) => {
        if (cancelled || !blob) return;
        setOutBlob(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }, "image/png");
    });
    return () => { cancelled = true; };
  }, [file, tolerance]);

  return (
    <div className="space-y-4">
      <ImageDrop onFiles={(f) => { if (f[0]) setFile(f[0]); }} label="Drop logo or photo with solid background" />
      {file && (
        <div className="space-y-4">
          <label className="block space-y-1.5 max-w-sm">
            <span className="text-xs font-medium text-muted-foreground">Color Tolerance: {tolerance}</span>
            <input type="range" min={5} max={100} value={tolerance} onChange={(e) => setTolerance(+e.target.value)} className="w-full" />
          </label>
          {previewUrl && (
            <div className="rounded-xl border border-border bg-[repeating-conic-gradient(#e5e5e5_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-4">
              <img src={previewUrl} alt="Transparent preview" className="max-h-72 mx-auto object-contain" />
            </div>
          )}
          {outBlob && (
            <button type="button" onClick={() => downloadBlob(outBlob, "transparent-bg.png")} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
              <Download className="h-3.5 w-3.5" /> Download Transparent PNG
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── 6. Passport Photo Maker ─────────────────────────────────────────────────
export function PassportPhotoTool() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<"india" | "us">("india");

  const generateSheet = async () => {
    if (!file) return;
    const img = await loadImageFile(file);
    // 4x6 inch sheet at 300 DPI = 1200 x 1800 px (landscape 1800x1200)
    const sheet = document.createElement("canvas");
    sheet.width = 1800;
    sheet.height = 1200;
    const ctx = sheet.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheet.width, sheet.height);

    // India 35x45mm @300DPI = 413x531px; US 2x2in = 600x600px
    const pw = preset === "india" ? 413 : 560;
    const ph = preset === "india" ? 531 : 560;
    const cols = preset === "india" ? 4 : 3;
    const rows = 2;
    const gapX = Math.floor((sheet.width - cols * pw) / (cols + 1));
    const gapY = Math.floor((sheet.height - rows * ph) / (rows + 1));

    const srcAspect = img.width / img.height;
    const dstAspect = pw / ph;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (srcAspect > dstAspect) {
      sw = img.height * dstAspect;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / dstAspect;
      sy = (img.height - sh) / 2;
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = gapX + c * (pw + gapX);
        const y = gapY + r * (ph + gapY);
        ctx.drawImage(img, sx, sy, sw, sh, x, y, pw, ph);
        ctx.strokeStyle = "#cccccc";
        ctx.strokeRect(x, y, pw, ph);
      }
    }
    sheet.toBlob((b) => b && downloadBlob(b, `passport-sheet-${preset}.jpg`), "image/jpeg", 0.95);
  };

  return (
    <div className="space-y-4">
      <ImageDrop onFiles={(f) => { if (f[0]) setFile(f[0]); }} label="Upload your portrait photo" />
      {file && (
        <div className="flex flex-wrap items-center gap-4">
          <select value={preset} onChange={(e) => setPreset(e.target.value as "india" | "us")} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="india">India Passport / PAN (35×45mm · 8-up 4×6 Sheet)</option>
            <option value="us">US Visa (2×2 inch · 6-up 4×6 Sheet)</option>
          </select>
          <button type="button" onClick={generateSheet} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
            <Download className="h-3.5 w-3.5" /> Download 300-DPI Print Sheet
          </button>
        </div>
      )}
    </div>
  );
}

// ── 7. QR Code Generator ────────────────────────────────────────────────────
export function QrCodeTool() {
  const [text, setText] = useState("https://www.velzx.com");
  const [fg, setFg] = useState("#142d24");
  const [bg, setBg] = useState("#ffffff");
  const [dataUrl, setDataUrl] = useState("");
  const [svgStr, setSvgStr] = useState("");

  useEffect(() => {
    const val = text || "https://www.velzx.com";
    QRCode.toDataURL(val, { width: 512, margin: 2, color: { dark: fg, light: bg } }).then(setDataUrl).catch(() => {});
    QRCode.toString(val, { type: "svg", margin: 2, color: { dark: fg, light: bg } }).then(setSvgStr).catch(() => {});
  }, [text, fg, bg]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">URL, UPI (`upi://pay?pa=...`), or Text</span>
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm" />
        </label>
        <div className="flex gap-3 items-end">
          <label className="space-y-1 text-xs">
            <span>Color</span>
            <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="block h-10 w-14 rounded border border-border" />
          </label>
          <label className="space-y-1 text-xs">
            <span>Bg</span>
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="block h-10 w-14 rounded border border-border" />
          </label>
        </div>
      </div>
      {dataUrl && (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-background p-6">
          <img src={dataUrl} alt="Generated QR code" className="h-48 w-48 rounded-lg border border-border" />
          <div className="flex gap-3">
            <a href={dataUrl} download="velzx-qr.png" className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-ink">
              <Download className="h-3.5 w-3.5" /> PNG
            </a>
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([svgStr], { type: "image/svg+xml" }), "velzx-qr.svg")}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" /> SVG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── 8. Image Cropper ────────────────────────────────────────────────────────
export function ImageCropperTool() {
  const [file, setFile] = useState<File | null>(null);
  const [xPct, setXPct] = useState(10);
  const [yPct, setYPct] = useState(10);
  const [wPct, setWPct] = useState(80);
  const [hPct, setHPct] = useState(80);
  const previewRef = useRef<string>("");

  const handleFile = (f: File) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(f);
    setFile(f);
  };

  const cropAndDownload = async () => {
    if (!file) return;
    const img = await loadImageFile(file);
    const sx = Math.round((xPct / 100) * img.width);
    const sy = Math.round((yPct / 100) * img.height);
    const sw = Math.max(1, Math.round((wPct / 100) * img.width));
    const sh = Math.max(1, Math.round((hPct / 100) * img.height));
    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    canvas.toBlob((b) => b && downloadBlob(b, "cropped.png"), "image/png");
  };

  return (
    <div className="space-y-4">
      <ImageDrop onFiles={(f) => { if (f[0]) handleFile(f[0]); }} />
      {file && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4 text-xs">
            <label>Left % ({xPct}%)<input type="range" min={0} max={80} value={xPct} onChange={(e) => setXPct(+e.target.value)} className="w-full" /></label>
            <label>Top % ({yPct}%)<input type="range" min={0} max={80} value={yPct} onChange={(e) => setYPct(+e.target.value)} className="w-full" /></label>
            <label>Width % ({wPct}%)<input type="range" min={10} max={100 - xPct} value={wPct} onChange={(e) => setWPct(+e.target.value)} className="w-full" /></label>
            <label>Height % ({hPct}%)<input type="range" min={10} max={100 - yPct} value={hPct} onChange={(e) => setHPct(+e.target.value)} className="w-full" /></label>
          </div>
          <div className="relative inline-block overflow-hidden rounded-xl border border-border">
            <img src={previewRef.current} alt="Crop preview" className="max-h-72 block" />
            <div
              className="pointer-events-none absolute border-2 border-gold bg-gold/10"
              style={{ left: `${xPct}%`, top: `${yPct}%`, width: `${wPct}%`, height: `${hPct}%` }}
            />
          </div>
          <div>
            <button type="button" onClick={cropAndDownload} className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-ink">
              <Download className="h-3.5 w-3.5" /> Crop &amp; Download PNG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
