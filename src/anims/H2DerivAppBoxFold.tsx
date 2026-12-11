/**
 * 고2 도함수의 활용 — 종이 상자 접기. 한 변이 12 cm인 정사각형 종이의 네 귀퉁이에서 x cm씩 잘라 내고 접으면
 * 밑면 (12 − 2x) × (12 − 2x), 높이 x인 뚜껑 없는 상자가 된다. 부피 V(x) = x(12 − 2x)².
 * - 왼쪽: 상자를 비스듬히 내려다본 그림(실제 길이 비율 그대로 돌려 비춘 그림). 귀퉁이를 걷어 내고 네 날개를 접어 올린다.
 * - 오른쪽: 부피 그래프. x = 1, 2, 3, 4, 5일 때 100, 128, 108, 64, 20을 점으로 찍고 곡선을 잇는다.
 * - 곡선에 댄 보라 자(접선)를 옮기면 오르막에서는 위로, 내리막에서는 아래로 기울고, x = 2에서 평평하다(V′(2) = 0).
 *   V′(x) = 12(x − 2)(x − 6)이라 0 < x < 6에서 평평한 곳은 x = 2뿐이고, 그곳의 부피 128이 가장 크다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Line, MathLabel, Plot, coordWindow, lerp, mix, pts, seg, type Color, type CoordWindow, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { fold: 0, more: 4.2, curve: 9.6, ruler: 12.4, top: 16, end: 19 };

export const meta: AnimMeta = {
  title:
    "한 변이 12 cm인 종이의 네 귀퉁이를 x cm씩 잘라 접은 상자의 부피 V(x) = x(12 − 2x)²는 x가 1, 2, 3, 4, 5일 때 100, 128, 108, 64, 20이고, 곡선에 댄 자가 평평한 x = 2에서 가장 커서 128이다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.fold, caption: "한 변이 $12\\text{ cm}$인 종이의 네 귀퉁이를 $1\\text{ cm}$씩 잘라 내고 접어요. 높이 $1$, 밑면 ${10 \\times 10}$인 상자예요." },
    { at: T.more, caption: "잘라 내는 길이 $x$를 늘리면 높이 $x$는 커지지만 밑면 ${12 - 2x}$는 좁아져요. 부피를 그래프에 점으로 찍어요." },
    { at: T.curve, caption: "${0 < x < 6}$에서 이은 부피 곡선 ${V(x) = x(12 - 2x)^2}$이에요. 꼭대기는 가운데 $3$보다 왼쪽에 있어요." },
    { at: T.ruler, caption: "곡선에 보라 자를 대고 왼쪽으로 옮겨요. 내리막에서는 아래로, 오르막에서는 위로 기울어요." },
    { at: T.top, caption: "자가 평평한 곳(${V'(2) = 0}$)이 꼭대기예요. $2\\text{ cm}$씩 잘라 낸 ${8 \\times 8 \\times 2}$ 상자가 $128$로 가장 커요." },
  ],
  still: T.end,
};

/* ───── 수학: 종이 한 변 12, 자르는 길이 x ───── */

const SIDE = 12;
const vol = (x: number) => x * (SIDE - 2 * x) ** 2;
const dVol = (x: number) => 12 * (x - 2) * (x - 6);

/* ───── 왼쪽: 상자를 비스듬히 내려다본 그림 ───── */

type P3 = readonly [number, number, number];
/** 종이를 돌린 각과 내려다보는 각 */
const TURN = (18 * Math.PI) / 180;
const TILT = (38 * Math.PI) / 180;
/** 1 cm의 화면 길이, 종이 가운데(바닥)의 화면 위치 */
const K = 14.5;
const CX = 124;
const CY = 156;

const proj = ([X, Y, Z]: P3): Pt => {
  const xr = X * Math.cos(TURN) - Y * Math.sin(TURN);
  const yr = X * Math.sin(TURN) + Y * Math.cos(TURN);
  return [CX + K * xr, CY - K * (Z * Math.cos(TILT) + yr * Math.sin(TILT))];
};

