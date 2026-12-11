/**
 * 고2 접선 — 곡선에 자 대기(ruler). 빙판 커브에서 미끄러진 차는 어디로 가는가.
 * 길은 곡선 y = x²(위에서 내려다본 길). 차는 왼쪽 위에서 출발해 길을 따라 달리고, 차의 앞 방향(보라 화살표)은
 * 매 순간 바뀐다. 오른쪽 위 숫자는 앞 방향의 기울기 2x다.
 * 빙판인 점 (1, 1)에서 미끄러진 차는 길을 따라 휘지 못하고 그 순간의 방향으로 곧게 나간다 — 기울기는 2에서 멈춘다.
 * 그 곧은 길은 점 (1, 1)에서 곡선에 살짝 댄 보라 자 y = 2x − 1이고, 보라 계단(오른쪽 1, 위로 2)이 기울기 f′(1) = 2를 보인다.
 * 마지막: x = −1, x = 0에서 미끄러졌다면 자의 기울기는 f′(−1) = −2, f′(0) = 0(평평한 자).
 * 가로·세로 1의 길이가 같다(equal). 차는 길이를 따라 고르게 움직인다(곡선의 길이를 미리 재어 둔다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Label, Line, MathLabel, Plot, alpha, clamp01, coordWindow, lerp, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { drive: 0, slip: 4, ruler: 8.2, anywhere: 12.4, end: 16.5 };

export const meta: AnimMeta = {
  title: "곡선 y = x² 모양의 길을 달리던 차가 빙판인 점 (1, 1)에서 미끄러지면, 그 점에서 곡선에 댄 기울기 2인 직선을 따라 곧게 나간다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.drive, caption: "커브 길을 차가 달려요. 차의 앞 방향(보라 화살표)은 매 순간 바뀌어요. 타원 자리는 빙판이에요." },
    { at: T.slip, caption: "빙판인 점 $(1, 1)$에서 미끄러진 차는 그 순간 향하던 방향으로 곧게 나가요." },
    { at: T.ruler, caption: "그 길은 곡선에 점 $(1, 1)$에서 살짝 댄 자예요. 오른쪽으로 1 가면 위로 2, 기울기는 $f'(1) = 2$예요." },
    { at: T.anywhere, caption: "어디서 미끄러져도 차는 그 점에 댄 자를 따라가요. 그 자의 기울기가 $f'(a)$예요." },
  ],
  still: T.end,
};

/* ───── 좌표 ───── */

const G = coordWindow({ x: [-2.2, 2.7], y: [-1.5, 4.5], box: [14, 12, 240, 276], equal: true });
const f = (x: number) => x * x;
const df = (x: number) => 2 * x;

/* ───── 차가 가는 길: 곡선 위(x = −1.9 → 1), 그다음 접선 위로 곧게 ───── */

const X_START = -1.9;
const X_SLIP = 1;
const X_REST = 0.5; // 첫 장면에서 멈추는 곳
/** 곡선의 길이 표(수학 단위): x = X_START부터 */
const N = 600;
const ARC: { x: number; s: number }[] = (() => {
  const out = [{ x: X_START, s: 0 }];
  let s = 0;
  for (let i = 1; i <= N; i++) {
    const x0 = X_START + ((X_SLIP - X_START) * (i - 1)) / N;
    const x1 = X_START + ((X_SLIP - X_START) * i) / N;
    s += Math.hypot(x1 - x0, f(x1) - f(x0));
    out.push({ x: x1, s });
  }
  return out;
})();
const L_CURVE = ARC[N].s;
const sAt = (x: number) => {
  const i = Math.round(((x - X_START) / (X_SLIP - X_START)) * N);
  return ARC[Math.max(0, Math.min(N, i))].s;
};
const D_REST = sAt(X_REST);
/** 미끄러진 뒤 곧게 가는 거리: (1, 1)에서 (2.35, 3.7)까지 */
const SLIDE_END: Pt = [2.35, f(X_SLIP) + df(X_SLIP) * (2.35 - X_SLIP)];
const L_SLIDE = Math.hypot(SLIDE_END[0] - X_SLIP, SLIDE_END[1] - f(X_SLIP));
const D_END = L_CURVE + L_SLIDE;

