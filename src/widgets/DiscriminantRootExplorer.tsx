"use client";
/**
 * 판별식 탐구(고1): ax² + bx + c = 0의 계수를 바꾸면 판별식 D = b² − 4ac가 수직선 위에서 움직이고,
 * D가 0을 넘는 순간 근이 서로 다른 두 실근 → 중근 → 서로 다른 두 허근으로 바뀐다.
 * graph를 켜면 포물선 y = ax² + bx + c와 x축이 만나는 점의 개수도 함께 본다(꼭짓점을 위아래로 끌면 c가 바뀐다).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  Point,
  Readout,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  gcd,
  isLocked,
  onVertical,
  texFrac,
  texPoly,
  useReportState,
  withDefaults,
} from "@/widgets/kit";
import { sqrtParts } from "./QuadraticSquareCompleter";

export const meta: WidgetMeta = {
  title: "판별식 탐구",
  description: "계수를 바꾸며 판별식 D의 부호에 따라 근이 실근·중근·허근으로 바뀌고, 포물선과 x축이 만나는 점의 수가 달라지는 것을 봐요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - a, b, c: 계수(정수, a ≠ 0). 기본 1, −2, −3
 * - range: 계수의 범위 ±range. 기본 9
 * - lock: true | ["a", "b", "c"]
 * - graph: 포물선 y = ax² + bx + c와 x축을 함께 보인다. 기본 false
 * - formula: 근의 공식에 넣은 계산 줄을 보인다. 기본 true
 * - view: 그래프의 [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 *
 * onState: { a, b, c, D, kind, count, roots }
 *   kind: "real2"(서로 다른 두 실근) | "double"(중근) | "imaginary"(서로 다른 두 허근), count: 서로 다른 실근의 개수
 */
type Params = { a?: number; b?: number; c?: number; range?: number; lock?: boolean | string[]; graph?: boolean; formula?: boolean; view?: [number, number, number, number] };

export interface DiscriminantRootExplorerState {
  a: number;
  b: number;
  c: number;
  D: number;
  kind: "real2" | "double" | "imaginary";
  count: number;
  roots: number[];
}

/** (P ± K√M·[i]) / Dn 을 약분해 KaTeX로 */
function texPM(P: number, K: number, M: number, Dn: number, imag: boolean): string {
  let p = P;
  let d = Dn;
  if (d < 0) {
    p = -p;
    d = -d;
  }
  const g = gcd(gcd(Math.abs(p), K), d) || 1;
  p /= g;
  d /= g;
  const k = K / g;
  const rad = `${k === 1 && (M > 1 || imag) ? "" : k}${M > 1 ? `\\sqrt{${M}}` : ""}${imag ? (M > 1 ? "\\,i" : "i") : ""}`;
  if (p === 0) return d === 1 ? `\\pm ${rad}` : `\\pm \\frac{${rad}}{${d}}`;
  return d === 1 ? `${p} \\pm ${rad}` : `\\frac{${p} \\pm ${rad}}{${d}}`;
}

const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);
const GAUGE = 24;

