"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { UserAvatar } from "@/components/user-avatar";

interface TickerItem {
  id: string;
  body: string;
  games: { slug: string; title: string } | null;
  profiles: { nickname: string; avatar_seed: string } | null;
}

/** 首頁「玩家在聊」：最新留言輪流顯示 */
export function ChatTicker() {
  const [items, setItems] = useState<TickerItem[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    getBrowserSupabase()
      .from("comments")
      .select("id, body, games(slug, title), profiles!comments_user_id_fkey(nickname, avatar_seed)")
      .eq("is_hidden", false)
      .order("created_at", { ascending: false })
      .limit(10)
      .then(({ data }) => setItems((data as unknown as TickerItem[]) ?? []));
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 4000);
    return () => clearInterval(t);
  }, [items.length]);

  if (items.length === 0) return null;
  const item = items[index];

  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-2.5 text-sm">
      <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-brand">
        <MessageCircle className="size-4" aria-hidden="true" />
        玩家在聊
      </span>
      <div className="flex min-w-0 items-center gap-2" aria-live="polite">
        {item.profiles && <UserAvatar nickname={item.profiles.nickname} seed={item.profiles.avatar_seed} size={22} />}
        <span className="shrink-0 font-medium">{item.profiles?.nickname}</span>
        {item.games && (
          <Link href={`/games/${item.games.slug}`} className="shrink-0 text-brand hover:underline">
            {item.games.title}
          </Link>
        )}
        <span className="truncate text-muted-foreground">{item.body}</span>
      </div>
    </div>
  );
}
