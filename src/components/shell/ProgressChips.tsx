"use client";
import Link from "next/link";
import { levelOf, streakOf, useProgress, useProgressReady } from "@/lib/progress/store";
import { FlameIcon, LevelIcon } from "./icons";

/** 내비의 레벨·연속일 칩. 기록을 읽기 전에는 같은 크기의 빈 자리만 둔다. */
export function ProgressChips() {
  const ready = useProgressReady();
  const xp = useProgress((s) => s.xp);
  const days = useProgress((s) => s.days);

  if (!ready) return <div className="h-8 w-32" aria-hidden />;

  const { level, into, span } = levelOf(xp);
  const streak = streakOf(days);
  const pct = Math.round((into / span) * 100);

  return (
    <Link
      href="/me"
      className="flex items-center gap-1.5 rounded-full text-sm"
      aria-label={`레벨 ${level}, 다음 레벨까지 ${pct}%, 연속 학습 ${streak}일. 내 기록 보기`}
    >
      <span className="flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-2.5 font-semibold text-brand-deep">
        <LevelIcon className="h-3.5 w-3.5" />
        Lv.{level}
        <span className="ml-1 hidden h-1.5 w-10 overflow-hidden rounded-full bg-sunken sm:block" aria-hidden>
          <span className="block h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
        </span>
      </span>
      <span
        className={`flex h-8 items-center gap-1 rounded-full border px-2.5 font-semibold ${
          streak > 0 ? "border-gold-soft bg-gold-soft text-gold" : "border-line bg-surface text-ink-faint"
        }`}
      >
        <FlameIcon className="h-3.5 w-3.5" />
        {streak}일
      </span>
    </Link>
  );
}
