"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { BADGE_LABEL, type Game } from "@/lib/types";
import { GameCover } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { BADGE_CLASS } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** 首頁精選大圖：封面滿版、文字疊在下方，自動輪播（滑過、聚焦、減少動態時停止） */
export function Spotlight({ games, className }: { games: Game[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = games.length;
  const go = useCallback((i: number) => setIndex((i + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(t);
  }, [paused, count]);

  if (count === 0) return null;
  const game = games[index];

  return (
    <section
      aria-roledescription="輪播"
      aria-label="精選遊戲"
      className={cn("relative isolate min-h-[380px] overflow-hidden rounded-3xl bg-muted shadow-sm md:min-h-[440px]", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <GameCover key={game.id} game={game} showTitle={false} className="absolute inset-0 -z-10 animate-in fade-in duration-500" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/35 to-transparent" />

      {count > 1 && (
        <div className="absolute top-4 right-4 flex gap-2">
          <Button size="icon" variant="ghost" className="size-10 rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50 hover:text-white" aria-label="上一個" onClick={() => go(index - 1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-10 rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50 hover:text-white" aria-label="下一個" onClick={() => go(index + 1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 text-white md:p-8" aria-live="polite">
        <div className="flex flex-wrap items-center gap-1.5">
          {game.badge && (
            <span className={cn("rounded-md px-2 py-0.5 text-xs font-semibold", BADGE_CLASS[game.badge])}>{BADGE_LABEL[game.badge]}</span>
          )}
          {game.categories.slice(0, 3).map((c) => (
            <span key={c.id} className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium backdrop-blur">
              {c.name}
            </span>
          ))}
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-balance drop-shadow md:text-5xl">{game.title}</h2>
        <p className="line-clamp-2 max-w-xl text-white/85">{game.summary}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
          <Button asChild size="lg" className="h-11 bg-brand text-brand-foreground hover:bg-brand/90">
            <Link href={`/games/${game.slug}`}>
              <Play aria-hidden="true" />
              看介紹、開始玩
            </Link>
          </Button>
          {count > 1 && (
            <div className="flex gap-1">
              {games.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  aria-label={`第 ${i + 1} 個：${g.title}`}
                  aria-current={i === index}
                  onClick={() => go(i)}
                  className="grid size-6 place-items-center rounded-full"
                >
                  <span className={cn("block h-1.5 rounded-full transition-all", i === index ? "w-6 bg-white" : "w-1.5 bg-white/50")} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
