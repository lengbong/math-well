"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onGraph,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포물선 y = ax² 살펴보기",
  description: "점을 촘촘히 찍어 포물선을 만들고, y축 대칭과 a의 부호·크기에 따라 모양이 어떻게 바뀌는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "shape"(기본) — a를 바꾸며 y = ax²의 그래프를 본다.
 *         "dots" — x를 일정한 간격으로 잡아 점 (x, ax²)를 찍는다. 간격을 좁히면 점이 곡선을 이룬다.
 * - a: 처음 a(0이면 1). aRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.25]. 슬라이더는 0을 건너뛴다.
 * - spacing: 처음 점 간격(dots). 1 | 0.5 | 0.25 | 0.1. 기본 1
 * - mirror: 곡선 위의 점 P와 y축에 대칭인 점 P′를 보인다(shape). 기본 false
 * - t: 처음 P의 x좌표. 기본 2
 * - ghosts: 비교용 점선 그래프의 a 값들(shape). 예: [1]
 * - opposite: y = −ax²의 그래프를 금색 점선으로 함께 보인다(shape). 기본 false
 * - marks: [[x, y], …] 지나가야 할 점(퍼즐용, 초록 고리)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 5, -6, 6]
 * - lock: true | ["a"]
 *
 * onState: { mode, a, spacing, curve, t, throughMarks }
 */
