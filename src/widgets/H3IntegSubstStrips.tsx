"use client";
/**
 * 막대 옮겨 심기(고3 치환적분법).
 * 그림 언어: 왼쪽 x 밭의 막대(높이 f(g(x))·g′(x), 폭 Δx)를 오른쪽 t 밭으로 옮겨 심으면(t = g(x))
 * 폭은 g′(x)배로 늘거나 줄고(Δt ≈ g′(x)Δx) 높이는 f(t)가 된다. 높이에 미리 곱해 둔 g′(x)가 폭의 변화를 갚아서 넓이가 같다.
 * 색: 파랑 = 적분할 함수(막대), 보라(algebra) = 속 함수 t = g(x), 주황 = 골라 본 막대 한 개.
 * 'g′(x) 빼먹기'를 켜면 왼쪽 높이에서 g′(x)를 빼 버려 넓이가 어긋나는 것을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Readout,
  Rect,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "막대 옮겨 심기",
  description: "x 밭의 가는 막대를 t = g(x) 밭으로 옮겨 심어요. 폭이 g′(x)배가 되는 만큼 높이에 g′(x)가 곱해져 있어서 넓이가 같아요.",
  strand: "function",
  lab: true,
};

type PresetKey = "lin" | "sq" | "sin";

interface Preset {
  a: number;
  b: number;
  g: (x: number) => number;
  dg: (x: number) => number;
  f: (t: number) => number;
  /** 정확한 넓이 ∫_{g(a)}^{g(b)} f(t) dt */
  exact: number;
  hTex: string;
  hForgetTex: string;
  gTex: string;
  fTex: string;
  aTex: string;
  bTex: string;
  gaTex: string;
  gbTex: string;
  yMaxL: number;
  yMaxR: number;
}

const PRESETS: Record<PresetKey, Preset> = {
  lin: {
    a: 0,
    b: 1,
    g: (x) => 2 * x + 1,
    dg: () => 2,
    f: (t) => 1 / (t * t),
    exact: 2 / 3,
    hTex: "\\frac{1}{(2x+1)^{2}}\\cdot 2",
    hForgetTex: "\\frac{1}{(2x+1)^{2}}",
    gTex: "t = 2x + 1",
    fTex: "\\frac{1}{t^{2}}",
    aTex: "0",
    bTex: "1",
    gaTex: "1",
    gbTex: "3",
    yMaxL: 2.3,
    yMaxR: 1.15,
  },
  sq: {
    a: 0,
    b: Math.sqrt(Math.PI / 2),
    g: (x) => x * x,
    dg: (x) => 2 * x,
    f: (t) => Math.cos(t),
    exact: 1,
    hTex: "\\cos(x^{2})\\cdot 2x",
    hForgetTex: "\\cos(x^{2})",
    gTex: "t = x^{2}",
    fTex: "\\cos t",
    aTex: "0",
    bTex: "\\sqrt{\\pi/2}",
    gaTex: "0",
    gbTex: "\\frac{\\pi}{2}",
    yMaxL: 1.5,
    yMaxR: 1.15,
  },
  sin: {
    a: 0,
    b: Math.PI / 2,
    g: (x) => Math.sin(x),
    dg: (x) => Math.cos(x),
    f: (t) => t,
    exact: 0.5,
    hTex: "\\sin x\\cdot\\cos x",
    hForgetTex: "\\sin x",
    gTex: "t = \\sin x",
    fTex: "t",
    aTex: "0",
    bTex: "\\frac{\\pi}{2}",
    gaTex: "0",
    gbTex: "1",
    yMaxL: 1.15,
    yMaxR: 1.15,
  },
};

/**
 * params
 * - preset: "lin"(t = 2x + 1, f(t) = 1/t²) | "sq"(t = x², f(t) = cos t) | "sin"(t = sin x, f(t) = t). 기본 "lin"
 * - n: 처음 막대 수(1~24). 기본 4
 * - k: 처음 골라 본 막대(1부터). 기본 1
 * - forgetToggle: 'g′(x) 빼먹기' 스위치를 둘지. 기본 false
 *
 * onState: { preset, n, k, forget, leftK, rightK, leftSum, rightSum, exact, close }
 *   leftK/rightK = 골라 본 막대의 넓이(왼쪽/오른쪽), leftSum/rightSum = 막대 넓이의 합, exact = 정확한 넓이,
 *   close = |leftSum − exact| < 0.01
 */
type Params = { preset?: string; n?: number; k?: number; forgetToggle?: boolean };

