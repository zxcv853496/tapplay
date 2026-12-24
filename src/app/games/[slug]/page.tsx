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
import { ACCOUNT_LABEL, gameGuide } from "@/lib/game-guides";
import { topicsForGame } from "@/lib/topics";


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
  const guide = gameGuide(game.slug);
  const account = guide?.facts.account ? guide.facts.account === "required" : needsAccount(game);
  const topics = topicsForGame(game, all);
  const updated = (game.updated_at ?? game.created_at).slice(0, 10);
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
    description: guide?.intro ?? (game.description || game.summary),
    url: absoluteUrl(path),
    datePublished: game.created_at,
    dateModified: game.updated_at ?? game.created_at,
    isAccessibleForFree: true,
    sameAs: game.url,
    ...(images.length ? { image: images } : {}),
    genre: game.categories.map((c) => c.name),
    gamePlatform: guide?.facts.mobile ? ["Web browser", "PC", "Mobile"] : ["Web browser", "PC"],
    applicationCategory: "Game",
    operatingSystem: "Any (web browser)",
    inLanguage: "zh-TW",
    ...(game.author ? { author: { "@type": "Person", name: game.author } } : {}),
    interactionStatistic: [
      { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: game.stats.likes },
      { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: game.stats.comments },
    ],
  };
  const faqs = [
    {
      q: `《${game.title}》要下載安裝嗎？`,
      a: `不用。《${game.title}》是網頁遊戲，按「開始玩」就會在新分頁打開遊戲網站（${host}），用瀏覽器直接玩${account ? "，第一次玩需要先註冊或登入帳號。" : "。"}`,
    },
    ...(guide?.faqs ?? []),
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const facts: { label: string; value: string }[] = [
    { label: "平台", value: guide?.facts.mobile ? "電腦、手機瀏覽器" : "瀏覽器（免下載）" },
    ...(guide?.facts.account ? [{ label: "帳號", value: ACCOUNT_LABEL[guide.facts.account] }] : account ? [{ label: "帳號", value: "需要註冊" }] : []),
    ...(guide?.facts.idle ? [{ label: "掛機", value: "支援自動戰鬥／掛機" }] : []),
    ...(guide?.facts.multiplayer ? [{ label: "多人", value: "可以和其他玩家一起玩" }] : []),
    ...(guide?.facts.language ? [{ label: "介面語言", value: guide.facts.language }] : []),
  ];
  const crumbs = [
    { name: "首頁", path: "/" },
    ...(primaryCat ? [{ name: primaryCat.name, path: `/category/${primaryCat.slug}` }] : []),
    { name: game.title, path },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(gameLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(breadcrumbLd(crumbs))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(faqLd)} />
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
      {/* 電腦版：右欄最上面放標題與「開始遊玩」，不用捲動就看得到；手機版依序是圖片、標題、說明、留言 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_auto_1fr]">
        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <MediaGallery media={game.media} title={game.title} cover={game.cover_url} previewVideo={game.preview_video_url} />
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:rounded-2xl lg:border lg:bg-card lg:p-5">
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

        <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-3">
          <section aria-labelledby="about-title" className="rounded-2xl border bg-card p-5">
            <h2 id="about-title" className="mb-3 text-lg font-semibold">
              遊戲說明
            </h2>
            {guide && <p className="mb-3 text-[15px] leading-7 font-medium">{guide.intro}</p>}
            <div className="text-[15px] leading-7 whitespace-pre-line">{game.description || game.summary}</div>
            <dl className="mt-5 grid gap-2 border-t pt-4 text-sm sm:grid-cols-[6rem_1fr]">
              {facts.map((f) => (
                <div key={f.label} className="contents">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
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
              <dt className="text-muted-foreground">資料更新</dt>
              <dd>
                <time dateTime={updated}>{updated}</time>
              </dd>
            </dl>
            {aliases.length > 0 && (
              <p className="mt-4 text-sm text-muted-foreground">
                也有人這樣搜尋：{aliases.join("、")}
              </p>
            )}
          </section>

          {guide && (
            <section aria-labelledby="guide-title" className="rounded-2xl border bg-card p-5">
              <h2 id="guide-title" className="mb-3 text-lg font-semibold">
                《{game.title}》特色與玩法
              </h2>
              <ul className="list-disc space-y-1 pl-5 text-[15px] leading-7">
                {guide.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <h3 className="mt-5 mb-2 font-semibold">適合誰玩</h3>
              <p className="text-[15px] leading-7">{guide.audience}</p>
              <h3 className="mt-5 mb-2 font-semibold">新手上手建議</h3>
              <ol className="list-decimal space-y-1 pl-5 text-[15px] leading-7">
                {guide.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              {topics.length > 0 && (
                <p className="mt-5 text-sm text-muted-foreground">
                  收錄在：
                  {topics.map((t, i) => (
                    <span key={t.slug}>
                      {i > 0 && "、"}
                      <Link href={`/topics/${t.slug}`} className="text-foreground underline underline-offset-4">
                        {t.name}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </section>
          )}

          <section aria-labelledby="faq-title" className="rounded-2xl border bg-card p-5">
            <h2 id="faq-title" className="mb-3 text-lg font-semibold">
              常見問題
            </h2>
            <dl className="flex flex-col gap-4 text-[15px] leading-7">
              {faqs.map((f) => (
                <div key={f.q}>
                  <dt className="font-medium">{f.q}</dt>
                  <dd className="text-muted-foreground">{f.a}</dd>
                </div>
              ))}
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

        <div className="min-w-0 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:self-start">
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
