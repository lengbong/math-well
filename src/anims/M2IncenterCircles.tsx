/**
 * 중2 삼각형의 내심 — 두 내각의 이등분선이 만나는 점이 세 변에서 같은 거리인 까닭.
 * 삼각형 ABC: A(−1, 3), B(−3, −1), C(3, −1)(외심 그림과 같은 삼각형).
 * ∠B의 이등분선 위의 점 P에서 두 변 AB, BC까지의 거리는 같아서 P를 중심으로 두 변에 접하는 원이 그려지고,
 * ∠C의 이등분선 위의 점 Q도 두 변 BC, CA에 접하는 원의 중심이 된다.
 * P, Q를 두 이등분선이 만나는 I(내심)로 옮기면 두 원이 하나로 겹쳐 세 변에 모두 접한다
 * → I는 변 AB, CA에서도 같은 거리 → ∠A의 이등분선도 I를 지난다.
 * 내심 I = (a·A + b·B + c·C)/(a + b + c) ≈ (−0.592, 0.488), 내접원의 반지름 = 2·넓이/둘레 = 24/(6 + 4√2 + 2√5) ≈ 1.488.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, RightAngle, alpha, coordWindow, dist, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { b: 0, c: 4.5, meet: 8.5, third: 12.5, circle: 15.5, end: 19 };

export const meta: AnimMeta = {
  title: "두 내각의 이등분선이 만나는 점을 중심으로 하면 세 변에 모두 접하는 원이 그려져요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.b, caption: "$\\angle B$의 이등분선 위의 점 P에서 두 변 AB, BC까지의 거리는 같아요. 두 변에 접하는 원이 그려져요." },
    { at: T.c, caption: "$\\angle C$의 이등분선 위의 점 Q도 같아요. Q를 중심으로 두 변 BC, CA에 접하는 원이 그려져요." },
    { at: T.meet, caption: "P와 Q를 두 이등분선이 만나는 점 I로 옮기면, 두 원이 하나로 겹쳐 세 변에 모두 접해요." },
    { at: T.third, caption: "I는 두 변 AB, CA에서도 같은 거리라서 $\\angle A$의 이등분선 위에 있어요. 세 번째 선도 I를 지나요." },
    { at: T.circle, caption: "세 내각의 이등분선은 한 점 I에서 만나요. I를 중심으로 세 변에 모두 접하는 원을 그릴 수 있어요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-3.7, 3.7], y: [-1.6, 3.6], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];
/** 수학 길이 1의 화면 길이 */
const U = W.ux;

const A: Pt = [-1, 3];
const B: Pt = [-3, -1];
const Cv: Pt = [3, -1];

const unit = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};
const toward = (from: Pt, to: Pt): Pt => unit([to[0] - from[0], to[1] - from[1]]);
/** 꼭짓점 v에서 두 변 쪽 단위벡터를 더한 방향 = 내각의 이등분선 */
const bisectDir = (v: Pt, p: Pt, q: Pt): Pt => {
  const a = toward(v, p);
  const b = toward(v, q);
  return unit([a[0] + b[0], a[1] + b[1]]);
};
const along = (v: Pt, d: Pt, s: number): Pt => [v[0] + d[0] * s, v[1] + d[1] * s];
/** 점 q에서 직선 ab에 내린 수선의 발 */
const foot = (q: Pt, a: Pt, b: Pt): Pt => {
  const ab: Pt = [b[0] - a[0], b[1] - a[1]];
  const k = ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1]);
  return [a[0] + ab[0] * k, a[1] + ab[1] * k];
};
/** 반직선 v + s·d가 선분 ab와 만나는 점 */
const hit = (v: Pt, d: Pt, a: Pt, b: Pt): Pt => {
  const e: Pt = [b[0] - a[0], b[1] - a[1]];
  const cross = (u: Pt, w: Pt) => u[0] * w[1] - u[1] * w[0];
  const s = cross([a[0] - v[0], a[1] - v[1]], e) / cross(d, e);
  return along(v, d, s);
};

const DB = bisectDir(B, A, Cv);
const DC = bisectDir(Cv, B, A);
const DA = bisectDir(A, B, Cv);
const LA = dist(B, Cv);
const LB = dist(Cv, A);
const LC = dist(A, B);
const PERIM = LA + LB + LC;
/** 내심과 내접원의 반지름 */
const I: Pt = [(LA * A[0] + LB * B[0] + LC * Cv[0]) / PERIM, (LA * A[1] + LB * B[1] + LC * Cv[1]) / PERIM];
const R_IN = 24 / PERIM;
const BI = dist(B, I);
const CI = dist(Cv, I);
/** 이등분선이 맞은편 변과 만나는 점 */
const HB = hit(B, DB, A, Cv);
const HC = hit(Cv, DC, A, B);
const HA = hit(A, DA, B, Cv);

