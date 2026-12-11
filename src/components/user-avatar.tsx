import { avatarHue } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({
  nickname,
  seed,
  size = 32,
  className,
}: {
  nickname: string;
  seed: string;
  size?: number;
  className?: string;
}) {
  const hue = avatarHue(seed);
  const initial = nickname.replace(/^訪客#/, "").charAt(0) || "?";
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-medium select-none", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `hsl(${hue} 70% 88%)`,
        color: `hsl(${hue} 60% 25%)`,
      }}
    >
      {initial}
    </span>
  );
}
