import { BRAND } from "../brand";
import { drawDotGrid } from "./decorations";

// Base tone everything sits on — deliberately near-black rather than flat
// brand green, so the glow blobs and panels actually read as having depth.
export const SCENE_BASE = "#071108";
export const PANEL_BASE = "#0A2015";
export const HOLE_COLOR = "#050D08";

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha: number,
) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, hexToRgba(color, alpha));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number) {
  const count = Math.floor((w * h) / 1100);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#ffffff" : "#000000";
    ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
  }
  ctx.restore();
}

// Shared scene backdrop for every template: dark base, corner glows, dot
// grid, grain — swapped in for the old flat-gradient fill.
export function paintSceneBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = SCENE_BASE;
  ctx.fillRect(0, 0, w, h);

  drawGlow(ctx, w * 0.1, h * 0.05, w * 0.65, BRAND.green, 0.65);
  drawGlow(ctx, w * 1.02, h * 1.0, w * 0.55, BRAND.pink, 0.14);
  drawGlow(ctx, w * 0.96, h * -0.03, w * 0.3, BRAND.yellow, 0.1);

  drawDotGrid(ctx, 0, 0, w, h, 30, BRAND.cream, 0.06);
  drawGrain(ctx, w, h, 0.025);
  ctx.restore();
}

// Panel-with-drop-shadow: the floating "card" every template's content
// sits on top of, so it reads as a designed object rather than text
// stamped straight onto the background.
export function drawPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  ctx.save();
  roundRect(ctx, x + 10, y + 14, w, h, radius);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fill();

  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = PANEL_BASE;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = BRAND.yellow;
  ctx.stroke();
  ctx.restore();
}

function roundRect(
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
