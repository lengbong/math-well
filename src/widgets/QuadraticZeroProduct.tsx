"use client";
/**
 * 곱이 0이 되는 순간: 이차방정식 (px + q)(rx + s) = 0 의 x를 수직선에서 끌며 해를 찾는다.
 * - 인수분해한 꼴로 보면 두 일차식을 가로·세로로 하는 직사각형이 그려진다. 넓이(= 곱)가 0이 되는 것은
 *   가로나 세로 중 하나가 0이 되어 직사각형이 납작해질 때뿐이다(AB = 0 ⇔ A = 0 또는 B = 0).
 * - 전개한 꼴(ax² + bx + c = 0)로만 보면 하나하나 대입해 볼 수밖에 없다. 토글로 인수분해한 꼴을 볼 수 있다.
 * - 두 인수가 같으면(완전제곱식) 해가 하나뿐인 중근이 된다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  NumberLine,
  NumberLinePoint,
  Readout,
  Rect,
  Segment,
  Label,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  cleanFloat,
  clamp,
  fmtFrac,
  isLocked,
  texFrac,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "곱이 0이 되는 순간",
  description: "x를 끌며 이차방정식에 대입해 보고, 두 일차식의 곱이 0이 되는 때를 직사각형의 넓이로 봐요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - f1, f2: 두 일차식 [p, q] = px + q. 기본 [1, -2], [1, 3] → (x − 2)(x + 3) = 0
 * - x: 처음 x. 기본 0 (해가 아닌 값으로)
 * - min, max: x의 범위. 기본 −6, 6
 * - step: x 한 걸음. 기본 1 (분수 해가 있으면 0.5)
 * - factored: 처음에 인수분해한 꼴로 보일지. 기본 true
 * - lock: ["form"]이면 보기 전환 토글을 숨긴다
 */
type Params = {
  f1?: number[];
  f2?: number[];
  x?: number;
  min?: number;
  max?: number;
  step?: number;
  factored?: boolean;
  lock?: boolean | string[];
};

export interface QuadraticZeroProductState {
  x: number;
  /** 첫째 일차식의 값 */
  A: number;
  /** 둘째 일차식의 값 */
  B: number;
  /** 이차식의 값 = A × B */
  value: number;
  /** 지금 인수분해한 꼴로 보고 있는지 */
  factored: boolean;
  /** 지금까지 찾은 해(작은 것부터) */
  found: number[];
  /** 방정식의 해(서로 다른 것, 작은 것부터) */
  roots: number[];
  allFound: boolean;
}

const pair = (v: unknown, d: [number, number]): [number, number] =>
  Array.isArray(v) && typeof v[0] === "number" && typeof v[1] === "number" && v[0] !== 0 ? [v[0], v[1]] : d;

const isZero = (v: number) => Math.abs(v) < 1e-9;

/** px + q 를 KaTeX로 */
const texLin = ([p, q]: [number, number]) => texPoly([q, p]);

/** px + q 에 x 값을 넣은 모습: 2 × (−1) + 3 */
function texSubLin([p, q]: [number, number], x: number) {
  const xv = texFrac(x);
  const xp = xv.startsWith("-") ? `(${xv})` : xv;
  const head = p === 1 ? xp : p === -1 ? `-${xp}` : `${texFrac(p)} \\times ${xp}`;
  if (q === 0) return head;
  return `${head} ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`;
}

/** ax² + bx + c 에 x 값을 넣은 모습 */
function texSubQuad(a: number, b: number, c: number, x: number) {
  const xv = texFrac(x);
  const xp = xv.startsWith("-") || xv.includes("frac") ? `\\left(${xv}\\right)` : xv;
  const xb = xv.startsWith("-") ? `\\left(${xv}\\right)` : xv;
  const parts: string[] = [];
  const term = (coef: number, body: string, first: boolean) => {
    if (coef === 0) return;
    const mag = Math.abs(coef);
    const t = body === "" ? texFrac(mag) : mag === 1 ? body : `${texFrac(mag)} \\times ${body}`;
    parts.push(first && parts.length === 0 ? (coef < 0 ? `-${t}` : t) : `${coef < 0 ? "-" : "+"} ${t}`);
  };
  term(a, `${xp}^{2}`, true);
  term(b, xb, false);
  term(c, "", false);
  return parts.join(" ") || "0";
}

const texParenF = (v: number) => {
  const t = texFrac(v);
  return t.startsWith("-") ? `\\left(${t}\\right)` : t;
};

