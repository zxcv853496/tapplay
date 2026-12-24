"use client";

const KEY = "tapplay:visitor-id";

/** 每個瀏覽器一個隨機 ID，用來去重遊玩點擊與每日訪客，不含個資。 */
export function getVisitorId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** 搜尋引擎爬蟲、連結預覽與自動化瀏覽器也會執行網頁程式，不能算成訪客 */
export function isBot(): boolean {
  const ua = navigator.userAgent.replace(/cubot/gi, ""); // CUBOT 是手機品牌，不是爬蟲
  return navigator.webdriver === true || /bot\b|crawl|spider|slurp|headless|lighthouse|facebookexternalhit|google-inspectiontool|googleother|bingpreview/i.test(ua);
}
