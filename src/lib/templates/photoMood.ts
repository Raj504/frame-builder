// Light grading so the photo doesn't look pasted flat onto the card — just
// a vignette for depth. Earlier this also forced a brand-color duotone via
// a "color" blend, which looked fine on test wallpapers but turned real
// skin tones sickly green — recognizability matters more than color-matching
// for a photo of an actual person, so that's gone.
export function applyPhotoMood(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  const vignette = ctx.createRadialGradient(
    x + w / 2,
    y + h / 2,
    Math.min(w, h) * 0.32,
    x + w / 2,
    y + h / 2,
    Math.max(w, h) * 0.82,
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.32)");
  ctx.fillStyle = vignette;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// Very light contrast lift only — no grayscale, so real photos keep their
// natural color instead of being desaturated toward the brand tint.
export const PHOTO_PRE_FILTER = "contrast(1.04) saturate(1.03)";
