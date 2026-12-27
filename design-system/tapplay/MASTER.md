# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** TapPlay
**Generated:** 2026-12-11 13:09:02
**Category:** Directory / Listing Site
**Design Dials:** Variance 3/10 (Centered / Minimal) | Motion 3/10 (Subtle)

---

## Global Rules

### Color Palette

> 2026-12-11 改版：使用者覺得首頁「太白、沒什麼顏色」，取消「品牌綠只用在開始玩按鈕」的限制，
> 改成「中性底色＋遊戲／分類識別色」。實際數值以 `src/app/globals.css` 與 `src/lib/tones.ts` 為準。

**基底（中性，維持瑞士風的乾淨版面）**

| Role | Light | Dark | CSS Variable |
|------|-------|------|--------------|
| Background | `#F8FAFC` | `#020617` | `--background` |
| Foreground | `#0F172A` | `#F8FAFC` | `--foreground` |
| Card | `#FFFFFF` | `#0E1223` | `--card` |
| Muted | `#F1F5F9` | `#1A1E2F` | `--muted` |
| Muted Foreground | `#475569` | `#94A3B8` | `--muted-foreground` |
| Border | `#E2E8F0` | `#334155` | `--border` |
| Destructive | `#DC2626` | `#EF4444` | `--destructive` |

**品牌綠（主要行動）**：亮 `#047857`、深 `#22C55E`（`--brand`）。
只用在「開始玩／看介紹」這類主要按鈕、焦點框、輪播目前頁的指示條。其他裝飾色都不用綠色，讓綠色永遠代表「按這裡玩」。

**識別色（`src/lib/tones.ts`）**：6 組色調 violet、sky、amber、rose、cyan、indigo。
遊戲用 `toneFor(slug)` 雜湊固定分配；分類用 `toneForCategory(category)` 依 id 依序分配（前 6 個分類不撞色）。
同一款遊戲、同一個分類在全站顏色一致。每組提供：
- `cover`：沒有封面時的佔位圖漸層（白字標題＋淡淡的手把圖示），深色模式用 700 階降低亮度。
- `soft`：分類小標籤，淺底深字（深色模式用 20% 透明底＋200 階文字），對比 ≥ 4.5:1。
- `solid`：分類色點、區塊標題前的色條。
- `wash`：Hero 右側資訊區的淡色漸層。

**遊戲標章（實心底白字）**：熱門推薦 rose-600、重大更新 violet-600、新上架 sky-600。
**排行名次**：第 1 金 amber-400、第 2 銀 slate-200、第 3 銅 orange-300，其他維持中性。
**首頁頂部光暈**：紫＋藍（＋極淡玫瑰）放射漸層，透明度 ≤ 0.22，只在首頁頂端 520px。
**區塊標題圖示**：本週熱門＝琥珀→玫瑰漸層火焰方塊；玩家在聊＝紫→藍漸層對話方塊；最近玩過＝天藍→靛漸層時鐘方塊；新上架遊戲＝青→藍漸層星光方塊；分類＝分類色直條。

**規則**
- ✅ 顏色用來區分「是哪款遊戲／哪個分類」，不要無意義地塗色；大面積底色仍是中性。
- ✅ 新增顏色一律加到 `tones.ts`，class 字串要完整寫出（Tailwind 才掃得到）。
- ✅ 有真實封面後，封面圖取代漸層佔位，其他識別色保留。
- ❌ 不要在按鈕以外的地方用綠色；不要讓文字直接放在鮮豔漸層上而沒有足夠字級（佔位圖標題是裝飾，`aria-hidden`）。

### Typography

