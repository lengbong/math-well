import { RECIPES, stepper, stepTo, moveXY, type Ctx, type Recipe } from "../recipes";

/** 이차식 타일 직사각형: 변 ax + p, cx + q를 스테퍼로 맞춘다(x의 계수 스테퍼는 maxX > 1일 때만 있다) */
async function tileSides(c: Ctx, p: number, q: number, a?: number) {
  if (a !== undefined) await stepTo(c, "가로 x의 계수", (s) => s.a, a);
  await stepTo(c, "가로 상수항", (s) => s.p, p);
  await stepTo(c, "세로 상수항", (s) => s.q, q);
}
/** 포물선 옮기기: a는 슬라이더로, 꼭짓점은 손잡이를 키보드로 (p, q)까지 */
async function parabola(c: Ctx, a: number | null, p: number, q: number) {
  if (a !== null) await c.setSlider(c.slider("a"), a);
  await moveXY(c, c.slider("꼭짓점 손잡이"), p, q);
}

Object.assign(RECIPES, {
  // 인수분해: 공통인수, 타일 직사각형
  "m3-factorization c:area-common": async (c) => {
    // 4x(2x + 3)
    await stepTo(c, "가로 x의 계수", (s) => s.w, 4);
    await stepTo(c, "세로 x의 계수", (s) => s.coefs[0], 2);
    await stepTo(c, "세로 상수항", (s) => s.coefs[1], 3);
  },
  "m3-factorization c:tile-common": (c) => tileSides(c, 0, 4),
  "m3-factorization-formulas c:tile-signs": (c) => tileSides(c, 5, -3),
  "m3-factorization-formulas c:tile-ac": (c) => tileSides(c, 2, -2, 3), // (3x + 2)(x − 2)

  // 무리수와 실수
  "m3-irrational-real c:plot-two-minus-root5": async (c) => {
    // 중심이나 직사각형을 바꾸면 대각선이 처음 자리로 돌아가므로, 돌리기는 맨 나중에
    await c.setSlider(c.slider("컴퍼스 중심(직사각형의 꼭짓점)"), 2);
    await stepTo(c, "가로", (s) => s.a, 2);
    const tip = c.slider("대각선 끝(원을 따라 돌리기)");
    await c.until((s) => s.side === "left", () => c.press(tip, "ArrowUp"), 80);
  },
  "m3-irrational-real c:root7-digits": async (c) => {
    // 자리마다 "이 칸으로 확대"가 켜질 때까지 숫자를 올린다: 2 → 2.6 → 2.64 → 2.645
    const zoom = c.btn("이 칸으로 확대");
    for (let level = 0; level <= 3; level++) {
      const inc = stepper(c, /^(정수 부분|소수 \d째 자리)$/).getByRole("button", { name: "늘리기" });
      for (let d = 0; d < 9 && (await zoom.isDisabled()); d++) await inc.click();
      await zoom.click();
      await c.waitState((s) => s.places === level);
    }
  },

  // 완전제곱식
  "m3-perfect-square c:complete-25": async (c) => {
    await stepTo(c, "x 막대 수", (s) => s.b, 10);
    await stepTo(c, "오른쪽에 붙인 막대", (s) => s.k, 5);
  },

  // 곱셈 공식: 합과 차의 곱
  "m3-polynomial-multiplication c:vanishing-bars": (c) => tileSides(c, 4, -4),

  // 이차방정식의 활용
  "m3-quadratic-application s:two-moments.5": async (c) => {
    // 올라갈 때(1초)와 내려올 때(5초) 두 순간에 모두 멈춘다
    await c.setSlider(c.slider("시간 t"), 1);
    await c.waitState((s) => s.hits.length === 1);
    await c.setSlider(c.slider("시간 t"), 5);
  },
  "m3-quadratic-application c:garden-puzzle": (c) => c.setSlider(c.slider("길의 폭 x"), 2), // (16 − x)(12 − x) = 140

  // 이차방정식의 해
  "m3-quadratic-equation c:find-both-puzzle": async (c) => {
    // (2x − 3)(x + 2) = 0
    await c.setSlider(c.slider("x의 값"), 1.5);
    await c.waitState((s) => s.found.length === 1);
    await c.setSlider(c.slider("x의 값"), -2);
  },

  // 완전제곱식으로 풀기, 근의 공식
  "m3-quadratic-formula c:complete-puzzle": async (c) => {
    // 막대 8개를 반씩 나누고 귀퉁이 4 × 4를 채운다
    await stepTo(c, "오른쪽 막대 수", (s) => s.k, 4);
    await stepTo(c, "귀퉁이에 채운 넓이", (s) => s.n, 16);
  },
  "m3-quadratic-formula c:one-root-puzzle": (c) => stepTo(c, "c", (s) => s.c, 2), // 16 − 8c = 0

  // 이차함수 y = ax²
  "m3-quadratic-function c:puzzle-through-point": (c) => c.setSlider(c.slider("a"), -0.5),

  // 이차함수 y = ax² + bx + c
  "m3-quadratic-general-form s:draw.1": (c) => parabola(c, -1, -1, 4), // −(x + 1)² + 4
  "m3-quadratic-general-form c:puzzle-vertex-1-2": async (c) => {
    // −(x − 1)² + 2 = −x² + 2x + 1
    await c.setSlider(c.slider("a"), -1);
    await c.setSlider(c.slider("b"), 2);
    await c.setSlider(c.slider("c"), 1);
  },

  // 이차함수 그래프의 평행이동
  "m3-quadratic-translation s:shape-stays.2": (c) => parabola(c, -1, 2, 3),
  "m3-quadratic-translation c:puzzle-two-marks": (c) => parabola(c, null, 2, -1), // 축은 두 점의 한가운데 x = 2

  // 제곱근의 덧셈·뺄셈, 곱셈·나눗셈
  "m3-radical-add-sub c:three-rods-50": async (c) => {
    // √2 + 2√2 + 2√2 = 5√2
    await c.click("√2 막대 더하기");
    await c.click("√8 막대 더하기", 2);
  },
  "m3-radical-mul-div c:simplify-180": async (c) => {
    // 180 = 2² × 3² × 5: 짝이 있는 2와 3을 꺼낸다
    await c.click("근호 안의 2");
    await c.waitState((s) => s.coef === 2);
    await c.click("근호 안의 3");
  },
  "m3-radical-mul-div c:smallest-multiplier": (c) => stepTo(c, "곱할 수", (s) => s.k, 3),

  // 제곱근: 기울어진 정사각형
  "m3-square-root c:area-ten": (c) => c.setSlider(c.slider("아래쪽 꼭짓점"), 3), // 3² + 1² = 10
} satisfies Record<string, Recipe>);
