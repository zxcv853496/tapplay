import type { Metadata } from "next";
import { CONTACT_EMAIL, ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "聯絡我們" };

export default function ContactPage() {
  return (
    <ProsePage title="聯絡我們">
      <p>推薦遊戲、回報網址失效、遊戲作者申請下架或修改介紹，都歡迎來信。</p>
      {CONTACT_EMAIL ? (
        <p>
          信箱：<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      ) : (
        <p className="text-muted-foreground">聯絡信箱設定中。</p>
      )}
      <p>來信請附上遊戲名稱與網址，我們會盡快回覆。</p>
    </ProsePage>
  );
}
