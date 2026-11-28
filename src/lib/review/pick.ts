/**
 * 오늘의 복습 세트 고르기(순수 함수). 레슨은 부르는 쪽이 불러서 넘긴다(퍼즐 goal 함수를 품고 있어서).
 *
 * - 복습할 때가 된 개념마다 2~3문제(개념이 1~2개면 3문제, 더 많으면 2문제), 한 세트 최대 10문제.
 * - 개념 안에서는 오답 노트 문제 → 처음에 틀렸던 문제 → 오래전에 맞힌 문제 순. 같으면 날짜로 섞는다
 *   (같은 날 다시 열면 같은 세트가 나온다).
 * - 5문제가 안 되면 다른 개념의 오답 노트 문제로 채운다(이 문제들은 개념 복습 일정에는 영향이 없다).
 */
import type { Lesson } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";
import { lessonQuestions, type LessonQuestion } from "./questions";
import { noteItems } from "./schedule";

export const SET_MAX = 10;
export const SET_MIN = 5;

export interface ReviewItem extends LessonQuestion {
  conceptId: string;
  /** 오답 노트에 있던 문제인지 */
  inNote: boolean;
  /** 복습일이 된 개념이 아니라 오답 노트로 채운 문제 */
  extra: boolean;
}

/** 작은 문자열 해시(섞기용) */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const perConcept = (dueCount: number) => (dueCount <= 2 ? 3 : 2);

/** 한 개념에서 n문제 고르기 */
export function pickForConcept(lesson: Lesson, cp: ConceptProgress | undefined, n: number, today: string): LessonQuestion[] {
  const qs = cp?.qs ?? {};
  const tier = (q: LessonQuestion) => (qs[q.key]?.note ? 0 : qs[q.key]?.miss ? 1 : 2);
  const picked = lessonQuestions(lesson)
    .map((q) => ({ q, t: tier(q), ok: qs[q.key]?.ok ?? "", h: hash(`${today}|${q.key}`) }))
    .sort((a, b) => a.t - b.t || (a.ok < b.ok ? -1 : a.ok > b.ok ? 1 : 0) || a.h - b.h)
    .slice(0, n)
    .map((x) => x.q);
  // 도전 과제를 하나는 넣는다(확인 문제만으로 채워지지 않게)
  if (picked.length && !picked.some((q) => q.kind === "challenge")) {
    const ch = lessonQuestions(lesson).find((q) => q.kind === "challenge");
    if (ch) picked[picked.length - 1] = ch;
  }
  return picked;
}

export function buildSet(
  due: string[],
  lessons: Record<string, Lesson | undefined>,
  concepts: Record<string, ConceptProgress>,
  today: string,
): ReviewItem[] {
  const per = perConcept(due.length);
  const items: ReviewItem[] = [];
  for (const id of due) {
    const lesson = lessons[id];
    if (!lesson) continue;
    if (items.length + per > SET_MAX && items.length > 0) break;
    for (const q of pickForConcept(lesson, concepts[id], per, today))
      items.push({ ...q, conceptId: id, inNote: !!concepts[id]?.qs?.[q.key]?.note, extra: false });
  }
  if (items.length < SET_MIN) {
    const inSet = new Set(due);
    for (const n of noteItems(concepts)) {
      if (items.length >= SET_MIN) break;
      if (inSet.has(n.conceptId)) continue;
      const q = lessons[n.conceptId] && lessonQuestions(lessons[n.conceptId]!).find((x) => x.key === n.key);
      if (q) items.push({ ...q, conceptId: n.conceptId, inNote: true, extra: true });
    }
  }
  // 같은 개념 문제가 줄줄이 붙지 않게 개념을 번갈아 놓는다
  const groups = new Map<string, ReviewItem[]>();
  for (const it of items) groups.set(it.conceptId, [...(groups.get(it.conceptId) ?? []), it]);
  const out: ReviewItem[] = [];
  const lists = [...groups.values()];
  for (let i = 0; out.length < items.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

/** 이 세트에 들어갈 개념(복습일이 된 개념 중 앞에서부터, 세트에 다 못 들어가면 다음 세트로) */
export function conceptsInFirstSet(due: string[]): string[] {
  const per = perConcept(due.length);
  return due.slice(0, Math.max(1, Math.floor(SET_MAX / per)));
}
