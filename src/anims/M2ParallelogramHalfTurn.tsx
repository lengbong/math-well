/**
 * 중2 평행사변형의 성질 — 대각선으로 나눈 두 삼각형을 반 바퀴 돌려 포개기.
 * 평행사변형 ABCD: A(−1, 2), B(−3, −2), C(2, −2), D(4, 2)(단계 위젯과 같은 모양). 대각선 AC의 중점 O(0.5, 0).
 * AB ∥ DC의 엇각 ∠BAC = ∠DCA(금색), AD ∥ BC의 엇각 ∠BCA = ∠DAC(파랑).
 * △CDA를 O를 중심으로 180° 돌리면 C → A, A → C이고, 금색·파랑 각이 제자리의 같은 색 각에 겹쳐
 * 변 CD는 직선 AB 위로, 변 AD는 직선 CB 위로 가서 D는 B에 닿는다 → AB = DC, AD = BC, ∠B = ∠D.
 * ∠A와 ∠C는 둘 다 (금색 각 + 파랑 각)이라 같다.
 * 돌리는 동안 D가 가장 높이 올라가는 곳은 O에서 |OD| = √16.25 ≈ 4.03 위(y ≈ 4.03).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, coordWindow, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { para: 0, cut: 3.5, turn: 8, match: 12.5, sum: 16, end: 19 };

export const meta: AnimMeta = {
  title: "평행사변형을 대각선으로 나눈 두 삼각형은 반 바퀴 돌리면 꼭 겹쳐서 대변과 대각이 각각 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.para, caption: "평행사변형 ABCD는 이리저리 기울여도 $\\overline{AB} \\parallel \\overline{DC}$, $\\overline{AD} \\parallel \\overline{BC}$예요." },
    { at: T.cut, caption: "대각선 AC를 그어요. 평행선의 엇각이라 같은 색의 각끼리 크기가 같아요." },
    { at: T.turn, caption: "삼각형 CDA를 AC의 가운데 점 O를 중심으로 반 바퀴 돌리면, 같은 색 각끼리 겹치고 D가 B에 닿아요." },
    { at: T.match, caption: "두 삼각형이 꼭 겹쳤으니 $\\overline{AB} = \\overline{DC}$, $\\overline{AD} = \\overline{BC}$, $\\angle B = \\angle D$예요." },
    { at: T.sum, caption: "$\\angle A$와 $\\angle C$는 같은 두 각을 더한 것이라 크기가 같아요. 대변끼리, 대각끼리 같아요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-5.3, 6.3], y: [-2.75, 4.35], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

const A: Pt = [-1, 2];
const B: Pt = [-3, -2];
const Cv: Pt = [2, -2];
const D: Pt = [4, 2];
const O: Pt = [0.5, 0];
/** 첫 장면에서 틀을 기울였다 되돌린다: B, C는 그대로, A는 B를 중심으로 돈다(|AB| = √20) */
const AB_LEN = Math.hypot(A[0] - B[0], A[1] - B[1]);
const AB_DIR = Math.atan2(A[1] - B[1], A[0] - B[0]);
const TILT = (20 * Math.PI) / 180;

/** O를 중심으로 φ(라디안, 반시계)만큼 돌린 점 */
const rot = (p: Pt, phi: number): Pt => {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const x = p[0] - O[0];
  const y = p[1] - O[1];
  return [O[0] + x * c - y * s, O[1] + x * s + y * c];
};
/** 방향 각(수학 방향, 라디안) */
const dirOf = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);

/** 꼭짓점 v에서 반지름 r, 각 a0 → a1(반시계)인 부채꼴의 점들 */
function sector(v: Pt, r: number, a0: number, a1: number, n = 16): Pt[] {
  let e = a1;
  while (e < a0) e += 2 * Math.PI;
  const out: Pt[] = [v];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((e - a0) * i) / n;
    out.push([v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)]);
  }
  return out;
}

const R_ANG = 0.62;
/** 엇각 두 쌍: 금색 ∠BAC = ∠DCA, 파랑 ∠BCA = ∠DAC */
const GOLD_A = sector(A, R_ANG, dirOf(A, B), dirOf(A, Cv));
const GOLD_C = sector(Cv, R_ANG, dirOf(Cv, D), dirOf(Cv, A));
const BLUE_C = sector(Cv, R_ANG, dirOf(Cv, A), dirOf(Cv, B));
const BLUE_A = sector(A, R_ANG, dirOf(A, Cv), dirOf(A, D));
/** ∠B, ∠D */
const ANG_B = sector(B, R_ANG, dirOf(B, Cv), dirOf(B, A));
const ANG_D = sector(D, R_ANG, dirOf(D, A), dirOf(D, Cv));

