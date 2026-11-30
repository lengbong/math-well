"use client";
/**
 * 벡터의 성분 = 화살표를 "가로 몇 칸, 세로 몇 칸" 계단으로 바꾸기(고3 기하, 위치벡터와 벡터의 성분).
 * 가로 계단(x성분)은 보라, 세로 계단(y성분)은 분홍. 화살표의 길이는 그 계단이 만드는 직각삼각형의 빗변.
 *
 * params
 * - mode: "position"(원점 O에서 점 P로 가는 위치벡터) | "ab"(점 A에서 점 B로 가는 벡터). 기본 "position"
 * - P: position 모드의 끝점. 기본 [3, 2]
 * - A, B: ab 모드의 두 점. 기본 [-2, 1], [3, 3]
 * - positions: ab 모드에서 위치벡터 OA, OB를 처음부터 보일지. 기본 false
 * - showLength: 길이(크기) 계산을 보일지. 기본 true
 * - target: 별(★) [x, y]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -4, 6]
 * - lock: true | ["P", "A", "B"]
 *
 * onState: { mode, P, A, B, comp, len2 }  — comp: 화살표의 성분, len2: 크기의 제곱
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  Vector,
  WidgetFrame,
  clamp,
  isLocked,
  texParen,
  useReportState,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "화살표를 계단으로",
  description: "화살표를 가로 몇 칸·세로 몇 칸의 계단으로 바꿔 벡터의 성분과 크기를 읽어요. 두 점 사이의 벡터도 만들어요.",
  strand: "geometry",
  lab: true,
};

type Mode = "position" | "ab";
export interface H3VecGridStepsState {
  mode: Mode;
  P: Vec2;
  A: Vec2;
  B: Vec2;
  comp: Vec2;
  len2: number;
}

const X_TONE: Tone = "algebra";
const Y_TONE: Tone = "data";
const VEC_TONE: Tone = "function";
const AB_TONE: Tone = "geometry";

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && Number.isFinite(x)) ? [Math.round(v[0]), Math.round(v[1])] : d);
const same = (p: Vec2, q: Vec2) => p[0] === q[0] && p[1] === q[1];
const tc = (p: Vec2) => `(${p[0]}, ${p[1]})`.replace(/-/g, "−");

function sqrtTex(s: number): string {
  const r = Math.round(Math.sqrt(s));
  return r * r === s ? String(r) : `\\sqrt{${s}}`;
}

/** 시작점에서 가로 → 세로 계단 */
function Steps({ from, comp }: { from: Vec2; comp: Vec2 }) {
  const corner: Vec2 = [from[0] + comp[0], from[1]];
  const to: Vec2 = [corner[0], corner[1] + comp[1]];
  const out: ReactNode[] = [];
  if (comp[0] !== 0) {
    out.push(<Segment key="h" from={from} to={corner} tone={X_TONE} weight={5} opacity={0.85} />);
    out.push(
      <Label key="hl" x={(from[0] + corner[0]) / 2} y={from[1]} place={comp[1] >= 0 ? "s" : "n"} gap={comp[1] >= 0 && from[1] === 0 ? 24 : 10} tone={X_TONE} size={14} weight="bold">
        {`${comp[0] > 0 ? "→" : "←"} ${Math.abs(comp[0])}`}
      </Label>,
    );
  }
  if (comp[1] !== 0) {
    out.push(<Segment key="v" from={corner} to={to} tone={Y_TONE} weight={5} opacity={0.85} />);
    out.push(
      <Label key="vl" x={corner[0]} y={(corner[1] + to[1]) / 2} place={comp[0] >= 0 ? "e" : "w"} gap={10} tone={Y_TONE} size={14} weight="bold">
        {`${comp[1] > 0 ? "↑" : "↓"} ${Math.abs(comp[1])}`}
      </Label>,
    );
  }
  if (comp[0] !== 0 && comp[1] !== 0) {
    // 직각 표시
    const sx = comp[0] > 0 ? -0.3 : 0.3;
    const sy = comp[1] > 0 ? 0.3 : -0.3;
    out.push(
      <Segment key="r1" from={[corner[0] + sx, corner[1]]} to={[corner[0] + sx, corner[1] + sy]} tone="soft" weight={1.25} />,
      <Segment key="r2" from={[corner[0] + sx, corner[1] + sy]} to={[corner[0], corner[1] + sy]} tone="soft" weight={1.25} />,
    );
  }
  return <>{out}</>;
}

function Star({ at }: { at: Vec2 }) {
  return (
    <>
      <Point x={at[0]} y={at[1]} tone="gold" radius={10} hollow />
      <Label x={at[0]} y={at[1]} place="c" tone="gold" size={16} weight="bold">★</Label>
    </>
  );
}

