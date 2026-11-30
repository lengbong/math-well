"use client";
/**
 * 두 점을 잇는 기울기(고2 미적분I, 평균변화율).
 * 그래프 위의 두 점 A(a, f(a)), B(b, f(b))를 끌면 초록 가로 막대(x의 증가량), 보라 세로 막대(y의 증가량),
 * 주황 직선(두 점을 잇는 직선)이 함께 바뀐다. 평균변화율 = 보라 ÷ 초록 = 주황 직선의 기울기.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Readout,
  Segment,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onGraph,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import type { Place, Vec2 } from "@/widgets/kit";
import { pickPlace, type Box, type Obstacles } from "@/widgets/H2LimitLabelPlace";

export const meta: WidgetMeta = {
  title: "두 점을 잇는 기울기",
  description: "그래프 위의 두 점을 끌어 x의 증가량(초록), y의 증가량(보라), 두 점을 잇는 직선(주황)의 기울기를 봐요.",
  strand: "function",
  lab: true,
};

type Preset = { f: (x: number) => number; tex: string; view: [number, number, number, number]; xLabel?: string; yLabel?: string };
const PRESETS: Record<string, Preset> = {
  sq: { f: (x) => x * x, tex: "f(x) = x^2", view: [-1, 5, -1, 17] },
  // 공을 떨어뜨린 거리 5t² (m)
  fall: { f: (x) => 5 * x * x, tex: "s(t) = 5t^2", view: [-0.3, 4.3, -5, 85], xLabel: "t(초)", yLabel: "s(m)" },
  lin: { f: (x) => 2 * x + 1, tex: "f(x) = 2x + 1", view: [-1, 5, -1, 11] },
  cubic: { f: (x) => x * x * x - 3 * x, tex: "f(x) = x^3 - 3x", view: [-2.5, 2.5, -4, 4] },
  down: { f: (x) => -x * x + 4 * x, tex: "f(x) = -x^2 + 4x", view: [-1, 5, -2, 6] },
};

/**
 * params
 * - fn: "sq" | "fall" | "lin" | "cubic" | "down". 기본 "sq"
 * - a, b: 두 점의 처음 x. 기본 1, 3
 * - step: 점이 움직이는 간격. 기본 0.5
 * - range: [최소, 최대] 점이 움직일 수 있는 x. 기본 무대 안
 * - lock: ["a"] | ["b"] | true — 잠긴 점은 움직이지 않는다
 * - showRate: 평균변화율 값을 보일지. 기본 true
 * - plain: Δ 기호와 '증가량'·'평균변화율'이라는 이름 없이 쉬운 말(걸린 시간·떨어진 거리)로만 보인다. 기본 false
 *   (이름을 배우기 전 단계용)
 *
 * onState: { fn, a, b, dx, dy, rate }  (a = b면 rate = null)
 */
type Params = { fn?: string; a?: number; b?: number; step?: number; range?: number[]; lock?: boolean | string[]; showRate?: boolean; plain?: boolean };

export interface H2LimitSecantSlopeState {
  fn: string;
  a: number;
  b: number;
  dx: number;
  dy: number;
  rate: number | null;
}

