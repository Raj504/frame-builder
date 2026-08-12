import { BRAND, EVENT } from "../brand";
import { drawCoverFit } from "../coverFit";
import { drawScanlines, drawTerminalBar, drawPerforation, drawBarcode } from "./decorations";
import { paintSceneBackground, drawPanel, HOLE_COLOR } from "./background";
import { applyPhotoMood, PHOTO_PRE_FILTER } from "./photoMood";
import { drawSunsetSkyline, drawGoaBadge } from "./skyline";
import { FONT_FAMILY, type PfpData } from "./types";

export const PFP_SIZE = 1080;

export function renderPfpFrame(ctx: CanvasRenderingContext2D, data: PfpData) {
  const S = PFP_SIZE;

  paintSceneBackground(ctx, S, S);

  const panelX = 40;
  const panelY = 40;
  const panelW = S - 80;
  const panelH = S - 80;
  drawPanel(ctx, panelX, panelY, panelW, panelH, 30);

  drawTerminalBar(ctx, panelX + 30, panelY + 26, panelW - 60, 52, "~/hhgoa/pfp-frame", FONT_FAMILY);
  drawGoaBadge(ctx, panelX + 44, panelY + 98, 0.8, FONT_FAMILY, -6);
  ctx.save();
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.textAlign = "right";
  ctx.fillStyle = BRAND.yellow;
  ctx.textBaseline = "top";
  ctx.fillText(`BUILD::${data.builderId}`, panelX + panelW - 30, panelY + 90);
  ctx.restore();

  // circular photo window with conic "power ring"
  const cx = panelX + panelW / 2;
  const photoR = 272;
  const cy = panelY + 150 + photoR + 34 + 34;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR, 0, Math.PI * 2);
  ctx.clip();
  ctx.filter = PHOTO_PRE_FILTER;
  drawCoverFit(ctx, data.photo.img, cx - photoR, cy - photoR, photoR * 2, photoR * 2, data.photo.panZoom);
  ctx.filter = "none";
  applyPhotoMood(ctx, cx - photoR, cy - photoR, photoR * 2, photoR * 2);
  drawScanlines(ctx, cx - photoR, cy - photoR, photoR * 2, photoR * 2, 0.06);
  ctx.restore();

  const ringOuter = photoR + 34;
  const ringInner = photoR + 12;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, ringOuter, 0, Math.PI * 2);
  ctx.arc(cx, cy, ringInner, 0, Math.PI * 2, true);
  ctx.closePath();
  const ctxWithConic = ctx as CanvasRenderingContext2D & {
    createConicGradient?: (startAngle: number, x: number, y: number) => CanvasGradient;
  };
  if (ctxWithConic.createConicGradient) {
    const conic = ctxWithConic.createConicGradient(0, cx, cy);
    conic.addColorStop(0, BRAND.pink);
    conic.addColorStop(0.33, BRAND.yellow);
    conic.addColorStop(0.66, BRAND.green);
    conic.addColorStop(1, BRAND.pink);
    ctx.fillStyle = conic;
  } else {
    ctx.fillStyle = BRAND.yellow;
  }
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR + 6, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = BRAND.cream;
  ctx.stroke();
  ctx.restore();

  drawArcText(ctx, cx, cy, ringOuter + 30, "HH GOA 2026 • BUILDER •", BRAND.cream, 26);

  // ticket perforation, sunset skyline, barcode footer — same language as
  // the Builder ID Card
  const perfY = cy + ringOuter + 62;
  drawSunsetSkyline(ctx, panelX + 22, perfY, panelW - 44, panelY + panelH - perfY, 0.2);
  drawPerforation(ctx, panelX + 22, perfY, panelW - 44, 14, "rgba(255,251,232,0.35)", HOLE_COLOR);

  const barcodeY = panelY + panelH - 108;
  drawBarcode(ctx, panelX + 40, barcodeY, 260, 54, data.builderId + "pfp", BRAND.cream);
  ctx.save();
  ctx.fillStyle = "rgba(255,251,232,0.5)";
  ctx.font = `500 18px ${FONT_FAMILY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`SERIAL ${data.builderId}`, panelX + 40, barcodeY + 64);
  ctx.restore();

  ctx.save();
  ctx.textAlign = "right";
  ctx.fillStyle = BRAND.pink;
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.textBaseline = "top";
  ctx.fillText(EVENT.hashtag, panelX + panelW - 40, barcodeY);
  ctx.fillStyle = "rgba(255,251,232,0.7)";
  ctx.font = `500 20px ${FONT_FAMILY}`;
  ctx.fillText(EVENT.tagline, panelX + panelW - 40, barcodeY + 32);
  ctx.restore();
}

function drawArcText(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  text: string,
  color: string,
  fontSize: number,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const chars = text.split("");
  const anglePerChar = 0.1;
  const startAngle = Math.PI / 2 + (chars.length * anglePerChar) / 2;

  chars.forEach((ch, i) => {
    const angle = startAngle - i * anglePerChar;
    ctx.save();
    ctx.translate(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
    ctx.rotate(angle - Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}
