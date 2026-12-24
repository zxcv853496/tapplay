import { getAllGames, getCategories, rankGames } from "@/lib/data";
import { SITE_TAGLINE } from "@/lib/format";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";
import { withGameSuffix } from "@/lib/seo";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "TapPlay 遊戲分類分享圖";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, games] = await Promise.all([getCategories(), getAllGames()]);
  const cat = categories.find((c) => c.slug === slug);
  const list = cat ? games.filter((g) => g.categories.some((c) => c.id === cat.id)) : [];
  return renderOgImage({
    title: cat ? `${withGameSuffix(cat.name)}推薦` : "TapPlay",
    summary: cat ? `${cat.tagline ? `${cat.tagline}。` : ""}收錄 ${list.length} 款，免下載直接玩。` : SITE_TAGLINE,
    cta: "看推薦",
    cover: rankGames(list, "all").find((g) => g.cover_url)?.cover_url,
  });
}
