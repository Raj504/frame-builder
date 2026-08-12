import { renderPfpFrame, PFP_SIZE } from "./templates/pfpFrame";
import { renderIdCard, CARD_W, CARD_H } from "./templates/idCard";
import { renderSquadFrame, SQUAD_W, SQUAD_H } from "./templates/squadFrame";
import type { PfpData, SoloCardData, SquadData } from "./templates/types";

export type Mode = "pfp" | "card" | "squad";

export const CANVAS_DIMS: Record<Mode, { w: number; h: number }> = {
  pfp: { w: PFP_SIZE, h: PFP_SIZE },
  card: { w: CARD_W, h: CARD_H },
  squad: { w: SQUAD_W, h: SQUAD_H },
};

export type RenderInput =
  | { mode: "pfp"; data: PfpData }
  | { mode: "card"; data: SoloCardData }
  | { mode: "squad"; data: SquadData };

export function renderToCanvas(canvas: HTMLCanvasElement, input: RenderInput) {
  const dims = CANVAS_DIMS[input.mode];
  canvas.width = dims.w;
  canvas.height = dims.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.clearRect(0, 0, dims.w, dims.h);

  if (input.mode === "pfp") {
    renderPfpFrame(ctx, input.data);
  } else if (input.mode === "card") {
    renderIdCard(ctx, input.data);
  } else {
    renderSquadFrame(ctx, input.data);
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = "image/png"): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not export image"));
    }, type);
  });
}

export async function ensureFontsReady() {
  if (typeof document === "undefined") return;
  const specs = [
    '500 24px "Victor Mono"',
    '700 32px "Victor Mono"',
    '700 56px "Victor Mono"',
    '700 64px "Victor Mono"',
  ];
  await Promise.all(specs.map((s) => document.fonts.load(s)));
  await document.fonts.ready;
}
