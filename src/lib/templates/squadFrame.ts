import { BRAND, EVENT } from "../brand";
import { drawCoverFit } from "../coverFit";
import { drawScanlines, drawBracketCorners, drawPalm, drawTerminalBar, drawBarcode, drawPerforation, roundRectPath } from "./decorations";
import { paintSceneBackground, drawPanel, HOLE_COLOR } from "./background";
import { applyPhotoMood, PHOTO_PRE_FILTER } from "./photoMood";
import { drawSunsetSkyline, drawGoaBadge } from "./skyline";
import { FONT_FAMILY, type SquadData } from "./types";

export const SQUAD_W = 1350;
export const SQUAD_H = 1080;

// Per-member accent (border + bracket corners + name), not a photo tint —
// keeps the visual variety across teammates without discoloring anyone's face.
const MEMBER_ACCENTS = [BRAND.yellow, BRAND.pink, "#7CFFB2"];

export function renderSquadFrame(ctx: CanvasRenderingContext2D, data: SquadData) {
  const W = SQUAD_W;
  const H = SQUAD_H;

  paintSceneBackground(ctx, W, H);
  drawPalm(ctx, W * 0.04, H * 0.995, 1.2, "rgba(0,0,0,0.3)");
  drawPalm(ctx, W * 0.97, H * 0.06, 0.9, "rgba(0,0,0,0.22)");

  const panelX = 46;
  const panelY = 46;
  const panelW = W - 92;
  const panelH = H - 92;
  drawPanel(ctx, panelX, panelY, panelW, panelH, 28);

  drawTerminalBar(ctx, panelX + 28, panelY + 24, panelW - 56, 52, "~/hhgoa/squad", FONT_FAMILY);
  ctx.save();
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.textAlign = "right";
  ctx.fillStyle = BRAND.yellow;
  ctx.textBaseline = "top";
  ctx.fillText(`SQUAD::${data.builderId}`, panelX + panelW - 28, panelY + 88);
  ctx.restore();

  drawGoaBadge(ctx, panelX + 46, panelY + 100, 0.85, FONT_FAMILY, -6);

  ctx.save();
  ctx.fillStyle = BRAND.cream;
  ctx.font = `700 50px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const headline = (data.squadName || "HH GOA SQUAD").toUpperCase();
  ctx.fillText(headline, panelX + panelW / 2, panelY + 128);
  ctx.restore();

  const count = data.members.length;
  const gap = 28;
  const rowTop = panelY + 216;
  const rowBottom = panelY + panelH - 150;
  const rowH = rowBottom - rowTop;
  const totalGap = gap * (count - 1);
  const colW = (panelW - 80 - totalGap) / count;
  const startX = panelX + 40;

  data.members.forEach((member, i) => {
    const x = startX + i * (colW + gap);
    const photoH = rowH - 60;
    const accent = MEMBER_ACCENTS[i % MEMBER_ACCENTS.length];

    roundRectPath(ctx, x, rowTop, colW, photoH, 16);
    ctx.save();
    ctx.clip();
    ctx.filter = PHOTO_PRE_FILTER;
    drawCoverFit(ctx, member.photo.img, x, rowTop, colW, photoH, member.photo.panZoom);
    ctx.filter = "none";
    applyPhotoMood(ctx, x, rowTop, colW, photoH);
    drawScanlines(ctx, x, rowTop, colW, photoH, 0.06);
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, x, rowTop, colW, photoH, 16);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,251,232,0.8)";
    ctx.stroke();
    ctx.restore();

    drawBracketCorners(ctx, x, rowTop, colW, photoH, accent, 28, 6, 12);

    ctx.save();
    ctx.fillStyle = accent;
    const plateY = rowTop + photoH + 14;
    ctx.font = `700 28px ${FONT_FAMILY}`;
    const label = (member.name || `Builder ${i + 1}`).toUpperCase();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(truncate(ctx, label, colW - 10), x + colW / 2, plateY);
    ctx.restore();
  });

  // ticket perforation + sunset skyline, same language as the Builder ID Card
  const perfY = panelY + panelH - 150;
  drawSunsetSkyline(ctx, panelX + 22, perfY, panelW - 44, panelY + panelH - perfY, 0.2);
  drawPerforation(ctx, panelX + 22, perfY, panelW - 44, 14, "rgba(255,251,232,0.35)", HOLE_COLOR);

  // ticket-style footer: barcode + serial on the left, event info on the right
  const footerY = panelY + panelH - 88;
  drawBarcode(ctx, startX, footerY, 240, 48, data.builderId + data.squadName, BRAND.cream);
  ctx.save();
  ctx.fillStyle = "rgba(255,251,232,0.5)";
  ctx.font = `500 18px ${FONT_FAMILY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`SERIAL ${data.builderId}`, startX, footerY + 56);
  ctx.restore();

  ctx.save();
  ctx.textAlign = "right";
  ctx.fillStyle = BRAND.cream;
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.textBaseline = "top";
  ctx.fillText(EVENT.location, panelX + panelW - 40, footerY);
  ctx.fillStyle = "rgba(255,251,232,0.7)";
  ctx.font = `500 22px ${FONT_FAMILY}`;
  ctx.fillText(EVENT.dates, panelX + panelW - 40, footerY + 30);
  ctx.fillStyle = BRAND.yellow;
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.fillText(EVENT.hashtag, panelX + panelW - 40, footerY + 62);
  ctx.restore();
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxWidth) {
    t = t.slice(0, -1);
  }
  return t + "…";
}
