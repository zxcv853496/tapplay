import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllGames, getGame, relatedGames } from "@/lib/data";
import { MediaGallery } from "@/components/media-gallery";
import { LikeButton, PlayButton, ShareButton, StatusLight } from "@/components/game-actions";
import { CommentsPanel } from "@/components/comments-panel";
import { GameCard } from "@/components/game-card";
import { BADGE_LABEL } from "@/lib/types";
import { BADGE_CLASS } from "@/lib/tones";
import { formatCount } from "@/lib/format";
import { absoluteUrl, breadcrumbLd, gameAliases, gameSeoDescription, gameSeoTitle, jsonLdHtml, needsAccount, withGameSuffix } from "@/lib/seo";
import { ChevronRight } from "lucide-react";


export async function generateStaticParams() {
  const games = await getAllGames();
  return games.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) return {};
  const path = `/games/${game.slug}`;
  const description = gameSeoDescription(game);
  return {
    title: gameSeoTitle(game),
    description,
    keywords: [game.title, ...gameAliases(game), ...game.categories.map((c) => withGameSuffix(c.name, "網頁遊戲")), "免下載", "網頁遊戲"],
    alternates: { canonical: path, languages: { "zh-TW": path } },
    openGraph: { type: "website", title: `${game.title}｜免下載網頁遊戲`, description, url: path },
  };
}

export default function GamePage({ params }: PageProps<"/games/[slug]">) {
  return (
    <Suspense fallback={<GameSkeleton />}>
      <GameContent params={params} />
    </Suspense>
  );
}

function GameSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_380px]" aria-busy="true">
      <div className="flex flex-col gap-4">
        <div className="aspect-video animate-pulse rounded-2xl bg-muted" />
        <div className="h-9 w-1/2 animate-pulse rounded-md bg-muted" />
        <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-96 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

