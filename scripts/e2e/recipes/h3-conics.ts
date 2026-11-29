// 고3 이차곡선 묶음(h3-parabola, h3-ellipse, h3-hyperbola, h3-conic-tangent)의 퍼즐 조작.
// 학생처럼 키보드·마우스로만 조작하고, 상태는 읽기만 한다.
import type { Ctx, Locator, Recipe } from "../recipes";

/** 끌 수 있는 점의 aria-valuetext에서 앞의 수 두 개(x, y)를 읽는다. 예: "P(2, −0.25), …" */
async function xyOf(loc: Locator): Promise<[number, number]> {
  const t = String(await loc.getAttribute("aria-valuetext")).replace(/−/g, "-");
  const m = t.match(/-?\d+(\.\d+)?/g) ?? [];
  return [Number(m[0]), Number(m[1])];
}
/** 키보드로 2차원 점을 (tx, ty)로(가로 먼저, 그다음 세로) */
async function moveXY(c: Ctx, loc: Locator, tx: number, ty: number) {
  for (let i = 0; i < 120; i++) {
    const [x, y] = await xyOf(loc);
    if (Math.abs(x - tx) < 1e-9 && Math.abs(y - ty) < 1e-9) return;
    const key = Math.abs(x - tx) > 1e-9 ? (x < tx ? "ArrowRight" : "ArrowLeft") : y < ty ? "ArrowUp" : "ArrowDown";
    await c.press(loc, key);
  }
  throw new Error(`점을 (${tx}, ${ty})로 못 옮김`);
}
const point = (c: Ctx, name: string) => c.card.getByRole("slider", { name, exact: true }).first();
const radio = (c: Ctx, name: string) => c.card.getByRole("radio", { name, exact: true }).first();

const R: Record<string, Recipe> = {
  // 포물선: 두 줄이 같은 점(y² = 4x 위의 0.25 격자점)에 도장 5개
  "h3-parabola s:stamp.0": async (c) => {
    const P = point(c, "점 P");
    const stops: [number, number][] = [[1, 2], [0, 0], [1, -2], [4, -4], [4, 4], [2.25, 3]];
    for (const [x, y] of stops) {
      await moveXY(c, P, x, y);
      if ((await c.state()).found >= 5) return;
    }
  },
  // 초점 (0, −2): 아래로 열리고 |p| = 2
  "h3-parabola c:focus-below": async (c) => {
    await radio(c, "아래").click();
    await c.setSlider(c.slider("|p| (꼭짓점에서 초점까지)"), 2);
  },
  // 꼭짓점 (1, 2), 초점 (3, 2): 오른쪽, p = 2, m = 1, n = 2
  "h3-parabola c:move-vertex": async (c) => {
    await c.setSlider(c.slider("|p| (꼭짓점에서 초점까지)"), 2);
    await c.setSlider(c.slider("m (꼭짓점 가로 옮기기)"), 1);
    await c.setSlider(c.slider("n (꼭짓점 세로 옮기기)"), 2);
  },

  // 타원: 연필을 곡선을 따라 한 바퀴 가까이
  "h3-ellipse s:draw-with-string.0": (c) =>
    c.until(
      (s) => s.traced >= 0.9,
      () => c.press(point(c, "연필 P"), "ArrowRight"),
      60,
    ),
  // 초점 (±3, 0), 단축 8 → 줄 길이 10, 핀 사이 6
  "h3-ellipse c:set-pins": async (c) => {
    await c.setSlider(c.slider("줄 길이 2a"), 10);
    await c.setSlider(c.slider("핀 사이 거리 2c"), 6);
  },

  // 쌍곡선: 오른쪽 갈래를 아래로 훑고, 다른 갈래로 건너가 위로 훑는다
  "h3-hyperbola s:difference.0": async (c) => {
    await c.until(
      (s) => s.tracedR >= 0.6,
      () => c.press(point(c, "연필 P"), "ArrowDown"),
      40,
    );
    await c.click("다른 갈래로");
    await c.until(
      (s) => s.tracedL >= 0.6,
      () => c.press(point(c, "연필 P"), "ArrowUp"),
      40,
    );
  },
  // 꼭짓점 (±1, 0), 점근선 y = ±2x → a = 1, b = 2
  "h3-hyperbola c:make-asymptotes": async (c) => {
    await c.setSlider(c.slider("a (가로 반폭)"), 1);
    await c.setSlider(c.slider("b (세로 반폭)"), 2);
  },

  // 접선: 타원 x²/12 + y²/4 = 1, 기울기 1 → k = 4
  "h3-conic-tangent s:touch.0": (c) => c.setSlider(c.slider("k (직선을 위아래로)"), 4),
  // 쌍곡선 x² − y²/3 = 1, 기울기 2 → k = 1
  "h3-conic-tangent c:hyperbola-slope-two": (c) => c.setSlider(c.slider("k (직선을 위아래로)"), 1),
};
export default R;
