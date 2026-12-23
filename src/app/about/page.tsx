import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = {
  title: "關於 TapPlay：怎麼挑選與整理網頁遊戲",
  description: "TapPlay 是繁體中文的免下載網頁遊戲導覽站。說明我們怎麼挑選遊戲、怎麼錄製截圖、怎麼計算排行，以及如何確認遊戲還在營運。",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <ProsePage title="關於 TapPlay" updated="2026-12-23">
      <p>
        TapPlay 是一個繁體中文的網頁遊戲導覽站，專門收錄「打開瀏覽器就能玩、不用下載安裝」的遊戲。我們把散落在 Threads、論壇和各種網站上的網頁遊戲整理在一起，附上介紹、截圖和玩家留言，讓你花幾秒就能判斷想不想玩。
      </p>
      <h2>我們收錄什麼樣的遊戲</h2>
      <ul>
        <li>必須能直接在瀏覽器遊玩，不需要下載安裝客戶端。</li>
        <li>以台灣、香港、澳門玩家會感興趣的遊戲為主，包括獨立開發者的原創作品與玩家社群熱門的作品。</li>
        <li>非官方的同人作品或私服性質遊戲，會在介紹中清楚標示「與原廠官方無關」。</li>
      </ul>
      <h2>介紹與截圖怎麼來</h2>
      <ul>
        <li>截圖與預覽短片由 TapPlay 自行開啟遊戲錄製，不使用官方宣傳素材；需要登入的遊戲，只錄製登入前可以看到的畫面。</li>
        <li>介紹文字由 TapPlay 依遊戲網站公開資訊與實際畫面整理撰寫，像是要不要註冊、手機能不能玩、介面語言等都會標示；資料若有變動，以遊戲網站為準。</li>
        <li>每款遊戲頁都會標示「資料更新」日期。</li>
      </ul>
      <h2>排行怎麼算</h2>
      <p>
        排行分數＝玩家點「開始玩」的次數＋喜歡數×3，同一台裝置每款遊戲每天只算一次點擊。分成本週熱門與總排行，詳見<Link href="/ranking">網頁遊戲排行榜</Link>。
      </p>
      <h2>確認遊戲還在營運</h2>
      <p>
        網頁遊戲常常說關就關。TapPlay 每天自動檢查每款遊戲的網站是否還能開啟、是否出現停止營運的公告，確定關閉的遊戲會自動下架，疑似關閉的會人工確認。
      </p>
      <h2>聯絡與更正</h2>
      <p>
        如果你是遊戲作者想更正介紹、提供素材或要求下架，或是想推薦遊戲，歡迎到<Link href="/contact">聯絡我們</Link>。也可以參考<Link href="/legal/disclaimer">內容與來源聲明</Link>。
      </p>
    </ProsePage>
  );
}
