/**
 * 문제 틀을 쓸 때 쓰는 도구: 문제 만들기(choice·numeric)와 수·식 표기.
 * 표기 함수는 KaTeX 문자열을 돌려준다(달러 없이). md에 넣을 때는 `$${...}$`로 감싼다.
 */
import type { PracticeQuestion } from "@/content/types";
import type { Rng } from "./rng";

/** 이 씨앗으로는 좋은 문제가 안 나올 때 던진다. 만드는 쪽이 다음 씨앗으로 다시 해 본다. */
export class Reject extends Error {}
/** 조건이 안 맞으면 이 씨앗을 버린다. 예: `need(a !== b)` */
export function need(ok: boolean, why = "조건 불만족"): asserts ok {
  if (!ok) throw new Reject(why);
}

interface Common {
  prompt: string;
  explain: string;
  hints?: string[];
}

/**
 * 고르기 문제. 정답과 오답 후보를 주면 겹치는 것을 빼고 오답 3개를 골라 섞는다.
 * 오답 후보는 "흔히 하는 실수의 결과"를 넣는다. 겹침을 빼고 3개가 안 되면 이 씨앗을 버린다.
 * 값은 md 문자열(수식이면 `$...$`)이나 수. 수는 그대로 글자로 바꾼다.
 */
export function choice(r: Rng, q: Common & { correct: string | number; wrong: (string | number)[]; keepOrder?: boolean }): PracticeQuestion {
  const correct = String(q.correct);
  const wrong: string[] = [];
  for (const w of q.wrong.map(String)) if (w !== correct && !wrong.includes(w)) wrong.push(w);
  need(wrong.length >= 3, "오답 보기가 모자람");
  const picked = wrong.slice(0, 3);
  // keepOrder: 보기가 수의 크기순·정해진 순서(예: O/X, 증가/감소)일 때 주어진 순서를 지킨다(정답은 제자리에 끼운다)
  const choices = q.keepOrder ? orderLike([correct, ...picked], [String(q.correct), ...q.wrong.map(String)]) : r.shuffle([correct, ...picked]);
  return { kind: "choice", prompt: q.prompt, choices, answer: choices.indexOf(correct), explain: q.explain, hints: q.hints };
}
const orderLike = (items: string[], order: string[]) => [...items].sort((a, b) => order.indexOf(a) - order.indexOf(b));

/**
 * 보기가 정해져 있는 고르기 문제(참/거짓, 증가/감소처럼). choices는 그대로 쓰고 answer는 정답 보기의 글.
 */
export function pickOne(q: Common & { choices: string[]; correct: string }): PracticeQuestion {
  const answer = q.choices.indexOf(q.correct);
  if (answer < 0) throw new Error(`정답 "${q.correct}"이 보기에 없음`);
  return { kind: "choice", prompt: q.prompt, choices: q.choices, answer, explain: q.explain, hints: q.hints };
}

/** 수 입력 문제. 학생은 정수·소수·분수(3/4)로 답한다. 무리수·식이 답이면 choice를 쓴다. */
export function numeric(q: Common & { answer: number; unit?: string; tolerance?: number }): PracticeQuestion {
  return { kind: "numeric", prompt: q.prompt, answer: q.answer, unit: q.unit, tolerance: q.tolerance, explain: q.explain, hints: q.hints };
}

/* ───────── 수 ───────── */

