"use client";
/**
 * 직선 위를 걸으며 연립이차방정식의 해 찾기(고1).
 * 일차방정식을 만족하는 점은 직선 위에만 있다. 점을 그 직선 위에서만 끌면서(= 일차식을 대입한 것)
 * 이차방정식까지 참이 되는 자리를 찾는다. 곡선과 만나는 자리가 해이고, 보통 두 군데다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  FunctionPlot,
  Point,
  Readout,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  roundTo,
  texCoord,
  texParen,
  texPoly,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선 위에서 해 찾기",
  description: "일차방정식의 직선 위에서 점을 끌며 이차방정식까지 참이 되는 자리를 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - line: [a, b, c] → ax + by = c (b ≠ 0). 기본 [1, -1, 1] (x − y = 1)
 * - curve: "circle"(x² + y² = n) | "product"(xy = n). 기본 "circle"
 * - n: 이차방정식의 우변. 기본 25
 * - x: 점의 처음 x좌표. 기본 0
 * - step: x가 맞춰지는 간격. 기본 1
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-7, 7, -7, 7]
 *
 * onState: { x, y, value, hit, found }
 *   value = 이차식에 (x, y)를 넣은 값, hit = 지금 점이 해인지, found = 지금까지 찾은 해들 [[x, y], …]
 */
type Params = { line?: number[]; curve?: "circle" | "product"; n?: number; x?: number; step?: number; view?: number[] };
export interface LineCurveMeetState {
  x: number;
  y: number;
  value: number;
  hit: boolean;
  found: Vec2[];
}

export default function LineCurveMeetFinder({ params, onState }: WidgetProps<Params, LineCurveMeetState>) {
  const p = withDefaults(params, { line: [1, -1, 1] as number[], curve: "circle" as string, n: 25, x: 0, step: 1, view: [-7, 7, -7, 7] as number[] });
  const [a, b, c] = p.line.length === 3 && p.line[1] !== 0 ? p.line : [1, -1, 1];
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-7, 7, -7, 7];
  const product = p.curve === "product";
  const step = p.step > 0 ? p.step : 1;
  const yOf = (x: number) => cleanFloat((c - a * x) / b);
  const valueOf = (x: number, y: number) => cleanFloat(product ? x * y : x * x + y * y);
  // 점이 그림 안에 머무는 x의 범위
  const xs: number[] = [];
  for (let x = Math.ceil(xMin / step) * step; x <= xMax + 1e-9; x = cleanFloat(x + step)) if (yOf(x) >= yMin && yOf(x) <= yMax) xs.push(cleanFloat(x));
  const lo = xs.length ? xs[0] : xMin, hi = xs.length ? xs[xs.length - 1] : xMax;
  const fit = (x: number) => clamp(roundTo(x, step), lo, hi);

  const [x, setX] = useState(() => fit(p.x));
  const [found, setFound] = useState<Vec2[]>(() => (valueOf(fit(p.x), yOf(fit(p.x))) === p.n ? [[fit(p.x), yOf(fit(p.x))]] : []));
  const y = yOf(x);
  const value = valueOf(x, y);
  const hit = value === p.n;
  useReportState(onState, { x, y, value, hit, found });

  const move = (nx: number) => {
    const v = fit(nx);
    setX(v);
    if (valueOf(v, yOf(v)) === p.n) setFound((fs) => (fs.some((q) => q[0] === v) ? fs : [...fs, [v, yOf(v)] as Vec2].sort((m, k) => m[0] - k[0])));
  };

  const lineTex = `${texPoly([0, a])} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y = ${c}`;
  const curveTex = product ? `xy = ${p.n}` : `x^2 + y^2 = ${p.n}`;
  const sub = product ? `${texParen(x)} \\times ${texParen(y)} = ${value}` : `${texParen(x)}^2 + ${texParen(y)}^2 = ${value}`;

  return (
    <WidgetFrame
      title={<Tex>{`\\begin{cases} ${lineTex} \\\\ ${curveTex} \\end{cases}`}</Tex>}
      hint="직선 위의 점을 끌어 보세요"
      readout={
        <>
          <Readout label="직선 위의 점" tone="algebra">
            <Tex>{texCoord([x, y])}</Tex>
          </Readout>
          <Readout label="이차식에 넣으면" tone={hit ? "good" : "bad"} emphasis={hit}>
            <Tex>{sub}</Tex> {hit ? "· 둘 다 참이에요" : `· ${p.n}${value > p.n ? "보다 커요" : "보다 작아요"}`}
          </Readout>
          <Readout label="찾은 해">{found.length ? <Tex>{found.map((q) => texCoord(q)).join(",\\ ")}</Tex> : "아직 없어요"}</Readout>
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`직선 ${lineTex}와 곡선 ${curveTex}`}>
        {product ? <FunctionPlot f={(t) => (t === 0 ? NaN : p.n / t)} tone="function" /> : p.n > 0 && <Circle center={[0, 0]} r={Math.sqrt(p.n)} tone="function" weight={2.5} />}
        <FunctionPlot f={yOf} tone="algebra" />
        {found.map((q) => (
          <Point key={q[0]} x={q[0]} y={q[1]} tone="good" radius={7} />
        ))}
        <DragPoint
          x={x}
          y={y}
          label="직선 위의 점"
          tone={hit ? "good" : "algebra"}
          snap={(pt) => {
            // 가파른 직선은 세로로 끄는 것이 자연스럽다: 더 많이 움직인 축을 따라간다
            const viaY = Math.abs(a) > Math.abs(b) && a !== 0 ? (c - b * pt[1]) / a : pt[0];
            const nx = fit(viaY);
            return [nx, yOf(nx)];
          }}
          keyStep={step}
          aria={{ now: x, min: lo, max: hi }}
          valueText={(pt) => `(${pt[0]}, ${pt[1]})`}
          onChange={(pt) => move(pt[0])}
        />
      </Stage>
    </WidgetFrame>
  );
}
