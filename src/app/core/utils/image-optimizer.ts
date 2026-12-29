export type ImageUploadTarget =
  | 'product'
  | 'category'
  | 'subcategory'
  | 'addon'
  | 'banner'
  | 'review';

export const IMAGE_MAX_DIMENSIONS: Record<ImageUploadTarget, number> = {
  product: 1200,
  category: 1200,
  subcategory: 1200,
  addon: 1000,
  banner: 1600,
  review: 400
};

export interface OptimizedImageResult {
  file: File;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
  format: string;
}

const BACKEND_ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
]);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function optimizeImageForUpload(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<OptimizedImageResult> {
  const maxDimension = options.maxDimension ?? 1200;
  const quality = options.quality ?? 0.82;

  if (file.type === 'image/gif') {
    return {
      file,
      originalBytes: file.size,
      optimizedBytes: file.size,
      width: 0,
      height: 0,
      format: file.type
    };
  }

  const image = await loadImage(file);
  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Image processing is unavailable in this browser.');
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, width, height);

  let blob = await canvasToBlob(canvas, 'image/webp', quality);
  if (!blob || blob.type !== 'image/webp') {
    blob = await canvasToBlob(canvas, 'image/jpeg', quality);
  }
  if (!blob) {
    throw new Error('Could not optimize the selected image.');
  }

  const alreadyFits = scale === 1 && BACKEND_ALLOWED_TYPES.has(file.type);
  if (alreadyFits && file.size <= blob.size) {
    return {
      file,
      originalBytes: file.size,
      optimizedBytes: file.size,
      width,
      height,
      format: file.type
    };
  }

  const extension = blob.type === 'image/webp' ? '.webp' : '.jpg';
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  const optimizedFile = new File([blob], `${baseName}${extension}`, {
    type: blob.type,
    lastModified: Date.now()
  });

  return {
    file: optimizedFile,
    originalBytes: file.size,
    optimizedBytes: optimizedFile.size,
    width,
    height,
    format: optimizedFile.type
  };
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('The selected file is not a valid image.'));
    };
    image.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}
