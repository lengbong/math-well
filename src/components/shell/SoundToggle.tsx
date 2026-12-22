"use client";
import { saveSoundSettings, sfx, useSoundSettings } from "@/lib/sound";

/** 내비의 소리 켬/끔 단추. 음량은 "내 기록"에서 고른다. 폭 430px 미만에서는 자리가 없어 숨기고, "내 기록"의 소리 설정을 쓴다. */
export function SoundToggle() {
  const { on } = useSoundSettings();
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "소리 끄기" : "소리 켜기"}
      title={on ? "소리 끄기" : "소리 켜기"}
      onClick={() => {
        saveSoundSettings({ on: !on });
        if (!on) sfx.preview();
      }}
      className={`relative hidden size-8 shrink-0 place-items-center min-[430px]:grid pointer-coarse:after:absolute pointer-coarse:after:-inset-[7px] rounded-full border border-line bg-surface transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand ${
        on ? "text-brand-deep" : "text-ink-faint"
      }`}
    >
      {/* 소리굽쇠 대신 배음: 켜져 있으면 물결 셋(1·2·3배음), 꺼져 있으면 잔잔한 선 */}
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        {on ? (
          <>
            <path d="M3 7c3-4 6 4 9 0s6 4 9 0" />
            <path d="M3 12c1.5-3 3 3 4.5 0s3 3 4.5 0 3 3 4.5 0 3 3 4.5 0" />
            <path d="M3 17c1-2.4 2 2.4 3 0s2 2.4 3 0 2 2.4 3 0 2 2.4 3 0 2 2.4 3 0 2 2.4 3 0" />
          </>
        ) : (
          <>
            <path d="M3 12h18" />
            <path d="M5 5l14 14" />
          </>
        )}
      </svg>
    </button>
  );
}
