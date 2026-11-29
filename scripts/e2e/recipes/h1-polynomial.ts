// 고1 다항식 묶음(다항식의 연산, 나머지정리, 인수정리, 여러 가지 방정식) 퍼즐 조작
import type { Ctx, Locator, Recipe } from "../recipes";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** 이름으로 찾은 Stepper의 −/+를 마우스로 눌러 read(state)가 value가 되게 */
async function stepTo(c: Ctx, name: string | RegExp, read: (s: any) => number, value: number) {
  const g = c.card.getByRole("group", { name, exact: typeof name === "string" }).first();
  await c.until(
    (s) => read(s) === value,
    async () => {
      const now = read(await c.state());
      await g.getByRole("button", { name: now < value ? "늘리기" : "줄이기" }).click();
    },
    40,
  );
}

/** Stepper의 +를 상태가 pred를 만족할 때까지 */
async function stepUntil(c: Ctx, name: string, pred: (s: any) => boolean) {
  const inc = c.card.getByRole("group", { name, exact: true }).first().getByRole("button", { name: "늘리기" });
  await c.until(pred, () => inc.click(), 20);
}

/** 키보드 화살표로 끌 수 있는 점을 (tx, ty)로 */
async function moveXY(c: Ctx, loc: Locator, tx: number, ty: number) {
  for (let i = 0; i < 40; i++) {
    const s = await c.state();
    if (s.x === tx && s.y === ty) return;
    const key = s.x !== tx ? (s.x < tx ? "ArrowRight" : "ArrowLeft") : s.y < ty ? "ArrowUp" : "ArrowDown";
    await c.press(loc, key);
  }
  throw new Error(`점을 (${tx}, ${ty})로 못 옮김`);
}

/** 조립제법 판: 후보 단추로 a를 고르고 끝까지 나눈 뒤 몫으로 이어 가기 */
async function synthChain(c: Ctx, roots: string[]) {
  for (const r of roots) {
    await c.card.getByRole("button", { name: new RegExp(`^a를 ${r}(으로|로)$`) }).click();
    await c.click("끝까지");
    await c.waitState((s) => s.finished && s.remainder === 0);
    await c.click("몫으로 이어서 나누기");
  }
}

const R: Record<string, Recipe> = {
  // 다항식의 연산
  "h1-polynomial-operations s:divide-tiles.3": (c) => stepUntil(c, "가로의 1 개수(몫의 상수)", (s) => s.done),
  "h1-polynomial-operations c:tile-floor": (c) => stepTo(c, "가로의 1 개수", (s) => s.a, 4),
  "h1-polynomial-operations c:grid-divide": async (c) => {
    await stepTo(c, "몫의 x² 자리", (s) => s.q[2], 2);
    await stepTo(c, "몫의 x 자리", (s) => s.q[1], 1);
    await stepTo(c, "몫의 1 자리", (s) => s.q[0], 4);
  },

  // 항등식과 나머지정리
  "h1-remainder-theorem s:match-coefficients.3": async (c) => {
    await stepTo(c, "a", (s) => s.right[2], 1);
    await stepTo(c, "b", (s) => s.right[1], -3);
    await stepTo(c, "c", (s) => s.right[0], 5);
  },
  "h1-remainder-theorem c:height-two": async (c) => {
    const pt = c.card.getByRole("slider", { name: "나누는 식의 a" });
    // 마우스로 오른쪽으로 조금 끌어 본 뒤, 키보드로 높이 2인 곳까지
    await c.dragBy(pt, 30, 0);
    await c.until(
      (s) => s.value === 2,
      async () => {
        const s = await c.state();
        await c.press(pt, s.a < 3 ? "ArrowRight" : "ArrowLeft");
      },
      20,
    );
  },
  "h1-remainder-theorem c:identity-shift": async (c) => {
    await stepTo(c, "a", (s) => s.right[2], 1);
    await stepTo(c, "b", (s) => s.right[1], 1);
  },

  // 인수정리와 고차식의 인수분해
  "h1-factor-higher s:factor-all.1": (c) => synthChain(c, ["1", "−2"]),
  "h1-factor-higher c:synthetic-chain": (c) => synthChain(c, ["−1", "2"]),

  // 여러 가지 방정식
  "h1-higher-degree-equation s:system-factor.1": async (c) => {
    const P = c.card.getByRole("slider", { name: "점 P" });
    for (const [x, y] of [[2, 1], [-2, 1], [-2, -1], [2, -1]]) await moveXY(c, P, x, y);
  },
  "h1-higher-degree-equation c:line-parabola": async (c) => {
    const P = c.card.getByRole("slider", { name: "점 P" });
    for (const [x, y] of [[2, 3], [-1, 0]]) await moveXY(c, P, x, y);
  },
};

export default R;