export default function DiscriminantRootExplorer({ params, onState }: WidgetProps<Params, DiscriminantRootExplorerState>) {
  const P = withDefaults(params, { a: 1, b: -2, c: -3, range: 9, lock: false as boolean | string[], graph: false, formula: true, view: [-6, 6, -6, 6] as number[] });
  const R = clamp(Math.round(P.range), 1, 20);
  const [xMin, xMax, yMin, yMax] = P.view.length === 4 && P.view[1] > P.view[0] && P.view[3] > P.view[2] ? P.view : [-6, 6, -6, 6];
  const [a, setARaw] = useState(() => clamp(Math.round(P.a), -R, R) || 1);
  const [b, setB] = useState(() => clamp(Math.round(P.b), -R, R));
  const [c, setC] = useState(() => clamp(Math.round(P.c), -R, R));
  const setA = (v: number) => setARaw(v === 0 ? (a > 0 ? -1 : 1) : v);
  const lk = (k: string) => isLocked(P.lock, k);

  const D = b * b - 4 * a * c;
  const kind = D > 0 ? "real2" : D === 0 ? "double" : "imaginary";
  const count = D > 0 ? 2 : D === 0 ? 1 : 0;
  const roots = D < 0 ? [] : D === 0 ? [cleanFloat(-b / (2 * a))] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].map(cleanFloat).sort((u, v) => u - v);
  useReportState(onState, { a, b, c, D, kind, count, roots });

  let rootTex: string;
  if (D === 0) rootTex = `x = ${texFrac(-b / (2 * a))}`;
  else if (D > 0) {
    const [k, m] = sqrtParts(D);
    rootTex = m === 1 ? `x = ${texFrac(roots[0])} \\;\\text{또는}\\; x = ${texFrac(roots[1])}` : `x = ${texPM(-b, k, m, 2 * a, false)}`;
  } else {
    const [k, m] = sqrtParts(-D);
    rootTex = `x = ${texPM(-b, k, m, 2 * a, true)}`;
  }
  const kindText = kind === "real2" ? "서로 다른 두 실근" : kind === "double" ? "중근 (서로 같은 두 실근)" : "서로 다른 두 허근";
  const kindTone = kind === "real2" ? "good" : kind === "double" ? "gold" : "bad";
  const meetText = count === 2 ? "서로 다른 두 점에서 만나요" : count === 1 ? "한 점에서 만나요 (접해요)" : "만나지 않아요";

  const f = (x: number) => a * x * x + b * x + c;
  const vx = -b / (2 * a);
  const vy = c - (b * b) / (4 * a);
  const canDrag = P.graph && !lk("c") && vx >= xMin && vx <= xMax;
  const shown = clamp(D, -GAUGE, GAUGE);

  return (
    <WidgetFrame
      title={<Tex>{`${texPoly([c, b, a])} = 0`}</Tex>}
      hint={canDrag ? "계수를 바꾸거나 꼭짓점을 위아래로 끌어 보세요" : "계수를 바꿔 보세요"}
      readout={
        <>
          <Readout label="판별식" tone={kindTone} emphasis>
            <Tex>{`D = ${D}`}</Tex>
          </Readout>
          <Readout label="근" tone={kindTone}>
            {kindText}
          </Readout>
          {P.graph && <Readout label="포물선과 x축">{meetText}</Readout>}
          <Readout>
            <Tex>{rootTex}</Tex>
          </Readout>
        </>
      }
      controls={
        <>
          {!lk("a") && <Stepper label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setA} min={-R} max={R} tone="algebra" />}
          {!lk("b") && <Stepper label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={-R} max={R} tone="algebra" />}
          {!lk("c") && <Stepper label={<Tex>c</Tex>} ariaLabel="c" value={c} onChange={setC} min={-R} max={R} tone="algebra" />}
        </>
      }
      footer={
        P.formula ? (
          <Tex block>{`\\begin{aligned} D &= b^{2} - 4ac \\\\ &= ${par(b)}^{2} - 4 \\times ${par(a)} \\times ${par(c)} = ${D} \\\\ x &= \\frac{${b === 0 ? "" : `${-b} `}\\pm \\sqrt{${D}}}{${2 * a}} \\end{aligned}`}</Tex>
        ) : undefined
      }
    >
      {P.graph && (
        <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={380} label={`포물선 y = ${texPoly([c, b, a])}과 x축. ${meetText}`}>
          <FunctionPlot f={f} />
          {roots.map((r) => (r >= xMin && r <= xMax ? <Point key={r} x={r} y={0} tone={kindTone} radius={6} /> : null))}
          {canDrag && (
            <DragPoint
              x={vx}
              y={clamp(vy, yMin, yMax)}
              label="포물선의 꼭짓점"
              tone="function"
              constrain={onVertical(vx)}
              clampToStage={false}
              keyStep={1}
              valueText={() => `c는 ${c}, 꼭짓점의 y좌표는 ${cleanFloat(vy)}`}
              aria={{ now: c, min: -R, max: R }}
              onChange={([, y]) => {
                const next = clamp(Math.round(y + (b * b) / (4 * a)), -R, R);
                if (next !== c) setC(next);
              }}
            />
          )}
        </Stage>
      )}
      <NumberLine min={-GAUGE} max={GAUGE} step={8} labels="none" above={44} below={34} label={`판별식 D의 값 ${D}`}>
        <NumberLineInterval from={-Infinity} to={0} includeTo={false} tone="bad" />
        <NumberLineInterval from={0} to={Infinity} includeFrom={false} tone="good" />
        <Label x={-GAUGE / 2} y={-8} place="s" tone="bad" size={12}>
          D &lt; 0 허근
        </Label>
        <Label x={0} y={-8} place="s" tone="gold" size={12}>
          0
        </Label>
        <Label x={GAUGE / 2} y={-8} place="s" tone="good" size={12}>
          D &gt; 0 실근
        </Label>
        <NumberLinePoint value={shown} label="판별식 D" tone={kindTone} showValue={() => `D = ${D}${Math.abs(D) > GAUGE ? (D > 0 ? " →" : " ←") : ""}`.replace("-", "−")} />
      </NumberLine>
    </WidgetFrame>
  );
}