export const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
export const lcm = (a: number, b: number) => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b));
/** 기약분수 [분자, 분모] (분모는 양수) */
export function reduce(n: number, d: number): [number, number] {
  if (d === 0) throw new Error("분모가 0");
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return [(s * n) / g, (s * d) / g];
}
/** 부동소수 찌꺼기 없애기(0.1+0.2 → 0.3). 기본 소수 6자리 */
export const round = (x: number, digits = 6) => {
  const p = 10 ** digits;
  return Math.round((x + Number.EPSILON) * p) / p;
};
/** 약수 목록(오름차순) */
export const divisors = (n: number) => {
  const out: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
  return out;
};
export const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
/** 소인수분해: [소수, 지수] 목록(작은 소수부터). 예: factorize(72) → [[2, 3], [3, 2]] */
export function factorize(n: number): [number, number][] {
  const out: [number, number][] = [];
  let m = Math.abs(Math.trunc(n));
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* ───────── 표기(KaTeX 문자열) ───────── */

/** 수. 음수는 −가 붙은 그대로. 소수 찌꺼기는 없앤다 */
export const num = (x: number) => String(round(x));
/** 식 가운데 들어가는 수: 음수면 괄호. 예: 3 × (−2) */
export const paren = (x: number) => (x < 0 ? `(${num(x)})` : num(x));
/** 부호를 드러낸 괄호 수(정수의 덧셈·뺄셈 표기). 예: signParen(3) → "(+3)", signParen(-5) → "(-5)", 0은 "0" */
export const signParen = (x: number) => (x === 0 ? "0" : `(${x > 0 ? "+" : ""}${num(x)})`);
/** 소인수분해한 꼴. 예: factorTex(72) → "2^{3} \\times 3^{2}" */
export const factorTex = (n: number) =>
  factorize(n)
    .map(([p, e]) => (e === 1 ? String(p) : `${p}^{${e}}`))
    .join(" \\times ");
/** 천 단위 쉼표(본문 글용, 수식 밖). 예: 12,000 */
export const comma = (x: number) => round(x).toLocaleString("en-US");
/** 기약분수. 정수면 정수로, 음수면 부호를 앞으로. 예: frac(6, 8) → "\\frac{3}{4}", frac(-4, 2) → "-2" */
export function frac(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return String(a);
  return `${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${b}}`;
}
/** 약분하지 않은 분수 그대로 */
export const rawFrac = (n: number, d: number) => `\\frac{${n}}{${d}}`;
/** 이어 붙이는 항: "+ 3", "- 2" (0이면 빈 글자) */
export const signed = (x: number) => (x === 0 ? "" : x > 0 ? `+ ${num(x)}` : `- ${num(-x)}`);
/**
 * 계수와 문자로 된 항. 계수 1·−1은 숨긴다. 예: term(1, "x") → "x", term(-1, "x^2") → "-x^2", term(3, "") → "3"
 */
export function term(c: number, v: string): string {
  if (c === 0) return "0";
  if (!v) return num(c);
  if (c === 1) return v;
  if (c === -1) return `-${v}`;
  return `${num(c)}${v}`;
}
/**
 * 다항식. 계수는 높은 차수부터. 0인 항은 뺀다. 예: poly([1, -3, 0, 2]) → "x^3 - 3x^2 + 2"
 */
export function poly(coeffs: number[], v = "x"): string {
  const n = coeffs.length - 1;
  const parts: string[] = [];
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const deg = n - i;
    const vv = deg === 0 ? "" : deg === 1 ? v : `${v}^{${deg}}`;
    const body = term(Math.abs(c), vv);
    parts.push(parts.length === 0 ? (c < 0 ? `-${body}` : body) : `${c < 0 ? "-" : "+"} ${body}`);
  });
  return parts.length ? parts.join(" ") : "0";
}
/** 여러 항을 더한 식. 예: linear([[2, "x"], [-3, "y"], [5, ""]]) → "2x - 3y + 5" */
export function linear(terms: [number, string][]): string {
  const parts: string[] = [];
  for (const [c, v] of terms) {
    if (c === 0) continue;
    const body = term(Math.abs(c), v);
    parts.push(parts.length === 0 ? (c < 0 ? `-${body}` : body) : `${c < 0 ? "-" : "+"} ${body}`);
  }
  return parts.length ? parts.join(" ") : "0";
}
/** 다항식의 값 */
export const evalPoly = (coeffs: number[], x: number) => coeffs.reduce((acc, c) => acc * x + c, 0);
/** 제곱근을 간단히: √n = a√b 꼴. 예: sqrtTex(12) → "2\\sqrt{3}", sqrtTex(9) → "3" */
export function sqrtTex(n: number, coef = 1): string {
  if (n < 0) throw new Error("음수의 제곱근");
  if (n === 0 || coef === 0) return "0";
  let out = 1;
  let inn = n;
  for (let k = Math.floor(Math.sqrt(n)); k >= 2; k--) {
    if (inn % (k * k) === 0) {
      out *= k;
      inn /= k * k;
    }
  }
  const c = coef * out;
  if (inn === 1) return num(c);
  return `${c === 1 ? "" : c === -1 ? "-" : num(c)}\\sqrt{${inn}}`;
}

