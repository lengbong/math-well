// 고3 미적분Ⅱ 여러 가지 함수의 미분 묶음(지수·로그의 미분, 덧셈정리, 삼각함수의 미분)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  /* ── 지수함수와 로그함수의 미분 ── */
  "h3-exp-log-derivative c:find-e": (c) => c.setSlider(c.slider("밑 a"), 2.72),
  "h3-exp-log-derivative c:tangent-through-origin": (c) => c.setSlider(c.slider("곡선 위의 점 P"), 1),

  /* ── 여러 가지 삼각함수와 덧셈정리 ── */
  "h3-trig-addition c:cancel-width": (c) => c.setSlider(c.slider("각 β"), 60),
  "h3-trig-addition c:sec-squared-four": (c) => c.setSlider(c.slider("각 θ"), 60),

  /* ── 삼각함수의 극한과 미분 ── */
  "h3-trig-derivative c:flat-tangent": (c) => c.setSlider(c.slider("곡선 위의 점 P"), 90),
  "h3-trig-derivative c:cos-steepest": (c) => c.setSlider(c.slider("곡선 위의 점 P"), 90),
};

export default R;
