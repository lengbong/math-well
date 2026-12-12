/**
 * 중3 삼각비의 뜻 — ∠A가 같은 직각삼각형은 크기가 달라도 변의 비가 같다(same-angle, 닮음 정리 바로 앞).
 * 세 변이 3, 4, 5인 직각삼각형을 ∠A는 그대로 두고 2배, 3배로 키운다(6, 8, 10 · 9, 12, 15).
 * 마주 보는 변 ÷ 빗변은 3/5 = 6/10 = 9/15 — 분자와 분모가 똑같이 2배, 3배가 되기 때문이다.
 * 변의 색은 레슨 위젯(TrigRatioExplorer)과 같게: 빗변 초록, ∠A와 마주 보는 변 파랑, ∠A를 낀 변 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, arcPath, ease, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, two: 3.2, three: 7.2, ratio: 11, same: 15, end: 18.5 };

export const meta: AnimMeta = {
  title: "세 변이 3, 4, 5인 직각삼각형을 ∠A는 그대로 두고 2배, 3배로 키워도 마주 보는 변 ÷ 빗변은 늘 3/5예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "$\\angle C$가 직각이고 세 변이 $3$, $4$, $5$인 직각삼각형 ABC예요." },
    { at: T.two, caption: "$\\angle A$는 그대로 두고 2배로 키우면 세 변이 모두 2배, $6$, $8$, $10$이에요." },
    { at: T.three, caption: "3배로 키우면 $9$, $12$, $15$예요. 세 삼각형은 모양이 같은 닮음이에요." },
    { at: T.ratio, caption: "$\\angle A$와 마주 보는 변 ÷ 빗변을 구하면 $\\frac{3}{5}$, $\\frac{6}{10}$, $\\frac{9}{15}$예요." },
    { at: T.same, caption: "분자와 분모가 똑같이 2배, 3배라서 값은 모두 $\\frac{3}{5}$예요. $\\angle A$만 같으면 비가 같아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 13; // 길이 1
const BASE_Y = 194;
/** 삼각형 k(1, 2, 3배)의 꼭짓점 A 자리 */
const ANCHOR_X = [0, 24, 124, 276];
const ARC_R = 15; // ∠A 표시(세 삼각형 모두 같은 크기 — 같은 각)
const ANG_A = Math.atan2(3, 4);

const HYP = C.geometry;
const OPP = C.function;
const ADJ = C.algebra;

/** 앵커 x에서 s배인 삼각형의 세 꼭짓점 A, C, B */
function corners(x: number, s: number): { A: Pt; Cv: Pt; B: Pt } {
  return { A: [x, BASE_Y], Cv: [x + 4 * s * U, BASE_Y], B: [x + 4 * s * U, BASE_Y - 3 * s * U] };
}

/* ───── 움직임 ───── */

/** 복사본이 (앞 삼각형 자리, 앞 배수) → (새 자리, 새 배수)로 자라며 옮겨 간다 */
const grow2 = (t: number) => seg(t, 3.7, 5.3);
const grow3 = (t: number) => seg(t, 7.7, 9.5);
const labels2 = (t: number) => seg(t, 5.4, 5.9);
const labels3 = (t: number) => seg(t, 9.6, 10.1);
const frac = (t: number, i: number) => seg(t, 11.4 + 0.75 * i, 11.8 + 0.75 * i, ease.out);
const expand = (t: number) => seg(t, 15.4, 16.2);

export default function M3TrigSameRatio({ t }: AnimProps) {
  const g2 = grow2(t);
  const g3 = grow3(t);
  const angGlow = pulse(t, 0.6, 1.0) + pulse(t, 4.0, 1.0) + pulse(t, 8.0, 1.0);
  const sideGlow = [0, 1, 2].map((i) => pulse(t, 11.5 + 0.75 * i, 0.9));

  return (
    <g strokeLinejoin="round">
      {/* 놓인 삼각형 */}
      <Tri k={1} show={1} labels={1} glow={sideGlow[0]} angGlow={angGlow} />
      <Tri k={2} show={g2 >= 1 ? 1 : 0} labels={labels2(t)} glow={sideGlow[1]} angGlow={angGlow} />
      <Tri k={3} show={g3 >= 1 ? 1 : 0} labels={labels3(t)} glow={sideGlow[2]} angGlow={angGlow} />

      {/* 자라며 옮겨 가는 복사본 */}
      {g2 > 0 && g2 < 1 && <Ghost x={lerp(ANCHOR_X[1], ANCHOR_X[2], g2)} s={lerp(1, 2, g2)} />}
      {g3 > 0 && g3 < 1 && <Ghost x={lerp(ANCHOR_X[2], ANCHOR_X[3], g3)} s={lerp(2, 3, g3)} />}

      {/* 마주 보는 변 ÷ 빗변 */}
      <Fade show={frac(t, 0)}>
        <MathLabel tex="\frac{\textcolor{function}{3}}{\textcolor{geometry}{5}}" x={center(1)} y={258} size={26} />
      </Fade>
      <Fade show={frac(t, 1)}>
        <MathLabel tex="=" x={(center(1) + center(2)) / 2 - 6} y={258} size={26} />
        <Fade show={1 - expand(t)}>
          <MathLabel tex="\frac{\textcolor{function}{6}}{\textcolor{geometry}{10}}" x={center(2)} y={258} size={26} />
        </Fade>
        <Fade show={expand(t)}>
          <MathLabel tex="\frac{\textcolor{function}{3} \times \textcolor{gold}{2}}{\textcolor{geometry}{5} \times \textcolor{gold}{2}}" x={center(2)} y={258} size={26} />
        </Fade>
      </Fade>
      <Fade show={frac(t, 2)}>
        <MathLabel tex="=" x={(center(2) + center(3)) / 2 - 4} y={258} size={26} />
        <Fade show={1 - expand(t)}>
          <MathLabel tex="\frac{\textcolor{function}{9}}{\textcolor{geometry}{15}}" x={center(3)} y={258} size={26} />
        </Fade>
        <Fade show={expand(t)}>
          <MathLabel tex="\frac{\textcolor{function}{3} \times \textcolor{gold}{3}}{\textcolor{geometry}{5} \times \textcolor{gold}{3}}" x={center(3)} y={258} size={26} />
        </Fade>
      </Fade>
    </g>
  );
}

