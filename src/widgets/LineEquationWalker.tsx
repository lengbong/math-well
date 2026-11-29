"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texLinear,
  texNum,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "y절편까지 걸어가기",
  description: "한 점에서 기울기만큼씩 계단을 밟아 y축까지 걸어가 y절편을 찾고, 직선의 식을 완성해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "pointSlope"(기본) — 한 점 P와 기울기 a로 직선이 정해진다.
 *         "twoPoints" — 두 점 P, Q로 직선이 정해진다(기울기는 두 점에서 계산).
 * - p, q: 점(q는 twoPoints에서만). 기본 [3, 4], [1, 0]
 * - a: 기울기(pointSlope). 기본 2.  aRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5]
 * - stepX: 한 걸음에 움직이는 x의 크기(점의 x좌표도 이 배수에 붙는다). 기본 1
 * - snapY: 점의 y좌표가 붙는 간격. 기본 1
 * - showEquation: "arrived"(기본, y축에 닿으면 식이 나타남) | "always" | "never"
 * - probe: true면 식이 나온 뒤 x를 골라 y를 읽는 슬라이더가 생긴다(예측). 기본 false
 * - probeX: 처음 읽을 x. 기본은 보이는 범위의 가운데.  probeRange: [최소, 최대]. 기본은 보이는 x 범위
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - aspect: 주면 높이 = 폭 × aspect(x, y의 눈금 크기가 달라도 되는 실생활 그래프)
 * - names: { x, y } 축 이름. 기본 x, y
 * - lock: true | ["p", "q", "a"]
 *
 * onState: { mode, p, q: Vec2|null, slope: number|null, b: number|null, steps, arrived, probeX: number|null, probeY: number|null }
 */
type Params = {
  mode?: "pointSlope" | "twoPoints";
  p?: Vec2;
  q?: Vec2;
  a?: number;
  aRange?: [number, number, number];
  stepX?: number;
  snapY?: number;
  showEquation?: "arrived" | "always" | "never";
  probe?: boolean;
  probeX?: number;
  probeRange?: [number, number];
  view?: [number, number, number, number];
  aspect?: number;
  names?: { x?: string; y?: string };
  lock?: boolean | string[];
};

export interface LineEquationWalkerState {
  mode: "pointSlope" | "twoPoints";
  p: Vec2;
  q: Vec2 | null;
  slope: number | null;
  b: number | null;
  steps: number;
  arrived: boolean;
  probeX: number | null;
  probeY: number | null;
}

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);
const signedFrac = (v: number) => (v > 0 ? "+" : "") + fmtFrac(v);

