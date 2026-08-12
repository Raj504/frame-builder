"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawCoverFit, getCoverGeometry, type PanZoom } from "@/lib/coverFit";

type Props = {
  img: HTMLImageElement;
  aspectW: number;
  aspectH: number;
  panZoom: PanZoom;
  onChange: (next: PanZoom) => void;
  rounded?: boolean;
  maxWidth?: number;
};

const PREVIEW_MAX_W = 420;

export default function PositionStage({
  img,
  aspectW,
  aspectH,
  panZoom,
  onChange,
  rounded = true,
  maxWidth = PREVIEW_MAX_W,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  // Measure the wrapper instead of trusting maxWidth outright — on a narrow
  // phone viewport a fixed pixel width overflows the card padding.
  const [containerW, setContainerW] = useState<number | null>(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setContainerW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const previewW = Math.min(maxWidth, 480, containerW ?? maxWidth);
  const previewH = (previewW * aspectH) / aspectW;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = previewW * dpr;
    canvas.height = previewH * dpr;
    canvas.style.width = `${previewW}px`;
    canvas.style.height = `${previewH}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, previewW, previewH);
    drawCoverFit(ctx, img, 0, 0, previewW, previewH, panZoom);
  }, [img, panZoom, previewW, previewH]);

  useEffect(() => {
    draw();
  }, [draw]);

  const applyDelta = useCallback(
    (dxPx: number, dyPx: number, base: { panX: number; panY: number }) => {
      const { maxOffsetX, maxOffsetY } = getCoverGeometry(
        img.width,
        img.height,
        previewW,
        previewH,
        panZoom.zoom,
      );
      const nextPanX = maxOffsetX > 0 ? clamp(base.panX - dxPx / maxOffsetX, -1, 1) : 0;
      const nextPanY = maxOffsetY > 0 ? clamp(base.panY - dyPx / maxOffsetY, -1, 1) : 0;
      onChange({ ...panZoom, panX: nextPanX, panY: nextPanY });
    },
    [img, panZoom, previewW, previewH, onChange],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPanX: panZoom.panX,
      startPanY: panZoom.panY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    applyDelta(dx, dy, { panX: dragState.current.startPanX, panY: dragState.current.startPanY });
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const nextZoom = clamp(panZoom.zoom - e.deltaY * 0.001, 1, 3);
    onChange({ ...panZoom, zoom: nextZoom });
  };

  return (
    <div ref={wrapRef} className="flex w-full flex-col items-center gap-3" style={{ maxWidth }}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        className={`touch-none cursor-grab active:cursor-grabbing border-2 border-[#FEE101]/80 ${rounded ? "rounded-2xl" : "rounded-md"}`}
        style={{ width: previewW, height: previewH }}
      />
      <div className="flex w-full items-center gap-3 px-1">
        <span className="text-xs text-[#FFFBE8]/70 font-mono">ZOOM</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={panZoom.zoom}
          onChange={(e) => onChange({ ...panZoom, zoom: parseFloat(e.target.value) })}
          className="flex-1 accent-[#FEE101]"
        />
      </div>
      <p className="text-xs text-[#FFFBE8]/50 font-mono">drag photo to reposition · scroll/slide to zoom</p>
    </div>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
