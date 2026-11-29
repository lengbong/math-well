// 고3 정적분과 급수 · 넓이·부피·거리 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  // 급수 읽기: 목표 Σ (2/n)(1 + 2k/n)² → 구간 1 ≤ x ≤ 3 (b를 먼저 3으로, 그다음 a를 1로)
  "h3-riemann-sum s:read-series.1": async (c) => {
    await c.setSlider(c.slider("오른쪽 끝 b"), 3);
    await c.setSlider(c.slider("왼쪽 끝 a"), 1);
  },
  // y = x², 0~1: 오른쪽 끝 막대 합 − 1/3 < 0.01이 되는 가장 작은 n = 51
  "h3-riemann-sum c:gap-under-001": (c) => c.setSlider(c.slider("막대 개수 n"), 51),
  // 목표 Σ (3/n)√(1 + 3k/n) → 구간 1 ≤ x ≤ 4
  "h3-riemann-sum c:read-sqrt": async (c) => {
    await c.setSlider(c.slider("오른쪽 끝 b"), 4);
    await c.setSlider(c.slider("왼쪽 끝 a"), 1);
  },

  // 사각뿔(한 변 6, 높이 6): 단면 넓이 9 → 꼭짓점에서 3
  "h3-integral-application c:knife-quarter": (c) => c.setSlider(c.slider("칼의 위치 x"), 3),
  // y = mx와 y = x² 사이 넓이 m³/6 = 9/2 → m = 3
  "h3-integral-application c:area-nine-half": (c) => c.setSlider(c.slider("직선의 기울기 m"), 3),
  // 반지름 5인 구: 단면 넓이 16π → |x| = 3
  "h3-integral-application c:sphere-16pi": (c) => c.setSlider(c.slider("칼의 높이 x"), 3),
};

export default R;
