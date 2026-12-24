import { getGame } from "@/lib/data";
import { SITE_TAGLINE } from "@/lib/format";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "TapPlay 遊戲分享圖";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = await getGame(slug);
  return renderOgImage({
    title: game?.title ?? "TapPlay",
    summary: game?.summary ?? SITE_TAGLINE,
    cta: "開始玩",
    cover: game?.cover_url,
  });
}
