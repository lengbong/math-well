/* eslint-disable @typescript-eslint/no-explicit-any */
import { RECIPES, seek, moveXY, type Ctx, type Locator, type Recipe } from "../recipes";

type XY = [number, number];

/** 상태에 적힌 좌표(read)를 보며 키보드로 점을 (x, y)로 */
const keyTo = (c: Ctx, name: string, read: (s: any) => XY, x: number, y: number) => moveXY(c, c.slider(name), x, y, async () => read(await c.state()));

/** 상태가 더 바뀌지 않을 때까지 기다렸다가 읽는다 */
async function settledState(c: Ctx) {
  let prev = JSON.stringify(await c.state());
  for (let i = 0; i < 20; i++) {
    await c.wait(60);
    const now = JSON.stringify(await c.state());
    if (now === prev) break;
    prev = now;
  }
  return c.state();
}

/**
 * 마우스로 점을 잡고 수학 좌표 target 쪽으로 끈다. 자석처럼 붙는 점(화살표 걸음으로는 정확히 못 가는 자리)에 쓴다.
 * 화면 배율은 모르므로, 끈 만큼 좌표가 얼마나 바뀌었는지 보고 고쳐 가며 done이 될 때까지 다가간다.
 */
async function dragPointTo(c: Ctx, loc: Locator, read: (s: any) => XY, target: XY, done: (s: any) => boolean) {
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (!box) throw new Error("끌 점이 화면에 없음");
  const m0: XY = [box.x + box.width / 2, box.y + box.height / 2];
  const p0 = read(await c.state());
  let m = m0;
  let scale = 40; // 1칸이 몇 px인지(어림값에서 시작)
  await c.page.mouse.move(m[0], m[1]);
  await c.page.mouse.down();
  try {
    for (let i = 0; i < 10; i++) {
      const s = await settledState(c);
      if (done(s)) return;
      const p = read(s);
      const moved = Math.hypot(p[0] - p0[0], p[1] - p0[1]);
      if (moved > 0.3) scale = Math.hypot(m[0] - m0[0], m[1] - m0[1]) / moved;
      m = [m[0] + (target[0] - p[0]) * scale, m[1] - (target[1] - p[1]) * scale];
      await c.page.mouse.move(m[0], m[1], { steps: 8 });
    }
    const s = await settledState(c);
    if (!done(s)) throw new Error(`점을 (${target})로 못 끎: ${JSON.stringify(read(s))}`);
  } finally {
    await c.page.mouse.up();
  }
}

/** 세 변이 a(밑변), b, c인 삼각형에서 밑변 왼쪽 끝을 원점으로 본 꼭짓점 */
const apexOf = (a: number, b: number, c: number): XY => {
  const x = (a * a + c * c - b * b) / (2 * a);
  return [x, Math.sqrt(c * c - x * x)];
};

