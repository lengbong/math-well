// 고1 '복소수와 이차방정식', '여러 가지 방정식과 부등식'(연립일차부등식) 퍼즐 조작.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Ctx, Recipe } from "../recipes";

/** Stepper(이름 = 그룹 이름)의 −/+를 마우스로 눌러 read(state)가 value가 되게 */
async function stepTo(c: Ctx, name: string | RegExp, read: (s: any) => number, value: number) {
  const g = c.card.getByRole("group", { name, exact: typeof name === "string" }).first();
  await c.until(
    (s) => read(s) === value,
    async () => {
      const now = read(await c.state());
      await g.getByRole("button", { name: now < value ? "늘리기" : "줄이기" }).click();
    },
    80,
  );
}

const R: Record<string, Recipe> = {
  // 복소수: 실수부분은 마우스로 Stepper, 허수부분은 키보드로 점을 위로
  "h1-complex-number s:complex-point.3": async (c) => {
    await stepTo(c, "실수부분 a", (s) => s.a, -2);
    const z = c.slider("점 z");
    await c.until(
      (s) => s.b === 3,
      () => c.press(z, "ArrowUp"),
      10,
    );
  },
  // 90° 한 번 + 반 바퀴 한 번 = 270°
  "h1-complex-number c:reach-minus-i": async (c) => {
    await c.click("× i");
    await c.click("× (−1)");
  },

  // 판별식: 슬라이더를 키보드로
  "h1-discriminant s:letter-coefficient.1": (c) => c.setSlider(c.slider("k (상수항)"), 4),
  "h1-discriminant c:make-double": (c) => c.setSlider(c.slider("b (x의 계수)"), -4),

  // 근과 계수: x축 위 두 근을 키보드(←/→)로 옮긴다. 한 근은 마우스로 조금 끌어 본 뒤
  "h1-roots-coefficients s:make-equation.1": async (c) => {
    await c.dragBy(c.slider("근 α"), 40, 0);
    await c.setSlider(c.slider("근 α"), 4);
    await c.setSlider(c.slider("근 β"), -2);
  },
  "h1-roots-coefficients c:build-equation": async (c) => {
    await c.setSlider(c.slider("근 α"), -2);
    await c.setSlider(c.slider("근 β"), 3);
  },

  // 연립부등식: ②의 경계를 마우스로 줄인다
  "h1-linear-inequality-system s:special-cases.3": (c) => stepTo(c, "②의 경계", (s) => s.ineqs[1].v, 3),
  "h1-linear-inequality-system c:three-integers": (c) =>
    c.until(
      (s) => s.intCount === 3,
      () => c.card.getByRole("group", { name: "②의 k", exact: true }).getByRole("button", { name: "줄이기" }).click(),
      12,
    ),
};

export default R;