/** 각의 크기(수학 방향, 라디안) */
const ang = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);

const PURPLE = C.algebra;
const GOLD = C.gold;
const GOOD = C.good;
const TRI_FILL = mix(C.surface, C.geometry, 0.24);
const HALF_FILL = mix(C.surface, PURPLE, 0.28);

function Seg({ a, b, color, width = 2.2 }: { a: Pt; b: Pt; color: string; width?: number }) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" style={{ stroke: color, strokeWidth: width }} />;
}

/** 중심 c, 반지름 r(수학 길이)인 원 */
function Ring({ c, r, color, width = 2, dashed = false, fill }: { c: Pt; r: number; color: string; width?: number; dashed?: boolean; fill?: string }) {
  const [cx, cy] = P(c);
  return <circle cx={cx} cy={cy} r={r2(r * U)} strokeDasharray={dashed ? "7 6" : undefined} style={{ fill: fill ?? "none", stroke: color, strokeWidth: width }} />;
}

/** 꼭짓점 v의 내각을 둘로 나눈 두 부채꼴(같은 크기) */
function HalfAngles({ v, p, q, r = 0.62 }: { v: Pt; p: Pt; q: Pt; r?: number }) {
  const a0 = ang(v, p);
  let a1 = ang(v, q);
  if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
  if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
  const am = (a0 + a1) / 2;
  const wedge = (s: number, e: number) => {
    const out: Pt[] = [P(v)];
    for (let i = 0; i <= 14; i++) {
      const a = s + ((e - s) * i) / 14;
      out.push(P([v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)]));
    }
    return pts(out);
  };
  // 두 부채꼴의 호 가운데에 짧은 금 하나씩(크기가 같다는 표시)
  const tick = (a: number) => {
    const p1 = P([v[0] + (r - 0.1) * Math.cos(a), v[1] + (r - 0.1) * Math.sin(a)]);
    const p2 = P([v[0] + (r + 0.1) * Math.cos(a), v[1] + (r + 0.1) * Math.sin(a)]);
    return <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} strokeLinecap="round" style={{ stroke: PURPLE, strokeWidth: 2 }} />;
  };
  return (
    <g>
      <polygon points={wedge(a0, am)} style={{ fill: HALF_FILL, stroke: PURPLE, strokeWidth: 1.6 }} />
      <polygon points={wedge(am, a1)} style={{ fill: HALF_FILL, stroke: PURPLE, strokeWidth: 1.6 }} />
      {tick((a0 + am) / 2)}
      {tick((am + a1) / 2)}
    </g>
  );
}

/** 중심 c에서 직선 ab에 내린 수선(반지름) + 직각 표시 */
function ToSide({ c, a, b, color }: { c: Pt; a: Pt; b: Pt; color: string }) {
  const f = foot(c, a, b);
  return (
    <g>
      <Seg a={c} b={f} color={color} />
      <RightAngle at={P(f)} u={P(c)} v={P(b)} size={9} color={C.inkSoft} width={1.6} />
    </g>
  );
}

