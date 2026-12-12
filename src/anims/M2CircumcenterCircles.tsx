/**
 * 중2 삼각형의 외심 — 두 변의 수직이등분선이 만나는 점이 세 꼭짓점에서 같은 거리인 까닭.
 * 삼각형 ABC: A(−1, 3), B(−3, −1), C(3, −1)(도입 위젯과 같은 삼각형). 외심 O(0, 0), 외접원의 반지름 √10.
 * 변 AB의 수직이등분선(중점 (−2, 1), 방향 (2, −1)/√5) 위의 점 P를 중심으로 A를 지나는 원은 늘 B도 지나고,
 * 변 BC의 수직이등분선(x = 0) 위의 점 Q를 중심으로 B를 지나는 원은 늘 C도 지난다.
 * P와 Q를 두 직선이 만나는 O로 옮기면 두 원이 하나로 겹쳐 A, B, C를 모두 지난다 → OA = OC
 * → 변 AC의 수직이등분선(y = x, 중점 (1, 1))도 O를 지난다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, Line, MathLabel, RightAngle, alpha, coordWindow, dist, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { ab: 0, bc: 4.5, meet: 8.5, third: 12.5, circle: 15.5, end: 19 };

export const meta: AnimMeta = {
  title: "두 변의 수직이등분선이 만나는 점을 중심으로 하면 세 꼭짓점을 모두 지나는 원이 그려져요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.ab, caption: "점 P가 선분 AB의 수직이등분선 위에 있으면, P를 중심으로 A를 지나는 원은 늘 B도 지나요." },
    { at: T.bc, caption: "선분 BC의 수직이등분선 위의 점 Q도 같아요. Q를 중심으로 B를 지나는 원은 늘 C도 지나요." },
    { at: T.meet, caption: "P와 Q를 두 직선이 만나는 점 O로 옮기면, 두 원이 하나로 겹쳐 A, B, C를 모두 지나요." },
    { at: T.third, caption: "$\\overline{OA} = \\overline{OC}$이니 O는 선분 AC의 수직이등분선 위에도 있어요. 세 번째 직선도 O를 지나요." },
    { at: T.circle, caption: "세 변의 수직이등분선은 한 점 O에서 만나요. O를 중심으로 세 꼭짓점을 모두 지나는 원을 그릴 수 있어요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-5, 7.4], y: [-3.7, 3.9], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];
/** 수학 길이 1의 화면 길이 */
const U = W.ux;

const A: Pt = [-1, 3];
const B: Pt = [-3, -1];
const Cv: Pt = [3, -1];
const O: Pt = [0, 0];

/** 수직이등분선: 중점 m에서 방향 d(단위, O 쪽)로 s만큼 간 점 */
const on = (m: Pt, d: Pt, s: number): Pt => [m[0] + d[0] * s, m[1] + d[1] * s];
const M1: Pt = [-2, 1];
const D1: Pt = [2 / Math.sqrt(5), -1 / Math.sqrt(5)];
const M2: Pt = [0, -1];
const D2: Pt = [0, 1];
const M3: Pt = [1, 1];
const D3: Pt = [-Math.SQRT1_2, -Math.SQRT1_2];
/** 각 직선에서 O까지의 거리(on(m, d, s) = O) */
const S1_O = Math.sqrt(5);
const S2_O = 1;
const S3_O = Math.SQRT2;
/** 그리는 직선의 양 끝(s 범위) */
const L1: [Pt, Pt] = [on(M1, D1, -1.9), on(M1, D1, 3.5)];
const L2: [Pt, Pt] = [on(M2, D2, -1), on(M2, D2, 3.7)];
const L3: [Pt, Pt] = [on(M3, D3, -1.3), on(M3, D3, 2.4)];

const PURPLE = C.algebra;
const GOLD = C.gold;
const GOOD = C.good;
const TRI_FILL = mix(C.surface, C.geometry, 0.24);

/** 오른쪽 식 칸 */
const COL_X = 404;
const ROW = { one: 62, two: 110, arrowFrom: 132, arrowTo: 158, three: 184 };

function Seg({ a, b, color, width = 2.2, opacity }: { a: Pt; b: Pt; color: string; width?: number; opacity?: number }) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" opacity={opacity} style={{ stroke: color, strokeWidth: width }} />;
}

