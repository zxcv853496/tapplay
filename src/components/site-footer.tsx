import Link from "next/link";
import { getCategories } from "@/lib/data";
import { withGameSuffix } from "@/lib/seo";

export async function SiteFooter() {
  const categories = await getCategories();
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto max-w-7xl px-4 pt-8">
        <nav aria-label="遊戲分類" className="text-sm">
          <h2 className="mb-2 font-semibold">免下載網頁遊戲分類</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-muted-foreground">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="hover:text-foreground">
                  {withGameSuffix(c.name)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/ranking" className="hover:text-foreground">
                網頁遊戲排行榜
              </Link>
            </li>
          </ul>
        </nav>
      </div>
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
