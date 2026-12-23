export type Badge = "hot" | "update" | "new";

export interface Category {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  sort_order: number;
}

export interface GameMedia {
  id: string;
  kind: "image" | "video";
  url: string;
  sort_order: number;
}

export interface GameStats {
  likes: number;
  plays: number;
  comments: number;
  likes_week: number;
  plays_week: number;
  score: number;
  score_week: number;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  url: string;
  author: string | null;
  cover_url: string | null;
  preview_video_url: string | null;
  badge: Badge | null;
  /** 是否算「新上架」（規則見 auto-badges.ts）；熱門遊戲標籤會顯示熱門，但這裡仍是 true */
  is_new: boolean;
  is_featured: boolean;
  link_status: "ok" | "broken" | "unknown";
  link_checked_at: string | null;
  /** active=營運中 suspect=疑似關閉（待確認）closed=已關閉（已下架，前台不會出現） */
  status: "active" | "suspect" | "closed";
  created_at: string;
  updated_at: string;
  categories: Pick<Category, "id" | "slug" | "name">[];
  stats: GameStats;
}

export interface GameDetail extends Game {
  media: GameMedia[];
}

export interface Profile {
  id: string;
  nickname: string;
  avatar_seed: string;
}

export interface CommentRow {
  id: string;
  game_id: string;
  user_id: string;
  parent_id: string | null;
  body: string;
  is_hidden: boolean;
  created_at: string;
  profiles: Pick<Profile, "nickname" | "avatar_seed"> | null;
  comment_likes: { count: number }[];
}

export const BADGE_LABEL: Record<Badge, string> = {
  hot: "熱門推薦",
  update: "重大更新",
  new: "新上架",
};

export const EMPTY_STATS: GameStats = {
  likes: 0,
  plays: 0,
  comments: 0,
  likes_week: 0,
  plays_week: 0,
  score: 0,
  score_week: 0,
};
