/* eslint-disable @typescript-eslint/no-explicit-any */
import { RECIPES, stepTo, radio, type Ctx, type Recipe } from "../recipes";

/** 주사위 표: 주사위 A의 눈 x, 주사위 B의 눈 y가 조건에 맞는 칸을 눌러 칠한다(지금 고른 사건으로) */
async function paintDice(c: Ctx, pred: (x: number, y: number) => boolean) {
  for (let x = 1; x <= 6; x++)
    for (let y = 1; y <= 6; y++)
      if (pred(x, y)) await c.card.getByRole("button", { name: new RegExp(`^주사위 A ${x}, 주사위 B ${y}(,|$)`) }).click();
}
/** 주사위 표(사건 두 개): 분홍(첫째 사건)을 칠하고, '칠할 사건'을 둘째로 바꿔 파랑을 칠한다 */
async function paintTwoEvents(c: Ctx, second: string, predA: (x: number, y: number) => boolean, predB: (x: number, y: number) => boolean) {
  await paintDice(c, predA);
  await radio(c, "칠할 사건", second);
  await paintDice(c, predB);
}
/** 동류항 카드에 적힌 식에서 문자 부분(x^{2}, x, 상수항은 "")만 */
const termKey = (tex: string) => tex.replace(/\s/g, "").replace(/^[+-]?\d*/, "");

Object.assign(RECIPES, {
  // 경우의 수
  "m2-counting s:event.2": (c) => paintDice(c, (x, y) => Math.abs(x - y) === 2),
  "m2-counting s:sum-rule.1": (c) =>
    paintTwoEvents(
      c,
      "합이 9",
      (x, y) => x + y === 4,
      (x, y) => x + y === 9,
    ),
  "m2-counting c:icecream-24": async (c) => {
    // 4 × 2 × 3 = 24
    await stepTo(c, "맛 가짓수", (s) => s.counts[0], 4);
    await stepTo(c, "그릇 가짓수", (s) => s.counts[2], 3);
  },
  "m2-counting c:odd-product": (c) => paintDice(c, (x, y) => (x * y) % 2 === 1),

  // 확률
  "m2-probability s:use.2": (c) => paintDice(c, (x, y) => x === y),
  "m2-probability c:product-twelve": (c) => paintDice(c, (x, y) => x * y === 12),
  "m2-probability c:sum-multiple-of-four": (c) => paintDice(c, (x, y) => (x + y) % 4 === 0),

  // 확률의 계산
  "m2-probability-rules s:addition.1": (c) =>
    paintTwoEvents(
      c,
      "합이 10",
      (x, y) => x + y === 3,
      (x, y) => x + y === 10,
    ),
  "m2-probability-rules c:design-quarter": async (c) => {
    // 2/4 × 3/6 = 1/4
    await stepTo(c, "A 칸 수", (s) => s.a, 2);
    await stepTo(c, "B 칸 수", (s) => s.b, 3);
  },
  "m2-probability-rules c:design-at-least": async (c) => {
    // 둘 다 안 일어나는 칸이 3 × 2 = 6칸이면 적어도 하나는 18/24
    await stepTo(c, "A 칸 수", (s) => s.a, 1);
    await stepTo(c, "B 칸 수", (s) => s.b, 4);
  },

  // 지수법칙
  "m2-exponent-laws c:rows-twelve": async (c) => {
    await stepTo(c, "안쪽 지수", (s) => s.m, 3);
    await stepTo(c, "바깥 지수", (s) => s.n, 4);
  },
  "m2-exponent-laws c:leftover-below": async (c) => {
    await stepTo(c, "나누는 쪽 지수", (s) => s.n, 7);
    await c.until(
      (s) => s.done,
      () => c.click("한 쌍 약분하기"),
      10,
    );
  },

  // 단항식의 곱셈과 나눗셈
  "m2-monomial-operations c:area-twelve": async (c) => {
    await stepTo(c, "가로 a의 계수", (s) => s.w, 4);
    await stepTo(c, "세로 b의 계수", (s) => s.coefs[0], 3);
  },
  "m2-monomial-operations c:cancel-all": async (c) => {
    // 계수 → x 두 쌍 → y 세 쌍. 지워진 글자 버튼은 꺼지므로 아직 남은 첫 글자를 누른다
    await c.card.getByRole("button", { name: /^분자의 계수 .*눌러서 약분$/ }).click();
    for (const v of ["x", "y"])
      await c.until(
        (s) => s.coefDone && (v === "x" ? s.cancelledX === 2 : s.cancelledY === 3),
        () => c.card.getByRole("button", { name: `분자의 ${v}, 눌러서 약분` }).first().click(),
        6,
      );
  },

  // 다항식의 계산
  "m2-polynomial-operations c:vanishing-x": async (c) => {
    await c.until(
      (s) => s.groups === 0,
      () => c.click("괄호 풀기"),
      4,
    );
    // 문자 부분이 같은 카드 둘을 차례로 눌러 합친다
    const cards = c.card.locator("button[aria-pressed]");
    await c.until(
      (s) => s.simplest,
      async () => {
        const keys = (await cards.locator("annotation").allTextContents()).map(termKey);
        const j = keys.findIndex((k: string, i: number) => keys.indexOf(k) < i);
        const i = keys.indexOf(keys[j]);
        const merges = (await c.state()).merges;
        // 첫 클릭은 고르기만 하므로 둘째를 누를 때까지 카드 순서가 그대로다
        await cards.nth(i).click();
        await cards.nth(j).click();
        await c.waitState((s) => s.merges === merges + 1);
      },
      8,
    );
  },
  "m2-polynomial-operations c:find-monomial": async (c) => {
    await stepTo(c, "단항식의 계수", (s) => s.monoCoef, -3);
    for (let i = 1; i <= 3; i++) await c.card.getByRole("button", { name: `${i}번째 항에 단항식 곱하기` }).click();
  },
  "m2-polynomial-operations c:area-height": async (c) => {
    await stepTo(c, "세로 x의 계수", (s) => s.coefs[0], 4);
    await stepTo(c, "세로 상수항", (s) => s.coefs[1], 2);
  },

  // 유한소수와 순환소수
  "m2-repeating-decimal c:period-six": async (c) => {
    // 1/7 = 0.142857…
    await stepTo(c, "분모", (s) => s.den, 7);
    await c.until(
      (s) => s.repeating,
      () => c.click("한 자리 더"),
      12,
    );
  },
  "m2-repeating-decimal c:make-thousand": async (c) => {
    // 21/56 = 3/8로 약분해야 7이 사라진다. 8 = 2³이니 5를 세 번
    await c.click("약분하기");
    await c.waitState((s) => s.reduced);
    await c.until(
      (s) => s.den === 1000,
      () => c.click("분자·분모에 ×5"),
      5,
    );
  },

  // 순환소수를 분수로
  "m2-repeating-decimal-to-fraction c:align-416": async (c) => {
    // 아래 식의 배수는 위 식보다 작아야 하니 위 식부터
    await stepTo(c, "위 식의 배수", (s) => s.m, 3);
    await stepTo(c, "아래 식의 배수", (s) => s.n, 2);
  },
} satisfies Record<string, Recipe>);
