"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { DragPoint, Label, Point, Polygon, Readout, Segment, Stage, Stepper, Tex, Toggle, WidgetFrame, clamp, cleanFloat, fmtCoord, fmtFrac, isLocked, texFrac, useReportState, withDefaults, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "선분 나누기",
  description: "선분 AB를 m : n으로 나누는 점 P가 어디에 놓이는지, 그 좌표가 어떻게 정해지는지 두 끝점과 비를 바꾸며 살펴봐요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "segment"(기본. 선분 AB를 m : n으로 내분하는 점 P) | "triangle"(삼각형 ABC의 무게중심 G)
 * - a, b, c: 점의 처음 자리(정수 격자). 기본 [-4, -2], [5, 4], [3, -4] (c는 triangle에서만)
 * - m, n: 비(자연수 1~max). 기본 2, 1.  max: 기본 5
 * - shadow: x축·y축에 내린 그림자(좌표가 같은 비로 나뉘는 모습)를 처음부터 보일지. 기본 false
 * - target: [x, y] — 과녁 표시(퍼즐용). P(또는 G)가 여기 오면 hit
 * - showCoord: P(G)의 좌표 계산을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["a", "b", "c", "m", "n", "shadow"]
 *
 * onState: { mode, a, b, c: [x, y]|null, m, n, p: [x, y], hit }
 *   p = segment에서는 내분점 P, triangle에서는 무게중심 G
 */
type Mode = "segment" | "triangle";
type Params = {
  mode?: Mode;
  a?: Vec2;
  b?: Vec2;
  c?: Vec2;
  m?: number;
  n?: number;
  max?: number;
  shadow?: boolean;
  target?: Vec2;
  showCoord?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface SectionPointDividerState {
  mode: Mode;
  a: Vec2;
  b: Vec2;
  c: Vec2 | null;
  m: number;
  n: number;
  p: Vec2;
  hit: boolean;
}

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((k) => typeof k === "number" && Number.isFinite(k)) ? [v[0], v[1]] : d);
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);
const mid = (u: Vec2, v: Vec2): Vec2 => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];

