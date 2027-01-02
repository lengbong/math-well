import katex from "katex";
import { describe, expect, it } from "vitest";
import { closeEnough, parseNumeric } from "@/components/lesson/answer";
import { CONCEPTS } from "@/content/concepts";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { PRACTICE_COUNT, buildPractice } from "@/lib/practice/build";
import { practiceLoaders } from "./registry.gen";

/*
 * 모든 개념의 문제 풀이 50문제를 실제로 찍어 내어 검사한다(`npm test` 전에 `npm run gen`).
 * 일부만 볼 때: PRACTICE_ONLY=e6-average,h2-derivative npx vitest run src/content/practice
 * 수학이 맞는지는 여기서 알 수 없다 — `npx tsx scripts/practice-preview.ts <개념 id>`로 눈으로 확인한다.
 */
const only = process.env.PRACTICE_ONLY?.split(",").filter(Boolean);
const ids = Object.keys(practiceLoaders).filter((id) => !only || only.includes(id));
const conceptIds = new Set(CONCEPTS.map((c) => c.id));

const BAD = /undefined|NaN|Infinity|\[object|null|\+ -|- -|\+\s*\+|--|\b1x\b|\b0x\b|\{\}/;
/** 학생이 쓸 법한 꼴: 정수·유한소수는 그대로, 아니면 분수 */
function asTyped(x: number): string {
  const r = Math.round(x * 1e6) / 1e6;
  if (Math.abs(r - x) < 1e-9 && String(r).length <= 9) return String(r);
  for (let d = 2; d <= 1000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) return `${n}/${d}`;
  }
  return String(Math.round(x * 100) / 100);
}
const FRAC_JOSA = /\\d?frac\{(\d+)\}\{\d+\}\s*\$(으로|로|을|를|은|는|과|와)(?![가-힣])/g;
function josaErrors(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(FRAC_JOSA)) {
    const d = m[1].slice(-1);
    const bat = "013678".includes(d);
    const ro = bat && !"178".includes(d) ? "으로" : "로";
    const want: Record<string, string> = { 을: bat ? "을" : "를", 은: bat ? "은" : "는", 과: bat ? "과" : "와", 으로: ro };
    const key = { 를: "을", 는: "은", 와: "과", 로: "으로" }[m[2]] ?? m[2];
    if (want[key] !== m[2]) out.push(`분수 뒤 조사 "${m[0].slice(-14)}" → "${want[key]}"`);
  }
  return out;
}
/** 수 바로 뒤의 조사(받침에 맞는지). 수가 바뀌는 자리는 josa()로 써야 한다 */
const NUM_JOSA = /(?<![\^_{\w.\\])(-?\d[\d,]*(?:\.\d+)?)\$?(으로|로|을|를|은|는|과|와|이에요|예요|이|가)(?![가-힣])/g;
function numJosaErrors(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(NUM_JOSA)) {
    const d = m[1].slice(-1);
    const bat = "013678".includes(d);
    const rieul = "178".includes(d);
    const ok: Record<string, boolean> = {
      을: bat, 를: !bat, 은: bat, 는: !bat, 과: bat, 와: !bat, 이: bat, 가: !bat, 이에요: bat, 예요: !bat,
      으로: bat && !rieul, 로: !bat || rieul,
    };
    if (!ok[m[2]]) out.push(`수 뒤 조사 "${m[0]}" (josa()를 쓸 것)`);
  }
  return out;
}
/** md 한 덩어리의 문제점 */
function mdErrors(text: string): string[] {
  const out: string[] = [];
  if (!text.trim()) return ["빈 글"];
  const bad = text.match(BAD);
  if (bad) out.push(`이상한 글자 "${bad[0]}"`);
  const parts = text.split("$");
  if (parts.length % 2 === 0) out.push("$의 짝이 맞지 않음");
  parts.forEach((p, i) => {
    if (i % 2 === 0) return;
    if (p.includes("\n")) out.push("수식 안에 줄바꿈");
    try {
      katex.renderToString(p, { throwOnError: true, strict: false });
    } catch (e) {
      out.push(`수식 오류 ${p}: ${(e as Error).message.slice(0, 60)}`);
    }
  });
  out.push(...josaErrors(text), ...numJosaErrors(text));
  return out;
}

describe.each(ids)("문제 풀이 %s", (id) => {
  it(`${PRACTICE_COUNT}문제가 서로 다르게, 온전하게 나온다`, async () => {
    const set = (await practiceLoaders[id]()).default;
    expect(set.conceptId).toBe(id);
    expect(conceptIds.has(id)).toBe(true);
    expect(set.templates.length).toBeGreaterThanOrEqual(6);
    expect(new Set(set.templates.map((t) => t.id)).size).toBe(set.templates.length);
    expect(set.templates.some((t) => t.level === 1) && set.templates.some((t) => t.level >= 2)).toBe(true);
    // 쉬운 것부터
    expect(set.templates.map((t) => t.level)).toEqual([...set.templates.map((t) => t.level)].sort());

    const built = buildPractice(set);
    expect(buildPractice(set)).toEqual(built); // 언제 만들어도 같다
    expect(built.length).toBe(PRACTICE_COUNT);
    const problems: string[] = [];
    const say = (n: number, t: string, m: string) => problems.push(`${n + 1}번(${t}): ${m}`);
    for (const { n, template, question: q } of built) {
      const texts = [q.prompt, q.explain, ...(q.hints ?? []), ...(q.kind === "choice" ? q.choices : [])];
      for (const t of texts) for (const e of mdErrors(t)) say(n, template.id, `${e} — ${t.slice(0, 80)}`);
      if (!q.hints || q.hints.length < 1) say(n, template.id, "힌트 없음");
      if (q.kind === "choice") {
        if (q.choices.length < 2 || q.choices.length > 5) say(n, template.id, `보기 ${q.choices.length}개`);
        if (new Set(q.choices).size !== q.choices.length) say(n, template.id, "같은 보기가 있음");
        if (!(q.answer >= 0 && q.answer < q.choices.length)) say(n, template.id, "정답 번호가 범위 밖");
      } else {
        if (!Number.isFinite(q.answer)) say(n, template.id, "정답이 수가 아님");
        else {
          const typed = asTyped(q.answer) + (q.unit ?? "");
          const v = parseNumeric(typed, q.unit);
          if (v === null || !closeEnough(v, q.answer, q.tolerance)) say(n, template.id, `정답 ${q.answer}을 "${typed}"로 넣어도 맞지 않음(tolerance 필요)`);
          if (!Number.isInteger(q.answer) && !/분수|소수|반올림|%|퍼센트/.test(q.prompt)) say(n, template.id, `정답 ${q.answer}이 정수가 아닌데 어떤 꼴로 답할지 안내가 없음`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

describe("문제 풀이 목록", () => {
  it("개념 그래프에 있는 id만 쓴다", () => {
    expect(Object.keys(practiceLoaders).filter((id) => !conceptIds.has(id))).toEqual([]);
  });
  it.skipIf(!!only)("레슨이 있는 모든 개념에 문제 풀이가 있다", () => {
    expect(READY_IDS.filter((id) => !practiceLoaders[id])).toEqual([]);
  });
});