/* ───────── 우리말 ───────── */

const lastSound = (word: string): "none" | "rieul" | "other" => {
  // 수식 끝의 $, 괄호, 중괄호, 빈칸은 건너뛰고 마지막으로 소리 나는 글자를 본다
  // 수 뒤의 단위는 우리말로 읽는다: kg(킬로그램)·g(그램)만 받침이 있고, 미터·리터·퍼센트·도는 없다(cm², m³도 "…미터"). 한 글자 단위 g·m·L은 수와 띄어 쓴 것만(3m은 문자일 수 있다)
  const unit = word.match(/\d(?:\s?(kg|mm|cm|km|mL|%|℃|°)|\s(g|m|L))(\^\{?[23]\}?|[²³])?\s*\$?\s*$/);
  if (unit) return unit[1] === "kg" || unit[2] === "g" ? "other" : "none";
  // 거듭제곱으로 끝나면 "…제곱"으로 읽는다(받침 있음). 예: $2^{3}$, $3a^2$
  if (/\^(\{[^{}]*\}|\w)\s*\$?\s*$/.test(word)) return "other";
  const s = word.replace(/(\\right|[\s$)}\]])+$/g, "");
  const ch = s[s.length - 1] ?? "";
  const code = ch.charCodeAt(0) || 0;
  if (code >= 0xac00 && code <= 0xd7a3) {
    const jong = (code - 0xac00) % 28;
    return jong === 0 ? "none" : jong === 8 ? "rieul" : "other";
  }
  // 수: 영·일·삼·육·칠·팔(그리고 십·백·천·만)은 받침이 있고, 그중 일·칠·팔은 ㄹ받침
  if (/\d/.test(ch)) return "013678".includes(ch) ? ("178".includes(ch) ? "rieul" : "other") : "none";
  // 문자: 엘(l)은 ㄹ받침, 엠(m)·엔(n)은 받침 있음, 나머지(x, y, a, b, k, h, t, r …)는 받침 없음
  const low = ch.toLowerCase();
  if (low === "l") return "rieul";
  if (low === "m" || low === "n") return "other";
  return "none";
};
/**
 * 조사 고르기. 수·식·낱말 뒤에 붙여서 돌려준다. pair는 "받침 있을 때/없을 때".
 * 예: josa(3, "을/를") → "3을", josa("$x = -1$", "을/를") → "$x = -1$을", josa("사과", "이/가") → "사과가",
 *     josa(7, "으로/로") → "7로", josa("$6x + 4$", "이에요/예요") → "$6x + 4$예요", josa(3, "이므로/므로") → "3이므로"
 * 수가 바뀌는 자리 뒤의 조사는 꼭 이것으로 쓴다(`${n}를`처럼 붙여 쓰면 n에 따라 틀린다).
 * 분수 \frac{a}{b}는 "b분의 a"로 읽으므로 분자 a로 고른다: `$${frac(a, b)}$${josaOnly(a, "을/를")}`
 */
export function josa(word: string | number, pair: `${string}/${string}`): string {
  return String(word) + josaOnly(word, pair);
}
/** 조사만 돌려준다 */
export function josaOnly(word: string | number, pair: `${string}/${string}`): string {
  const [withBat, without] = pair.split("/");
  const k = lastSound(String(word));
  if (pair === "으로/로") return k === "other" ? withBat : without;
  return k === "none" ? without : withBat;
}