export default function M2IncenterCircles({ t }: AnimProps) {
  // 1. ∠B의 이등분선 위의 P — 처음부터 보인다(표지)
  const dP = 1.4 + 0.9 * seg(t, 0.6, 1.8) - 1.2 * seg(t, 2.1, 3.6) + (BI - 1.1) * seg(t, 9.0, 10.6);
  const pShow = 1 - seg(t, 4.5, 4.8) + seg(t, 8.6, 8.9);
  // 2. ∠C의 이등분선 위의 Q
  const lineC = seg(t, 4.7, 5.4);
  const qIn = seg(t, 5.3, 5.7);
  const dQ = 1.6 + 1.6 * seg(t, 5.8, 7.0) - 1.0 * seg(t, 7.2, 8.2) + (CI - 2.2) * seg(t, 9.0, 10.6);
  // 3. 두 이등분선이 만나는 점 I
  const atI = seg(t, 10.6, 11.0);
  const allGlow = pulse(t, 11.1, 0.9);
  // 4. ∠A의 이등분선
  const halvesA = seg(t, 12.7, 13.1);
  const lineAa = seg(t, 13.2, 14.1);
  const lineAb = seg(t, 14.4, 14.9);
  const iHit = pulse(t, 14.1, 0.7);
  // 5. 세 변에 접하는 원
  const final = seg(t, 15.7, 16.3);

  const Pp = along(B, DB, dP);
  const Qp = along(Cv, DC, dQ);
  const rP = dist(Pp, foot(Pp, B, Cv));
  const rQ = dist(Qp, foot(Qp, B, Cv));
  const lineColor = mix(GOLD, GOOD, final);

  const sideGlow = (g: number) => (g > 0.01 ? { stroke: mix(C.ink, GOLD, g), width: 2.5 + 2 * g } : { stroke: C.ink, width: 2.5 });
  const gAB = Math.max(pulse(t, 1.8, 0.8), allGlow);
  const gBC = Math.max(pulse(t, 1.8, 0.8), pulse(t, 7.0, 0.8), allGlow);
  const gCA = Math.max(pulse(t, 7.0, 0.8), allGlow);
  const side = (a: Pt, b: Pt, g: number) => {
    const s = sideGlow(g);
    return <Seg a={a} b={b} color={s.stroke} width={s.width} />;
  };

  const aMid = along(A, DA, dist(A, I) * lineAa);
  const aEnd = along(I, DA, dist(I, HA) * lineAb);

  return (
    <g strokeLinejoin="round">
      {/* 삼각형 */}
      <polygon points={pts([A, B, Cv].map(P))} style={{ fill: TRI_FILL }} />

      {/* 내각의 이등분선 */}
      <HalfAngles v={B} p={Cv} q={A} />
      <Line from={P(B)} to={P(HB)} color={PURPLE} width={2} dashed />
      <Fade show={lineC}>
        <HalfAngles v={Cv} p={A} q={B} />
        <Line from={P(Cv)} to={P(HC)} color={PURPLE} width={2} dashed progress={lineC} />
      </Fade>
      <Fade show={halvesA}>
        <HalfAngles v={A} p={B} q={Cv} />
        <Line from={P(A)} to={P(aMid)} color={PURPLE} width={2} dashed progress={lineAa > 0.001 ? 1 : 0} />
        {lineAb > 0.001 && <Line from={P(I)} to={P(aEnd)} color={PURPLE} width={2} dashed />}
      </Fade>

      {/* 변(접하는 변이 반짝) */}
      {side(A, B, gAB)}
      {side(B, Cv, gBC)}
      {side(Cv, A, gCA)}

      {/* P를 중심으로 두 변 AB, BC에 접하는 원 */}
      <Fade show={pShow}>
        {final < 0.999 && <Ring c={Pp} r={rP} color={GOLD} dashed />}
        <ToSide c={Pp} a={B} b={Cv} color={lineColor} />
        <ToSide c={Pp} a={B} b={A} color={lineColor} />
      </Fade>
      {/* Q를 중심으로 두 변 BC, CA에 접하는 원 */}
      <Fade show={qIn}>
        {final < 0.999 && <Ring c={Qp} r={rQ} color={GOLD} dashed />}
        <ToSide c={Qp} a={Cv} b={B} color={lineColor} />
        <ToSide c={Qp} a={Cv} b={A} color={lineColor} />
      </Fade>
      <Fade show={final}>
        <Ring c={I} r={R_IN} color={GOOD} width={2.5} fill={alpha(GOOD, 0.08)} />
      </Fade>

      {/* 꼭짓점 */}
      <Dot at={P(A)} r={5} />
      <Dot at={P(B)} r={5} />
      <Dot at={P(Cv)} r={5} />
      <Label x={P(A)[0] - 6} y={P(A)[1] - 18} size={20} weight="bold">
        A
      </Label>
      <Label x={P(B)[0] - 16} y={P(B)[1] + 14} size={20} weight="bold">
        B
      </Label>
      <Label x={P(Cv)[0] + 16} y={P(Cv)[1] + 14} size={20} weight="bold">
        C
      </Label>

      {/* 움직이는 중심 P, Q → I */}
      <Fade show={1 - atI}>
        <Dot at={P(Pp)} r={6} color={GOLD} />
        <Label x={P(Pp)[0] + 17} y={P(Pp)[1] + 9} size={20} weight="bold" color={GOLD}>
          P
        </Label>
        <Fade show={qIn}>
          <Dot at={P(Qp)} r={6} color={GOLD} />
          <Label x={P(Qp)[0] - 3} y={P(Qp)[1] - 20} size={20} weight="bold" color={GOLD}>
            Q
          </Label>
        </Fade>
      </Fade>
      <Fade show={atI}>
        <Dot at={P(I)} r={6 + 2 * iHit} color={mix(GOLD, GOOD, final)} />
        {/* 이름은 ∠A의 이등분선(위)과 변 AB로 가는 반지름(왼쪽 위) 사이 빈 곳에 — 세로선 옆에 두면 표시 금처럼 보인다 */}
        <Label x={P(I)[0] - 15} y={P(I)[1] - 26} size={22} weight="bold">
          I
        </Label>
      </Fade>
    </g>
  );
}
