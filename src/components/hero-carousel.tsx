"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { BADGE_LABEL, type Game } from "@/lib/types";
import { GameCover } from "@/components/game-card";
import { Button } from "@/components/ui/button";

export function HeroCarousel({ games }: { games: Game[] }) {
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
      className="relative overflow-hidden rounded-2xl border bg-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid md:grid-cols-[1.4fr_1fr]">
        <div className="relative aspect-video md:aspect-auto md:min-h-80">
          <GameCover key={game.id} game={game} className="absolute inset-0" />
        </div>
        <div className="flex flex-col justify-center gap-3 p-6 md:p-8" aria-live="polite">
          {game.badge && (
            <span className="w-fit rounded-md bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">
              {BADGE_LABEL[game.badge]}
            </span>
          )}
          <h2 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{game.title}</h2>
          <p className="line-clamp-3 text-muted-foreground">{game.summary}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button asChild size="lg" className="h-11 bg-brand text-brand-foreground hover:bg-brand/90">
              <Link href={`/games/${game.slug}`}>
                <Play aria-hidden="true" />
                看介紹、開始玩
              </Link>
            </Button>
          </div>
          {count > 1 && (
            <div className="mt-4 flex items-center gap-2">
              <Button variant="outline" size="icon" className="size-10 rounded-full" aria-label="上一個" onClick={() => go(index - 1)}>
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button variant="outline" size="icon" className="size-10 rounded-full" aria-label="下一個" onClick={() => go(index + 1)}>
                <ChevronRight aria-hidden="true" />
              </Button>
              <div className="ml-2 flex gap-1.5">
                {games.map((g, i) => (
                  <button
                    key={g.id}
                    type="button"
                    aria-label={`第 ${i + 1} 個：${g.title}`}
                    aria-current={i === index}
                    onClick={() => go(i)}
                    className="grid size-6 place-items-center rounded-full"
                  >
                    <span className={`block h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-foreground" : "w-1.5 bg-muted-foreground/40"}`} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
