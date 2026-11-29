"use client";
/**
 * 근 하나로 차수 내리기(고1 삼차·사차방정식).
 * x축 위의 점을 끌어 '남은 식'이 0이 되는 정수를 찾으면, 그 일차식으로 나눌 수 있다(인수정리).
 * 나누는 과정은 조립제법 표로 보여 주고, 남은 식이 이차식이 되면 근의 공식으로 나머지 근까지 적어 준다.
 * 그래프가 x축과 만나는 점이 실근이라는 것, 근 하나를 찾을 때마다 차수가 하나씩 내려간다는 것을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  KitButton,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  gcd,
  josa,
  onHorizontal,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "근 하나로 차수 내리기",
  description: "삼차·사차방정식의 근을 하나 찾을 때마다 일차식으로 나눠 차수를 내려요. 이차식이 남으면 다 푼 거예요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - coeffs: 계수를 높은 차수부터(정수). 기본 [1, -6, 11, -6] → x³ − 6x² + 11x − 6 = 0
 * - x: x축 위 점의 처음 자리(근이 아닌 정수로). 기본 0
 * - min, max: x의 범위. 기본 −5, 5
 * - yRange: [yMin, yMax]. 기본 [-12, 12]
 *
 * onState: { x, value, factors, quotient, degree, done }
 *   factors = 지금까지 나눈 근들(순서대로), quotient = 남은 식의 계수(높은 차수부터),
 *   value = 남은 식에 x를 넣은 값, done = 남은 식이 이차 이하
 */
type Params = { coeffs?: number[]; x?: number; min?: number; max?: number; yRange?: number[] };
export interface HigherDegreeRootSplitterState {
  x: number;
  value: number;
  factors: number[];
  quotient: number[];
  degree: number;
  done: boolean;
}

const DEFAULT = [1, -6, 11, -6];
const evalPoly = (c: number[], x: number) => cleanFloat(c.reduce((acc, k) => acc * x + k, 0));
const polyTex = (c: number[]) => texPoly([...c].reverse());
const factorTex = (r: number) => (r === 0 ? "x" : `(x ${r > 0 ? "-" : "+"} ${Math.abs(r)})`);

/** 조립제법: c를 (x − r)로 나눈 과정 */
function synthetic(c: number[], r: number) {
  const carry: number[] = [];
  const sum: number[] = [c[0]];
  for (let i = 1; i < c.length; i++) {
    carry.push(sum[i - 1] * r);
    sum.push(c[i] + carry[i - 1]);
  }
  return { carry, sum };
}

/** 제곱수를 밖으로: n = s²·m */
function squareOut(n: number): [number, number] {
  let s = 1, m = n;
  for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; s *= d; }
  return [s, m];
}
/** 정수 계수 이차방정식 ax² + bx + c = 0의 근을 KaTeX로 */
export function quadRootsTex(a: number, b: number, c: number): string {
  const D = b * b - 4 * a * c;
  if (D === 0) return `${texFrac(-b / (2 * a))}\\ (\\text{중근})`;
  const [s, m] = squareOut(Math.abs(D));
  if (D > 0 && m === 1) {
    const r1 = (-b - s) / (2 * a), r2 = (-b + s) / (2 * a);
    return `${texFrac(Math.min(r1, r2))},\\ ${texFrac(Math.max(r1, r2))}`;
  }
  let den = 2 * a, nb = -b, ns = s;
  if (den < 0) { den = -den; nb = -nb; }
  const g = gcd(gcd(Math.abs(nb), ns), den);
  den /= g; nb /= g; ns /= g;
  const rad = `${ns === 1 && (m !== 1 || D < 0) ? "" : ns}${m === 1 ? "" : `\\sqrt{${m}}`}${D < 0 ? "i" : ""}`;
  const num = nb === 0 ? `\\pm ${rad}` : `${nb} \\pm ${rad}`;
  return den === 1 ? num : `\\frac{${num}}{${den}}`;
}

