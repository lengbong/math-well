/**
 * 중2 삼각형의 두 변의 중점을 이은 선분 — 평행하고 절반인 까닭.
 * △ABC: A(2.8, 4.6), B(0, 0), C(8, 0). M, N은 변 AB, AC의 중점 (1.4, 2.3), (5.4, 2.3).
 * A를 닮음의 중심으로 △AMN을 2배로 키우면 A + 2(M − A) = B, A + 2(N − A) = C라서 △ABC와 겹친다.
 * MN을 M → B만큼 옮기면 (B, N + B − M) = (B, (B + C)/2), N → C만큼 옮기면 ((B + C)/2, C):
 *   돌리지 않고 옮긴 두 MN이 BC를 꼭 채우므로 MN ∥ BC, MN = BC/2.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, alpha, coordWindow, lerpPoint, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { mid: 0, grow: 3.5, slide: 8, end: 12.5 };

export const meta: AnimMeta = {
  title: "두 변의 중점을 이은 선분은 나머지 변과 평행하고 길이가 절반이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.mid, caption: "변 AB, AC의 중점 M, N을 이으면 위쪽에 작은 삼각형 AMN이 생겨요." },
    { at: T.grow, caption: "A는 그대로 두고 △AMN을 두 배로 키우면 M은 B에, N은 C에 닿아요. MN이 자라서 BC가 돼요." },
    { at: T.slide, caption: "MN을 돌리지 않고 그대로 내리면 BC의 절반에 꼭 맞아요. MN은 BC와 평행하고 길이는 절반이에요." },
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
const M = midOf(A, B);
const N = midOf(A, Cc);
const D = midOf(B, Cc);
const shift = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
const MB: Pt = [B[0] - M[0], B[1] - M[1]];
const NC: Pt = [Cc[0] - N[0], Cc[1] - N[1]];

const SMALL_FILL = mix(C.surface, C.geometry, 0.22);
const GOLD = C.gold;
const GOOD = C.good;

/** 선분 pq의 가운데를 가로지르는 짧은 금(같은 길이 표시) */
function TickMark({ p, q, color = C.inkSoft, len = 13 }: { p: Pt; q: Pt; color?: string; len?: number }) {
  const a = P(p);
  const b = P(q);
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  return <Line from={[m[0] - (n[0] * len) / 2, m[1] - (n[1] * len) / 2]} to={[m[0] + (n[0] * len) / 2, m[1] + (n[1] * len) / 2]} color={color} width={2.4} />;
}

/** 평행 표시: 선분 pq 가운데의 > 모양(p → q 방향) */
function Chevron({ p, q, color }: { p: Pt; q: Pt; color: string }) {
  const a = P(p);
  const b = P(q);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n: Pt = [-u[1], u[0]];
  const tip: Pt = [(a[0] + b[0]) / 2 + u[0] * 5, (a[1] + b[1]) / 2 + u[1] * 5];
  const w1: Pt = [tip[0] - u[0] * 9 + n[0] * 7, tip[1] - u[1] * 9 + n[1] * 7];
  const w2: Pt = [tip[0] - u[0] * 9 - n[0] * 7, tip[1] - u[1] * 9 - n[1] * 7];
  return <polyline points={pts([w1, tip, w2])} style={{ fill: "none", stroke: color, strokeWidth: 2.6, strokeLinecap: "round" }} />;
}

/** 화면 위 점에서 (dx, dy)px 떨어진 곳 */
const off = (p: Pt, dx: number, dy: number): [number, number] => {
  const q = P(p);
  return [q[0] + dx, q[1] + dy];
};

