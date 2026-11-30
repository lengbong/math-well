"use client";
/**
 * 기울기 따라 그리기(고3 미적분Ⅱ, 삼각함수의 미분).
 * y = sin x(또는 cos x) 위의 점 P를 옮기면 그 점의 접선(주황)과 기울기가 보이고,
 * 같은 x 위에 '기울기 점'(분홍)이 찍힌다. x·y 눈금 한 칸의 길이가 같아(equalScale) 기울기 1인 접선이 45°로 보인다. 여러 곳에 찍어 보면 분홍 점들이 cos x(또는 −sin x)의 그래프를 이룬다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { DragPoint, FunctionPlot, Label, Point, Readout, Segment, Stage, Tex, Toggle, WidgetFrame, clamp, fmtNum, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "기울기 따라 그리기",
  description: "sin x, cos x 그래프 위의 점에서 접선의 기울기를 점으로 찍어, 기울기들이 이루는 그래프(도함수)를 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - fn: "sin" | "cos". 기본 "sin"
 * - k: 처음 P의 위치(π/12의 몇 배, 0~24). 기본 2(= π/6)
 * - showD: 도함수 그래프를 처음부터 겹쳐 보일지. 기본 false
 * - toggle: '도함수 겹쳐 보기' 스위치를 둘지. 기본 true
 * - trail: 기울기 점을 남길지. 기본 true
 *
 * onState: { fn, k, deg, px, py, slope, dots, showD }   px = kπ/12, dots = 지금까지 찍힌 서로 다른 기울기 점 수
 */
type Params = { fn?: string; k?: number; showD?: boolean; toggle?: boolean; trail?: boolean };
export interface H3FuncDerivSlopeTracerState {
  fn: string;
  k: number;
  deg: number;
  px: number;
  py: number;
  slope: number;
  dots: number;
  showD: boolean;
}