- **Heading Font:** Inter
- **Body Font:** Inter
- **Mood:** minimal, clean, swiss, functional, neutral, professional
- **Google Fonts:** [Inter + Inter](https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
```

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #D97706;
  color: #000000;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #064E3B;
  border: 2px solid #059669;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #ECFDF5;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #059669;
  outline: none;
  box-shadow: 0 0 0 3px #05966920;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Minimalism & Swiss Style（中性版面＋遊戲識別色）

**Keywords:** Clean, simple, spacious, functional, white space, high contrast, geometric, sans-serif, grid-based, essential

**Best For:** Enterprise apps, dashboards, documentation sites, SaaS platforms, professional tools

**Key Effects:** Subtle hover (200-250ms), smooth transitions, sharp shadows if any, clear type hierarchy, fast loading

### Page Pattern

**首頁版面（2026-12-11 改版，原創排版，不沿用參考站的「跑馬燈＋輪播＋一列列橫向捲動」）**

1. **開場**：大標「今天想玩什麼？」＋收錄數量一句話＋彩色分類膠囊（手機橫向滑動、桌機換行）。
   - **最近玩過**（只有玩過遊戲的人看得到，2026-12-23）：開場下方最多 4 款，小縮圖＋名稱＋多久前玩，點了直接開遊戲。紀錄存在瀏覽器 localStorage（`src/lib/recent-plays.ts`），第一次來的人整塊不顯示。
2. **精選＋排行並排**（lg 以上 2:1）：左邊「精選大圖」（《匹克衝衝》固定第一，其餘依本週熱門名次）滿版封面、文字疊在下方深色漸層上，自動輪播（滑過／聚焦／減少動態時停止，有上一個／下一個與點點）；右邊「本週熱門」前 5 名清單（金銀銅名次、縮圖、分類色點、喜歡數）。
3. **新上架遊戲**（2026-12-23）：精選＋排行下方，一排最多 5 款卡片，最新的在前。規則與「新上架」標籤相同（14 天內、不含開站批次），沒有符合的就整塊不顯示。
4. **玩家在聊**：最新 4 則留言做成留言牆卡片（頭像、暱稱、時間、內容、「在某遊戲留言」連結到 `#comments`）。
5. **分類區塊**：分類色直條標題＋分類色「全部 N 款」膠囊＋卡片網格（2/3/4/5 欄，每區最多 5 款，不用橫向捲動）。

其他頁（排行、分類、遊戲介紹）沿用同一套卡片與識別色。

---

## Motion

**Scroll Reveal** (Subtle) — Trigger: scroll (viewport enter) | Duration: 300-400ms | Easing: `power1.out`

```js
gsap.from(el, { opacity: 0, y: 12, duration: 0.35, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
```

**Framework notes:** Requires the ScrollTrigger plugin registered once via gsap.registerPlugin(ScrollTrigger); Use matchMedia('(prefers-reduced-motion: reduce)') to skip non-essential motion and render the final state immediately

- ✅ Keep the y offset small (8-16px) so it reads as a fade, not a slide
- ❌ Don't reveal below-the-fold content needed for SEO/crawlers as invisible-by-default without a no-JS fallback
- ⚡ toggleActions 'play none none reverse' avoids re-triggering on every scroll direction change

---

## Anti-Patterns (Do NOT Use)

- ❌ No trust cues
- ❌ Text-heavy cards
- ❌ hidden filters

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile

---

## 專案決議（覆寫上方的自動產生值）

> 2026-12-11 與使用者確認。實際色票以 `src/app/globals.css` 為準。

- 風格：Minimalism & Swiss Style，亮色與深色都支援，預設跟隨系統，可手動切換。
- 亮色：背景 `#F8FAFC`、文字 `#0F172A`、卡片 `#FFFFFF`、邊框 `#E2E8F0`、次要文字 `#475569`。
- 深色：背景 `#020617`、文字 `#F8FAFC`、卡片 `#0E1223`、邊框 `#334155`、次要文字 `#94A3B8`（來自 skill 的 dark 搜尋結果）。
- 品牌綠只用在「開始玩」CTA 與重點：亮色 `#047857`（白字，對比 5.5:1；skill 原值 `#059669` 配白字只有 3.8:1，不合格），深色 `#22C55E`（深色字）。
- 字型：Inter（拉丁字）＋ Noto Sans TC（中文），不用 skill 建議的 Playfair（無中文字）。
- 圖示一律用 lucide-react SVG，不用 emoji。
