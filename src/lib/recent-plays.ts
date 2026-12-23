"use client";

import { getBrowserSupabase } from "@/lib/supabase/client";
import { getVisitorId } from "@/lib/visitor";

/** 「最近玩過」只存在訪客自己的瀏覽器，不用登入 */
export const RECENT_KEY = "tapplay:recent-plays";
const MAX_STORED = 12;
const CHANGE_EVENT = "tapplay:recent-plays-change";

export interface RecentPlay {
  id: string;
  /** 最後一次按「開始遊玩」的時間（ISO） */
  at: string;
}

/** 讀原始字串；useSyncExternalStore 靠字串比對判斷有沒有變 */
export function readRecentRaw(): string {
  try {
    return localStorage.getItem(RECENT_KEY) ?? "";
  } catch {
    return "";
  }
}

export function parseRecent(raw: string): RecentPlay[] {
  if (!raw) return [];
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter(
      (p): p is RecentPlay => typeof p?.id === "string" && typeof p?.at === "string" && !Number.isNaN(Date.parse(p.at)),
    );
  } catch {
    return [];
  }
}

export function subscribeRecent(onChange: () => void): () => void {
  window.addEventListener("storage", onChange); // 其他分頁改的
  window.addEventListener(CHANGE_EVENT, onChange); // 這個分頁改的（storage 事件不會通知自己）
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function write(list: RecentPlay[]) {
  try {
    if (list.length) localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    else localStorage.removeItem(RECENT_KEY);
  } catch {
    // 無痕模式或空間不足：不影響開遊戲
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearRecent() {
  write([]);
}

/** 按下「開始遊玩」時呼叫：送出遊玩次數，並記到「最近玩過」最前面 */
export function recordPlay(gameId: string) {
  getBrowserSupabase().rpc("record_play", { p_game_id: gameId, p_visitor_id: getVisitorId() }).then(() => {});
  const rest = parseRecent(readRecentRaw()).filter((p) => p.id !== gameId);
  write([{ id: gameId, at: new Date().toISOString() }, ...rest].slice(0, MAX_STORED));
}
