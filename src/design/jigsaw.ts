/** The jigsaw needs a square picture that fills its board. In a design the thing is cut out, so it is laid on a sheet of card. */
const SHEETS = ['#f6a81c', '#8ccbe8', '#5db374', '#f490a8', '#ffc94a', '#5c86e0'];
export async function squarePicture(url: string, n: number, size = 640): Promise<string> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  if (!c) return url;
  c.fillStyle = SHEETS[n % SHEETS.length];
  c.fillRect(0, 0, size, size);
  const k = (size * 0.88) / Math.max(image.naturalWidth, image.naturalHeight);
  const w = image.naturalWidth * k, h = image.naturalHeight * k;
  c.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL('image/webp', 0.9);
}
