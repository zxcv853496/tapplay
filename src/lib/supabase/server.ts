import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

/** 公開資料用：不讀 cookie，頁面可以被快取（ISR）。 */
export function getPublicSupabase() {
  return createClient(URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** 需要使用者身分時用（/admin、OAuth callback）。 */
export async function getSessionSupabase() {
  // Supabase 讀 session 時會用 Date.now()；預先載入（prefetch）階段 cookies() 不會擋下，要用 io() 延到真正請求時才執行
  await io();
  const cookieStore = await cookies();
  return createServerClient(URL, KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // 在 Server Component 內無法寫 cookie，交給 proxy 刷新
        }
      },
    },
  });
}
