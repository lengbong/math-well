import type { Recipe } from "../recipes";

/** 중1 좌표평면과 그래프 묶음: 손본 퍼즐의 조작 */
const R: Record<string, Recipe> = {
  // 정비례 계단(M1GraphStairs): 계단 높이를 3으로 맞추면 (2, 6)을 지난다
  "m1-direct-proportion s:sign-and-size-of-a.3": (c) => c.setSlider(c.slider("계단 높이 a"), 3),
};
export default R;
