"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import type { GameMedia } from "@/lib/types";
import { GameCover } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PREVIEW_ID = "preview";

export function MediaGallery({
  media,
  title,
  cover,
  previewVideo,
}: {
  media: GameMedia[];
  title: string;
  cover: string | null;
  /** 列表卡片用的預覽短片，排在第一格 */
  previewVideo: string | null;
}) {
  const stills: GameMedia[] = media.length ? media : cover ? [{ id: "cover", kind: "image", url: cover, sort_order: 0 }] : [];
  const items: GameMedia[] = previewVideo ? [{ id: PREVIEW_ID, kind: "video", url: previewVideo, sort_order: -1 }, ...stills] : stills;
  const poster = cover ?? stills.find((m) => m.kind === "image")?.url;
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const current = items.at(index);
  const videoId = current?.kind === "video" ? current.id : null;

  // 不用 autoPlay 屬性：要先看訪客有沒有開「減少動態效果」；不能自動播時改給播放鍵
  useEffect(() => {
    const video = videoRef.current;
    if (!videoId || !video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.controls = true;
      return;
    }
    video.play().catch((e: unknown) => {
      if (e instanceof DOMException && e.name === "NotAllowedError") video.controls = true;
    });
  }, [videoId]);

  if (!current) {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl border">
        <GameCover game={{ title, cover_url: null }} />
      </div>
    );
  }

  const go = (i: number) => setIndex((i + items.length) % items.length);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border bg-black">
        {current.kind === "video" ? (
          <video
            key={current.id}
            ref={videoRef}
            src={current.url}
            poster={poster}
            muted={current.id === PREVIEW_ID || muted}
            loop
            playsInline
            className="size-full object-contain"
            aria-label={`${title} 遊戲影片`}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current.id} src={current.url} alt={`${title} 遊戲畫面 ${index + 1}`} className="size-full object-contain" />
        )}
        <span className="absolute top-3 left-3 rounded-md bg-black/60 px-2 py-0.5 text-xs text-white tabular-nums">
          {index + 1} / {items.length}
        </span>
        {/* 預覽短片都沒有聲音，不放聲音按鈕 */}
        {current.kind === "video" && current.id !== PREVIEW_ID && (
          <Button
            size="sm"
            variant="secondary"
            className="absolute top-3 right-3 h-9 bg-black/60 text-white hover:bg-black/75"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={!muted}
          >
            {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
            {muted ? "開啟聲音" : "關閉聲音"}
          </Button>
        )}
        {items.length > 1 && (
          <>
            <Button variant="secondary" size="icon" aria-label="上一張" onClick={() => go(index - 1)} className="absolute top-1/2 left-3 size-10 -translate-y-1/2 rounded-full bg-black/60 text-white hover:bg-black/75">
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="icon" aria-label="下一張" onClick={() => go(index + 1)} className="absolute top-1/2 right-3 size-10 -translate-y-1/2 rounded-full bg-black/60 text-white hover:bg-black/75">
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
      {items.length > 1 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto" role="tablist" aria-label="切換圖片與影片">
          {items.map((m, i) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={m.kind === "video" ? `影片 ${i + 1}` : `圖片 ${i + 1}`}
              onClick={() => go(i)}
              className={cn(
                "relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg border-2 sm:w-28",
                i === index ? "border-brand" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {m.kind === "video" ? (
                <span className="relative grid size-full place-items-center bg-muted">
                  {poster && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                  )}
                  <span className="relative grid size-8 place-items-center rounded-full bg-black/60 text-white">
                    <Play className="size-4 fill-current" aria-hidden="true" />
                  </span>
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt="" loading="lazy" className="size-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
