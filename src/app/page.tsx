import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAllGames, getCategories, rankGames } from "@/lib/data";
import { GameCard } from "@/components/game-card";
import { HeroCarousel } from "@/components/hero-carousel";
import { ChatTicker } from "@/components/chat-ticker";
import { ScrollItem, ScrollRow } from "@/components/scroll-row";
import type { Game } from "@/lib/types";


function Section({ title, tagline, href, games }: { title: string; tagline?: string | null; href: string; games: Game[] }) {
  if (games.length === 0) return null;
  return (
    <section className="flex flex-col gap-3" aria-labelledby={`sec-${href.replace(/[^a-z0-9]/gi, "")}`}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={`sec-${href.replace(/[^a-z0-9]/gi, "")}`} className="text-xl font-bold tracking-tight">
            {title}
          </h2>
          {tagline && <p className="text-sm text-muted-foreground">{tagline}</p>}
        </div>
        <Link href={href} className="inline-flex h-11 shrink-0 items-center gap-0.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          全部 {games.length} 款
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ScrollRow label={title}>
        {games.map((g) => (
          <ScrollItem key={g.id}>
            <GameCard game={g} />
          </ScrollItem>
        ))}
      </ScrollRow>
    </section>
  );
}

export default async function HomePage() {
  const [games, categories] = await Promise.all([getAllGames(), getCategories()]);
  const featured = games.filter((g) => g.is_featured);
  const hot = rankGames(games, "week").slice(0, 10);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-6">
      <h1 className="sr-only">TapPlay 熱門網頁遊戲</h1>
      <div className="flex flex-col gap-4">
        <ChatTicker />
        <HeroCarousel games={featured.length ? featured : games.slice(0, 5)} />
      </div>

      {games.length === 0 && (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">遊戲準備上架中，晚點再來看看。</p>
      )}

      <Section title="本週熱門" tagline="依遊玩次數與喜歡數排序" href="/ranking" games={hot} />

      {categories.map((c) => (
        <Section
          key={c.id}
          title={c.name}
          tagline={c.tagline}
          href={`/category/${c.slug}`}
          games={rankGames(
            games.filter((g) => g.categories.some((gc) => gc.id === c.id)),
            "all",
          )}
        />
      ))}
    </div>
  );
}
