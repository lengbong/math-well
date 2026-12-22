"use client";
/**
 * 정적분의 활용: 넓이(고2 미적분Ⅰ). 그림 비유: "높이 차이 막대를 옆으로 쓸어 담기".
 * - 두 곡선 y = f(x)(파랑), y = g(x)(보라. 기본은 x축 y = 0) 사이를 x = a부터 x = b까지 칠한다.
 *   f가 위인 곳은 주황, g가 위인 곳은 빨강: 정적분 ∫(f − g)dx에서 빨강은 음수로 세어져 주황과 지워진다.
 * - 주황 세로 막대(칼날)를 곡선을 따라 끌면 그 x에서의 높이 차이 |f(x) − g(x)|가 보인다.
 *   넓이는 이 막대 길이를 a부터 b까지 쓸어 담은 것, 곧 ∫|f − g|dx다.
 * - 두 곡선이 만나는 점(초록)을 표시해, 끝점을 어디에 맞출지·어디서 나눌지 보이게 한다.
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
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  withDefaults,
  josa,
} from "@/widgets/kit";
import { isPoly, pAbsIntegral, pDer, pEval, pIntegral, pRoots, pSub, type Poly } from "./H2IntegralPoly";

export const meta: WidgetMeta = {
  title: "두 곡선 사이의 넓이",
  description: "두 곡선 사이를 높이 차이 막대로 쓸어 담아 넓이를 구하고, 부호가 바뀌는 곳에서 나눠야 하는 까닭을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - f: 파란 곡선의 오름차순 계수. 기본 [4, 0, -1] (= −x² + 4)
 * - g: 보라 곡선의 계수. 기본 [0] (= x축)
 * - a, b: 구간 양 끝. 기본 −2, 2 / ends: [min, max, step]. 기본 [view의 xMin, xMax, 0.5]
 * - lock: true | ["a", "b"] / scan: 칼날 막대 보이기(기본 true), scanX: 칼날 처음 위치(기본 a와 b의 가운데)
 * - signed: ∫(f − g)dx 값 보이기(기본 true) / area: 넓이 ∫|f − g|dx 보이기(기본 true)
 * - fName, gName: 값 표시줄 이름. 기본 "파란 곡선", "보라 곡선"(g가 0이면 "x축")
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3, 3, -2, 5]
 *
 * onState: { a, b, signed, area, meets }  meets = 보이는 범위 안에서 두 곡선이 만나는 x들
 */
type Params = {
  f?: number[];
  g?: number[];
  a?: number;
  b?: number;
  ends?: number[];
  lock?: boolean | string[];
  scan?: boolean;
  scanX?: number;
  signed?: boolean;
  area?: boolean;
  fName?: string;
  gName?: string;
  view?: number[];
};

export interface H2IntegralBetweenState {
  a: number;
  b: number;
  signed: number;
  area: number;
  meets: number[];
}

