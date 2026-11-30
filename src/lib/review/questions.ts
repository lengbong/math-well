/**
 * 레슨 파일에서 문제를 꺼내는 순수 함수들.
 * 키 규칙(기록 `ConceptProgress.qs`의 키):
 * - 도전 과제: `c:<도전 id>`
 * - 본문 확인 문제: `k:<블록 경로>` — Blocks.tsx가 만드는 경로와 같다.
 *   단계 본문은 `<단계 id>.<블록 번호>`, 왜? 답은 `why:<노드 id>.<블록 번호>`, 펼치기 안은 `.<번호>`가 더 붙는다.
 *   블록에 `key`가 있으면(옮긴 문제의 옛 자리) 그것이 경로를 대신한다.
 */
import type { Block, Lesson, Question, WhyNode } from "@/content/types";

export const challengeKey = (id: string) => `c:${id}`;
export const checkKey = (path: string) => `k:${path}`;

export interface LessonQuestion {
  key: string;
  question: Question;
  /** 화면에 보일 출처. 예: "도전 과제 · 몸풀기 · 반으로 나누기", "확인 문제 · 2단계 쪼개 보기" */
  source: string;
  kind: "challenge" | "check";
  /** 도전 과제 레벨(확인 문제는 없음) */
  level?: 1 | 2 | 3;
}

const LEVEL = { 1: "몸풀기", 2: "도전", 3: "보스" } as const;

function walk(blocks: Block[], path: string, source: string, out: LessonQuestion[]) {
  blocks.forEach((b, i) => {
    const p = `${path}.${i}`;
    if (b.type === "check") out.push({ key: checkKey(b.key ?? p), question: b.question, source, kind: "check" });
    else if (b.type === "reveal") walk(b.blocks, p, source, out);
  });
}

function walkWhys(nodes: WhyNode[], out: LessonQuestion[]) {
  for (const n of nodes) {
    walk(n.answer, `why:${n.id}`, `확인 문제 · 왜? ${n.question}`, out);
    if (n.children) walkWhys(n.children, out);
  }
}

/** 레슨의 모든 문제(도전 과제 먼저, 그다음 본문 확인 문제) */
export function lessonQuestions(lesson: Lesson): LessonQuestion[] {
  const out: LessonQuestion[] = lesson.challenges.map((ch) => ({
    key: challengeKey(ch.id),
    question: ch.question,
    source: `도전 과제 · ${LEVEL[ch.level]} · ${ch.title}`,
    kind: "challenge",
    level: ch.level,
  }));
  lesson.steps.forEach((s, i) => walk(s.blocks, s.id, `확인 문제 · ${i + 1}단계 ${s.title}`, out));
  walkWhys(lesson.whys, out);
  return out;
}

/** 키로 문제 하나 찾기(레슨이 고쳐져 사라진 키면 null) */
export function findQuestion(lesson: Lesson, key: string): LessonQuestion | null {
  return lessonQuestions(lesson).find((q) => q.key === key) ?? null;
}
