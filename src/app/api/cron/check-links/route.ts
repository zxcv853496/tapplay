import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export const maxDuration = 60;

async function isReachable(url: string): Promise<boolean> {
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(10_000),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; TapPlayLinkCheck/1.0)" },
      });
      if (res.status < 400) return true;
      // 有些站擋 HEAD 或爬蟲，回 403/405 也代表伺服器還活著
      if (res.status === 403 || res.status === 405) return true;
    } catch {
      // 換 GET 再試一次
    }
  }
  return false;
}

/** 每天由 Vercel Cron 呼叫：檢查遊戲網址，只標記狀態，不自動下架 */
export async function GET(request: NextRequest) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "SUPABASE_SECRET_KEY 未設定" }, { status: 500 });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secret, { auth: { persistSession: false } });
  const { data: games, error } = await supabase.from("games").select("id, url");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const now = new Date().toISOString();
  const results = await Promise.all(
    (games ?? []).map(async (g) => ({ id: g.id as string, ok: await isReachable(g.url as string) })),
  );
  await Promise.all(
    results.map((r) =>
      supabase.from("games").update({ link_status: r.ok ? "ok" : "broken", link_checked_at: now }).eq("id", r.id),
    ),
  );
  return NextResponse.json({ checked: results.length, broken: results.filter((r) => !r.ok).length });
}