export default function HigherDegreeRootSplitter({ params, onState }: WidgetProps<Params, HigherDegreeRootSplitterState>) {
  const p = withDefaults(params, { coeffs: DEFAULT as number[], x: 0, min: -5, max: 5, yRange: [-12, 12] as number[] });
  const [base] = useState<number[]>(() => {
    const c = p.coeffs;
    if (c.length >= 3 && c.length <= 6 && c.every((v) => Number.isInteger(v)) && c[0] !== 0) return c;
    if (process.env.NODE_ENV !== "production") console.warn("[HigherDegreeRootSplitter] coeffs를 쓸 수 없어요. 기본값을 써요.");
    return DEFAULT;
  });
  const min = Math.min(p.min, p.max - 2), max = Math.max(p.max, p.min + 2);
  const [yMin, yMax] = p.yRange.length === 2 && p.yRange[0] < 0 && p.yRange[1] > 0 ? p.yRange : [-12, 12];

  const [x, setX] = useState(() => clamp(Math.round(p.x), min, max));
  const [factors, setFactors] = useState<number[]>([]);

  // 지금까지 찾은 근으로 차례로 나눈다. last = 마지막 나눗셈의 조립제법
  let quotient = base;
  let last: { from: number[]; r: number; carry: number[]; sum: number[] } | null = null;
  for (const r of factors) {
    const { carry, sum } = synthetic(quotient, r);
    last = { from: quotient, r, carry, sum };
    quotient = sum.slice(0, -1);
  }
  const degree = quotient.length - 1;
  const done = degree <= 2;
  const value = evalPoly(quotient, x);
  const canDivide = value === 0 && degree >= 2;
  useReportState(onState, { x, value, factors, quotient, degree, done });

  const f = (t: number) => base.reduce((acc, k) => acc * t + k, 0);
  const fx = evalPoly(base, x);
  // 남은 식이 x − r 꼴이면 그것도 찾은 인수로 친다
  const lastRoot = degree === 1 && quotient[0] === 1 ? -quotient[1] : null;
  const linear = [...factors, ...(lastRoot === null ? [] : [lastRoot])].sort((m, n) => m - n);
  const lead = lastRoot !== null || (degree === 0 && quotient[0] === 1) ? "" : degree === 0 ? String(quotient[0]) : `(${polyTex(quotient)})`;
  const product = factors.length ? `${linear.map(factorTex).join("")}${lead}` : polyTex(base);
  const rest = degree === 2 ? quadRootsTex(quotient[0], quotient[1], quotient[2]) : degree === 1 && lastRoot === null ? texFrac(-quotient[1] / quotient[0]) : "";
  const roots = [...new Set(linear)];
  const lin = x === 0 ? "x" : x > 0 ? `x − ${x}` : `x + ${-x}`;
  const found = [...new Set(factors)].sort((m, n) => m - n);

  return (
    <WidgetFrame
      title={<Tex>{`${polyTex(base)} = 0`}</Tex>}
      hint="x축 위의 점을 끌어 남은 식이 0이 되는 수를 찾아보세요"
      readout={
        <>
          <Readout label={factors.length ? "지금까지" : "좌변"} tone="algebra">
            <Tex>{product}</Tex>
          </Readout>
          {degree >= 2 && (
            <Readout label={`남은 식에 x = ${fmtNum(x)} 대입`} tone={value === 0 ? "good" : "bad"} emphasis={value === 0}>
              <Tex>{texFrac(value)}</Tex>
              {value === 0 && ` → ${lin}${x === 0 ? "가" : josa(Math.abs(x), "이/가").slice(String(Math.abs(x)).length)} 인수`}
            </Readout>
          )}
          {done && (
            <Readout label="방정식의 근" tone="good" emphasis>
              <Tex>{`x = ${[...roots.map((r) => texFrac(r)), rest].filter(Boolean).join(",\\ ")}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <KitButton variant="primary" tone="algebra" disabled={!canDivide} onClick={() => setFactors((fs) => [...fs, x])}>
            남은 식을 {lin}
            {x === 0 ? "로" : josa(Math.abs(x), "으로/로").slice(String(Math.abs(x)).length)} 나누기
          </KitButton>
          <KitButton variant="ghost" disabled={!factors.length} onClick={() => setFactors([])}>
            처음부터
          </KitButton>
        </>
      }
      footer={
        last ? (
          <div className="flex flex-col gap-2">
            <span>
              조립제법: <Tex>{`(${polyTex(last.from)}) \\div ${factorTex(last.r)}`}</Tex>
            </span>
            <div className="overflow-x-auto">
              <table className="border-collapse text-center text-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
                <tbody>
                  <tr>
                    <td className="border-r-2 border-ink-soft px-3 py-1 font-semibold text-strand-algebra">{fmtNum(last.r)}</td>
                    {last.from.map((v, i) => (
                      <td key={i} className="min-w-11 px-2 py-1">
                        {fmtNum(v)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border-r-2 border-ink-soft px-3 py-1" />
                    <td className="border-b-2 border-ink-soft px-2 py-1" />
                    {last.carry.map((v, i) => (
                      <td key={i} className="min-w-11 border-b-2 border-ink-soft px-2 py-1 text-ink-soft">
                        {fmtNum(v)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-1" />
                    {last.sum.map((v, i) => (
                      <td key={i} className={`min-w-11 px-2 py-1 font-semibold ${i === last.sum.length - 1 ? "text-good" : ""}`}>
                        {fmtNum(v)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <span>
              맨 끝의 0이 나머지, 그 앞의 수들이 몫 <Tex>{polyTex(last.sum.slice(0, -1))}</Tex>의 계수예요.
            </span>
          </div>
        ) : (
          "남은 식이 0이 되는 수를 찾으면 그 일차식으로 나눌 수 있어요. 나누는 과정이 여기에 조립제법으로 나타나요."
        )
      }
    >
      <Stage xMin={min} xMax={max} yMin={yMin} yMax={yMax} aspect={0.62} grid={{ step: [1, Math.max(1, Math.round((yMax - yMin) / 12))] }} axes label={`y = ${polyTex(base)}의 그래프`}>
        <FunctionPlot f={f} />
        {found.map((r) => (
          <Point key={r} x={r} y={0} tone="good" radius={6} />
        ))}
        {fx !== 0 && <Segment from={[x, 0]} to={[x, clamp(fx, yMin, yMax)]} tone="soft" weight={2} dashed />}
        {fx >= yMin && fx <= yMax && <Point x={x} y={fx} tone="function" radius={4.5} />}
        <DragPoint
          x={x}
          y={0}
          label="x축 위의 점"
          tone={value === 0 && degree >= 2 ? "good" : "brand"}
          constrain={onHorizontal(0, min, max)}
          snap={(pt) => [roundTo(pt[0], 1), 0]}
          keyStep={1}
          aria={{ now: x, min, max }}
          valueText={(pt) => `x = ${fmtNum(pt[0])}`}
          onChange={(pt) => setX(cleanFloat(pt[0]))}
        />
      </Stage>
    </WidgetFrame>
  );
}
