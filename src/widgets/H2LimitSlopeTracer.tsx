"use client";
/**
 * 기울기를 모아 그린 그래프(고2 미적분I, 도함수).
 * 위 그림: y = f(x) 위의 점 P를 옮기면 P에서의 접선(주황)과 그 기울기가 보인다.
 * 아래 그림: P의 x와 접선의 기울기를 한 점 (x, 기울기)로 찍어 모은다. 점들이 그리는 그래프가 도함수 y = f'(x).
 * guess를 켜면 c·xⁿ + d 꼴의 보라 곡선을 맞춰 도함수의 식을 찾는다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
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
  fmtNum,
  onGraph,
  roundTo,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import { pickPlace } from "@/widgets/H2LimitLabelPlace";

/** 이름표 P: 곡선·접선·축 눈금과 겹치지 않고 무대 안에 들어오는 쪽에 둔다 */
function PName({ x, y, f, m }: { x: number; y: number; f: (t: number) => number; m: number }) {
  const s = useStage();
  const got = pickPlace(s, [x, y], "P", { bold: true, candidates: ["nw", "ne", "sw", "se", "n", "s", "w", "e"] }, { curves: [f, (t) => y + m * (t - x)], axes: true });
  return (
    <Label x={x} y={y} place={got?.place ?? "nw"} size={14} weight="bold">
      P
    </Label>
  );
}

export const meta: WidgetMeta = {
  title: "기울기를 모아 그린 그래프",
  description: "곡선 위의 점을 옮기며 접선의 기울기를 아래 그림에 점으로 모으면 도함수의 그래프가 나타나요.",
  strand: "function",
  lab: true,
};

type Preset = {
  f: (x: number) => number;
  d: (x: number) => number;
  tex: string;
  dtex: string;
  top: [number, number, number, number];
  bot: [number, number];
};
const PRESETS: Record<string, Preset> = {
  sq: { f: (x) => x * x, d: (x) => 2 * x, tex: "f(x) = x^2", dtex: "f'(x) = 2x", top: [-3, 3, -1, 9], bot: [-7, 7] },
  cube: { f: (x) => x ** 3, d: (x) => 3 * x * x, tex: "f(x) = x^3", dtex: "f'(x) = 3x^2", top: [-2, 2, -8, 8], bot: [-2, 13] },
  cubic: { f: (x) => x ** 3 - 3 * x, d: (x) => 3 * x * x - 3, tex: "f(x) = x^3 - 3x", dtex: "f'(x) = 3x^2 - 3", top: [-2.5, 2.5, -4, 4], bot: [-4, 14] },
  lin: { f: (x) => 3 * x + 1, d: () => 3, tex: "f(x) = 3x + 1", dtex: "f'(x) = 3", top: [-3, 3, -8, 10], bot: [-2, 5] },
  quad: { f: (x) => x * x - 4 * x + 3, d: (x) => 2 * x - 4, tex: "f(x) = x^2 - 4x + 3", dtex: "f'(x) = 2x - 4", top: [-1, 5, -2, 8], bot: [-7, 7] },
  half: { f: (x) => (x * x) / 2, d: (x) => x, tex: "f(x) = \\frac{1}{2}x^2", dtex: "f'(x) = x", top: [-3, 3, -1, 5], bot: [-4, 4] },
};

/**
 * params
 * - fn: "sq" | "cube" | "cubic" | "lin" | "quad" | "half". 기본 "sq"
 * - x: P의 처음 x. 기본: 왼쪽 끝 근처. step: P가 움직이는 간격(기본 0.25)
 * - reveal: '도함수 그래프 다 보기' 스위치를 둘지. 기본 true
 * - showFormula: 도함수의 식을 스위치로 보여 줄지(reveal과 함께). 기본 true
 * - guess: c·xⁿ + d 보라 곡선 맞추기. 기본 false. c, n, d: 처음 값(기본 1, 1, 0)
 *
 * onState: { fn, x, slope, visited, c, n, d, matches }
 *   visited = 아래 그림에 찍은 점 수, matches = 보라 곡선이 도함수와 같은지(guess가 꺼져 있으면 false)
 */
