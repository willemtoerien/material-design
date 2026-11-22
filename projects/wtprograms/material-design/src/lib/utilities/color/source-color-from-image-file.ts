import { sourceColorFromImageBytes } from '@material/material-color-utilities';

const MAX_DIMENSION = 128;

export function sourceColorFromImageFile(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      try {
        resolve(extractSourceColor(image));
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Failed to extract theme color'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Failed to load image: ${file.name}`));
    };
    image.src = objectUrl;
  });
}

function extractSourceColor(image: HTMLImageElement): number {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not get canvas context');

  context.drawImage(image, 0, 0, width, height);
  const argb = sourceColorFromImageBytes(context.getImageData(0, 0, width, height).data);

  return argb & 0xffffff;
}