/** 중심 c, 반지름 r(수학 길이)인 원 */
function Ring({ c, r, color, width = 2, dashed = false, fill }: { c: Pt; r: number; color: string; width?: number; dashed?: boolean; fill?: string }) {
  const [cx, cy] = P(c);
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r2(r * U)}
      strokeDasharray={dashed ? "7 6" : undefined}
      style={{ fill: fill ?? "none", stroke: color, strokeWidth: width }}
    />
  );
}

/** 수직이등분선(보라 점선) + 중점의 직각 표시 */
function Bisector({ ends, m, toward, progress = 1, mark = 1 }: { ends: [Pt, Pt]; m: Pt; toward: Pt; progress?: number; mark?: number }) {
  const [a, b] = ends;
  return (
    <g>
      <Line from={P(a)} to={P(b)} color={PURPLE} width={2} dashed progress={progress} />
      <Fade show={mark}>
        <RightAngle at={P(m)} u={P(toward)} v={P(b)} size={10} color={PURPLE} width={1.8} />
        <Dot at={P(m)} r={3.5} color={PURPLE} ring={false} />
      </Fade>
    </g>
  );
}

export default function M2CircumcenterCircles({ t }: AnimProps) {
  // 1. 선분 AB의 수직이등분선 위의 P — 처음부터 보인다(표지)
  const sP = 0.6 + seg(t, 0.6, 1.8) - 2.2 * seg(t, 2.1, 3.8) + (S1_O + 0.6) * seg(t, 9.0, 10.6);
  const pCircle = 1 - seg(t, 4.5, 4.8) + seg(t, 8.6, 8.9);
  const abGlow = pulse(t, 1.8, 0.8);
  // 2. 선분 BC의 수직이등분선 위의 Q
  const line2 = seg(t, 4.7, 5.4);
  const qIn = seg(t, 5.3, 5.7);
  const sQ = 0.5 + 0.95 * seg(t, 5.8, 7.0) - 0.75 * seg(t, 7.2, 8.2) + (S2_O - 0.7) * seg(t, 9.0, 10.6);
  const bcGlow = pulse(t, 7.0, 0.8);
  const row2In = seg(t, 5.5, 5.9);
  // 3. 두 직선이 만나는 점 O로 — 두 원이 하나로
  const atO = seg(t, 10.6, 11.0);
  const allGlow = pulse(t, 11.2, 0.9);
  // 4. 세 번째 수직이등분선
  const row3In = seg(t, 12.7, 13.1);
  const line3a = seg(t, 13.3, 14.2);
  const line3b = seg(t, 14.4, 14.8);
  const mark3 = seg(t, 13.6, 13.9);
  const oHit = pulse(t, 14.2, 0.7);
  // 5. 세 꼭짓점을 지나는 원
  const final = seg(t, 15.7, 16.3);

  const Pp = on(M1, D1, sP);
  const Qp = on(M2, D2, sQ);
  const rP = dist(Pp, A);
  const rQ = dist(Qp, B);

  const ringColor = (k: number) => (k > 0 ? mix(GOLD, GOOD, k) : GOLD);
  const cP = ringColor(final);
  const glowA = Math.max(abGlow, allGlow);
  const glowB = Math.max(abGlow, bcGlow, allGlow);
  const glowC = Math.max(bcGlow, allGlow);

  // 세 번째 직선: 바깥 끝 → O → 안쪽 끝
  const l3Mid = on(M3, D3, -1.3 + (S3_O + 1.3) * line3a);
  const l3End = on(M3, D3, S3_O + (2.4 - S3_O) * line3b);

  const vertexRing = (p: Pt, g: number) =>
    g > 0.01 ? <circle cx={P(p)[0]} cy={P(p)[1]} r={r2(7 + 5 * g)} style={{ fill: "none", stroke: GOLD, strokeWidth: 2.5 }} opacity={r2(g)} /> : null;

  return (
    <g strokeLinejoin="round">
      {/* 삼각형 */}
      <polygon points={pts([A, B, Cv].map(P))} style={{ fill: TRI_FILL, stroke: C.ink, strokeWidth: 2.5 }} />

      {/* 수직이등분선 */}
      <Bisector ends={L1} m={M1} toward={A} />
      <Fade show={line2}>
        <Bisector ends={L2} m={M2} toward={Cv} progress={line2} mark={seg(t, 5.1, 5.4)} />
      </Fade>
      <Fade show={line3a}>
        <Line from={P(L3[0])} to={P(l3Mid)} color={PURPLE} width={2} dashed />
        {line3b > 0.001 && <Line from={P(O)} to={P(l3End)} color={PURPLE} width={2} dashed />}
        <Fade show={mark3}>
          <RightAngle at={P(M3)} u={P(A)} v={P(O)} size={10} color={PURPLE} width={1.8} />
          <Dot at={P(M3)} r={3.5} color={PURPLE} ring={false} />
        </Fade>
      </Fade>

      {/* 원: P를 중심으로 A를 지나는 원, Q를 중심으로 B를 지나는 원 */}
      <Fade show={pCircle}>
        {final < 0.999 && <Ring c={Pp} r={rP} color={GOLD} dashed width={2} />}
        <Seg a={Pp} b={A} color={cP} />
        <Seg a={Pp} b={B} color={cP} />
      </Fade>
      <Fade show={qIn}>
        {final < 0.999 && <Ring c={Qp} r={rQ} color={GOLD} dashed width={2} />}
        <Seg a={Qp} b={B} color={cP} />
        <Seg a={Qp} b={Cv} color={cP} />
      </Fade>
      <Fade show={final}>
        <Ring c={O} r={Math.sqrt(10)} color={GOOD} width={2.5} fill={alpha(GOOD, 0.06)} />
      </Fade>

      {/* 꼭짓점 */}
      {vertexRing(A, glowA)}
      {vertexRing(B, glowB)}
      {vertexRing(Cv, glowC)}
      <Dot at={P(A)} r={5} />
      <Dot at={P(B)} r={5} />
      <Dot at={P(Cv)} r={5} />
      <Label x={P(A)[0] - 14} y={P(A)[1] - 14} size={20} weight="bold">
        A
      </Label>
      <Label x={P(B)[0] - 15} y={P(B)[1] + 14} size={20} weight="bold">
        B
      </Label>
      <Label x={P(Cv)[0] + 15} y={P(Cv)[1] + 14} size={20} weight="bold">
        C
      </Label>

      {/* 움직이는 중심 P, Q → O */}
      <Fade show={1 - atO}>
        <Dot at={P(Pp)} r={6} color={GOLD} />
        <Label x={P(Pp)[0] + 13} y={P(Pp)[1] - 13} size={20} weight="bold" color={GOLD}>
          P
        </Label>
        <Fade show={qIn}>
          <Dot at={P(Qp)} r={6} color={GOLD} />
          <Label x={P(Qp)[0] + 16} y={P(Qp)[1] + 2} size={20} weight="bold" color={GOLD}>
            Q
          </Label>
        </Fade>
      </Fade>
      <Fade show={atO}>
        <Dot at={P(O)} r={6 + 2 * oHit} color={mix(GOLD, GOOD, final)} />
        <Label x={P(O)[0] + 19} y={P(O)[1] - 4} size={20} weight="bold">
          O
        </Label>
      </Fade>

      {/* 오른쪽 식 */}
      <Fade show={1 - atO}>
        <MathLabel tex="\overline{PA} = \overline{PB}" x={COL_X} y={ROW.one} size={24} color={mix(GOLD, C.ink, qIn)} />
        <Fade show={row2In}>
          <MathLabel tex="\overline{QB} = \overline{QC}" x={COL_X} y={ROW.two} size={24} color={GOLD} />
        </Fade>
      </Fade>
      <Fade show={atO}>
        <MathLabel tex="\overline{OA} = \overline{OB}" x={COL_X} y={ROW.one} size={24} />
        <MathLabel tex="\overline{OB} = \overline{OC}" x={COL_X} y={ROW.two} size={24} />
      </Fade>
      <Fade show={row3In}>
        <Arrow from={[COL_X, ROW.arrowFrom]} to={[COL_X, ROW.arrowTo]} color={C.inkSoft} width={2.5} />
        <MathLabel tex="\overline{OA} = \overline{OC}" x={COL_X} y={ROW.three} size={24} color={mix(GOLD, C.ink, final)} />
      </Fade>
    </g>
  );
}