/** 보는 쪽(앞·왼쪽 위)과 빛이 오는 쪽 */
const CAM: P3 = [-Math.cos(TILT) * Math.sin(TURN), -Math.cos(TILT) * Math.cos(TURN), Math.sin(TILT)];
const LIGHT: P3 = (() => {
  const v: P3 = [-0.3, -0.6, 1];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
})();

const sub3 = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** 면의 칠: 보이는 쪽 면이 빛을 많이 받을수록 밝다 */
function shade(face: readonly P3[]): Color {
  const n = cross(sub3(face[1], face[0]), sub3(face[3], face[0]));
  const len = Math.hypot(...n) || 1;
  const s = dot3(n, CAM) < 0 ? -1 : 1;
  const b = Math.max(0, (s * dot3(n, LIGHT)) / len);
  return mix(C.surface, C.function, 0.1 + 0.3 * (1 - b));
}

/** 접는 날개 하나: 경첩(바닥과 닿는 변) 두 점과, 바닥에서 바깥으로 나가는 방향 */
type Flap = { hinge: [P3, P3]; out: P3 };

/** 자르는 길이 x, 접은 각 a(0 = 펼침, 1 = 수직)일 때의 바닥과 네 날개(그리는 차례: 뒤 → 오른쪽 → 앞 → 왼쪽) */
function boxFaces(x: number, a: number) {
  const h = SIDE / 2 - x; // 바닥의 반 너비
  const ang = (a * Math.PI) / 2;
  const floor: P3[] = [
    [-h, -h, 0],
    [h, -h, 0],
    [h, h, 0],
    [-h, h, 0],
  ];
  const flaps: Flap[] = [
    { hinge: [[-h, h, 0], [h, h, 0]], out: [0, 1, 0] }, // 뒤
    { hinge: [[h, -h, 0], [h, h, 0]], out: [1, 0, 0] }, // 오른쪽
    { hinge: [[-h, -h, 0], [h, -h, 0]], out: [0, -1, 0] }, // 앞
    { hinge: [[-h, -h, 0], [-h, h, 0]], out: [-1, 0, 0] }, // 왼쪽
  ];
  const tip = (p: P3, o: P3): P3 => [p[0] + o[0] * x * Math.cos(ang), p[1] + o[1] * x * Math.cos(ang), x * Math.sin(ang)];
  const walls = flaps.map(({ hinge: [p, q], out }) => [p, q, tip(q, out), tip(p, out)] as P3[]);
  return { floor, walls };
}

/** 상자(또는 펼친 종이)를 그린다. 경첩은 펼쳤을 때 점선(접는 선), 접기 시작하면 실선 */
function Box({ x, fold, foldLine }: { x: number; fold: number; foldLine: number }) {
  const { floor, walls } = boxFaces(x, fold);
  const poly = (f: readonly P3[]) => pts(f.map(proj));
  const stroke = { stroke: C.function, strokeWidth: 2, strokeLinejoin: "round" as const };
  return (
    <g>
      <polygon points={poly(floor)} style={{ fill: shade(floor) }} />
      {walls.map((w, i) => {
        const [p, q, r, s] = w.map(proj);
        return (
          <g key={i}>
            <polygon points={pts([p, q, r, s])} style={{ fill: shade(w) }} />
            <polyline points={pts([q, r, s, p])} style={{ fill: "none", ...stroke }} />
            <Line from={p} to={q} color={C.function} width={2} opacity={foldLine} />
            <Line from={p} to={q} color={C.function} width={2} dashed opacity={1 - foldLine} />
          </g>
        );
      })}
    </g>
  );
}

/** 잘라 내는 귀퉁이 네 개(위로 들려 사라진다) */
function Corners({ x, lift, opacity }: { x: number; lift: number; opacity: number }) {
  if (opacity <= 0) return null;
  const h = SIDE / 2 - x;
  const o = SIDE / 2;
  const sq = (sx: number, sy: number): P3[] => [
    [sx * h, sy * h, lift],
    [sx * o, sy * h, lift],
    [sx * o, sy * o, lift],
    [sx * h, sy * o, lift],
  ];
  return (
    <g opacity={opacity}>
      {[
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([sx, sy]) => (
        <polygon key={`${sx}${sy}`} points={pts(sq(sx, sy).map(proj))} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2, strokeLinejoin: "round" }} />
      ))}
    </g>
  );
}