const GOLD = C.gold;
const BLUE = C.function;
const GOOD = C.good;
const PURPLE = C.algebra;
const PARA_FILL = mix(C.surface, C.geometry, 0.22);
const MOVE_FILL = mix(C.surface, PURPLE, 0.3);
const fillOf = (c: string) => mix(C.surface, c, 0.55);

/** 화면 위 선분 ab의 가운데 근처(k: 0~1 자리)에 놓는 표시들 */
function onSide(a: Pt, b: Pt, k: number) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / l;
  const uy = (y2 - y1) / l;
  return { x: x1 + (x2 - x1) * k, y: y1 + (y2 - y1) * k, ux, uy };
}

/** 평행 표시(화살촉 꺾쇠 n개) */
function Chevrons({ a, b, n }: { a: Pt; b: Pt; n: number }) {
  const { x, y, ux, uy } = onSide(a, b, 0.5);
  const out = [];
  for (let i = 0; i < n; i++) {
    const cx = x + ux * (i - (n - 1) / 2) * 7;
    const cy = y + uy * (i - (n - 1) / 2) * 7;
    const tip: Pt = [cx + ux * 4, cy + uy * 4];
    const l: Pt = [cx - ux * 4 - uy * 6, cy - uy * 4 + ux * 6];
    const r: Pt = [cx - ux * 4 + uy * 6, cy - uy * 4 - ux * 6];
    out.push(<polyline key={i} points={pts([l, tip, r])} fill="none" strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.2 }} />);
  }
  return <g>{out}</g>;
}

/** 같은 길이 표시(짧은 가로 금 n개) */
function Ticks({ a, b, n }: { a: Pt; b: Pt; n: number }) {
  const { x, y, ux, uy } = onSide(a, b, 0.5);
  const out = [];
  for (let i = 0; i < n; i++) {
    const cx = x + ux * (i - (n - 1) / 2) * 6;
    const cy = y + uy * (i - (n - 1) / 2) * 6;
    out.push(<line key={i} x1={r2(cx - uy * 7)} y1={r2(cy + ux * 7)} x2={r2(cx + uy * 7)} y2={r2(cy - ux * 7)} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.4 }} />);
  }
  return <g>{out}</g>;
}

function Sector({ points, color, glow = 0 }: { points: Pt[]; color: string; glow?: number }) {
  return <polygon points={pts(points.map(P))} style={{ fill: fillOf(color), stroke: color, strokeWidth: 2 + 1.5 * glow }} />;
}