export default function H2LimitSecantSlope({ params, onState }: WidgetProps<Params, H2LimitSecantSlopeState>) {
  const r = withDefaults(params, {
    fn: "sq" as string,
    a: 1,
    b: 3,
    step: 0.5,
    range: undefined as number[] | undefined,
    lock: false as boolean | string[],
    showRate: true,
    plain: false,
  });
  const key = PRESETS[r.fn] ? r.fn : "sq";
  const P = PRESETS[key];
  const [xMin, xMax, yMin, yMax] = P.view;
  const st = r.step > 0 ? r.step : 0.5;
  // 점이 무대 밖(위아래)으로 나가지 않는 범위로 줄인다
  const inY = (x: number) => P.f(x) >= yMin && P.f(x) <= yMax;
  let lo = r.range?.[0] ?? Math.ceil(xMin / st) * st;
  let hi = r.range?.[1] ?? Math.floor(xMax / st) * st;
  while (hi > lo && !inY(hi)) hi = cleanFloat(hi - st);
  while (lo < hi && !inY(lo)) lo = cleanFloat(lo + st);
  const q = (v: number) => clamp(cleanFloat(roundTo(v, st)), lo, hi);
  const [a, setA] = useState(() => q(r.a));
  const [b, setB] = useState(() => q(r.b));
  const fa = cleanFloat(P.f(a));
  const fb = cleanFloat(P.f(b));
  const dx = cleanFloat(b - a);
  const dy = cleanFloat(fb - fa);
  const rate = dx === 0 ? null : cleanFloat(dy / dx);
  useReportState(onState, { fn: key, a, b, dx, dy, rate });

  const fr = (v: number) => fmtFrac(v, { maxDen: 20 });
  const tx = (v: number) => fr(v).replace("−", "-");
  const xs = key === "fall" ? "t" : "x";
  const ys = key === "fall" ? "s" : "y";
  const fn = key === "fall" ? "s" : "f";
  // 쉬운 말 모드: 이름(Δ, 증가량, 평균변화율)을 붙이기 전
  const fall = key === "fall";
  const xName = fall ? "걸린 시간" : "x가 늘어난 양";
  const yName = fall ? "떨어진 거리" : "y가 늘어난 양";
  const xu = fall ? "초" : "";
  const yu = fall ? " m" : "";
  const neg = (v: number) => (v < 0 ? `(${tx(v)})` : tx(v));

  return (
    <WidgetFrame
      hint="그래프 위의 두 점 A, B를 끌어 보세요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{P.tex}</Tex>
          </Readout>
          {r.plain ? (
            <>
              <Readout label={<>{xName}(초록 막대)</>} tone="geometry">
                <Tex>{`${tx(b)} - ${neg(a)} = ${tx(dx)}`}</Tex>
                {xu}
              </Readout>
              <Readout label={<>{yName}(보라 막대)</>} tone="algebra">
                <Tex>{`${tx(fb)} - ${neg(fa)} = ${tx(dy)}`}</Tex>
                {yu}
              </Readout>
            </>
          ) : (
            <>
              <Readout label={<>{xs}의 증가량(초록)</>} tone="geometry">
                <Tex>{`\\Delta ${xs} = ${tx(b)} - ${neg(a)} = ${tx(dx)}`}</Tex>
              </Readout>
              <Readout label={<>{ys}의 증가량(보라)</>} tone="algebra">
                <Tex>{`\\Delta ${ys} = ${fn}(${tx(b)}) - ${fn}(${tx(a)}) = ${tx(dy)}`}</Tex>
              </Readout>
            </>
          )}
          {r.showRate && r.plain && (
            <Readout label={fall ? "1초에 평균 몇 m(보라 ÷ 초록)" : "보라 ÷ 초록"} tone="gold" emphasis>
              {rate == null ? "두 점이 겹치면 구할 수 없어요" : <Tex>{`\\frac{${tx(dy)}}{${tx(dx)}} = ${tx(rate)}`}</Tex>}
            </Readout>
          )}
          {r.showRate && !r.plain && (
            <Readout label="평균변화율 = 주황 직선의 기울기" tone="gold" emphasis>
              {rate == null ? (
                "두 점이 겹치면 구할 수 없어요"
              ) : (
                <Tex>{`\\frac{\\Delta ${ys}}{\\Delta ${xs}} = \\frac{${tx(dy)}}{${tx(dx)}} = ${tx(rate)}`}</Tex>
              )}
            </Readout>
          )}
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.72}
        grid
        axes={{ xLabel: P.xLabel ?? "x", yLabel: P.yLabel ?? "y" }}
        label={`${P.tex}의 그래프와 두 점 A, B를 잇는 직선`}
      >
        {rate != null && <SecantLine x0={a} y0={fa} m={rate} />}
        <FunctionPlot f={P.f} />
        {dx !== 0 && (
          <>
            <Segment from={[a, fa]} to={[b, fa]} tone="geometry" weight={4} />
            <Segment from={[b, fa]} to={[b, fb]} tone="algebra" weight={4} />
          </>
        )}
        <Names
          f={P.f}
          a={a}
          b={b}
          dxText={r.plain ? `${fr(dx)}${xu}` : `Δ${xs} = ${fr(dx)}`}
          dyText={r.plain ? `${fr(dy)}${yu}` : `Δ${ys} = ${fr(dy)}`}
        />
        <DragPoint
          x={a}
          y={fa}
          label="점 A"
          tone="ink"
          disabled={isLocked(r.lock, "a")}
          constrain={onGraph(P.f, lo, hi)}
          snap={[st, 0]}
          keyStep={st}
          aria={{ now: a, min: lo, max: hi }}
          valueText={() => `A의 ${xs} ${fr(a)}`}
          bubble={() => `A(${fr(a)}, ${fr(fa)})`}
          onChange={([x]) => setA(q(x))}
        />
        <DragPoint
          x={b}
          y={fb}
          label="점 B"
          tone="ink"
          disabled={isLocked(r.lock, "b")}
          constrain={onGraph(P.f, lo, hi)}
          snap={[st, 0]}
          keyStep={st}
          aria={{ now: b, min: lo, max: hi }}
          valueText={() => `B의 ${xs} ${fr(b)}`}
          bubble={() => `B(${fr(b)}, ${fr(fb)})`}
          onChange={([x]) => setB(q(x))}
        />
      </Stage>
    </WidgetFrame>
  );
}