/** 상자의 치수: 앞 밑변 아래에 밑면의 한 변, 앞 오른쪽 모서리 옆에 높이 */
function BoxDims({ x, base, height, opacity }: { x: number; base: string; height: string; opacity: number }) {
  if (opacity <= 0) return null;
  const h = SIDE / 2 - x;
  const fl = proj([-h, -h, 0]);
  const fr = proj([h, -h, 0]);
  const top = proj([h, -h, x]);
  return (
    <g opacity={opacity}>
      <MathLabel tex={base} x={(fl[0] + fr[0]) / 2 + 6} y={(fl[1] + fr[1]) / 2 + 22} size={20} color={C.function} />
      <MathLabel tex={height} x={fr[0] + 12} y={(fr[1] + top[1]) / 2} size={20} color={C.function} anchor="start" />
    </g>
  );
}

/* ───── 오른쪽: 부피 그래프 ───── */

const G = coordWindow({ x: [-0.35, 6.55], y: [-14, 178], box: [258, 14, 210, 256] });

/** 정수 x에서 찍는 점과 이름표 자리(점에서 비켜 둔 양) */
const MARKS: { x: number; dx: number; dy: number; anchor: "start" | "middle" | "end" }[] = [
  { x: 1, dx: 10, dy: 12, anchor: "start" },
  { x: 2, dx: 0, dy: -24, anchor: "middle" },
  { x: 3, dx: 10, dy: -12, anchor: "start" },
  { x: 4, dx: 10, dy: -10, anchor: "start" },
  { x: 5, dx: 8, dy: -16, anchor: "start" },
];

/** 점 (x, y)에 댄 기울기 m의 자: 화면에서 길이 2·half인 조각 */
function Ruler({ win, x, y, m, half, opacity }: { win: CoordWindow; x: number; y: number; m: number; half: number; opacity?: number }) {
  const len = Math.hypot(win.ux, win.uy * m);
  const dx = (win.ux / len) * half;
  const dy = ((-win.uy * m) / len) * half;
  const [px, py] = win.P(x, y);
  const a: Pt = [px - dx, py - dy];
  const b: Pt = [px + dx, py + dy];
  return (
    <g opacity={opacity}>
      <Line from={a} to={b} color={C.paper} width={8.5} />
      <Line from={a} to={b} color={C.algebra} width={4.5} />
    </g>
  );
}

/** 자의 기울기(정수로, 양수면 + 붙여서) */
const fmt = (m: number) => {
  const r = Math.round(m);
  if (r === 0) return "0";
  return r > 0 ? `+${r}` : `-${Math.abs(r)}`;
};

/* ───── 시간표 ───── */

/** 접기: 귀퉁이 걷기 → 날개 접기 */
const LIFT = [0.4, 1.2] as const;
const FOLD = [1.4, 2.9] as const;
/** 더 잘라 내기: x = 1 → 2 → 3 → 4 → 5, 한 걸음 0.75초 + 쉼 0.4초 */
const STEP0 = 4.75;
const STEP_GAP = 1.15;
const STEP_LEN = 0.75;
const stepStart = (k: number) => STEP0 + STEP_GAP * k;
/** x가 정수 n에 닿는 시각 */
const arriveAt = (n: number) => (n === 1 ? FOLD[1] + 0.2 : stepStart(n - 2) + STEP_LEN);
/** 자 옮기기: 5 → 0.7, 그다음 0.7 → 2 */
const SLIDE_A = { x0: 5, x1: 0.7, t0: 13, t1: 15.4 };
const SLIDE_B = { x0: 0.7, x1: 2, t0: 16.2, t1: 17.1 };
/** 수로 적은 치수(x = 1일 때, x = 2일 때)와 문자로 적은 치수(움직이는 동안) */
const numberDims = (t: number) => seg(t, FOLD[1] + 0.1, FOLD[1] + 0.4) * (1 - seg(t, 4.35, 4.55)) + seg(t, 17.3, 17.55);
const letterDims = (t: number) => seg(t, 4.55, 4.75) * (1 - seg(t, 17.1, 17.3));

