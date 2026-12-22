"use client";
/**
 * 정적분(고2 미적분Ⅰ). 그림 비유: "잘게 자른 막대로 넓이 재기".
 * - 곡선 y = f(x)(파랑)와 x축 사이, x = a에서 x = b까지의 넓이를 칠한다. x축 위는 파랑, 아래는 빨강(음수로 센다).
 * - 주황 막대 n개(왼쪽 끝·오른쪽 끝·가운데 높이)의 넓이 합을 보여 준다. n을 늘리면 막대 합이 칠한 넓이에 다가간다.
 * - accumulate 모드: 오른쪽 끝 x를 밀면 넓이 S(x)가 쌓인다. 아래 무대에 S(x)의 그래프(보라)와 그 점의 접선(주황)을 그린다.
 *   x를 조금 밀 때 새로 붙는 얇은 조각의 넓이 ≈ f(x) × 폭이라, S의 기울기가 곧 f(x)다(S는 f의 부정적분).
 * - 끝점 a, b는 x축 위 점을 끌거나 화살표 키로 옮긴다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FillBetween,
  FunctionPlot,
  Point,
  Readout,
  Rect,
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
  fmtNum,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  withDefaults,
  josa,
} from "@/widgets/kit";
import { isPoly, pAbsIntegral, pEval, pInt, pIntegral, type Poly } from "./H2IntegralPoly";

export const meta: WidgetMeta = {
  title: "잘게 자른 막대로 넓이 재기",
  description: "곡선 아래 넓이를 막대로 어림하고, 끝점을 밀어 넓이가 쌓이는 빠르기가 곧 f(x)라는 것을 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - f: 오름차순 계수. 기본 [0, 0, 1] (= x²)
 * - a, b: 구간 양 끝. 기본 0, 3 / ends: [min, max, step] 끝점이 움직이는 범위. 기본 [view의 xMin, xMax, 0.5]
 * - lock: true | ["a", "b", "n", "rule"]
 * - n: 처음 막대 수(0이면 막대 없음). 기본 4 / nMax: 기본 60
 * - rule: "left" | "right" | "mid". 기본 "right"
 * - strips: 막대 보이기. 기본 true
 * - exact: 칠한 넓이와 정적분 값 보이기. 기본 true / integral: 값 표시줄에 ∫ 기호를 쓴다. 기본 true(false면 '칠한 넓이' 수만)
 * - strips가 false이고 n이 0이면 막대 조작(막대 수·높이 재는 곳·막대 보기)을 아예 숨긴다
 * - formula: F(b) − F(a) 계산 보이기. 기본 false
 * - mode: "area" | "accumulate". 기본 "area"
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-0.5, 3.5, -1, 10]
 * - sView: [yMin, yMax] accumulate 모드의 아래 무대. 기본 view의 y 범위
 *
 * onState: { a, b, n, rule, approx, exact }  exact = ∫_a^b f(x)dx (부호 있는 넓이), approx = 막대 넓이의 합
 */
type Params = {
  f?: number[];
  a?: number;
  b?: number;
  ends?: number[];
  lock?: boolean | string[];
  n?: number;
  nMax?: number;
  rule?: string;
  strips?: boolean;
  exact?: boolean;
  integral?: boolean;
  formula?: boolean;
  mode?: string;
  view?: number[];
  sView?: number[];
};

type Rule = "left" | "right" | "mid";

export interface H2IntegralStripAreaState {
  a: number;
  b: number;
  n: number;
  rule: Rule;
  approx: number;
  exact: number;
}

const RULES: { value: Rule; label: string }[] = [
  { value: "left", label: "왼쪽 끝 높이" },
  { value: "right", label: "오른쪽 끝 높이" },
  { value: "mid", label: "가운데 높이" },
];