/**
 * 이름표 A, B와 두 막대의 값(Δx, Δy). 곡선·주황 직선·축 눈금·점과 겹치지 않는 자리를 골라 놓는다.
 * 막대의 값은 놓을 자리가 없으면(좁은 화면, 작은 삼각형) 그리지 않는다. 같은 값이 아래 값 표시줄에 있다.
 */
function Names({ f, a, b, dxText, dyText }: { f: (x: number) => number; a: number; b: number; dxText: string; dyText: string }) {
  const s = useStage();
  const fa = f(a);
  const fb = f(b);
  const dx = b - a;
  const dy = fb - fa;
  const A: Vec2 = [a, fa];
  const B: Vec2 = [b, fb];
  const secant = dx !== 0 ? [(x: number) => fa + (dy / dx) * (x - a)] : [];
  const bars: [Vec2, Vec2][] = dx !== 0 ? [[A, [b, fa]], [[b, fa], B]] : [];
  const base: Obstacles = { curves: [f, ...secant], segments: bars, axes: true };
  const around: Place[] = ["nw", "ne", "sw", "se", "n", "s", "w", "e"];
  const pa = pickPlace(s, A, "A", { bold: true, candidates: around }, { ...base, points: [B] });
  const pb = pickPlace(s, B, "B", { bold: true, candidates: around }, { ...base, points: [A], boxes: pa ? [pa.box] : [] });
  const taken = [pa?.box, pb?.box].filter((v): v is Box => !!v);
  const forBars: Obstacles = { ...base, segments: [], points: [A, B], boxes: taken };

  // Δx: 초록 막대의 위나 아래. 가운데가 막히면 직각 쪽·점 A 쪽으로 옮겨 본다
  let px: { at: Vec2; place: Place; box: Box } | null = null;
  if (dx !== 0) {
    const sides: Place[] = dy >= 0 ? ["s", "n"] : ["n", "s"];
    for (const t of [0.5, 0.7, 0.3]) {
      const at: Vec2 = [a + dx * t, fa];
      const got = pickPlace(s, at, dxText, { size: 13, bold: true, gap: 7, candidates: sides, maxScore: 0 }, { ...forBars, segments: [bars[1]] });
      if (got) {
        px = { at, place: got.place, box: got.box };
        break;
      }
    }
  }
  // Δy: 보라 막대의 바깥쪽 먼저, 막히면 안쪽
  let py: { at: Vec2; place: Place } | null = null;
  if (dx !== 0 && dy !== 0) {
    const sides: Place[] = dx > 0 ? ["e", "w"] : ["w", "e"];
    for (const t of [0.5, 0.3, 0.7]) {
      const at: Vec2 = [b, fa + dy * t];
      const got = pickPlace(s, at, dyText, { size: 13, bold: true, gap: 7, candidates: sides, maxScore: 0 }, { ...forBars, segments: [bars[0]], boxes: px ? [...taken, px.box] : taken });
      if (got) {
        py = { at, place: got.place };
        break;
      }
    }
  }
  return (
    <>
      {px && (
        <Label x={px.at[0]} y={px.at[1]} place={px.place} gap={7} tone="geometry" size={13} weight="bold">
          {dxText}
        </Label>
      )}
      {py && (
        <Label x={py.at[0]} y={py.at[1]} place={py.place} gap={7} tone="algebra" size={13} weight="bold">
          {dyText}
        </Label>
      )}
      <Label x={a} y={fa} place={pa?.place ?? "nw"} size={14} weight="bold">A</Label>
      <Label x={b} y={fb} place={pb?.place ?? "nw"} size={14} weight="bold">B</Label>
    </>
  );
}

/** 점 (x0, y0)을 지나고 기울기 m인 직선을 그림 영역 안에서만 */
function SecantLine({ x0, y0, m }: { x0: number; y0: number; m: number }) {
  const s = useStage();
  const y = (x: number) => y0 + m * (x - x0);
  let xa = s.xMin, xb = s.xMax;
  if (m !== 0) {
    const xt = x0 + (s.yMax - y0) / m;
    const xbot = x0 + (s.yMin - y0) / m;
    xa = Math.max(s.xMin, Math.min(xt, xbot));
    xb = Math.min(s.xMax, Math.max(xt, xbot));
  }
  if (!(xb > xa)) return null;
  return <Segment from={[xa, y(xa)]} to={[xb, y(xb)]} tone="gold" weight={2.5} />;
}
