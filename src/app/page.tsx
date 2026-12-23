import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAllGames, getCategories, rankGames } from "@/lib/data";
import { pickFeatured } from "@/lib/auto-badges";
import { GameCard } from "@/components/game-card";
import { Spotlight } from "@/components/spotlight";
import { HotList } from "@/components/hot-list";
import { ChatWall } from "@/components/chat-wall";
import { RecentPlays } from "@/components/recent-plays";
import type { Category, Game } from "@/lib/types";
import { toneForCategory } from "@/lib/tones";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: "TapPlay｜免下載網頁遊戲推薦，點了就玩" },
  alternates: { canonical: "/", languages: { "zh-TW": "/", "x-default": "/" } },
};

/** 分類區塊：彩色標題＋卡片網格（不用橫向捲動） */
function CategorySection({ category, games }: { category: Category; games: Game[] }) {
  if (games.length === 0) return null;
  const tone = toneForCategory(category);
  const id = `cat-${category.slug}`;
  return (
    <section className="flex flex-col gap-3" aria-labelledby={id}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={id} className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <span className={cn("h-5 w-1.5 rounded-full", tone.solid)} aria-hidden="true" />
            {category.name}
          </h2>
          {category.tagline && <p className="text-sm text-muted-foreground">{category.tagline}</p>}
        </div>
        <Link
          href={`/category/${category.slug}`}
          className={cn("inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full px-3 text-sm font-medium", tone.soft)}
        >
          全部 {games.length} 款
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {games.slice(0, 5).map((g, i) => (
          <GameCard key={g.id} game={g} className={cn(i === 4 && "hidden xl:block", i === 3 && "sm:hidden lg:block")} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [games, categories] = await Promise.all([getAllGames(), getCategories()]);
  const hot = rankGames(games, "week").slice(0, 5);
  // 本週有人玩才排除熱門榜，避免開站初期把精選吃光
  const featured = pickFeatured(games, hot.filter((g) => g.stats.score_week > 0));
  const byCategory = categories.map((c) => ({
    category: c,
    games: rankGames(
      games.filter((g) => g.categories.some((gc) => gc.id === c.id)),
      "all",
    ),
  }));

  return (
    <div className="relative isolate">
      {/* 頂部淡淡的彩色光暈，讓首頁不會一片白 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_at_15%_0%,rgb(139_92_246/0.16),transparent_55%),radial-gradient(ellipse_at_85%_10%,rgb(14_165_233/0.14),transparent_50%),radial-gradient(ellipse_at_50%_100%,rgb(244_63_94/0.08),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_15%_0%,rgb(139_92_246/0.22),transparent_55%),radial-gradient(ellipse_at_85%_10%,rgb(14_165_233/0.16),transparent_50%)]"
      />
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-6 md:py-8">
        <header className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              <span className="mb-1 block text-sm font-semibold tracking-normal text-muted-foreground">免下載網頁遊戲推薦</span>
              今天想玩什麼？
            </h1>
            <p className="mt-1 text-muted-foreground">收錄 {games.length} 款網頁遊戲，點開就能玩，不用下載。</p>
          </div>
          {categories.length > 0 && (
            <nav aria-label="遊戲分類" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {byCategory.map(({ category: c, games: list }) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  className={cn(
                    "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
                    toneForCategory(c).soft,
                  )}
                >
                  {c.name}
                  <span className="text-xs opacity-70 tabular-nums">{list.length}</span>
                </Link>
              ))}
            </nav>
          )}
        </header>

        <RecentPlays games={games.map(({ id, slug, title, url, cover_url }) => ({ id, slug, title, url, cover_url }))} />

        {games.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">遊戲準備上架中，晚點再來看看。</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            <Spotlight games={featured} className="lg:col-span-2" />
            <HotList games={hot} />
          </div>
        )}

        <ChatWall />

        {byCategory.map(({ category, games: list }) => (
          <CategorySection key={category.id} category={category} games={list} />
        ))}
      </div>
    </div>
  );
}
