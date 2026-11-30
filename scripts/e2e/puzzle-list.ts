// 레슨 안의 모든 퍼즐(도전 과제 + 본문 check, reveal 안 포함)을 모은다.
import { lessonLoaders } from "../../src/content/lessons/registry.gen";
import type { Block, Lesson, Question } from "../../src/content/types";

export type PuzzleQ = Extract<Question, { kind: "puzzle" }>;
export interface PuzzleRef {
  lesson: string;
  /** 도전 과제: "c:<id>", 본문: "s:<단계id>.<블록 경로>" (기록 키와 같은 모양) */
  key: string;
  where: "challenge" | "step";
  stepIndex: number;
  /** 단계 안에서 몇 번째 퍼즐인지(문서 순서, reveal 안 포함) */
  orderInStep: number;
  /** 도전 과제 목록에서 몇 번째인지(본문이면 -1) */
  challengeIndex: number;
  inReveal: boolean;
  title: string;
  q: PuzzleQ;
}

type Found = { path: string; q: Question; inReveal: boolean };

function walk(blocks: Block[], path: string, inReveal: boolean, out: Found[]) {
  blocks.forEach((b, i) => {
    const p = `${path}.${i}`;
    if (b.type === "check") out.push({ path: b.key ?? p, q: b.question, inReveal });
    if (b.type === "reveal") walk(b.blocks, p, true, out);
  });
}

export async function allPuzzles(only?: (id: string) => boolean): Promise<PuzzleRef[]> {
  const out: PuzzleRef[] = [];
  for (const [id, load] of Object.entries(lessonLoaders).sort(([a], [b]) => a.localeCompare(b))) {
    if (only && !only(id)) continue;
    const lesson = (await load()).default as Lesson;
    lesson.steps.forEach((s, si) => {
      const qs: Found[] = [];
      walk(s.blocks, s.id, false, qs);
      let k = 0;
      for (const x of qs) {
        if (x.q.kind !== "puzzle") continue;
        out.push({ lesson: id, key: `s:${x.path}`, where: "step", stepIndex: si, orderInStep: k++, challengeIndex: -1, inReveal: x.inReveal, title: s.title, q: x.q });
      }
    });
    lesson.challenges.forEach((c, ci) => {
      if (c.question.kind === "puzzle")
        out.push({ lesson: id, key: `c:${c.id}`, where: "challenge", stepIndex: -1, orderInStep: 0, challengeIndex: ci, inReveal: false, title: c.title, q: c.question });
    });
  }
  return out;
}
