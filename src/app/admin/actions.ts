"use server";

import { updateTag } from "next/cache";
import { getSessionSupabase } from "@/lib/supabase/server";

/** 管理者審核遊戲狀態：closed＝確認關閉並下架；active＝誤判／重新上架 */
export async function setGameStatus(gameId: string, status: "active" | "closed") {
  const supabase = await getSessionSupabase();
  const { error } = await supabase.rpc("admin_set_game_status", { p_game_id: gameId, p_status: status });
  if (error) return { ok: false as const, error: error.message };
  updateTag("games");
  return { ok: true as const };
}
