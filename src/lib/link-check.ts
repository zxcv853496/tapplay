/**
 * 遊戲網址健康檢查：判斷遊戲是否還在營運。
 *
 * 只看 HTTP 狀態碼不夠：很多遊戲關閉後首頁還是回 200，只是換成一段「本遊戲已關閉」公告
 * （例如 RO Survivors）。所以除了連不連得上，還會看：
 *  1. 頁面標題與內文有沒有關閉公告用語（英／繁中／簡中／日文）
 *  2. 有沒有被轉到別的網域（特別是 Discord、社群網站）
 *  3. 網域是不是到期被停放（domain for sale）
 *  4. 跟上次正常時的「指紋」比：標題整個換掉、原本的遊戲程式碼不見了
 *
 * 每個跡象有分數，加總後決定信心程度：
 *  - high   → 自動標成「已關閉」並下架
 *  - medium → 標成「疑似關閉」，到 /admin 由人確認
 *  - none   → 正常
 *
 * 這個檔案不依賴任何套件，Vercel Cron 與本機腳本（scripts/check-games.ts）共用。
 */

export type Confidence = "none" | "medium" | "high";

export interface Fingerprint {
  host: string;
  title: string;
  scripts: number;
  hasCanvas: boolean;
  textLength: number;
}

export interface CheckResult {
  /** 連得上（含被擋爬蟲的 403/429/503 挑戰頁） */
  reachable: boolean;
  httpStatus: number | null;
  finalUrl: string | null;
  error: string | null;
  title: string;
  /** 判斷依據，給人看的中文說明 */
  reasons: string[];
  /** 跡象代碼排序後串起來，用來判斷「管理者已看過、確認是誤判」的同一組跡象 */
  signal: string;
  score: number;
  confidence: Confidence;
  fingerprint: Fingerprint | null;
}

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 TapPlayLinkCheck/2.0";

/** 關閉公告用語。強 = 幾乎只會出現在關閉公告；弱 = 也可能出現在更新公告裡 */
const STRONG_PHRASES: RegExp[] = [
  // English
  /\bhas (?:been )?(?:closed|shut ?down|discontinued|sunset)\b/i,
  /\b(?:is|are) no longer (?:available|playable|accessible|online|in service)\b/i,
  /\b(?:service|servers?) (?:has|have) (?:ended|been terminated|shut ?down)\b/i,
  /\bend of service\b/i,
  /\bceased (?:operations?|service)\b/i,
  /\bat the request of the (?:rights? ?holder|copyright (?:holder|owner)|ip (?:holder|owner))\b/i,
  /\b(?:cease[- ]and[- ]desist|dmca (?:takedown|notice))\b/i,
  /\bthank you for playing\b/i,
  /\bpermanently (?:closed|shut ?down|offline)\b/i,
  // 繁中
  /(?:已|正式)(?:關閉|停止營運|終止營運|結束營運|停止服務|終止服務|下架|停服|關服)/,
  /(?:停止營運|終止營運|結束營運|停止服務|終止服務|關服|停服)(?:公告|通知)/,
  /應.{0,20}(?:權利人|版權方|權利方|版權所有人).{0,6}(?:要求|請求)/,
  /感謝(?:大家|各位|您)?(?:一直以來)?的?(?:遊玩|支持與愛護)/,
  // 簡中
  /(?:已|正式)(?:关闭|停止运营|终止运营|结束运营|停止服务|终止服务|下架|停服|关服)/,
  /(?:停止运营|终止运营|结束运营|停止服务|关服|停服)(?:公告|通知)/,
  /应.{0,20}(?:权利人|版权方|权利方).{0,6}要求/,
  // 日本語
  /サービス(?:を)?終了(?:いたしました|しました|のお知らせ)/,
  /(?:配信|運営|運用)(?:を)?終了(?:いたしました|しました|のお知らせ)/,
  /ご愛顧(?:いただき)?(?:誠に|本当に)?ありがとうございました/,
];

const WEAK_PHRASES: RegExp[] = [
  /\b(?:closed|shut ?down|discontinued|offline)\b/i,
  /\baccounts? (?:and|&) (?:game )?data (?:have|has) been deleted\b/i,
  /(?:關閉|停止營運|停止服務|關服|停服|下架|关闭|停止运营|停止服务|サービス終了|閉鎖)/,
  /(?:帳號|帐号|アカウント).{0,10}(?:刪除|删除|削除)/,
];

