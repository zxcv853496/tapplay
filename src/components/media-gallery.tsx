"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import type { GameMedia } from "@/lib/types";
import { GameCover } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MediaGallery({ media, title, cover }: { media: GameMedia[]; title: string; cover: string | null }) {
  const items: GameMedia[] = media.length ? media : cover ? [{ id: "cover", kind: "image", url: cover, sort_order: 0 }] : [];
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (items.length === 0) {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl border">
        <GameCover game={{ title, cover_url: null }} />
      </div>
    );
  }

  const current = items[index];
  const go = (i: number) => setIndex((i + items.length) % items.length);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border bg-black">
        {current.kind === "video" ? (
          <video
            key={current.id}
            ref={videoRef}
            src={current.url}
            autoPlay
            muted={muted}
            loop
            playsInline
            controls={false}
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
        {current.kind === "video" && (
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
                <span className="grid size-full place-items-center bg-muted">
                  <Play className="size-5" aria-hidden="true" />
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