async function GameContent({ params }: Pick<PageProps<"/games/[slug]">, "params">) {
  const { slug } = await params;
  const [game, all] = await Promise.all([getGame(slug), getAllGames()]);
  if (!game) notFound();
  const related = relatedGames(all, game);
  const host = (() => {
    try {
      return new URL(game.url).host;
    } catch {
      return game.url;
    }
  })();

  const path = `/games/${game.slug}`;
  const aliases = gameAliases(game);
  const account = needsAccount(game);
  const primaryCat = game.categories[0];
  const images = [game.cover_url, ...game.media.filter((m) => m.kind === "image").map((m) => m.url)]
    .filter((u): u is string => !!u)
    .map(absoluteUrl);

  const gameLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    "@id": absoluteUrl(path),
    name: game.title,
    ...(aliases.length ? { alternateName: aliases } : {}),
    description: game.description || game.summary,
    url: absoluteUrl(path),
    sameAs: game.url,
    ...(images.length ? { image: images } : {}),
    genre: game.categories.map((c) => c.name),
    gamePlatform: ["Web browser", "PC"],
    applicationCategory: "Game",
    operatingSystem: "Any (web browser)",
    inLanguage: "zh-TW",
    ...(game.author ? { author: { "@type": "Person", name: game.author } } : {}),
    interactionStatistic: [
      { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: game.stats.likes },
      { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: game.stats.comments },
    ],
  };
  const crumbs = [
    { name: "首頁", path: "/" },
    ...(primaryCat ? [{ name: primaryCat.name, path: `/category/${primaryCat.slug}` }] : []),
    { name: game.title, path },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(gameLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(breadcrumbLd(crumbs))} />
      <nav aria-label="麵包屑" className="mb-4 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          {crumbs.map((c, i) => (
            <li key={c.path} className="inline-flex items-center gap-1">
              {i > 0 && <ChevronRight className="size-3.5" aria-hidden="true" />}
              {i < crumbs.length - 1 ? (
                <Link href={c.path} className="hover:text-foreground hover:underline underline-offset-4">
                  {c.name}
                </Link>
              ) : (
                <span aria-current="page" className="text-foreground">
                  {c.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <MediaGallery media={game.media} title={game.title} cover={game.cover_url} />

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {game.badge && (
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${BADGE_CLASS[game.badge]}`}>{BADGE_LABEL[game.badge]}</span>
              )}
              {game.categories.map((c) => (
                <Link key={c.id} href={`/category/${c.slug}`} className="rounded-md border px-2 py-0.5 text-xs hover:bg-accent">
                  {c.name}
                </Link>
              ))}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">{game.title}</h1>
            <p className="text-lg text-muted-foreground">{game.summary}</p>
            <div className="flex flex-wrap items-start gap-2">
              <PlayButton gameId={game.id} url={game.url} />
              <LikeButton gameId={game.id} initialCount={game.stats.likes} />
              <ShareButton title={game.title} path={`/games/${game.slug}`} />
            </div>
            <StatusLight
              health={game.link_status === "broken" ? "down" : game.link_status === "ok" && game.status === "active" ? "up" : "unknown"}
              checkedAt={game.link_checked_at}
            />
            <p className="text-sm text-muted-foreground">
              已被開啟 <span className="tabular-nums">{formatCount(game.stats.plays)}</span> 次 · 本週{" "}
              <span className="tabular-nums">{formatCount(game.stats.plays_week)}</span> 次
            </p>
          </div>

          <section aria-labelledby="about-title" className="rounded-2xl border bg-card p-5">
            <h2 id="about-title" className="mb-3 text-lg font-semibold">
              遊戲說明
            </h2>
            <div className="text-[15px] leading-7 whitespace-pre-line">{game.description || game.summary}</div>
            <dl className="mt-5 grid gap-2 border-t pt-4 text-sm sm:grid-cols-[6rem_1fr]">
              {game.author && (
                <>
                  <dt className="text-muted-foreground">作者</dt>
                  <dd>{game.author}</dd>
                </>
              )}
              <dt className="text-muted-foreground">來源網址</dt>
              <dd>
                <a href={game.url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-brand underline-offset-4 hover:underline">
                  {host}
                </a>
              </dd>
            </dl>
            {aliases.length > 0 && (
              <p className="mt-4 text-sm text-muted-foreground">
                也有人這樣搜尋：{aliases.join("、")}
              </p>
            )}
          </section>

          <section aria-labelledby="faq-title" className="rounded-2xl border bg-card p-5">
            <h2 id="faq-title" className="mb-3 text-lg font-semibold">
              常見問題
            </h2>
            <dl className="flex flex-col gap-4 text-[15px] leading-7">
              <div>
                <dt className="font-medium">《{game.title}》要下載安裝嗎？</dt>
                <dd className="text-muted-foreground">
                  不用。《{game.title}》是網頁遊戲，按上方「開始玩」就會在新分頁打開遊戲網站（{host}），用瀏覽器直接玩
                  {account ? "，第一次玩需要先註冊或登入帳號。" : "。"}
                </dd>
              </div>
              <div>
                <dt className="font-medium">《{game.title}》是什麼類型的遊戲？</dt>
                <dd className="text-muted-foreground">
                  {game.categories.length > 0 && (
                    <>
                      屬於
                      {game.categories.map((c, i) => (
                        <span key={c.id}>
                          {i > 0 && "、"}
                          <Link href={`/category/${c.slug}`} className="text-foreground underline underline-offset-4">
                            {c.name}
                          </Link>
                        </span>
                      ))}
                      類型。
                    </>
                  )}
                  {game.summary}
                </dd>
              </div>
              {related.length > 0 && (
                <div>
                  <dt className="font-medium">還有哪些和《{game.title}》類似的遊戲？</dt>
                  <dd className="text-muted-foreground">
                    {related.slice(0, 4).map((g, i) => (
                      <span key={g.id}>
                        {i > 0 && "、"}
                        <Link href={`/games/${g.slug}`} className="text-foreground underline underline-offset-4">
                          {g.title}
                        </Link>
                      </span>
                    ))}
                    {primaryCat && (
                      <>
                        ，更多可以看{" "}
                        <Link href={`/category/${primaryCat.slug}`} className="text-foreground underline underline-offset-4">
                          {withGameSuffix(primaryCat.name)}推薦
                        </Link>
                      </>
                    )}
                    。
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <CommentsPanel gameId={game.id} />
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-12">
          <h2 id="related-title" className="mb-3 text-xl font-bold tracking-tight">
            喜歡這款，也可以試試
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {related.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
