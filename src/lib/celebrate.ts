/**
 * 레벨 업 축하. 기록(store)을 지켜보는 것은 SoundBridge 한 곳뿐이다 — 거기서 레벨이 오른 것을 알아채면
 * 소리를 내고 여기에 알린다(announceLevelUp). 화면(LevelUpCelebration)은 이 작은 저장소만 지켜본다.
 * 레벨·xp는 저장하지 않고, 알림은 화면에서 잠깐 보였다 사라진다(새로 고치면 없다).
 */
import { create } from "zustand";
import { levelOf } from "@/lib/progress/store";

/** 한 번의 풀이로 얻을 수 있는 xp는 이보다 작다. 더 크게 뛰면 기록 가져오기라서 축하하지 않는다. */
export const MAX_GAIN = 60;

/** 축하하지 않을 변화: xp가 줄었거나(초기화) 한 번에 너무 크게 뛰었다(기록 가져오기) */
export const isQuietJump = (prev: number, next: number): boolean => next < prev || next - prev > MAX_GAIN;

/** xp가 prev → next로 한 번 바뀌어 새로 오른 레벨. 오르지 않았거나 축하하지 않을 변화면 null */
export function levelUpTo(prev: number, next: number): number | null {
  if (next <= prev || isQuietJump(prev, next)) return null;
  const level = levelOf(next).level;
  return level > levelOf(prev).level ? level : null;
}

/* ───────── 알림 ───────── */

/** 화면에 보이는 시간(ms). 마우스를 올리거나 단추에 초점이 있으면 기다린다 */
export const LEVEL_UP_SHOW_MS = 4500;
/** 사라지는 움직임 시간(ms) */
export const LEVEL_UP_LEAVE_MS = 220;

export interface LevelUpNote {
  level: number;
  /** 알림마다 새 번호(같은 레벨을 다시 알려도 새 알림이 되게) */
  seq: number;
  /** 사라지는 중 */
  leaving: boolean;
}

export const useCelebration = create<{ levelUp: LevelUpNote | null }>()(() => ({ levelUp: null }));

let seq = 0;

/** 레벨이 올랐다고 알린다(SoundBridge만 부른다). 앞 알림이 보이는 중이면 새 레벨로 바꿔 다시 센다 */
export function announceLevelUp(level: number): void {
  useCelebration.setState({ levelUp: { level, seq: ++seq, leaving: false } });
}

/** 알림을 닫는다. seq를 주면 그 알림일 때만(사이에 새 알림이 왔으면 그대로 둔다) */
export function dismissLevelUp(which?: number): void {
  const cur = useCelebration.getState().levelUp;
  if (!cur || cur.leaving || (which !== undefined && cur.seq !== which)) return;
  useCelebration.setState({ levelUp: { ...cur, leaving: true } });
  setTimeout(() => {
    if (useCelebration.getState().levelUp?.seq === cur.seq) useCelebration.setState({ levelUp: null });
  }, LEVEL_UP_LEAVE_MS);
}
