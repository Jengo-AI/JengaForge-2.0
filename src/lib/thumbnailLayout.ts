export const THUMBNAIL_WIDTH = 1280;
export const THUMBNAIL_HEIGHT = 720;

export function coverCrop(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("Image dimensions are invalid.");
  }
  const ratio = THUMBNAIL_WIDTH / THUMBNAIL_HEIGHT;
  const cropWidth = Math.min(width, height * ratio);
  const cropHeight = Math.min(height, width / ratio);
  return { x: (width - cropWidth) / 2, y: (height - cropHeight) / 2, width: cropWidth, height: cropHeight };
}

export function wrapThumbnailTitle(text: string, measure: (line: string) => number, limit: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    if (measure(word) > limit) return null;
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > limit) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.length <= 3 ? lines : null;
}
