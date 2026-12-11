import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionSupabase } from "@/lib/supabase/server";
import { AdminReports, type ReportRow } from "@/components/admin-reports";
import { AdminGameStatus, type GameStatus } from "@/components/admin-game-status";
import { formatCount } from "@/lib/format";

export const metadata: Metadata = { title: "管理", robots: { index: false, follow: false } };

interface Overview {
  visitors_today: number;
  visitors_7d: number;
  members: number;
  guests: number;
  comments_today: number;
  pending_reports: number;
  broken_links: number;
  suspect_games: number;
  daily: { day: string; visitors: number }[];
}

interface GameRow {
  id: string;
  slug: string;
  title: string;
  link_status: string;
  link_checked_at: string | null;
  status: GameStatus;
  status_reason: string | null;
  check_detail: { reasons?: string[] } | null;
}

type Stat = { game_id: string; likes: number; plays: number; comments: number; plays_week: number; score: number; score_week: number };

const rank = (g: GameRow) => (g.status === "suspect" ? 0 : g.link_status === "broken" && g.status === "active" ? 1 : g.status === "closed" ? 3 : 2);

async function AdminContent() {
  const supabase = await getSessionSupabase();
  const { data: overview, error } = await supabase.rpc("admin_overview");
  if (error || !overview) notFound(); // 非管理者一律 404

  const [{ data: reports }, { data: games }, { data: stats }] = await Promise.all([
    supabase.rpc("admin_reports"),
    supabase.from("games").select("id, slug, title, link_status, link_checked_at, status, status_reason, check_detail").order("title"),
    supabase.rpc("game_stats"),
  ]);
  const o = overview as Overview;
  const statMap = new Map(((stats ?? []) as Stat[]).map((s) => [s.game_id, s]));
  const rows = ((games ?? []) as GameRow[])
    .map((g) => ({ ...g, s: statMap.get(g.id) }))
    // 需要處理的（疑似關閉、連不上）排最前面，已關閉的排最後
    .sort(
      (a, b) =>
        rank(a) - rank(b) || Number(b.s?.score_week ?? 0) - Number(a.s?.score_week ?? 0),
    );
  const maxDaily = Math.max(1, ...o.daily.map((d) => Number(d.visitors)));

  const cards = [
    { label: "今日訪客", value: o.visitors_today },
    { label: "近 7 天訪客", value: o.visitors_7d },
    { label: "會員", value: o.members },
    { label: "遊客", value: o.guests },
    { label: "今日留言", value: o.comments_today },
    { label: "待處理檢舉", value: o.pending_reports, warn: o.pending_reports > 0 },
    { label: "網址失效", value: o.broken_links, warn: o.broken_links > 0 },
    { label: "疑似關閉", value: o.suspect_games ?? 0, warn: (o.suspect_games ?? 0) > 0 },
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">管理後台</h1>
        <p className="text-sm text-muted-foreground">流量細節請到 Google Analytics 查看。遊戲上架請把資料交給 Claude。</p>
      </div>

      <section aria-labelledby="overview-title">
        <h2 id="overview-title" className="sr-only">
          數據總覽
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {cards.map((c) => (
            <div key={c.label} className={`rounded-xl border bg-card p-4 ${c.warn ? "border-destructive/50" : ""}`}>
              <div className="text-xs text-muted-foreground">{c.label}</div>
              <div className={`mt-1 text-2xl font-semibold tabular-nums ${c.warn ? "text-destructive" : ""}`}>{formatCount(Number(c.value))}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="daily-title" className="rounded-2xl border bg-card p-5">
        <h2 id="daily-title" className="mb-4 font-semibold">
          近 14 天每日不重複訪客
        </h2>
        {o.daily.length === 0 ? (
          <p className="text-sm text-muted-foreground">還沒有資料。</p>
        ) : (
          <ul className="flex h-40 items-end gap-1.5" aria-label="每日訪客長條圖">
            {o.daily.map((d) => (
              <li key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.day}：${d.visitors} 人`}>
                <span className="text-[11px] tabular-nums text-muted-foreground">{d.visitors}</span>
                <span className="w-full rounded-t bg-brand" style={{ height: `${(Number(d.visitors) / maxDaily) * 110}px` }} />
                <span className="text-[11px] text-muted-foreground">{d.day.slice(5)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="reports-title">
        <h2 id="reports-title" className="mb-3 text-xl font-semibold">
          檢舉清單
        </h2>
        <AdminReports initial={(reports ?? []) as ReportRow[]} />
      </section>

      <section aria-labelledby="games-title">
        <h2 id="games-title" className="mb-3 text-xl font-semibold">
          遊戲熱門度與營運狀態
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          每天凌晨 3 點自動檢查。🟢 營運中、🟡 疑似關閉（請確認）、🔴 已關閉或連不上。很確定關閉的會自動下架，疑似的請按按鈕確認。
        </p>
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">遊戲</th>
                <th className="p-3 text-right font-medium">本週遊玩</th>
                <th className="p-3 text-right font-medium">總遊玩</th>
                <th className="p-3 text-right font-medium">喜歡</th>
                <th className="p-3 text-right font-medium">留言</th>
                <th className="p-3 text-right font-medium">本週分數</th>
                <th className="p-3 font-medium">營運狀態</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((g) => (
                <tr key={g.id} className={g.status === "closed" ? "opacity-60" : undefined}>
                  <td className="p-3">
                    <Link href={`/games/${g.slug}`} className="font-medium hover:underline">
                      {g.title}
                    </Link>
                  </td>
                  <td className="p-3 text-right tabular-nums">{Number(g.s?.plays_week ?? 0)}</td>
                  <td className="p-3 text-right tabular-nums">{Number(g.s?.plays ?? 0)}</td>
                  <td className="p-3 text-right tabular-nums">{Number(g.s?.likes ?? 0)}</td>
                  <td className="p-3 text-right tabular-nums">{Number(g.s?.comments ?? 0)}</td>
                  <td className="p-3 text-right font-semibold tabular-nums">{Number(g.s?.score_week ?? 0)}</td>
                  <td className="p-3 align-top">
                    <AdminGameStatus
                      gameId={g.id}
                      status={g.status}
                      linkStatus={g.link_status}
                      checkedAt={g.link_checked_at}
                      reason={g.status_reason ?? g.check_detail?.reasons?.join("；") ?? null}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-muted-foreground">載入中…</div>}>
      <AdminContent />
    </Suspense>
  );
}
