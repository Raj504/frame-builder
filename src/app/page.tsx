"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import PositionStage from "@/components/PositionStage";
import { loadPhotoFile, type LoadedPhoto } from "@/lib/imageLoad";
import { DEFAULT_PAN_ZOOM, type PanZoom } from "@/lib/coverFit";
import { generateBuilderClass, generateBuilderId, EVENT } from "@/lib/brand";
import { renderToCanvas, canvasToBlob, ensureFontsReady, type Mode } from "@/lib/renderToCanvas";
import { CARD_W, CARD_H } from "@/lib/templates/idCard";
import { SQUAD_W, SQUAD_H } from "@/lib/templates/squadFrame";
import { PFP_SIZE } from "@/lib/templates/pfpFrame";

type Step = "mode" | "capture" | "result";

type Slot = {
  key: string;
  loaded: LoadedPhoto | null;
  panZoom: PanZoom;
  name: string;
  loading: boolean;
  error: string | null;
};

function newSlot(key: string): Slot {
  return { key, loaded: null, panZoom: { ...DEFAULT_PAN_ZOOM }, name: "", loading: false, error: null };
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read exported image"));
    reader.readAsDataURL(file);
  });
}

const MODE_INFO: Record<Mode, { title: string; blurb: string; emoji: string }> = {
  pfp: {
    title: "PFP Frame",
    blurb: "Wrap your photo in an HH GOA ring frame — instant X profile picture.",
    emoji: "🪪",
  },
  card: {
    title: "Builder ID Card",
    blurb: "Photo + name + stack, laid out as a HH GOA 2026 event badge.",
    emoji: "🌴",
  },
  squad: {
    title: "Squad Frame",
    blurb: "Bring 2-3 teammates into one combined HH GOA frame.",
    emoji: "👥",
  },
};