export default function SectionPointDivider({ params, onState }: WidgetProps<Params, SectionPointDividerState>) {
  const pr = withDefaults(params, {
    mode: "segment" as string,
    a: [-4, -2] as number[],
    b: [5, 4] as number[],
    c: [3, -4] as number[],
    m: 2,
    n: 1,
    max: 5,
    shadow: false,
    target: undefined as number[] | undefined,
    showCoord: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode: Mode = pr.mode === "triangle" ? "triangle" : "segment";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const max = clamp(Math.round(pr.max), 2, 9);
  const lk = (k: string) => isLocked(pr.lock, k);
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const target = pr.target ? vec(pr.target, [0, 0]) : null;

  const [A, setA] = useState<Vec2>(() => fit(vec(pr.a, [-4, -2])));
  const [B, setB] = useState<Vec2>(() => fit(vec(pr.b, [5, 4])));
  const [C, setC] = useState<Vec2>(() => fit(vec(pr.c, [3, -4])));
  const [m, setM] = useState(() => clamp(Math.round(pr.m), 1, max));
  const [n, setN] = useState(() => clamp(Math.round(pr.n), 1, max));
  const [shadow, setShadow] = useState(pr.shadow);

  const P: Vec2 =
    mode === "segment"
      ? [cleanFloat((m * B[0] + n * A[0]) / (m + n)), cleanFloat((m * B[1] + n * A[1]) / (m + n))]
      : [cleanFloat((A[0] + B[0] + C[0]) / 3), cleanFloat((A[1] + B[1] + C[1]) / 3)];
  const hit = !!target && Math.abs(P[0] - target[0]) < 1e-9 && Math.abs(P[1] - target[1]) < 1e-9;

  useReportState(onState, { mode, a: A, b: B, c: mode === "triangle" ? C : null, m, n, p: P, hit });

  const same = A[0] === B[0] && A[1] === B[1];
  const pName = mode === "segment" ? "P" : "G";
  const coordTex = (i: 0 | 1) =>
    mode === "segment"
      ? `\\frac{${m} \\times ${par(B[i])} + ${n} \\times ${par(A[i])}}{${m} + ${n}} = ${texFrac(P[i])}`
      : `\\frac{${A[i]} + ${par(B[i])} + ${par(C[i])}}{3} = ${texFrac(P[i])}`;
  // 선분을 (m + n) 등분하는 눈금
  const marks: Vec2[] = [];
  if (mode === "segment") for (let k = 1; k < m + n; k++) if (k !== m) marks.push([A[0] + ((B[0] - A[0]) * k) / (m + n), A[1] + ((B[1] - A[1]) * k) / (m + n)]);
  // 이름표는 선분에서 비켜서: 선분이 오른쪽 위로 향하면 왼쪽 위, 아니면 오른쪽 위
  const rising = (B[0] - A[0]) * (B[1] - A[1]) >= 0;
  const side = rising ? "nw" : "ne";
  const M = mid(B, C);
  const drag = (name: string, key: string, V: Vec2, set: (v: Vec2) => void, tone: "function" | "geometry" | "data") =>
    lk(key) ? (
      <Point x={V[0]} y={V[1]} tone={tone} radius={6} />
    ) : (
      <DragPoint x={V[0]} y={V[1]} label={`점 ${name}`} tone={tone} snap={1} bubble={(v) => `${name}${fmtCoord(v)}`} valueText={(v) => `${name}${fmtCoord(v)}`} onChange={(v) => set(fit(v))} />
    );

  return (
    <WidgetFrame
      hint={mode === "segment" ? "두 끝점(●)을 끌고, 비 m : n을 바꿔 보세요" : "세 꼭짓점(●)을 끌어 보세요"}
      readout={
        <>
          {mode === "segment" && (
            <Readout label="선분 AP : 선분 PB">
              <span className="text-gold">{m}</span> : <span className="text-geometry">{n}</span>
            </Readout>
          )}
          {mode === "triangle" && <Readout label="변 BC의 중점 M">{`(${fmtFrac(M[0])}, ${fmtFrac(M[1])})`}</Readout>}
          {pr.showCoord ? (
            <>
              <Readout label={`${pName}의 x좌표`} tone="brand">
                <Tex>{coordTex(0)}</Tex>
              </Readout>
              <Readout label={`${pName}의 y좌표`} tone="brand">
                <Tex>{coordTex(1)}</Tex>
              </Readout>
            </>
          ) : (
            <Readout label={pName} tone="brand">{`(${fmtFrac(P[0])}, ${fmtFrac(P[1])})`}</Readout>
          )}
          {hit && (
            <Readout tone="good" emphasis>
              과녁에 닿았어요!
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {mode === "segment" && !lk("m") && <Stepper label="m" value={m} onChange={setM} min={1} max={max} tone="gold" />}
          {mode === "segment" && !lk("n") && <Stepper label="n" value={n} onChange={setN} min={1} max={max} tone="geometry" />}
          {!lk("shadow") && <Toggle label="좌표축에 내린 그림자 보기" checked={shadow} onChange={setShadow} />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={mode === "segment" ? "좌표평면 위의 선분 AB와 내분점 P" : "좌표평면 위의 삼각형 ABC와 무게중심 G"}>
        {shadow && mode === "segment" && !same && (
          <>
            {[A, P, B].map((V, i) => (
              <g key={i}>
                <Segment from={V} to={[V[0], 0]} tone="faint" weight={1.5} dashed />
                <Segment from={V} to={[0, V[1]]} tone="faint" weight={1.5} dashed />
              </g>
            ))}
            <Segment from={[A[0], 0]} to={[P[0], 0]} tone="gold" weight={5} opacity={0.75} />
            <Segment from={[P[0], 0]} to={[B[0], 0]} tone="geometry" weight={5} opacity={0.75} />
            <Segment from={[0, A[1]]} to={[0, P[1]]} tone="gold" weight={5} opacity={0.75} />
            <Segment from={[0, P[1]]} to={[0, B[1]]} tone="geometry" weight={5} opacity={0.75} />
          </>
        )}
        {shadow && mode === "triangle" && (
          <>
            {[A, B, C, P].map((V, i) => (
              <g key={i}>
                <Segment from={V} to={[V[0], 0]} tone="faint" weight={1.5} dashed />
                <Point x={V[0]} y={0} tone={i === 3 ? "brand" : "soft"} radius={i === 3 ? 5 : 4} />
              </g>
            ))}
          </>
        )}
        {mode === "segment" ? (
          !same && (
            <>
              <Segment from={A} to={P} tone="gold" weight={3.5} />
              <Segment from={P} to={B} tone="geometry" weight={3.5} />
              {marks.map((q, i) => (
                <Point key={i} x={q[0]} y={q[1]} tone="soft" radius={3} />
              ))}
              <Label x={(A[0] + P[0]) / 2} y={(A[1] + P[1]) / 2} place={rising ? "nw" : "sw"} gap={9} tone="gold" size={13} weight="bold">
                {String(m)}
              </Label>
              <Label x={(P[0] + B[0]) / 2} y={(P[1] + B[1]) / 2} place={rising ? "nw" : "sw"} gap={9} tone="geometry" size={13} weight="bold">
                {String(n)}
              </Label>
            </>
          )
        ) : (
          <>
            <Polygon points={[A, B, C]} tone="geometry" weight={2.5} fillOpacity={0.1} />
            <Segment from={A} to={M} tone="function" weight={2} />
            <Segment from={B} to={mid(C, A)} tone="faint" weight={1.5} />
            <Segment from={C} to={mid(A, B)} tone="faint" weight={1.5} />
            <Point x={M[0]} y={M[1]} tone="function" radius={4.5} />
            <Label x={M[0]} y={M[1]} place="se" gap={8} tone="function" size={13} weight="bold">
              M
            </Label>
          </>
        )}
        {target && (
          <g pointerEvents="none">
            <Point x={target[0]} y={target[1]} tone="gold" radius={9} hollow />
            <Point x={target[0]} y={target[1]} tone="gold" radius={2.5} />
          </g>
        )}
        {drag("A", "a", A, setA, "function")}
        {drag("B", "b", B, setB, "geometry")}
        {mode === "triangle" && drag("C", "c", C, setC, "data")}
        <Point x={P[0]} y={P[1]} tone="brand" radius={6.5} />
        <Label x={A[0]} y={A[1]} place={mode === "segment" ? side : "n"} gap={12} tone="function" size={13} weight="bold">
          A
        </Label>
        <Label x={B[0]} y={B[1]} place={mode === "segment" ? side : "w"} gap={12} tone="geometry" size={13} weight="bold">
          B
        </Label>
        {mode === "triangle" && (
          <Label x={C[0]} y={C[1]} place="e" gap={12} tone="data" size={13} weight="bold">
            C
          </Label>
        )}
        <Label x={P[0]} y={P[1]} place={mode === "segment" ? (rising ? "se" : "ne") : "s"} gap={12} tone="brand" size={13} weight="bold">
          {`${pName}(${fmtFrac(P[0])}, ${fmtFrac(P[1])})`}
        </Label>
      </Stage>
    </WidgetFrame>
  );
}
