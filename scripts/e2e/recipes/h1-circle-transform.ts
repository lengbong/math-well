// 고1 원의 방정식·도형의 이동 묶음(h1-circle-equation, h1-circle-line, h1-figure-transform)의 퍼즐 조작.
// 학생처럼 키보드·마우스로만 조작하고, 상태는 읽기만 한다.
import type { Ctx, Locator, Recipe } from "../recipes";

/** 끌 수 있는 점의 aria-valuetext 에서 수 두 개(x, y)를 읽는다. 예: "x 2, y −3", "P(2, −3), …" */
async function xyOf(loc: Locator): Promise<[number, number]> {
  const t = String(await loc.getAttribute("aria-valuetext")).replace(/−/g, "-");
  const m = t.match(/-?\d+(\.\d+)?/g) ?? [];
  return [Number(m[0]), Number(m[1])];
}
/** 키보드로 2차원 점을 (tx, ty)로(가로 먼저, 그다음 세로) */
async function moveXY(c: Ctx, loc: Locator, tx: number, ty: number) {
  for (let i = 0; i < 80; i++) {
    const [x, y] = await xyOf(loc);
    if (Math.abs(x - tx) < 1e-9 && Math.abs(y - ty) < 1e-9) return;
    const key = Math.abs(x - tx) > 1e-9 ? (x < tx ? "ArrowRight" : "ArrowLeft") : y < ty ? "ArrowUp" : "ArrowDown";
    await c.press(loc, key);
  }
  throw new Error(`점을 (${tx}, ${ty})로 못 옮김`);
}
const point = (c: Ctx, name: string) => c.card.getByRole("slider", { name, exact: true }).first();

const R: Record<string, Recipe> = {
  // 원의 방정식: 줄이 팽팽한 격자점(반지름 5)을 8군데 이상 차례로 밟는다
  "h1-circle-equation s:taut-rope.0": async (c) => {
    const P = point(c, "점 P");
    const stops: [number, number][] = [[3, 4], [4, 3], [5, 0], [4, -3], [3, -4], [0, -5], [-3, -4], [-4, -3], [-5, 0]];
    for (const [x, y] of stops) {
      await moveXY(c, P, x, y);
      const s = await c.state();
      if (s.found >= 8) return;
    }
  },
  // 식을 보고 원 그리기: (x + 2)² + (y − 1)² = 9
  "h1-circle-equation s:read-equation.0": async (c) => {
    await moveXY(c, point(c, "말뚝 C(중심)"), -2, 1);
    await c.setSlider(c.slider("줄의 길이(반지름)"), 3);
  },
  // 펼친 식 x² + y² + 2x − 4y − 4 = 0 → 중심 (−1, 2), 반지름 3
  "h1-circle-equation c:build-general": async (c) => {
    await moveXY(c, point(c, "말뚝 C(중심)"), -1, 2);
    await c.setSlider(c.slider("줄의 길이(반지름)"), 3);
  },

  // 원과 직선: 기울기 2인 접선은 k = ±5
  "h1-circle-line s:tangent-slope.0": (c) => c.setSlider(c.slider("k (직선을 위아래로)"), 5),
  // 기울기 3/4인 접선: T(5, 0)에서 시계 방향으로 두 칸 → T(3, −4)
  "h1-circle-line c:slope-three-quarters": (c) =>
    c.until(
      (s) => s.tx === 3 && s.ty === -4,
      () => c.press(point(c, "원 위의 점 T"), "ArrowLeft"),
      12,
    ),

  // 도형의 이동: x축에 뒤집고 y축에 뒤집으면 원점 대칭
  "h1-figure-transform s:flag-chain.0": async (c) => {
    await c.click("x축에 뒤집기");
    await c.click("y축에 뒤집기");
  },
  // 원 (x − 1)² + (y − 2)² = 4 → (x + 2)² + (y − 3)² = 4: m = −3, n = 1
  "h1-figure-transform c:move-circle": async (c) => {
    await c.setSlider(c.slider("m (x축 방향으로)"), -3);
    await c.setSlider(c.slider("n (y축 방향으로)"), 1);
  },
};
export default R;
