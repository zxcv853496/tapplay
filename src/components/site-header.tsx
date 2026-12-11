import Link from "next/link";
import { Search, Trophy } from "lucide-react";
import { getCategories } from "@/lib/data";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { CategoryMenu } from "@/components/category-menu";

export async function SiteHeader() {
  const categories = await getCategories();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4">
        <Link href="/" className="flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-brand text-brand-foreground text-sm font-bold">
            T
          </span>
          <span className="hidden sm:inline">TapPlay</span>
        </Link>
        <nav className="flex items-center" aria-label="主選單">
          <Link
            href="/ranking"
            className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium hover:bg-accent"
          >
            <Trophy className="size-4" aria-hidden="true" />
            排行
          </Link>
          <CategoryMenu categories={categories} />
        </nav>
        <form action="/search" role="search" className="ml-auto flex-1 sm:max-w-xs">
          <label htmlFor="site-search" className="sr-only">
            搜尋遊戲
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="site-search"
              name="q"
              type="search"
              placeholder="搜尋遊戲"
              className="h-10 w-full rounded-full border bg-card pr-3 pl-9 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            />
          </div>
        </form>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
