import { SITE_URL } from "@/lib/format";

/**
 * IndexNow：有新頁面或更新時主動通知 Bing（ChatGPT 搜尋大量使用 Bing 的索引）。
 * 金鑰檔放在 public/2ae5bc835eb556626a9ea310e30b8da6.txt，金鑰本來就是公開的。
 */
export const INDEXNOW_KEY = "2ae5bc835eb556626a9ea310e30b8da6";

export async function submitIndexNow(urls: string[]): Promise<{ ok: boolean; status: number; count: number }> {
  const list = [...new Set(urls)].slice(0, 10000);
  if (list.length === 0) return { ok: true, status: 0, count: 0 };
  const host = new URL(SITE_URL).host;
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: list }),
  });
  return { ok: res.ok, status: res.status, count: list.length };
}
