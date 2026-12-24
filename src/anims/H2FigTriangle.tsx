/**
 * 고2 사인법칙과 코사인법칙 — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다). 모두 문제의 수로 계산해 그린다.
 * - mode "sine": a = 10, A = 45°, B = 60°인 삼각형 ABC. 변 b(AC)를 묻는다(sine-use.1).
 * - mode "cosine": b = 3, c = 5, A = 60°인 삼각형 ABC. 변 a(BC)를 묻는다(cos-law-basic).
 * - mode "circle": a = 4, B = 105°, C = 45°인 삼각형 ABC와 외접원. 원의 넓이를 묻는다(circumcircle-area).
 *   각 A와 반지름은 학생이 구하는 것이라 적지 않고, 원의 중심도 찍지 않는다.
 * params가 없거나 이상하면 "sine".
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Label, Line, MathLabel, alpha, arcPath, mid, polar, type Color, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "변과 각이 몇 개 주어진 삼각형 ABC. 묻는 것에 물음표가 있는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 246],
};

const RAD = Math.PI / 180;
const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것
const sin = (d: number) => Math.sin(d * RAD);

/** 꼭짓점 v의 각(시작 방향 a0, 크기 deg — 도, 반시계)과 글자 */
function Wedge({ v, a0, deg, r, at }: { v: Pt; a0: number; deg: number; r: number; at: number }) {
  const p = polar(v, at, (a0 + deg / 2) * RAD);
  return (
    <g>
      <path d={arcPath(v, r, a0 * RAD, (a0 + deg) * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <MathLabel tex={`${deg}^\\circ`} x={p[0]} y={p[1]} size={19} valign="middle" />
    </g>
  );
}

function Side({ p, q, color }: { p: Pt; q: Pt; color: Color }) {
  return <Line from={p} to={q} color={color} width={color === C.ink ? 2.5 : 3.5} />;
}

function Vertex({ p, name, dx, dy }: { p: Pt; name: string; dx: number; dy: number }) {
  return (
    <g>
      <Dot at={p} r={4.5} />
      <MathLabel tex={name} x={p[0] + dx} y={p[1] + dy} size={21} valign="middle" />
    </g>
  );
}

function Sine() {
  const a = 10;
  const [A, B] = [45, 60];
  const c = (a * sin(180 - A - B)) / sin(A);
  const U = 14.6;
  const PB: Pt = [100, 201];
  const PC: Pt = [PB[0] + a * U, PB[1]];
  const PA: Pt = polar(PB, c * U, B * RAD);
  const m = mid(PA, PC);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Wedge v={PB} a0={0} deg={B} r={24} at={46} />
      <Wedge v={PA} a0={180 + B} deg={A} r={28} at={50} />
      <Side p={PA} q={PB} color={C.ink} />
      <Side p={PB} q={PC} color={GIVEN} />
      <Side p={PC} q={PA} color={ASK} />
      <Vertex p={PA} name="A" dx={0} dy={-16} />
      <Vertex p={PB} name="B" dx={-16} dy={4} />
      <Vertex p={PC} name="C" dx={16} dy={4} />
      <MathLabel tex="a = 10" x={(PB[0] + PC[0]) / 2} y={PB[1] + 22} size={21} valign="middle" color={GIVEN} />
      <MathLabel tex="b = \,?" x={m[0] + 14} y={m[1]} size={22} anchor="start" valign="middle" color={ASK} />
    </g>
  );
}

function Cosine() {
  const [b, c, A] = [3, 5, 60];
  const U = 46;
  const PA: Pt = [66, 184];
  const PB: Pt = [PA[0] + c * U, PA[1]];
  const PC: Pt = polar(PA, b * U, A * RAD);
  const mb = mid(PA, PC);
  const ma = mid(PC, PB);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Wedge v={PA} a0={0} deg={A} r={26} at={50} />
      <Side p={PA} q={PB} color={GIVEN} />
      <Side p={PA} q={PC} color={GIVEN} />
      <Side p={PC} q={PB} color={ASK} />
      <Vertex p={PA} name="A" dx={-16} dy={4} />
      <Vertex p={PB} name="B" dx={16} dy={4} />
      <Vertex p={PC} name="C" dx={0} dy={-16} />
      <MathLabel tex="b = 3" x={mb[0] - 13} y={mb[1] - 4} size={21} anchor="end" valign="middle" color={GIVEN} />
      <MathLabel tex="c = 5" x={(PA[0] + PB[0]) / 2} y={PA[1] + 22} size={21} valign="middle" color={GIVEN} />
      <MathLabel tex="a = \,?" x={ma[0] + 12} y={ma[1] - 12} size={22} anchor="start" valign="middle" color={ASK} />
    </g>
  );
}

function Circle() {
  // 외접원 위의 자리: 호의 중심각은 마주 보는 각의 2배(호 BC 60°, 호 AB 90°)
  const [B, CC] = [105, 45];
  const O: Pt = [180, 109];
  const R = 103;
  const at = (d: number) => polar(O, R, d * RAD);
  const half = 180 - B - CC; // 호 BC의 중심각의 절반
  const PB = at(270 - half);
  const PC = at(270 + half);
  const PA = at(270 - half - 2 * CC);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: alpha(ASK, 0.12), stroke: C.ink, strokeWidth: 2 }} />
      <Wedge v={PB} a0={0} deg={B} r={17} at={36} />
      <Wedge v={PC} a0={180 - CC} deg={CC} r={24} at={43} />
      <Side p={PA} q={PB} color={C.ink} />
      <Side p={PA} q={PC} color={C.ink} />
      <Side p={PB} q={PC} color={GIVEN} />
      <Vertex p={PA} name="A" dx={-16} dy={-6} />
      <Vertex p={PB} name="B" dx={-12} dy={14} />
      <Vertex p={PC} name="C" dx={12} dy={14} />
      <MathLabel tex="a = 4" x={O[0]} y={O[1] + R + 18} size={21} valign="middle" color={GIVEN} />
      <Label x={O[0] + 30} y={O[1] - 34} size={21} weight="bold" color={ASK}>
        넓이 ?
      </Label>
    </g>
  );
}

export default function H2FigTriangle({ params }: AnimProps<{ mode?: "sine" | "cosine" | "circle" }>) {
  if (params?.mode === "cosine") return <Cosine />;
  if (params?.mode === "circle") return <Circle />;
  return <Sine />;
}
