"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Heart, Gamepad2 } from "lucide-react";
import { BADGE_LABEL, type Game } from "@/lib/types";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

export function GameCover({ game, className, sizes }: { game: Pick<Game, "title" | "cover_url">; className?: string; sizes?: string }) {
  return game.cover_url ? (
    // eslint-disable-next-line @next/next/no-img-element -- 封面來源網域不固定，先不用 next/image
    <img
      src={game.cover_url}
      alt=""
      loading="lazy"
      decoding="async"
      sizes={sizes}
      className={cn("size-full object-cover", className)}
    />
  ) : (
    <div className={cn("grid size-full place-items-center bg-muted text-muted-foreground", className)}>
      <Gamepad2 className="size-8" aria-hidden="true" />
    </div>
  );
}

export function GameCard({ game, rank, className }: { game: Game; rank?: number; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVideo, setShowVideo] = useState(false);

  const start = () => {
    if (!game.preview_video_url) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShowVideo(true);
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  };
  const stop = () => {
    videoRef.current?.pause();
    setShowVideo(false);
  };

  return (
    <Link
      href={`/games/${game.slug}`}
      className={cn(
        "group block rounded-xl border bg-card transition-colors duration-200 hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring outline-none",
        className,
      )}
      onPointerEnter={(e) => e.pointerType === "mouse" && start()}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
      onContextMenu={(e) => {
        // 手機長按預覽影片
        if (game.preview_video_url && matchMedia("(pointer: coarse)").matches) {
          e.preventDefault();
          start();
        }
      }}
    >
      <div className="relative aspect-video overflow-hidden rounded-t-xl">
        <GameCover game={game} sizes="(min-width: 1024px) 25vw, 50vw" />
        {game.preview_video_url && showVideo && (
          <video
            ref={videoRef}
            src={game.preview_video_url}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {rank !== undefined && (
          <span className="absolute top-2 left-2 grid size-7 place-items-center rounded-md bg-background/90 text-sm font-semibold tabular-nums">
            {rank}
          </span>
        )}
        {game.badge && rank === undefined && (
          <span className="absolute top-2 left-2 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium">
            {BADGE_LABEL[game.badge]}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3">
        <h3 className="truncate text-sm font-semibold">{game.title}</h3>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{game.categories.map((c) => c.name).slice(0, 2).join(" · ") || "遊戲"}</span>
          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
            <Heart className="size-3.5" aria-hidden="true" />
            <span className="sr-only">喜歡</span>
            {formatCount(game.stats.likes)}
          </span>
        </div>
      </div>
    </Link>
  );
}
