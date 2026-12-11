"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setGameStatus } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

export type GameStatus = "active" | "suspect" | "closed";

const LIGHT: Record<GameStatus, { dot: string; label: string }> = {
  active: { dot: "bg-emerald-500", label: "營運中" },
  suspect: { dot: "bg-amber-400", label: "疑似關閉" },
  closed: { dot: "bg-red-500", label: "已關閉・已下架" },
};

export interface StatusCellProps {
  gameId: string;
  status: GameStatus;
  linkStatus: string;
  checkedAt: string | null;
  reason: string | null;
}

/** 後台的紅黃綠燈＋審核按鈕 */
export function AdminGameStatus({ gameId, status: initial, linkStatus, checkedAt, reason }: StatusCellProps) {
  const [status, setStatus] = useState(initial);
  const [pending, start] = useTransition();
  const down = status === "active" && linkStatus === "broken";
  const light = down ? { dot: "bg-red-500", label: "連不上" } : LIGHT[status];

  const act = (next: "active" | "closed") =>
    start(async () => {
      const res = await setGameStatus(gameId, next);
      if (!res.ok) return void toast.error(`操作失敗：${res.error}`);
      setStatus(next);
      toast.success(next === "closed" ? "已標成關閉並從網站移除" : "已標成營運中並重新上架");
    });

  return (
    <div className="flex min-w-56 flex-col gap-1.5">
      <span className="inline-flex items-center gap-2">
        <span className={cn("size-2.5 shrink-0 rounded-full", light.dot)} aria-hidden="true" />
        <span className={cn("font-medium", status !== "active" || down ? "text-foreground" : "text-muted-foreground")}>{light.label}</span>
        {checkedAt && (
          <span className="text-xs text-muted-foreground" suppressHydrationWarning>
            {timeAgo(checkedAt)}
          </span>
        )}
        {!checkedAt && <span className="text-xs text-muted-foreground">未檢查</span>}
      </span>
      {reason && status !== "active" && <p className="max-w-xs text-xs text-muted-foreground">{reason}</p>}
      {status === "suspect" && (
        <div className="flex gap-2">
          <Button size="sm" variant="destructive" disabled={pending} onClick={() => act("closed")}>
            確認關閉並下架
          </Button>
          <Button size="sm" variant="outline" disabled={pending} onClick={() => act("active")}>
            誤判，仍營運
          </Button>
        </div>
      )}
      {status === "closed" && (
        <div>
          <Button size="sm" variant="outline" disabled={pending} onClick={() => act("active")}>
            重新上架
          </Button>
        </div>
      )}
    </div>
  );
}
