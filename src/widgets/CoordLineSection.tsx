"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  Stepper,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  texFrac,
  texNum,
  texParen,
  useReportState,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "선분 나누기 구슬",
  description: "선분을 똑같은 칸 m + n개로 나누고 A 쪽에서 m칸 간 곳에 점 P를 찍어요. x축·y축 그림자도 같은 비로 나뉘는 것을 봐요. 삼각형의 무게중심도 찾아요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "inner"(기본) — 선분 AB를 m : n으로 나누는 점 P
 *         "centroid" — 삼각형 ABC의 세 중선과 무게중심 G
 * - A, B, C: 꼭짓점. 기본 [-2, 1], [4, 4], [3, -2]
 * - m, n: 처음 비(1~6). 기본 1, 1
 * - shadows: x축·y축 그림자를 처음부터 보일지. 기본 false
 * - formula: P 좌표 값 표시줄의 식. "steps"(A에서 출발해 전체의 m/(m+n)만큼: x₁ + m/(m+n)·(x₂ − x₁))
 *            | "full"(내분점 공식 (m·x₂ + n·x₁)/(m + n)). 기본 "full"
 * - target: 별(★)로 보일 목표 점 [x, y]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-4, 6, -3, 6]
 * - lock: true | ["A", "B", "C", "m", "n"]
 *
 * onState
 * - inner: { mode, A, B, m, n, P }
 * - centroid: { mode, A, B, C, G }
 */
type Params = {
  mode?: "inner" | "centroid";
  A?: Vec2;
  B?: Vec2;
  C?: Vec2;
  m?: number;
  n?: number;
  shadows?: boolean;
  formula?: "steps" | "full";
  target?: Vec2;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export type CoordLineSectionState =
  | { mode: "inner"; A: Vec2; B: Vec2; m: number; n: number; P: Vec2 }
  | { mode: "centroid"; A: Vec2; B: Vec2; C: Vec2; G: Vec2 };

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);
const lerp2 = (a: Vec2, b: Vec2, t: number): Vec2 => [cleanFloat(a[0] + (b[0] - a[0]) * t), cleanFloat(a[1] + (b[1] - a[1]) * t)];
const fc = (p: Vec2) => `(${fmtFrac(p[0])}, ${fmtFrac(p[1])})`;

function Star({ at }: { at: Vec2 }) {
  return (
    <>
      <Point x={at[0]} y={at[1]} tone="gold" radius={9} hollow />
      <Label x={at[0]} y={at[1]} place="c" tone="gold" size={16} weight="bold">★</Label>
    </>
  );
}

