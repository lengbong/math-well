/**
 * 복습 일정과 오답 노트를 기록에서 계산하는 순수 함수들(React·저장소에 의존하지 않음).
 * 기록 형식은 src/lib/progress/store.ts의 ConceptProgress.qs / .review.
 */
import type { ConceptProgress, QuestionStat, ReviewSchedule } from "@/lib/progress/store";
import { addDays, isoToDay, todayKey } from "./dates";

type Concepts = Record<string, ConceptProgress>;

/**
 * 개념의 복습 일정. 익히지 않은 개념은 null.
 * 예전 기록(익혔는데 review가 없음)은 마지막으로 들른 날 다음 날을 복습일로 본다.
 */
export function scheduleOf(c: ConceptProgress | undefined, today = todayKey()): ReviewSchedule | null {
  if (!c?.mastered) return null;
  if (c.review && typeof c.review.due === "string") return c.review;
  return { stage: 0, due: addDays(isoToDay(c.lastVisited) ?? today, 1) };
}

/** 오늘 복습할 개념 id(오래 밀린 것부터) */
export function dueConcepts(concepts: Concepts, today = todayKey()): string[] {
  const due: { id: string; due: string }[] = [];
  for (const [id, c] of Object.entries(concepts)) {
    const s = scheduleOf(c, today);
    if (s && s.due <= today) due.push({ id, due: s.due });
  }
  return due.sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.id < b.id ? -1 : 1)).map((d) => d.id);
}

/** 오늘 뒤로 가장 가까운 복습일(없으면 null) */
export function nextDueDay(concepts: Concepts, today = todayKey()): string | null {
  let best: string | null = null;
  for (const c of Object.values(concepts)) {
    const s = scheduleOf(c, today);
    if (s && s.due > today && (!best || s.due < best)) best = s.due;
  }
  return best;
}

export interface NoteItem {
  conceptId: string;
  key: string;
  stat: QuestionStat;
}

/** 오답 노트에 들어 있는 문제들 */
export function noteItems(concepts: Concepts): NoteItem[] {
  const out: NoteItem[] = [];
  for (const [conceptId, c] of Object.entries(concepts))
    for (const [key, stat] of Object.entries(c.qs ?? {})) if (stat?.note) out.push({ conceptId, key, stat });
  return out;
}

/** 이 문제가 지금 오답 노트에 들어 있는지 */
export const inNotes = (concepts: Concepts, q: Pick<NoteItem, "conceptId" | "key">): boolean =>
  !!concepts[q.conceptId]?.qs?.[q.key]?.note;

/** 오답 노트에서 빼낸(정복한) 문제 수. 한 번 틀리고 바로 맞혀 도로 뺀 문제는 들지 않는다 */
export function clearedCount(concepts: Concepts): number {
  let n = 0;
  for (const c of Object.values(concepts)) for (const stat of Object.values(c.qs ?? {})) if (stat?.cleared && !stat.note) n++;
  return n;
}

/** 복습을 한 날짜들(배지용) */
export function reviewDays(concepts: Concepts): Set<string> {
  const days = new Set<string>();
  for (const c of Object.values(concepts)) for (const d of c.review?.log ?? []) days.add(d);
  return days;
}
