/**
 * 중3 특수한 각의 삼각비 — 45°, 45°, 90° 삼각자는 정사각형의 반쪽이다(deg45, 값 식 바로 앞).
 * 한 변이 1인 정사각형 ABCD를 대각선 BD로 자르면 직각이등변삼각형 ABD. 두 밑각은 같고 합이 90°라 45°씩.
 * 피타고라스 정리로 BD = √2 — 세 변의 비 1 : 1 : √2.
 * 변의 색은 ∠ABD(45°) 기준: 마주 보는 변 AD 파랑, 낀 변 AB 보라, 빗변 BD 초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, arcPath, ease, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { square: 0, cut: 3.0, angle: 6.6, diag: 10.4, ratio: 14.2, end: 17.5 };

export const meta: AnimMeta = {
  title: "한 변이 1인 정사각형을 대각선으로 자르면 45°, 45°, 90° 삼각자가 되고 세 변의 비는 1 : 1 : √2예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.square, caption: "한 변의 길이가 $1$인 정사각형 ABCD예요." },
    { at: T.cut, caption: "대각선 BD로 자르면 $\\overline{AB} = \\overline{AD} = 1$인 직각이등변삼각형 ABD가 생겨요." },
    { at: T.angle, caption: "두 밑각 $\\angle ABD$, $\\angle ADB$는 크기가 같고 합이 $90^\\circ$라서 각각 $45^\\circ$예요." },
    { at: T.diag, caption: "피타고라스 정리로 $\\overline{BD}^2 = 1^2 + 1^2 = 2$, 곧 $\\overline{BD} = \\sqrt{2}$예요." },
    { at: T.ratio, caption: "세 변의 비는 $1 : 1 : \\sqrt{2}$예요. $45^\\circ$를 낀 변과 마주 보는 변의 길이가 같아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const S = 160; // 한 변
const A: Pt = [70, 64];
const B: Pt = [70, 64 + S];
const Cv: Pt = [70 + S, 64 + S];
const D: Pt = [70 + S, 64];
const RX = 362; // 오른쪽 식의 가운데

const UPPER_FILL = mix(C.paper, C.geometrySoft, 0.6);
const HYP = C.geometry;
const OPP = C.function;
const ADJ = C.algebra;

/** 도 → 라디안(arcPath는 라디안) */
const deg = (d: number) => (d * Math.PI) / 180;
/** 점 c에서 수학 각 d(도) 방향으로 r */
const toward = (c: Pt, r: number, d: number): Pt => [c[0] + r * Math.cos(deg(d)), c[1] - r * Math.sin(deg(d))];

/* ───── 움직임 ───── */

const cutLine = (t: number) => seg(t, 3.4, 4.4, ease.inOut);
const lower = (t: number) => seg(t, 4.6, 5.4);
const wedges = (t: number) => seg(t, 7.0, 7.5);
const angLine = (t: number, i: number) => seg(t, 7.8 + 0.9 * i, 8.2 + 0.9 * i) * (1 - seg(t, 10.4, 10.7));
const pyLine = (t: number, i: number) => seg(t, 10.9 + 0.8 * i, 11.3 + 0.8 * i) * (1 - seg(t, 14.4, 14.8));
const root2 = (t: number) => seg(t, 12.6, 13.1);
const lowerGone = (t: number) => seg(t, 14.4, 15.0);
const ratio = (t: number) => seg(t, 14.9, 15.4, ease.out);
const sameLegs = (t: number) => seg(t, 15.7, 16.1);

