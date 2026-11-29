import type { Recipe } from "../recipes";

// 초6 기초 다지기(평면도형의 넓이·직육면체·대응·가능성) 손보기에서 새로 생긴 퍼즐
const R: Record<string, Recipe> = {
  // 겨냥도: '보이지 않는 부분'을 켜고 점선 모서리 3개만 고르기(마우스 둘, 키보드 하나)
  "e6-cuboid-net s:sketch.2": async (c) => {
    await c.card.getByRole("switch", { name: "보이지 않는 부분" }).click();
    const hidden = c.card.getByRole("button", { name: /보이지 않는 모서리/ });
    await hidden.nth(0).click();
    await hidden.nth(1).click();
    await hidden.nth(2).focus();
    await c.page.keyboard.press("Enter");
  },
};
export default R;
