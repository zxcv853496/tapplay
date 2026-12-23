import { NextResponse, type NextRequest } from "next/server";
import { getAllGames } from "@/lib/data";
import { SITE_URL } from "@/lib/format";
import { submitIndexNow } from "@/lib/indexnow";
import { TOPICS } from "@/lib/topics";

/**
 * 每天由 Vercel Cron 呼叫：把最近 2 天新增或更新的遊戲頁（以及首頁、主題頁）通知 Bing。
 * 加上 ?all=1 會送出全部網址（第一次啟用時用）。
 */
export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const all = request.nextUrl.searchParams.get("all") === "1";
  const since = Date.now() - 2 * 24 * 60 * 60 * 1000;
  const games = await getAllGames();
  const changed = games.filter((g) => all || new Date(g.updated_at ?? g.created_at).getTime() >= since);
  if (changed.length === 0) return NextResponse.json({ submitted: 0 });
  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/topics`,
    ...TOPICS.map((t) => `${SITE_URL}/topics/${t.slug}`),
    ...changed.map((g) => `${SITE_URL}/games/${g.slug}`),
  ];
  try {
    const r = await submitIndexNow(urls);
    return NextResponse.json({ submitted: r.count, status: r.status, ok: r.ok });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