export default function CoordLineSection({ params, onState }: WidgetProps<Params, CoordLineSectionState>) {
  const pr = withDefaults(params, {
    mode: "inner" as string,
    A: [-2, 1] as number[],
    B: [4, 4] as number[],
    C: [3, -2] as number[],
    m: 1,
    n: 1,
    shadows: false,
    formula: "full" as string,
    target: undefined as number[] | undefined,
    view: [-4, 6, -3, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode = pr.mode === "centroid" ? "centroid" : "inner";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-4, 6, -3, 6];
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const lk = (k: string) => isLocked(pr.lock, k);

  const [A, setA] = useState<Vec2>(() => fit(vec(pr.A, [-2, 1])));
  const [B, setB] = useState<Vec2>(() => fit(vec(pr.B, [4, 4])));
  const [C, setC] = useState<Vec2>(() => fit(vec(pr.C, [3, -2])));
  const [m, setM] = useState(() => clamp(Math.round(pr.m), 1, 6));
  const [n, setN] = useState(() => clamp(Math.round(pr.n), 1, 6));
  const [shadow, setShadow] = useState(pr.shadows);
  const target = pr.target ? vec(pr.target, [0, 0]) : null;

  const t = m / (m + n);
  const P = lerp2(A, B, t);
  const G: Vec2 = [cleanFloat((A[0] + B[0] + C[0]) / 3), cleanFloat((A[1] + B[1] + C[1]) / 3)];

  useReportState(onState, mode === "inner" ? { mode, A, B, m, n, P } : { mode, A, B, C, G });

  let body: ReactNode;
  let readout: ReactNode;
  let controls: ReactNode;

  if (mode === "inner") {
    const k = m + n;
    const ticks: Vec2[] = [];
    for (let i = 1; i < k; i++) ticks.push(lerp2(A, B, i / k));
    const same = A[0] === B[0] && A[1] === B[1];
    // 그림자: x축(y = 0)과 y축(x = 0) 위에 같은 비로 나뉜 띠
    const yS = 0;
    const xS = 0;
    body = (
      <>
        {shadow && !same && (
          <>
            {[A, P, B].map((q, i) => (
              <Segment key={`vx${i}`} from={q} to={[q[0], yS]} tone="faint" weight={1.25} dashed />
            ))}
            {[A, P, B].map((q, i) => (
              <Segment key={`vy${i}`} from={q} to={[xS, q[1]]} tone="faint" weight={1.25} dashed />
            ))}
            <Segment from={[A[0], yS]} to={[P[0], yS]} tone="gold" weight={6} opacity={0.75} />
            <Segment from={[P[0], yS]} to={[B[0], yS]} tone="algebra" weight={6} opacity={0.75} />
            <Segment from={[xS, A[1]]} to={[xS, P[1]]} tone="gold" weight={6} opacity={0.75} />
            <Segment from={[xS, P[1]]} to={[xS, B[1]]} tone="algebra" weight={6} opacity={0.75} />
            {ticks.map((q, i) => (
              <g key={`st${i}`}>
                <Point x={q[0]} y={yS} tone="ink" radius={2.5} />
                <Point x={xS} y={q[1]} tone="ink" radius={2.5} />
              </g>
            ))}
            <Point x={P[0]} y={yS} tone="geometry" radius={4.5} />
            <Point x={xS} y={P[1]} tone="geometry" radius={4.5} />
            <Label x={P[0]} y={yS} place="s" gap={26} tone="geometry" size={13} weight="bold">{fmtFrac(P[0])}</Label>
            <Label x={xS} y={P[1]} place="w" gap={28} tone="geometry" size={13} weight="bold">{fmtFrac(P[1])}</Label>
          </>
        )}
        {!same && (
          <>
            <Segment from={A} to={P} tone="gold" weight={6} />
            <Segment from={P} to={B} tone="algebra" weight={6} />
            {ticks.map((q, i) => (
              <Point key={i} x={q[0]} y={q[1]} tone="ink" radius={3} />
            ))}
          </>
        )}
        {target && <Star at={target} />}
        <Point x={P[0]} y={P[1]} tone="geometry" radius={7} />
        <Label x={P[0]} y={P[1]} place="nw" gap={12} tone="geometry" weight="bold">{`P${fc(P)}`}</Label>
        <Label x={A[0]} y={A[1]} place="sw" gap={14} weight="bold">{`A${fc(A)}`}</Label>
        <Label x={B[0]} y={B[1]} place="ne" gap={14} weight="bold">{`B${fc(B)}`}</Label>
        {lk("A") ? <Point x={A[0]} y={A[1]} /> : <DragPoint x={A[0]} y={A[1]} snap={1} label="점 A" valueText={() => `A(${A[0]}, ${A[1]})`} onChange={(v) => setA(fit(v))} />}
        {lk("B") ? <Point x={B[0]} y={B[1]} /> : <DragPoint x={B[0]} y={B[1]} snap={1} label="점 B" valueText={() => `B(${B[0]}, ${B[1]})`} onChange={(v) => setB(fit(v))} />}
      </>
    );
    readout = (
      <>
        <Readout label="A 쪽" tone="gold">{`${m}칸`}</Readout>
        <Readout label="B 쪽" tone="algebra">{`${n}칸`}</Readout>
        {([0, 1] as const).map((i) => (
          <Readout key={i} label={i === 0 ? "P의 x좌표" : "P의 y좌표"} tone="geometry" emphasis>
            <Tex>
              {pr.formula === "steps"
                ? `${texNum(A[i])} + \\frac{${m}}{${m + n}} \\times ${texParen(B[i] - A[i])} = ${texFrac(P[i])}`
                : `\\frac{${m}\\cdot ${texParen(B[i])} + ${n}\\cdot ${texParen(A[i])}}{${m} + ${n}} = ${texFrac(P[i])}`}
            </Tex>
          </Readout>
        ))}
        {target && Math.abs(P[0] - target[0]) < 1e-9 && Math.abs(P[1] - target[1]) < 1e-9 && (
          <Readout tone="good" emphasis>★에 딱 맞았어요!</Readout>
        )}
      </>
    );
    controls = (
      <div className="flex min-w-0 flex-wrap gap-3">
        {!lk("m") && <Stepper label="A 쪽 칸 수 m" value={m} onChange={setM} min={1} max={6} tone="gold" />}
        {!lk("n") && <Stepper label="B 쪽 칸 수 n" value={n} onChange={setN} min={1} max={6} tone="algebra" />}
        <Toggle label="x축·y축 그림자 보기" checked={shadow} onChange={setShadow} tone="geometry" />
      </div>
    );
  } else {
    const mid = (p: Vec2, q: Vec2): Vec2 => lerp2(p, q, 0.5);
    const Ma = mid(B, C);
    const Mb = mid(C, A);
    const Mc = mid(A, B);
    body = (
      <>
        <Polygon points={[A, B, C]} tone="ink" fillTone="geometry" fillOpacity={0.08} weight={2} />
        {[
          [A, Ma],
          [B, Mb],
          [C, Mc],
        ].map(([v, M], i) => (
          <g key={i}>
            <Segment from={v} to={G} tone="gold" weight={4} />
            <Segment from={G} to={M} tone="algebra" weight={4} />
            <Point x={M[0]} y={M[1]} tone="ink" radius={3.5} />
          </g>
        ))}
        <Point x={G[0]} y={G[1]} tone="geometry" radius={7} />
        <Label x={G[0]} y={G[1]} place="nw" gap={12} tone="geometry" weight="bold">{`G${fc(G)}`}</Label>
        {target && <Star at={target} />}
        <Label x={A[0]} y={A[1]} place="w" gap={14} weight="bold">{`A${fc(A)}`}</Label>
        <Label x={B[0]} y={B[1]} place="ne" gap={14} weight="bold">{`B${fc(B)}`}</Label>
        <Label x={C[0]} y={C[1]} place="se" gap={14} weight="bold">{`C${fc(C)}`}</Label>
        {lk("A") ? <Point x={A[0]} y={A[1]} /> : <DragPoint x={A[0]} y={A[1]} snap={1} label="꼭짓점 A" valueText={() => `A(${A[0]}, ${A[1]})`} onChange={(v) => setA(fit(v))} />}
        {lk("B") ? <Point x={B[0]} y={B[1]} /> : <DragPoint x={B[0]} y={B[1]} snap={1} label="꼭짓점 B" valueText={() => `B(${B[0]}, ${B[1]})`} onChange={(v) => setB(fit(v))} />}
        {lk("C") ? <Point x={C[0]} y={C[1]} /> : <DragPoint x={C[0]} y={C[1]} snap={1} label="꼭짓점 C" valueText={() => `C(${C[0]}, ${C[1]})`} onChange={(v) => setC(fit(v))} />}
      </>
    );
    readout = (
      <>
        <Readout label="꼭짓점 쪽 : 변 쪽" tone="gold">
          2 : 1
        </Readout>
        <Readout label="G의 x좌표" tone="geometry" emphasis>
          <Tex>{`\\frac{${texParen(A[0])} + ${texParen(B[0])} + ${texParen(C[0])}}{3} = ${texFrac(G[0])}`}</Tex>
        </Readout>
        <Readout label="G의 y좌표" tone="geometry" emphasis>
          <Tex>{`\\frac{${texParen(A[1])} + ${texParen(B[1])} + ${texParen(C[1])}}{3} = ${texFrac(G[1])}`}</Tex>
        </Readout>
        {target && Math.abs(G[0] - target[0]) < 1e-9 && Math.abs(G[1] - target[1]) < 1e-9 && (
          <Readout tone="good" emphasis>무게중심이 ★에 왔어요!</Readout>
        )}
      </>
    );
    controls = undefined;
  }

  const canStep = !lk("m") || !lk("n");
  const canDrag = !lk("A") || !lk("B");
  const innerHint = canStep && canDrag ? "칸 수 m, n을 바꾸거나 점 A, B를 끌어 보세요" : canStep ? "칸 수 m, n을 바꿔 보세요" : canDrag ? "점 A, B를 끌어 보세요" : "선분이 m : n으로 나뉜 모습을 보세요";

  return (
    <WidgetFrame hint={mode === "inner" ? innerHint : "꼭짓점을 끌어 보세요. 세 중선은 늘 한 점에서 만나요"} readout={readout} controls={controls}>
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={420} label={mode === "inner" ? `선분 AB를 ${m} 대 ${josa(n, "으로/로")} 나누는 점 P` : "삼각형 ABC와 무게중심 G"}>
        {body}
      </Stage>
    </WidgetFrame>
  );
}