/** 곡선 길이 s인 곳의 x(표에서 이분 탐색 후 보간) */
function xOfS(s: number) {
  let lo = 0;
  let hi = N;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (ARC[m].s < s) lo = m;
    else hi = m;
  }
  const a = ARC[lo];
  const b = ARC[hi];
  return lerp(a.x, b.x, b.s === a.s ? 0 : (s - a.s) / (b.s - a.s));
}

/** 시각 t에 차가 간 거리 */
const distAt = (t: number) => (t < T.slip ? D_REST * seg(t, 0.3, 3.6) : lerp(D_REST, D_END, seg(t, 4.2, 7.0)));

/** 거리 d에서 차의 자리(수학 좌표)와 앞 방향의 기울기 */
function carAt(d: number): { at: [number, number]; slope: number } {
  if (d <= L_CURVE) {
    const x = xOfS(d);
    return { at: [x, f(x)], slope: df(x) };
  }
  const m = df(X_SLIP);
  const k = (d - L_CURVE) / Math.hypot(1, m);
  return { at: [X_SLIP + k, f(X_SLIP) + m * k], slope: m };
}

/** 기울기 m인 방향의 화면 단위 벡터 */
const dirOf = (m: number): Pt => {
  const L = Math.hypot(G.ux, G.uy * m);
  return [G.ux / L, (-G.uy * m) / L];
};

/* ───── 그리기 부품 ───── */

/** 위에서 본 작은 차(앞이 heading 방향) */
function Car({ at, slope, opacity }: { at: Pt; slope: number; opacity?: number }) {
  const [ux, uy] = dirOf(slope);
  const deg = (Math.atan2(uy, ux) * 180) / Math.PI;
  return (
    <g transform={`translate(${r2(at[0])} ${r2(at[1])}) rotate(${r2(deg)})`} opacity={opacity}>
      <rect x={-14} y={-7.5} width={28} height={15} rx={4.5} style={{ fill: C.number, stroke: C.ink, strokeWidth: 1.3 }} />
      <rect x={3.5} y={-5.5} width={5.5} height={11} rx={1.5} style={{ fill: alpha(C.paper, 0.85), stroke: C.ink, strokeWidth: 0.8 }} />
      <rect x={-11} y={-5} width={3.5} height={10} rx={1.2} style={{ fill: alpha(C.paper, 0.85), stroke: C.ink, strokeWidth: 0.8 }} />
    </g>
  );
}

/** 점 (a, f(a))에서 곡선에 댄 자(접선)를 x = a − back … a + fwd 사이에 그린다 */
function Ruler({ a, back, fwd, progress, width = 3.5 }: { a: number; back: number; fwd: number; progress: number; width?: number }) {
  const m = df(a);
  const at = (x: number): Pt => G.P(x, f(a) + m * (x - a));
  return (
    <g>
      <Line from={at(a)} to={at(a - back)} color={C.algebra} width={width} progress={progress} />
      <Line from={at(a)} to={at(a + fwd)} color={C.algebra} width={width} progress={progress} />
    </g>
  );
}

/** 앞 방향 기울기 숫자(소수 한 자리) */
const fmt = (v: number) => {
  const r = Math.round(v * 10) / 10;
  return Math.abs(r) < 0.05 ? "0.0" : r.toFixed(1);
};

/* ───── 장면 ───── */

const ICE = G.P(X_SLIP, f(X_SLIP));
const ICE_DEG = (Math.atan2(dirOf(df(X_SLIP))[1], dirOf(df(X_SLIP))[0]) * 180) / Math.PI;
/** 다른 곳에서 미끄러졌다면 */
const GHOSTS = [
  { a: -1, appear: 12.6, row: "f'(-1) = -2" },
  { a: 0, appear: 13.8, row: "f'(0) = 0" },
];
const PANEL_X = 278;
const ROWS_Y = [130, 170, 210, 250];

