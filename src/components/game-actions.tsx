"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Heart, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getVisitorId } from "@/lib/visitor";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCount, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

/** 紅綠燈：綠＝最近一次檢查遊戲正常，紅＝目前連不上 */
export function StatusLight({ health, checkedAt }: { health: "up" | "down" | "unknown"; checkedAt: string | null }) {
  if (health === "unknown") return null;
  const up = health === "up";
  return (
    <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <span className="relative flex size-2.5" aria-hidden="true">
        {up && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />}
        <span className={cn("relative inline-flex size-2.5 rounded-full", up ? "bg-emerald-500" : "bg-red-500")} />
      </span>
      <span className={up ? "" : "text-destructive"}>{up ? "營運中" : "遊戲網址目前連不上"}</span>
      {checkedAt && <span className="text-xs" suppressHydrationWarning>· {timeAgo(checkedAt)}檢查</span>}
    </p>
  );
}

export function PlayButton({ gameId, url }: { gameId: string; url: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Button
        asChild
        size="lg"
        className="h-12 w-full bg-brand text-base text-brand-foreground hover:bg-brand/90 sm:w-auto sm:px-8"
      >
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          onClick={() => {
            getBrowserSupabase().rpc("record_play", { p_game_id: gameId, p_visitor_id: getVisitorId() }).then(() => {});
          }}
        >
          開始遊玩
          <ExternalLink aria-hidden="true" />
          <span className="sr-only">（另開新分頁到遊戲官網）</span>
        </a>
      </Button>
    </div>
  );
}

export function LikeButton({ gameId, initialCount }: { gameId: string; initialCount: number }) {
  const { user, ensureSession } = useAuth();
  const supabase = getBrowserSupabase();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  // 每次按下都 +1；查詢結果回來時若已經按過，代表資料可能是舊的，就不覆蓋
  const opRef = useRef(0);
  // 按下後到寫入完成之前，不去讀資料庫的狀態（第一次按會順便建立遊客身分，讀到的會是寫入前的舊資料）
  const busyRef = useRef(false);
  const userId = user?.id;

  // 頁面上的數字來自快取，載入後再跟資料庫對一次
  useEffect(() => {
    const op = opRef.current;
    supabase
      .from("game_likes")
      .select("game_id", { count: "exact", head: true })
      .eq("game_id", gameId)
      .then(({ count: live }) => {
        if (live != null && op === opRef.current) setCount(live);
      });
  }, [gameId, supabase]);

  useEffect(() => {
    if (!userId || busyRef.current) return;
    const op = opRef.current;
    supabase
      .from("game_likes")
      .select("game_id")
      .eq("game_id", gameId)
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (op === opRef.current) setLiked(!!data);
      });
  }, [userId, gameId, supabase]);
  const isLiked = !!user && liked;

  const toggle = async () => {
    opRef.current += 1;
    busyRef.current = true;
    setBusy(true);
    const next = !isLiked;
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      const uid = await ensureSession();
      const { error } = next
        ? await supabase.from("game_likes").insert({ game_id: gameId, user_id: uid })
        : await supabase.from("game_likes").delete().eq("game_id", gameId).eq("user_id", uid);
      if (error && error.code !== "23505") throw error;
    } catch {
      setLiked(!next);
      setCount((c) => Math.max(0, c + (next ? -1 : 1)));
      toast.error("操作失敗，請稍後再試");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" size="lg" className="h-12" onClick={toggle} disabled={busy} aria-pressed={isLiked}>
      <Heart className={cn("transition-colors", isLiked && "fill-red-500 text-red-500")} aria-hidden="true" />
      {isLiked ? "已喜歡" : "喜歡"}
      <span className="tabular-nums text-muted-foreground">{formatCount(count)}</span>
    </Button>
  );
}

export function ShareButton({ title, path }: { title: string; path: string }) {
  const getUrl = () => `${window.location.origin}${path}`;
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const text = `來玩「${title}」！`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="lg" className="h-12">
          <Share2 aria-hidden="true" />
          分享
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem
          onSelect={async () => {
            await navigator.clipboard.writeText(getUrl());
            toast.success("連結已複製");
          }}
        >
          <Link2 aria-hidden="true" /> 複製連結
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(getUrl())}`)}>
          LINE
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open(`https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${getUrl()}`)}`)}>
          Threads
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getUrl())}`)}>
          Facebook
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
