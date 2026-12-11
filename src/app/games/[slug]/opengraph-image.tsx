import { ImageResponse } from "next/og";
import { getGame } from "@/lib/data";
import { loadNotoTC } from "@/lib/og-font";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "TapPlay 遊戲分享圖";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = await getGame(slug);
  const title = game?.title ?? "TapPlay";
  const summary = (game?.summary ?? "點了就玩的網頁遊戲導覽").slice(0, 60);
  const label = "TapPlay 點了就玩";
  const font = await loadNotoTC(title + summary + label + "開始玩");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#020617", color: "#F8FAFC", fontFamily: "NotoTC" }}>
        {game?.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={game.cover_url} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover", opacity: 0.45 }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 64, width: "100%", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 28, color: "#22C55E" }}>{label}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 32, color: "#CBD5E1" }}>{summary}</div>
          <div style={{ display: "flex", marginTop: 16 }}>
            <div style={{ display: "flex", background: "#22C55E", color: "#0F172A", fontSize: 30, fontWeight: 700, padding: "12px 32px", borderRadius: 12 }}>開始玩</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "NotoTC", data: font, weight: 700, style: "normal" }] : [] },
  );
}
