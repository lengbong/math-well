/**
 * 단원 평가(/review/test)의 단원과 문제 고르기(순수 함수).
 *
 * 단원 = 같은 학년(고등은 같은 과목)에서 `unit` 이름이 같은 개념들. 단원 id는 그 단원 첫 개념의 id다
 * (주소와 기록 `ProgressData.tests`의 키로 쓴다 — 단원 이름을 고쳐도 기록이 이어진다).
 *
 * 문제는 단원의 개념에서 고루, 한 번에 최대 10문제. 도전 과제를 먼저 쓰고 모자라면 본문 확인 문제로 채운다.
 * 볼 때마다 다른 문제가 나오게 seed로 섞는다(같은 seed면 같은 시험지).
 */
import type { Concept, GradeId, Lesson } from "@/content/types";
import { lessonQuestions, type LessonQuestion } from "./questions";

export const TEST_SIZE = 10;

export interface Unit {
  id: string;
  grade: GradeId;
  course?: string;
  title: string;
  concepts: Concept[];
}

/** all은 교육과정 순서(CONCEPTS). ready에 없는(레슨이 아직 없는) 개념은 뺀다 */
export function buildUnits(all: readonly Concept[], ready: ReadonlySet<string>): Unit[] {
  const units = new Map<string, Unit>();
  for (const c of all) {
    if (!ready.has(c.id)) continue;
    const key = `${c.grade}|${c.course ?? ""}|${c.unit}`;
    const u = units.get(key);
    if (u) u.concepts.push(c);
    else units.set(key, { id: c.id, grade: c.grade, course: c.course, title: c.unit, concepts: [c] });
  }
  return [...units.values()];
}

/** 이 개념이 든 단원의 id(레슨에서 단원 평가로 가는 링크용). all은 교육과정 순서 */
export const unitIdOf = (all: readonly Concept[], c: Concept): string =>
  all.find((x) => x.grade === c.grade && x.course === c.course && x.unit === c.unit)?.id ?? c.id;

export interface TestItem extends LessonQuestion {
  conceptId: string;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 시험지 한 장. 레슨은 부르는 쪽이 불러서 넘긴다(못 불러온 개념은 건너뛴다) */
export function buildTest(unit: Unit, lessons: Record<string, Lesson | undefined>, seed: string, size = TEST_SIZE): TestItem[] {
  // 개념마다: 도전 과제(섞음) 다음에 확인 문제(섞음)
  const queues = unit.concepts
    .map((c) => {
      const lesson = lessons[c.id];
      if (!lesson) return [];
      const mixed = lessonQuestions(lesson)
        .map((q) => ({ q, h: hash(`${seed}|${c.id}|${q.key}`) }))
        .sort((a, b) => Number(a.q.kind === "check") - Number(b.q.kind === "check") || a.h - b.h);
      return mixed.map(({ q }): TestItem => ({ ...q, conceptId: c.id }));
    })
    .filter((q) => q.length);
  // 개념을 돌아가며 하나씩 뽑는다 → 개념마다 고르게
  const picked: TestItem[] = [];
  for (let round = 0; picked.length < size && queues.some((q) => q[round]); round++) {
    for (const q of queues) if (q[round] && picked.length < size) picked.push(q[round]);
  }
  // 쉬운 것부터: 확인 문제 → 몸풀기 → 도전 → 보스. 같은 난이도 안에서는 교육과정 순서
  const order = new Map(unit.concepts.map((c, i) => [c.id, i]));
  const rank = (it: TestItem) => (it.kind === "check" ? 0 : (it.level ?? 1));
  return picked.sort((a, b) => rank(a) - rank(b) || order.get(a.conceptId)! - order.get(b.conceptId)!);
}

/** 100점 만점 */
export const testScore = (right: number, total: number) => (total ? Math.round((right / total) * 100) : 0);

/** 점수에 붙이는 한마디(벌점도 등급도 없다 — 다음에 할 일만 말한다) */
export function testNote(score: number): string {
  if (score >= 100) return "한 문제도 놓치지 않았어요. 이 단원은 든든해요!";
  if (score >= 80) return "잘 알고 있어요. 놓친 문제만 한 번 더 보면 완벽해요.";
  if (score >= 50) return "절반 넘게 맞혔어요. 아래 개념을 다시 보고 한 번 더 풀어 봐요.";
  return "아직 헷갈리는 곳이 있어요. 괜찮아요, 아래 개념부터 천천히 다시 봐요.";
}
