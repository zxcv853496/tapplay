import type { Game } from "@/lib/types";
import { gameGuide } from "@/lib/game-guides";

/**
 * 主題推薦頁：對準玩家實際會搜尋的字（例如「天堂網頁版推薦」）。
 * 成員用 slug 清單或條件判斷；沒上架的 slug 會自動略過。
 * 少於 MIN_TOPIC_GAMES 款的主題不給 Google 收錄、也不放進 sitemap。
 */
export interface Topic {
  slug: string;
  /** 頁面大標 */
  name: string;
  /** <title> 用，含主要關鍵字 */
  seoTitle: string;
  description: string;
  intro: string;
  faqs: { q: string; a: string }[];
  slugs?: string[];
  match?: (game: Game) => boolean;
}

export const MIN_TOPIC_GAMES = 3;

const guideFact = <K extends keyof NonNullable<ReturnType<typeof gameGuide>>["facts"]>(g: Game, k: K) =>
  gameGuide(g.slug)?.facts[k];

export const TOPICS: Topic[] = [
  {
    slug: "lineage-web",
    name: "天堂網頁版推薦",
    seoTitle: "天堂網頁版推薦：免下載、可掛機的天堂風網頁遊戲",
    description: "整理可以直接在瀏覽器玩的天堂風網頁遊戲：懷舊 7.6C、說話之島、奇岩城、放置掛機版，附註冊、手機、掛機比較表。",
    intro:
      "想重溫天堂卻不想裝客戶端？這裡整理目前可以直接用瀏覽器玩的天堂風網頁遊戲，有懷舊 7.6C 版本、經典說話之島、奇岩城，也有主打離線掛機的放置版本，多數電腦和手機都能玩。這些都是玩家或第三方製作的非官方作品，與 NCSOFT 及天堂官方無關。",
    faqs: [
      { q: "天堂有網頁版嗎？", a: "官方沒有推出網頁版，但有不少玩家製作的天堂風網頁遊戲，打開瀏覽器就能玩，這頁整理了目前收錄的幾款。" },
      { q: "哪款天堂網頁版可以離線掛機？", a: "亞丁再啟、娜緹夏天堂、網頁奇岩城、MMO放置天堂、阿肥放置天地、放鬆天堂經典版都支援離線或關網頁掛機，比較表裡有標示。" },
      { q: "天堂網頁版要註冊嗎？", a: "多人連線的天堂風網頁遊戲通常需要註冊帳號；天堂倖存者這類單機割草作品則可以直接玩。" },
    ],
    slugs: ["aden-reborn", "linwebgame", "giran-web", "mmo-idle-lineage", "afei-idle", "relax-lineage-classic", "three-kingdoms-blood-oath", "lineage-survivors"],
  },
  {
    slug: "ragnarok-web",
    name: "仙境傳說 RO 網頁版推薦",
    seoTitle: "仙境傳說網頁版推薦：免下載的 RO 網頁遊戲",
    description: "整理可以直接在瀏覽器玩的仙境傳說（RO）風格網頁遊戲，包含像素同人 MMO、Renewal 伺服器與 RO 倖存者割草遊戲。",
    intro:
      "懷念在普隆德拉和大家一起練功的日子？這裡整理可以直接在瀏覽器玩的仙境傳說（Ragnarok Online）風格網頁遊戲，從像素風同人 MMO、Renewal 版本伺服器，到 RO 題材的倖存者割草遊戲都有。皆為非官方作品，與 Gravity 官方無關。",
    faqs: [
      { q: "仙境傳說有網頁版嗎？", a: "有幾款玩家製作的 RO 風格網頁遊戲可以直接在瀏覽器玩，例如 Infinity RO、MemoriaRO，這頁有完整整理。" },
      { q: "RO 網頁版有中文嗎？", a: "各款不同，MemoriaRO 介面以英文為主，比較表與各遊戲頁都有標示。" },
    ],
    slugs: ["infinity-ro", "memoriaro", "ro-survivors"],
  },
  {
    slug: "pokemon-web",
    name: "寶可夢網頁遊戲推薦",
    seoTitle: "寶可夢網頁遊戲推薦：免下載的寶可夢 Roguelike 與倖存者",
    description: "整理可以直接在瀏覽器玩的寶可夢風格網頁遊戲：Roguelike 對戰、3D 倖存者、4 人合作彈幕倖存者，免下載免安裝。",
    intro:
      "不用主機也能玩寶可夢風格的遊戲。這裡整理可以直接在瀏覽器玩的寶可夢網頁遊戲，有每局重新組隊的 Roguelike 回合制對戰，也有 3D 和多人合作的倖存者割草玩法。這些都是粉絲製作的非官方同人作品，與任天堂及 The Pokémon Company 無關。",
    faqs: [
      { q: "有可以在瀏覽器玩的寶可夢遊戲嗎？", a: "有，例如 PokéRogue、PokéBonk、寶可夢倖存者 PokéSurvivor，都是打開網頁就能玩的粉絲作品。" },
      { q: "哪款寶可夢網頁遊戲可以和朋友一起玩？", a: "寶可夢倖存者 PokéSurvivor 支援最多 4 人連線合作。" },
    ],
    slugs: ["pokerogue", "pokebonk", "pokesurvivor"],
  },
  {
    slug: "no-signup",
    name: "不用註冊的網頁遊戲",
    seoTitle: "不用註冊的網頁遊戲推薦：打開就能玩、免下載",
    description: "不想註冊帳號？這裡整理打開瀏覽器就能直接玩的網頁遊戲，免下載、免註冊，很多手機也能玩。",
    intro:
      "有時候只是想馬上玩一下，不想填資料、收驗證信。這裡整理不用註冊、打開網頁就能玩的遊戲，有開放世界、武俠戰棋、人生模擬、手搖飲小遊戲、3D 賽車和 MOBA。部分遊戲也提供可選的帳號綁定，方便換裝置接續進度。",
    faqs: [
      { q: "有不用註冊就能玩的網頁遊戲嗎？", a: "有，這頁整理的遊戲都可以直接開玩，不需要註冊帳號。" },
      { q: "不註冊的話進度會不見嗎？", a: "多數會把進度存在你這台裝置的瀏覽器裡，換裝置或清除瀏覽器資料可能會遺失；有提供帳號綁定的遊戲可以另外保存。" },
    ],
    match: (g) => {
      const a = guideFact(g, "account");
      return a === "none" || a === "optional";
    },
  },
  {
    slug: "mobile",
    name: "手機也能玩的網頁遊戲",
    seoTitle: "手機網頁遊戲推薦：免下載 App，手機瀏覽器直接玩",
    description: "不想下載 App？這裡整理手機瀏覽器就能玩的網頁遊戲，MMORPG、放置掛機、倖存者、賽車都有。",
    intro:
      "手機容量不夠、不想再裝一個 App？這裡整理用手機瀏覽器就能玩的網頁遊戲，從天堂風 MMORPG、放置掛機到割草倖存者和 3D 賽車都有，很多也能用電腦接著玩。",
    faqs: [
      { q: "手機可以玩網頁遊戲嗎？", a: "可以，這頁整理的遊戲都標示支援手機瀏覽器，不用下載 App。" },
      { q: "手機玩網頁遊戲要注意什麼？", a: "建議用 Wi-Fi、橫向畫面遊玩；3D 遊戲在舊手機上可能比較吃力。" },
    ],
    match: (g) => guideFact(g, "mobile") === true,
  },
  {
    slug: "idle-mmorpg",
    name: "放置掛機 MMORPG 推薦",
    seoTitle: "放置掛機 MMORPG 推薦：離線也能練功的網頁遊戲",
    description: "沒時間一直盯著螢幕？這裡整理可以離線掛機、自動練功的網頁 MMORPG，免下載，下線角色照樣變強。",
    intro:
      "上班上課沒時間顧角色，又想跟大家一起玩 MMO？放置掛機 MMORPG 讓角色自己打怪練功，下線後照樣累積成長，上線再組隊打王、交易裝備就好。這裡整理收錄中可以掛機的網頁 MMORPG。",
    faqs: [
      { q: "有可以離線掛機的網頁遊戲嗎？", a: "有，這頁整理的 MMORPG 都支援自動戰鬥或離線掛機，下線後角色會繼續成長。" },
      { q: "放置 MMORPG 跟一般 MMORPG 差在哪？", a: "放置型會幫你自動打怪練功，不用一直操作；一般 MMORPG 則需要較多手動操作和上線時間。" },
    ],
    match: (g) => guideFact(g, "idle") === true && g.categories.some((c) => c.slug === "mmorpg"),
  },
  {
    slug: "maplestory-web",
    name: "楓之谷風網頁遊戲推薦",
    seoTitle: "楓之谷網頁遊戲推薦：楓之谷畫風的倖存者割草遊戲",
    description: "整理楓之谷畫風的網頁遊戲，免下載直接在瀏覽器玩，割草倖存者玩法一局幾分鐘。",
    intro:
      "喜歡楓之谷的橫向卷軸畫風？這裡整理用楓之谷風格做成的網頁遊戲，大多是倖存者割草玩法，角色自動攻擊、升級選技能，一局十幾分鐘。皆為玩家自製同人作品，與 NEXON 及楓之谷官方無關。",
    faqs: [
      { q: "楓之谷有網頁版嗎？", a: "官方沒有網頁版，但有玩家製作的楓之谷畫風網頁遊戲，例如拓荒之地、楓之倖存者。" },
    ],
    slugs: ["tuohuang", "maple-survivors"],
  },
];

export function topicGames(topic: Topic, games: Game[]): Game[] {
  if (topic.slugs) {
    const bySlug = new Map(games.map((g) => [g.slug, g]));
    return topic.slugs.map((s) => bySlug.get(s)).filter((g): g is Game => !!g);
  }
  return topic.match ? games.filter(topic.match) : [];
}

export function topicsForGame(game: Game, games: Game[]): Topic[] {
  return TOPICS.filter((t) => topicGames(t, games).some((g) => g.id === game.id) && topicGames(t, games).length >= MIN_TOPIC_GAMES);
}
