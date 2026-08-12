export type PanZoom = {
  zoom: number; // >= 1, multiplier on top of the base cover-fit scale
  panX: number; // -1..1, fraction of the max allowed horizontal travel
  panY: number; // -1..1, fraction of the max allowed vertical travel
};

export const DEFAULT_PAN_ZOOM: PanZoom = { zoom: 1, panX: 0, panY: 0 };

/**
 * Draws `img` into the rect (x, y, w, h) using CSS "background-size: cover"
 * semantics, clipped to that rect. `zoom`/`panX`/`panY` are expressed
 * relative to the window size, not pixels, so the exact same values produce
 * an identical crop whether rendered into a small preview canvas or the
 * full-resolution export canvas.
 */
export function getCoverGeometry(
  imgW: number,
  imgH: number,
  w: number,
  h: number,
  zoom: number,
) {
  const baseScale = Math.max(w / imgW, h / imgH);
  const scale = baseScale * Math.max(1, zoom);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const maxOffsetX = Math.max(0, (drawW - w) / 2);
  const maxOffsetY = Math.max(0, (drawH - h) / 2);
  return { scale, drawW, drawH, maxOffsetX, maxOffsetY };
}

export function drawCoverFit(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource & { width: number; height: number },
  x: number,
  y: number,
  w: number,
  h: number,
  { zoom, panX, panY }: PanZoom = DEFAULT_PAN_ZOOM,
) {
  const imgW = img.width;
  const imgH = img.height;
  const { drawW, drawH, maxOffsetX, maxOffsetY } = getCoverGeometry(imgW, imgH, w, h, zoom);

  const centerX = x + w / 2 - clamp(panX, -1, 1) * maxOffsetX;
  const centerY = y + h / 2 - clamp(panY, -1, 1) * maxOffsetY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
  ctx.restore();
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
