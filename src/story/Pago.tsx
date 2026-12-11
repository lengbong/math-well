/** (임시 구현 — story kit가 진짜 그림으로 바꾼다) 길잡이 두더지 '파고' */
import type { Mood, Pose } from "@/content/types";

export function Pago({ size = 48, className, label }: { mood?: Mood; pose?: Pose; size?: number; className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle cx="20" cy="22" r="15" fill="#8a6a52" />
      <path d="M8 18a12 12 0 0 1 24 0Z" fill="var(--color-brand)" />
      <circle cx="20" cy="11" r="3" fill="#fbbf24" />
      <circle cx="15" cy="22" r="1.6" fill="var(--color-ink)" />
      <circle cx="25" cy="22" r="1.6" fill="var(--color-ink)" />
      <ellipse cx="20" cy="27" rx="3" ry="2" fill="#e07a7a" />
    </svg>
  );
}
