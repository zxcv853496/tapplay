import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllGames, searchGames } from "@/lib/data";
import { GameCard } from "@/components/game-card";

export const metadata: Metadata = { title: "搜尋", robots: { index: false } };

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 50) : "";
  const results = searchGames(await getAllGames(), q);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">{q ? `「${q}」的搜尋結果` : "搜尋遊戲"}</h1>
      {q && <p className="mt-1 text-muted-foreground">找到 {results.length} 款</p>}
      {q && results.length === 0 && (
        <p className="mt-8 rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          找不到符合的遊戲，換個關鍵字試試，例如遊戲名稱或「MMORPG」。
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {results.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>
    </div>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 text-muted-foreground">搜尋中…</div>}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
