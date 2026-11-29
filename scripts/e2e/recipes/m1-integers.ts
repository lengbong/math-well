import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  // 범위 수직선: 양 끝을 −4, 4로 옮기고 오른쪽 끝 '포함'을 끈다(−4 초과 4 미만)
  "m1-absolute-value s:inequality.4": async (c) => {
    await c.setSlider(c.slider("왼쪽 끝"), -4);
    await c.setSlider(c.slider("오른쪽 끝"), 4);
    await c.card.getByRole("switch", { name: /오른쪽 끝/ }).click();
  },
};

export default R;
