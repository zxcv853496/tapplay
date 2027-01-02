import type { Category, Game } from "@/lib/types";
import { SITE_NAME, SITE_URL } from "@/lib/format";

/**
 * 玩家可能拿來搜尋的別名、英文名、俗稱。
 * 會出現在遊戲頁（「也有人這樣搜尋」）、結構化資料 alternateName 與站內搜尋。
 * 上架新遊戲時順手補上。
 */
export const GAME_ALIASES: Record<string, string[]> = {
  tuohuang: ["拓荒之地網頁版", "楓之谷倖存者", "楓之谷割草遊戲", "Tuohuang"],
  emberlight: ["Emberlight Realms", "燼光幻境 MMORPG", "像素風 MMORPG", "網頁版 MMORPG"],
  pokerogue: ["PokeRogue", "寶可夢 Roguelike", "寶可夢肉鴿", "PokéRogue 中文"],
  "three-kingdoms-blood-oath": ["三國血盟誓約", "三國天堂", "三國 MMORPG 網頁版"],
  "aden-reborn": ["亞丁再啟", "天堂 7.6C", "懷舊天堂網頁版", "Back2Aden"],
  "odyssey-world": ["Odyssey World", "奧德賽世界網頁遊戲", "掛網打寶 MMORPG"],
  "infinity-ro": ["仙境傳說網頁版", "RO 網頁版", "Ragnarok Online 網頁版"],
  "ayu-brave-adventure": ["阿峪勇者冒險", "阿峪的勇者", "放置型 MMORPG"],
  "chick-legend": ["小雞傳說網頁遊戲", "Q 版放置 MMORPG"],
  harumori: ["Harumori", "暮燈城放置", "放置小鎮遊戲"],
  "maple-survivors": ["Maple Survivors", "楓之谷倖存者", "楓之谷吸血鬼倖存者"],
  pokebonk: ["PokeBonk", "3D 寶可夢倖存者", "寶可夢吸血鬼倖存者", "Pokémon Survivors"],
  "rockmanx-survivors": ["Rockman X Survivors", "Mega Man X Survivors", "洛克人倖存者"],
  "d2-survivors": ["D2 Survivors", "暗黑破壞神 2 倖存者", "Diablo 2 Survivors", "暗黑倖存者"],
  "lineage-survivors": ["Lineage Survivors", "天堂割草遊戲", "天堂吸血鬼倖存者"],
  "ro-survivors": ["RO Survivors", "仙境傳說倖存者", "Ragnarok Survivors"],
  memoriaro: ["Memoria RO", "仙境傳說 Renewal 網頁版", "RO 網頁伺服器"],
  pokesurvivor: ["PokeSurvivor", "寶可夢倖存者", "寶可夢彈幕倖存者", "Pokémon Survivor"],
  "seal-miriel": ["Seal Miriel", "希望 Online", "Seal Online 網頁版", "希望 Online 重製"],
  linwebgame: ["娜緹夏", "天堂網頁版", "網頁版天堂", "Lineage 網頁版"],
  "sa-survivors": ["SA Survivors", "石器時代倖存者", "石器時代網頁版"],
  "taipei-rush": ["Taipei Rush", "臺北狂飆", "台北狂飆", "台北開放世界遊戲", "台灣開放世界網頁遊戲"],
  zhennai: ["珍奶遊戲", "手搖飲遊戲", "珍珠奶茶模擬器", "做珍奶遊戲"],
  "one-in-8-billion": ["1in8b", "八十億分之一", "80億分之1", "投胎模擬器", "人生模擬器"],
  autowanderer: ["Auto Wanderer", "自走勇者放置", "像素放置刷寶", "放置 RPG 網頁版"],
  changfeng: ["長風鏢局網頁版", "武俠戰棋", "水墨武俠戰棋", "鏢局經營遊戲"],
  "giran-web": ["網頁奇岩城", "奇岩城網頁版", "WebL1", "網頁版天堂", "天堂離線掛機"],
  "mmo-idle-lineage": ["MMO放置天堂", "放置天堂 MMO", "天堂放置網頁版", "掛機天堂", "放置型 MMORPG"],
  "afei-idle": ["阿肥放置", "阿肥放置版", "放置天地", "放置天堂阿肥版", "文字版天堂放置"],
  "relax-lineage-classic": ["放鬆天堂", "放鬆天堂經典版", "天堂放置網頁版", "八大職業天堂", "天堂放置 RPG"],
  "huanshou-realm": ["幻獸界域 Online", "EW Online", "幻獸合體 RPG", "寵物養成網頁遊戲", "幻獸 MMORPG"],
  starglade: ["Starglade", "Starglade Astra", "星林", "5v5 網頁對戰", "瀏覽器 5v5 對戰遊戲"],
  "strada-passo-sera": ["STRADA", "Passo Sera", "STRADA Passo Sera", "山路駕駛遊戲", "網頁賽車遊戲", "義大利山路賽車"],
  "55man": ["55嵐", "55男", "手搖飲生存模擬器", "手搖飲料店遊戲", "55 MAN Bubble Tea Simulator"],
  "taiwan-368": ["台灣368領土戰", "368 領土戰", "鄉鎮市區爭奪戰", "台灣領土戰", "台灣地圖搶地盤遊戲"],
  "night-market-steak": ["夜市牛排遊戲", "鐵板牛排遊戲", "煎牛排遊戲", "雪莉小遊戲"],
  "wok-fried-rice": ["鍋氣炒飯遊戲", "炒飯遊戲", "炒飯模擬器", "雪莉小遊戲"],
  "douhua-stall": ["豆花攤遊戲", "豆花遊戲", "老樣子豆花", "小廢廢後院"],
  "busy-nurse": ["護理師模擬器", "護理師遊戲", "護理師輪班模擬", "Don't Eat Pineapple at Work"],
  letsmj: ["台灣麻將", "16 張麻將", "線上麻將", "網頁麻將", "麻將免下載"],
  "red-bean-lab": ["紅豆餅遊戲", "車輪餅遊戲", "做紅豆餅", "紅豆餅 120 種結局"],
  "born-in-taiwan": ["Born in Taiwan", "台灣人生模擬器", "台灣投胎模擬器", "人生模擬器"],
  "taiwan-night-market": ["台灣夜市遊樂園", "夜市小遊戲", "撈金魚遊戲", "套圈圈遊戲", "台灣夜市遊戲"],
  "last-elevator": ["最後のエレベーター", "The Last Elevator", "最後的電梯", "電梯恐怖遊戲", "50 樓電梯遊戲"],
  "zangeki-tofu": ["斬撃豆腐", "Zangeki Tofu", "Slash Tofu", "豆腐遊戲", "切豆腐遊戲"],
  "claim-your-country": ["佔領國家遊戲", "插旗遊戲", "點擊佔地遊戲", "世界地圖搶地盤遊戲", "台灣帝國遊戲"],
  "moldy-tofu": ["豆腐乳遊戲", "腐乳遊戲", "做豆腐乳模擬器", "雪莉小遊戲"],
  "taiwanese-rice-ball": ["飯糰遊戲", "台式安眠藥", "早餐店遊戲", "包飯糰遊戲", "雪莉小遊戲"],
  "chihuahua-simulator": ["吉娃娃遊戲", "狗狗模擬器", "Chihuahua Simulator", "吉娃娃模擬"],
  "bento-simulator": ["做便當遊戲", "便當遊戲", "擺便當遊戲", "おべんとうシミュレーター", "こすくまくん"],
  "pickle-rush": ["匹克球遊戲", "匹克球網頁遊戲", "匹克球線上遊戲", "匹克沖沖", "匹克冲冲", "Pickleball 遊戲", "Alien AI Studio"],
  "minguo-wars": ["讓子彈飛遊戲", "民國遊戲", "軍閥遊戲", "軍閥割據遊戲", "民國開放世界"],
  "nightshift": ["夜嶺疾駛", "甩尾遊戲", "山道賽車遊戲", "網頁賽車遊戲", "玩豆賽車"],
  "nizhuyin": ["猜注音遊戲", "注音猜詞", "注音字首遊戲", "注音遊戲", "ㄋㄓㄧㄧㄉ"],
  "curry-maker": ["咖哩遊戲", "煮咖哩遊戲", "咖哩飯模擬器", "做咖喱", "カレー作り"],
  "long-potato": ["螺旋薯塔製造機", "旋風馬鈴薯遊戲", "切薯仔馬拉松", "削馬鈴薯遊戲", "ぐるぐるポテトメーカー"],
  "junior-high-day": ["國中生活體驗", "國中模擬器", "校園模擬遊戲", "國中生模擬器", "A Day in Junior High"],
  "first-person-baseball": ["棒球遊戲", "打者視角遊戲", "棒球打擊模擬器", "裁判模擬器", "First-Person Baseball"],
  "old-computers": ["復古電腦模擬器", "Windows XP 模擬器", "舊電腦模擬器", "Nokia 3310 模擬器", "懷舊電腦遊戲"],
  "tissue-factory": ["抽衛生紙遊戲", "衛生紙模擬器", "抽面紙遊戲", "紓壓小遊戲", "KAIN³E Games"],
  "childhood-palette": ["調色遊戲", "記憶調色挑戰", "選色小遊戲", "動畫角色顏色遊戲", "Childhood Palette"],
  "happy-stationery": ["抽閃卡遊戲", "文具行抽卡", "抽卡機遊戲", "香港文具舖遊戲", "懷舊抽卡遊戲"],
  "takoyaki-maker": ["章魚燒遊戲", "章魚燒模擬器", "章魚小丸子遊戲", "たこ焼き作り", "ピコピコP"],
  "sweet-potato-ball": ["地瓜球遊戲", "從地瓜開始炸", "地瓜球模擬器", "炸地瓜球模擬器", "夜市地瓜球遊戲"],
  "quiet-mountain-temple": ["線上寺廟遊戲", "線上拜拜遊戲", "敲木魚遊戲", "電子木魚", "Mount Still"],
  "ikebana-dojo": ["插花遊戲", "插花模擬器", "花藝遊戲", "生け花道場", "Ikebana Dojo"],
  "taipei-main-station": ["台北車站遊戲", "北車遊戲", "板南線月台漫遊", "捷運模擬器", "北捷遊戲", "台北車站 BL12"],
  "carpet-cleaning": ["洗地毯遊戲", "洗地毯模擬器", "地毯清洗遊戲", "まっくろじゅうたん洗い屋", "Asobi Lounge"],
  "oil-restorer": ["修油畫遊戲", "油畫調色遊戲", "調色遊戲", "修畫遊戲", "SMALLDESIRE"],
  starbeast: ["轉珠遊戲", "轉珠網頁遊戲", "轉珠 RPG", "星獸連珠網頁版", "星獸連線", "星獸轉珠", "消除遊戲", "Alien AI Studio"],
  "free-judge": ["恐龍法官遊戲", "法官模擬器", "法官遊戲", "好きに裁ける裁判官", "けいゲームズ"],
  "noodle-lab": ["煮泡麵遊戲", "泡麵研究所", "泡麵模擬器", "泡泡麵遊戲", "深夜超商"],
  "taipei-bus": ["公車模擬器", "台北公車遊戲", "搭公車遊戲", "臺北公車", "Taipei Bus"],
  "dog-days": ["狗狗搗蛋日記", "汪不是我幹的", "狗狗搗蛋遊戲", "當狗的遊戲", "Dog Days"],
  "cymbal-orchestra": ["敲鈸遊戲", "管弦樂團敲鈸", "奇妙美術館", "シンバル ゲーム", "Museum of the Bizarre"],
  "taiwan-night-ride": ["世界夜騎", "夜騎遊戲", "重機遊戲", "台北夜騎", "騎車模擬器", "Taiwan Night Ride", "World Night Ride"],
  "ride-world": ["騎單車遊戲", "台北單車遊戲", "腳踏車遊戲", "Ride World", "RUSIRU"],
  colormatching: ["調色遊戲", "混色遊戲", "絕對色感遊戲", "Colormixing", "Color Mixing"],
  "chalk-dodge": ["躲粉筆遊戲", "閃粉筆遊戲", "老師丟粉筆遊戲", "チョーク避け", "Chalk Dodge"],
  "initial-p": ["布丁頭文字", "送布丁遊戲", "布丁甩尾", "布丁遊戲", "Initial P"],
  hitotsubu: ["磨寶石遊戲", "寶石研磨遊戲", "磨石頭遊戲", "Hitotsubu", "宝石を磨くゲーム"],
  "hamster-night": ["倉鼠模擬器", "倉鼠遊戲", "當一晚倉鼠", "Hamster Simulator"],
  "eye-drops-from-space": ["宇宙點眼藥水", "外太空點眼藥水", "滴眼藥水遊戲", "宇宙から目薬", "Eye Drops from Space"],
  "chef-license": ["中餐丙級模擬器", "中餐丙級遊戲", "中餐烹調丙級", "丙級術科模擬", "熟能生巧"],
};

