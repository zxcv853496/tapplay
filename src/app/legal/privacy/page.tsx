import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "隱私權說明" };

export default function PrivacyPage() {
  return (
    <ProsePage title="隱私權說明" updated="2026-12-23">
      <h2>我們收集哪些資料</h2>
      <ul>
        <li>遊客身分：第一次按喜歡、留言或設定暱稱時，會在你的瀏覽器建立一個匿名帳號，只包含隨機 ID 與暱稱。</li>
        <li>Google 登入：只取得 Email 與名稱，用來辨識帳號與跨裝置保存紀錄，不會公開顯示 Email。</li>
        <li>互動紀錄：你按的喜歡、留言、檢舉，以及點擊「開始遊玩」的次數。</li>
        <li>瀏覽器隨機 ID：存在 localStorage，用來計算不重複訪客與遊玩次數，不含可識別個人的資訊。</li>
        <li>最近玩過：你開過哪些遊戲與時間，只存在你自己的瀏覽器（localStorage），用來在首頁顯示，可以隨時按「清除紀錄」刪掉。</li>
        <li>Google Analytics：用 Cookie 統計整體流量，詳見 Google 的隱私權政策。</li>
      </ul>
      <h2>資料用途</h2>
      <p>只用於網站運作、排行計算、防止洗版與改善服務，不會出售給第三方。</p>
      <h2>清除資料</h2>
      <p>清除瀏覽器資料會讓遊客身分消失。如需刪除 Google 帳號相關資料，請透過聯絡我們提出。</p>
    </ProsePage>
  );
}
