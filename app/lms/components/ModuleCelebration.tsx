"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Instagram, Linkedin, X as Close } from "lucide-react";
import {
  BRAND,
  linkedInShareUrl,
  longPost,
  Milestone,
  xShareUrl,
} from "../../../lib/share-progress";

/**
 * Shown when a learner finishes a module (or the whole course): a celebration,
 * a ready-made post and one-click sharing to X, LinkedIn and Instagram.
 */
export default function ModuleCelebration({
  milestone,
  onClose,
  onContinue,
  continueLabel,
}: {
  milestone: Milestone;
  onClose: () => void;
  onContinue?: () => void;
  continueLabel?: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const [igNote, setIgNote] = useState<string | null>(null);
  const caption = longPost(milestone, "instagram");
  const courseDone = !milestone.moduleTitle;

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const openWindow = (url: string) =>
    window.open(url, "_blank", "noopener,noreferrer,width=640,height=640");

  // Instagram has no web link that pre-fills a post. On phones the share sheet
  // hands Instagram the image and caption; elsewhere we copy the caption,
  // download the image and open Instagram.
  const shareInstagram = async () => {
    setIgNote(null);
    const copiedCaption = await copy(caption);
    const blob = await celebrationImage(milestone);
    const file = blob
      ? new File([blob], "grow-milestone.png", { type: "image/png" })
      : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: caption });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "grow-milestone.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
    openWindow(BRAND.links.instagram);
    setIgNote(
      copiedCaption
        ? "Image downloaded and caption copied. Create a post on Instagram, add the image and paste the caption."
        : "Image downloaded. Create a post on Instagram, add the image and copy the caption below.",
    );
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <Confetti />
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        >
          <Close className="h-5 w-5" aria-hidden />
        </button>

        <div className="text-center">
          <div className="celebrate-pop text-6xl leading-none" aria-hidden>
            🥳
          </div>
          <h2 id="celebration-title" className="mt-3 text-2xl font-bold">
            {courseDone ? "Course complete!" : "Module complete!"}
          </h2>
          <p className="mt-1 text-gray-700">
            {courseDone ? (
              <>
                You finished every module of <b>{milestone.courseTitle}</b>.
              </>
            ) : (
              <>
                <b>{milestone.moduleTitle}</b> is done. That&apos;s{" "}
                {milestone.modulesDone} of {milestone.modulesTotal} modules.
              </>
            )}
          </p>
          {!courseDone && (
            <div
              className="mx-auto mt-4 h-2 w-full max-w-xs overflow-hidden rounded-full bg-gray-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={milestone.modulesTotal}
              aria-valuenow={milestone.modulesDone}
              aria-label="Modules completed"
            >
              <div
                className="h-full rounded-full bg-[#D84315]"
                style={{
                  width: `${(milestone.modulesDone / milestone.modulesTotal) * 100}%`,
                }}
              />
            </div>
          )}
        </div>

        <div className="mt-6 rounded-xl bg-orange-50 p-4">
          <h3 className="font-semibold text-gray-900">
            Tell people what you can do now
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm text-gray-700">
            <li>
              <b>Your network sees a skill, not a status.</b> Clients, employers
              and recruiters notice people who are visibly learning.
            </li>
            <li>
              <b>Saying it out loud keeps you going.</b> Once people are
              watching, the next module is easier to start.
            </li>
            <li>
              <b>We want to cheer you on.</b> Tag {BRAND.handle} and use{" "}
              {BRAND.hashtags[0]} so we see your win.
            </li>
          </ul>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => openWindow(xShareUrl(milestone))}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            <span aria-hidden className="text-base font-bold leading-none">
              𝕏
            </span>
            Post on X
          </button>
          <button
            type="button"
            onClick={() => openWindow(linkedInShareUrl(milestone))}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A66C2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#004182]"
          >
            <Linkedin className="h-4 w-4" aria-hidden />
            LinkedIn
          </button>
          <button
            type="button"
            onClick={shareInstagram}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            <Instagram className="h-4 w-4" aria-hidden />
            Instagram
          </button>
        </div>
        {igNote && (
          <p className="mt-2 text-sm text-gray-700" role="status">
            {igNote}
          </p>
        )}

        <details className="mt-4 rounded-lg border border-gray-200">
          <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-gray-700">
            See or copy the post
          </summary>
          <div className="border-t border-gray-200 p-3">
            <p className="whitespace-pre-line text-sm text-gray-700">{caption}</p>
            <button
              type="button"
              onClick={async () => {
                if (await copy(caption)) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-600" aria-hidden />
              ) : (
                <Copy className="h-4 w-4" aria-hidden />
              )}
              {copied ? "Copied" : "Copy post"}
            </button>
          </div>
        </details>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Maybe later
          </button>
          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="rounded-lg bg-[#D84315] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BF360C]"
            >
              {continueLabel ?? "Keep going"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** A short burst of confetti; skipped for people who prefer less motion. */
function Confetti() {
  const colors = ["#D84315", "#FFB700", "#FF6F3C", "#2E7D32", "#1565C0"];
  return (
    <div className="pointer-events-none fixed inset-0 z-[1001] overflow-hidden" aria-hidden>
      <style>{`
        @keyframes grow-confetti-fall {
          0% { transform: translate3d(0,-10vh,0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--drift),105vh,0) rotate(720deg); opacity: 0.9; }
        }
        @keyframes grow-pop {
          0% { transform: scale(0.3); } 60% { transform: scale(1.2); } 100% { transform: scale(1); }
        }
        .grow-confetti { position: absolute; top: 0; width: 8px; height: 14px; border-radius: 2px;
          animation: grow-confetti-fall var(--dur) cubic-bezier(.2,.6,.4,1) var(--delay) forwards; }
        .celebrate-pop { animation: grow-pop 600ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .grow-confetti { display: none; }
          .celebrate-pop { animation: none; }
        }
      `}</style>
      {Array.from({ length: 60 }, (_, i) => (
        <span
          key={i}
          className="grow-confetti"
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: colors[i % colors.length],
              "--drift": `${((i * 53) % 40) - 20}vw`,
              "--dur": `${2.2 + ((i * 7) % 10) / 10}s`,
              "--delay": `${((i * 13) % 10) / 20}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** A 1080×1350 card for Instagram, drawn in the browser. */
async function celebrationImage(m: Milestone): Promise<Blob | null> {
  try {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#D84315");
    bg.addColorStop(1, "#FF6F3C");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let i = 0; i < 40; i++) {
      ctx.save();
      ctx.translate((i * 197) % W, (i * 313) % H);
      ctx.rotate(i);
      ctx.fillRect(-10, -18, 20, 36);
      ctx.restore();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "180px serif";
    ctx.fillText("🥳", W / 2, 330);

    ctx.font = "bold 84px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(m.moduleTitle ? "Module complete!" : "Course complete!", W / 2, 500);

    ctx.font = "600 52px system-ui, -apple-system, Segoe UI, sans-serif";
    let y = 620;
    const title = m.moduleTitle
      ? m.moduleTitle.replace(/^Module\s+\d+:\s*/i, "")
      : m.courseTitle;
    for (const line of wrap(ctx, title, W - 160).slice(0, 3)) {
      ctx.fillText(line, W / 2, y);
      y += 68;
    }

    if (m.moduleTitle) {
      ctx.font = "40px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      y += 20;
      for (const line of wrap(ctx, m.courseTitle, W - 200).slice(0, 2)) {
        ctx.fillText(line, W / 2, y);
        y += 52;
      }
      // progress bar
      const barW = 600;
      const barX = (W - barW) / 2;
      y += 40;
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      roundRect(ctx, barX, y, barW, 24, 12);
      ctx.fillStyle = "#fff";
      roundRect(ctx, barX, y, (barW * m.modulesDone) / m.modulesTotal, 24, 12);
      ctx.font = "600 38px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(`${m.modulesDone} of ${m.modulesTotal} modules`, W / 2, y + 90);
    }

    ctx.fillStyle = "#fff";
    ctx.font = "bold 46px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(`Grow by ${BRAND.handle}`, W / 2, H - 170);
    ctx.font = "40px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(BRAND.hashtags.join("  "), W / 2, H - 105);

    return await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  } catch {
    return null;
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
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
  ctx.fill();
}