/** t에서 자르는 길이 */
function cutAt(t: number) {
  if (t < SLIDE_A.t0) {
    let x = 1;
    for (let k = 0; k < 4; k++) x += seg(t, stepStart(k), stepStart(k) + STEP_LEN);
    return x;
  }
  if (t < SLIDE_B.t0) return lerp(SLIDE_A.x0, SLIDE_A.x1, seg(t, SLIDE_A.t0, SLIDE_A.t1));
  return lerp(SLIDE_B.x0, SLIDE_B.x1, seg(t, SLIDE_B.t0, SLIDE_B.t1));
}

export default function H2DerivAppBoxFold({ t }: AnimProps) {
  const x = cutAt(t);
  const v = vol(x);
  const fold = seg(t, FOLD[0], FOLD[1]);
  const lift = seg(t, LIFT[0], LIFT[1]);
  const nums = numberDims(t);
  const letters = letterDims(t);

  const traceTo = t < T.curve ? x : 5;
  const ends = seg(t, 9.9, 10.9);
  const formula = seg(t, 11.0, 11.4);
  const rulerOn = seg(t, 12.6, 12.9);
  const topOn = seg(t, 17.3, 17.55);
  const m = dVol(x);
  const xi = t < T.curve ? 1 : 2;

  return (
    <g>
      {/* 왼쪽: 종이와 상자 */}
      <Box x={x} fold={fold} foldLine={seg(t, FOLD[0], FOLD[0] + 0.25)} />
      <Corners x={1} lift={lift * 2.5} opacity={1 - lift} />
      <MathLabel tex="12" x={proj([0, -6, 0])[0] + 6} y={proj([0, -6, 0])[1] + 22} size={20} color={C.inkSoft} opacity={1 - seg(t, LIFT[0], LIFT[0] + 0.3)} />
      <BoxDims x={x} base={`${SIDE - 2 * xi}`} height={`${xi}`} opacity={nums} />
      <BoxDims x={x} base="12 - 2x" height="x" opacity={letters} />
      <MathLabel tex={`V = ${xi} \\times ${SIDE - 2 * xi} \\times ${SIDE - 2 * xi} = ${vol(xi)}`} x={CX} y={272} size={22} color={C.ink} opacity={nums} />
      <MathLabel tex="V(x) = x(12 - 2x)^2" x={CX} y={40} size={22} color={C.function} opacity={formula} />

      {/* 오른쪽: 부피 그래프 */}
      <Axes win={G} xLabel="x" yLabel="V" xTicks={[1, 2, 3, 4, 5, 6]} />
      {t >= arriveAt(1) && <Plot win={G} f={vol} from={1} to={traceTo} color={C.function} width={3} />}
      <Plot win={G} f={vol} from={1} to={0} progress={ends} color={C.function} width={3} />
      <Plot win={G} f={vol} from={5} to={6} progress={ends} color={C.function} width={3} />
      {MARKS.map((k) => {
        const o = seg(t, arriveAt(k.x), arriveAt(k.x) + 0.3);
        if (o <= 0) return null;
        const [px, py] = G.P(k.x, vol(k.x));
        return (
          <g key={k.x} opacity={o}>
            <Dot at={[px, py]} r={4.5} color={C.function} ring={false} />
            <MathLabel tex={`${vol(k.x)}`} x={px + k.dx} y={py + k.dy} size={18} color={C.function} anchor={k.anchor} />
          </g>
        );
      })}

      {/* 곡선에 댄 자와 지금 상자의 점 */}
      {rulerOn > 0 && <Ruler win={G} x={x} y={v} m={m} half={34} opacity={rulerOn} />}
      {topOn > 0 && <circle cx={G.X(2)} cy={G.Y(128)} r={13} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2 }} opacity={topOn} />}
      {t >= arriveAt(1) - 0.2 && <Dot at={G.P(x, v)} r={7} color={C.gold} opacity={seg(t, arriveAt(1) - 0.2, arriveAt(1))} />}

      {/* 자의 기울기 */}
      {rulerOn > 0 && (
        <g opacity={rulerOn}>
          <MathLabel tex="V'(x)" x={466} y={34} size={20} color={C.inkSoft} anchor="end" />
          <MathLabel tex={fmt(m)} x={466} y={68} size={28} color={C.algebra} anchor="end" />
        </g>
      )}
    </g>
  );
}
