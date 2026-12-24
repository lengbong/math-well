/**
 * 중2 삼각형의 닮음 조건 — 도전 과제 "직각삼각형 속의 닮음"(altitude-in-right-triangle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * ∠A = 90°인 직각삼각형 ABC를 빗변 BC가 아래로 오게 놓고, A에서 BC에 수선의 발 D를 내렸다. AB와 BC(cm)를 적고 BD에 물음표.
 * 좌표: B(0, 0), C(BC, 0), D의 자리는 AB × cos B = AB² ÷ BC, 높이는 AB × sin B — 직각과 두 길이가 문제와 꼭 맞는다.
 * 풀이가 쓰는 것(함께 가진 각 B, 닮은 두 삼각형)은 표시하지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, RightAngle, mid, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "직각삼각형 ABC의 직각인 꼭짓점 A에서 빗변 BC에 수선의 발 D를 내린 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 248],
};

interface Params {
  /** 변 AB와 빗변 BC의 길이(cm) */
  ab?: number;
  bc?: number;
}

const FLOOR = 180;
const GIVEN = C.geometry;
const ASK = C.brand;

export default function M2FigRightAltitude({ params }: AnimProps<Params>) {
  let [ab, bc] = [Number(params?.ab ?? 6), Number(params?.bc ?? 9)];
  if (!(ab > bc * 0.4 && ab < bc * 0.9)) [ab, bc] = [6, 9]; // AB는 빗변보다 짧고, 너무 납작하지 않게
  const s = 290 / bc;
  const cosB = ab / bc;
  const B: Pt = [35, FLOOR];
  const PC: Pt = [35 + bc * s, FLOOR];
  const D: Pt = [35 + ab * cosB * s, FLOOR];
  const A: Pt = [D[0], FLOOR - ab * Math.sqrt(1 - cosB * cosB) * s];
  const m = mid(A, B);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Line from={A} to={D} color={C.ink} width={2.2} />
      <RightAngle at={A} u={B} v={PC} size={13} />
      <RightAngle at={D} u={A} v={PC} size={12} />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={B} to={D} color={ASK} width={3.6} />
      <Dim from={B} to={D} offset={22} label="?" size={24} color={ASK} />
      <Dim from={B} to={PC} offset={52} label={`${bc} cm`} color={GIVEN} />
      {[A, B, PC, D].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <Label x={m[0] - 10} y={m[1] - 9} anchor="end" color={GIVEN}>
        {`${ab} cm`}
      </Label>
      <MathLabel tex="A" x={A[0]} y={A[1] - 18} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 16} y={FLOOR - 4} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 16} y={FLOOR - 4} size={21} valign="middle" />
      <MathLabel tex="D" x={D[0] + 16} y={FLOOR + 18} size={21} valign="middle" />
    </g>
  );
}
