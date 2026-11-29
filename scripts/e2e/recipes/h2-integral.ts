// 고2 부정적분 · 정적분 · 정적분의 활용 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  // 부정적분: 기울기 2x − 2인 곡선을 (3, 4)를 지나게(C = 1)
  "h2-antiderivative s:through-point.1": (c) => c.setSlider(c.slider("적분상수 C"), 1),
  // 기울기 3x² → x³의 계수 1
  "h2-antiderivative c:build-cube": (c) => c.setSlider(c.slider("x³의 계수"), 1),
  // 기울기 x² − 1 → (3, 5)를 지나게(C = −1)
  "h2-antiderivative c:shift-through": (c) => c.setSlider(c.slider("적분상수 C"), -1),

  // 정적분: ∫₀ᵇ (x − 1)dx = 0 → b = 3에서 2로(화살표 한 번에 0.5)
  "h2-definite-integral s:signed.1": (c) => c.press(c.slider("오른쪽 끝 b"), "ArrowLeft", 2),
  // ∫₀ᵇ 2x dx = 4 → b = 1에서 2로
  "h2-definite-integral c:triangle-b": (c) => c.press(c.slider("오른쪽 끝 b"), "ArrowRight", 2),
  // ∫₀ᵇ (x² − 2x)dx = 0 → b = 2에서 3으로
  "h2-definite-integral c:cancel-out": (c) => c.press(c.slider("오른쪽 끝 b"), "ArrowRight", 2),

  // 정적분의 활용: v = 4 − 2t, 출발점으로 돌아오는 t = 4
  "h2-integral-application s:back-and-forth.4": (c) => c.setSlider(c.slider("시각 t"), 4),
  // y = x²과 y = x + 2의 교점 x = −1, 2에 끝점 맞추기(a: 0 → −1, b: 1 → 2)
  "h2-integral-application c:snap-to-meets": async (c) => {
    await c.press(c.slider("왼쪽 끝 a"), "ArrowLeft", 2);
    await c.press(c.slider("오른쪽 끝 b"), "ArrowRight", 2);
  },
  // 움직인 거리 5 m → t = 3
  "h2-integral-application c:distance-five": (c) => c.setSlider(c.slider("시각 t"), 3),
};

export default R;
