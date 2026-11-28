"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "일반형 포물선 읽기",
  description: "y = ax² + bx + c의 a, b, c를 바꾸며 꼭짓점과 축, y축과 만나는 점이 어떻게 움직이는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, b, c: 처음 값. 기본 1, −2, −1 (a = 0이면 1)
 * - aRange: [최소, 최대, 간격]. 기본 [-2, 2, 0.5] (슬라이더는 0을 건너뛴다). bRange 기본 [-6, 6, 1], cRange 기본 [-5, 5, 1]
 * - lock: true | ["a", "b", "c"]
 * - pair: y축과 만나는 점 (0, c)와 높이가 같은 짝점 (−b/a, c), 그 가운데를 지나는 축을 보인다. 기본 true
 * - vertex: 꼭짓점을 보인다. 기본 true
 * - vertexForm: y = a(x − p)² + q 꼴의 식을 보인다. 기본 true
 * - signs: a·b·c의 부호와 축의 위치를 값 표시줄에 보인다. 기본 false
 * - showEquation: 일반형 식을 보인다. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 *
 * onState: { a, b, c, p, q }  (p, q는 꼭짓점의 좌표)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  aRange?: [number, number, number];
  bRange?: [number, number, number];
  cRange?: [number, number, number];
  lock?: boolean | string[];
  pair?: boolean;
  vertex?: boolean;
  vertexForm?: boolean;
  signs?: boolean;
  showEquation?: boolean;
  view?: [number, number, number, number];
};

export interface ParabolaCoeffReaderState {
  a: number;
  b: number;
  c: number;
  p: number;
  q: number;
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

const sign = (v: number) => (v > 0 ? "> 0" : v < 0 ? "< 0" : "= 0");

export default function ParabolaCoeffReader({ params, onState }: WidgetProps<Params, ParabolaCoeffReaderState>) {
  const r = withDefaults(params, {
    a: 1,
    b: -2,
    c: -1,
    aRange: [-2, 2, 0.5] as number[],
    bRange: [-6, 6, 1] as number[],
    cRange: [-5, 5, 1] as number[],
    lock: false as boolean | string[],
    pair: true,
    vertex: true,
    vertexForm: true,
    signs: false,
    showEquation: true,
    view: [-6, 6, -6, 6] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-6, 6, -6, 6];
  const aR = range3(r.aRange, [-2, 2, 0.5]);
  const bR = range3(r.bRange, [-6, 6, 1]);
  const cR = range3(r.cRange, [-5, 5, 1]);
  const q3 = (v: number, rg: [number, number, number]) => clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]);
  const lk = (k: string) => isLocked(r.lock, k);

  const [a, setA] = useState(() => {
    const v = q3(r.a, aR);
    return v === 0 ? 1 : v;
  });
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [b, setB] = useState(() => q3(r.b, bR));
  const [c, setC] = useState(() => q3(r.c, cR));
  const [showPair, setShowPair] = useState(r.pair);

  const f = (x: number) => a * x * x + b * x + c;
  const p = cleanFloat(-b / (2 * a));
  const q = cleanFloat(c - (b * b) / (4 * a));
  const partner = cleanFloat(-b / a);
  useReportState(onState, { a, b, c, p, q });

  const eq = `y = ${texPoly([c, b, a], { frac: true })}`;
  const inner = p === 0 ? "x" : `\\left(x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))}\\right)`;
  const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
  const vEq = `y = ${coef}${inner}^{2}${q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`}`;
  const axisSide = p < 0 ? "y축의 왼쪽" : p > 0 ? "y축의 오른쪽" : "y축";
  const inX = (x: number) => x >= xMin && x <= xMax;
  const inY = (y: number) => y >= yMin && y <= yMax;

  return (
    <WidgetFrame
      hint="a, b, c를 바꿔 보세요"
      readout={
        <>
          {r.showEquation && (
            <Readout tone="function">
              <Tex>{eq}</Tex>
            </Readout>
          )}
          {r.vertexForm && (
            <Readout tone="function" label="고치면">
              <Tex>{vEq}</Tex>
            </Readout>
          )}
          {r.vertex && (
            <Readout label="꼭짓점">
              <Tex>{`\\left(${texFrac(p)}, ${texFrac(q)}\\right)`}</Tex>
            </Readout>
          )}
          {showPair && (
            <>
              <Readout label="y축과 만나는 점" tone="function">
                <Tex>{`(0, ${texFrac(c)})`}</Tex>
              </Readout>
              {partner !== 0 && (
                <Readout label="높이가 같은 짝점" tone="gold">
                  <Tex>{`\\left(${texFrac(partner)}, ${texFrac(c)}\\right)`}</Tex>
                </Readout>
              )}
              <Readout label="축">
                <Tex>{`x = ${texFrac(p)}`}</Tex>
              </Readout>
            </>
          )}
          {r.signs && (
            <>
              <Readout label="부호">
                <Tex>{`a ${sign(a)},\\ b ${sign(b)},\\ c ${sign(c)}`}</Tex>
              </Readout>
              <Readout label="축의 위치">{axisSide}</Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!lk("a") && (
            <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setANonZero} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {!lk("b") && <Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          {!lk("c") && <Slider label={<Tex>c</Tex>} ariaLabel="c" value={c} onChange={setC} min={cR[0]} max={cR[1]} step={cR[2]} format={(v) => fmtFrac(v)} tone="function" />}
          <Toggle label="y축과 만나는 점과 짝점 보기" checked={showPair} onChange={setShowPair} tone="gold" />
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 포물선 ${eq}`}>
        {(showPair || r.vertex) && <ParabolaAxisLine x={p} />}
        <FunctionPlot f={f} />
        {showPair && inY(c) && (
          <>
            {partner !== 0 && <PairGuide x0={0} x1={clamp(partner, xMin, xMax)} y={c} />}
            {partner !== 0 && inX(partner) && <Point x={partner} y={c} tone="gold" radius={6} hollow />}
            {partner !== 0 && inX(p) && <Point x={p} y={c} tone="gold" radius={3} />}
            <Point x={0} y={c} tone="function" radius={5.5} />
          </>
        )}
        {r.vertex && inX(p) && inY(q) && <Point x={p} y={q} tone="ink" radius={5} />}
      </Stage>
    </WidgetFrame>
  );
}
/** 축(세로 점선). x축 아래 눈금 숫자 자리는 비워 숫자를 가리지 않는다. */
function ParabolaAxisLine({ x }: { x: number }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax) return null;
  const gap = 22 / s.unitY;
  const parts: [number, number][] = s.yMin < 0 && s.yMax > 0 ? [[s.yMin, -gap], [0, s.yMax]] : [[s.yMin, s.yMax]];
  return (
    <>
      {parts.map(([y0, y1]) => (y1 > y0 ? <Segment key={y0} from={[x, y0]} to={[x, y1]} tone="function" weight={1.25} dashed opacity={0.6} /> : null))}
    </>
  );
}

/** 높이가 같은 두 점을 잇는 금색 점선. y축 왼쪽의 눈금 숫자 자리는 비운다. */
function PairGuide({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const s = useStage();
  const gap = 28 / s.unitX;
  const lo = Math.min(x0, x1);
  const hi = Math.max(x0, x1);
  const parts: [number, number][] = lo < 0 ? [[lo, Math.min(hi, -gap)], [Math.max(lo, 0), hi]] : [[lo, hi]];
  return <>{parts.map(([a, b]) => (b > a ? <Segment key={a} from={[a, y]} to={[b, y]} tone="gold" weight={1.75} dashed /> : null))}</>;
}
