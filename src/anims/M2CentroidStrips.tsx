/**
 * 중2 무게중심 — 삼각형 판이 균형을 잡는 점과 2 : 1.
 * △ABC: A(2.8, 4.6), B(0, 0), C(8, 0). D, E, F는 변 BC, CA, AB의 중점.
 * 변 BC에 평행한 띠(A에서 u ∈ [k/7, (k+1)/7]인 부분)의 가운데 점은 A + u(D − A), 곧 중선 AD 위에 있다.
 *   (띠의 양 끝이 A + u(B − A), A + u(C − A)이므로 가운데는 A + u((B + C)/2 − A))
 * 변 CA, AB에 평행한 띠도 같아서 가운데 점이 중선 BE, CF 위에 놓인다. 세 중선은 G = (A + B + C)/3에서 만난다.
 * G를 중심으로 절반으로 줄이고 반 바퀴 돌리면 꼭짓점 V는 G − (V − G)/2로 간다:
 *   A → (B + C)/2 = D, B → E, C → F. 그래서 GD는 GA의 절반, 곧 AG : GD = 2 : 1.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, alpha, coordWindow, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { ad: 0, be: 4, cf: 8, turn: 11.5, ratio: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "삼각형 판은 세 중선이 만나는 점에서 균형을 잡아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.ad, caption: "판을 변 BC에 평행한 띠로 잘라요. 띠마다 균형이 잡히는 가운데 점들은 중선 AD 위에 놓여요." },
    { at: T.be, caption: "변 CA에 평행한 띠의 가운데 점들은 중선 BE 위에 놓여요. 두 중선은 점 G에서 만나요." },
    { at: T.cf, caption: "변 AB에 평행한 띠로 잘라도 중선 CF가 G를 지나요. 판은 세 중선이 만나는 G에서 균형을 잡아요." },
    { at: T.turn, caption: "△ABC를 G를 중심으로 절반으로 줄인 다음 반 바퀴 돌리면 △DEF에 꼭 겹쳐요. A는 D로 가요." },
    { at: T.ratio, caption: "GD는 GA의 절반이라 GD 두 개가 GA를 꼭 채워요. 그래서 무게중심 G는 중선을 $2 : 1$로 나눠요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-1.15, 9.18], y: [-0.95, 5.3], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

const A: Pt = [2.8, 4.6];
const B: Pt = [0, 0];
const Cc: Pt = [8, 0];
const midOf = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const D = midOf(B, Cc);
const E = midOf(Cc, A);
const F = midOf(A, B);
const G: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
const along = (p: Pt, q: Pt, u: number): Pt => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];

const N_STRIPS = 7;
const GAP = 0.012;

const PLATE_FILL = mix(C.surface, C.geometry, 0.12);
const STRIP_FILL = mix(C.surface, C.number, 0.3);
const STRIP_EDGE = alpha(C.number, 0.75);
const BLUE = C.function;
const PURPLE = C.algebra;
const PINK = C.data;
const GOLD = C.gold;
const GOOD = C.good;

/** 꼭짓점 V의 맞은편 변 XY에 평행한 띠 k개(V에서 잰 비율 u로 자른다) */
function Strips({ v, x, y, show }: { v: Pt; x: Pt; y: Pt; show: (i: number) => number }) {
  return (
    <g>
      {Array.from({ length: N_STRIPS }, (_, i) => {
        const p = show(i);
        if (p <= 0) return null;
        const u0 = i / N_STRIPS + GAP;
        const u1 = (i + 1) / N_STRIPS - GAP;
        const quad = [along(v, x, u0), along(v, y, u0), along(v, y, u1), along(v, x, u1)].map(P);
        return <polygon key={i} points={pts(quad)} opacity={p} style={{ fill: STRIP_FILL, stroke: STRIP_EDGE, strokeWidth: 1.2 }} />;
      })}
    </g>
  );
}

/** 띠마다의 가운데 점: 꼭짓점 V와 맞은편 변의 중점 M을 잇는 중선 위 */
function Middles({ v, m, color, show }: { v: Pt; m: Pt; color: string; show: (i: number) => number }) {
  return (
    <g>
      {Array.from({ length: N_STRIPS }, (_, i) => {
        const p = show(i);
        if (p <= 0) return null;
        return <Dot key={i} at={P(along(v, m, (i + 0.5) / N_STRIPS))} r={4} color={color} opacity={p} />;
      })}
    </g>
  );
}

