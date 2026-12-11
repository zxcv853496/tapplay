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
