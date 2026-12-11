const nf = new Intl.NumberFormat("zh-TW", { notation: "compact", maximumFractionDigits: 1 });

export function formatCount(n: number): string {
  return n < 1000 ? String(n) : nf.format(n);
}

const rtf = new Intl.RelativeTimeFormat("zh-TW", { numeric: "auto" });

export function timeAgo(iso: string): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return "剛剛";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
  return new Date(iso).toLocaleDateString("zh-TW");
}

/** 由 seed 產生穩定的頭像色相 */
export function avatarHue(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360;
  return h;
}

/** 正式網址。沒設環境變數時也用正式網址，避免 canonical／sitemap 變成 localhost */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tapplay.alienaistudio.tw").replace(/\/$/, "");
export const SITE_NAME = "TapPlay";
export const SITE_TAGLINE = "點了就玩的網頁遊戲導覽";
