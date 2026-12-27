import type { Badge, Game } from "@/lib/types";

/**
 * 標籤與精選全部由數據自動判斷（不再手動設定）。
 *
 * - 熱門推薦：本週分數（點擊＋喜歡×3）前 HOT_TOP 名，且分數至少 HOT_MIN_WEEK_SCORE。
 *   流量還很少時沒有遊戲達標，就不顯示，避免「熱門」名不副實。
 * - 新上架：上架 NEW_DAYS 天內。開站當天那一批不算（不然全站都是新上架），
 *   之後陸續加進來的才會掛。首頁「新上架遊戲」區塊用同一個規則（pickNew）。
 * - 重大更新：無法從數據判斷，仍沿用資料庫 badge = "update" 手動設定。
 * - 首頁精選大圖：FEATURE_PINNED 固定排最前面，接著放「本週熱門」（本週有人玩的，依名次）；
 *   不夠 FEATURE_COUNT 款時依總分、資料庫 is_featured、最新上架的順序補。
 */
export const HOT_TOP = 3;
export const HOT_MIN_WEEK_SCORE = 10;
export const NEW_DAYS = 14;
/** 開站批次：最早一款遊戲之後這段時間內上架的都算開站批次 */
const LAUNCH_BATCH_MS = 24 * 60 * 60 * 1000;
export const FEATURE_COUNT = 5;
export const FEATURE_MIN_SCORE = 10;
/** 固定排在精選大圖最前面的遊戲（slug），不看數據 */
export const FEATURE_PINNED = ["pickle-rush"];

const DAY_MS = 24 * 60 * 60 * 1000;

function byWeekScore(a: Game, b: Game) {
  return b.stats.score_week - a.stats.score_week || b.stats.score - a.stats.score || b.stats.likes - a.stats.likes;
}

/** 依數據算出每款遊戲的標籤，回傳新的陣列（不改原物件） */
export function applyAutoBadges(games: Game[], now = Date.now()): Game[] {
  if (games.length === 0) return games;

  const hotIds = new Set(
    [...games]
      .filter((g) => g.stats.score_week >= HOT_MIN_WEEK_SCORE)
      .sort(byWeekScore)
      .slice(0, HOT_TOP)
      .map((g) => g.id),
  );

  const launchCutoff = Math.min(...games.map((g) => Date.parse(g.created_at))) + LAUNCH_BATCH_MS;

  return games.map((g) => {
    const created = Date.parse(g.created_at);
    const isNew = created > launchCutoff && now - created < NEW_DAYS * DAY_MS;
    let badge: Badge | null = null;
    if (hotIds.has(g.id)) badge = "hot";
    else if (g.badge === "update") badge = "update";
    else if (isNew) badge = "new";
    return { ...g, badge, is_new: isNew };
  });
}

/** 首頁「新上架遊戲」：最新的在前，同一批上架的有封面優先 */
export function pickNew(games: Game[]): Game[] {
  return games
    .filter((g) => g.is_new)
    .sort(
      (a, b) =>
        Date.parse(b.created_at) - Date.parse(a.created_at) ||
        Number(!!b.cover_url) - Number(!!a.cover_url) ||
        a.slug.localeCompare(b.slug),
    );
}

/** 首頁精選大圖要放的遊戲；hot 是依名次排好的本週熱門 */
export function pickFeatured(games: Game[], hot: Game[] = []): Game[] {
  const pool = games.filter((g) => g.cover_url);
  const picked: Game[] = [];
  const add = (list: Game[]) => {
    for (const g of list) {
      if (picked.length >= FEATURE_COUNT) return;
      if (!picked.some((p) => p.id === g.id)) picked.push(g);
    }
  };

  add(FEATURE_PINNED.flatMap((slug) => pool.filter((g) => g.slug === slug)));
  add(hot.filter((g) => g.cover_url && g.stats.score_week > 0));
  add(
    pool
      .filter((g) => g.stats.score >= FEATURE_MIN_SCORE)
      .sort((a, b) => b.stats.score - a.stats.score || b.stats.likes - a.stats.likes),
  );
  add(pool.filter((g) => g.is_featured));
  add([...pool].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)));
  // 有封面的不夠時，才放沒封面的
  if (picked.length === 0) add(games);
  return picked;
}