type Params = {
  mode?: "shape" | "dots";
  a?: number;
  aRange?: [number, number, number];
  spacing?: number;
  mirror?: boolean;
  t?: number;
  ghosts?: number[];
  opposite?: boolean;
  marks?: number[][];
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface ParabolaShapeExplorerState {
  mode: "shape" | "dots";
  a: number;
  spacing: number;
  curve: boolean;
  t: number;
  throughMarks: boolean;
}

const SPACINGS = [1, 0.5, 0.25, 0.1] as const;

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

const texAx2 = (a: number) => `y = ${texPoly([0, 0, a], { frac: true })}`;

export default function ParabolaShapeExplorer({ params, onState }: WidgetProps<Params, ParabolaShapeExplorerState>) {
  const p = withDefaults(params, {
    mode: "shape" as string,
    a: 1,
    aRange: [-3, 3, 0.25] as number[],
    spacing: 1,
    mirror: false,
    t: 2,
    ghosts: [] as number[],
    opposite: false,
    marks: [] as number[][],
    view: [-5, 5, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode = p.mode === "dots" ? "dots" : "shape";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 5, -6, 6];
  const aR = range3(p.aRange, [-3, 3, 0.25]);
  const q3 = (v: number) => clamp(roundTo(v, aR[2], aR[0]), aR[0], aR[1]);
  const lockA = isLocked(p.lock, "a");

  const [a, setA] = useState(() => {
    const v = q3(p.a);
    return v === 0 ? (aR[1] > 0 ? Math.min(1, aR[1]) : aR[0]) : v;
  });
  // 0을 건너뛴다(a = 0이면 이차함수가 아니다)
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [spacing, setSpacing] = useState<number>(() => (SPACINGS as readonly number[]).includes(p.spacing) ? p.spacing : 1);
  const [curve, setCurve] = useState(false);

  const f = (x: number) => a * x * x;
  // P가 움직일 수 있는 x 범위: 곡선이 무대 안에 있는 곳
  const yLim = a > 0 ? yMax : -yMin;
  const tMax = Math.max(0.5, Math.floor(Math.min(Math.sqrt(yLim / Math.abs(a)), xMax, -xMin) * 2) / 2);
  const [tRaw, setT] = useState(() => p.t);
  const t = clamp(roundTo(tRaw, 0.5), -tMax, tMax);

  const marks = p.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { mode, a, spacing, curve, t, throughMarks });

  const ghosts = p.ghosts.filter((g) => typeof g === "number" && g !== 0 && g !== a);

  // 찍을 점들(dots)
  const dots: number[] = [];
  if (mode === "dots") {
    const n0 = Math.ceil(xMin / spacing - 1e-9);
    const n1 = Math.floor(xMax / spacing + 1e-9);
    for (let n = n0; n <= n1; n++) {
      const x = cleanFloat(n * spacing);
      const y = f(x);
      if (y >= yMin && y <= yMax) dots.push(x);
    }
  }

  const eq = texAx2(a);
  const shape = a > 0 ? "아래로 볼록" : "위로 볼록";

  return (
    <WidgetFrame
      hint={mode === "dots" ? "아래 버튼으로 점 사이의 간격(1 → 0.1)을 좁혀 보세요" : p.mirror ? "곡선 위의 점 P(●)를 끌어 보세요" : "a를 바꿔 보세요"}
      readout={
        <>
          <Readout tone="function">
            <Tex>{eq}</Tex>
          </Readout>
          {mode === "dots" ? (
            <Readout label="찍은 점">{`${dots.length}개`}</Readout>
          ) : (
            <Readout label="모양">{shape}</Readout>
          )}
          {mode === "shape" && p.mirror && (
            <Readout label="대칭인 두 점" tone="gold">
              <Tex>{`P(${texFrac(t)}, ${texFrac(f(t))}),\\ P'(${texFrac(-t)}, ${texFrac(f(-t))})`}</Tex>
            </Readout>
          )}
          {mode === "shape" && ghosts.length > 0 && (
            <Readout label="회색 점선">
              <Tex>{ghosts.map(texAx2).join(",\\ ")}</Tex>
            </Readout>
          )}
          {mode === "shape" && p.opposite && (
            <Readout label="금색 점선" tone="gold">
              <Tex>{texAx2(-a)}</Tex>
            </Readout>
          )}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 지나요!</Readout> : <Readout label="초록 점">아직 지나지 않아요</Readout>)}
        </>
      }
      controls={
        <>
          {!lockA && (
            <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setANonZero} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {mode === "dots" && (
            <>
              <Segmented
                label="점 사이의 간격"
                value={spacing}
                onChange={setSpacing}
                tone="function"
                options={SPACINGS.map((s) => ({ value: s, label: String(s), ariaLabel: `간격 ${s}` }))}
              />
              <Toggle label="매끄러운 곡선으로 잇기" checked={curve} onChange={setCurve} tone="function" />
            </>
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 그래프 ${eq}`}>
        {mode === "shape" &&
          ghosts.map((g) => <FunctionPlot key={g} f={(x) => g * x * x} tone="faint" weight={2} dashed />)}
        {mode === "shape" && p.opposite && <FunctionPlot f={(x) => -a * x * x} tone="gold" weight={2} dashed />}
        {(mode === "shape" || curve) && <FunctionPlot f={f} weight={mode === "dots" ? 2 : 2.5} opacity={mode === "dots" ? 0.55 : 1} />}
        {mode === "dots" &&
          dots.map((x) => <Point key={x} x={x} y={f(x)} tone="function" radius={spacing >= 0.5 ? 4.5 : spacing >= 0.25 ? 3.5 : 2.5} />)}
        {marks.map((m, i) => (
          <MarkRing key={i} x={m[0]} y={m[1]} hit={hit(m)} />
        ))}
        {mode === "shape" && p.mirror && (
          <>
            <MirrorGuide t={Math.abs(t)} y={f(t)} />
            <Point x={0} y={f(t)} tone="gold" radius={3.5} />
            <Point x={-t} y={f(-t)} tone="gold" radius={6} hollow />
            {t !== 0 && (
              <>
                <Label x={t} y={f(t)} place={t > 0 ? "e" : "w"} gap={16} tone="function" size={14} weight="bold">
                  P
                </Label>
                <Label x={-t} y={f(-t)} place={t > 0 ? "w" : "e"} gap={14} tone="gold" size={14} weight="bold">
                  {"P′"}
                </Label>
              </>
            )}
            <DragPoint
              x={t}
              y={f(t)}
              label="곡선 위의 점 P"
              tone="function"
              constrain={onGraph(f, -tMax, tMax)}
              snap={[0.5, 0]}
              keyStep={0.5}
              valueText={() => `P의 x좌표 ${fmtFrac(t)}, y좌표 ${fmtFrac(f(t))}`}
              bubble={() => `P(${fmtFrac(t)}, ${fmtFrac(f(t))})`}
              onChange={(pt) => setT(pt[0])}
            />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

function MarkRing({ x, y, hit }: { x: number; y: number; hit: boolean }) {
  const s = useStage();
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={9} className={hit ? "fill-good-soft stroke-good" : "fill-none stroke-good"} strokeWidth={2.5} />
      <circle cx={s.sx(x)} cy={s.sy(y)} r={2.5} className="fill-good" />
    </g>
  );
}

/** P와 P′을 잇는 금색 점선. y축 왼쪽의 눈금 숫자 자리는 비운다. */
function MirrorGuide({ t, y }: { t: number; y: number }) {
  const s = useStage();
  const gap = 28 / s.unitX;
  return (
    <>
      {-gap > -t && <Segment from={[-t, y]} to={[-gap, y]} tone="gold" weight={1.5} dashed />}
      {t > 0 && <Segment from={[0, y]} to={[t, y]} tone="gold" weight={1.5} dashed />}
    </>
  );
}
