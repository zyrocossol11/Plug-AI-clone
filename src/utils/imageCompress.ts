const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const PASSTHROUGH_MAX_DIM = 1280;
const PASSTHROUGH_MAX_DATA_URL_LENGTH = 900_000;
const TARGET_MAX_DATA_URL_LENGTH = 3_200_000;
const HARD_MAX_DATA_URL_LENGTH = 3_600_000;

const COMPRESSION_PASSES: ReadonlyArray<{ maxDim: number; quality: number }> = [
  { maxDim: 1280, quality: 0.84 },
  { maxDim: 1280, quality: 0.72 },
  { maxDim: 1024, quality: 0.62 },
  { maxDim: 800, quality: 0.55 },
];

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read that image file. Try another screenshot.'));
      }
    };
    reader.onerror = () =>
      reject(new Error('Could not read that image file. Try another screenshot.'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Could not read that image file. Try another screenshot.'));
    img.src = src;
  });
}

function encodeJpeg(img: HTMLImageElement, maxDim: number, quality: number): string | null {
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Reads an image file or shared blob and downscales/compresses it as JPEG when
 * needed so JSON requests stay safely within Vercel's 4.5 MB function payload limit.
 */
export async function compressImageToDataUrl(blob: Blob): Promise<string> {
  if (blob.type && !blob.type.startsWith('image/')) {
    throw new Error('Please choose a PNG, JPEG, or WebP screenshot.');
  }
  if (blob.size > MAX_INPUT_BYTES) {
    throw new Error('Screenshot is too large. Please keep images under 15 MB.');
  }

  const rawDataUrl = await readBlobAsDataUrl(blob);
  const img = await loadImage(rawDataUrl);

  if (
    img.width <= PASSTHROUGH_MAX_DIM &&
    img.height <= PASSTHROUGH_MAX_DIM &&
    rawDataUrl.length <= PASSTHROUGH_MAX_DATA_URL_LENGTH
  ) {
    return rawDataUrl;
  }

  let candidate = rawDataUrl;
  for (const pass of COMPRESSION_PASSES) {
    const encoded = encodeJpeg(img, pass.maxDim, pass.quality);
    if (!encoded) break;
    candidate = encoded;
    if (candidate.length <= TARGET_MAX_DATA_URL_LENGTH) {
      return candidate;
    }
  }

  if (candidate.length > HARD_MAX_DATA_URL_LENGTH) {
    throw new Error('Screenshot is too large to upload. Try cropping to the chat area.');
  }

  return candidate;
}
