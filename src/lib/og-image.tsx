import "server-only";

import { ImageResponse } from "next/og";
import sharp from "sharp";
import { loadNotoTC } from "@/lib/og-font";
import { absoluteUrl } from "@/lib/seo";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/jpeg";

/**
 * 讀封面並轉成 JPEG。ImageResponse 只收絕對網址，資料庫存的封面是站內相對路徑，
 * 所以先補成完整網址、自己抓下來；抓不到就回傳 null，分享圖改用漸層底，不要整張壞掉。
 */
async function loadCover(url: string): Promise<string | null> {
  try {
    const res = await fetch(absoluteUrl(url), { signal: AbortSignal.timeout(5_000) });
    if (!res.ok) return null;
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover" })
      .jpeg({ quality: 80 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** 全站共用的分享圖版型 */
export async function renderOgImage({ title, summary, cta, cover }: { title: string; summary: string; cta: string; cover?: string | null }) {
  const label = "TapPlay 點了就玩";
  const text = summary.length > 60 ? `${summary.slice(0, 59)}…` : summary;
  const [font, image] = await Promise.all([loadNotoTC(title + text + label + cta), cover ? loadCover(cover) : null]);

  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", backgroundImage: "linear-gradient(135deg, #4c1d95 0%, #0f172a 55%, #0c4a6e 100%)", color: "#F8FAFC", fontFamily: "NotoTC" }}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover" }} />
        )}
        {image && (
          // 下方加深，讓文字在任何截圖上都看得清楚
          <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(to top, rgba(2,6,23,0.92) 0%, rgba(2,6,23,0.68) 55%, rgba(2,6,23,0) 100%)" }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 64, width: "100%", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 28, color: "#22C55E" }}>{label}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 32, color: "#CBD5E1" }}>{text}</div>
          <div style={{ display: "flex", marginTop: 16 }}>
            <div style={{ display: "flex", background: "#22C55E", color: "#0F172A", fontSize: 30, fontWeight: 700, padding: "12px 32px", borderRadius: 12 }}>{cta}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font ? [{ name: "NotoTC", data: font, weight: 700, style: "normal" }] : [],
    },
  );
  // 有截圖的 PNG 會到 1.5MB 以上，轉成 JPEG 讓 LINE、Threads 抓得快
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 85 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": OG_CONTENT_TYPE,
      // 產一張要一兩秒，讓 CDN 留著；封面或字型沒抓到時只留一下子，下次再試
      "Cache-Control": font && (image || !cover) ? "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" : "public, max-age=60",
    },
  });
}