export interface H3IntegSubstStripsState {
  preset: string;
  n: number;
  k: number;
  forget: boolean;
  leftK: number;
  rightK: number;
  leftSum: number;
  rightSum: number;
  exact: number;
  close: boolean;
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4;

export default function H3IntegSubstStrips({ params, onState }: WidgetProps<Params, H3IntegSubstStripsState>) {
  const p = withDefaults(params, { preset: "lin" as string, n: 4, k: 1, forgetToggle: false });
  const key: PresetKey = (p.preset in PRESETS ? p.preset : "lin") as PresetKey;
  const P = PRESETS[key];
  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, 24));
  const [kRaw, setK] = useState(() => Math.max(1, Math.round(p.k)));
  const [forget, setForget] = useState(false);
  const k = clamp(kRaw, 1, n);

  const dx = (P.b - P.a) / n;
  const h = (x: number) => (forget ? P.f(P.g(x)) : P.f(P.g(x)) * P.dg(x));
  const strips = Array.from({ length: n }, (_, i) => {
    const x0 = P.a + i * dx, x1 = x0 + dx, m = (x0 + x1) / 2;
    const t0 = P.g(x0), t1 = P.g(x1);
    const hl = h(m), hr = P.f(P.g(m));
    return { x0, x1, t0, t1, hl, hr, al: hl * dx, ar: hr * (t1 - t0) };
  });
  const leftSum = strips.reduce((s, q) => s + q.al, 0);
  const rightSum = strips.reduce((s, q) => s + q.ar, 0);
  const sel = strips[k - 1];

  useReportState(onState, {
    preset: key,
    n,
    k,
    forget,
    leftK: r4(sel.al),
    rightK: r4(sel.ar),
    leftSum: r4(leftSum),
    rightSum: r4(rightSum),
    exact: r4(P.exact),
    close: Math.abs(leftSum - P.exact) < 0.01,
  });

  const ga = P.g(P.a), gb = P.g(P.b);
  const padL = (P.b - P.a) * 0.12, padR = (gb - ga) * 0.12;

  return (
    <WidgetFrame
      hint="막대 수와 골라 볼 막대를 바꿔 보세요. 주황 막대가 오른쪽 어디로 옮겨 가나요?"
      readout={
        <>
          <Readout label="주황 막대 넓이(x 밭)" tone="function">
            {fmtNum(sel.al, { digits: 3 })}
          </Readout>
          <Readout label="옮겨 심은 넓이(t 밭)" tone="algebra">
            {fmtNum(sel.ar, { digits: 3 })}
          </Readout>
          <Readout label="x 밭 막대 넓이의 합" tone="function">
            {fmtNum(leftSum, { digits: 3 })}
          </Readout>
          <Readout label="t 밭의 정확한 넓이" tone="algebra">
            {fmtNum(P.exact, { digits: 3 })}
          </Readout>
          {forget && (
            <Readout tone="bad" emphasis>
              g′(x)를 빼먹으니 넓이가 안 맞아요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label="막대 수" value={n} onChange={(v) => setN(clamp(Math.round(v), 1, 24))} min={1} max={24} step={1} tone="function" />
          <Slider label="골라 볼 막대" value={k} onChange={(v) => setK(Math.round(v))} min={1} max={n} step={1} tone="gold" disabled={n === 1} />
          {p.forgetToggle && <Toggle label="g′(x) 빼먹기" checked={forget} onChange={setForget} tone="bad" />}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-1 text-sm text-ink-soft">
            x 밭: <Tex>{`y = ${forget ? P.hForgetTex : P.hTex}`}</Tex>
          </p>
          <Stage xMin={P.a - padL} xMax={P.b + padL} yMin={-0.12 * P.yMaxL} yMax={P.yMaxL} aspect={0.72} grid axes={{ xLabel: "x", yLabel: "" }} label="x 밭: 적분할 함수 아래를 막대로 자른 그림">
            {strips.map((q, i) => (
              <Rect key={i} x={q.x0} y={0} width={q.x1 - q.x0} height={q.hl} tone={i === k - 1 ? "gold" : "function"} fillTone={i === k - 1 ? "gold" : "function"} fillOpacity={i === k - 1 ? 0.55 : 0.22} />
            ))}
            <FunctionPlot f={h} domain={[P.a, P.b]} tone={forget ? "bad" : "function"} />
            <Label x={P.a} y={0} place="sw" tex={P.aTex} />
            <Label x={P.b} y={0} place="se" tex={P.bTex} />
          </Stage>
        </div>
        <div className="min-w-0">
          <p className="mb-1 text-sm text-ink-soft">
            t 밭(<Tex>{P.gTex}</Tex>): <Tex>{`y = ${P.fTex}`}</Tex>
          </p>
          <Stage xMin={ga - padR} xMax={gb + padR} yMin={-0.12 * P.yMaxR} yMax={P.yMaxR} aspect={0.72} grid axes={{ xLabel: "t", yLabel: "" }} label="t 밭: 옮겨 심은 막대와 f(t)의 그래프">
            {strips.map((q, i) => (
              <Rect key={i} x={q.t0} y={0} width={q.t1 - q.t0} height={q.hr} tone={i === k - 1 ? "gold" : "algebra"} fillTone={i === k - 1 ? "gold" : "algebra"} fillOpacity={i === k - 1 ? 0.55 : 0.22} />
            ))}
            <FunctionPlot f={P.f} domain={[ga, gb]} tone="algebra" />
            <Label x={ga} y={0} place="sw" tex={P.gaTex} />
            <Label x={gb} y={0} place="se" tex={P.gbTex} />
          </Stage>
        </div>
      </div>
    </WidgetFrame>
  );
}
