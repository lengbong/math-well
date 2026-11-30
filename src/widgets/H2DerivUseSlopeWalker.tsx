"use client";
/**
 * 함수의 증가·감소와 극값(고2, 미적분Ⅰ). 그림 비유: "산길을 걷는 사람과 손에 든 자".
 * - 위 무대: 파란 산길 y = f(x) 위를 주황 점(걷는 사람)이 걷는다. 손에 든 보라 자(접선)가 오르막이면 위로, 내리막이면 아래로 기운다.
 * - paint: 오르막 구간(f′ > 0)은 초록, 내리막 구간(f′ < 0)은 빨강으로 산길을 칠한다.
 * - deriv: 아래 무대에 보라 자의 기울기를 x마다 찍은 그래프 y = f′(x)를 그리고, x축 위는 초록·아래는 빨강으로 채운다.
 *   두 무대는 x 눈금이 같고, 걷는 사람의 x 위치가 아래 무대에도 세로 점선으로 보인다.
 * - marks: f′(x) = 0인 곳에 꼭대기(극대 ▲)·골짜기(극소 ▼)·"평평하지만 극값 아님"을 표시한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FillBetween,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  onGraph,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import { polyDeriv, polyEval, polyRealRoots } from "@/widgets/H2DerivUseTangentRuler";
import { pickPlace } from "@/widgets/H2LimitLabelPlace";

export const meta: WidgetMeta = {
  title: "산길 걷기와 기울기 그래프",
  description: "곡선 위를 걸으며 손에 든 자의 기울기를 보고, 기울기를 모은 도함수 그래프의 부호로 오르막·내리막과 꼭대기·골짜기를 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - coeffs: f의 오름차순 계수. 기본 [0, -3, 0, 1] (y = x³ − 3x)
 * - x: 처음 위치. 기본 -2
 * - step: 걷는 간격. 기본 0.25
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-2.25, 2.25, -5, 5] (산길이 무대 밖으로 나가지 않는 범위)
 * - derivView: [yMin, yMax] 아래 무대(f′)의 세로 범위. 기본 [-4, 13]
 * - deriv: 아래 기울기 그래프. 기본 true
 * - paint: 오르막·내리막 칠하기. 기본 true / paintToggle: 칠하기 켜고 끄는 단추. 기본 false
 * - marks: 꼭대기·골짜기 표시. 기본 true
 *
 * onState: { x, fx, slope, trend: "up" | "down" | "flat", at: "max" | "min" | "flat" | null }
 *   at: 지금 선 곳이 f′(x) = 0인 점이면 그 종류(극대, 극소, 극값 아님), 아니면 null
 */
type Params = {
  coeffs?: number[];
  x?: number;
  step?: number;
  view?: number[];
  derivView?: number[];
  deriv?: boolean;
  paint?: boolean;
  paintToggle?: boolean;
  marks?: boolean;
};

export interface H2DerivUseSlopeWalkerState {
  x: number;
  fx: number;
  slope: number;
  trend: "up" | "down" | "flat";
  at: "max" | "min" | "flat" | null;
}

type Kind = "max" | "min" | "flat";

