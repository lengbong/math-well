// 고1 이차방정식과 이차함수 · 최대최소 · 이차부등식 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  // 이차방정식과 이차함수: 직선 y = 2x + n을 내려 y = x²에 접하게(n = −1)
  "h1-quadratic-eq-function s:tangent-line.1": async (c) => {
    // 마우스로 보라 점을 조금 내린 뒤, 슬라이더로 맞춘다
    await c.dragBy(c.slider("직선의 y절편 점"), 0, 30);
    await c.setSlider(c.slider("직선의 y절편 n"), -1);
  },
  // 원점을 지나는 직선 y = mx를 기울여 y = x² + 1에 접하게(m = 2)
  "h1-quadratic-eq-function c:rotate-touch": (c) => c.setSlider(c.slider("직선의 기울기 m"), 2),

  // 최대·최소: 울타리 16 m, 벽 이용 → x = 4에서 넓이 32
  "h1-quadratic-max-min s:fence.6": (c) => c.setSlider(c.slider("벽에 수직인 변 x"), 4),
  // 창문을 3 ≤ x ≤ 4로: 오른쪽 끝을 먼저 4로, 그다음 왼쪽 끝을 3으로
  "h1-quadratic-max-min c:window-4-1": async (c) => {
    await c.setSlider(c.slider("범위의 오른쪽 끝"), 4);
    await c.setSlider(c.slider("범위의 왼쪽 끝"), 3);
  },

  // 이차부등식: 꼭짓점 (0, −1) → (2, −1)
  // (화살표 한 번에 x는 0.5, y는 1씩)
  "h1-quadratic-inequality s:make-shadow.1": (c) => c.press(c.slider("꼭짓점"), "ArrowRight", 4),
  // 꼭짓점 (0, −1) → (2, −4), 부등호 ≥
  "h1-quadratic-inequality c:build-outside": async (c) => {
    const v = c.slider("꼭짓점");
    await c.press(v, "ArrowRight", 4);
    await c.press(v, "ArrowDown", 3);
    await c.card.getByRole("radio", { name: "y >= 0" }).click();
  },
};

export default R;
