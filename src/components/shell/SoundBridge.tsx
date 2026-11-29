"use client";
/**
 * 화면 어디에도 속하지 않는 소리를 맡는다(그리는 것은 없다).
 * - 첫 터치·키 입력에 브라우저의 소리 잠금을 푼다.
 * - 화면을 옮길 때 짧은 소리.
 * - 기록(store)을 지켜보다가 레벨이 오르거나 배지가 새로 생기면 축하 소리.
 */
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CONCEPTS } from "@/content/concepts";
import { computeBadges } from "@/lib/badges";
import { levelOf, useProgress, useProgressReady } from "@/lib/progress/store";
import { sfx, unlockSound } from "@/lib/sound";

const earnedCount = () => {
  const { version, concepts, xp, days, widgetsTried, tutorAsks } = useProgress.getState();
  return computeBadges({ version, concepts, xp, days, widgetsTried, tutorAsks }, CONCEPTS).filter((b) => b.earned).length;
};

/** 한 번의 풀이로 얻을 수 있는 xp는 이보다 작다. 더 크게 뛰면 기록 가져오기라서 축하하지 않는다. */
const MAX_GAIN = 60;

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
    const unsub = useProgress.subscribe((s) => {
      // xp가 그대로여도 배지는 생길 수 있어서(실험실 도구, 튜터 질문 수) 바뀔 때마다 살핀다
      const gain = s.xp - xp;
      const levelUp = gain > 0 && gain <= MAX_GAIN && levelOf(s.xp).level > levelOf(xp).level;
      const quiet = gain < 0 || gain > MAX_GAIN;
      xp = s.xp;
      // 정답·단계 소리가 먼저 나가도록 한 박자 뒤에 살핀다
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        const now = earnedCount();
        if (levelUp) sfx.levelUp();
        if (!quiet && now > badges) sfx.badge();
        badges = now;
      }, 60);
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [ready]);

  return null;
}
