import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "TapPlay 免下載網頁遊戲推薦";

/** 首頁，以及沒有自己分享圖的頁面（排行、主題列表、關於等）共用 */
export default function Image() {
  return renderOgImage({ title: "今天想玩什麼？", summary: "免下載網頁遊戲推薦與排行，打開瀏覽器就能玩。", cta: "找遊戲" });
}