export function gameAliases(game: Pick<Game, "slug">): string[] {
  return GAME_ALIASES[game.slug] ?? [];
}

/** 分類頁的搜尋標題與介紹文字（給 Google 與第一次來的玩家看） */
export const CATEGORY_SEO: Record<string, { title: string; intro: string }> = {
  mmorpg: {
    title: "MMORPG 網頁遊戲推薦｜免下載線上玩",
    intro:
      "想玩線上角色扮演又不想裝客戶端？這裡整理可以直接在瀏覽器開玩的 MMORPG 網頁遊戲，從懷舊天堂、仙境傳說風格到像素風新作都有。和其他玩家同一個伺服器練功、組隊、打世界王，很多還支援離線掛機。",
  },
  roguelike: {
    title: "Roguelike 網頁遊戲推薦｜肉鴿遊戲免下載",
    intro:
      "每一局地圖、道具、敵人都不一樣，輸了再來一局也不會膩。這裡收錄可以直接在瀏覽器玩的 Roguelike（肉鴿）網頁遊戲，免安裝，打開就能挑戰。",
  },
  survivor: {
    title: "倖存者割草遊戲推薦｜類吸血鬼倖存者網頁版",
    intro:
      "喜歡吸血鬼倖存者那種自動攻擊、走位閃怪、升級選技能的爽快感？這裡整理可以直接在瀏覽器玩的倖存者（survivors-like）割草網頁遊戲，不少是玩家用楓之谷、天堂、仙境傳說、寶可夢等經典題材自製的同人作品。",
  },
  rpg: {
    title: "角色扮演 RPG 網頁遊戲推薦｜免下載線上玩",
    intro:
      "培養角色、收集裝備、一路冒險變強。這裡收錄可以直接在瀏覽器玩的角色扮演網頁遊戲，單人、多人、放置都有，電腦打開網頁就能開始。",
  },
  idle: {
    title: "放置掛機網頁遊戲推薦｜離線也能變強",
    intro:
      "沒時間一直盯著螢幕？放置掛機遊戲讓角色自己打怪練功，下線後照樣累積成長，回來再調整裝備就好。這裡整理免下載、瀏覽器就能玩的放置網頁遊戲。",
  },
  strategy: {
    title: "策略塔防網頁遊戲推薦｜免下載線上玩",
    intro: "佈陣、守線、搭配隊伍，用腦袋贏下每一場。這裡收錄可以直接在瀏覽器玩的策略與塔防網頁遊戲。",
  },
  casual: {
    title: "休閒小遊戲推薦｜免下載網頁遊戲隨時玩",
    intro: "一局幾分鐘，通勤、午休、等人的時候都能玩。這裡整理打開瀏覽器就能玩的休閒網頁小遊戲，不用下載也不用安裝。",
  },
  multiplayer: {
    title: "多人連線網頁遊戲推薦｜找朋友一起玩",
    intro:
      "想跟朋友一起玩又不想每個人都裝遊戲？這裡收錄支援多人連線、組隊、公會或合作的網頁遊戲，傳個網址給朋友就能一起開玩。",
  },
};

