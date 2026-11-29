/* eslint-disable @typescript-eslint/no-explicit-any */
import { RECIPES, stepTo, seek, moveXY, radio, type Ctx, type Recipe } from "../recipes";

/** 풀이 판(부등식): x항 → 좌변, 상수항 → 우변, x의 계수로 나누며 음수면 부등호 방향 바꾸기 */
async function solveInequalityBoard(c: Ctx) {
  await c.until(
    (s) => s.solved,
    async () => {
      const s = await c.state();
      if (s.choosing) return c.click(s.a < 0 ? "부등호 방향 바꾸기" : "부등호 방향 그대로");
      if (s.c !== 0) return c.click("x항을 좌변으로 이항");
      if (s.b !== 0) return c.click("상수항을 우변으로 이항");
      return c.click("양변을 x의 계수로 나누기");
    },
    8,
  );
}

/** 해를 수직선에: 경계의 점은 키보드로, 방향과 ●/○는 마우스로 */
async function markRay(c: Ctx, boundary: number, dir: "left" | "right", closed: boolean) {
  await c.setSlider(c.slider("경계의 수"), boundary);
  await radio(c, "색칠할 방향", dir === "left" ? "경계보다 작은 쪽" : "경계보다 큰 쪽");
  if ((await c.state()).closed !== closed) await c.card.getByRole("switch", { name: /^경계의 수/ }).click();
}

/** 가감법 작업대: 곱할 수를 맞춰 한 미지수를 없앤 뒤 남은 식을 풀고 대입 */
async function eliminate(c: Ctx, m: number, n: number) {
  await stepTo(c, "①에 곱할 수", (s) => s.m, m);
  await stepTo(c, "②에 곱할 수", (s) => s.n, n);
  await c.click("남은 식 풀기");
  await c.click(/에 대입하기$/);
}

/** 대입법: ②에서 ①이 풀려 있는 문자 자리를 누르고 끝까지 */
async function substitute(c: Ctx, v: "x" | "y") {
  await c.click(`②의 ${v} 자리에 ①을 넣기`);
  for (const b of ["괄호 풀기", "정리해서 풀기", "①에 대입하기"]) await c.click(b);
}

/** 순서쌍 찾기: x, y를 ± 버튼으로 맞춰 해마다 한 번씩 들른다 */
async function visitPairs(c: Ctx, pairs: [number, number][]) {
  for (const [x, y] of pairs) {
    await stepTo(c, "x", (s) => s.x, x);
    await stepTo(c, "y", (s) => s.y, y);
  }
}

/** 탐색 점(2차원)을 키보드로 (x, y)에 */
const probeTo = (c: Ctx, x: number, y: number) => moveXY(c, c.slider("탐색 점"), x, y, async () => (await c.state()).probe);
/** 기울기 계단의 점 P/Q를 키보드로 (x, y)에 */
const pointTo = (c: Ctx, name: "P" | "Q", x: number, y: number) =>
  moveXY(c, c.slider(`점 ${name}`), x, y, async () => (await c.state())[name === "P" ? "p" : "q"]);