export default function H2IntegralBetween({ params, onState }: WidgetProps<Params, H2IntegralBetweenState>) {
  const r = withDefaults(params, {
    f: [4, 0, -1] as number[],
    g: [0] as number[],
    a: -2,
    b: 2,
    ends: undefined as number[] | undefined,
    lock: false as boolean | string[],
    scan: true,
    scanX: undefined as number | undefined,
    signed: true,
    area: true,
    fName: "파란 곡선",
    gName: undefined as string | undefined,
    view: [-3, 3, -2, 5] as number[],
  });
  const f: Poly = isPoly(r.f) ? r.f : [4, 0, -1];
  const g: Poly = isPoly(r.g) ? r.g : [0];
  const gIsAxis = g.every((k) => k === 0);
  const gName = r.gName ?? (gIsAxis ? "x축" : "보라 곡선");
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-3, 3, -2, 5];
  const ends: [number, number, number] =
    Array.isArray(r.ends) && r.ends.length === 3 && r.ends[1] > r.ends[0] && r.ends[2] > 0 ? (r.ends as [number, number, number]) : [Math.ceil(xMin * 2) / 2, Math.floor(xMax * 2) / 2, 0.5];
  const qe = (v: number) => cleanFloat(clamp(roundTo(v, ends[2], ends[0]), ends[0], ends[1]));
  const lk = (k: string) => isLocked(r.lock, k);

  const [a, setA] = useState(() => (lk("a") ? r.a : qe(r.a)));
  const [b, setB] = useState(() => (lk("b") ? r.b : qe(r.b)));
  const scanStep = 0.25;
  const [sx, setSx] = useState(() => cleanFloat(clamp(roundTo(r.scanX ?? (r.a + r.b) / 2, scanStep), xMin, xMax)));

  const fx = (x: number) => pEval(f, x);
  const gx = (x: number) => pEval(g, x);
  const d = pSub(f, g);
  const signed = pIntegral(d, a, b);
  const area = pAbsIntegral(d, a, b);
  const meets = pRoots(d, xMin - 1e-9, xMax + 1e-9).filter((x) => x >= xMin && x <= xMax);
  useReportState(onState, { a, b, signed, area, meets });

  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const fTex = texPoly(f, { frac: true });
  const gTex = texPoly(g, { frac: true });
  const gap = cleanFloat(fx(sx) - gx(sx));
  // 만나는 점의 이름표를 곡선·눈금 숫자와 겹치지 않는 쪽에 둔다.
  // x축과 만날 때: 곡선이 오른쪽 위로 지나가면 왼쪽 위, 왼쪽 위로 지나가면 오른쪽 위(아래에는 눈금 숫자가 있다).
  // 두 곡선이 만날 때: 맨 왼쪽 점은 왼쪽, 나머지는 오른쪽(두 곡선 사이의 빈 틈).
  const meetPlace = (x: number, i: number) => {
    // 오른쪽 끝 가까이에서는 축 이름 x와 붙지 않게 바로 위에 둔다
    if (gIsAxis) return pEval(pDer(f), x) >= 0 ? ("nw" as const) : x > xMax - 0.25 * (xMax - xMin) ? ("n" as const) : ("ne" as const);
    const left = i === 0 && meets.length > 1;
    // x축 위에서 만나면 축 선에 걸치지 않게 비스듬히 위로
    if (Math.abs(fx(x)) < 1e-9) return left ? ("nw" as const) : ("ne" as const);
    return left ? ("w" as const) : ("e" as const);
  };
  /** 무대 세로 범위 안으로(선·손잡이가 무대 밖으로 삐져나가지 않게) */
  const cy = (y: number) => clamp(y, yMin, yMax);

  return (
    <WidgetFrame
      hint={
        lk("a") && lk("b")
          ? "주황 막대를 곡선을 따라 끌어 보세요"
          : r.scan
            ? "주황 막대를 곡선을 따라 끌어 보고, x축 위의 끝점도 옮겨 보세요"
            : "x축 위의 끝점을 옮겨 보세요"
      }
      readout={
        <>
          <Readout label={r.fName} tone="function">
            <Tex>{`y = ${fTex}`}</Tex>
          </Readout>
          <Readout label={gName} tone="algebra">
            <Tex>{`y = ${gTex}`}</Tex>
          </Readout>
          {r.scan && (
            <Readout label={`x = ${fmtFrac(sx)}에서 높이 차이`} tone="gold">
              <Tex>{`f - g = ${texFrac(gap)}`}</Tex>
            </Readout>
          )}
          {r.signed && (
            <Readout label="정적분(빨강은 음수로 셈)" tone="soft">
              <Tex>{`\\int_{${texFrac(a)}}^{${texFrac(b)}} (f - g)\\,dx = ${texFrac(signed)}`}</Tex>
            </Readout>
          )}
          {r.area && (
            <Readout label="넓이(모두 양수로 셈)" tone="gold" emphasis>
              {fmtFrac(area)}
            </Readout>
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.75} grid axes label={`곡선 y = ${josa(fTex, "과/와")} ${gIsAxis ? "x축" : `곡선 y = ${gTex}`} 사이, x = ${fmtFrac(a)}부터 ${fmtFrac(b)}까지`}>
        <FillBetween f={(x) => Math.max(fx(x), gx(x))} g={gx} from={lo} to={hi} tone="gold" opacity={0.35} />
        <FillBetween f={(x) => Math.min(fx(x), gx(x))} g={gx} from={lo} to={hi} tone="bad" opacity={0.3} />
        <Segment from={[a, cy(Math.min(0, fx(a), gx(a)))]} to={[a, cy(Math.max(0, fx(a), gx(a)))]} tone="soft" dashed weight={1.5} />
        <Segment from={[b, cy(Math.min(0, fx(b), gx(b)))]} to={[b, cy(Math.max(0, fx(b), gx(b)))]} tone="soft" dashed weight={1.5} />
        {gIsAxis ? <Segment from={[xMin, 0]} to={[xMax, 0]} tone="algebra" weight={3} opacity={0.5} /> : <FunctionPlot f={gx} tone="algebra" weight={2.5} />}
        <FunctionPlot f={fx} />
        {r.scan && <Segment from={[sx, cy(gx(sx))]} to={[sx, cy(fx(sx))]} tone={gap >= 0 ? "gold" : "bad"} weight={5} />}
        {meets.map((x, i) => (
          <g key={x}>
            <Point x={x} y={fx(x)} tone="good" radius={6} />
            <Label x={x} y={fx(x)} place={meetPlace(x, i)} gap={10} tone="good" size={12}>{`x = ${fmtFrac(x)}`}</Label>
          </g>
        ))}
        {lk("a") ? <Point x={a} y={0} tone="ink" radius={5} /> : <EndPoint x={a} name="왼쪽 끝 a" onChange={(v) => setA(qe(v))} ends={ends} />}
        {lk("b") ? <Point x={b} y={0} tone="ink" radius={5} /> : <EndPoint x={b} name="오른쪽 끝 b" onChange={(v) => setB(qe(v))} ends={ends} />}
        {/* 곡선이 무대 밖으로 나간 곳에서는 손잡이를 가장자리에 붙여 둔다(사라지면 다시 잡을 수 없다) */}
        {r.scan && (
          <DragPoint
            x={sx}
            y={cy(fx(sx))}
            label="높이 차이 막대"
            tone="gold"
            snap={(p) => {
              const x = cleanFloat(clamp(roundTo(p[0], scanStep), xMin, xMax));
              return [x, cy(fx(x))];
            }}
            keyStep={scanStep}
            aria={{ now: sx, min: xMin, max: xMax }}
            valueText={() => `x = ${fmtFrac(sx)}, 높이 차이 ${fmtFrac(gap)}`}
            onChange={([x]) => setSx(cleanFloat(clamp(roundTo(x, scanStep), xMin, xMax)))}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

function EndPoint({ x, name, onChange, ends }: { x: number; name: string; onChange: (v: number) => void; ends: [number, number, number] }) {
  const [min, max, step] = ends;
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