export function categorySeo(cat: Pick<Category, "slug" | "name" | "tagline">) {
  return (
    CATEGORY_SEO[cat.slug] ?? {
      title: `${withGameSuffix(cat.name, "網頁遊戲")}推薦｜免下載線上玩`,
      intro: `${cat.tagline ? `${cat.tagline}。` : ""}這裡收錄可以直接在瀏覽器玩的${withGameSuffix(cat.name, "網頁遊戲")}，不用下載、點了就玩。`,
    }
  );
}

/** 「休閒小遊戲」不要變成「休閒小遊戲遊戲」 */
export function withGameSuffix(name: string, suffix = "遊戲"): string {
  return name.endsWith("遊戲") ? name : `${name}${suffix}`;
}

/** 依說明文字判斷是否需要註冊帳號 */
export function needsAccount(game: Pick<Game, "description">): boolean {
  return /需(要)?\s*(註冊|登入|Google\s*登入)/.test(game.description);
}

export function gameSeoTitle(game: Pick<Game, "title">): string {
  return `${game.title} 線上玩｜免下載網頁遊戲`;
}

export function gameSeoDescription(game: Pick<Game, "title" | "summary" | "categories">): string {
  const genre = game.categories[0]?.name;
  const summary = game.summary.replace(/[。！!]?$/, "。");
  return `${summary}《${game.title}》是免下載的${genre ? withGameSuffix(genre, "網頁遊戲") : "網頁遊戲"}，打開瀏覽器就能玩。在 ${SITE_NAME} 看介紹、截圖與玩家留言，點「開始玩」直接進入遊戲。`;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** 把結構化資料安全地塞進 <script type="application/ld+json"> */
export function jsonLdHtml(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}
