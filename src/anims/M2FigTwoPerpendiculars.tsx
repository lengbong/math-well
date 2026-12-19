/**
 * 중2 직각삼각형의 합동 — 도전 과제 "직각이등변삼각형과 두 수선"(two-perpendiculars)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * ∠A = 90°, AB = AC인 직각이등변삼각형 ABC. A를 지나고 변 BC와 만나지 않는 직선 l에 B, C에서 내린 수선의 발이 D, E.
 * BD = 5 cm, CE = 3 cm일 때 DE의 길이를 묻는다(치수선의 물음표 — 값은 적지 않는다).
 * 좌표(수학, 1 = 1 cm): l을 x축으로 두고 A(0, 0), B(−3, 5), C(5, 3) — AB · AC = −15 + 15 = 0, AB = AC = √34. D(−3, 0), E(5, 0).
 * 풀이가 찾는 것(합동인 두 삼각형, AD = 3, AE = 5)은 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, RightAngle, coordWindow, dist, mid, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "직각이등변삼각형 ABC의 꼭짓점 A를 지나는 직선 l에 B, C에서 내린 수선의 발 D, E. BD는 5 cm, CE는 3 cm이고 DE의 길이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 242],
};

const BD_LEN = 5;
const CE_LEN = 3;
const W = coordWindow({ x: [-5.1, 7.1], y: [-2.05, 6], box: [6, 6, 348, 230], equal: true });
const A = W.P(0, 0);
const B = W.P(-CE_LEN, BD_LEN); // AD = CE가 되어야 ∠A가 직각이고 AB = AC다
const PC = W.P(BD_LEN, CE_LEN);
const D = W.P(-CE_LEN, 0);
const E = W.P(BD_LEN, 0);
const L0 = W.P(-4.6, 0);
const L1 = W.P(6.6, 0);

const GIVEN = C.geometry; // 주어진 조건(같은 길이 표시)
const ASK = C.brand; // 묻는 것(DE의 길이)

/** 선분 pq 한가운데의 같은 길이 표시(짧은 금) */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [(-(q[1] - p[1]) / d) * 6.5, ((q[0] - p[0]) / d) * 6.5];
  return <Line from={[m[0] - n[0], m[1] - n[1]]} to={[m[0] + n[0], m[1] + n[1]]} color={GIVEN} width={3} />;
}

export default function M2FigTwoPerpendiculars() {
  const mBD = mid(B, D);
  const mCE = mid(PC, E);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 직선 l과, 길이를 묻는 선분 DE */}
      <Line from={L0} to={L1} color={C.ink} width={2.2} />
      <Line from={D} to={E} color={ASK} width={3.4} />

      {/* 두 수선 */}
      <Line from={B} to={D} color={C.ink} width={2.2} />
      <Line from={PC} to={E} color={C.ink} width={2.2} />
      <RightAngle at={D} u={B} v={A} size={10} />
      <RightAngle at={E} u={PC} v={A} size={10} />

      {/* 직각이등변삼각형 ABC */}
      <polygon points={pts([A, B, PC])} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} />
      <RightAngle at={A} u={B} v={PC} size={11} />
      <Tick p={A} q={B} />
      <Tick p={A} q={PC} />

      <Dim from={D} to={E} offset={42} label="?" size={22} color={ASK} />

      {[A, B, PC, D, E].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}

      <Label x={mBD[0] - 9} y={mBD[1]} size={19} anchor="end">
        5 cm
      </Label>
      <Label x={mCE[0] + 9} y={mCE[1]} size={19} anchor="start">
        3 cm
      </Label>

      <MathLabel tex="A" x={A[0]} y={A[1] + 18} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0]} y={B[1] - 17} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 9} y={PC[1] - 15} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] - 15} y={D[1] + 17} size={21} valign="middle" />
      <MathLabel tex="E" x={E[0] + 15} y={E[1] + 17} size={21} valign="middle" />
      <MathLabel tex="l" x={L1[0] + 3} y={L1[1] - 14} size={21} valign="middle" />
    </g>
  );
}