const STEP = Math.PI / 12;
const r4 = (v: number) => {
  const r = Math.round(v * 1e4) / 1e4;
  return r === 0 ? 0 : r; // −0 없애기
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** kπ/12 를 KaTeX로 */
export function piTex(k: number): string {
  if (k === 0) return "0";
  const g = gcd(Math.abs(k), 12);
  const n = k / g, d = 12 / g;
  const num = n === 1 ? "\\pi" : `${n}\\pi`;
  return d === 1 ? num : `\\frac{${num}}{${d}}`;
}

export default function H3FuncDerivSlopeTracer({ params, onState }: WidgetProps<Params, H3FuncDerivSlopeTracerState>) {
  const p = withDefaults(params, { fn: "sin" as string, k: 2, showD: false, toggle: true, trail: true });
  const fn = p.fn === "cos" ? "cos" : "sin";
  const f = fn === "sin" ? Math.sin : Math.cos;
  const df = fn === "sin" ? Math.cos : (x: number) => -Math.sin(x);
  const [k, setK] = useState(() => clamp(Math.round(p.k), 0, 24));
  const [seen, setSeen] = useState<number[]>(() => [clamp(Math.round(p.k), 0, 24)]);
  const [showD, setShowD] = useState(p.showD);
  const px = k * STEP;
  const py = f(px);
  const m = df(px);
  useReportState(onState, { fn, k, deg: k * 15, px: r4(px), py: r4(py), slope: r4(m), dots: seen.length, showD });

  const move = (x: number) => {
    const nk = clamp(Math.round(x / STEP), 0, 24);
    setK(nk);
    if (p.trail) setSeen((s) => (s.includes(nk) ? s : [...s, nk]));
  };

  // 접선: P에서 가로로 ±0.8만큼
  const h = 0.8;
  const dTex = fn === "sin" ? "\\cos x" : "-\\sin x";
  // 도함수 곡선의 이름표: 꼭대기·바닥 중 P(와 '기울기' 글자)에서 먼 곳에 단다
  const dLab: { x: number; place: "n" | "s" | "nw" } =
    fn === "sin"
      ? Math.abs(px - Math.PI) < 1
        ? { x: 2 * Math.PI, place: "nw" }
        : { x: Math.PI, place: "s" }
      : Math.abs(px - 1.5 * Math.PI) < 1
        ? { x: Math.PI / 2, place: "s" }
        : { x: 1.5 * Math.PI, place: "n" };
  return (
    <WidgetFrame
      hint="점 P(●)를 곡선을 따라 여러 곳으로 옮겨 보세요. 분홍 기울기 점들이 어떤 모양을 이루나요?"
      readout={
        <>
          <Readout tone="function">
            <Tex>{`y = \\${fn} x`}</Tex>
          </Readout>
          <Readout label="P의 x좌표">
            <Tex>{`${piTex(k)}\\ (${k * 15}^\\circ)`}</Tex>
          </Readout>
          <Readout label="접선의 기울기" tone="data" emphasis>
            {fmtNum(m, { digits: 3 })}
          </Readout>
          {p.trail && <Readout label="찍은 기울기 점">{`${seen.length}개`}</Readout>}
        </>
      }
      controls={p.toggle && <Toggle label="기울기 점을 이은 곡선 보기" checked={showD} onChange={setShowD} tone="data" />}
    >
      <Stage
        xMin={-0.35}
        xMax={2 * Math.PI + 0.35}
        yMin={-1.7}
        yMax={1.7}
        grid={{ step: [Math.PI / 4, 0.5] }}
        axes={{ step: [Math.PI / 2, 1], format: (v, ax) => (ax === "x" ? fmtPi(v) : fmtNum(v)) }}
        label={`y = ${fn} x 그래프. 점 P의 x좌표 ${k * 15}도, 접선의 기울기 ${fmtNum(m, { digits: 3 })}`}
      >
        {showD && <FunctionPlot f={df} domain={[0, 2 * Math.PI]} tone="data" weight={2} dashed />}
        <FunctionPlot f={f} domain={[0, 2 * Math.PI]} />
        {p.trail && seen.map((j) => <Point key={j} x={j * STEP} y={df(j * STEP)} tone="data" radius={3.5} />)}
        {/* P와 기울기 점을 잇는 세로 점선 */}
        <Segment from={[px, py]} to={[px, m]} tone="faint" weight={1} dashed />
        <Segment from={[px - h, py - m * h]} to={[px + h, py + m * h]} tone="gold" weight={3} />
        <Point x={px} y={m} tone="data" radius={6} />
        <Label x={px} y={m} place={px < 0.7 ? (m > py ? "ne" : "se") : m > py ? "n" : "s"} tone="data" weight="bold">
          기울기
        </Label>
        {showD && <Label x={dLab.x} y={df(dLab.x)} place={dLab.place} tone="data" tex={`y = ${dTex}`} />}
        <DragPoint
          x={px}
          y={py}
          label="곡선 위의 점 P"
          tone="function"
          snap={(q) => {
            const x = clamp(Math.round(q[0] / STEP), 0, 24) * STEP;
            return [x, f(x)];
          }}
          keyStep={STEP}
          aria={{ now: k * 15, min: 0, max: 360 }}
          valueText={() => `P의 x좌표 ${k * 15}도, 접선의 기울기 ${fmtNum(m, { digits: 3 })}`}
          bubble={() => `기울기 ${fmtNum(m, { digits: 2 })}`}
          onChange={([x]) => move(x)}
        />
      </Stage>
    </WidgetFrame>
  );
}

/** x축 눈금: π/2의 배수 */
function fmtPi(v: number): string {
  const q = Math.round(v / (Math.PI / 2));
  if (Math.abs(v - (q * Math.PI) / 2) > 1e-6) return "";
  if (q === 0) return "";
  if (q === 1) return "π/2";
  if (q === 2) return "π";
  if (q === 3) return "3π/2";
  if (q === 4) return "2π";
  return q < 0 ? "" : `${q}π/2`;
}
