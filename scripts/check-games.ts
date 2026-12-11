/**
 * 在本機手動跑一次遊戲營運檢查（跟每天的 Vercel Cron 同一套規則）。
 *
 *   node --env-file=.env.local --experimental-strip-types scripts/check-games.ts          # 只看結果，不寫資料庫
 *   node --env-file=.env.local --experimental-strip-types scripts/check-games.ts --write  # 寫回資料庫
 *
 * 需要 .env.local 裡的 NEXT_PUBLIC_SUPABASE_URL；寫回需要 SUPABASE_SECRET_KEY。
 * 沒有 SUPABASE_SECRET_KEY 時會用公開金鑰試跑（只看得到上架中的遊戲，不會寫回）。
 * 寫回後網站快取最多幾分鐘會更新。
 */
import { createClient } from "@supabase/supabase-js";
import { runGameChecks } from "../src/lib/run-game-checks.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const key = secret ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("缺少 NEXT_PUBLIC_SUPABASE_URL 或金鑰");
  process.exit(1);
}
const write = process.argv.includes("--write");
if (write && !secret) {
  console.error("寫回資料庫需要 SUPABASE_SECRET_KEY");
  process.exit(1);
}
const results = await runGameChecks(createClient(url, key, { auth: { persistSession: false } }), { dryRun: !write });

const light = (s: string) => (s === "active" ? "🟢" : s === "suspect" ? "🟡" : "🔴");
for (const r of results.sort((a, b) => a.after.localeCompare(b.after))) {
  console.log(`${light(r.after)} ${r.title} (${r.slug})${r.before !== r.after ? `  [${r.before} → ${r.after}]` : ""}`);
  for (const reason of r.reasons) console.log(`    - ${reason}`);
}
console.log(write ? "\n已寫回資料庫。" : "\n（試跑，沒有寫回資料庫；加 --write 才會寫）");