export default function H3VecGridSteps({ params, onState }: WidgetProps<Record<string, unknown>, H3VecGridStepsState>) {
  const p = withDefaults(params, {
    mode: "position" as string,
    P: [3, 2] as number[],
    A: [-2, 1] as number[],
    B: [3, 3] as number[],
    positions: false,
    showLength: true,
    target: undefined as number[] | undefined,
    view: [-5, 6, -4, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "ab" ? "ab" : "position";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 6, -4, 6];
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const lk = (k: string) => isLocked(p.lock, k);
  const [P, setP] = useState<Vec2>(() => fit(vec(p.P, [3, 2])));
  const [A, setA] = useState<Vec2>(() => fit(vec(p.A, [-2, 1])));
  const [B, setB] = useState<Vec2>(() => fit(vec(p.B, [3, 3])));
  const [pos, setPos] = useState(p.positions);
  const target = p.target ? vec(p.target, [0, 0]) : null;

  const from: Vec2 = mode === "position" ? [0, 0] : A;
  const to: Vec2 = mode === "position" ? P : B;
  const comp: Vec2 = [to[0] - from[0], to[1] - from[1]];
  const len2 = comp[0] * comp[0] + comp[1] * comp[1];
  useReportState(onState, { mode, P, A, B, comp, len2 });

  const name = mode === "position" ? "\\overrightarrow{OP}" : "\\overrightarrow{AB}";
  const tone: Tone = mode === "position" ? VEC_TONE : AB_TONE;
  const hitStar = !!target && same(to, target);

  const readout = (
    <>
      <Readout label="성분" tone={tone} emphasis>
        <Tex>{`${name} = (\\textcolor{#7c3aed}{${comp[0]}},\\ \\textcolor{#db2777}{${comp[1]}})`}</Tex>
      </Readout>
      {mode === "ab" && (
        <Readout label="끝점 − 시작점" tone={AB_TONE}>
          <Tex>{`(${B[0]} - ${texParen(A[0])},\\ ${B[1]} - ${texParen(A[1])})`}</Tex>
        </Readout>
      )}
      {p.showLength && (
        <Readout label="크기" tone={tone}>
          <Tex>{`|${name}| = \\sqrt{\\textcolor{#7c3aed}{${texParen(comp[0])}}^2 + \\textcolor{#db2777}{${texParen(comp[1])}}^2} = ${sqrtTex(len2)}`}</Tex>
        </Readout>
      )}
      {hitStar && (
        <Readout tone="good" emphasis>
          ★에 딱 닿았어요!
        </Readout>
      )}
    </>
  );

  return (
    <WidgetFrame
      hint={mode === "position" ? "점 P를 끌어 보세요. 화살표를 가로(보라)·세로(분홍) 계단으로 바꿔 읽어요" : "점 A, B를 끌어 보세요. A에서 B로 가는 계단은 몇 칸인가요?"}
      readout={readout}
      controls={mode === "ab" ? <Toggle label="원점에서 가는 화살표(위치벡터) 보기" checked={pos} onChange={setPos} tone="soft" /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={440} label={mode === "position" ? "원점에서 점 P로 가는 화살표와 계단" : "점 A에서 점 B로 가는 화살표와 계단"}>
        {mode === "ab" && pos && (
          <>
            <Vector from={[0, 0]} to={A} tone="function" weight={2.5} dashed opacity={0.8} />
            <Vector from={[0, 0]} to={B} tone="gold" weight={2.5} dashed opacity={0.8} />
            <Label x={A[0] / 2} y={A[1] / 2} place="nw" tone="function" tex="\overrightarrow{OA}" />
            <Label x={B[0] / 2} y={B[1] / 2} place="se" tone="gold" tex="\overrightarrow{OB}" />
          </>
        )}
        <Steps from={from} comp={comp} />
        {target && <Star at={target} />}
        {!same(from, to) && <Vector from={from} to={to} tone={tone} weight={4.5} headSize={14} />}
        {mode === "position" ? (
          <>
            <Label x={P[0]} y={P[1]} place="ne" gap={14} tone={VEC_TONE} weight="bold">{`P${tc(P)}`}</Label>
            {lk("P") ? <Point x={P[0]} y={P[1]} tone={VEC_TONE} /> : <DragPoint x={P[0]} y={P[1]} snap={1} label="점 P" tone={VEC_TONE} valueText={() => `P${tc(P)}`} onChange={(v) => setP(fit(v))} />}
          </>
        ) : (
          <>
            <Label x={A[0]} y={A[1]} place="sw" gap={14} weight="bold">{`A${tc(A)}`}</Label>
            <Label x={B[0]} y={B[1]} place="ne" gap={14} weight="bold">{`B${tc(B)}`}</Label>
            {lk("A") ? <Point x={A[0]} y={A[1]} /> : <DragPoint x={A[0]} y={A[1]} snap={1} label="점 A" valueText={() => `A${tc(A)}`} onChange={(v) => setA(fit(v))} />}
            {lk("B") ? <Point x={B[0]} y={B[1]} /> : <DragPoint x={B[0]} y={B[1]} snap={1} label="점 B" tone={AB_TONE} valueText={() => `B${tc(B)}`} onChange={(v) => setB(fit(v))} />}
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
