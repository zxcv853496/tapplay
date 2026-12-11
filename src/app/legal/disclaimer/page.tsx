import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "內容與來源聲明" };

export default function DisclaimerPage() {
  return (
    <ProsePage title="內容與來源聲明" updated="2026-12-11">
      <p>TapPlay 是網頁遊戲的導覽與交流網站，本身不提供、不託管任何遊戲。</p>
      <h2>遊戲與著作權</h2>
      <ul>
        <li>每款遊戲的名稱、內容、商標與相關權利，皆屬於原作者或權利人。</li>
        <li>「開始遊玩」會另開新分頁連到遊戲原本的網站，TapPlay 不會嵌入或修改遊戲。</li>
        <li>介紹頁的截圖與短片由 TapPlay 自行遊玩錄製，只用於介紹遊戲。</li>
      </ul>
      <h2>外部網站</h2>
      <p>外部遊戲網站的內容、帳號、付費機制與個資處理都由該網站負責，請自行評估後再使用。</p>
      <h2>下架與更正</h2>
      <p>
        如果你是遊戲作者或權利人，希望修改介紹內容或下架，請透過<Link href="/contact">聯絡我們</Link>
        告訴我們遊戲名稱與你的身分證明，我們會盡快處理。
      </p>
      <h2>玩家留言</h2>
      <p>留言內容由玩家自行發表，不代表 TapPlay 立場。違反規範的留言可以檢舉，我們會隱藏處理。</p>
    </ProsePage>
  );
}
