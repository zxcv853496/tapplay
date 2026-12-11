import { NextResponse, type NextRequest } from "next/server";
import { getSessionSupabase } from "@/lib/supabase/server";

/** Google 登入／綁定完成後回到這裡，用 code 換 session */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/";
  // 只允許站內路徑，避免開放式重新導向
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  const withParam = (param: string) => `${origin}${next}${next.includes("?") ? "&" : "?"}${param}`;

  // 遊客綁定 Google 時，這個 Google 帳號已經是會員：回原頁改成直接登入
  if (searchParams.get("error_code") === "identity_already_exists") {
    return NextResponse.redirect(withParam("auth_retry=google"));
  }

  if (code) {
    const supabase = await getSessionSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(withParam("auth_error=1"));
}