export default function H2IntegralStripArea({ params, onState }: WidgetProps<Params, H2IntegralStripAreaState>) {
  const r = withDefaults(params, {
    f: [0, 0, 1] as number[],
    a: 0,
    b: 3,
    ends: undefined as number[] | undefined,
    lock: false as boolean | string[],
    n: 4,
    nMax: 60,
    rule: "right",
    strips: true,
    exact: true,
    integral: true,
    formula: false,
    mode: "area",
    view: [-0.5, 3.5, -1, 10] as number[],
    sView: undefined as number[] | undefined,
  });
  const f: Poly = isPoly(r.f) ? r.f : [0, 0, 1];
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-0.5, 3.5, -1, 10];
  const [sMin, sMax] = Array.isArray(r.sView) && r.sView.length === 2 && r.sView[1] > r.sView[0] ? r.sView : [yMin, yMax];
  const ends: [number, number, number] =
    Array.isArray(r.ends) && r.ends.length === 3 && r.ends[1] > r.ends[0] && r.ends[2] > 0 ? (r.ends as [number, number, number]) : [Math.ceil(xMin * 2) / 2, Math.floor(xMax * 2) / 2, 0.5];
  const qe = (v: number) => cleanFloat(clamp(roundTo(v, ends[2], ends[0]), ends[0], ends[1]));
  const lk = (key: string) => isLocked(r.lock, key);
  const acc = r.mode === "accumulate";
  const noStrips = r.strips === false && Math.round(r.n) === 0;

  const [a, setA] = useState(() => (lk("a") ? r.a : qe(r.a)));
  const [b, setB] = useState(() => (lk("b") ? r.b : qe(r.b)));
  const nMax = Math.max(1, Math.round(r.nMax));
  const [n, setN] = useState(() => clamp(Math.round(r.n), 0, nMax));
  const [rule, setRule] = useState<Rule>(() => (["left", "right", "mid"].includes(r.rule) ? (r.rule as Rule) : "right"));
  const [showStrips, setShowStrips] = useState(r.strips);

  const fx = (x: number) => pEval(f, x);
  const F = pInt(f);
  const exact = pIntegral(f, a, b);
  const w = n > 0 ? (b - a) / n : 0;
  const bars = Array.from({ length: n }, (_, i) => {
    const x0 = a + i * w;
    const xs = rule === "left" ? x0 : rule === "right" ? x0 + w : x0 + w / 2;
    return { x0, h: fx(xs) };
  });
  const approx = cleanFloat(bars.reduce((s, q) => s + q.h * w, 0));
  useReportState(onState, { a, b, n, rule, approx, exact });

  const fTex = texPoly(f, { frac: true });
  const FTex = texPoly(F, { frac: true });
  const Fa = cleanFloat(pEval(F, a));
  const Fb = cleanFloat(pEval(F, b));
  const fb = cleanFloat(fx(b));
  const slice = (xMax - xMin) / 40;
  // 오른쪽 끝을 아주 조금(dh) 밀 때 늘어난 넓이 ÷ dh: S 그래프의 기울기를 실제로 잰 값
  const dh = 0.001;
  const growth = (pEval(F, b + dh) - pEval(F, b)) / dh;
  // 구간 안에 x축 아래 부분이 있는가: |f|의 적분과 f의 적분이 다르면 음수 부분이 있다
  const hasNeg = pAbsIntegral(f, Math.min(a, b), Math.max(a, b)) - pIntegral(f, Math.min(a, b), Math.max(a, b)) > 1e-9;

  const hint = acc
    ? "x축 위의 오른쪽 끝 점을 끌어 넓이가 쌓이는 모습을 보세요"
    : noStrips
      ? !lk("b") || !lk("a")
        ? "x축 위의 끝점을 끌어 보세요"
        : "칠한 부분의 넓이를 값 표시줄에서 보세요"
      : !lk("b") || !lk("a")
        ? "x축 위의 끝점을 끌거나 막대 수를 바꿔 보세요"
        : "막대 수를 늘려 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout label="곡선" tone="function">
            <Tex>{`y = ${fTex}`}</Tex>
          </Readout>
          {showStrips && n > 0 && !acc && (
            <Readout label={`막대 ${n}개의 넓이 합`} tone="gold" emphasis>
              {fmtNum(approx, { digits: 4 })}
            </Readout>
          )}
          {r.exact && !acc && (
            <Readout label={hasNeg ? "정적분(빨강은 음수로 셈)" : r.integral ? "칠한 넓이(정적분)" : "칠한 넓이"} tone="function" emphasis>
              {r.integral ? <Tex>{`\\int_{${texFrac(a)}}^{${texFrac(b)}} f(x)\\,dx = ${texFrac(exact)}`}</Tex> : fmtFrac(exact)}
            </Readout>
          )}
          {acc && (
            <>
              <Readout label="쌓인 넓이" tone="algebra" emphasis>
                <Tex>{`S(${texFrac(b)}) = ${texFrac(cleanFloat(Fb - Fa))}`}</Tex>
              </Readout>
              <Readout label="그 자리의 높이" tone="function">
                <Tex>{`f(${texFrac(b)}) = ${texFrac(fb)}`}</Tex>
              </Readout>
              <Readout label="0.001만큼 밀 때 늘어난 넓이 ÷ 0.001" tone="gold">
                {`≈ ${fmtNum(growth, { digits: 3 })}`}
              </Readout>
            </>
          )}
          {r.formula && (
            <Readout label="F(b) − F(a)" tone="algebra">
              <Tex>{`F(x) = ${FTex}:\\ ${texFrac(Fb)} - ${a === 0 && Fa === 0 ? "0" : `(${texFrac(Fa)})`} = ${texFrac(exact)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        !acc && !noStrips && (
          <>
            {!lk("n") && (
              <Slider label="막대 수 n" value={n} onChange={(v) => setN(clamp(Math.round(v), 0, nMax))} min={0} max={nMax} step={1} tone="gold" />
            )}
            {!lk("rule") && <Segmented label="막대 높이를 재는 곳" value={rule} onChange={setRule} options={RULES} tone="gold" />}
            <Toggle label="막대 보기" checked={showStrips} onChange={setShowStrips} tone="gold" />
          </>
        )
      }
    >
      <div className="flex flex-col gap-2">
        <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={acc ? 0.5 : 0.7} grid axes label={`곡선 y = ${josa(fTex, "과/와")} x축 사이, x = ${fmtFrac(a)}부터 ${fmtFrac(b)}까지`}>
          {(r.exact || acc) && (
            <>
              <FillBetween f={(x) => Math.max(fx(x), 0)} from={Math.min(a, b)} to={Math.max(a, b)} tone="function" opacity={0.28} />
              <FillBetween f={(x) => Math.min(fx(x), 0)} from={Math.min(a, b)} to={Math.max(a, b)} tone="bad" opacity={0.28} />
            </>
          )}
          {showStrips && !acc && bars.map((q, i) => <Rect key={i} x={q.x0} y={0} width={w} height={clamp(q.h, yMin, yMax)} tone="gold" fillTone="gold" fillOpacity={0.3} weight={1.25} />)}
          {acc && <Rect x={b} y={0} width={slice} height={clamp(fb, yMin, yMax)} tone="gold" fillTone="gold" fillOpacity={0.7} weight={1} />}
          <Segment from={[a, 0]} to={[a, clamp(fx(a), yMin, yMax)]} tone="soft" dashed weight={1.5} />
          <Segment from={[b, 0]} to={[b, clamp(fx(b), yMin, yMax)]} tone="soft" dashed weight={1.5} />
          <FunctionPlot f={fx} />
          {lk("a") ? <Point x={a} y={0} tone="ink" radius={5} /> : <EndPoint x={a} name="왼쪽 끝 a" onChange={(v) => setA(qe(v))} min={ends[0]} max={ends[1]} step={ends[2]} />}
          {lk("b") && !acc ? (
            <Point x={b} y={0} tone="ink" radius={5} />
          ) : (
            <EndPoint x={b} name={acc ? "오른쪽 끝 x" : "오른쪽 끝 b"} onChange={(v) => setB(qe(v))} min={ends[0]} max={ends[1]} step={ends[2]} />
          )}
        </Stage>
        {acc && (
          <div>
            <p className="mb-1 text-xs text-ink-soft">
              아래: 쌓인 넓이 <span className={tone("algebra").text}>y = S(x)</span>와 그 점의 <span className={tone("gold").text}>접선</span>
            </p>
            <Stage xMin={xMin} xMax={xMax} yMin={sMin} yMax={sMax} aspect={0.5} grid axes label="쌓인 넓이 S(x)의 그래프">
              <FunctionPlot f={(x) => pEval(F, x) - Fa} domain={[a, xMax]} tone="algebra" weight={1.5} opacity={0.3} dashed />
              <FunctionPlot f={(x) => pEval(F, x) - Fa} domain={[a, Math.max(a, b)]} tone="algebra" weight={3} />
              <FunctionPlot f={(x) => Fb - Fa + fb * (x - b)} domain={[b - (xMax - xMin) / 6, b + (xMax - xMin) / 6]} tone="gold" weight={2.5} />
              <Point x={b} y={Fb - Fa} tone="algebra" radius={6} />
            </Stage>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}

/** x축 위를 좌우로만 움직이는 끝점 */
function EndPoint({ x, name, onChange, min, max, step }: { x: number; name: string; onChange: (v: number) => void; min: number; max: number; step: number }) {
  return (
    <DragPoint
      x={x}
      y={0}
      label={name}
      tone="brand"
      snap={(p) => [clamp(roundTo(p[0], step, min), min, max), 0]}
      keyStep={step}
      aria={{ now: x, min, max }}
      valueText={() => `${name} ${fmtFrac(x)}`}
      onChange={([v]) => onChange(v)}
    />
  );
}
