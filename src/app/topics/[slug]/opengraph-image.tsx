import { getAllGames } from "@/lib/data";
import { SITE_TAGLINE } from "@/lib/format";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";
import { TOPICS, topicGames } from "@/lib/topics";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "TapPlay 主題推薦分享圖";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  const list = topic ? topicGames(topic, await getAllGames()) : [];
  return renderOgImage({
    title: topic?.name ?? "TapPlay",
    summary: topic ? `整理 ${list.length} 款，免下載，打開瀏覽器就能玩。` : SITE_TAGLINE,
    cta: "看推薦",
    cover: list.find((g) => g.cover_url)?.cover_url,
  });
}
