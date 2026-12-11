"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** 水平捲動列，桌機顯示左右箭頭，手機用手指滑 */
export function ScrollRow({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div className="group/row relative">
      <div
        ref={ref}
        role="list"
        aria-label={label}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1"
      >
        {children}
      </div>
      <Button
        variant="outline"
        size="icon"
        aria-label="往左捲"
        onClick={() => scroll(-1)}
        className="absolute top-1/3 -left-3 hidden size-10 rounded-full bg-background shadow-sm md:inline-flex"
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="往右捲"
        onClick={() => scroll(1)}
        className="absolute top-1/3 -right-3 hidden size-10 rounded-full bg-background shadow-sm md:inline-flex"
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  );
}

export function ScrollItem({ children }: { children: React.ReactNode }) {
  return (
    <div role="listitem" className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[19%]">
      {children}
    </div>
  );
}
