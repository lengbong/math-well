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

/**
 * 개념을 익힌 순간의 알림(레슨 화면이 부른다). 익힘 구역은 페이지 맨 아래라 그 순간 화면 밖이어서,
 * 레벨 알림 자리에 "익혔어요 · 도감 보기 · 다음 개념"을 띄운다. 익히면 xp가 크게 늘어 레벨도 자주 오르는데,
 * 그때는 알림을 둘 띄우지 않고 이 알림에 새 레벨을 함께 적는다.
 */
export interface MasteryNote {
  conceptId: string;
  title: string;
  /** 한 장 정리 카드가 있어 도감으로 이을 수 있는지 */
  hasCard: boolean;
  /** 이 개념을 딛고 올라가는 다음 개념(없으면 지도로) */
  next: { id: string; title: string } | null;
  /** 같은 순간에 오른 레벨 */
  level: number | null;
  seq: number;
  leaving: boolean;
}

/** 익힘 알림이 보이는 시간(ms) — 단추가 있어 레벨 알림보다 길다. 마우스·초점이 있으면 기다린다 */
export const MASTERY_SHOW_MS = 9000;

export const useCelebration = create<{ levelUp: LevelUpNote | null; mastery: MasteryNote | null }>()(() => ({
  levelUp: null,
  mastery: null,
}));

let seq = 0;

/** 레벨이 올랐다고 알린다(SoundBridge만 부른다). 앞 알림이 보이는 중이면 새 레벨로 바꿔 다시 센다.
 *  익힘 알림이 보이는 중이면 따로 띄우지 않고 그 알림에 레벨을 적는다. */
export function announceLevelUp(level: number): void {
  const m = useCelebration.getState().mastery;
  if (m && !m.leaving) {
    useCelebration.setState({ mastery: { ...m, level: Math.max(m.level ?? 0, level) } });
    return;
  }
  useCelebration.setState({ levelUp: { level, seq: ++seq, leaving: false } });
}

/** 개념을 익혔다고 알린다. 막 뜬 레벨 알림이 있으면 거두고 그 레벨을 이 알림에 함께 적는다 */
export function announceMastery(note: Omit<MasteryNote, "seq" | "leaving" | "level">): void {
  const up = useCelebration.getState().levelUp;
  const level = up && !up.leaving ? up.level : null;
  useCelebration.setState({ mastery: { ...note, level, seq: ++seq, leaving: false }, levelUp: level ? null : up });
}

/** 익힘 알림을 닫는다. seq를 주면 그 알림일 때만 */
export function dismissMastery(which?: number): void {
  const cur = useCelebration.getState().mastery;
  if (!cur || cur.leaving || (which !== undefined && cur.seq !== which)) return;
  useCelebration.setState({ mastery: { ...cur, leaving: true } });
  setTimeout(() => {
    if (useCelebration.getState().mastery?.seq === cur.seq) useCelebration.setState({ mastery: null });
  }, LEVEL_UP_LEAVE_MS);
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
