"use client";
/**
 * 제한된 범위에서의 최대·최소(고1): 포물선 y = a(x − p)² + q는 그대로 두고 x의 범위 s ≤ x ≤ t의 양 끝을 끌면
 * 그래프에서 범위 안의 부분만 진하게 남는다. 꼭짓점이 범위 안에 있을 때와 밖에 있을 때 최댓값·최솟값이
 * 어디서 생기는지(꼭짓점 또는 양 끝) 알아챈다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Point,
  Readout,
  Rect,
  Segment,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onHorizontal,
  roundTo,
  texFrac,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "범위를 끌어 최대·최소 찾기",
  description: "x의 범위의 양 끝을 끌며 이차함수의 최댓값과 최솟값이 꼭짓점과 양 끝 중 어디에서 생기는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, p, q: 포물선 y = a(x − p)² + q (고정). 기본 1, 1, −2
 * - s, t: 처음 범위 s ≤ x ≤ t. 기본 −1, 2
 * - bounds: 범위의 끝이 움직일 수 있는 [최소, 최대]. 기본: 화면의 x 범위 안쪽
 * - step: 끝점이 맞춰지는 간격. 기본 1
 * - lock: true | ["s", "t"]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-4, 6, -4, 8]
 * - aspect: 주면 눈금을 달리해 높이 = 폭 × aspect (y가 클 때)
 * - general: 식을 y = ax² + bx + c 꼴로도 보인다. 기본 false
 *
 * onState: { s, t, max, min, maxAt, minAt, vertexIn }  (maxAt·minAt: 그 값을 갖는 x. 양 끝에서 같으면 왼쪽 끝)
 */
type Params = {
  a?: number;
  p?: number;
  q?: number;
  s?: number;
  t?: number;
  bounds?: [number, number];
  step?: number;
  lock?: boolean | string[];
  view?: [number, number, number, number];
  aspect?: number;
  general?: boolean;
};

export interface RangeMaxMinState {
  s: number;
  t: number;
  max: number;
  min: number;
  maxAt: number;
  minAt: number;
  vertexIn: boolean;
}

