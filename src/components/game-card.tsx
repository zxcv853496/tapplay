"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Heart, Gamepad2 } from "lucide-react";
import { BADGE_LABEL, type Game } from "@/lib/types";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BADGE_CLASS, toneFor, toneForCategory } from "@/lib/tones";

export function GameCover({
  game,
  className,
  sizes,
  showTitle = true,
}: {
  game: Pick<Game, "title" | "cover_url"> & { slug?: string };
  className?: string;
  sizes?: string;
  /** 佔位圖是否印上標題（標題另外顯示時關掉） */
  showTitle?: boolean;
}) {
  if (game.cover_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- 封面來源網域不固定，先不用 next/image
      <img
        src={game.cover_url}
        alt=""
        loading="lazy"
        decoding="async"
        sizes={sizes}
        className={cn("size-full object-cover", className)}
      />
    );
  }
  // 沒有封面時：用遊戲識別色的漸層＋標題當佔位圖
  const tone = toneFor(game.slug ?? game.title);
  return (
    <div
      aria-hidden="true"
      className={cn("@container relative size-full overflow-hidden bg-linear-135 text-white", tone.cover, className)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgb(255_255_255/0.35),transparent_45%)]" />
      <Gamepad2 className="absolute -right-[6%] -bottom-[14%] size-[55%] -rotate-12 opacity-20" strokeWidth={1.5} />
      {showTitle && (
        <span className="absolute bottom-[10%] left-[7%] right-[30%] line-clamp-2 text-lg leading-tight font-bold tracking-tight drop-shadow-sm @md:text-3xl @2xl:text-5xl">
          {game.title}
        </span>
      )}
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
  };
  const stop = () => setShowVideo(false);

  // 等 <video> 真的掛上畫面才播；在 start() 裡直接 play() 時元件可能還不存在
  useEffect(() => {
    if (!showVideo) return;
    const video = videoRef.current;
    video?.play().catch(() => {});
    return () => video?.pause();
  }, [showVideo]);

  return (
    <Link
      href={`/games/${game.slug}`}
      className={cn(
        "group block rounded-xl border bg-card transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-ring outline-none",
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
        <GameCover game={game} className="transition-transform duration-300 group-hover:scale-105 motion-reduce:group-hover:scale-100" sizes="(min-width: 1024px) 25vw, 50vw" />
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
          <span
            className={cn(
              "absolute top-2 left-2 grid size-7 place-items-center rounded-md text-sm font-bold tabular-nums shadow-sm",
              rank === 1 ? "bg-amber-400 text-amber-950" : rank === 2 ? "bg-slate-200 text-slate-800" : rank === 3 ? "bg-orange-300 text-orange-950" : "bg-background/90",
            )}
          >
            {rank}
          </span>
        )}
        {game.badge && rank === undefined && (
          <span className={cn("absolute top-2 left-2 rounded-md px-2 py-0.5 text-xs font-semibold shadow-sm", BADGE_CLASS[game.badge])}>
            {BADGE_LABEL[game.badge]}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3">
        <h3 className="truncate text-sm font-semibold">{game.title}</h3>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <span className={cn("size-2 shrink-0 rounded-full", (game.categories[0] ? toneForCategory(game.categories[0]) : toneFor(game.slug)).solid)} aria-hidden="true" />
            <span className="truncate">{game.categories.map((c) => c.name).slice(0, 2).join(" · ") || "遊戲"}</span>
          </span>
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
