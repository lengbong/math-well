// 고1 경우의 수(합·곱의 법칙, 순열, 조합)와 행렬(덧셈·뺄셈·실수배, 곱셈) 퍼즐의 조작 목록.
// 학생처럼 마우스로 누른다(상태를 직접 바꾸지 않는다).
import type { Ctx, Recipe } from "../recipes";

/** Stepper 그룹(이름 = ariaLabel)의 +/−를 times번 */
async function step(c: Ctx, group: string | RegExp, dir: "늘리기" | "줄이기", times = 1) {
  const g = c.card.getByRole("group", { name: group, exact: typeof group === "string" }).first();
  for (let i = 0; i < times; i++) await g.getByRole("button", { name: dir, exact: true }).click();
}

/** 자리 채우기 칸: 줄마다 사람을 차례로 앉히고, 다 채우면 칸 비우기 */
async function seatAll(c: Ctx, rows: string[][]) {
  for (const row of rows) {
    for (const who of row) await c.click(`${who} 앉히기`);
    await c.click("칸 비우기");
  }
}

/** 순서 지운 묶음: 묶음마다 담고, 다 담으면 바구니 비우기 */
async function basketAll(c: Ctx, bundles: string[][]) {
  for (const b of bundles) {
    for (const it of b) await c.click(`${it} 담기`);
    await c.click("바구니 비우기");
  }
}

const perms = (xs: string[], r: number): string[][] =>
  r === 0 ? [[]] : xs.flatMap((x) => perms(xs.filter((y) => y !== x), r - 1).map((rest) => [x, ...rest]));
const combs = (xs: string[], r: number): string[][] =>
  r === 0 ? [[]] : xs.length < r ? [] : [...combs(xs.slice(1), r - 1).map((s) => [xs[0], ...s]), ...combs(xs.slice(1), r)];

/** 행렬 칸을 누르고(이름이 "<글자>의 i행 j열"로 시작) −/+로 바꾸기 */
async function editCell(c: Ctx, letter: string, i: number, j: number, delta: number) {
  await c.card.getByRole("button", { name: new RegExp(`^${letter}의 ${i}행 ${j}열`) }).first().click();
  await step(c, `${letter}의 ${i}행 ${j}열 성분`, delta > 0 ? "늘리기" : "줄이기", Math.abs(delta));
}

/** 곱의 결과 칸을 누르고 값을 써 넣기 */
async function fillCell(c: Ctx, i: number, j: number, v: number) {
  await c.card.getByRole("button", { name: new RegExp(`^AB의 ${i}행 ${j}열`) }).first().click();
  const input = c.card.getByRole("textbox", { name: `AB의 ${i}행 ${j}열 성분 써 넣기` });
  await input.click();
  await input.fill(String(v));
}

const R: Record<string, Recipe> = {
  /* 합의 법칙과 곱의 법칙 */
  "h1-sum-product-rule s:hidden-product.2": async (c) => {
    await step(c, "2의 거듭제곱 가짓수", "늘리기", 1);
    await step(c, "3의 거듭제곱 가짓수", "늘리기", 2);
  },
  "h1-sum-product-rule c:seven-and-twelve": async (c) => {
    await step(c, "김밥 가짓수", "늘리기", 1);
    await step(c, "라면 가짓수", "늘리기", 2);
    await c.card.getByRole("radio", { name: "그리고: 하나씩 골라요" }).click();
  },

  /* 순열 */
  "h1-permutation s:all-lines.0": (c) => seatAll(c, perms(["지민", "서준", "하윤"], 3)),
  "h1-permutation c:find-all-twelve": (c) => seatAll(c, perms(["지민", "서준", "하윤", "도윤"], 2)),

  /* 조합 */
  "h1-combination s:all-bundles.0": (c) => basketAll(c, combs(["지민", "서준", "하윤", "도윤"], 2)),
  "h1-combination c:triangle-hunt": (c) => basketAll(c, combs(["A", "B", "C", "D", "E"], 3)),

  /* 행렬 */
  "h1-matrix s:table-to-matrix.3": (c) => c.click(/^A의 2행 3열/),
  "h1-matrix s:matrix-equation.0": async (c) => {
    await editCell(c, "X", 1, 1, 3);
    await editCell(c, "X", 2, 1, -2);
    await editCell(c, "X", 2, 2, 5);
  },
  "h1-matrix c:find-x-sub": async (c) => {
    await editCell(c, "X", 1, 1, 2);
    await editCell(c, "X", 1, 2, -1);
    await editCell(c, "X", 2, 1, 2);
  },

  /* 행렬의 곱셈 */
  "h1-matrix-multiplication s:matrix-times-matrix.3": async (c) => {
    await fillCell(c, 1, 1, 4);
    await fillCell(c, 1, 2, 9);
    await fillCell(c, 2, 1, 6);
    await fillCell(c, 2, 2, 3);
  },
  "h1-matrix-multiplication c:fill-2x3": async (c) => {
    await fillCell(c, 1, 1, 7);
    await fillCell(c, 1, 2, 4);
    await fillCell(c, 2, 1, 5);
    await fillCell(c, 2, 2, 6);
  },
  "h1-matrix-multiplication c:commute-hunt": async (c) => {
    // 먼저 E로 만들면 바꿔 곱해도 같지만 E의 실수배라 목표가 아니다. 그다음 (1, 2)를 1로.
    await editCell(c, "B", 2, 1, -1);
    await editCell(c, "B", 1, 2, 1);
  },
};

export default R;
