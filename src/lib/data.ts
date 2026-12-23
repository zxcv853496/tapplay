import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getPublicSupabase } from "@/lib/supabase/server";
import { applyAutoBadges } from "@/lib/auto-badges";
import { gameAliases } from "@/lib/seo";
import { EMPTY_STATS, type Category, type Game, type GameDetail, type GameStats } from "@/lib/types";

const GAME_COLUMNS =
  "id, slug, title, summary, description, url, author, cover_url, preview_video_url, badge, is_featured, link_status, link_checked_at, status, created_at, updated_at, game_categories(categories(id, slug, name))";

type RawGame = Omit<Game, "categories" | "stats" | "is_new"> & {
  game_categories: { categories: Game["categories"][number] | null }[];
};

function toGame(raw: RawGame, stats: Record<string, GameStats>): Game {
  const { game_categories, ...rest } = raw;
  return {
    ...rest,
    is_new: false, // 要跟全站一起算，由 applyAutoBadges 填
    categories: game_categories
      .map((gc) => gc.categories)
      .filter((c): c is Game["categories"][number] => !!c)
      .sort((a, b) => a.id - b.id), // 分類 id 依 sort_order 排，第一個當主分類
    stats: stats[raw.id] ?? EMPTY_STATS,
  };
}

async function getStats(): Promise<Record<string, GameStats>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("stats");
  const { data, error } = await getPublicSupabase().rpc("game_stats");
  if (error) throw error;
  const map: Record<string, GameStats> = {};
  for (const row of (data ?? []) as (GameStats & { game_id: string })[]) {
    const { game_id, ...s } = row;
    map[game_id] = {
      likes: Number(s.likes),
      plays: Number(s.plays),
      comments: Number(s.comments),
      likes_week: Number(s.likes_week),
      plays_week: Number(s.plays_week),
      score: Number(s.score),
      score_week: Number(s.score_week),
    };
  }
  return map;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  const { data, error } = await getPublicSupabase().from("categories").select("*").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function getAllGames(): Promise<Game[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("games");
  const [{ data, error }, stats] = await Promise.all([
    getPublicSupabase().from("games").select(GAME_COLUMNS).eq("is_published", true).order("created_at", { ascending: false }),
    getStats(),
  ]);
  if (error) throw error;
  return applyAutoBadges(((data ?? []) as unknown as RawGame[]).map((g) => toGame(g, stats)));
}

export async function getGame(slug: string): Promise<GameDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("games", `game:${slug}`);
  const [{ data, error }, stats, all] = await Promise.all([
    getPublicSupabase()
      .from("games")
      .select(`${GAME_COLUMNS}, game_media(id, kind, url, sort_order)`)
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle(),
    getStats(),
    getAllGames(),
  ]);
  if (error) throw error;
  if (!data) return null;
  const raw = data as unknown as RawGame & { game_media: GameDetail["media"] };
  const { game_media, ...gameRaw } = raw;
  const game = toGame(gameRaw, stats);
  // 標籤要跟全站一起算（熱門是相對排名）
  const listed = all.find((g) => g.id === game.id);
  game.badge = listed?.badge ?? null;
  game.is_new = listed?.is_new ?? false;
  return {
    ...game,
    media: [...game_media].sort((a, b) => a.sort_order - b.sort_order),
  };
}

export type RankPeriod = "week" | "all";

export function rankGames(games: Game[], period: RankPeriod): Game[] {
  const key = period === "week" ? "score_week" : "score";
  return [...games].sort(
    (a, b) => b.stats[key] - a.stats[key] || b.stats.likes - a.stats.likes || a.title.localeCompare(b.title, "zh-Hant"),
  );
}

export function searchGames(games: Game[], q: string): Game[] {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  return games.filter((g) =>
    [g.title, g.summary, g.description, g.author ?? "", ...g.categories.map((c) => c.name), ...gameAliases(g)]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
}

export function relatedGames(all: Game[], game: Game, limit = 6): Game[] {
  const catIds = new Set(game.categories.map((c) => c.id));
  return rankGames(
    all.filter((g) => g.id !== game.id && g.categories.some((c) => catIds.has(c.id))),
    "all",
  ).slice(0, limit);
}
