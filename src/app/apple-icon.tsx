import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** 加到 iPhone 主畫面時的圖示：品牌綠底、白色 T（與導覽列標誌一致） */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#047857" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M18 18h28v8H36v22h-8V26H18z" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
