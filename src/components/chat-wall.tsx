"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { UserAvatar } from "@/components/user-avatar";
import { timeAgo } from "@/lib/format";
import { toneFor } from "@/lib/tones";
import { cn } from "@/lib/utils";

interface WallItem {
  id: string;
  body: string;
  created_at: string;
  games: { slug: string; title: string } | null;
  profiles: { nickname: string; avatar_seed: string } | null;
}

/** 首頁「玩家在聊」：最新幾則留言排成留言牆 */
export function ChatWall() {
  // null = 還在載入（先不顯示，避免閃一下空狀態）
  const [items, setItems] = useState<WallItem[] | null>(null);

  useEffect(() => {
    getBrowserSupabase()
      .from("comments")
      .select("id, body, created_at, games(slug, title), profiles!comments_user_id_fkey(nickname, avatar_seed)")
      .eq("is_hidden", false)
      .order("created_at", { ascending: false })
      .limit(4)
      .then(({ data }) => setItems((data as unknown as WallItem[]) ?? []));
  }, []);

  if (items === null) return null;

  return (
    <section aria-labelledby="chat-title" className="flex flex-col gap-3">
      <h2 id="chat-title" className="flex items-center gap-2 text-xl font-bold tracking-tight">
        <span className="grid size-7 place-items-center rounded-lg bg-linear-to-br from-violet-500 to-sky-500 text-white" aria-hidden="true">
          <MessageCircle className="size-4" />
        </span>
        玩家在聊
      </h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed bg-card p-5 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-muted-foreground">
            還沒有人留言。玩過哪款覺得不錯？去遊戲頁搶頭香，你的留言會出現在這裡。
          </p>
          <Link
            href="/ranking"
            className="inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium hover:bg-accent"
          >
            看看熱門遊戲
          </Link>
        </div>
      ) : (
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 rounded-2xl border bg-card p-4">
            <div className="flex items-center gap-2 text-sm">
              {item.profiles && <UserAvatar nickname={item.profiles.nickname} seed={item.profiles.avatar_seed} size={28} />}
              <span className="truncate font-medium">{item.profiles?.nickname ?? "玩家"}</span>
              <span className="ml-auto shrink-0 text-xs text-muted-foreground">{timeAgo(item.created_at)}</span>
            </div>
            <p className="line-clamp-3 flex-1 text-sm">{item.body}</p>
            {item.games && (
              <Link
                href={`/games/${item.games.slug}#comments`}
                className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <span className={cn("size-2 rounded-full", toneFor(item.games.slug).solid)} aria-hidden="true" />
                在 {item.games.title} 留言
              </Link>
            )}
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}
