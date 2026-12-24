/**
 * 고1 원의 방정식 · 원과 직선 — 도전 과제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * - mode "chord": 원 x² + y² = 25와 직선 3x − 4y + 15 = 0(chord-length). 교점은 (−5, 0)과 (1.4, 4.8), 현 AB에 물음표.
 *   풀이의 보조선(중심에서 내린 수선, 반지름)과 교점의 좌표, 좌표축(A가 축 위에 있어 좌표가 읽힌다)은 그리지 않는다.
 * - mode "tangents": 점 (0, 5)에서 원 x² + y² = 5에 그은 두 접선(outside-point). y = ±2x + 5를 꼭 맞게 긋고 기울기는 물음표로 둔다.
 *   접점과 반지름은 표시하지 않고, 축에 눈금도 달지 않는다.
 * - mode "centerOnAxis": 중심이 x축 위에 있고 A(1, 3), B(5, 1)을 지나는 원(center-on-axis). 중심 (2, 0), 반지름 √10.
 *   중심의 좌표를 읽지 못하게 y축과 눈금은 그리지 않는다. 반지름 r은 A, B가 아닌 쪽으로 하나만 긋는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Label, Line, MathLabel, coordWindow } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "원과 직선, 또는 원 위의 두 점이 놓인 모습을 그린 문제 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 280],
};

const ASK = C.brand; // 묻는 것

/* ───── 직선이 자른 현 ───── */

const CW = coordWindow({ x: [-6.6, 10], y: [-5.3, 6.5], box: [4, 6, 352, 268], equal: true });
const chordY = (x: number) => (3 * x + 15) / 4;

function Chord() {
  const a = CW.P(-5, 0);
  const b = CW.P(1.4, chordY(1.4));
  return (
    <g strokeLinecap="round">
      <circle cx={CW.X(0)} cy={CW.Y(0)} r={5 * CW.ux} fill="none" style={{ stroke: C.geometry, strokeWidth: 2.5 }} />
      <Line from={CW.P(-6.4, chordY(-6.4))} to={CW.P(2.5, chordY(2.5))} color={C.ink} width={2.2} />
      <Line from={a} to={b} color={ASK} width={4} />
      <Dot at={a} r={5} />
      <Dot at={b} r={5} />
      <Dot at={CW.P(0, 0)} r={4} color={C.inkSoft} />
      <MathLabel tex="\text{A}" x={CW.X(-5.75)} y={CW.Y(0.65)} size={21} valign="middle" />
      <MathLabel tex="\text{B}" x={CW.X(0.95)} y={CW.Y(5.75)} size={21} valign="middle" />
      <MathLabel tex="O" x={CW.X(0) + 14} y={CW.Y(0) + 13} size={20} valign="middle" color={C.inkSoft} />
      <MathLabel tex="?" x={CW.X(-2.45)} y={CW.Y(3.2)} size={26} valign="middle" color={ASK} />
      <MathLabel tex="3x - 4y + 15 = 0" x={CW.X(2.5) + 9} y={CW.Y(5.75)} size={19} anchor="start" valign="middle" />
    </g>
  );
}

/* ───── 원 밖의 점에서 그은 두 접선 ───── */

const TW = coordWindow({ x: [-4.3, 4.3], y: [-2.8, 6], box: [6, 14, 348, 260], equal: true });

function Tangents() {
  return (
    <g strokeLinecap="round">
      <Axes win={TW} xLabel="x" yLabel="y" origin />
      <circle cx={TW.X(0)} cy={TW.Y(0)} r={Math.sqrt(5) * TW.ux} fill="none" style={{ stroke: C.geometry, strokeWidth: 2.5 }} />
      {[1, -1].map((s) => (
        <Line key={s} from={TW.P(0.35 * s, 5.7)} to={TW.P(-3.75 * s, -2.5)} color={ASK} width={2.8} />
      ))}
      <Dot at={TW.P(0, 5)} r={5} />
      <MathLabel tex="(0, 5)" x={TW.X(0) + 15} y={TW.Y(4.98)} size={20} anchor="start" valign="middle" />
      <MathLabel tex="?" x={TW.X(2.55)} y={TW.Y(1.5)} size={26} valign="middle" color={ASK} />
      <MathLabel tex="?" x={TW.X(-2.55)} y={TW.Y(1.5)} size={26} valign="middle" color={ASK} />
    </g>
  );
}

/* ───── 중심이 x축 위에 있는 원 ───── */

const AW = coordWindow({ x: [-2.6, 8.2], y: [-3.6, 4], box: [6, 8, 340, 264], equal: true });
const R = Math.sqrt(10);
const R_DIR = (218 * Math.PI) / 180;

function CenterOnAxis() {
  const c = AW.P(2, 0);
  const a = AW.P(1, 3);
  const b = AW.P(5, 1);
  const end = AW.P(2 + R * Math.cos(R_DIR), R * Math.sin(R_DIR));
  return (
    <g strokeLinecap="round">
      <Arrow from={[AW.left, AW.Y(0)]} to={[AW.right, AW.Y(0)]} color={C.inkSoft} width={2} headSize={10} />
      <MathLabel tex="x" x={AW.right - 2} y={AW.Y(0) - 10} size={22} anchor="end" valign="bottom" color={C.inkSoft} />
      <circle cx={c[0]} cy={c[1]} r={R * AW.ux} fill="none" style={{ stroke: C.geometry, strokeWidth: 2.5 }} />
      <Line from={c} to={end} color={ASK} width={3} />
      <Dot at={c} r={5} />
      <Dot at={a} r={5} />
      <Dot at={b} r={5} />
      <Label x={c[0] + 8} y={c[1] + 18} size={19} anchor="start">
        중심
      </Label>
      <MathLabel tex="\text{A}(1, 3)" x={a[0] - 8} y={a[1] - 14} size={21} anchor="end" valign="middle" />
      <MathLabel tex="\text{B}(5, 1)" x={b[0] + 12} y={b[1] - 6} size={21} anchor="start" valign="middle" />
      <MathLabel tex="r" x={(c[0] + end[0]) / 2 - 8} y={(c[1] + end[1]) / 2 - 13} size={22} valign="middle" color={ASK} />
    </g>
  );
}

export default function H1FigCircleLines({ params }: AnimProps<{ mode?: "chord" | "tangents" | "centerOnAxis" }>) {
  if (params?.mode === "tangents") return <Tangents />;
  if (params?.mode === "centerOnAxis") return <CenterOnAxis />;
  return <Chord />;
}
