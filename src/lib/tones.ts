/**
 * 遊戲與分類的識別色。依 slug 算出固定的色調，同一款遊戲／分類在全站顏色一致。
 * 避開綠色：綠色保留給「開始玩」按鈕（品牌色）。
 * class 字串要完整寫出來，Tailwind 才掃得到。
 */
export interface Tone {
  /** 封面佔位圖：鮮豔漸層，白字 */
  cover: string;
  /** 淺底＋深字的小標籤（亮暗模式都可讀） */
  soft: string;
  /** 色點、標題前的色塊 */
  solid: string;
  /** Hero 右側的淡色漸層 */
  wash: string;
}

export const TONES: Tone[] = [
  {
    cover: "from-violet-500 via-purple-500 to-fuchsia-500 dark:from-violet-700 dark:via-purple-700 dark:to-fuchsia-700",
    soft: "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200",
    solid: "bg-violet-500",
    wash: "from-violet-100/80 to-card dark:from-violet-500/15 dark:to-card",
  },
  {
    cover: "from-sky-400 via-blue-500 to-indigo-500 dark:from-sky-700 dark:via-blue-700 dark:to-indigo-700",
    soft: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200",
    solid: "bg-sky-500",
    wash: "from-sky-100/80 to-card dark:from-sky-500/15 dark:to-card",
  },
  {
    cover: "from-amber-400 via-orange-500 to-rose-500 dark:from-amber-600 dark:via-orange-700 dark:to-rose-700",
    soft: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
    solid: "bg-amber-500",
    wash: "from-amber-100/80 to-card dark:from-amber-500/15 dark:to-card",
  },
  {
    cover: "from-rose-400 via-pink-500 to-fuchsia-600 dark:from-rose-700 dark:via-pink-700 dark:to-fuchsia-800",
    soft: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
    solid: "bg-rose-500",
    wash: "from-rose-100/80 to-card dark:from-rose-500/15 dark:to-card",
  },
  {
    cover: "from-cyan-400 via-sky-500 to-blue-600 dark:from-cyan-700 dark:via-sky-700 dark:to-blue-800",
    soft: "bg-cyan-100 text-cyan-900 dark:bg-cyan-500/20 dark:text-cyan-200",
    solid: "bg-cyan-500",
    wash: "from-cyan-100/80 to-card dark:from-cyan-500/15 dark:to-card",
  },
  {
    cover: "from-indigo-500 via-violet-500 to-pink-500 dark:from-indigo-700 dark:via-violet-700 dark:to-pink-700",
    soft: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200",
    solid: "bg-indigo-500",
    wash: "from-indigo-100/80 to-card dark:from-indigo-500/15 dark:to-card",
  },
];

export function toneFor(key: string): Tone {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
}

/** 遊戲標章顏色：實心底白字，在封面上也看得清楚 */
export const BADGE_CLASS = {
  hot: "bg-rose-600 text-white",
  update: "bg-violet-600 text-white",
  new: "bg-sky-600 text-white",
} as const;

/** 分類用 id 依序配色，前 6 個分類一定不撞色 */
export function toneForCategory(category: { id: number }): Tone {
  return TONES[(((category.id - 1) % TONES.length) + TONES.length) % TONES.length];
}