export default function Home() {
  const [step, setStep] = useState<Step>("mode");
  const [mode, setMode] = useState<Mode>("card");
  const [squadCount, setSquadCount] = useState<2 | 3>(2);
  const [slots, setSlots] = useState<Slot[]>([newSlot("solo")]);
  const [role, setRole] = useState("");
  const [squadName, setSquadName] = useState("");
  const [classOverride, setClassOverride] = useState<string | null>(null);
  const builderIdRef = useRef<string>("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shareState, setShareState] = useState<"idle" | "sharing" | "done" | "error">("idle");
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [exportedFile, setExportedFile] = useState<File | null>(null);

  function pickMode(m: Mode) {
    setMode(m);
    setClassOverride(null);
    if (m === "squad") {
      setSlots([newSlot("m0"), newSlot("m1")]);
      setSquadCount(2);
    } else {
      setSlots([newSlot("solo")]);
    }
    setStep("capture");
  }

  function setSquadSize(n: 2 | 3) {
    setSquadCount(n);
    setSlots((prev) => {
      const next = [...prev];
      while (next.length < n) next.push(newSlot(`m${next.length}`));
      return next.slice(0, n);
    });
  }

  async function handleFile(idx: number, file: File | null) {
    if (!file) {
      setSlots((prev) => {
        const next = [...prev];
        next[idx] = { ...newSlot(next[idx].key), name: next[idx].name };
        return next;
      });
      return;
    }
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], loading: true, error: null };
      return next;
    });
    try {
      const loaded = await loadPhotoFile(file);
      setSlots((prev) => {
        const next = [...prev];
        next[idx] = { ...next[idx], loaded, loading: false, panZoom: { ...DEFAULT_PAN_ZOOM } };
        return next;
      });
    } catch (e) {
      setSlots((prev) => {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          loading: false,
          error: e instanceof Error ? e.message : "Could not read that photo",
        };
        return next;
      });
    }
  }

  const readyToRender =
    mode === "squad" ? slots.every((s) => s.loaded) && slots.length >= 2 : Boolean(slots[0]?.loaded);

  const builderClass = useMemo(() => {
    if (classOverride) return classOverride;
    const seed = mode === "squad" ? squadName : slots[0]?.name || "";
    return generateBuilderClass(role, seed);
  }, [classOverride, role, mode, squadName, slots]);

  function goToResult() {
    if (!builderIdRef.current) {
      builderIdRef.current = generateBuilderId((mode === "squad" ? squadName : slots[0]?.name) || "builder");
    }
    setStep("result");
  }

  const draw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExportedFile(null);
    await ensureFontsReady();

    if (mode === "pfp") {
      const s = slots[0];
      if (!s.loaded) return;
      renderToCanvas(canvas, {
        mode: "pfp",
        data: { photo: { img: s.loaded.img, panZoom: s.panZoom }, builderId: builderIdRef.current },
      });
    } else if (mode === "card") {
      const s = slots[0];
      if (!s.loaded) return;
      renderToCanvas(canvas, {
        mode: "card",
        data: {
          photo: { img: s.loaded.img, panZoom: s.panZoom },
          name: s.name,
          role,
          builderClass,
          builderId: builderIdRef.current,
        },
      });
    } else {
      if (!slots.every((s) => s.loaded)) return;
      renderToCanvas(canvas, {
        mode: "squad",
        data: {
          members: slots.map((s) => ({ photo: { img: s.loaded!.img, panZoom: s.panZoom }, name: s.name })),
          squadName,
          builderId: builderIdRef.current,
        },
      });
    }

    const blob = await canvasToBlob(canvas);
    setExportedFile(new File([blob], "hhgoa-2026-frame.png", { type: "image/png" }));
  }, [mode, slots, role, builderClass, squadName]);

  useEffect(() => {
    if (step === "result") draw();
  }, [step, draw]);

  function reroll() {
    const pool = [
      "Signal Hunter",
      "Terminal Nomad",
      "Midnight Shipper",
      "Chaos Engineer",
      "Sandbox Rebel",
      "Noise Canceller",
      "Build Sorcerer",
      "Ship-It Ronin",
    ].filter((c) => c !== builderClass);
    const next = pool[Math.floor(Math.random() * pool.length)];
    setClassOverride(next);
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `hhgoa-2026-${mode}-${builderIdRef.current || "frame"}.png`;
    a.click();
  }

  // Both browser-permission-sensitive calls here (navigator.share and
  // window.open) must fire synchronously from the click, with no `await`
  // beforehand — Safari revokes share permission and popup blockers kick in
  // otherwise. exportedFile is pre-computed by draw() so this handler can
  // call them as its very first statements.
  function shareToX() {
    if (!exportedFile) return;
    setShareState("sharing");
    setShareMsg(null);
    const caption = buildCaption();

    const nav = navigator as Navigator & {
      canShare?: (data: { files: File[] }) => boolean;
      share?: (data: { files?: File[]; title?: string; text?: string }) => Promise<void>;
    };

    if (nav.canShare?.({ files: [exportedFile] }) && nav.share) {
      nav
        .share({ files: [exportedFile], title: "HH GOA 2026", text: caption })
        .then(() => {
          setShareState("done");
          setShareMsg("Shared! Pick X in the share sheet to post it.");
        })
        .catch((e) => {
          if (e instanceof DOMException && e.name === "AbortError") {
            setShareState("idle");
            return;
          }
          setShareState("error");
          setShareMsg("Couldn't share automatically — download the image and attach it manually.");
        });
      return;
    }

    // Desktop fallback: open the tab now (before any await) so it isn't
    // blocked as a popup, then point it at the pre-filled X compose window
    // once the graphic is uploaded and has a shareable link.
    const popup = window.open("", "_blank", "noopener,noreferrer");

    (async () => {
      try {
        const dataUrl = await fileToDataUrl(exportedFile);
        const res = await fetch("/api/share", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl }),
        });
        if (!res.ok) throw new Error("Upload failed");
        const { id } = (await res.json()) as { id: string };
        const shareUrl = `${window.location.origin}/share/${id}`;
        const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          caption,
        )}&url=${encodeURIComponent(shareUrl)}`;

        if (popup) {
          popup.location.href = tweetUrl;
        } else {
          window.location.assign(tweetUrl);
        }
        setShareState("done");
        setShareMsg("Opened X — the link preview will show your graphic.");
      } catch {
        popup?.close();
        setShareState("error");
        setShareMsg("Couldn't share automatically — download the image and attach it manually.");
      }
    })();
  }

  function buildCaption() {
    const modeLabel = MODE_INFO[mode].title;
    const who = mode === "squad" ? squadName || "my squad" : slots[0]?.name || "myself";
    return `🌴 Built a ${modeLabel} for HH GOA 2026 — ${who}, ${builderClass}.\n\nMake yours (solo or with your squad) at ${
      typeof window !== "undefined" ? window.location.origin : ""
    }\n\n${EVENT.hashtag} ${EVENT.hashtag2}`;
  }

  function reset() {
    setStep("mode");
    setSlots([newSlot("solo")]);
    setRole("");
    setSquadName("");
    setClassOverride(null);
    builderIdRef.current = "";
    setShareState("idle");
    setShareMsg(null);
    setExportedFile(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:py-12">
      <Header />

      {step === "mode" && <ModeSelect onPick={pickMode} />}

      {step === "capture" && (
        <CaptureStep
          mode={mode}
          slots={slots}
          role={role}
          squadName={squadName}
          squadCount={squadCount}
          readyToRender={readyToRender}
          onFile={handleFile}
          onSlotName={(idx, name) =>
            setSlots((prev) => {
              const next = [...prev];
              next[idx] = { ...next[idx], name };
              return next;
            })
          }
          onSlotPanZoom={(idx, pz) =>
            setSlots((prev) => {
              const next = [...prev];
              next[idx] = { ...next[idx], panZoom: pz };
              return next;
            })
          }
          onRole={setRole}
          onSquadName={setSquadName}
          onSquadCount={setSquadSize}
          onBack={() => setStep("mode")}
          onContinue={goToResult}
        />
      )}

      {step === "result" && (
        <ResultStep
          mode={mode}
          canvasRef={canvasRef}
          builderClass={builderClass}
          builderId={builderIdRef.current}
          shareState={shareState}
          shareMsg={shareMsg}
          shareReady={exportedFile !== null}
          onReroll={mode === "card" ? reroll : undefined}
          onDownload={download}
          onShare={shareToX}
          onBack={reset}
        />
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="mb-8 flex flex-col items-center gap-2 text-center">
      <span className="rounded-full border border-brand-yellow/60 px-3 py-1 text-xs tracking-widest text-brand-yellow">
        {EVENT.full.toUpperCase()} · {EVENT.dates}
      </span>
      <h1 className="text-3xl font-bold text-brand-cream sm:text-4xl">Frame Lab</h1>
      <p className="max-w-md text-sm text-brand-cream/60">
        Upload a photo, get a branded {EVENT.hashtag} graphic in seconds. No login, no signup.
      </p>
    </header>
  );
}

function ModeSelect({ onPick }: { onPick: (m: Mode) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {(Object.keys(MODE_INFO) as Mode[]).map((m) => {
        const info = MODE_INFO[m];
        return (
          <button
            key={m}
            onClick={() => onPick(m)}
            className="flex flex-col items-start gap-2 rounded-2xl border border-brand-cream/15 bg-black/20 p-5 text-left transition hover:border-brand-yellow/70 hover:bg-black/30"
          >
            <span className="text-3xl">{info.emoji}</span>
            <span className="font-bold text-brand-cream">{info.title}</span>
            <span className="text-xs text-brand-cream/60">{info.blurb}</span>
          </button>
        );
      })}
    </div>
  );
}

function CaptureStep(props: {
  mode: Mode;
  slots: Slot[];
  role: string;
  squadName: string;
  squadCount: 2 | 3;
  readyToRender: boolean;
  onFile: (idx: number, file: File | null) => void;
  onSlotName: (idx: number, name: string) => void;
  onSlotPanZoom: (idx: number, pz: PanZoom) => void;
  onRole: (v: string) => void;
  onSquadName: (v: string) => void;
  onSquadCount: (n: 2 | 3) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const {
    mode,
    slots,
    role,
    squadName,
    squadCount,
    readyToRender,
    onFile,
    onSlotName,
    onSlotPanZoom,
    onRole,
    onSquadName,
    onSquadCount,
    onBack,
    onContinue,
  } = props;

  const aspect =
    mode === "pfp" ? { w: 1, h: 1 } : mode === "card" ? { w: CARD_W - 112, h: 700 } : { w: 1, h: 1.15 };

  return (
    <div className="flex flex-col gap-6">
      <button onClick={onBack} className="self-start text-xs text-brand-cream/50 hover:text-brand-cream">
        ← change format
      </button>

      {mode === "squad" && (
        <div className="flex items-center gap-3 text-sm">
          <span className="text-brand-cream/70">Squad size:</span>
          {[2, 3].map((n) => (
            <button
              key={n}
              onClick={() => onSquadCount(n as 2 | 3)}
              className={`rounded-full px-3 py-1 font-bold ${
                squadCount === n ? "bg-brand-yellow text-black" : "border border-brand-cream/30 text-brand-cream/70"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      {mode === "squad" && (
        <input
          value={squadName}
          onChange={(e) => onSquadName(e.target.value)}
          placeholder="Squad / team name"
          className="rounded-xl border border-brand-cream/20 bg-black/20 px-4 py-3 text-brand-cream placeholder:text-brand-cream/40"
        />
      )}

      <div className={mode === "squad" ? "grid gap-6 sm:grid-cols-2" : ""}>
        {slots.map((slot, idx) => (
          <div key={slot.key} className="flex flex-col items-center gap-4 rounded-2xl border border-brand-cream/10 p-4">
            {!slot.loaded ? (
              <label className="flex h-40 w-full max-w-[420px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-cream/30 text-center text-sm text-brand-cream/60 hover:border-brand-yellow/60">
                {slot.loading ? (
                  <span>Reading photo…</span>
                ) : (
                  <>
                    <span className="text-2xl">📷</span>
                    <span>Tap to upload a photo</span>
                    <span className="text-xs text-brand-cream/40">jpg, png, HEIC — any crop</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*,.heic,.heif"
                  className="hidden"
                  onChange={(e) => onFile(idx, e.target.files?.[0] ?? null)}
                />
              </label>
            ) : (
              <>
                <PositionStage
                  img={slot.loaded.img}
                  aspectW={aspect.w}
                  aspectH={aspect.h}
                  panZoom={slot.panZoom}
                  onChange={(pz) => onSlotPanZoom(idx, pz)}
                  rounded={mode !== "card"}
                  maxWidth={mode === "squad" ? 300 : 420}
                />
                <button
                  onClick={() => onFile(idx, null)}
                  className="text-xs text-brand-cream/50 underline hover:text-brand-cream"
                >
                  change photo
                </button>
              </>
            )}
            {slot.error && <p className="text-xs text-brand-pink">{slot.error}</p>}

            {mode === "squad" && slot.loaded && (
              <input
                value={slot.name}
                onChange={(e) => onSlotName(idx, e.target.value)}
                placeholder={`Name ${idx + 1}`}
                className="w-full max-w-[300px] rounded-xl border border-brand-cream/20 bg-black/20 px-3 py-2 text-sm text-brand-cream placeholder:text-brand-cream/40"
              />
            )}
          </div>
        ))}
      </div>

      {mode === "card" && slots[0].loaded && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={slots[0].name}
            onChange={(e) => onSlotName(0, e.target.value)}
            placeholder="Your name"
            className="flex-1 rounded-xl border border-brand-cream/20 bg-black/20 px-4 py-3 text-brand-cream placeholder:text-brand-cream/40"
          />
          <input
            value={role}
            onChange={(e) => onRole(e.target.value)}
            placeholder="Stack / role (e.g. React, backend, design)"
            className="flex-1 rounded-xl border border-brand-cream/20 bg-black/20 px-4 py-3 text-brand-cream placeholder:text-brand-cream/40"
          />
        </div>
      )}

      <button
        disabled={!readyToRender}
        onClick={onContinue}
        className="rounded-full bg-brand-yellow px-6 py-3 font-bold text-black transition disabled:cursor-not-allowed disabled:opacity-30"
      >
        Generate my frame →
      </button>
    </div>
  );
}

