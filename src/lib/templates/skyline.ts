import { BRAND } from "../brand";
import { drawPalm, drawWave } from "./decorations";

// Sunset-over-the-water illustration, in the spirit of the flat vector
// beach scene on hhgoa.com — original artwork built from primitives, not a
// copy of their asset. Meant to sit low-opacity behind card text.
export function drawSunsetSkyline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const horizonY = y + h * 0.6;
  const sunCx = x + w * 0.5;
  const sunR = h * 0.48;

  // sun rays
  ctx.strokeStyle = BRAND.yellow;
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const ang = -Math.PI / 2 + i * 0.17;
    const r1 = sunR * 1.12;
    const r2 = sunR * 1.4;
    ctx.beginPath();
    ctx.moveTo(sunCx + Math.cos(ang) * r1, horizonY + Math.sin(ang) * r1);
    ctx.lineTo(sunCx + Math.cos(ang) * r2, horizonY + Math.sin(ang) * r2);
    ctx.stroke();
  }

  // sun
  ctx.beginPath();
  ctx.arc(sunCx, horizonY, sunR, Math.PI, Math.PI * 2);
  ctx.fillStyle = BRAND.yellow;
  ctx.fill();

  // rolling hills, behind the sun
  ctx.fillStyle = "rgba(11,104,57,0.9)";
  drawHill(ctx, x - w * 0.08, horizonY, w * 0.5, h * 0.22);
  drawHill(ctx, x + w * 0.5, horizonY, w * 0.58, h * 0.18);

  // water
  ctx.fillStyle = "rgba(2,17,10,0.85)";
  ctx.fillRect(x, horizonY, w, y + h - horizonY);
  for (let i = 0; i < 3; i++) {
    drawWave(ctx, x, horizonY + 18 + i * 15, w, 3, 80, "rgba(255,251,232,0.3)", 2);
  }

  // palm silhouettes anchoring both edges
  drawPalm(ctx, x + w * 0.05, y + h, 1.05, "rgba(0,0,0,0.6)");
  drawPalm(ctx, x + w * 0.95, y + h, 0.9, "rgba(0,0,0,0.6)");

  ctx.restore();
}

function drawHill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.lineTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.5, y - h, x + w, y);
  ctx.lineTo(x + w, y + 40);
  ctx.closePath();
  ctx.fill();
}

// "GOA गोवा" sticker badge — a nod to the wordmark's yellow display type +
// hot-pink Devanagari accent on hhgoa.com, redrawn rather than reusing their
// asset. Devanagari glyphs render through the browser's own font fallback
// since Victor Mono doesn't cover that script.
export function drawGoaBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fontFamily: string,
  rotationDeg = -6,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  ctx.font = `700 40px ${fontFamily}`;
  ctx.fillStyle = BRAND.yellow;
  ctx.fillText("GOA", 0, 0);
  const goaWidth = ctx.measureText("GOA").width;

  ctx.font = `700 34px "Noto Sans Devanagari", "Nirmala UI", ${fontFamily}`;
  ctx.fillStyle = BRAND.pink;
  ctx.fillText("गोवा", goaWidth + 14, 2);

  ctx.restore();
}
