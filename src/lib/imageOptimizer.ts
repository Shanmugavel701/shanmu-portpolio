/**
 * Client-Side Image Optimization and Conversion Engine
 *
 * Automatically converts any uploaded image (PNG, JPG, BMP, GIF, SVG, etc.)
 * into high-performance, modern WebP format (.webp) with smart resolution
 * clamping and lossy quality compression (default 82% quality).
 */

export interface ImageOptimizationOptions {
  /** Target lossy quality from 0.1 to 1.0. Default: 0.82 (optimal 80-92% size reduction with zero visible loss) */
  quality?: number;
  /** Maximum allowed width in pixels. Maintains aspect ratio. Default: 1920 */
  maxWidth?: number;
  /** Maximum allowed height in pixels. Maintains aspect ratio. Default: 1080 */
  maxHeight?: number;
}

export interface OptimizationResult {
  /** Optimized File object ready for upload (MIME: image/webp) */
  file: File;
  /** Binary WebP Blob */
  blob: Blob;
  /** Base64 DataURL for immediate preview or inline storage */
  dataUrl: string;
  /** Original file size in bytes */
  originalSize: number;
  /** Optimized file size in bytes */
  optimizedSize: number;
  /** Human-readable original size (e.g. "4.2 MB") */
  originalFormatted: string;
  /** Human-readable optimized size (e.g. "145 KB") */
  optimizedFormatted: string;
  /** Number of bytes saved */
  savedBytes: number;
  /** Percentage saved (e.g. 96.5) */
  savedPercent: number;
  /** Image dimensions */
  dimensions: {
    originalWidth: number;
    originalHeight: number;
    width: number;
    height: number;
  };
  /** Output format */
  format: "webp";
}

/**
 * Format bytes into human-readable string (KB, MB, GB)
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes <= 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i] || "B"}`;
}

/**
 * Optimizes an image File and converts it directly to modern WebP format.
 *
 * @param file The original HTML5 File from an <input type="file">
 * @param options Optimization options (quality, maxWidth, maxHeight)
 * @returns Promise<OptimizationResult>
 */
export async function optimizeImageToWebP(
  file: File,
  options: ImageOptimizationOptions = {}
): Promise<OptimizationResult> {
  const {
    quality = 0.82,
    maxWidth = 1920,
    maxHeight = 1080,
  } = options;

  if (!file.type.startsWith("image/")) {
    throw new Error(`File "${file.name}" is not a recognized image format.`);
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      try {
        const origWidth = img.naturalWidth || img.width;
        const origHeight = img.naturalHeight || img.height;

        // Calculate proportional aspect ratio scaling
        let targetWidth = origWidth;
        let targetHeight = origHeight;

        if (targetWidth > maxWidth || targetHeight > maxHeight) {
          const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight);
          targetWidth = Math.max(1, Math.round(targetWidth * ratio));
          targetHeight = Math.max(1, Math.round(targetHeight * ratio));
        }

        // Draw onto high-quality HTML5 Canvas
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: false });

        if (!ctx) {
          reject(new Error("Unable to initialize canvas 2D rendering context."));
          return;
        }

        // High quality bicubic interpolation
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        // Convert canvas buffer to WebP Blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to encode image buffer to WebP format."));
              return;
            }

            // Create new File with .webp extension
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            const webpFileName = `${baseName}.webp`;
            const webpFile = new File([blob], webpFileName, {
              type: "image/webp",
              lastModified: Date.now(),
            });

            // Generate DataURL for instant preview
            const reader = new FileReader();
            reader.onload = () => {
              const dataUrl = (reader.result as string) || "";
              const originalSize = file.size;
              const optimizedSize = blob.size;
              const savedBytes = Math.max(0, originalSize - optimizedSize);
              const savedPercent =
                originalSize > 0
                  ? Math.round(((originalSize - optimizedSize) / originalSize) * 1000) / 10
                  : 0;

              resolve({
                file: webpFile,
                blob,
                dataUrl,
                originalSize,
                optimizedSize,
                originalFormatted: formatBytes(originalSize),
                optimizedFormatted: formatBytes(optimizedSize),
                savedBytes,
                savedPercent,
                dimensions: {
                  originalWidth: origWidth,
                  originalHeight: origHeight,
                  width: targetWidth,
                  height: targetHeight,
                },
                format: "webp",
              });
            };
            reader.onerror = () => {
              reject(new Error("Failed to generate WebP preview data string."));
            };
            reader.readAsDataURL(blob);
          },
          "image/webp",
          quality
        );
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Failed to decode image file "${file.name}".`));
    };

    img.src = objectUrl;
  });
}