export default function M2ParallelogramHalfTurn({ t }: AnimProps) {
  // 평행 표시 — 처음부터(표지)
  const chev = 1 - seg(t, 12.6, 13.0);
  // 2. 대각선과 엇각
  const diag = seg(t, 3.7, 4.5);
  const goldIn = seg(t, 4.8, 5.3);
  const blueIn = seg(t, 5.9, 6.4);
  // 3. 반 바퀴
  const lift = seg(t, 8.2, 8.5);
  const phi = Math.PI * seg(t, 8.6, 11.4);
  const oIn = seg(t, 8.2, 8.5) * (1 - seg(t, 12.6, 13.0));
  const landB = pulse(t, 11.4, 0.7);
  const fit = pulse(t, 11.4, 0.7);
  const moveOut = seg(t, 12.6, 13.1);
  // 4. 같은 변·같은 각
  const ticksIn = seg(t, 13.2, 13.7);
  const bdIn = seg(t, 13.9, 14.4);
  const row1 = seg(t, 13.2, 13.7);
  const row2 = seg(t, 13.9, 14.4);
  // 5. ∠A = ∠C
  const acGlow = pulse(t, 16.3, 1.0);
  const row3 = seg(t, 16.6, 17.1);

  // 1. 틀 기울이기(돌아오면 정확히 제자리)
  const k = seg(t, 0.4, 3.0);
  const tilt = k > 0 && k < 1 ? TILT * Math.sin(Math.PI * k) : 0;
  const At: Pt = tilt === 0 ? A : [B[0] + AB_LEN * Math.cos(AB_DIR + tilt), B[1] + AB_LEN * Math.sin(AB_DIR + tilt)];
  const Dt: Pt = tilt === 0 ? D : [At[0] + Cv[0] - B[0], At[1] + Cv[1] - B[1]];

  const moving = [Cv, D, A].map((p) => rot(p, phi));
  const movGold = GOLD_C.map((p) => rot(p, phi));
  const movBlue = BLUE_A.map((p) => rot(p, phi));
  const movShow = lift * (1 - moveOut);

  return (
    <g strokeLinejoin="round">
      {/* 평행사변형 */}
      <polygon points={pts([At, B, Cv, Dt].map(P))} style={{ fill: PARA_FILL, stroke: C.ink, strokeWidth: 2.5 }} />

      {/* ∠B, ∠D */}
      <Fade show={bdIn}>
        <Sector points={ANG_B} color={GOOD} />
        <Sector points={ANG_D} color={GOOD} />
      </Fade>

      {/* 엇각(제자리) */}
      <Fade show={goldIn}>
        <Sector points={GOLD_A} color={GOLD} glow={Math.max(fit, acGlow)} />
        <Sector points={GOLD_C} color={GOLD} glow={acGlow} />
      </Fade>
      <Fade show={blueIn}>
        <Sector points={BLUE_C} color={BLUE} glow={Math.max(fit, acGlow)} />
        <Sector points={BLUE_A} color={BLUE} glow={acGlow} />
      </Fade>

      {/* 대각선 AC */}
      <Line from={P(A)} to={P(Cv)} color={PURPLE} width={2.2} dashed progress={diag} />

      {/* 평행 표시 → 같은 길이 표시 */}
      <Fade show={chev}>
        <Chevrons a={At} b={B} n={1} />
        <Chevrons a={Dt} b={Cv} n={1} />
        <Chevrons a={At} b={Dt} n={2} />
        <Chevrons a={B} b={Cv} n={2} />
      </Fade>
      <Fade show={ticksIn}>
        <Ticks a={A} b={B} n={1} />
        <Ticks a={D} b={Cv} n={1} />
        <Ticks a={A} b={D} n={2} />
        <Ticks a={B} b={Cv} n={2} />
      </Fade>

      {/* 반 바퀴 도는 삼각형 CDA */}
      <Fade show={movShow}>
        <polygon points={pts(moving.map(P))} opacity={0.85} style={{ fill: MOVE_FILL, stroke: PURPLE, strokeWidth: 2.5 }} />
        <Sector points={movGold} color={GOLD} />
        <Sector points={movBlue} color={BLUE} />
      </Fade>

      {/* 꼭짓점과 이름 */}
      <Dot at={P(At)} r={5} />
      <Dot at={P(B)} r={5 + 3 * landB} />
      <Dot at={P(Cv)} r={5} />
      <Dot at={P(Dt)} r={5} />
      <Label x={P(At)[0] - 12} y={P(At)[1] - 15} size={20} weight="bold">
        A
      </Label>
      <Label x={P(B)[0] - 14} y={P(B)[1] + 13} size={20} weight="bold">
        B
      </Label>
      <Label x={P(Cv)[0] + 14} y={P(Cv)[1] + 13} size={20} weight="bold">
        C
      </Label>
      <Label x={P(Dt)[0] + 12} y={P(Dt)[1] - 15} size={20} weight="bold">
        D
      </Label>
      <Fade show={oIn}>
        <Dot at={P(O)} r={5} color={PURPLE} />
        <Label x={P(O)[0] + 16} y={P(O)[1] + 8} size={20} weight="bold" color={PURPLE}>
          O
        </Label>
      </Fade>

      {/* 위: 알게 된 것 */}
      <Fade show={row1}>
        <MathLabel tex="\overline{AB} = \overline{DC}" x={150} y={30} size={24} />
        <MathLabel tex="\overline{AD} = \overline{BC}" x={330} y={30} size={24} />
      </Fade>
      <Fade show={row2}>
        <MathLabel tex="\angle B = \angle D" x={150} y={64} size={24} color={GOOD} />
      </Fade>
      <Fade show={row3}>
        <MathLabel tex="\angle A = \angle C" x={330} y={64} size={24} />
      </Fade>
    </g>
  );
}