Object.assign(RECIPES, {
  // 함수의 뜻
  "m2-function-concept c:find-input": (c) => stepTo(c, "넣는 수 x", (s) => s.x, 5),
  "m2-function-concept c:mystery-machine": (c) =>
    // 규칙을 모르니 수를 하나씩 올려 넣어 보다가 0이 나오면 멈춘다
    c.until((s) => s.value === 0, () => c.card.getByRole("group", { name: "넣는 수 x" }).getByRole("button", { name: "늘리기" }).click(), 10),

  // 연립방정식과 그래프
  "m2-graph-simultaneous s:move-the-line.2": (c) => seek(c, c.slider("② y절편 손잡이"), (s) => s.b2, 4), // y = −x + 4
  "m2-graph-simultaneous c:hunt-solution": (c) => probeTo(c, 3, 1),
  "m2-graph-simultaneous c:make-no-solution": (c) => c.setSlider(c.slider("② 기울기"), -0.5),

  // 부등식의 성질
  "m2-inequality s:multiply-divide.2": (c) => stepTo(c, "계산할 수", (s) => s.k, -3),
  "m2-inequality c:flip-puzzle": async (c) => {
    await radio(c, "양쪽에 똑같이 할 계산", "나누기");
    await stepTo(c, "계산할 수", (s) => s.k, -2);
  },

  // 일차함수와 일차방정식
  "m2-linear-function-equation s:graph-from-equation.1": async (c) => {
    await seek(c, c.slider("x축 위의 점"), (s) => s.xIntercept, 2);
    await seek(c, c.slider("y축 위의 점"), (s) => s.yIntercept, 3);
  },
  "m2-linear-function-equation c:find-four-solutions": async (c) => {
    for (const [x, y] of [[0, 3], [2, 2], [4, 1], [6, 0]]) await probeTo(c, x, y);
  },
  "m2-linear-function-equation c:draw-general-form": async (c) => {
    await c.setSlider(c.slider("a"), 0.5);
    await c.setSlider(c.slider("b"), -2);
  },

  // 일차함수의 식 구하기
  "m2-linear-function-expression c:walk-to-five": async (c) => {
    await c.setSlider(c.slider("기울기"), -2);
    await stepTo(c, "y축 쪽으로 걸음 수", (s) => s.steps, 2);
  },

  // 일차함수의 그래프
  "m2-linear-function-graph s:draw-with-intercepts.2": async (c) => {
    await seek(c, c.slider("x축 위의 점"), (s) => s.xIntercept, 2);
    await seek(c, c.slider("y축 위의 점"), (s) => s.yIntercept, 4);
  },
  "m2-linear-function-graph c:shift-through-point": async (c) => {
    // 마우스로 y절편 손잡이를 위로 끌어 본 뒤 키보드로 마무리
    const knob = c.slider("y절편 손잡이");
    await c.dragBy(knob, 0, -40);
    await seek(c, knob, (s) => s.b, 3);
  },

  // 일차부등식
  "m2-linear-inequality s:divide-negative.2": (c) => solveInequalityBoard(c),
  "m2-linear-inequality s:number-line.2": (c) => markRay(c, -2, "left", false),
  "m2-linear-inequality c:solver-puzzle": (c) => solveInequalityBoard(c),
  "m2-linear-inequality c:mark-puzzle": (c) => markRay(c, -3, "right", true),

  // 연립방정식의 활용
  "m2-simultaneous-application s:check-answer.2": (c) => c.setSlider(c.slider("토끼의 수"), 12),
  "m2-simultaneous-application c:bikes-puzzle": async (c) => {
    await stepTo(c, "두발자전거의 수 x", (s) => s.a, 5);
    await stepTo(c, "세발자전거의 수 y", (s) => s.b, 4);
  },

  // 연립방정식의 풀이
  "m2-simultaneous-equations s:elimination-scale.2": (c) => eliminate(c, 2, 3), // 4x + 6y, 9x − 6y → 더하면 y가 사라진다
  "m2-simultaneous-equations s:substitution.2": (c) => substitute(c, "x"),
  "m2-simultaneous-equations c:bench-puzzle": (c) => eliminate(c, 2, 3), // 6x + 8y, 6x − 9y → 빼면 x가 사라진다
  "m2-simultaneous-equations c:slot-puzzle": (c) => substitute(c, "y"),

  // 기울기
  "m2-slope s:parallel.3": (c) => pointTo(c, "Q", 0, 4),
  "m2-slope s:draw-with-slope.1": async (c) => {
    await pointTo(c, "P", 0, 2);
    await pointTo(c, "Q", 3, 0);
  },
  "m2-slope c:make-slope": async (c) => {
    // 마우스로 Q를 왼쪽 아래로 끌어 본 뒤 키보드로 원점에
    await c.dragBy(c.slider("점 Q"), -30, 30);
    await pointTo(c, "Q", 0, 0);
  },

  // 미지수가 2개인 일차방정식
  "m2-two-variable-equation s:solution-pair.2": (c) => visitPairs(c, [[1, 3], [3, 2], [5, 1]]),
  "m2-two-variable-equation c:all-pairs-puzzle": (c) => visitPairs(c, [[2, 9], [4, 6], [6, 3]]),
} satisfies Record<string, Recipe>);
