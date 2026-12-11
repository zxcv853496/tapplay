import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          TapPlay 只提供遊戲介紹與外部連結，遊戲內容與權利屬於各原作者。
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="頁尾">
          <Link href="/legal/disclaimer" className="hover:text-foreground">
            內容與來源聲明
          </Link>
          <Link href="/legal/privacy" className="hover:text-foreground">
            隱私權說明
          </Link>
          <Link href="/contact" className="hover:text-foreground">
            聯絡我們
          </Link>
        </nav>
      </div>
    </footer>
  );
}
