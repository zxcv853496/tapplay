import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Heart, MousePointerClick } from "lucide-react";
import { getAllGames, getCategories, rankGames, type RankPeriod } from "@/lib/data";
import { GameCover } from "@/components/game-card";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";


export const metadata: Metadata = {
  title: "網頁遊戲排行榜｜本週熱門與總排行",
  description: "依玩家遊玩次數與喜歡數排出的網頁遊戲排行榜，分本週熱門與總排行，也能依 MMORPG、倖存者、放置等分類查看，點了就玩不用下載。",
  alternates: { canonical: "/ranking" },
};

async function RankingContent({ searchParams }: Pick<PageProps<"/ranking">, "searchParams">) {
  const sp = await searchParams;
  const period: RankPeriod = sp.period === "all" ? "all" : "week";
  const catSlug = typeof sp.category === "string" ? sp.category : undefined;
  const [games, categories] = await Promise.all([getAllGames(), getCategories()]);
  const filtered = catSlug ? games.filter((g) => g.categories.some((c) => c.slug === catSlug)) : games;
  const ranked = rankGames(filtered, period);
  const scoreKey = period === "week" ? "score_week" : "score";

  const href = (p: RankPeriod, c?: string) => {
    const q = new URLSearchParams();
    if (p === "all") q.set("period", "all");
    if (c) q.set("category", c);
    const s = q.toString();
    return s ? `/ranking?${s}` : "/ranking";
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">熱門排行</h1>
      <p className="mt-1 text-muted-foreground">分數 = 遊玩次數 + 喜歡數 × 3，每位玩家每天每款遊戲只算一次遊玩。</p>

      <div className="mt-6 inline-flex rounded-lg border p-1" role="tablist" aria-label="排行區間">
        {(["week", "all"] as const).map((p) => (
          <Link
            key={p}
            href={href(p, catSlug)}
            role="tab"
            aria-selected={period === p}
            className={cn("inline-flex h-9 items-center rounded-md px-4 text-sm font-medium", period === p ? "bg-foreground text-background" : "hover:bg-accent")}
          >
            {p === "week" ? "本週熱門" : "總排行"}
          </Link>
        ))}
      </div>

      <nav className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4" aria-label="依分類篩選">
        <Link href={href(period)} aria-current={!catSlug ? "page" : undefined} className={cn("inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-sm", !catSlug && "border-foreground bg-foreground text-background")}>
          全部
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={href(period, c.slug)}
            aria-current={catSlug === c.slug ? "page" : undefined}
            className={cn("inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-sm", catSlug === c.slug && "border-foreground bg-foreground text-background")}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <ol className="mt-6 flex flex-col divide-y rounded-2xl border bg-card">
        {ranked.length === 0 && <li className="p-8 text-center text-muted-foreground">這個分類還沒有遊戲。</li>}
        {ranked.map((g, i) => (
          <li key={g.id}>
            <Link href={`/games/${g.slug}`} className="flex items-center gap-4 p-3 hover:bg-accent/60 sm:p-4">
              <span className={cn("w-8 text-center text-xl font-bold tabular-nums", i < 3 ? "text-brand" : "text-muted-foreground")}>{i + 1}</span>
              <div className="aspect-video w-24 shrink-0 overflow-hidden rounded-lg border sm:w-32">
                <GameCover game={g} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{g.title}</div>
                <div className="truncate text-sm text-muted-foreground">{g.summary}</div>
                <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MousePointerClick className="size-3.5" aria-hidden="true" />
                    {formatCount(period === "week" ? g.stats.plays_week : g.stats.plays)} 次遊玩
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="size-3.5" aria-hidden="true" />
                    {formatCount(period === "week" ? g.stats.likes_week : g.stats.likes)} 喜歡
                  </span>
                </div>
              </div>
              <div className="hidden text-right sm:block">
                <div className="text-lg font-semibold tabular-nums">{formatCount(g.stats[scoreKey])}</div>
                <div className="text-xs text-muted-foreground">分</div>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function RankingPage({ searchParams }: PageProps<"/ranking">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-8 text-muted-foreground">載入排行中…</div>}>
      <RankingContent searchParams={searchParams} />
    </Suspense>
  );
}
