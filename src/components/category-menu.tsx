"use client";

import Link from "next/link";
import { ChevronDown, LayoutGrid } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Category } from "@/lib/types";
import { toneForCategory } from "@/lib/tones";

export function CategoryMenu({ categories }: { categories: Category[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring outline-none">
        <LayoutGrid className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">分類</span>
        <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only sm:hidden">分類</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {categories.map((c) => (
          <DropdownMenuItem key={c.id} asChild>
            <Link href={`/category/${c.slug}`}>
              <span className={`size-2 rounded-full ${toneForCategory(c).solid}`} aria-hidden="true" />
              {c.name}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
