import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllGames, getCategories, rankGames } from "@/lib/data";
import { toneForCategory } from "@/lib/tones";
import Link from "next/link";
import { GameCard } from "@/components/game-card";
import { absoluteUrl, breadcrumbLd, categorySeo, jsonLdHtml, withGameSuffix } from "@/lib/seo";


export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [categories, games] = await Promise.all([getCategories(), getAllGames()]);
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return {};
  const empty = !games.some((g) => g.categories.some((c) => c.id === cat.id));
  const seo = categorySeo(cat);
  const path = `/category/${cat.slug}`;
  return {
    title: seo.title,
    description: seo.intro.slice(0, 150),
    alternates: { canonical: path, languages: { "zh-TW": path } },
    openGraph: { title: seo.title, description: seo.intro.slice(0, 150), url: path },
    // 還沒有遊戲的分類先不讓 Google 收錄，避免被當成空白頁
    ...(empty ? { robots: { index: false, follow: true } } : {}),
  };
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
  const seo = categorySeo(cat);
  const path = `/category/${cat.slug}`;
  const listLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.title,
    description: seo.intro,
    url: absoluteUrl(path),
    inLanguage: "zh-TW",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/games/${g.slug}`),
        name: g.title,
      })),
    },
  };
  const others = categories.filter((c) => c.id !== cat.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(listLd)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml(
          breadcrumbLd([
            { name: "首頁", path: "/" },
            { name: cat.name, path },
          ]),
        )}
      />
      <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight">
        <span className={`h-8 w-2 rounded-full ${toneForCategory(cat).solid}`} aria-hidden="true" />
        {withGameSuffix(cat.name, "網頁遊戲")}推薦
      </h1>
      {cat.tagline && <p className="mt-1 text-muted-foreground">{cat.tagline}</p>}
      <p className="mt-3 max-w-3xl text-[15px] leading-7">{seo.intro}</p>
      <p className="mt-3 text-sm text-muted-foreground">共 {list.length} 款，依熱門程度排序</p>
      {list.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed p-10 text-center text-muted-foreground">這個分類還沒有遊戲。</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      )}
      {others.length > 0 && (
        <nav aria-labelledby="other-cats" className="mt-12 border-t pt-6">
          <h2 id="other-cats" className="mb-3 text-lg font-semibold">
            其他分類
          </h2>
          <ul className="flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="inline-flex h-9 items-center rounded-full border px-3 text-sm hover:bg-accent">
                  {c.name.endsWith("遊戲") ? c.name : `${c.name}網頁遊戲`}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
