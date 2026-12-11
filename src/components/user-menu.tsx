"use client";

import { useState } from "react";
import { LogIn, LogOut, Pencil } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NicknameDialog } from "@/components/nickname-dialog";

export function UserMenu() {
  const { user, profile, isGuest, signInWithGoogle, signOut } = useAuth();
  const [editing, setEditing] = useState(false);

  const google = async () => {
    try {
      await signInWithGoogle();
    } catch {
      toast.error("Google 登入目前無法使用，請稍後再試");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-11 rounded-full" aria-label="帳號選單">
            {profile ? (
              <UserAvatar nickname={profile.nickname} seed={profile.avatar_seed} size={32} />
            ) : (
              <UserAvatar nickname="?" seed="guest" size={32} />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <div className="truncate text-sm font-medium">{profile?.nickname ?? "還沒有暱稱"}</div>
            <div className="text-xs text-muted-foreground">
              {isGuest ? "遊客身分只存在這個瀏覽器" : user?.email}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setEditing(true)}>
            <Pencil aria-hidden="true" />
            {profile ? "修改暱稱" : "設定暱稱"}
          </DropdownMenuItem>
          {isGuest ? (
            <DropdownMenuItem onSelect={google}>
              <LogIn aria-hidden="true" />
              用 Google 登入，跨裝置保存
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => signOut()}>
              <LogOut aria-hidden="true" />
              登出
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <NicknameDialog open={editing} onOpenChange={setEditing} />
    </>
  );
}
