"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Flag, Heart, MessageSquareReply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { NicknameDialog } from "@/components/nickname-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { timeAgo } from "@/lib/format";
import type { CommentRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX = 300;
const REPORT_REASONS = ["廣告或洗版", "人身攻擊、仇恨言論", "色情或暴力", "詐騙、賣帳號", "其他"];

const ERROR_TEXT: Record<string, string> = {
  RATE_LIMIT: "留言太頻繁了，等一分鐘再試",
  NO_LINKS: "留言不能包含網址",
  BANNED_WORD: "留言包含不允許的字詞",
  REPLY_DEPTH: "只能回覆一層",
};

function errorText(message?: string) {
  const key = Object.keys(ERROR_TEXT).find((k) => message?.includes(k));
  return key ? ERROR_TEXT[key] : "送出失敗，請稍後再試";
}

export function CommentsPanel({ gameId }: { gameId: string }) {
  const supabase = getBrowserSupabase();
  const { user, profile, ensureSession } = useAuth();
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [myLikes, setMyLikes] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<CommentRow | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [reporting, setReporting] = useState<CommentRow | null>(null);

  const fetchComments = useCallback(
    () =>
      supabase
        .from("comments")
        .select("id, game_id, user_id, parent_id, body, is_hidden, created_at, profiles!comments_user_id_fkey(nickname, avatar_seed), comment_likes(count)")
        .eq("game_id", gameId)
        .order("created_at", { ascending: true })
        .limit(500)
        .then(({ data, error }) => {
          if (error) console.error("載入留言失敗", error);
          return (data as unknown as CommentRow[]) ?? [];
        }),
    [supabase, gameId],
  );

  const load = useCallback(async () => {
    setComments(await fetchComments());
    setLoading(false);
  }, [fetchComments]);

  useEffect(() => {
    let alive = true;
    fetchComments().then((rows) => {
      if (!alive) return;
      setComments(rows);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [fetchComments]);

  useEffect(() => {
    if (!user || comments.length === 0) return;
    supabase
      .from("comment_likes")
      .select("comment_id")
      .eq("user_id", user.id)
      .in(
        "comment_id",
        comments.map((c) => c.id),
      )
      .then(({ data }) => setMyLikes(new Set((data ?? []).map((d) => d.comment_id as string))));
  }, [user, comments, supabase]);

  const threads = useMemo(() => {
    const roots = comments.filter((c) => !c.parent_id).reverse(); // 最新的主留言在上
    const replies = new Map<string, CommentRow[]>();
    for (const c of comments) {
      if (c.parent_id) replies.set(c.parent_id, [...(replies.get(c.parent_id) ?? []), c]);
    }
    return roots.map((r) => ({ root: r, replies: replies.get(r.id) ?? [] }));
  }, [comments]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return setError("請先輸入留言內容");
    if (text.length > MAX) return setError(`最多 ${MAX} 個字`);
    setSending(true);
    try {
      await ensureSession();
      const { error: err } = await supabase
        .from("comments")
        .insert({ game_id: gameId, body: text, parent_id: replyTo?.id ?? null });
      if (err) return setError(errorText(err.message));
      setBody("");
      setReplyTo(null);
      await load();
    } catch {
      setError("送出失敗，請稍後再試");
    } finally {
      setSending(false);
    }
  };

  const toggleLike = async (c: CommentRow) => {
    try {
      const uid = await ensureSession();
      const liked = myLikes.has(c.id);
      const { error: err } = liked
        ? await supabase.from("comment_likes").delete().eq("comment_id", c.id).eq("user_id", uid)
        : await supabase.from("comment_likes").insert({ comment_id: c.id, user_id: uid });
      if (err && err.code !== "23505") throw err;
      setMyLikes((s) => {
        const n = new Set(s);
        if (liked) n.delete(c.id);
        else n.add(c.id);
        return n;
      });
      setComments((list) =>
        list.map((x) => (x.id === c.id ? { ...x, comment_likes: [{ count: (x.comment_likes[0]?.count ?? 0) + (liked ? -1 : 1) }] } : x)),
      );
    } catch {
      toast.error("操作失敗，請稍後再試");
    }
  };

  const remove = async (c: CommentRow) => {
    if (!confirm("確定要刪除這則留言嗎？刪除後無法復原。")) return;
    const { error: err } = await supabase.from("comments").delete().eq("id", c.id);
    if (err) return toast.error("刪除失敗");
    toast.success("留言已刪除");
    load();
  };

  const renderComment = (c: CommentRow, isReply = false) => {
    const likes = c.comment_likes[0]?.count ?? 0;
    const mine = user?.id === c.user_id;
    return (
      <article key={c.id} className={cn("flex gap-3", isReply && "mt-3")}>
        <UserAvatar nickname={c.profiles?.nickname ?? "?"} seed={c.profiles?.avatar_seed ?? c.user_id} size={isReply ? 28 : 34} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-semibold">{c.profiles?.nickname ?? "玩家"}</span>
            <time className="text-xs text-muted-foreground" dateTime={c.created_at}>
              {timeAgo(c.created_at)}
            </time>
            {c.is_hidden && <span className="text-xs text-destructive">已被隱藏，只有你看得到</span>}
          </div>
          <p className="mt-0.5 text-sm break-words whitespace-pre-wrap">{c.body}</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <button type="button" onClick={() => toggleLike(c)} aria-pressed={myLikes.has(c.id)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 hover:bg-accent">
              <Heart className={cn("size-3.5", myLikes.has(c.id) && "fill-red-500 text-red-500")} aria-hidden="true" />
              <span className="sr-only">讚</span>
              {likes > 0 && <span className="tabular-nums">{likes}</span>}
            </button>
            {!isReply && (
              <button type="button" onClick={() => setReplyTo(c)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 hover:bg-accent">
                <MessageSquareReply className="size-3.5" aria-hidden="true" />
                回覆
              </button>
            )}
            {mine ? (
              <button type="button" onClick={() => remove(c)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 hover:bg-accent">
                <Trash2 className="size-3.5" aria-hidden="true" />
                刪除
              </button>
            ) : (
              <button type="button" onClick={() => setReporting(c)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 hover:bg-accent">
                <Flag className="size-3.5" aria-hidden="true" />
                檢舉
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="comments" aria-labelledby="comments-title" className="flex flex-col rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 id="comments-title" className="font-semibold">
          玩家留言 <span className="text-muted-foreground tabular-nums">{comments.filter((c) => !c.is_hidden).length}</span>
        </h2>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-2 border-b p-4">
        {replyTo && (
          <div className="flex items-center justify-between rounded-md bg-muted px-3 py-1.5 text-xs">
            <span className="truncate">回覆 {replyTo.profiles?.nickname}：{replyTo.body}</span>
            <button type="button" className="ml-2 shrink-0 underline" onClick={() => setReplyTo(null)}>
              取消
            </button>
          </div>
        )}
        <label htmlFor="comment-body" className="sr-only">
          留言內容
        </label>
        <Textarea
          id="comment-body"
          value={body}
          rows={3}
          maxLength={MAX + 50}
          placeholder="分享你的遊玩心得"
          onChange={(e) => {
            setBody(e.target.value);
            setError("");
          }}
          aria-invalid={!!error}
          aria-describedby="comment-help"
        />
        <div className="flex items-center justify-between gap-2">
          <p id="comment-help" className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
            {error || (
              <>
                以「{profile?.nickname ?? "訪客"}」身分留言 ·{" "}
                <button type="button" className="underline" onClick={() => setEditingName(true)}>
                  改暱稱
                </button>
              </>
            )}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <span className={cn("text-xs tabular-nums", body.length > MAX ? "text-destructive" : "text-muted-foreground")}>
              {body.length}/{MAX}
            </span>
            <Button type="submit" disabled={sending} className="h-10">
              {sending ? "送出中…" : "送出"}
            </Button>
          </div>
        </div>
      </form>

      <div className="flex max-h-[640px] flex-col gap-5 overflow-y-auto p-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">載入留言中…</p>
        ) : threads.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">還沒有人留言，來當第一個吧。</p>
        ) : (
          threads.map(({ root, replies }) => (
            <div key={root.id}>
              {renderComment(root)}
              {replies.length > 0 && <div className="ml-11 border-l pl-3">{replies.map((r) => renderComment(r, true))}</div>}
            </div>
          ))
        )}
      </div>

      <NicknameDialog open={editingName} onOpenChange={setEditingName} />
      <ReportDialog comment={reporting} onClose={() => setReporting(null)} />
    </section>
  );
}

function ReportDialog({ comment, onClose }: { comment: CommentRow | null; onClose: () => void }) {
  const { ensureSession } = useAuth();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!comment) return;
    setSending(true);
    try {
      await ensureSession();
      const { error } = await getBrowserSupabase().from("reports").insert({ comment_id: comment.id, reason });
      if (error && error.code !== "23505") throw error;
      toast.success(error ? "你已經檢舉過這則留言" : "已收到檢舉，我們會盡快處理");
      onClose();
    } catch {
      toast.error("檢舉失敗，請稍後再試");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={!!comment} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>檢舉留言</DialogTitle>
          <DialogDescription className="line-clamp-2">「{comment?.body}」</DialogDescription>
        </DialogHeader>
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">檢舉原因</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r} className="flex h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm has-[:checked]:border-foreground">
              <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} />
              {r}
            </label>
          ))}
        </fieldset>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={submit} disabled={sending}>
            {sending ? "送出中…" : "送出檢舉"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