/** 삼각형 k의 가운데(분수 자리) */
function center(k: number) {
  return ANCHOR_X[k] + 2 * k * U;
}

/** 놓인 삼각형: 세 변(색), 직각·∠A 표시, 변의 길이, 꼭짓점 이름 */
function Tri({ k, show, labels, glow, angGlow }: { k: number; show: number; labels: number; glow: number; angGlow: number }) {
  if (show <= 0) return null;
  const { A, Cv, B } = corners(ANCHOR_X[k], k);
  const w = 3 + 2 * glow;
  const hypMid: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // 빗변 바깥쪽(왼쪽 위) — 빗변에 수직으로 14
  const hypLabel: Pt = [hypMid[0] - 14 * Math.sin(ANG_A), hypMid[1] - 14 * Math.cos(ANG_A)];
  return (
    <g>
      <polygon points={pts([A, Cv, B])} style={{ fill: alphaSoft(glow) }} />
      <path d={arcPath(A, ARC_R, 0, ANG_A, true)} style={{ fill: mix(C.goldSoft, C.gold, 0.25 + 0.5 * Math.min(1, angGlow)), stroke: C.gold, strokeWidth: 1.5 }} />
      <line x1={A[0]} y1={A[1]} x2={Cv[0]} y2={Cv[1]} strokeLinecap="round" style={{ stroke: ADJ, strokeWidth: 3 }} />
      <line x1={Cv[0]} y1={Cv[1]} x2={B[0]} y2={B[1]} strokeLinecap="round" style={{ stroke: OPP, strokeWidth: r2(w) }} />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} strokeLinecap="round" style={{ stroke: HYP, strokeWidth: r2(w) }} />
      <RightAngle at={Cv} u={A} v={B} size={9} color={C.inkSoft} width={1.5} />

      <Fade show={labels}>
        <MathLabel tex={String(3 * k)} x={Cv[0] + 7} y={(Cv[1] + B[1]) / 2} size={20} anchor="start" valign="middle" color={OPP} />
        <MathLabel tex={String(4 * k)} x={(A[0] + Cv[0]) / 2} y={BASE_Y + 6} size={20} valign="top" color={ADJ} />
        <MathLabel tex={String(5 * k)} x={hypLabel[0]} y={hypLabel[1]} size={20} anchor="end" valign="middle" color={HYP} />
      </Fade>
      <MathLabel tex="A" x={A[0] - 4} y={A[1] + 4} size={18} anchor="end" valign="top" color={C.inkSoft} />
      <MathLabel tex="C" x={Cv[0] + 4} y={Cv[1] + 4} size={18} anchor="start" valign="top" color={C.inkSoft} />
      <MathLabel tex="B" x={B[0] + 4} y={B[1] - 3} size={18} anchor="start" valign="bottom" color={C.inkSoft} />
    </g>
  );
}

/** 옮겨 가는 복사본(금색 테두리) */
function Ghost({ x, s }: { x: number; s: number }) {
  const { A, Cv, B } = corners(x, s);
  return (
    <g>
      <polygon points={pts([A, Cv, B])} style={{ fill: alphaGold(), stroke: C.gold, strokeWidth: 3 }} />
      <path d={arcPath(A, ARC_R, 0, ANG_A, true)} style={{ fill: mix(C.goldSoft, C.gold, 0.6), stroke: C.gold, strokeWidth: 1.5 }} />
    </g>
  );
}

const alphaSoft = (glow: number) => mix(C.paper, C.geometrySoft, 0.55 + 0.3 * Math.min(1, glow));
const alphaGold = () => mix(C.paper, C.goldSoft, 0.7);