Object.assign(RECIPES, {
  // 삼각형의 외심과 내심
  // B(−3, −1), C(3, −1)은 고정. A를 B 바로 위로 옮기면 ∠B가 직각
  "m2-circumcenter-incenter s:circumcenter-position.1": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, -3, 3),
  // 이등변삼각형(5, 5, 6)의 내심은 (0, 0.5). 가까이 가면 붙는다
  "m2-circumcenter-incenter s:incenter.1": (c) => dragPointTo(c, c.slider("점 P"), (s) => s.P, [0, 0.5], (s) => s.atCenter),
  // A를 C보다 오른쪽으로 넘기면 ∠C가 둔각
  "m2-circumcenter-incenter c:circumcenter-outside": (c) => c.until((s) => s.where === "outside", () => c.press(c.slider("꼭짓점 A"), "ArrowRight"), 12),

  // 이등변삼각형
  "m2-isosceles-triangle s:base-angles.0": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, 0, 2.5),
  "m2-isosceles-triangle s:converse.1": (c) => c.setSlider(c.slider("∠C"), 50),
  "m2-isosceles-triangle c:make-base-55": (c) => c.setSlider(c.slider("꼭지각 ∠A"), 70),
  // 밑변이 6이므로 높이가 3일 때 꼭지각이 직각
  "m2-isosceles-triangle c:right-isosceles": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, 0, 3),

  // 삼각형의 두 변의 중점, 무게중심
  "m2-midpoint-centroid s:why-half.1": async (c) => seek(c, c.slider("변 AC 위의 점 E"), (s) => s.ns, (await c.state()).nt),
  "m2-midpoint-centroid c:find-balance": async (c) => {
    // 받침점은 (6.5, 1.8)에서 시작하고 무게중심은 (6, 3.17)쯤. 왼쪽으로 조금, 그다음 위로 올리다 보면 붙는다
    const P = c.slider("받침점 P");
    await c.press(P, "ArrowLeft", 2);
    await c.until((s) => s.balanced, () => c.press(P, "ArrowUp"), 8);
  },
  // MN = BC ÷ 2이므로 BC를 7로
  "m2-midpoint-centroid c:make-mn": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 8, 1),

  // 평행선 사이의 선분의 길이의 비
  "m2-parallel-line-ratio s:converse.1": async (c) => seek(c, c.slider("변 AC 위의 점 E"), (s) => s.ns, (await c.state()).nt),
  "m2-parallel-line-ratio c:set-one-to-three": (c) => seek(c, c.slider("가운데 직선 m"), (s) => s.nt, 3),

  // 평행사변형: D = A + C − B
  "m2-parallelogram s:conditions.1": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 4, 2),
  // D를 안쪽으로 당겨 등변사다리꼴로(AD ∥ BC, AB = DC)
  "m2-parallelogram s:not-enough.1": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 0, 2),
  "m2-parallelogram c:fourth-vertex": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 4, 2),

  // 피타고라스 정리
  "m2-pythagorean s:proof.1": async (c) => {
    // 하나는 마우스로 끝까지 끌고(오른쪽 아래 삼각형은 위로 b칸), 나머지는 키보드로
    await c.dragBy(c.slider("오른쪽 아래 삼각형"), 0, -400, 16);
    await c.waitState((s) => s.moved === 1);
    await c.press(c.slider("오른쪽 위 삼각형"), "Enter");
    await c.press(c.slider("왼쪽 위 삼각형"), "Enter");
  },
  // 9 + 4 = 13
  "m2-pythagorean c:make-thirteen": (c) => c.setSlider(c.slider("점 A (변 b의 길이)"), 2, { vertical: true }),
  "m2-pythagorean c:right-angle-hinge": (c) => seek(c, c.slider("꼭짓점 A"), (s) => s.angle, 90),

  // 직각삼각형의 합동 조건
  // B(−3, 0)에서 35° 방향으로 5만큼 간 자리 하나뿐
  "m2-right-triangle-congruence s:rha.0": (c) => {
    const t = (35 * Math.PI) / 180;
    return dragPointTo(c, c.slider("꼭짓점 A"), (s) => s.A, [-3 + 5 * Math.cos(t), 5 * Math.sin(t)], (s) => s.complete);
  },
  "m2-right-triangle-congruence s:angle-bisector.1": async (c) => {
    // 변 OY가 3 : 4로 기울어 있어 거리가 같은 점은 x = 2y 위에 있다
    for (const [x, y] of [[2, 1], [4, 2], [6, 3]]) await keyTo(c, "점 P", (s) => s.P, x, y);
  },
  // 다른 한 변이 빗변만큼 길어지면 삼각형이 안 된다
  "m2-right-triangle-congruence c:no-triangle": (c) => c.setSlider(c.slider("변 BC"), 4),
  "m2-right-triangle-congruence c:distance-three": (c) => keyTo(c, "점 P", (s) => s.P, 6, 3),

  // 닮음
  "m2-similarity c:make-similar": async (c) => {
    await c.setSlider(c.slider("가로 배율"), 1.5);
    await c.setSlider(c.slider("세로 배율"), 1.5);
  },

  // 여러 가지 사각형(평행사변형 모드: D는 따라온다)
  "m2-special-quadrilaterals s:rectangle.1": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, -4, 2),
  // AB가 (1, 3)이므로 BC를 (3, 1)로 하면 길이가 같다
  "m2-special-quadrilaterals s:rhombus.1": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 1, 0),
  "m2-special-quadrilaterals s:isosceles-trapezoid.1": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 2, 2),
  "m2-special-quadrilaterals c:make-rhombus": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 1, 0),
  // AB가 (1, 3)이므로 BC를 (3, −1)로 하면 수직이고 길이가 같다
  "m2-special-quadrilaterals c:tilted-square": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 1, -2),

  // 삼각형의 닮음 조건(△ABC의 세 변 4, 3.5, 2.5, E는 (5.6, 0.6))
  "m2-triangle-similarity s:one-angle.1": (c) => {
    // ∠E = ∠B인 반직선 위, 닮음이 되는 자리(E에서 3.75)보다 가까운 2만큼 떨어진 곳
    const [x, y] = apexOf(4, 3.5, 2.5);
    return dragPointTo(c, c.slider("꼭짓점 D"), (s) => s.D, [5.6 + (2 * x) / 2.5, 0.6 + (2 * y) / 2.5], (s) => s.complete && !s.similar);
  },
  "m2-triangle-similarity c:shrink-sss": (c) => {
    const [x, y] = apexOf(4, 3.5, 2.5);
    return dragPointTo(c, c.slider("꼭짓점 D"), (s) => s.D, [5.6 + x / 2, 0.6 + y / 2], (s) => s.similar);
  },
} satisfies Record<string, Recipe>);