export default function RangeMaxMin({ params, onState }: WidgetProps<Params, RangeMaxMinState>) {
  const P = withDefaults(params, {
    a: 1,
    p: 1,
    q: -2,
    s: -1,
    t: 2,
    bounds: undefined as number[] | undefined,
    step: 1,
    lock: false as boolean | string[],
    view: [-4, 6, -4, 8] as number[],
    aspect: undefined as number | undefined,
    general: false,
  });
  const a = P.a === 0 ? 1 : P.a;
  const [xMin, xMax, yMin, yMax] = P.view.length === 4 && P.view[1] > P.view[0] && P.view[3] > P.view[2] ? P.view : [-4, 6, -4, 8];
  const step = P.step > 0 ? P.step : 1;
  const lo = Array.isArray(P.bounds) && P.bounds.length === 2 ? P.bounds[0] : Math.ceil(xMin + 0.5);
  const hi = Array.isArray(P.bounds) && P.bounds.length === 2 ? P.bounds[1] : Math.floor(xMax - 0.5);
  const fit = (v: number) => cleanFloat(clamp(roundTo(v, step, lo), lo, hi));
  const [s, setS] = useState(() => fit(Math.min(P.s, P.t - step)));
  const [t, setT] = useState(() => Math.max(fit(P.t), cleanFloat(fit(Math.min(P.s, P.t - step)) + step)));
  const lk = (k: string) => isLocked(P.lock, k);

  const f = (x: number) => cleanFloat(a * (x - P.p) * (x - P.p) + P.q);
  const vertexIn = P.p >= s && P.p <= t;
  // 후보: 양 끝과 (범위 안에 있으면) 꼭짓점
  const cand = [s, t, ...(vertexIn ? [P.p] : [])];
  let maxAt = s;
  let minAt = s;
  for (const x of cand) {
    if (f(x) > f(maxAt)) maxAt = x;
    if (f(x) < f(minAt)) minAt = x;
  }
  const max = f(maxAt);
  const min = f(minAt);
  useReportState(onState, { s, t, max, min, maxAt, minAt, vertexIn });

  const inner = P.p === 0 ? "x" : `(x ${P.p > 0 ? "-" : "+"} ${texFrac(Math.abs(P.p))})`;
  const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
  const eq = `y = ${coef}${inner}^{2}${P.q === 0 ? "" : ` ${P.q > 0 ? "+" : "-"} ${texFrac(Math.abs(P.q))}`}`;
  const bq = cleanFloat(-2 * a * P.p);
  const cq = cleanFloat(a * P.p * P.p + P.q);
  const term = (k: number, v: string) => (k === 0 ? "" : ` ${k > 0 ? "+" : "-"} ${Math.abs(k) === 1 && v ? "" : texFrac(Math.abs(k))}${v}`);
  const generalEq = `y = ${coef}x^{2}${term(bq, "x")}${term(cq, "")}`;
  const axisY = clamp(0, yMin, yMax);
  const inY = (y: number) => y >= yMin && y <= yMax;
  const where = (x: number) => (x === P.p ? "꼭짓점" : x === s ? "왼쪽 끝" : "오른쪽 끝");

  return (
    <WidgetFrame
      hint="범위의 양 끝을 좌우로 끌어 보세요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{P.general ? generalEq : eq}</Tex>
          </Readout>
          <Readout label="범위">
            <Tex>{`${texFrac(s)} \\le x \\le ${texFrac(t)}`}</Tex>
          </Readout>
          <Readout label="최댓값" tone="bad" emphasis>
            {fmtFrac(max)} <span className="text-xs font-normal">({where(maxAt)}, x = {fmtFrac(maxAt)})</span>
          </Readout>
          <Readout label="최솟값" tone="brand" emphasis>
            {fmtFrac(min)} <span className="text-xs font-normal">({where(minAt)}, x = {fmtFrac(minAt)})</span>
          </Readout>
          <Readout tone={vertexIn ? "good" : "soft"}>{vertexIn ? "꼭짓점이 범위 안에 있어요" : "꼭짓점이 범위 밖에 있어요"}</Readout>
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={P.aspect}
        maxHeight={440}
        grid
        axes
        label={`포물선과 범위 ${s} 이상 ${t} 이하. 최댓값 ${max}, 최솟값 ${min}`}
      >
        <Rect x={s} y={yMin} width={t - s} height={yMax - yMin} fillTone="function" fillOpacity={0.08} weight={0} />
        <FunctionPlot f={f} tone="faint" weight={1.5} dashed />
        <FunctionPlot f={f} domain={[s, t]} weight={3.5} />
        {[s, t].map((x) => (inY(f(x)) ? <Segment key={x} from={[x, axisY]} to={[x, f(x)]} tone="function" weight={1.25} dashed opacity={0.7} /> : null))}
        {inY(f(s)) && <Point x={s} y={f(s)} tone="function" radius={4.5} />}
        {inY(f(t)) && <Point x={t} y={f(t)} tone="function" radius={4.5} />}
        {inY(max) && <Point x={maxAt} y={max} tone="bad" radius={7} />}
        {inY(min) && <Point x={minAt} y={min} tone="brand" radius={7} />}
        <DragPoint
          x={s}
          y={axisY}
          label="범위의 왼쪽 끝"
          tone="function"
          disabled={lk("s")}
          snap={[step, 0]}
          keyStep={step}
          constrain={onHorizontal(axisY, lo, cleanFloat(t - step))}
          aria={{ now: s, min: lo, max: cleanFloat(t - step) }}
          valueText={([x]) => `x는 ${fmtFrac(x)} 이상`}
          onChange={([x]) => setS(Math.min(fit(x), cleanFloat(t - step)))}
        />
        <DragPoint
          x={t}
          y={axisY}
          label="범위의 오른쪽 끝"
          tone="function"
          disabled={lk("t")}
          snap={[step, 0]}
          keyStep={step}
          constrain={onHorizontal(axisY, cleanFloat(s + step), hi)}
          aria={{ now: t, min: cleanFloat(s + step), max: hi }}
          valueText={([x]) => `x는 ${fmtFrac(x)} 이하`}
          onChange={([x]) => setT(Math.max(fit(x), cleanFloat(s + step)))}
        />
      </Stage>
    </WidgetFrame>
  );
}
