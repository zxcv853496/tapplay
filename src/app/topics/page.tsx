import type { Metadata } from "next";
import Link from "next/link";
import { getAllGames } from "@/lib/data";
import { MIN_TOPIC_GAMES, TOPICS, topicGames } from "@/lib/topics";

export const metadata: Metadata = {
  title: "網頁遊戲主題推薦：天堂、仙境傳說、寶可夢、手機、免註冊",
  description: "依主題整理的免下載網頁遊戲推薦：天堂網頁版、仙境傳說網頁版、寶可夢網頁遊戲、手機可玩、不用註冊、放置掛機 MMORPG。",
  alternates: { canonical: "/topics" },
};

export default async function TopicsIndex() {
  const games = await getAllGames();
  const list = TOPICS.map((t) => ({ topic: t, count: topicGames(t, games).length })).filter((x) => x.count >= MIN_TOPIC_GAMES);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">網頁遊戲主題推薦</h1>
      <p className="mt-2 text-muted-foreground">依玩家常搜尋的主題整理，每個主題都附比較表，全部免下載、在瀏覽器就能玩。</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {list.map(({ topic, count }) => (
          <li key={topic.slug}>
            <Link href={`/topics/${topic.slug}`} className="block h-full rounded-2xl border bg-card p-5 hover:border-foreground/20 hover:shadow-md">
              <h2 className="text-lg font-semibold">{topic.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{topic.description}</p>
              <p className="mt-2 text-xs text-muted-foreground">{count} 款</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
