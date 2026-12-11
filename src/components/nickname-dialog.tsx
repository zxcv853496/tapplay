"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function NicknameDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        {/* DialogContent 關閉時會卸載，每次打開都重新帶入目前暱稱 */}
        <NicknameForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function NicknameForm({ onDone }: { onDone: () => void }) {
  const { profile, updateNickname } = useAuth();
  const [value, setValue] = useState(profile?.nickname ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = value.trim();
    if (!name) return setError("請輸入暱稱");
    if (name.length > 20) return setError("暱稱最多 20 個字");
    setSaving(true);
    try {
      await updateNickname(name);
      toast.success("暱稱已更新");
      onDone();
    } catch {
      setError("儲存失敗，請稍後再試");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>設定暱稱</DialogTitle>
        <DialogDescription>留言時會顯示這個名字。不用登入也能設定。</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <label htmlFor="nickname" className="text-sm font-medium">
          暱稱
        </label>
        <Input
          id="nickname"
          value={value}
          maxLength={20}
          autoComplete="nickname"
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "nickname-error" : undefined}
        />
        {error && (
          <p id="nickname-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button type="submit" disabled={saving}>
          {saving ? "儲存中…" : "儲存"}
        </Button>
      </DialogFooter>
    </form>
  );
}
