// 고2 '지수와 로그'(거듭제곱근, 지수의 확장, 로그) 퍼즐 조작.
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
    40,
  );
}

const R: Record<string, Recipe> = {
  // 729 = 3 타일 6장 → 세 묶음(마우스)
  "h2-nth-root s:split-groups.4": (c) => stepTo(c, "묶음 수 n", (s) => s.n, 3),
  // n = 3(마우스), 가로줄 a = −8(키보드)
  "h2-nth-root c:meet-at-minus-two": async (c) => {
    await stepTo(c, "몇 제곱? n", (s) => s.n, 3);
    await c.setSlider(c.slider("가로줄 높이 a"), -8);
  },
  // 8을 세 묶음으로 나눈 한 묶음을 5개 가져오기(키보드: Stepper 버튼에 Enter)
  "h2-rational-exponent c:make-32": async (c) => {
    const inc = c.card.getByRole("group", { name: "가져올 묶음 수 m", exact: true }).getByRole("button", { name: "늘리기" });
    await c.until(
      (s) => s.m === 5,
      () => c.press(inc, "Enter"),
      10,
    );
  },
  // 밑 9로 바꾸고 타일 2장
  "h2-logarithm c:two-tiles-81": async (c) => {
    await c.card.getByRole("radiogroup", { name: "밑(타일 하나의 값)" }).getByRole("radio", { name: "밑 9" }).click();
    await stepTo(c, "타일 수", (s) => s.x, 2);
  },
};

export default R;
