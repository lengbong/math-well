/**
 * 중1 삼각형의 합동 — 도전 과제 "서로를 이등분하는 두 선분"(bisecting-segments)의 문제 그림 전용 정지 그림.
 * 두 선분 AB, CD가 서로의 중점 O에서 만난다. 문제가 말한 두 삼각형 AOC, BOD가 보이게 AC, BD도 잇는다.
 * 표시는 문제가 준 것만: OA = OB(눈금 하나), OC = OD(눈금 둘). 두 각이 같다는 것은 학생이 찾는 것이라 표시하지 않는다.
 * O를 가운데에 두고 A와 B, C와 D를 O에 대해 정반대 자리에 놓아 중점이 꼭 맞는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "두 선분 AB와 CD가 서로의 중점 O에서 만나고, 삼각형 AOC와 BOD가 만들어진 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 230],
};

const O: Pt = [180, 114];
const A: Pt = [46, 62];
const PC: Pt = [98, 192];
const opp = (p: Pt): Pt => [2 * O[0] - p[0], 2 * O[1] - p[1]];
const B = opp(A);
const PD = opp(PC);

/** O에서 점 p까지 한가운데의 같은 길이 표시(n개) */
function Ticks({ p, n }: { p: Pt; n: number }) {
  const L = Math.hypot(p[0] - O[0], p[1] - O[1]);
  const u: Pt = [(p[0] - O[0]) / L, (p[1] - O[1]) / L];
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const s = L / 2 + (k - (n - 1) / 2) * 8;
        const m: Pt = [O[0] + u[0] * s, O[1] + u[1] * s];
        return <Line key={k} from={[m[0] - u[1] * 8, m[1] + u[0] * 8]} to={[m[0] + u[1] * 8, m[1] - u[0] * 8]} color={C.geometry} width={3} />;
      })}
    </g>
  );
}

export default function M1FigBisectingSegments() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts([A, O, PC])} style={{ fill: alpha(C.brand, 0.12) }} />
      <polygon points={pts([B, O, PD])} style={{ fill: alpha(C.brand, 0.12) }} />
      <Line from={A} to={PC} color={C.ink} width={2.5} />
      <Line from={B} to={PD} color={C.ink} width={2.5} />
      <Line from={A} to={B} color={C.ink} width={2.5} />
      <Line from={PC} to={PD} color={C.ink} width={2.5} />
      <Ticks p={A} n={1} />
      <Ticks p={B} n={1} />
      <Ticks p={PC} n={2} />
      <Ticks p={PD} n={2} />
      {[A, B, PC, PD, O].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="A" x={A[0] - 16} y={A[1] - 6} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] + 16} y={B[1] + 6} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] - 12} y={PC[1] + 14} size={21} valign="middle" />
      <MathLabel tex="D" x={PD[0] + 12} y={PD[1] - 14} size={21} valign="middle" />
      <MathLabel tex="O" x={O[0] + 5} y={O[1] + 25} size={21} valign="middle" />
    </g>
  );
}