const PARKED_PHRASES: RegExp[] = [
  /\bthis domain (?:name )?(?:is|may be) for sale\b/i,
  /\bbuy this domain\b/i,
  /\bdomain (?:has )?expired\b/i,
  /\b(?:sedo|dan\.com|afternic|parkingcrew|bodis|hugedomains|godaddy auctions?)\b/i,
  /(?:域名|網域|网域)(?:出售|轉讓|转让|已過期|已过期)/,
  /このドメインは.{0,10}(?:販売|売却)/,
];

/** 被轉到這些網域，代表遊戲本體大概不在了 */
const SOCIAL_HOSTS = /(?:^|\.)(?:discord\.(?:gg|com)|twitter\.com|x\.com|facebook\.com|instagram\.com|t\.me|reddit\.com|youtube\.com|patreon\.com|itch\.io|linktr\.ee)$/i;

/** Cloudflare 等防爬蟲挑戰頁：連得上但看不到內容，不做內容判斷 */
const CHALLENGE = /just a moment|checking your browser|attention required|cf-browser-verification|challenge-platform/i;

function registrableDomain(host: string): string {
  const parts = host.toLowerCase().replace(/^www\./, "").split(".");
  // 粗略處理 .com.tw / .co.jp 這類二層網域
  const sld = parts.at(-2) ?? "";
  if (parts.length >= 3 && sld.length <= 3 && ["com", "co", "org", "net", "gov", "edu", "ac", "or", "ne"].includes(sld)) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

function extractTitle(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return decodeEntities(m?.[1] ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function visibleText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style|noscript|template|svg)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function fingerprintOf(html: string, finalUrl: string): Fingerprint {
  return {
    host: new URL(finalUrl).host,
    title: extractTitle(html),
    scripts: (html.match(/<script\b[^>]*\bsrc=/gi) ?? []).length + (html.match(/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]{200,}?<\/script>/gi) ?? []).length,
    hasCanvas: /<canvas\b|phaser|pixi|three(?:\.min)?\.js|unity(?:loader|\.loader)|godot|cocos|\.wasm\b/i.test(html),
    textLength: visibleText(html).length,
  };
}

function count(text: string, patterns: RegExp[]): number {
  return patterns.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);
}

/**
 * 分析一個已抓到的頁面。拆出來方便測試。
 * @param originalUrl 資料庫裡登記的遊戲網址
 * @param previous 上次正常時存下的指紋（沒有就跳過「大幅改變」判斷）
 */
export function analyzePage(
  originalUrl: string,
  finalUrl: string,
  httpStatus: number,
  html: string,
  previous: Fingerprint | null,
): Omit<CheckResult, "error"> {
  const reasons: string[] = [];
  const codes: string[] = [];
  let score = 0;
  const add = (code: string, points: number, reason: string) => {
    codes.push(code);
    score += points;
    reasons.push(reason);
  };

  const fp = fingerprintOf(html, finalUrl);
  const text = visibleText(html);
  const title = fp.title;
  const challenge = (httpStatus === 403 || httpStatus === 503 || httpStatus === 429) && CHALLENGE.test(html);

  if (!challenge) {
    // 1. 關閉公告用語
    const strongInTitle = count(title, STRONG_PHRASES) + count(title, WEAK_PHRASES);
    const strong = count(text, STRONG_PHRASES);
    const weak = count(text, WEAK_PHRASES);
    if (strongInTitle > 0) add("title", 4, `頁面標題像關閉公告：「${title}」`);
    if (strong > 0) {
      // 公告頁通常很短；長頁面（遊戲首頁、新聞列表）裡出現一次比較可能是別的事
      const short = text.length < 3000;
      // 短頁面：3 種以上用語 → 高信心；長頁面最多只到「疑似」
      add("phrase", short ? Math.min(3 + strong, 7) : strong >= 3 ? 4 : 2, `頁面有 ${strong} 種關閉公告用語${short ? "，而且整頁內容很短" : ""}`);
    } else if (weak >= 2 && text.length < 2000) {
      add("weak", 2, "頁面很短，且提到關閉／刪除帳號之類的字眼");
    }

    // 2. 停放網域
    if (count(text + " " + title, PARKED_PHRASES) > 0) add("parked", 6, "網域看起來已到期或被拿去賣（停放頁）");
  }

  // 3. 轉址到別的網域
  const fromHost = new URL(originalUrl).host;
  const toHost = new URL(finalUrl).host;
  if (registrableDomain(fromHost) !== registrableDomain(toHost)) {
    if (SOCIAL_HOSTS.test(toHost)) add("social", 4, `網址被轉到社群網站：${toHost}`);
    else add("redirect", 2, `網址被轉到別的網域：${toHost}`);
  }

  // 4. 跟上次正常時的樣子比
  if (previous && !challenge && httpStatus < 400) {
    const titleChanged = !!previous.title && previous.title !== title;
    const gameGone = (previous.scripts > 0 && fp.scripts === 0) || (previous.hasCanvas && !fp.hasCanvas && fp.scripts < previous.scripts);
    if (gameGone) add("gone", titleChanged ? 3 : 2, "原本的遊戲程式碼不見了，頁面變成純文字");
    else if (titleChanged && codes.length > 0) add("retitled", 1, `標題從「${previous.title}」變成「${title}」`);
  }

  // 有遊戲程式碼的大頁面，單一弱跡象不算數
  if (score > 0 && score < 4 && fp.hasCanvas && fp.scripts > 2 && !codes.includes("social")) {
    score -= 1;
  }

  const confidence: Confidence = score >= 6 ? "high" : score >= 3 ? "medium" : "none";
  return {
    reachable: true,
    httpStatus,
    finalUrl,
    title,
    reasons,
    signal: [...codes].sort().join("+"),
    score,
    confidence,
    fingerprint: confidence === "none" && !challenge && httpStatus < 400 ? fp : null,
  };
}

