/**
 * 문제 틀에서 그 개념의 50문제를 찍어 낸다(순수 함수, 언제 불러도 같은 결과).
 * - 틀은 적힌 순서(쉬운 것부터)대로 고르게 나눠 쓴다: 틀이 8개면 한 틀에 6~7문제씩 이어서 나온다.
 * - n번 문제의 씨앗은 개념·틀·번호로 정해진다. 앞 문제와 글이 같으면 다음 씨앗으로 다시 만든다.
 */
import type { PracticeQuestion, PracticeSet, PracticeTemplate } from "@/content/types";
import { Reject } from "./helpers";
import { hashSeed, makeRng } from "./rng";

export const PRACTICE_COUNT = 50;
const TRIES = 200;

export interface BuiltQuestion {
  /** 0부터 세는 문제 번호(기록 키) */
  n: number;
  template: Pick<PracticeTemplate, "id" | "title" | "level">;
  question: PracticeQuestion;
}

export function buildPractice(set: PracticeSet, count = PRACTICE_COUNT): BuiltQuestion[] {
  const T = set.templates.length;
  if (T === 0) throw new Error(`${set.conceptId}: 문제 틀이 없음`);
  const seen = new Set<string>();
  const out: BuiltQuestion[] = [];
  for (let n = 0; n < count; n++) {
    const t = set.templates[Math.floor((n * T) / count)];
    let made: PracticeQuestion | null = null;
    let last = "";
    for (let k = 0; k < TRIES && !made; k++) {
      try {
        const q = t.make(makeRng(hashSeed(`${set.conceptId}|${t.id}|${n}|${k}`)));
        if (seen.has(q.prompt)) last = "앞 문제와 같은 문제만 나옴(수의 범위를 넓혀야 함)";
        else made = q;
      } catch (e) {
        if (!(e instanceof Reject)) throw e;
        last = e.message;
      }
    }
    if (!made) throw new Error(`${set.conceptId}/${t.id}: ${n + 1}번 문제를 만들지 못함 — ${last}`);
    seen.add(made.prompt);
    out.push({ n, template: { id: t.id, title: t.title, level: t.level }, question: made });
  }
  return out;
}