/** 선분 pq의 가운데를 가로지르는 짧은 금(같은 길이 표시) */
function TickMark({ p, q, color, len = 13 }: { p: Pt; q: Pt; color: string; len?: number }) {
  const a = P(p);
  const b = P(q);
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  return <Line from={[m[0] - (n[0] * len) / 2, m[1] - (n[1] * len) / 2]} to={[m[0] + (n[0] * len) / 2, m[1] + (n[1] * len) / 2]} color={color} width={2.4} />;
}

/** 화면 위 점에서 (dx, dy)px 떨어진 곳 */
const off = (p: Pt, dx: number, dy: number): [number, number] => {
  const q = P(p);
  return [q[0] + dx, q[1] + dy];
};

/** 변 pq의 중점에서 삼각형 바깥쪽(맞은편 꼭짓점 o에서 먼 쪽)으로 d px */
const outside = (p: Pt, q: Pt, o: Pt, d: number): [number, number] => {
  const m = midOf(p, q);
  let n: Pt = [-(q[1] - p[1]), q[0] - p[0]];
  if ((m[0] - o[0]) * n[0] + (m[1] - o[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const L = Math.hypot(n[0], n[1]);
  return off(m, (n[0] / L) * d, (-n[1] / L) * d);
};

/** G를 중심으로 s배로 줄이고 θ만큼 돌린 점 */
const spin = (v: Pt, s: number, th: number): Pt => {
  const dx = v[0] - G[0];
  const dy = v[1] - G[1];
  return [G[0] + s * (dx * Math.cos(th) - dy * Math.sin(th)), G[1] + s * (dx * Math.sin(th) + dy * Math.cos(th))];
};

/** GD와 길이가 같은 금색 도막(양 끝을 조금 띄워 도막끼리 구별되게) */
function Piece({ from, to }: { from: Pt; to: Pt }) {
  const a = P(from);
  const b = P(to);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const g = 3;
  return <Line from={[a[0] + u[0] * g, a[1] + u[1] * g]} to={[b[0] - u[0] * g, b[1] - u[1] * g]} color={GOLD} width={4.5} />;
}

export default function M2CentroidStrips({ t }: AnimProps) {
  // 1. 변 BC에 평행한 띠 → 중선 AD
  const bcOut = 1 - seg(t, 4.1, 4.5);
  const bcStrip = (i: number) => seg(t, 0.3 + 0.12 * i, 0.6 + 0.12 * i) * bcOut;
  const bcDot = (i: number) => seg(t, 1.5 + 0.1 * i, 1.7 + 0.1 * i) * bcOut;
  const ad = seg(t, 2.4, 3.3);
  const dMark = seg(t, 3.1, 3.5);
  // 2. 변 CA에 평행한 띠 → 중선 BE, G
  const caOut = 1 - seg(t, 8.1, 8.5);
  const caStrip = (i: number) => seg(t, 4.6 + 0.1 * i, 4.9 + 0.1 * i) * caOut;
  const caDot = (i: number) => seg(t, 5.6 + 0.08 * i, 5.8 + 0.08 * i) * caOut;
  const be = seg(t, 6.3, 7.1);
  const eMark = seg(t, 6.9, 7.3);
  const gIn = seg(t, 7.1, 7.4);
  const gPop = pulse(t, 7.1, 0.5) + pulse(t, 10.65, 0.5);
  // 3. 변 AB에 평행한 띠 → 중선 CF
  const abOut = 1 - seg(t, 11.6, 12.0);
  const abStrip = (i: number) => seg(t, 8.6 + 0.08 * i, 8.9 + 0.08 * i) * abOut;
  const abDot = (i: number) => seg(t, 9.4 + 0.06 * i, 9.6 + 0.06 * i) * abOut;
  const cf = seg(t, 10.0, 10.7);
  const fMark = seg(t, 10.4, 10.8);
  // 4. 절반으로 줄이고 반 바퀴
  const def = seg(t, 11.9, 12.3);
  const copyIn = seg(t, 12.3, 12.6);
  const shrink = seg(t, 12.7, 13.6);
  const turn = seg(t, 13.8, 15.0);
  const landed = seg(t, 15.0, 15.2);
  // 5. 2 : 1
  const flip = seg(t, 15.7, 16.4);
  const lift = seg(t, 16.6, 17.2);
  const row = seg(t, 17.4, 17.9);

  const s = 1 - 0.5 * shrink;
  const th = Math.PI * turn;
  const copy = [A, B, Cc].map((v) => spin(v, s, th));
  const medW = 2.6;

  return (
    <g strokeLinejoin="round">
      {/* 삼각형 판 */}
      <polygon points={pts([A, B, Cc].map(P))} style={{ fill: PLATE_FILL, stroke: C.ink, strokeWidth: 2.4 }} />

      {/* 띠 */}
      <Strips v={A} x={B} y={Cc} show={bcStrip} />
      <Strips v={B} x={A} y={Cc} show={caStrip} />
      <Strips v={Cc} x={A} y={B} show={abStrip} />

      {/* 세 변의 중점을 이은 삼각형 DEF */}
      <Fade show={def}>
        <polygon points={pts([D, E, F].map(P))} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2, strokeDasharray: "6 5" }} />
      </Fade>

      {/* 중선 */}
      <Line from={P(A)} to={P(D)} color={BLUE} width={medW} progress={ad} />
      <Line from={P(B)} to={P(E)} color={PURPLE} width={medW} progress={be} />
      <Line from={P(Cc)} to={P(F)} color={PINK} width={medW} progress={cf} />

      {/* 중점 표시 */}
      <Fade show={dMark}>
        <TickMark p={B} q={D} color={BLUE} />
        <TickMark p={D} q={Cc} color={BLUE} />
        <Dot at={P(D)} r={4.5} color={BLUE} />
        <Label x={P(D)[0]} y={P(D)[1] + 20} size={20} color={BLUE}>D</Label>
      </Fade>
      <Fade show={eMark}>
        <TickMark p={Cc} q={E} color={PURPLE} />
        <TickMark p={E} q={A} color={PURPLE} />
        <Dot at={P(E)} r={4.5} color={PURPLE} />
        <Label x={outside(Cc, A, B, 18)[0]} y={outside(Cc, A, B, 18)[1]} size={20} color={PURPLE}>E</Label>
      </Fade>
      <Fade show={fMark}>
        <TickMark p={A} q={F} color={PINK} />
        <TickMark p={F} q={B} color={PINK} />
        <Dot at={P(F)} r={4.5} color={PINK} />
        <Label x={outside(A, B, Cc, 18)[0]} y={outside(A, B, Cc, 18)[1]} size={20} color={PINK}>F</Label>
      </Fade>

      {/* 띠의 가운데 점 */}
      <Middles v={A} m={D} color={BLUE} show={bcDot} />
      <Middles v={B} m={E} color={PURPLE} show={caDot} />
      <Middles v={Cc} m={F} color={PINK} show={abDot} />

      {/* 줄이고 돌리는 △ABC */}
      <Fade show={copyIn}>
        <polygon
          points={pts(copy.map(P))}
          style={{
            fill: alpha(mix(C.surface, mix(GOLD, GOOD, landed), 0.5), 0.55),
            stroke: mix(GOLD, GOOD, landed),
            strokeWidth: 2.6,
          }}
        />
        <Line from={P(G)} to={P(copy[0])} color={GOLD} width={4.5} />
        <Dot at={P(copy[0])} r={5} color={GOLD} />
      </Fade>

      {/* GD를 GA 위에 두 번 이어 놓기 */}
      <Fade show={flip > 0 ? 1 : 0}>
        <Piece from={spin(D, 1, Math.PI * flip)} to={G} />
      </Fade>
      <Fade show={lift > 0 ? 1 : 0}>
        <Piece from={along(A, D, lerp(1 / 3, 0, lift))} to={along(A, D, lerp(2 / 3, 1 / 3, lift))} />
      </Fade>
      <Fade show={lift >= 1 ? 1 : 0}>
        <Dot at={P(along(A, D, 1 / 3))} r={4} color={GOLD} />
      </Fade>

      {/* 무게중심 */}
      <Fade show={gIn}>
        <circle cx={P(G)[0]} cy={P(G)[1]} r={r2(lerp(9, 14, gPop))} style={{ fill: "none", stroke: GOLD, strokeWidth: 2.5 }} />
        <Dot at={P(G)} r={5.5} />
        {/* 이름은 중선 BE(G의 왼쪽 아래로)와 GD 사이 빈 곳에 — 오른쪽 위에 두면 BE가 글자를 지난다 */}
        <Label x={off(G, -10, 21)[0]} y={off(G, -10, 21)[1]} size={20}>G</Label>
      </Fade>

      {/* 꼭짓점 이름 */}
      <Label x={off(A, 0, -16)[0]} y={off(A, 0, -16)[1]} size={20}>A</Label>
      <Label x={off(B, -14, 12)[0]} y={off(B, -14, 12)[1]} size={20}>B</Label>
      <Label x={off(Cc, 14, 12)[0]} y={off(Cc, 14, 12)[1]} size={20}>C</Label>

      <Fade show={row}>
        <MathLabel tex="\overline{AG} : \overline{GD} = 2 : 1" x={350} y={36} size={24} color={GOOD} />
      </Fade>
    </g>
  );
}