/** 抓一個遊戲網址並分析 */
export async function checkGameUrl(url: string, previous: Fingerprint | null): Promise<CheckResult> {
  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(15_000),
        headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8,ja;q=0.7" },
      });
      const html = (await res.text()).slice(0, 600_000);
      const finalUrl = res.url || url;
      // 被擋爬蟲（403/405/429/503）也代表伺服器活著
      const alive = res.status < 400 || [401, 403, 405, 429, 503].includes(res.status);
      if (!alive) {
        lastError = `HTTP ${res.status}`;
        if (res.status === 404 || res.status === 410) {
          // 首頁 404/410 通常是真的沒了，不必重試
          return { ...unreachable(url, lastError), httpStatus: res.status, finalUrl };
        }
        continue;
      }
      return { ...analyzePage(url, finalUrl, res.status, html, previous), error: null };
    } catch (e) {
      lastError = e instanceof Error ? (e.cause instanceof Error ? `${e.message}: ${e.cause.message}` : e.message) : String(e);
    }
  }
  return unreachable(url, lastError);
}

function unreachable(url: string, error: string): CheckResult {
  return {
    reachable: false,
    httpStatus: null,
    finalUrl: url,
    error,
    title: "",
    reasons: [`連不上：${error}`],
    signal: "down",
    score: 0,
    confidence: "none",
    fingerprint: null,
  };
}

/** 連續幾天連不上就列為疑似關閉 */
export const DOWN_DAYS_TO_SUSPECT = 3;

export type GameStatus = "active" | "suspect" | "closed";

export interface GameCheckRow {
  id: string;
  url: string;
  status: GameStatus;
  fingerprint: Fingerprint | null;
  fail_streak: number;
  dismissed_signal: string | null;
}

/** 依檢查結果算出要寫回資料庫的欄位（不會把已關閉的遊戲自動改回營運中） */
export function nextGameState(row: GameCheckRow, r: CheckResult, now: string) {
  const failStreak = r.reachable ? 0 : row.fail_streak + 1;
  let confidence = r.confidence;
  const reasons = [...r.reasons];
  if (!r.reachable && failStreak >= DOWN_DAYS_TO_SUSPECT) {
    confidence = "medium";
    reasons.push(`已連續 ${failStreak} 次檢查連不上`);
  }
  // 管理者已經看過同一組跡象並確認是誤判 → 不再提醒
  const dismissed = !!row.dismissed_signal && row.dismissed_signal === r.signal;

  let status: GameStatus = row.status;
  if (row.status !== "closed" && !dismissed) {
    if (confidence === "high") status = "closed";
    else if (confidence === "medium") status = "suspect";
    else if (row.status === "suspect" && r.reachable) status = "active"; // 跡象消失了
  }

  return {
    link_status: r.reachable ? "ok" : "broken",
    link_checked_at: now,
    fail_streak: failStreak,
    status,
    ...(status !== row.status ? { status_reason: reasons.join("；") || null } : {}),
    check_detail: {
      checked_at: now,
      http_status: r.httpStatus,
      final_url: r.finalUrl,
      title: r.title,
      error: r.error,
      score: r.score,
      confidence,
      signal: r.signal,
      reasons,
    },
    // 只在看起來正常時更新指紋，當作下次比對的基準
    ...(r.fingerprint ? { fingerprint: r.fingerprint } : {}),
  };
}
