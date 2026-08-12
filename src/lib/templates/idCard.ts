import { BRAND, EVENT } from "../brand";
import { drawCoverFit } from "../coverFit";
import {
  drawScanlines,
  drawBracketCorners,
  drawPalm,
  drawTerminalBar,
  drawPerforation,
  drawBarcode,
  drawStamp,
  roundRectPath,
} from "./decorations";
import { paintSceneBackground, drawPanel, HOLE_COLOR } from "./background";
import { applyPhotoMood, PHOTO_PRE_FILTER } from "./photoMood";
import { drawSunsetSkyline, drawGoaBadge } from "./skyline";
import { FONT_FAMILY, type SoloCardData } from "./types";

export const CARD_W = 1080;
export const CARD_H = 1350;

export function renderIdCard(ctx: CanvasRenderingContext2D, data: SoloCardData) {
  const W = CARD_W;
  const H = CARD_H;

  paintSceneBackground(ctx, W, H);
  drawPalm(ctx, W * 0.06, H * 0.995, 1.3, "rgba(0,0,0,0.3)");
  drawPalm(ctx, W * 0.95, H * 0.15, 0.8, "rgba(0,0,0,0.22)");

  const panelX = 50;
  const panelY = 50;
  const panelW = W - 100;
  const panelH = H - 100;
  drawPanel(ctx, panelX, panelY, panelW, panelH, 30);

  // terminal bar
  drawTerminalBar(ctx, panelX + 30, panelY + 26, panelW - 60, 54, "~/hhgoa/builder-id", FONT_FAMILY);
  // photo window
  const photoX = panelX + 40;
  const photoY = panelY + 100;
  const photoW = panelW - 80;
  const photoH = 600;

  roundRectPath(ctx, photoX, photoY, photoW, photoH, 20);
  ctx.save();
  ctx.clip();
  ctx.filter = PHOTO_PRE_FILTER;
  drawCoverFit(ctx, data.photo.img, photoX, photoY, photoW, photoH, data.photo.panZoom);
  ctx.filter = "none";
  applyPhotoMood(ctx, photoX, photoY, photoW, photoH);
  drawScanlines(ctx, photoX, photoY, photoW, photoH, 0.06);
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, photoX, photoY, photoW, photoH, 20);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,251,232,0.8)";
  ctx.stroke();
  ctx.restore();

  drawBracketCorners(ctx, photoX, photoY, photoW, photoH, BRAND.yellow, 40, 7, 16);

  // rotated stamp badge overlapping the photo's top-right corner — inset
  // enough that it sits on the photo itself, clear of the panel's rounded
  // corner and the terminal bar above.
  const classLines = data.builderClass.toUpperCase().split(" ");
  drawStamp(ctx, photoX + photoW - 78, photoY + 70, 80, classLines, BRAND.pink, FONT_FAMILY, -10);

  // "GOA गोवा" sticker, mirroring the stamp on the photo's top-left corner
  drawGoaBadge(ctx, photoX + 90, photoY + 56, 1, FONT_FAMILY, -6);

  // ticket perforation
  const perfY = photoY + photoH + 42;

  // sunset-skyline illustration, low-opacity behind the info section so the
  // ticket stub doesn't end in a flat empty panel
  drawSunsetSkyline(ctx, panelX + 22, perfY, panelW - 44, panelY + panelH - perfY, 0.2);

  drawPerforation(ctx, panelX + 22, perfY, panelW - 44, 14, "rgba(255,251,232,0.35)", HOLE_COLOR);

  // name
  const nameY = perfY + 78;
  ctx.save();
  ctx.fillStyle = BRAND.cream;
  ctx.font = `700 60px ${FONT_FAMILY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const displayName = (data.name || "Unnamed Builder").toUpperCase();
  ctx.fillText(truncate(ctx, displayName, panelW - 80), photoX, nameY);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = BRAND.yellow;
  ctx.fillRect(photoX, nameY + 16, 80, 6);
  ctx.restore();

  // stack / role
  ctx.save();
  ctx.fillStyle = "rgba(255,251,232,0.75)";
  ctx.font = `500 28px ${FONT_FAMILY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const roleLine = data.role ? `STACK: ${data.role}` : "STACK: —";
  ctx.fillText(truncate(ctx, roleLine, panelW - 80), photoX, nameY + 40);
  ctx.restore();

  // barcode + serial, ticket-stub style
  const barcodeY = panelY + panelH - 132;
  drawBarcode(ctx, photoX, barcodeY, 300, 64, data.builderId + data.name, BRAND.cream);
  ctx.save();
  ctx.fillStyle = "rgba(255,251,232,0.5)";
  ctx.font = `500 20px ${FONT_FAMILY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`SERIAL ${data.builderId}`, photoX, barcodeY + 76);
  ctx.restore();

  // footer, bottom-right
  ctx.save();
  ctx.textAlign = "right";
  ctx.fillStyle = BRAND.cream;
  ctx.font = `700 26px ${FONT_FAMILY}`;
  ctx.textBaseline = "bottom";
  ctx.fillText(EVENT.location, panelX + panelW - 40, panelY + panelH - 68);
  ctx.fillStyle = "rgba(255,251,232,0.7)";
  ctx.font = `500 24px ${FONT_FAMILY}`;
  ctx.fillText(EVENT.dates, panelX + panelW - 40, panelY + panelH - 40);
  ctx.fillStyle = BRAND.pink;
  ctx.font = `700 26px ${FONT_FAMILY}`;
  ctx.textBaseline = "top";
  ctx.fillText(EVENT.hashtag, panelX + panelW - 40, panelY + panelH - 132);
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
