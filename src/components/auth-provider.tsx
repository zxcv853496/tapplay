"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getVisitorId, isBot } from "@/lib/visitor";
import type { Profile } from "@/lib/types";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  isGuest: boolean;
  loading: boolean;
  /** 沒有 session 時自動建立遊客身分，回傳 user id */
  ensureSession: () => Promise<string>;
  updateNickname: (nickname: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = getBrowserSupabase();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const pending = useRef<Promise<string> | null>(null);

  const loadProfile = useCallback(
    async (uid: string) => {
      const { data } = await supabase.from("profiles").select("id, nickname, avatar_seed").eq("id", uid).maybeSingle();
      setProfile(data);
    },
    [supabase],
  );

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) loadProfile(data.user.id);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) loadProfile(session.user.id);
      else setProfile(null);
    });
    // Google 登入／綁定回來後的狀態：失敗提示，或已是會員時改成直接登入
    const url = new URL(window.location.href);
    const retry = url.searchParams.get("auth_retry");
    const failed = url.searchParams.get("auth_error");
    if (retry || failed) {
      url.searchParams.delete("auth_retry");
      url.searchParams.delete("auth_error");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      if (retry === "google") {
        toast.info("這個 Google 帳號已經是會員，改為直接登入（遊客時的紀錄不會合併）");
        supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${url.origin}/auth/callback?next=${encodeURIComponent(url.pathname)}` },
        });
      } else {
        toast.error("Google 登入沒有完成，請再試一次");
      }
    }
    // 每日不重複訪客（爬蟲不算）
    if (!isBot()) supabase.rpc("record_visit", { p_visitor_id: getVisitorId() }).then(() => {});
    return () => sub.subscription.unsubscribe();
  }, [supabase, loadProfile]);

  const ensureSession = useCallback(async () => {
    if (user) return user.id;
    if (!pending.current) {
      pending.current = (async () => {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error || !data.user) {
          pending.current = null;
          throw error ?? new Error("無法建立遊客身分");
        }
        setUser(data.user);
        await loadProfile(data.user.id);
        return data.user.id;
      })();
    }
    return pending.current;
  }, [user, supabase, loadProfile]);

  const updateNickname = useCallback(
    async (nickname: string) => {
      const uid = await ensureSession();
      const { error } = await supabase.from("profiles").update({ nickname }).eq("id", uid);
      if (error) throw error;
      await loadProfile(uid);
    },
    [ensureSession, supabase, loadProfile],
  );

  const signInWithGoogle = useCallback(async () => {
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(window.location.pathname)}`;
    if (user?.is_anonymous) {
      // 遊客綁定 Google：保留同一個 user id，留言與喜歡自動帶過去
      // 若這個 Google 帳號已經是會員，Supabase 會帶 identity_already_exists 回到 /auth/callback，再改成直接登入
      const { error } = await supabase.auth.linkIdentity({ provider: "google", options: { redirectTo } });
      if (error) throw error;
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) throw error;
  }, [user, supabase]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    pending.current = null;
  }, [supabase]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      profile,
      isGuest: !user || !!user.is_anonymous,
      loading,
      ensureSession,
      updateNickname,
      signInWithGoogle,
      signOut,
    }),
    [user, profile, loading, ensureSession, updateNickname, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
