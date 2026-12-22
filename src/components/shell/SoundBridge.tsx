"use client";
/**
 * 화면 어디에도 속하지 않는 소리를 맡는다(그리는 것은 없다).
 * - 첫 터치·키 입력에 브라우저의 소리 잠금을 푼다.
 * - 화면을 옮길 때 짧은 소리.
 * - 기록(store)을 지켜보다가 레벨이 오르거나 배지가 새로 생기면 축하 소리.
 *   레벨이 오르면 축하 알림(LevelUpCelebration)에도 알린다 — 기록을 지켜보는 곳은 여기 하나다.
 */
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CONCEPTS } from "@/content/concepts";
import { computeBadges } from "@/lib/badges";
import { announceLevelUp, isQuietJump, levelUpTo } from "@/lib/celebrate";
import { isFromElsewhere, useProgress, useProgressReady, type ProgressData } from "@/lib/progress/store";
import { sfx, unlockSound } from "@/lib/sound";

const earnedCount = ({ version, concepts, xp, days, widgetsTried, tutorAsks }: ProgressData = useProgress.getState()) => {
  return computeBadges({ version, concepts, xp, days, widgetsTried, tutorAsks }, CONCEPTS).filter((b) => b.earned).length;
};

export function SoundBridge() {
  const pathname = usePathname();
  const ready = useProgressReady();
  const first = useRef(true);

  useEffect(() => {
    const unlock = () => unlockSound();
    window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
    window.addEventListener("keydown", unlock, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (first.current) first.current = false;
    else sfx.nav();
  }, [pathname]);

  useEffect(() => {
    if (!ready) return;
    let xp = useProgress.getState().xp;
    let badges = earnedCount();
    let timer: ReturnType<typeof setTimeout> | null = null;
    // 한 박자 안에 기록이 여러 번 바뀔 수 있다(단계를 마치며 바로 익힘까지) — 그 사이에 오른 레벨을 모아 둔다
    let leveled: number | null = null;
    let quiet = false;
    const unsub = useProgress.subscribe((s, prev) => {
      // 다른 탭에서 한 것은 그 탭이 이미 축하했다. 여기서는 세어 두기만 한다.
      if (isFromElsewhere()) {
        xp = s.xp;
        badges += earnedCount(s) - earnedCount(prev);
        return;
      }
      // xp가 그대로여도 배지는 생길 수 있어서(실험실 도구, 튜터 질문 수) 바뀔 때마다 살핀다
      const up = levelUpTo(xp, s.xp);
      if (up) leveled = Math.max(leveled ?? 0, up);
      if (isQuietJump(xp, s.xp)) quiet = true;
      xp = s.xp;
      // 정답·단계 소리가 먼저 나가도록 한 박자 뒤에 살핀다
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        const now = earnedCount();
        if (leveled && !quiet) {
          sfx.levelUp();
          announceLevelUp(leveled);
        }
        if (!quiet && now > badges) sfx.badge();
        badges = now;
        leveled = null;
        quiet = false;
      }, 60);
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [ready]);

  return null;
}