/** 점 p에서 삼각형 바깥쪽(변 pq에 수직, 꼭짓점 o에서 먼 쪽)으로 d px */
const outside = (p: Pt, q: Pt, o: Pt, d: number): [number, number] => {
  let n: Pt = [-(q[1] - p[1]), q[0] - p[0]];
  if ((p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const L = Math.hypot(n[0], n[1]);
  return off(p, (n[0] / L) * d, (-n[1] / L) * d);
};

export default function M2MidpointDouble({ t }: AnimProps) {
  // 1. 중점과 작은 삼각형
  const mids = seg(t, 0.3, 0.9);
  const mn = seg(t, 1.0, 1.8);
  const small = seg(t, 1.9, 2.4);
  // 2. A를 중심으로 두 배
  const facts = seg(t, 3.7, 4.1) * (1 - seg(t, 8.1, 8.4));
  const copyIn = seg(t, 4.2, 4.5) * (1 - seg(t, 8.1, 8.4));
  const grow = seg(t, 4.6, 6.6);
  const fit = seg(t, 6.6, 6.9);
  const fitPop = pulse(t, 6.6, 0.6);
  // 3. MN을 그대로 내리기
  const copy1 = seg(t, 8.3, 8.5);
  const slide1 = seg(t, 8.5, 9.4);
  const copy2 = seg(t, 9.5, 9.7);
  const slide2 = seg(t, 9.7, 10.6);
  const done = seg(t, 10.8, 11.3);

  const k = 1 + grow;
  const gM = lerpPoint(A, B, (k * 1) / 2);
  const gN = lerpPoint(A, Cc, (k * 1) / 2);
  const gColor = mix(GOLD, GOOD, fit);

  const v1: Pt = [MB[0] * slide1, MB[1] * slide1];
  const v2: Pt = [NC[0] * slide2, NC[1] * slide2];

  return (
    <g strokeLinejoin="round">
      {/* 삼각형 */}
      <polygon points={pts([A, B, Cc].map(P))} style={{ fill: mix(C.surface, C.geometry, 0.08), stroke: C.ink, strokeWidth: 2.4 }} />
      <Fade show={small}>
        <polygon points={pts([A, M, N].map(P))} style={{ fill: SMALL_FILL, stroke: "none" }} />
      </Fade>

      {/* 같은 길이 표시와 중점 */}
      <Fade show={mids}>
        <TickMark p={A} q={M} />
        <TickMark p={M} q={B} />
        <TwoTicks p={A} q={N} />
        <TwoTicks p={N} q={Cc} />
      </Fade>

      {/* MN */}
      <Line from={P(M)} to={P(N)} color={C.geometry} width={3.2} progress={mn} />

      {/* A를 중심으로 두 배로 키우는 △AMN */}
      <Fade show={copyIn}>
        <polygon
          points={pts([A, gM, gN].map(P))}
          style={{ fill: alpha(mix(C.surface, gColor, 0.45), 0.35), stroke: gColor, strokeWidth: 2.8 + 1.5 * fitPop }}
        />
        <Dot at={P(gM)} r={5} color={gColor} />
        <Dot at={P(gN)} r={5} color={gColor} />
      </Fade>
      <Fade show={facts}>
        <MathLabel tex="\overline{AB} = 2\,\overline{AM}" x={352} y={30} size={22} color={C.inkSoft} />
        <MathLabel tex="\overline{AC} = 2\,\overline{AN}" x={352} y={62} size={22} color={C.inkSoft} />
      </Fade>

      {/* 그대로 내린 MN 두 개 */}
      <Fade show={copy1}>
        <Line from={P(shift(M, v1))} to={P(shift(N, v1))} color={GOLD} width={4.5} />
        <Dot at={P(shift(M, v1))} r={4.5} color={GOLD} />
        <Dot at={P(shift(N, v1))} r={4.5} color={GOLD} />
      </Fade>
      <Fade show={copy2}>
        <Line from={P(shift(M, v2))} to={P(shift(N, v2))} color={GOLD} width={4.5} />
        <Dot at={P(shift(M, v2))} r={4.5} color={GOLD} />
        <Dot at={P(shift(N, v2))} r={4.5} color={GOLD} />
      </Fade>
      <Fade show={done}>
        <Chevron p={M} q={N} color={GOOD} />
        <Chevron p={B} q={D} color={GOOD} />
        <MathLabel tex="\overline{MN} \parallel \overline{BC}" x={352} y={30} size={24} color={GOOD} />
        <MathLabel tex="\overline{MN} = \frac{1}{2}\,\overline{BC}" x={352} y={70} size={24} color={GOOD} />
      </Fade>

      {/* 점 이름 */}
      <Fade show={mids}>
        <Dot at={P(M)} r={5} />
        <Dot at={P(N)} r={5} />
        <Label x={outside(M, A, Cc, 18)[0]} y={outside(M, A, Cc, 18)[1]} size={20}>M</Label>
        <Label x={outside(N, A, B, 18)[0]} y={outside(N, A, B, 18)[1]} size={20}>N</Label>
      </Fade>
      <Label x={off(A, 0, -16)[0]} y={off(A, 0, -16)[1]} size={20}>A</Label>
      <Label x={off(B, -14, 12)[0]} y={off(B, -14, 12)[1]} size={20}>B</Label>
      <Label x={off(Cc, 14, 12)[0]} y={off(Cc, 14, 12)[1]} size={20}>C</Label>
    </g>
  );
}

/** 선분 pq의 가운데를 가로지르는 짧은 금 두 개(다른 길이 짝과 구별) */
function TwoTicks({ p, q }: { p: Pt; q: Pt }) {
  const a = P(p);
  const b = P(q);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n: Pt = [-u[1], u[0]];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g>
      {[-3, 3].map((d) => {
        const c: Pt = [m[0] + u[0] * d, m[1] + u[1] * d];
        return <Line key={d} from={[c[0] - n[0] * 6.5, c[1] - n[1] * 6.5]} to={[c[0] + n[0] * 6.5, c[1] + n[1] * 6.5]} color={C.inkSoft} width={2.4} />;
      })}
    </g>
  );
}