export default function H2DerivUseSlopeWalker({ params, onState }: WidgetProps<Params, H2DerivUseSlopeWalkerState>) {
  const r = withDefaults(params, {
    coeffs: [0, -3, 0, 1] as number[],
    x: -2,
    step: 0.25,
    view: [-2.25, 2.25, -5, 5] as number[],
    derivView: [-4, 13] as number[],
    deriv: true,
    paint: true,
    paintToggle: false,
    marks: true,
  });
  const coeffs = r.coeffs.length ? r.coeffs : [0, -3, 0, 1];
  const d1 = polyDeriv(coeffs);
  const f = (x: number) => cleanFloat(polyEval(coeffs, x));
  const fp = (x: number) => cleanFloat(polyEval(d1, x));
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-2.25, 2.25, -5, 5];
  const [dMin, dMax] = r.derivView.length === 2 && r.derivView[1] > r.derivView[0] ? r.derivView : [-4, 13];
  const st = r.step > 0 ? r.step : 0.25;
  const snapX = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), xMin, xMax));

  const [x, setX] = useState(() => snapX(r.x));
  const [paintOn, setPaintOn] = useState(r.paint);
  const paint = r.paintToggle ? paintOn : r.paint;

  // f′ = 0인 점과 그 종류(양옆의 부호로)
  const crit = polyRealRoots(d1, xMin, xMax).filter((c) => c > xMin && c < xMax);
  const sgn = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v > 0 ? 1 : -1);
  const kindAt = (c: number): Kind => {
    const L = sgn(polyEval(d1, c - 1e-4));
    const R = sgn(polyEval(d1, c + 1e-4));
    return L > 0 && R < 0 ? "max" : L < 0 && R > 0 ? "min" : "flat";
  };
  const cps = crit.map((c) => ({ x: c, y: f(c), kind: kindAt(c) }));
  const cuts = [xMin, ...crit, xMax];
  const pieces = cuts.slice(0, -1).map((u, i) => ({ u, v: cuts[i + 1], s: sgn(polyEval(d1, (u + cuts[i + 1]) / 2)) }));

  const fx = f(x);
  const m = fp(x);
  const trend: H2DerivUseSlopeWalkerState["trend"] = Math.abs(m) < 1e-9 ? "flat" : m > 0 ? "up" : "down";
  const here = cps.find((c) => Math.abs(c.x - x) < 1e-9);
  const at = here ? here.kind : null;
  useReportState(onState, { x, fx, slope: m, trend, at });

  const fTex = `f(x) = ${texPoly(coeffs, { frac: true })}`;
  const dTex = `f'(x) = ${texPoly(d1.length ? d1 : [0], { frac: true })}`;
  const trendWord = trend === "up" ? "오르막: 증가하는 중" : trend === "down" ? "내리막: 감소하는 중" : "평평해요";
  const kindWord = (k: Kind) => (k === "max" ? "꼭대기(극대)" : k === "min" ? "골짜기(극소)" : "평평하지만 극값 아님");

  return (
    <WidgetFrame
      hint="주황 점(걷는 사람)을 산길을 따라 끌거나, 누른 뒤 ←/→ 키로 걸어 보세요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{fTex}</Tex>
          </Readout>
          {r.deriv && (
            <Readout tone="algebra">
              <Tex>{dTex}</Tex>
            </Readout>
          )}
          <Readout label="걷는 곳" tone="gold">
            <Tex>{`x = ${texFrac(x)},\\ f(x) = ${texFrac(fx)}`}</Tex>
          </Readout>
          <Readout label="보라 자의 기울기" tone="algebra" emphasis>
            <Tex>{`f'(${texFrac(x)}) = ${texFrac(m)}`}</Tex>
          </Readout>
          <Readout tone={trend === "up" ? "good" : trend === "down" ? "bad" : "soft"} emphasis>
            {here && r.marks ? kindWord(here.kind) : trendWord}
          </Readout>
        </>
      }
      controls={r.paintToggle ? <Toggle label="오르막·내리막 칠하기" checked={paintOn} onChange={setPaintOn} tone="good" /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={r.deriv ? 0.55 : 0.7} grid axes label={`산길 ${fTex}, 걷는 사람 x = ${fmtFrac(x)}`}>
        <FunctionPlot f={f} weight={2.75} tone={paint ? "faint" : "function"} />
        {paint &&
          pieces.map((p) =>
            p.s === 0 ? null : <FunctionPlot key={`${p.u}`} f={f} domain={[p.u, p.v]} tone={p.s > 0 ? "good" : "bad"} weight={3.5} />,
          )}
        {r.marks && cps.map((c) => <PeakMark key={c.x} x={c.x} y={c.y} kind={c.kind} f={f} />)}
        <Ruler x={x} y={fx} m={m} />
        <DragPoint
          x={x}
          y={fx}
          label="걷는 사람"
          tone="gold"
          constrain={onGraph(f, xMin, xMax)}
          snap={(p) => [snapX(p[0]), f(snapX(p[0]))]}
          keyStep={st}
          clampToStage={false}
          aria={{ now: x, min: xMin, max: xMax }}
          valueText={() => `x = ${fmtFrac(x)}, 기울기 ${fmtFrac(m)}, ${trendWord}`}
          bubble={() => `x = ${fmtFrac(x)}`}
          onChange={([nx]) => setX(snapX(nx))}
        />
      </Stage>
      {r.deriv && (
        <div className="mt-2">
          <p className="mb-1 text-xs text-ink-soft">
            아래: 보라 자의 기울기를 x마다 찍은 그래프 <span className={tone("algebra").text}>y = f′(x)</span> · x축 위는{" "}
            <span className={tone("good").text}>초록</span>, 아래는 <span className={tone("bad").text}>빨강</span>
          </p>
          <Stage xMin={xMin} xMax={xMax} yMin={dMin} yMax={dMax} aspect={0.32} grid axes label={`기울기 그래프 ${dTex}`}>
            <FillBetween f={(t) => Math.max(fp(t), 0)} tone="good" opacity={0.25} />
            <FillBetween f={(t) => Math.min(fp(t), 0)} tone="bad" opacity={0.25} />
            <FunctionPlot f={fp} tone="algebra" weight={2.5} />
            {cps.map((c) => (
              <Point key={c.x} x={c.x} y={0} tone="ink" radius={3.5} hollow />
            ))}
            <Segment from={[x, dMin]} to={[x, dMax]} tone="gold" weight={1.5} dashed />
            {m >= dMin && m <= dMax && <Point x={x} y={m} tone="algebra" radius={5} />}
          </Stage>
        </div>
      )}
    </WidgetFrame>
  );
}

