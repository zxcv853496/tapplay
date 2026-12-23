"use client";

import { useMemo, useSyncExternalStore } from "react";
import { History, Play } from "lucide-react";
import { GameCover } from "@/components/game-card";
import { timeAgo } from "@/lib/format";
import { RECENT_KEY, clearRecent, parseRecent, readRecentRaw, recordPlay, subscribeRecent } from "@/lib/recent-plays";
import type { Game } from "@/lib/types";

export type RecentGame = Pick<Game, "id" | "slug" | "title" | "url" | "cover_url">;

const MAX_SHOWN = 4;
const SLOT_ID = "recent-slot";
const GRID = "grid grid-cols-2 gap-3 lg:grid-cols-4";
const TILE = "h-19 rounded-2xl border bg-card";

/** 首頁「最近玩過」：點一下直接回到遊戲。沒有紀錄就整塊不顯示 */
export function RecentPlays({ games }: { games: RecentGame[] }) {
  // null = 伺服器端與 hydration 當下，還讀不到瀏覽器的紀錄
  const raw = useSyncExternalStore<string | null>(subscribeRecent, readRecentRaw, () => null);
  const items = useMemo(() => {
    const byId = new Map(games.map((g) => [g.id, g]));
    return parseRecent(raw ?? "")
      .flatMap(({ id, at }) => {
        const game = byId.get(id); // 已下架的遊戲不會在清單裡，直接略過
        return game ? [{ game, at }] : [];
      })
      .slice(0, MAX_SHOWN);
  }, [games, raw]);

  if (raw === null) return <RecentSlot />;
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="recent-title" className="flex flex-col gap-3">
      <div className="flex h-8 items-center justify-between gap-4">
        <h2 id="recent-title" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="grid size-7 place-items-center rounded-lg bg-linear-to-br from-sky-500 to-indigo-500 text-white" aria-hidden="true">
            <History className="size-4" />
          </span>
          最近玩過
        </h2>
        <button
          type="button"
          onClick={clearRecent}
          className="-my-1.5 inline-flex h-11 cursor-pointer items-center rounded-md px-2 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          清除紀錄
        </button>
      </div>
      <ul className={GRID}>
        {items.map(({ game, at }) => (
          <li key={game.id}>
            <a
              href={game.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              onClick={() => recordPlay(game.id)}
              className={`${TILE} group flex items-center gap-2.5 p-2 transition-[border-color,box-shadow] duration-200 outline-none hover:border-foreground/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring sm:gap-3 sm:pr-4`}
            >
              <span className="relative h-full w-14 shrink-0 overflow-hidden rounded-lg sm:w-24">
                <GameCover game={game} showTitle={false} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="line-clamp-2 text-sm leading-tight font-semibold">{game.title}</span>
                <span className="truncate text-xs text-muted-foreground">{timeAgo(at)}</span>
              </span>
              <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground sm:grid" aria-hidden="true">
                <Play className="size-4 fill-current" />
              </span>
              <span className="sr-only">接著玩（另開新分頁到遊戲官網）</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * 首頁是靜態快取的，伺服器不知道訪客玩過什麼。
 * 這段 script 在畫面第一次繪製前先依紀錄數量把位置留好，避免 React 載入後整頁往下跳。
 */
function RecentSlot() {
  const script = `try{var n=Math.min(JSON.parse(localStorage.getItem(${JSON.stringify(RECENT_KEY)})||"[]").length,${MAX_SHOWN}),s=document.getElementById("${SLOT_ID}");if(n>0){s.hidden=false;for(var i=0;i<n;i++)s.lastElementChild.children[i].hidden=false}}catch(e){}`;
  return (
    <>
      <div id={SLOT_ID} hidden suppressHydrationWarning aria-hidden="true">
        <div className="mb-3 h-8" />
        <div className={GRID}>
          {Array.from({ length: MAX_SHOWN }, (_, i) => (
            <div key={i} hidden suppressHydrationWarning className={TILE} />
          ))}
        </div>
      </div>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: script }}
      />
    </>
  );
}
