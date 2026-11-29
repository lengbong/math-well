// 고2 삼각함수 묶음(h2-radian, h2-trig-function, h2-trig-graph, h2-sine-cosine-law)의 퍼즐 조작.
// 학생처럼 키보드로만 조작하고, 상태는 읽기만 한다.
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  // 일반각과 호도법: 반 바퀴 = 끈 π개(≈ 3.15)
  "h2-radian s:half-turn.0": (c) => c.setSlider(c.slider("감은 끈(반지름 몇 개)"), 3.15),
  // 60°의 동경과 겹치는 음의 각: −300°
  "h2-radian s:general-angle.2": (c) => c.setSlider(c.slider("돌린 각"), -300),
  // 한 바퀴 = 끈 2π개(≈ 6.3)
  "h2-radian c:full-turn": (c) => c.setSlider(c.slider("감은 끈(반지름 몇 개)"), 6.3),
  // −60°의 동경, 360°~720° 사이: 660°
  "h2-radian c:between-turns": (c) => c.setSlider(c.slider("돌린 각"), 660),

  // 삼각함수의 뜻: sin θ = −1/2, cos θ > 0 → 330°
  "h2-trig-function s:all-angles.2": (c) => c.setSlider(c.slider("돌린 각 θ"), 330),
  // tan θ = −√3, sin θ > 0 → 120°
  "h2-trig-function c:tan-minus-root3": (c) => c.setSlider(c.slider("돌린 각 θ"), 120),

  // 삼각함수의 그래프: y = 2 sin x + 1
  "h2-trig-graph s:stretch.0": async (c) => {
    await c.setSlider(c.slider("a (위아래로 늘이기)"), 2);
    await c.setSlider(c.slider("d (위아래로 옮기기)"), 1);
  },
  // y = 2 sin 2x + 1
  "h2-trig-graph c:build-wave": async (c) => {
    await c.setSlider(c.slider("a (위아래로 늘이기)"), 2);
    await c.setSlider(c.slider("b (옆으로 좁히기)"), 2);
    await c.setSlider(c.slider("d (위아래로 옮기기)"), 1);
  },
  // cos x = k의 해가 2π/3, 4π/3 → k = −1/2(목록의 네 번째, 번호 3)
  "h2-trig-graph s:solve.2": (c) => c.setSlider(c.slider("가로선의 높이 k"), 3),

  // 사인법칙: R = 2에서 a = 2 → C를 B 쪽으로 옮겨 호 BC의 중심각을 60°로
  "h2-sine-cosine-law s:sine-use.0": (c) =>
    c.until(
      (s) => Math.abs(s.a - 2) < 1e-6,
      () => c.press(c.slider("꼭짓점 C"), "ArrowLeft"),
      20,
    ),
  // 코사인법칙: b = 3, c = 5에서 a = 7 → A = 120°
  "h2-sine-cosine-law s:cosine-law.5": (c) => c.setSlider(c.slider("끼인각 A"), 120),
  // A = 60°에서 a = 7 → b = 3, c = 8
  "h2-sine-cosine-law c:make-seven": (c) => c.setSlider(c.slider("변 c (AB)"), 8),
};

export default R;
