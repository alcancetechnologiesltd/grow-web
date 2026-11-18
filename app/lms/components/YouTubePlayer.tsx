"use client";

import { useEffect, useRef, useState } from "react";
import { trackVideo } from "../../analytics/eventTracking";

/* Minimal typings for the YouTube IFrame Player API. */
type YTPlayer = {
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
};
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
};
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT!);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPromise;
}

export type PlaybackProgress = {
  positionSeconds: number;
  /** Furthest point reached so far, as % of the video. */
  watchedPercent: number;
  ended: boolean;
};

/**
 * YouTube video with watch tracking. Reports progress every 15s while
 * playing, and on pause and end. Resumes from `startSeconds`.
 */
export default function YouTubePlayer({
  videoId,
  title,
  startSeconds = 0,
  onProgress,
  onError,
}: {
  videoId: string;
  /** For analytics events. */
  title?: string;
  startSeconds?: number;
  onProgress: (p: PlaybackProgress) => void;
  /**
   * Called when the video can't play here: `blocked` when the owner doesn't
   * allow embedding (YouTube errors 101/150), `error` for anything else.
   */
  onError?: (reason: "blocked" | "error") => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;
  const errorRef = useRef(onError);
  errorRef.current = onError;
  const [failure, setFailure] = useState<"blocked" | "error" | null>(null);

  useEffect(() => {
    let player: YTPlayer | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let furthest = 0;
    let lastReport = 0;
    let cancelled = false;
    // Analytics: start once, progress at each milestone once, complete once.
    const MILESTONES = [10, 25, 50, 75, 90];
    const sent = new Set<number>();
    let started = false;
    let finished = false;
    const videoTitle = title?.replace(/^Video:\s*/, "");
    const milestones = () => {
      const duration = player?.getDuration() || 0;
      const pct = duration
        ? ((player?.getCurrentTime() || 0) / duration) * 100
        : 0;
      for (const m of MILESTONES) {
        if (pct >= m && !sent.has(m)) {
          sent.add(m);
          trackVideo("video_progress", { id: videoId, title: videoTitle, percent: m, duration });
        }
      }
    };

    const report = (ended = false) => {
      if (!player) return;
      const duration = player.getDuration() || 0;
      const pos = Math.floor(player.getCurrentTime() || 0);
      if (duration > 0) furthest = Math.max(furthest, (pos / duration) * 100);
      progressRef.current({
        positionSeconds: ended ? 0 : pos,
        watchedPercent: ended ? 100 : Math.min(100, Math.round(furthest)),
        ended,
      });
      lastReport = Date.now();
    };

    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return;
      const el = document.createElement("div");
      hostRef.current.replaceChildren(el);
      player = new YT.Player(el, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          start: Math.max(0, Math.floor(startSeconds)),
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING && !started) {
              started = true;
              trackVideo("video_start", {
                id: videoId,
                title: videoTitle,
                duration: player?.getDuration(),
              });
            }
            if (e.data === YT.PlayerState.PLAYING && !timer) {
              timer = setInterval(() => {
                milestones();
                if (Date.now() - lastReport >= 15000) report();
              }, 5000);
            }
            if (e.data === YT.PlayerState.PAUSED) {
              milestones();
              report();
            }
            if (e.data === YT.PlayerState.ENDED) {
              report(true);
              if (!finished) {
                finished = true;
                trackVideo("video_complete", {
                  id: videoId,
                  title: videoTitle,
                  percent: 100,
                  duration: player?.getDuration(),
                });
              }
            }
            if (e.data !== YT.PlayerState.PLAYING && timer) {
              clearInterval(timer);
              timer = null;
            }
          },
          // 101/150: the owner doesn't allow embedding. Other codes: bad id,
          // removed video, or the HTML5 player failed.
          onError: (e) => {
            const reason =
              e.data === 101 || e.data === 150 ? "blocked" : "error";
            setFailure(reason);
            errorRef.current?.(reason);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      try {
        if (player) report();
        player?.destroy();
      } catch {
        // player already gone
      }
    };
  }, [videoId, startSeconds]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
      <div
        ref={hostRef}
        className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full"
      />
      {failure && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 p-6 text-center text-white">
          <p>
            {failure === "blocked"
              ? "This video can\u2019t be played here."
              : "This video couldn\u2019t be loaded."}
          </p>
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 underline"
          >
            Watch it on YouTube
          </a>
        </div>
      )}
    </div>
  );
}