export default function LineEquationWalker({ params, onState }: WidgetProps<Params, LineEquationWalkerState>) {
  const pr = withDefaults(params, {
    mode: "pointSlope" as string,
    p: [3, 4] as number[],
    q: [1, 0] as number[],
    a: 2,
    aRange: [-3, 3, 0.5] as number[],
    stepX: 1,
    snapY: 1,
    showEquation: "arrived" as string,
    probe: false,
    probeX: undefined as number | undefined,
    probeRange: undefined as number[] | undefined,
    view: [-6, 6, -6, 6] as number[],
    aspect: undefined as number | undefined,
    names: {} as { x?: string; y?: string },
    lock: false as boolean | string[],
  });
  const mode = pr.mode === "twoPoints" ? "twoPoints" : "pointSlope";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const aR: [number, number, number] = pr.aRange.length === 3 && pr.aRange[1] > pr.aRange[0] && pr.aRange[2] > 0 ? [pr.aRange[0], pr.aRange[1], pr.aRange[2]] : [-3, 3, 0.5];
  const stepX = pr.stepX > 0 ? pr.stepX : 1;
  const snapY = pr.snapY > 0 ? pr.snapY : 1;
  const lk = (k: string) => isLocked(pr.lock, k);
  const snapPt = (v: Vec2): Vec2 => [clamp(roundTo(v[0], stepX), roundTo(xMin, stepX), roundTo(xMax, stepX)), clamp(roundTo(v[1], snapY), yMin, yMax)];

  const [P, setP] = useState<Vec2>(() => snapPt(vec(pr.p, [3, 4])));
  const [Q, setQ] = useState<Vec2>(() => snapPt(vec(pr.q, [1, 0])));
  const [a, setA] = useState(() => clamp(roundTo(pr.a, aR[2], aR[0]), aR[0], aR[1]));
  const [steps, setSteps] = useState(0);
  const prOk = Array.isArray(pr.probeRange) && pr.probeRange.length === 2 && pr.probeRange[1] > pr.probeRange[0];
  const prLo = roundTo(prOk ? (pr.probeRange as number[])[0] : xMin, stepX);
  const prHi = roundTo(prOk ? (pr.probeRange as number[])[1] : xMax, stepX);
  const [probeX, setProbeX] = useState(() => clamp(roundTo(pr.probeX ?? (Math.max(xMin, 0) + xMax) / 2, stepX), prLo, prHi));

  const twoOk = mode === "twoPoints" && Q[0] !== P[0];
  const slope = mode === "pointSlope" ? a : twoOk ? cleanFloat((Q[1] - P[1]) / (Q[0] - P[0])) : null;
  const b = slope == null ? null : cleanFloat(P[1] - slope * P[0]);
  const total = Math.round(Math.abs(P[0]) / stepX);
  const n = clamp(steps, 0, total);
  const arrived = slope != null && n === total;
  const dir = P[0] > 0 ? -1 : 1;
  const at = (i: number): Vec2 => [cleanFloat(P[0] + dir * i * stepX), cleanFloat(P[1] + dir * i * stepX * (slope ?? 0))];
  const here = at(n);
  const rise = slope == null ? 0 : cleanFloat(dir * stepX * slope);

  const eqMode = pr.showEquation === "always" || pr.showEquation === "never" ? pr.showEquation : "arrived";
  const eqShown = slope != null && b != null && (eqMode === "always" || (eqMode === "arrived" && arrived));
  const probeOn = pr.probe && eqShown;
  const probeY = probeOn && slope != null && b != null ? cleanFloat(slope * probeX + b) : null;

  useReportState(onState, { mode, p: P, q: mode === "twoPoints" ? Q : null, slope, b, steps: n, arrived, probeX: probeOn ? probeX : null, probeY });

  const moveP = (v: Vec2) => {
    const s = snapPt(v);
    if (mode === "twoPoints" && s[0] === Q[0]) return;
    setP(s);
    setSteps(0);
  };
  const moveQ = (v: Vec2) => {
    const s = snapPt(v);
    if (s[0] === P[0]) return;
    setQ(s);
    setSteps(0);
  };
  const xName = pr.names.x || "x";
  const yName = pr.names.y || "y";
  const inView = (pt: Vec2) => pt[0] >= xMin && pt[0] <= xMax && pt[1] >= yMin && pt[1] <= yMax;

  return (
    <WidgetFrame
      hint="걸음 수를 늘려 점 P에서 y축까지 걸어가 보세요"
      readout={
        <>
          <Readout label="기울기" tone="function">
            {slope == null ? "정할 수 없어요" : mode === "twoPoints" ? <Tex>{`\\frac{${texNum(cleanFloat(Q[1] - P[1]))}}{${texNum(cleanFloat(Q[0] - P[0]))}} = ${texFrac(slope)}`}</Tex> : <Tex>{texFrac(slope)}</Tex>}
          </Readout>
          {slope != null && (
            <Readout label={n === 0 ? "출발(점 P)" : arrived ? "y축에 도착" : `${n}걸음 뒤`} tone="gold">
              <Tex>{`(${texFrac(here[0])},\\ ${texFrac(here[1])})`}</Tex>
            </Readout>
          )}
          {eqShown && b != null && slope != null && (
            <>
              <Readout label="y절편" tone="good">
                <Tex>{texFrac(b)}</Tex>
              </Readout>
              <Readout tone="function" emphasis>
                <Tex>{texLinear(slope, b, { frac: true })}</Tex>
              </Readout>
            </>
          )}
          {probeOn && probeY != null && (
            <Readout label={`${xName} = ${fmtFrac(probeX)}일 때 ${yName}`} tone="brand" emphasis>
              {fmtFrac(probeY)}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {total > 0 && slope != null && <Stepper label="y축 쪽으로 걸음 수" value={n} onChange={setSteps} min={0} max={total} tone="gold" />}
          {mode === "pointSlope" && !lk("a") && (
            <Slider
              label="기울기"
              value={a}
              onChange={(v) => {
                setA(v);
                setSteps(0);
              }}
              min={aR[0]}
              max={aR[1]}
              step={aR[2]}
              format={(v) => fmtFrac(v)}
              tone="function"
            />
          )}
          {probeOn && <Slider label={`${xName}의 값`} value={probeX} onChange={setProbeX} min={prLo} max={prHi} step={stepX} tone="brand" />}
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={pr.aspect}
        grid
        axes={{ xLabel: xName, yLabel: yName }}
        label="좌표평면 위의 직선과 y축까지 가는 계단"
      >
        {slope != null && <Line from={P} to={[P[0] + 1, P[1] + slope]} tone="function" weight={2.5} />}
        {slope != null &&
          Array.from({ length: n }, (_, i) => {
            const from = at(i);
            const to = at(i + 1);
            const corner: Vec2 = [to[0], from[1]];
            return (
              <g key={i}>
                <Segment from={from} to={corner} tone="gold" weight={2} dashed />
                <Segment from={corner} to={to} tone="geometry" weight={2.5} />
                {rise !== 0 && inView(to) && (
                  <Label x={to[0]} y={(from[1] + to[1]) / 2} place={dir < 0 ? "w" : "e"} gap={6} tone="geometry" size={12} weight="bold">
                    {signedFrac(rise)}
                  </Label>
                )}
              </g>
            );
          })}
        {probeOn && probeY != null && probeY >= yMin && probeY <= yMax && (
          <>
            <Segment from={[probeX, 0]} to={[probeX, probeY]} tone="brand" weight={1.5} dashed />
            <Segment from={[0, probeY]} to={[probeX, probeY]} tone="brand" weight={1.5} dashed />
            <Point x={probeX} y={probeY} tone="brand" radius={5} />
          </>
        )}
        {arrived && b != null && b >= yMin && b <= yMax && total > 0 && (
          <Label x={0} y={b} place={dir < 0 ? "nw" : "ne"} gap={10} tone="good" size={13} weight="bold">
            {`(0, ${fmtFrac(b)})`}
          </Label>
        )}
        {slope != null && n > 0 && inView(here) && <Point x={here[0]} y={here[1]} tone={arrived ? "good" : "gold"} radius={6} />}
        {mode === "twoPoints" &&
          (lk("q") ? (
            <Point x={Q[0]} y={Q[1]} tone="brand" radius={6} />
          ) : (
            <DragPoint x={Q[0]} y={Q[1]} label="점 Q" tone="brand" snap={snapPt} keyStep={Math.min(stepX, snapY)} bubble={(v) => `Q(${fmtFrac(v[0])}, ${fmtFrac(v[1])})`} onChange={moveQ} />
          ))}
        {lk("p") ? (
          <Point x={P[0]} y={P[1]} tone="function" radius={6} />
        ) : (
          <DragPoint x={P[0]} y={P[1]} label="점 P" tone="function" snap={snapPt} keyStep={Math.min(stepX, snapY)} bubble={(v) => `P(${fmtFrac(v[0])}, ${fmtFrac(v[1])})`} onChange={moveP} />
        )}
        <Label x={P[0]} y={P[1]} place={(slope ?? 0) >= 0 ? "se" : "ne"} gap={12} tone="function" size={13} weight="bold">
          {`P(${fmtFrac(P[0])}, ${fmtFrac(P[1])})`}
        </Label>
        {mode === "twoPoints" && (
          <Label x={Q[0]} y={Q[1]} place={(slope ?? 0) >= 0 ? "se" : "ne"} gap={12} tone="brand" size={13} weight="bold">
            {`Q(${fmtFrac(Q[0])}, ${fmtFrac(Q[1])})`}
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}
