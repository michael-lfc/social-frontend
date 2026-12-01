// Vercel rejects any request bigger than 4.5 MB, so photos are shrunk in the
// browser before they are uploaded. The longest side becomes at most 1600 pixels.
const MAX_SIDE = 1600;
const QUALITY = 0.8;

export async function compressImage(
  file: File,
  maxSide: number = MAX_SIDE,
): Promise<File> {
  // A canvas would flatten an animated GIF, so GIFs are sent as they are
  if (file.type === 'image/gif') return file;

  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });

  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    return file;
  }

  // JPEG has no transparency, so paint a white background first
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', QUALITY),
  );

  // Keep the original if shrinking failed or made it bigger
  if (!blob || blob.size >= file.size) return file;

  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
  return new File([blob], name, { type: 'image/jpeg' });
}
