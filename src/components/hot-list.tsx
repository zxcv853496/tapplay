import Link from "next/link";
import { ChevronRight, Flame, Heart } from "lucide-react";
import type { Game } from "@/lib/types";
import { GameCover } from "@/components/game-card";
import { formatCount } from "@/lib/format";
import { toneFor, toneForCategory } from "@/lib/tones";
import { cn } from "@/lib/utils";

const MEDAL = ["bg-amber-400 text-amber-950", "bg-slate-200 text-slate-800", "bg-orange-300 text-orange-950"];

/** 首頁右側「本週熱門」名次清單 */
export function HotList({ games, className }: { games: Game[]; className?: string }) {
  return (
    <section aria-labelledby="hot-title" className={cn("flex flex-col rounded-3xl border bg-card p-4 shadow-sm md:p-5", className)}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id="hot-title" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span className="grid size-7 place-items-center rounded-lg bg-linear-to-br from-amber-400 to-rose-500 text-white" aria-hidden="true">
            <Flame className="size-4" />
          </span>
          本週熱門
        </h2>
        <Link href="/ranking" className="inline-flex h-11 items-center gap-0.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          完整排行
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ol className="flex flex-col gap-1">
        {games.map((g, i) => (
          <li key={g.id}>
            <Link
              href={`/games/${g.slug}`}
              className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring outline-none"
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-lg text-sm font-bold tabular-nums",
                  MEDAL[i] ?? "bg-muted text-muted-foreground",
                )}
              >
                {i + 1}
              </span>
              <span className="relative h-11 w-18 shrink-0 overflow-hidden rounded-lg">
                <GameCover game={g} showTitle={false} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold">{g.title}</span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn("size-2 shrink-0 rounded-full", (g.categories[0] ? toneForCategory(g.categories[0]) : toneFor(g.slug)).solid)} aria-hidden="true" />
                  <span className="truncate">{g.categories[0]?.name ?? "遊戲"}</span>
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
                <Heart className="size-3.5" aria-hidden="true" />
                <span className="sr-only">喜歡</span>
                {formatCount(g.stats.likes)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
