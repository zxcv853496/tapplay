import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { getAllGames } from "@/lib/data";
import { GameCover } from "@/components/game-card";
import { ACCOUNT_LABEL, gameGuide } from "@/lib/game-guides";
import { MIN_TOPIC_GAMES, TOPICS, topicGames } from "@/lib/topics";
import { absoluteUrl, breadcrumbLd, jsonLdHtml } from "@/lib/seo";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) return {};
  const count = topicGames(topic, await getAllGames()).length;
  const path = `/topics/${topic.slug}`;
  return {
    title: topic.seoTitle,
    description: topic.description,
    alternates: { canonical: path, languages: { "zh-TW": path } },
    openGraph: { title: topic.seoTitle, description: topic.description, url: path },
    // 款數太少的主題先不收錄，避免被當成薄內容
    ...(count < MIN_TOPIC_GAMES ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-8 text-muted-foreground">載入中…</div>}>
      <TopicContent params={params} />
    </Suspense>
  );
}

const yes = (v: boolean | undefined) => (v === undefined ? "—" : v ? "✓" : "—");

async function TopicContent({ params }: Pick<PageProps<"/topics/[slug]">, "params">) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();
  const games = topicGames(topic, await getAllGames());
  const path = `/topics/${topic.slug}`;
  const year = new Date(games.reduce((m, g) => ((g.updated_at ?? g.created_at) > m ? (g.updated_at ?? g.created_at) : m), "2026-01-01")).getFullYear();

  const listLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: topic.seoTitle,
    description: topic.description,
    url: absoluteUrl(path),
    inLanguage: "zh-TW",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: games.length,
      itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/games/${g.slug}`), name: g.title })),
    },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: topic.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const others = TOPICS.filter((t) => t.slug !== topic.slug);

  return (
    <article className="mx-auto max-w-5xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(listLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(faqLd)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml(
          breadcrumbLd([
            { name: "首頁", path: "/" },
            { name: "主題推薦", path: "/topics" },
            { name: topic.name, path },
          ]),
        )}
      />
      <nav aria-label="麵包屑" className="mb-4 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-foreground hover:underline underline-offset-4">
              首頁
            </Link>
          </li>
          <li className="inline-flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <Link href="/topics" className="hover:text-foreground hover:underline underline-offset-4">
              主題推薦
            </Link>
          </li>
          <li className="inline-flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span aria-current="page" className="text-foreground">
              {topic.name}
            </span>
          </li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-balance">
        {topic.name}（{year}）
      </h1>
      <p className="mt-3 text-[15px] leading-7">{topic.intro}</p>
      <p className="mt-2 text-sm text-muted-foreground">共 {games.length} 款，全部免下載、在瀏覽器就能玩。</p>

      {games.length > 0 && (
        <section aria-labelledby="compare-title" className="mt-8">
          <h2 id="compare-title" className="mb-3 text-xl font-bold tracking-tight">
            快速比較
          </h2>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">遊戲</th>
                  <th scope="col" className="px-3 py-2 font-semibold">類型</th>
                  <th scope="col" className="px-3 py-2 font-semibold">帳號</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">手機</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">掛機</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">多人</th>
                </tr>
              </thead>
              <tbody>
                {games.map((g) => {
                  const f = gameGuide(g.slug)?.facts ?? {};
                  return (
                    <tr key={g.id} className="border-t">
                      <th scope="row" className="px-3 py-2 text-left font-medium">
                        <Link href={`/games/${g.slug}`} className="underline-offset-4 hover:underline">
                          {g.title}
                        </Link>
                      </th>
                      <td className="px-3 py-2 text-muted-foreground">{g.categories.map((c) => c.name).slice(0, 2).join("、")}</td>
                      <td className="px-3 py-2 text-muted-foreground">{f.account ? ACCOUNT_LABEL[f.account] : "—"}</td>
                      <td className="px-3 py-2 text-center">{yes(f.mobile)}</td>
                      <td className="px-3 py-2 text-center">{yes(f.idle)}</td>
                      <td className="px-3 py-2 text-center">{yes(f.multiplayer)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">「—」表示遊戲說明沒有標示，實際以遊戲網站為準。</p>
        </section>
      )}

      <section aria-labelledby="list-title" className="mt-10">
        <h2 id="list-title" className="mb-4 text-xl font-bold tracking-tight">
          {topic.name}清單
        </h2>
        <ol className="flex flex-col gap-4">
          {games.map((g, i) => {
            const guide = gameGuide(g.slug);
            return (
              <li key={g.id} className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-[240px_1fr]">
                <Link href={`/games/${g.slug}`} className="block aspect-video overflow-hidden rounded-xl" tabIndex={-1} aria-hidden="true">
                  <GameCover game={g} />
                </Link>
                <div className="flex min-w-0 flex-col gap-2">
                  <h3 className="text-lg font-semibold">
                    {i + 1}.{" "}
                    <Link href={`/games/${g.slug}`} className="underline-offset-4 hover:underline">
                      {g.title}
                    </Link>
                  </h3>
                  <p className="text-[15px] leading-7">{guide?.intro ?? g.summary}</p>
                  {guide && <p className="text-sm text-muted-foreground">適合：{guide.audience}</p>}
                  <Link href={`/games/${g.slug}`} className="mt-auto inline-flex items-center gap-0.5 text-sm font-medium text-brand underline-offset-4 hover:underline">
                    看完整介紹與開始玩
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="topic-faq" className="mt-10 rounded-2xl border bg-card p-5">
        <h2 id="topic-faq" className="mb-3 text-lg font-semibold">
          常見問題
        </h2>
        <dl className="flex flex-col gap-4 text-[15px] leading-7">
          {topic.faqs.map((f) => (
            <div key={f.q}>
              <dt className="font-medium">{f.q}</dt>
              <dd className="text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <nav aria-labelledby="other-topics" className="mt-12 border-t pt-6">
        <h2 id="other-topics" className="mb-3 text-lg font-semibold">
          其他主題推薦
        </h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((t) => (
            <li key={t.slug}>
              <Link href={`/topics/${t.slug}`} className="inline-flex h-9 items-center rounded-full border px-3 text-sm hover:bg-accent">
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
