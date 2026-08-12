import { BRAND } from "../brand";

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Subtle PCB/graph-paper dot grid — reads as "circuit board", not generic.
export function drawDotGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spacing: number,
  color: string,
  alpha = 0.18,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let gy = y; gy < y + h; gy += spacing) {
    for (let gx = x; gx < x + w; gx += spacing) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// CRT-terminal scanline texture.
export function drawScanlines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.05,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = BRAND.black;
  for (let ly = y; ly < y + h; ly += 4) {
    ctx.fillRect(x, ly, w, 1);
  }
  ctx.restore();
}

// Camera-viewfinder style corner brackets around a photo window.
export function drawBracketCorners(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  arm: number,
  thickness: number,
  inset = 14,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.lineCap = "square";

  const corners: Array<[number, number, number, number]> = [
    [x - inset, y - inset, 1, 1],
    [x + w + inset, y - inset, -1, 1],
    [x - inset, y + h + inset, 1, -1],
    [x + w + inset, y + h + inset, -1, -1],
  ];

  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + arm * dy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + arm * dx, cy);
    ctx.stroke();
  }
  ctx.restore();
}

// Simple sine-wave line motif (ocean nod, all vector — no raster asset).
export function drawWave(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  amplitude: number,
  wavelength: number,
  color: string,
  lineWidth: number,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= w; i += 4) {
    const py = y + Math.sin((i / wavelength) * Math.PI * 2) * amplitude;
    if (i === 0) ctx.moveTo(x + i, py);
    else ctx.lineTo(x + i, py);
  }
  ctx.stroke();
  ctx.restore();
}

// Minimal stylized palm silhouette built from bezier fronds — original
// vector art, not a copy of any HH Goa asset.
export function drawPalm(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;

  // trunk
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(6, -30, 2, -60);
  ctx.lineTo(10, -60);
  ctx.quadraticCurveTo(14, -30, 6, 0);
  ctx.closePath();
  ctx.fill();

  // fronds
  const frondAngles = [-100, -60, -20, 20, 60];
  for (const deg of frondAngles) {
    const rad = (deg * Math.PI) / 180;
    ctx.save();
    ctx.translate(6, -60);
    ctx.rotate(rad);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(30, -6, 46, 4);
    ctx.quadraticCurveTo(28, 4, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Terminal window chrome: three dots + fake path bar, ties the "lives in
// their terminal" brand voice directly into the artwork.
export function drawTerminalBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  fontFamily: string,
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fill();

  const dotColors = [BRAND.pink, BRAND.yellow, BRAND.cream];
  const dotR = h * 0.16;
  dotColors.forEach((c, i) => {
    ctx.beginPath();
    ctx.fillStyle = c;
    ctx.arc(x + h / 2 + i * dotR * 2.6, y + h / 2, dotR, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = `500 ${Math.round(h * 0.42)}px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(label, x + h / 2 + dotColors.length * dotR * 2.6 + h * 0.3, y + h / 2 + 1);
  ctx.restore();
}

// Ticket tear-line: a dashed seam with punched-out circles at both ends,
// turning a plain card into something that reads as an actual event badge.
export function drawPerforation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  holeR: number,
  dashColor: string,
  holeColor: string,
) {
  ctx.save();
  ctx.strokeStyle = dashColor;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(x + holeR * 2.2, y);
  ctx.lineTo(x + w - holeR * 2.2, y);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = holeColor;
  ctx.beginPath();
  ctx.arc(x, y, holeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + w, y, holeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Procedural barcode, deterministic per builder ID — a decorative flourish
// that also makes each card feel individually "issued" rather than templated.
export function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: string,
  color: string,
) {
  let state = 0;
  for (let i = 0; i < seed.length; i++) state = (state * 31 + seed.charCodeAt(i)) >>> 0;
  const rand = () => {
    state = (state * 1103515245 + 12345) >>> 0;
    return state / 0xffffffff;
  };

  ctx.save();
  ctx.fillStyle = color;
  let cx = x;
  while (cx < x + w) {
    const barW = 2 + rand() * 5;
    if (rand() > 0.38) ctx.fillRect(cx, y, barW, h);
    cx += barW + 2;
  }
  ctx.restore();
}

// Rotated ink-stamp badge — overlaps the photo corner to add a layer of
// depth instead of a flat pill sitting inline with the rest of the text.
export function drawStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  lines: string[],
  color: string,
  fontFamily: string,
  rotationDeg = -10,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotationDeg * Math.PI) / 180);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(7,17,8,0.82)";
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, radius - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lineH = radius * 0.34;
  const startY = -((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => {
    ctx.font = `700 ${Math.round(radius * 0.26)}px ${fontFamily}`;
    ctx.fillText(line, 0, startY + i * lineH);
  });
  ctx.restore();
}