export default function H2TangentCarSlide({ t }: AnimProps) {
  const car = carAt(distAt(t));
  const carP = G.P(car.at[0], car.at[1]);
  const slipped = distAt(t) > L_CURVE;
  const [hx, hy] = dirOf(car.slope);
  const arrowOn = 1 - seg(t, 7.2, 7.6);
  const ruler = seg(t, 7.2, 7.9);
  const stairH = seg(t, 8.6, 9.2);
  const stairV = seg(t, 9.2, 9.8);
  const stairNum = seg(t, 9.8, 10.2);
  const rows = [seg(t, 10.2, 10.6), seg(t, 10.6, 11.0), seg(t, 13.4, 13.8), seg(t, 14.6, 15.0)];
  const touch = slipped ? 1 : 0;

  return (
    <g>
      <Axes win={G} xLabel="x" yLabel="y" xTicks={[-2, -1, 1, 2]} yTicks={[1, 2, 3, 4]} />

      {/* 길: 넓은 길 바닥, 빙판, 가운데 곡선 */}
      <Plot win={G} f={f} from={-2.12} to={2.12} color={C.functionSoft} width={16} />
      <ellipse
        cx={r2(ICE[0])}
        cy={r2(ICE[1])}
        rx={22}
        ry={12}
        transform={`rotate(${r2(ICE_DEG)} ${r2(ICE[0])} ${r2(ICE[1])})`}
        style={{ fill: C.paper, stroke: C.function, strokeWidth: 1.2 }}
      />
      <Line from={[ICE[0] - 9, ICE[1] + 2]} to={[ICE[0] - 2, ICE[1] - 6]} color={C.functionSoft} width={2} />
      <Line from={[ICE[0] + 2, ICE[1] + 6]} to={[ICE[0] + 8, ICE[1] - 1]} color={C.functionSoft} width={2} />
      <Plot win={G} f={f} from={-2.12} to={2.12} color={C.function} width={2.5} />

      {/* 다른 곳에서 미끄러졌다면 */}
      {GHOSTS.map((g) => {
        const o = seg(t, g.appear, g.appear + 0.4);
        if (o <= 0) return null;
        return (
          <g key={g.a}>
            <Ruler a={g.a} back={0.75} fwd={0.75} progress={seg(t, g.appear + 0.4, g.appear + 1.0)} width={3} />
            <Car at={G.P(g.a, f(g.a))} slope={df(g.a)} opacity={0.55 * o} />
          </g>
        );
      })}

      {/* 미끄러진 길(자)과 계단 */}
      <Ruler a={X_SLIP} back={1.25} fwd={1.65} progress={ruler} />
      <Line from={G.P(1, 1)} to={G.P(2, 1)} color={C.algebra} width={3} progress={stairH} />
      <Line from={G.P(2, 1)} to={G.P(2, 3)} color={C.algebra} width={3} progress={stairV} />
      <MathLabel tex="1" x={G.X(1.55)} y={G.Y(1) - 13} size={20} color={C.algebra} opacity={stairNum} />
      <MathLabel tex="2" x={G.X(2) + 14} y={G.Y(2)} size={20} color={C.algebra} opacity={stairNum} />

      {/* 미끄러진 자국 */}
      {slipped && <Line from={G.P(1, 1)} to={carP} color={C.number} width={2.5} dashed />}
      <Dot at={G.P(1, 1)} r={6} color={C.number} opacity={touch} />
      <MathLabel tex="(1, 1)" x={G.X(1) + 12} y={G.Y(1) + 19} size={20} anchor="start" halo opacity={touch} />

      {/* 차와 앞 방향 */}
      <Arrow from={[carP[0] + hx * 16, carP[1] + hy * 16]} to={[carP[0] + hx * 52, carP[1] + hy * 52]} color={C.algebra} width={3} opacity={arrowOn} />
      <Car at={carP} slope={car.slope} />

      {/* 오른쪽: 앞 방향의 기울기 */}
      <Label x={PANEL_X} y={40} size={18} color={C.inkSoft} anchor="start">
        앞 방향의 기울기
      </Label>
      <MathLabel tex={fmt(car.slope)} x={PANEL_X} y={76} size={30} color={C.algebra} anchor="start" />
      <MathLabel tex="f'(x) = 2x" x={PANEL_X} y={ROWS_Y[0]} anchor="start" opacity={rows[0]} />
      <MathLabel tex="f'(1) = \textcolor{algebra}{2}" x={PANEL_X} y={ROWS_Y[1]} anchor="start" opacity={rows[1]} />
      {GHOSTS.map((g, i) => (
        <MathLabel key={g.a} tex={g.row} x={PANEL_X} y={ROWS_Y[2 + i]} anchor="start" opacity={clamp01(rows[2 + i])} />
      ))}
    </g>
  );
}
