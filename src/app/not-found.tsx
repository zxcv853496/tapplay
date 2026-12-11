import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-6xl font-bold tracking-tight text-muted-foreground">404</p>
      <h1 className="text-xl font-semibold">找不到這個頁面</h1>
      <p className="text-muted-foreground">網址可能打錯了，或這款遊戲已經下架。</p>
      <Button asChild>
        <Link href="/">回首頁找遊戲</Link>
      </Button>
    </div>
  );
}
