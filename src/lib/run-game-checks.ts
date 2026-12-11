import type { SupabaseClient } from "@supabase/supabase-js";
import { checkGameUrl, nextGameState, type GameCheckRow, type GameStatus } from "./link-check.ts";

export interface CheckSummary {
  slug: string;
  title: string;
  before: GameStatus;
  after: GameStatus;
  reachable: boolean;
  confidence: string;
  reasons: string[];
}

/** 檢查所有未下架的遊戲（已關閉的不再檢查），寫回資料庫，回傳每款的結果 */
export async function runGameChecks(supabase: SupabaseClient, opts: { dryRun?: boolean } = {}): Promise<CheckSummary[]> {
  const { data, error } = await supabase
    .from("games")
    .select("id, slug, title, url, status, fingerprint, fail_streak, dismissed_signal")
    .neq("status", "closed");
  if (error) throw error;
  const rows = (data ?? []) as (GameCheckRow & { slug: string; title: string })[];
  const now = new Date().toISOString();

  // 一次 6 款，避免同時開太多連線
  const out: CheckSummary[] = [];
  for (let i = 0; i < rows.length; i += 6) {
    const batch = await Promise.all(
      rows.slice(i, i + 6).map(async (row) => {
        const r = await checkGameUrl(row.url, row.fingerprint);
        const next = nextGameState(row, r, now);
        if (!opts.dryRun) {
          const { error: upErr } = await supabase.from("games").update(next).eq("id", row.id);
          if (upErr) throw upErr;
        }
        return {
          slug: row.slug,
          title: row.title,
          before: row.status,
          after: next.status,
          reachable: r.reachable,
          confidence: next.check_detail.confidence,
          reasons: next.check_detail.reasons,
        };
      }),
    );
    out.push(...batch);
  }
  return out;
}