export default function M3TrigHalfSquare({ t }: AnimProps) {
  const cut = cutLine(t);
  const low = lower(t);
  const legGlow = pulse(t, 3.9, 1.0) + pulse(t, 15.9, 1.0);
  const hypGlow = pulse(t, 12.8, 0.9);
  const angGlow = pulse(t, 7.6, 1.0);
  const lowerOpacity = r2((1 - 0.75 * low) * (1 - lowerGone(t)));
  const shift = 10 * low; // 잘린 아래 조각을 살짝 떼어 놓는다
  const lB: Pt = [B[0] + shift, B[1] + shift];
  const lC: Pt = [Cv[0] + shift, Cv[1] + shift];
  const lD: Pt = [D[0] + shift, D[1] + shift];

  return (
    <g strokeLinejoin="round">
      {/* 아래 조각 BCD */}
      {lowerOpacity > 0 && (
        <g opacity={lowerOpacity}>
          <polygon points={pts([lB, lC, lD])} style={{ fill: mix(UPPER_FILL, C.sunken, r2(0.8 * low)) }} />
          <polyline points={pts([lB, lC, lD])} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
          {low > 0 && <line x1={lB[0]} y1={lB[1]} x2={lD[0]} y2={lD[1]} opacity={r2(low)} style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />}
          <MathLabel tex="C" x={lC[0] + 6} y={lC[1] + 4} size={20} anchor="start" valign="top" color={C.inkSoft} />
        </g>
      )}

      {/* 위 조각 ABD */}
      <polygon points={pts([A, B, D])} style={{ fill: UPPER_FILL }} />
      <Fade show={wedges(t)}>
        <path d={arcPath(B, 30, deg(45), deg(90), true)} style={{ fill: mix(C.goldSoft, C.gold, 0.25 + 0.5 * Math.min(1, angGlow)), stroke: C.gold, strokeWidth: 1.5 }} />
        <path d={arcPath(D, 30, deg(180), deg(225), true)} style={{ fill: mix(C.goldSoft, C.gold, 0.25 + 0.5 * Math.min(1, angGlow)), stroke: C.gold, strokeWidth: 1.5 }} />
        <MathLabel tex="45^\circ" x={toward(B, 56, 67.5)[0]} y={toward(B, 56, 67.5)[1]} size={18} color={C.ink} />
        <MathLabel tex="45^\circ" x={toward(D, 56, 202.5)[0]} y={toward(D, 56, 202.5)[1]} size={18} color={C.ink} />
      </Fade>
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} strokeLinecap="round" style={{ stroke: ADJ, strokeWidth: r2(3 + 2.5 * Math.min(1, legGlow)) }} />
      <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} strokeLinecap="round" style={{ stroke: OPP, strokeWidth: r2(3 + 2.5 * Math.min(1, legGlow)) }} />
      {cut > 0 && (
        <line
          x1={B[0]}
          y1={B[1]}
          x2={r2(B[0] + (D[0] - B[0]) * cut)}
          y2={r2(B[1] + (D[1] - B[1]) * cut)}
          strokeLinecap="round"
          style={{ stroke: HYP, strokeWidth: r2(3 + 2.5 * Math.min(1, hypGlow)) }}
        />
      )}
      <RightAngle at={A} u={B} v={D} size={12} color={C.inkSoft} width={1.5} />

      {/* 꼭짓점과 변의 길이 */}
      <MathLabel tex="A" x={A[0] - 6} y={A[1] - 4} size={20} anchor="end" valign="bottom" color={C.inkSoft} />
      <MathLabel tex="B" x={B[0] - 6} y={B[1] + 4} size={20} anchor="end" valign="top" color={C.inkSoft} />
      <MathLabel tex="D" x={D[0] + 6} y={D[1] - 4} size={20} anchor="start" valign="bottom" color={C.inkSoft} />
      <MathLabel tex="1" x={A[0] - 10} y={(A[1] + B[1]) / 2} size={22} anchor="end" valign="middle" color={ADJ} />
      <MathLabel tex="1" x={(A[0] + D[0]) / 2} y={A[1] - 8} size={22} valign="bottom" color={OPP} />
      <Fade show={root2(t)}>
        <MathLabel tex="\sqrt{2}" x={(B[0] + D[0]) / 2 + 12} y={(B[1] + D[1]) / 2 + 12} size={22} anchor="start" valign="top" color={HYP} />
      </Fade>

      {/* 두 밑각 */}
      <Fade show={angLine(t, 0)}>
        <MathLabel tex="\angle ABD = \angle ADB" x={RX - 4} y={104} size={20} />
      </Fade>
      <Fade show={angLine(t, 1)}>
        <MathLabel tex="\angle ABD + \angle ADB = 90^\circ" x={RX - 4} y={150} size={20} />
      </Fade>
      <Fade show={angLine(t, 2)}>
        <MathLabel tex="\angle ABD = 45^\circ" x={RX - 4} y={196} size={20} color={C.gold} />
      </Fade>

      {/* 피타고라스 정리 */}
      <Fade show={pyLine(t, 0)}>
        <MathLabel tex="\overline{BD}^2 = 1^2 + 1^2" x={RX} y={104} size={24} />
      </Fade>
      <Fade show={pyLine(t, 1)}>
        <MathLabel tex="= 2" x={RX - 10} y={148} size={24} anchor="start" />
      </Fade>
      <Fade show={pyLine(t, 2)}>
        <MathLabel tex="\overline{BD} = \sqrt{2}" x={RX} y={196} size={24} color={HYP} />
      </Fade>

      {/* 세 변의 비 */}
      <Fade show={ratio(t)}>
        <MathLabel tex="\textcolor{algebra}{1} : \textcolor{function}{1} : \textcolor{geometry}{\sqrt{2}}" x={RX} y={110} size={32} />
      </Fade>
      <Fade show={sameLegs(t)}>
        <MathLabel tex="\textcolor{algebra}{\overline{AB}} = \textcolor{function}{\overline{AD}}" x={RX} y={178} size={26} />
      </Fade>
    </g>
  );
}
