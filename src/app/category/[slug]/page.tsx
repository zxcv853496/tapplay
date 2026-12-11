import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllGames, getCategories, rankGames } from "@/lib/data";
import { toneForCategory } from "@/lib/tones";
import { GameCard } from "@/components/game-card";


export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = (await getCategories()).find((c) => c.slug === slug);
  return cat ? { title: `${cat.name}遊戲`, description: `${cat.name}：${cat.tagline ?? ""}。精選可以直接在瀏覽器玩的網頁遊戲。` } : {};
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 text-muted-foreground">載入中…</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<PageProps<"/category/[slug]">, "params">) {
  const { slug } = await params;
  const [categories, games] = await Promise.all([getCategories(), getAllGames()]);
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();
  const list = rankGames(
    games.filter((g) => g.categories.some((c) => c.id === cat.id)),
    "all",
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight">
        <span className={`h-8 w-2 rounded-full ${toneForCategory(cat).solid}`} aria-hidden="true" />
        {cat.name}
      </h1>
      {cat.tagline && <p className="mt-1 text-muted-foreground">{cat.tagline}</p>}
      <p className="mt-1 text-sm text-muted-foreground">共 {list.length} 款，依熱門程度排序</p>
      {list.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed p-10 text-center text-muted-foreground">這個分類還沒有遊戲。</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      )}
    </div>
  );
}