function ResultStep(props: {
  mode: Mode;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  builderClass: string;
  builderId: string;
  shareState: "idle" | "sharing" | "done" | "error";
  shareMsg: string | null;
  shareReady: boolean;
  onReroll?: () => void;
  onDownload: () => void;
  onShare: () => void;
  onBack: () => void;
}) {
  const {
    mode,
    canvasRef,
    builderClass,
    builderId,
    shareState,
    shareMsg,
    shareReady,
    onReroll,
    onDownload,
    onShare,
    onBack,
  } = props;

  const previewDims =
    mode === "pfp" ? { w: PFP_SIZE, h: PFP_SIZE } : mode === "card" ? { w: CARD_W, h: CARD_H } : { w: SQUAD_W, h: SQUAD_H };

  return (
    <div className="flex flex-col items-center gap-6">
      <canvas
        ref={canvasRef}
        style={{ aspectRatio: `${previewDims.w} / ${previewDims.h}` }}
        className="w-full max-w-sm rounded-2xl border-2 border-brand-yellow/70 shadow-2xl"
      />

      {mode === "card" && (
        <div className="flex items-center gap-2 text-sm text-brand-cream/70">
          <span>
            Builder Class: <span className="font-bold text-brand-yellow">{builderClass}</span>
          </span>
          <button onClick={onReroll} className="rounded-full border border-brand-cream/30 px-2 py-1 text-xs hover:border-brand-yellow">
            🎲 reroll
          </button>
        </div>
      )}
      {builderId && <p className="text-xs text-brand-cream/40">BUILD::{builderId}</p>}

      <div className="flex w-full max-w-sm flex-col gap-3 sm:flex-row">
        <button
          onClick={onDownload}
          className="flex-1 rounded-full border-2 border-brand-cream/40 px-6 py-3 font-bold text-brand-cream transition hover:border-brand-cream"
        >
          ⬇ Download
        </button>
        <button
          onClick={onShare}
          disabled={shareState === "sharing" || !shareReady}
          className="flex-1 rounded-full bg-brand-pink px-6 py-3 font-bold text-white transition disabled:opacity-50"
        >
          {shareState === "sharing" ? "Sharing…" : shareReady ? "𝕏 Share to X" : "Preparing…"}
        </button>
      </div>
      {shareMsg && (
        <p className={`text-xs ${shareState === "error" ? "text-brand-pink" : "text-brand-cream/60"}`}>{shareMsg}</p>
      )}

      <button onClick={onBack} className="text-xs text-brand-cream/50 underline hover:text-brand-cream">
        start over
      </button>
    </div>
  );
}