export default function QuadraticZeroProduct({ params, onState }: WidgetProps<Params, QuadraticZeroProductState>) {
  const P = withDefaults(params, {
    f1: [1, -2] as number[],
    f2: [1, 3] as number[],
    x: 0,
    min: -6,
    max: 6,
    step: 1,
    factored: true,
    lock: false as boolean | string[],
  });
  const f1 = pair(P.f1, [1, -2]);
  const f2 = pair(P.f2, [1, 3]);
  const min = Math.min(P.min, P.max - 1);
  const max = Math.max(P.max, P.min + 1);
  const step = P.step > 0 ? P.step : 1;
  const a = f1[0] * f2[0];
  const b = f1[0] * f2[1] + f1[1] * f2[0];
  const c = f1[1] * f2[1];
  const r1 = cleanFloat(-f1[1] / f1[0]);
  const r2 = cleanFloat(-f2[1] / f2[0]);
  const roots = isZero(r1 - r2) ? [r1] : [Math.min(r1, r2), Math.max(r1, r2)];

  const [x, setXRaw] = useState(() => clamp(P.x, min, max));
  const [factored, setFactored] = useState(P.factored);
  const [found, setFound] = useState<number[]>([]);

  const A = cleanFloat(f1[0] * x + f1[1]);
  const B = cleanFloat(f2[0] * x + f2[1]);
  const value = cleanFloat(A * B);
  const allFound = roots.every((r) => found.some((f) => isZero(f - r)));
  useReportState(onState, { x, A, B, value, factored, found, roots, allFound });

  const setX = (v: number) => {
    const nx = cleanFloat(clamp(v, min, max));
    setXRaw(nx);
    const nv = (f1[0] * nx + f1[1]) * (f2[0] * nx + f2[1]);
    if (isZero(nv) && !found.some((f) => isZero(f - nx))) setFound([...found, nx].sort((p, q) => p - q));
  };

  const eqFactored = `(${texLin(f1)})${isZero(r1 - r2) && f1[0] === f2[0] && f1[1] === f2[1] ? "^{2}" : `(${texLin(f2)})`} = 0`;
  const eqExpanded = `${texPoly([c, b, a])} = 0`;
  const zero = isZero(value);

  // 직사각형 무대의 범위: x가 움직이는 동안 두 일차식이 가질 수 있는 값
  const ext = Math.max(3, ...[min, max].flatMap((t) => [Math.abs(f1[0] * t + f1[1]), Math.abs(f2[0] * t + f2[1])]));
  const R = Math.ceil(ext) + 1;
  const gridStep = R > 24 ? 5 : R > 12 ? 2 : 1;

  const span = max - min;
  const lineStep = span > 24 ? 5 : span > 14 ? 2 : 1;
  const subdiv = step < 1 && lineStep === 1 ? Math.round(1 / step) : 1;

  return (
    <WidgetFrame
      title={<Tex>{factored ? eqFactored : eqExpanded}</Tex>}
      hint="수직선의 점을 끌어 x를 바꿔 보세요"
      readout={
        <>
          <Readout label={`x = ${fmtFrac(x)}`} tone="algebra">
            <Tex>{factored ? `(${texSubLin(f1, x)})(${texSubLin(f2, x)})` : texSubQuad(a, b, c, x)}</Tex>
          </Readout>
          <Readout tone={zero ? "good" : "ink"} emphasis={zero}>
            <Tex>{factored ? `= ${texParenF(A)} \\times ${texParenF(B)} = ${texFrac(value)}` : `= ${texFrac(value)}`}</Tex>
          </Readout>
          <Readout label="찾은 해" tone={allFound ? "good" : "ink"} emphasis={allFound}>
            {found.length ? <Tex>{found.map((f) => `x = ${texFrac(f)}`).join(",\\ ")}</Tex> : "아직 없어요"}
          </Readout>
          {allFound && (
            <Readout tone="good" emphasis>
              {roots.length === 1 ? "해가 하나뿐이에요(중근)" : "해를 모두 찾았어요"}
            </Readout>
          )}
        </>
      }
      controls={!isLocked(P.lock, "form") && <Toggle label="인수분해한 꼴로 보기" checked={factored} onChange={setFactored} tone="algebra" />}
    >
      {factored && (
        <Stage
          xMin={-R}
          xMax={R}
          yMin={-R}
          yMax={R}
          maxHeight={300}
          grid={{ step: gridStep }}
          axes={{ xLabel: "", yLabel: "", labels: false, origin: false }}
          label={`가로 ${fmtFrac(A)}, 세로 ${fmtFrac(B)}인 직사각형. 곱 ${fmtFrac(value)}`}
        >
          <ProductRect A={A} B={B} value={value} f1={f1} f2={f2} />
        </Stage>
      )}
      <NumberLine
        min={min}
        max={max}
        step={lineStep}
        subdivisions={subdiv}
        above={52}
        label={`x를 고르는 수직선, ${fmtFrac(min)}부터 ${fmtFrac(max)}까지`}
      >
        {found.map((f) => (
          <FoundMark key={f} v={f} />
        ))}
        <NumberLinePoint value={x} onChange={setX} step={step} label="x의 값" tone={zero ? "good" : "algebra"} showValue={(v) => `x = ${fmtFrac(v)}`} />
      </NumberLine>
    </WidgetFrame>
  );
}

/** 찾은 해: 수직선 위 고리 */
function FoundMark({ v }: { v: number }) {
  const s = useStage();
  return <circle cx={s.sx(v)} cy={s.sy(0)} r={11} className="fill-good-soft stroke-good" strokeWidth={2} pointerEvents="none" />;
}

/** 가로 A, 세로 B인 (부호 있는) 직사각형. 곱 = A × B */
function ProductRect({ A, B, value, f1, f2 }: { A: number; B: number; value: number; f1: [number, number]; f2: [number, number] }) {
  const zero = isZero(value);
  return (
    <>
      {!zero && <Rect x={0} y={0} width={A} height={B} tone={value > 0 ? "algebra" : "gold"} fillOpacity={0.22} weight={1} />}
      <Segment from={[0, 0]} to={[A, 0]} tone={isZero(A) ? "good" : "algebra"} weight={5} />
      <Segment from={[0, 0]} to={[0, B]} tone={isZero(B) ? "good" : "data"} weight={5} />
      <Label x={A / 2} y={0} place={B >= 0 ? "s" : "n"} gap={10} tone="algebra" weight="bold" tex={`${texLin(f1)} = ${texFrac(A)}`} />
      <Label x={0} y={B / 2} place={A >= 0 ? "w" : "e"} gap={10} tone="data" weight="bold" tex={`${texLin(f2)} = ${texFrac(B)}`} />
      {zero && <Label x={0} y={0} place="ne" gap={14} tone="good" weight="bold">곱 0</Label>}
    </>
  );
}