type Params = { fn?: string; x?: number; step?: number; reveal?: boolean; showFormula?: boolean; guess?: boolean; c?: number; n?: number; d?: number };

export interface H2LimitSlopeTracerState {
  fn: string;
  x: number;
  slope: number;
  visited: number;
  c: number | null;
  n: number | null;
  d: number | null;
  matches: boolean;
}

export default function H2LimitSlopeTracer({ params, onState }: WidgetProps<Params, H2LimitSlopeTracerState>) {
  const r = withDefaults(params, {
    fn: "sq" as string,
    x: undefined as number | undefined,
    step: 0.25,
    reveal: true,
    showFormula: true,
    guess: false,
    c: 1,
    n: 1,
    d: 0,
  });
  const key = PRESETS[r.fn] ? r.fn : "sq";
  const P = PRESETS[key];
  const [X0, X1, Y0, Y1] = P.top;
  const st = r.step > 0 ? r.step : 0.25;
  // P가 위 무대 밖(위아래)으로 나가지 않는 범위
  const inY = (v: number) => P.f(v) >= Y0 && P.f(v) <= Y1;
  let lo = Math.ceil((X0 + 0.25) / st) * st;
  let hi = Math.floor((X1 - 0.25) / st) * st;
  while (hi > lo && !inY(hi)) hi = cleanFloat(hi - st);
  while (lo < hi && !inY(lo)) lo = cleanFloat(lo + st);
  const qx = (v: number) => clamp(cleanFloat(roundTo(v, st)), lo, hi);
  const [x, setX] = useState(() => qx(r.x ?? lo));
  const [seen, setSeen] = useState<number[]>(() => [qx(r.x ?? lo)]);
  const [all, setAll] = useState(false);
  const [c, setC] = useState(r.c);
  const [n, setN] = useState(clamp(Math.round(r.n), 0, 3));
  const [d, setD] = useState(r.d);

  const fx = P.f(x);
  const slope = cleanFloat(P.d(x));
  const g = (t: number) => c * t ** n + d;
  const matches = r.guess && [-2, -1, -0.5, 0, 0.5, 1, 2, 3].every((t) => Math.abs(g(t) - P.d(t)) < 1e-9);
  useReportState(onState, { fn: key, x, slope, visited: seen.length, c: r.guess ? c : null, n: r.guess ? n : null, d: r.guess ? d : null, matches });

  const move = (v: number) => {
    const nx = qx(v);
    setX(nx);
    setSeen((s) => (s.includes(nx) ? s : [...s, nx]));
  };
  // 접선: P를 지나는 짧은 선분(가로 폭 1.6)
  const tl = 0.8;
  const gtex = n === 0 ? texPoly([c + d], {}) : texPoly(n === 1 ? [d, c] : n === 2 ? [d, 0, c] : [d, 0, 0, c], {});
  const ftx = (v: number) => fmtNum(v, { digits: 2 }).replace(/−/g, "-");

  return (
    <WidgetFrame
      hint="위 그림의 점 P를 끌거나 화살표 키로 옮겨 보세요. 아래 그림에 기울기가 점으로 쌓여요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{P.tex}</Tex>
          </Readout>
          <Readout label={<>P에서 접선(주황)의 기울기</>} tone="gold" emphasis>
            <Tex>{`x = ${ftx(x)}\\ \\text{일 때}\\ ${ftx(slope)}`}</Tex>
          </Readout>
          <Readout label="아래에 찍은 점">{seen.length}개</Readout>
          {r.guess && (
            <Readout label="보라 곡선" tone="algebra" emphasis={matches}>
              <Tex>{`y = ${gtex}`}</Tex>
              {matches ? " · 모든 점을 지나요!" : ""}
            </Readout>
          )}
          {all && r.showFormula && (
            <Readout label="도함수" tone="gold">
              <Tex>{P.dtex}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {r.guess && (
            <>
              <Slider label={<Tex>c</Tex>} ariaLabel="c" value={c} onChange={setC} min={-6} max={6} step={1} tone="algebra" />
              <Slider label={<Tex>n</Tex>} ariaLabel="n" value={n} onChange={(v) => setN(Math.round(v))} min={0} max={3} step={1} tone="algebra" />
              <Slider label={<Tex>d</Tex>} ariaLabel="d" value={d} onChange={setD} min={-6} max={6} step={1} tone="algebra" />
            </>
          )}
          {r.reveal && <Toggle label="도함수 그래프 다 보기" checked={all} onChange={setAll} />}
        </>
      }
      footer={
        r.guess ? (
          <p className="text-sm text-ink-soft">
            보라 곡선은 <Tex>{"y = c\\,x^{n} + d"}</Tex>예요. c, n, d를 바꿔 아래 그림의 주황 점들을 모두 지나게 해 보세요.
          </p>
        ) : undefined
      }
    >
      <div className="grid gap-2">
        <Stage xMin={X0} xMax={X1} yMin={Y0} yMax={Y1} aspect={0.55} grid axes label={`위: ${P.tex}의 그래프와 점 P의 접선`}>
          <ShortTangent x0={x} y0={fx} m={slope} half={tl} />
          <FunctionPlot f={P.f} />
          <DragPoint
            x={x}
            y={fx}
            label="곡선 위의 점 P"
            tone="ink"
            constrain={onGraph(P.f, lo, hi)}
            snap={[st, 0]}
            keyStep={st}
            aria={{ now: x, min: lo, max: hi }}
            valueText={() => `P의 x ${fmtFrac(x)}, 접선의 기울기 ${fmtFrac(slope)}`}
            bubble={() => `P(${fmtFrac(x)}, ${fmtNum(fx)})`}
            onChange={([v]) => move(v)}
          />
          <PName x={x} y={fx} f={P.f} m={slope} />
        </Stage>
        <div className="text-xs text-ink-soft">아래: 가로 = P의 x, 세로 = 그 점에서 접선의 기울기</div>
        <Stage xMin={X0} xMax={X1} yMin={P.bot[0]} yMax={P.bot[1]} aspect={0.55} grid axes={{ xLabel: "x", yLabel: "기울기" }} label="아래: 점 P의 x와 접선의 기울기를 모은 점들">
          {all && <FunctionPlot f={P.d} tone="gold" weight={2} dashed />}
          {r.guess && <FunctionPlot f={g} tone="algebra" weight={2.5} />}
          <Segment from={[x, 0]} to={[x, slope]} tone="gold" weight={2} dashed />
          {seen.map((t) => (
            <Point key={t} x={t} y={P.d(t)} tone="gold" radius={4} />
          ))}
          <Point x={x} y={slope} tone="gold" radius={7} />
        </Stage>
      </div>
    </WidgetFrame>
  );
}

/** P를 지나는 짧은 접선(가로 폭 2·half). 무대 위아래 밖으로 나가는 부분은 자른다 */
function ShortTangent({ x0, y0, m, half }: { x0: number; y0: number; m: number; half: number }) {
  const s = useStage();
  let xa = x0 - half, xb = x0 + half;
  if (m !== 0) {
    const x1 = x0 + (s.yMax - y0) / m;
    const x2 = x0 + (s.yMin - y0) / m;
    xa = Math.max(xa, Math.min(x1, x2), s.xMin);
    xb = Math.min(xb, Math.max(x1, x2), s.xMax);
  }
  if (!(xb > xa)) return null;
  return <Segment from={[xa, y0 + m * (xa - x0)]} to={[xb, y0 + m * (xb - x0)]} tone="gold" weight={3} />;
}