/** 손에 든 보라 자: 화면에서 길이가 일정한 접선 조각 */
function Ruler({ x, y, m }: { x: number; y: number; m: number }) {
  const s = useStage();
  const dx = s.unitX;
  const dy = -m * s.unitY;
  const len = Math.hypot(dx, dy) || 1;
  const half = 62;
  const ux = (dx / len) * half;
  const uy = (dy / len) * half;
  const px = s.sx(x);
  const py = s.sy(y);
  return (
    <line
      x1={px - ux}
      y1={py - uy}
      x2={px + ux}
      y2={py + uy}
      className={tone("algebra").stroke}
      strokeWidth={5}
      strokeLinecap="round"
      opacity={0.75}
      pointerEvents="none"
      clipPath={`url(#${s.clipId})`}
    />
  );
}

/** 꼭대기(▲ 극대)·골짜기(▼ 극소)·평평한 곳 표시 */
function PeakMark({ x, y, kind, f }: { x: number; y: number; kind: Kind; f: (t: number) => number }) {
  const s = useStage();
  if (y < s.yMin || y > s.yMax) return null;
  const px = s.sx(x);
  const py = s.sy(y);
  const t = tone("data");
  if (kind === "flat") {
    return (
      <>
        <circle cx={px} cy={py} r={6} className="fill-surface stroke-ink-soft" strokeWidth={2} pointerEvents="none" />
        {/* 곡선·축 눈금과 겹치지 않는 쪽에 */}
        <Label
          x={x}
          y={y}
          place={pickPlace(s, [x, y], "평평하지만 극값 아님", { size: 12, gap: 10, candidates: ["se", "nw", "ne", "sw"] }, { curves: [f], axes: true })?.place ?? "se"}
          tone="soft"
          size={12}
          gap={10}
        >
          평평하지만 극값 아님
        </Label>
      </>
    );
  }
  const d = kind === "max" ? `M${px} ${py - 30}l-7 11h14z` : `M${px} ${py + 30}l-7 -11h14z`;
  return (
    <>
      <circle cx={px} cy={py} r={6.5} className={`${t.fill} stroke-surface`} strokeWidth={2} pointerEvents="none" />
      <path d={d} className={t.fill} pointerEvents="none" />
      <Label x={x} y={y} place={kind === "max" ? "n" : "s"} tone="data" size={13} gap={34} weight="bold">
        {kind === "max" ? `극대 ${fmtFrac(y)}` : `극소 ${fmtFrac(y)}`}
      </Label>
    </>
  );
}
