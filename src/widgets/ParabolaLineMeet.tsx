"use client";
/**
 * 포물선과 직선의 위치 관계(고1): 포물선 y = ax² + bx + c는 그대로 두고 직선 y = mx + n을 위아래로 끌면
 * 만나는 점이 2개 → 1개(접한다) → 0개로 바뀐다. 두 식을 연립한 이차방정식의 판별식 D의 부호가 그 개수를 정한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onVertical,
  roundTo,
  texLinear,
  texPoly,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포물선과 직선이 만나는 점",
  description: "직선을 위아래로 끌며 포물선과 만나는 점의 개수가 판별식의 부호에 따라 바뀌는 것을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, b, c: 포물선 y = ax² + bx + c (고정). 기본 1, 0, 0
 * - m, n: 직선 y = mx + n의 처음 값. 기본 2, 3
 * - mRange, nRange: [최소, 최대, 간격]. 기본 [-4, 4, 1], [-6, 6, 1]
 * - lock: true | ["m", "n"]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 5, -4, 10]
 *
 * onState: { m, n, D, count, xs }  (D: ax² + (b − m)x + (c − n) = 0의 판별식, xs: 만나는 점의 x좌표)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  m?: number;
  n?: number;
  mRange?: [number, number, number];
  nRange?: [number, number, number];
  lock?: boolean | string[];
  view?: [number, number, number, number];
};

export interface ParabolaLineMeetState {
  m: number;
  n: number;
  D: number;
  count: number;
  xs: number[];
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  v.length === 3 && v.every((x) => typeof x === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

export default function ParabolaLineMeet({ params, onState }: WidgetProps<Params, ParabolaLineMeetState>) {
  const P = withDefaults(params, {
    a: 1,
    b: 0,
    c: 0,
    m: 2,
    n: 3,
    mRange: [-4, 4, 1] as number[],
    nRange: [-6, 6, 1] as number[],
    lock: false as boolean | string[],
    view: [-5, 5, -4, 10] as number[],
  });
  const a = P.a === 0 ? 1 : P.a;
  const [xMin, xMax, yMin, yMax] = P.view.length === 4 && P.view[1] > P.view[0] && P.view[3] > P.view[2] ? P.view : [-5, 5, -4, 10];
  const mR = range3(P.mRange, [-4, 4, 1]);
  const nR = range3(P.nRange, [-6, 6, 1]);
  const fit = (v: number, r: [number, number, number]) => clamp(roundTo(v, r[2], r[0]), r[0], r[1]);
  const [m, setM] = useState(() => fit(P.m, mR));
  const [n, setN] = useState(() => fit(P.n, nR));
  const lk = (k: string) => isLocked(P.lock, k);

  // ax² + (b − m)x + (c − n) = 0
  const B = cleanFloat(P.b - m);
  const C = cleanFloat(P.c - n);
  const D = cleanFloat(B * B - 4 * a * C);
  const count = D > 0 ? 2 : D === 0 ? 1 : 0;
  const xs = D < 0 ? [] : D === 0 ? [cleanFloat(-B / (2 * a))] : [(-B - Math.sqrt(D)) / (2 * a), (-B + Math.sqrt(D)) / (2 * a)].map(cleanFloat).sort((u, v) => u - v);
  useReportState(onState, { m, n, D, count, xs });

  const f = (x: number) => a * x * x + P.b * x + P.c;
  const g = (x: number) => m * x + n;
  const tone = count === 2 ? "good" : count === 1 ? "gold" : "bad";
  const meetText = count === 2 ? "서로 다른 두 점에서 만나요" : count === 1 ? "한 점에서 만나요 (접해요)" : "만나지 않아요";
  const handleY = clamp(n, yMin, yMax);

  return (
    <WidgetFrame
      hint={lk("n") ? "기울기를 바꿔 보세요" : "직선 위의 점을 위아래로 끌어 보세요"}
      readout={
        <>
          <Readout label="포물선" tone="function">
            <Tex>{`y = ${texPoly([P.c, P.b, a], { frac: true })}`}</Tex>
          </Readout>
          <Readout label="직선" tone="gold">
            <Tex>{texLinear(m, n, { frac: true })}</Tex>
          </Readout>
          <Readout label="두 식을 연립하면">
            <Tex>{`${texPoly([C, B, a], { frac: true })} = 0`}</Tex>
          </Readout>
          <Readout label="판별식" tone={tone} emphasis>
            <Tex>{`D = ${fmtFrac(D).replace("−", "-")}`}</Tex>
          </Readout>
          <Readout tone={tone}>{meetText}</Readout>
        </>
      }
      controls={
        <>
          {!lk("m") && <Slider label="직선의 기울기" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          {!lk("n") && <Slider label="직선의 y절편" value={n} onChange={setN} min={nR[0]} max={nR[1]} step={nR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`포물선과 직선. ${meetText}`}>
        <FunctionPlot f={f} />
        <FunctionPlot f={g} tone="gold" weight={2.25} />
        {xs.map((x) => (x >= xMin && x <= xMax && g(x) >= yMin && g(x) <= yMax ? <Point key={x} x={x} y={g(x)} tone={tone} radius={6} /> : null))}
        {!lk("n") && (
          <DragPoint
            x={0}
            y={handleY}
            label="직선이 y축과 만나는 점"
            tone="gold"
            snap={[0, nR[2]]}
            constrain={onVertical(0, nR[0], nR[1])}
            keyStep={nR[2]}
            aria={{ now: n, min: nR[0], max: nR[1] }}
            valueText={([, y]) => `y절편 ${fmtFrac(y)}`}
            onChange={([, y]) => setN(fit(y, nR))}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}
