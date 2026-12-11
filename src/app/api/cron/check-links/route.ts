import { createClient } from "@supabase/supabase-js";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { runGameChecks } from "@/lib/run-game-checks";

export const maxDuration = 60;

/**
 * 每天由 Vercel Cron 呼叫：檢查遊戲是否還在營運。
 * 高信心判定已關閉 → 自動下架；疑似關閉 → 留在 /admin 給人確認。判斷規則見 src/lib/link-check.ts。
 */
export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "SUPABASE_SECRET_KEY 未設定" }, { status: 500 });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secret, { auth: { persistSession: false } });
  try {
    const results = await runGameChecks(supabase);
    const changed = results.filter((r) => r.before !== r.after);
    if (changed.length > 0) revalidateTag("games", "max");
    return NextResponse.json({
      checked: results.length,
      broken: results.filter((r) => !r.reachable).length,
      suspect: results.filter((r) => r.after === "suspect").map((r) => r.slug),
      closed: results.filter((r) => r.after === "closed").map((r) => r.slug),
      changed: changed.map((r) => `${r.slug}: ${r.before} → ${r.after}`),
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
