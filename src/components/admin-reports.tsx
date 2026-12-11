"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/format";

export interface ReportRow {
  comment_id: string;
  game_slug: string;
  game_title: string;
  body: string;
  nickname: string;
  is_hidden: boolean;
  report_count: number;
  reasons: string[];
  created_at: string;
}

export function AdminReports({ initial }: { initial: ReportRow[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  const setHidden = async (row: ReportRow, hidden: boolean) => {
    setBusy(row.comment_id);
    const { error } = await getBrowserSupabase().rpc("admin_set_comment_hidden", { p_comment_id: row.comment_id, p_hidden: hidden });
    setBusy(null);
    if (error) return toast.error("操作失敗");
    toast.success(hidden ? "留言已隱藏" : "留言已恢復，檢舉紀錄已清除");
    setRows((list) =>
      hidden ? list.map((r) => (r.comment_id === row.comment_id ? { ...r, is_hidden: true } : r)) : list.filter((r) => r.comment_id !== row.comment_id),
    );
  };

  if (rows.length === 0) return <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">目前沒有被檢舉的留言。</p>;

  return (
    <ul className="flex flex-col divide-y rounded-2xl border bg-card">
      {rows.map((r) => (
        <li key={r.comment_id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className={r.is_hidden ? "text-destructive" : ""}>{r.is_hidden ? "已隱藏" : "顯示中"}</span>
              <span>·</span>
              <span>被檢舉 {r.report_count} 次</span>
              <span>·</span>
              <Link href={`/games/${r.game_slug}`} className="hover:underline">
                {r.game_title}
              </Link>
              <span>·</span>
              <span>{timeAgo(r.created_at)}</span>
            </div>
            <p className="mt-1 text-sm">
              <span className="font-semibold">{r.nickname}：</span>
              {r.body}
            </p>
            {r.reasons.length > 0 && <p className="mt-1 text-xs text-muted-foreground">原因：{Array.from(new Set(r.reasons)).join("、")}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            {!r.is_hidden && (
              <Button size="sm" variant="destructive" disabled={busy === r.comment_id} onClick={() => setHidden(r, true)}>
                隱藏
              </Button>
            )}
            <Button size="sm" variant="outline" disabled={busy === r.comment_id} onClick={() => setHidden(r, false)}>
              恢復
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
