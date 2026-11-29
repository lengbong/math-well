// 고2 경우의 수(중복순열·같은 것이 있는 순열, 중복조합, 이항정리)와 확률(확률의 뜻, 조건부확률) 퍼즐의 조작 목록.
// 학생처럼 마우스로 누른다(상태를 직접 바꾸지 않는다).
import type { Ctx, Recipe } from "../recipes";

/** Stepper 그룹(이름 = ariaLabel)의 +/−를 times번 */
async function step(c: Ctx, group: string, dir: "늘리기" | "줄이기", times = 1) {
  const g = c.card.getByRole("group", { name: group, exact: true }).first();
  for (let i = 0; i < times; i++) await g.getByRole("button", { name: dir, exact: true }).click();
}

/** 번호 자물쇠: 두 칸의 모든 번호를 차례로 맞추고 기록(첫째 칸 n번 × 둘째 칸 n번) */
async function dialAll(c: Ctx, n: number) {
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      await c.click("이 번호 기록");
      await c.click("둘째 칸 올리기");
    }
    await c.click("첫째 칸 올리기");
  }
}

/** 글자 카드: 낱말마다 글자를 차례로 놓고(다 놓으면 저절로 모인다) 칸 비우기 */
async function wordsAll(c: Ctx, words: string[]) {
  for (const w of words) {
    for (const ch of w) await c.click(`${ch} 놓기`);
    await c.click("칸 비우기");
  }
}

/** 사탕과 칸막이: 사람마다 받는 개수를 target으로(먼저 줄이고 나서 늘린다) */
async function setCounts(c: Ctx, names: string[], target: number[]) {
  const now: number[] = (await c.state()).counts;
  for (let i = 0; i < names.length; i++) if (now[i] > target[i]) await step(c, `${names[i]} 개수`, "줄이기", now[i] - target[i]);
  for (let i = 0; i < names.length; i++) if (now[i] < target[i]) await step(c, `${names[i]} 개수`, "늘리기", target[i] - now[i]);
}
/** 합이 r인 (a, b, c) 전부 */
const splits3 = (r: number, lo = 0): number[][] => {
  const out: number[][] = [];
  for (let a = lo; a <= r; a++) for (let b = lo; a + b <= r; b++) if (r - a - b >= lo) out.push([a, b, r - a - b]);
  return out;
};

/** 괄호 고르기: picks("aab" 꼴)가 되게 괄호를 눌러 바꾸고 기록 */
async function pickAndRecord(c: Ctx, picks: string[]) {
  for (const want of picks) {
    const now: string = (await c.state()).picks;
    for (let i = 0; i < want.length; i++) if (now[i] !== want[i]) await c.click(new RegExp(`^${i + 1}번째 괄호`));
    await c.click("이 고르기 기록");
  }
}
const allPicks = (n: number): string[] =>
  Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => ((m >> (n - 1 - i)) & 1 ? "b" : "a")).join(""));

/** 주사위 판: (첫째, 둘째) 칸을 눌러 칠하기 */
async function paint(c: Ctx, f: (x: number, y: number) => boolean) {
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (f(x, y)) await c.click(`(${x}, ${y})`);
}

const KIDS = ["지우", "민호", "소라"];

const R: Record<string, Recipe> = {
  /* 중복순열과 같은 것이 있는 순열 */
  "h2-repeated-permutation s:dial-all.0": (c) => dialAll(c, 3),
  "h2-repeated-permutation s:same-letters.0": (c) => wordsAll(c, ["AAB", "ABA", "BAA"]),
  "h2-repeated-permutation c:aabb-all": (c) => wordsAll(c, ["AABB", "ABAB", "ABBA", "BAAB", "BABA", "BBAA"]),

  /* 중복조합 */
  "h2-repeated-combination s:all-ways.0": async (c) => {
    for (const t of splits3(3)) await setCounts(c, KIDS, t);
  },
  "h2-repeated-combination c:at-least-one-find": async (c) => {
    for (const t of splits3(5, 1)) await setCounts(c, KIDS, t);
  },

  /* 이항정리 */
  "h2-binomial-theorem s:pick-all.0": (c) => pickAndRecord(c, allPicks(3)),
  "h2-binomial-theorem c:find-a2b2": (c) => pickAndRecord(c, allPicks(4).filter((p) => [...p].filter((x) => x === "a").length === 2)),

  /* 확률의 뜻과 덧셈정리 */
  "h2-probability-def s:sample-space.0": (c) => paint(c, (x, y) => x + y === 5),
  "h2-probability-def c:paint-diff-2": (c) => paint(c, (x, y) => Math.abs(x - y) === 2),

  /* 조건부확률과 사건의 독립 */
  "h2-conditional-probability s:independence.0": (c) => step(c, "B A 칸", "늘리기", 3),
  "h2-conditional-probability c:make-independent": (c) => step(c, "Bᶜ A 칸", "줄이기", 4),
};

export default R;
