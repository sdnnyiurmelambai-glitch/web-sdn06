export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_RAW_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB
export const MAX_DATA_URL_LENGTH = 720_000; // Aman di bawah batas Firestore 1 MiB

const COMPRESS_STEPS: Array<{ maxWidth: number; quality: number }> = [
  { maxWidth: 1080, quality: 0.78 },
  { maxWidth: 920, quality: 0.72 },
  { maxWidth: 780, quality: 0.65 },
  { maxWidth: 640, quality: 0.56 },
];

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function formatBytesLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = Math.round(bytes / 1024);
  if (kb < 1024) return `${kb} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
    img.src = src;
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(blob);
  });
}

function renderCompressedJpeg(
  img: HTMLImageElement,
  maxWidth: number,
  quality: number
): string {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  const scale = naturalW > maxWidth ? maxWidth / naturalW : 1;
  const width = Math.max(1, Math.round(naturalW * scale));
  const height = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', quality);
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Ukuran file foto maksimal 12 MB.');
  }

  const rawDataUrl = await readBlobAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  for (const step of COMPRESS_STEPS) {
    const compressed = renderCompressedJpeg(img, step.maxWidth, step.quality);
    if (compressed.length <= MAX_DATA_URL_LENGTH) {
      return compressed;
    }
  }

  throw new Error(
    'Foto masih terlalu besar setelah dikompresi. Gunakan foto dengan resolusi lebih kecil.'
  );
}

export const MAX_AVATAR_DATA_URL_LENGTH = 260_000;

const AVATAR_COMPRESS_STEPS: Array<{ maxWidth: number; quality: number }> = [
  { maxWidth: 420, quality: 0.78 },
  { maxWidth: 320, quality: 0.72 },
  { maxWidth: 240, quality: 0.65 },
];

export async function compressAvatarFileToDataUrl(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Ukuran file foto maksimal 12 MB.');
  }

  const rawDataUrl = await readBlobAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  for (const step of AVATAR_COMPRESS_STEPS) {
    const compressed = renderCompressedJpeg(img, step.maxWidth, step.quality);
    if (compressed.length <= MAX_AVATAR_DATA_URL_LENGTH) {
      return compressed;
    }
  }

  throw new Error('Foto avatar terlalu besar. Pilih foto yang lebih ringan.');
}

export const MAX_DOKUMENTASI_FOTOS = 5;
export const MAX_MULTI_DATA_URL_LENGTH = 135_000; // 5 foto + 1 salinan sampul = maks ~810 KB (< 1 MiB Firestore)
export const MAX_DOKUMENTASI_TOTAL_LENGTH = 880_000;

const MULTI_GALLERY_COMPRESS_STEPS: Array<{ maxWidth: number; quality: number }> = [
  { maxWidth: 960, quality: 0.72 },
  { maxWidth: 820, quality: 0.65 },
  { maxWidth: 700, quality: 0.58 },
  { maxWidth: 580, quality: 0.52 },
  { maxWidth: 480, quality: 0.45 },
  { maxWidth: 420, quality: 0.4 },
];

export async function compressDokumentasiMultiPhotoToDataUrl(
  file: File
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Ukuran file foto maksimal 12 MB.');
  }

  const rawDataUrl = await readBlobAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  for (const step of MULTI_GALLERY_COMPRESS_STEPS) {
    const compressed = renderCompressedJpeg(img, step.maxWidth, step.quality);
    if (compressed.length <= MAX_MULTI_DATA_URL_LENGTH) {
      return compressed;
    }
  }

  throw new Error(
    'Salah satu foto masih terlalu besar setelah dikompresi. Pilih foto lain yang lebih ringan.'
  );
}

/**
 * Mengompresi ulang foto data URL lama agar muat ketika jumlah foto kegiatan
 * menjadi lebih dari 1 dan tetap aman di bawah batas dokumen Firestore 1 MiB.
 */
export async function recompressDataUrlForMultiPhoto(
  dataUrl: string
): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || dataUrl.length <= MAX_MULTI_DATA_URL_LENGTH) {
    return dataUrl;
  }

  const img = await loadImageElement(dataUrl);
  for (const step of MULTI_GALLERY_COMPRESS_STEPS) {
    const compressed = renderCompressedJpeg(img, step.maxWidth, step.quality);
    if (compressed.length <= MAX_MULTI_DATA_URL_LENGTH) {
      return compressed;
    }
  }

  return dataUrl;
}

