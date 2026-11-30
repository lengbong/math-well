"use client";
/**
 * 정적분과 급수(고3, 미적분II). "넓이 = 잘게 자른 막대 넓이의 합".
 * - 곡선 y = f(x) 아래, a ≤ x ≤ b를 n등분해 초록 막대를 세운다. 막대 폭 Δx = (b − a)/n(청록),
 *   높이는 막대 오른쪽 끝(또는 왼쪽 끝)의 함숫값 f(x_k)(주황).
 * - 막대가 곡선 위로 삐져나온 조각은 빨강, 막대가 못 채운 부분은 파란 바탕(실제 넓이)으로 보인다.
 * - tower: 오른쪽 끝 막대가 왼쪽 끝 막대보다 더 가진 빨간 조각들을 오른쪽에 한 줄로 쌓는다.
 *   쌓은 기둥은 폭 Δx, 높이 f(b) − f(a)라서 두 합의 차이 = (f(b) − f(a))Δx → 0 이 눈에 보인다.
 * - 값 표시줄의 Σ 식은 주황 f(x_k)와 청록 Δx를 같은 색으로 칠해 그림과 잇는다.
 *
 * 다른 H3IntegUse 위젯이 함수 목록(INTEG_FNS)과 식 만들기 도우미를 가져다 쓴다.
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FillBetween,
  FunctionPlot,
  Label,
  Readout,
  Rect,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  roundTo,
  texFrac,
  toFraction,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import type { Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "막대로 넓이 어림하기",
  description: "곡선 아래를 n개의 막대로 잘라 넓이의 합을 구하고, n을 늘리면 그 합이 정적분 값에 다가가는 것을 봐요.",
  strand: "function",
  lab: true,
};

/* ───────── 함수 목록(다른 H3IntegUse 위젯과 함께 씀) ───────── */

export type IntegFnKey = "x" | "x2" | "x3" | "sqrt" | "recip";

export interface IntegFn {
  f: (x: number) => number;
  /** 부정적분 하나(정적분 값 = F(b) − F(a)) */
  F: (x: number) => number;
  /** f(x)의 KaTeX */
  tex: string;
  /** f(□)의 KaTeX: □ 자리에 arg를 넣는다 */
  at: (arg: string, simple: boolean) => string;
  /** 정의역 아래 끝(포함) */
  min: number;
  /** 정의역 아래 끝을 포함하지 않으면 true(1/x) */
  open?: boolean;
}

export const INTEG_FNS: Record<IntegFnKey, IntegFn> = {
  x: { f: (x) => x, F: (x) => (x * x) / 2, tex: "x", at: (g, simple) => (simple ? g : `\\left(${g}\\right)`), min: -Infinity },
  x2: { f: (x) => x * x, F: (x) => (x * x * x) / 3, tex: "x^{2}", at: (g) => `\\left(${g}\\right)^{2}`, min: -Infinity },
  x3: { f: (x) => x * x * x, F: (x) => (x * x * x * x) / 4, tex: "x^{3}", at: (g) => `\\left(${g}\\right)^{3}`, min: -Infinity },
  sqrt: { f: (x) => (x >= 0 ? Math.sqrt(x) : NaN), F: (x) => (2 / 3) * Math.pow(Math.max(x, 0), 1.5), tex: "\\sqrt{x}", at: (g) => `\\sqrt{${g}}`, min: 0 },
  recip: { f: (x) => (x > 0 ? 1 / x : NaN), F: (x) => Math.log(x), tex: "\\frac{1}{x}", at: (g) => `\\frac{1}{${g}}`, min: 0, open: true },
};

export const fnOf = (k: string): IntegFn => INTEG_FNS[(k in INTEG_FNS ? k : "x2") as IntegFnKey];

/** 분수 p/q의 분자·분모(정수) */
function pq(x: number): [number, number] {
  const r = toFraction(x, 60);
  return [r.n, r.d];
}

/**
 * x_k = a + (b − a)·k/n 의 KaTeX. kTex는 "k" 또는 "(k-1)".
 * 예: a = 0, w = 1 → \frac{k}{n},  a = 1, w = 2 → 1 + \frac{2k}{n}
 */
export function xkTex(a: number, w: number, kTex = "k"): { tex: string; simple: boolean } {
  const [p, q] = pq(w);
  const top = p === 1 ? kTex : `${p}${kTex}`;
  const frac = `\\frac{${top}}{${q === 1 ? "" : q}n}`;
  if (Math.abs(a) < 1e-12) return { tex: frac, simple: true };
  return { tex: `${texFrac(a)} + ${frac}`, simple: false };
}

/** Δx = (b − a)/n 의 KaTeX */
export function dxTex(w: number): string {
  const [p, q] = pq(w);
  return `\\frac{${p}}{${q === 1 ? "" : q}n}`;
}

/** 수 하나를 KaTeX로(정수·분수면 분수, 아니면 소수) */
export function texNice(x: number): string {
  const r = toFraction(x, 60);
  return r.exact ? texFrac(x) : fmtNum(x, { digits: 4 }).replace("−", "-");
}

/** 글자색을 입힌 KaTeX 조각 */
export function ColorTex({ t, children }: { t: Tone; children: string }) {
  return (
    <span className={tone(t).text}>
      <Tex>{children}</Tex>
    </span>
  );
}

/** Σ f(x_k)Δx 를 주황 f(x_k), 청록 Δx로 칠한 식 */
export function SigmaFormula({
  fn,
  a,
  b,
  rule = "right",
  lim = false,
  n,
  widthFirst = false,
}: {
  fn: IntegFn;
  a: number;
  b: number;
  rule?: string;
  lim?: boolean;
  n?: number;
  /** true면 교과서 급수처럼 청록 폭을 앞에 쓴다: Σ (2/n)·f(…) */
  widthFirst?: boolean;
}): ReactNode {
  const w = cleanFloat(b - a);
  const xk = xkTex(a, w, rule === "left" ? "(k-1)" : "k");
  const head = `${lim ? "\\lim_{n\\to\\infty}" : ""}\\sum_{k=1}^{${n ?? "n"}}`;
  const width = <ColorTex t="brand">{dxTex(w)}</ColorTex>;
  const height = <ColorTex t="gold">{fn.at(xk.tex, xk.simple)}</ColorTex>;
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{head}</Tex>
      {widthFirst ? (
        <>
          {width}
          {height}
        </>
      ) : (
        <>
          {height}
          <Tex>{"\\times"}</Tex>
          {width}
        </>
      )}
    </span>
  );
}

/** 막대 하나: 곡선 아래 부분(초록), 곡선 위로 삐져나온 조각(빨강), 못 채운 곳(파랑), 테두리 */
export function BarPiece({ f, xl, xr, h, thin = false, gap = true }: { f: (x: number) => number; xl: number; xr: number; h: number; thin?: boolean; gap?: boolean }) {
  const under = (x: number) => Math.max(0, Math.min(f(x), h));
  return (
    <>
      <FillBetween f={under} from={xl} to={xr} tone="geometry" opacity={0.34} pxStep={1} />
      <FillBetween f={h} g={(x) => Math.min(f(x), h)} from={xl} to={xr} tone={gap ? "bad" : "geometry"} opacity={gap ? 0.55 : 0.34} pxStep={1} />
      <FillBetween f={(x) => Math.max(f(x), h)} g={h} from={xl} to={xr} tone="function" opacity={0.22} pxStep={1} />
      <Rect x={xl} y={0} width={xr - xl} height={h} tone="geometry" fillOpacity={0} weight={thin ? 0.5 : 1.25} />
    </>
  );
}

/* ───────── 위젯 ───────── */

/**
 * params
 * - fn: "x" | "x2" | "x3" | "sqrt" | "recip". 기본 "x2"
 * - a, b: 구간. 기본 0, 1
 * - n: 막대 개수(처음). 기본 4 / nMax: 기본 50
 * - rule: "right" | "left". 기본 "right"
 * - lock: true | ["n", "rule", "a", "b"]. 기본 ["a", "b"]
 * - abStep: a·b 슬라이더 간격(기본 0.5) / abRange: [min, max](기본 [0, 3])
 * - showExact: 실제 넓이(정적분 값)와 차이를 보여 준다. 기본 true
 * - showSigma: Σ 식을 보여 준다. 기본 true
 * - showGap: 삐져나온 조각을 빨강으로. 기본 true
 * - tower: 오른쪽 끝 합 − 왼쪽 끝 합의 조각을 오른쪽에 쌓는다. 기본 false
 * - view: [xMin, xMax, yMin, yMax]. 기본은 구간에 맞춰 자동
 *
 * onState: { fn, a, b, n, rule, sum, left, right, exact, gap }
 *   sum: 지금 규칙의 막대 넓이 합, gap = sum − exact
 */
type Params = {
  fn?: string;
  a?: number;
  b?: number;
  n?: number;
  nMax?: number;
  rule?: string;
  lock?: boolean | string[];
  abStep?: number;
  abRange?: number[];
  showExact?: boolean;
  showSigma?: boolean;
  showGap?: boolean;
  tower?: boolean;
  view?: number[];
};

export interface H3IntegUseStripSumState {
  fn: string;
  a: number;
  b: number;
  n: number;
  rule: string;
  sum: number;
  left: number;
  right: number;
  exact: number;
  gap: number;
}

/** 오른쪽 끝(또는 왼쪽 끝) 막대 넓이의 합 */
export function stripSum(f: (x: number) => number, a: number, b: number, n: number, rule: string): number {
  const dx = (b - a) / n;
  let s = 0;
  for (let k = 1; k <= n; k++) s += f(a + (rule === "left" ? k - 1 : k) * dx) * dx;
  return s;
}

export default function H3IntegUseStripSum({ params, onState }: WidgetProps<Params, H3IntegUseStripSumState>) {
  const p = withDefaults(params, {
    fn: "x2",
    a: 0,
    b: 1,
    n: 4,
    nMax: 50,
    rule: "right",
    lock: ["a", "b"] as boolean | string[],
    abStep: 0.5,
    abRange: [0, 3] as number[],
    showExact: true,
    showSigma: true,
    showGap: true,
    tower: false,
    view: undefined as number[] | undefined,
  });
  const fnKey = p.fn in INTEG_FNS ? p.fn : "x2";
  const F = fnOf(fnKey);
  const lk = (k: string) => isLocked(p.lock, k);
  const nMax = Math.max(1, Math.round(p.nMax));
  const abR = p.abRange.length === 2 && p.abRange[1] > p.abRange[0] ? p.abRange : [0, 3];
  const st = p.abStep > 0 ? p.abStep : 0.5;
  const lowA = F.open ? Math.max(abR[0], F.min + st) : Math.max(abR[0], F.min);

  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, nMax));
  const [rule, setRule] = useState<"right" | "left">(p.tower ? "right" : p.rule === "left" ? "left" : "right");
  const [a, setA] = useState(() => cleanFloat(clamp(roundTo(p.a, st, 0), lowA, abR[1] - st)));
  const [b, setB] = useState(() => {
    const a0 = cleanFloat(clamp(roundTo(p.a, st, 0), lowA, abR[1] - st));
    return cleanFloat(clamp(roundTo(p.b, st, 0), a0 + st, abR[1]));
  });

  const f = F.f;
  const dx = (b - a) / n;
  const left = stripSum(f, a, b, n, "left");
  const right = stripSum(f, a, b, n, "right");
  const sum = rule === "left" ? left : right;
  const exact = F.F(b) - F.F(a);
  const r4 = (v: number) => Math.round(v * 1e6) / 1e6;
  useReportState(onState, { fn: fnKey, a, b, n, rule, sum: r4(sum), left: r4(left), right: r4(right), exact: r4(exact), gap: r4(sum - exact) });

  // 보기 범위: 구간에 맞춰(슬라이더로 a·b를 바꿀 수 있으면 그 범위 전체)
  const xa = lk("a") ? a : lowA;
  const xb = lk("b") ? b : abR[1];
  const span = xb - xa;
  let fMax = 0;
  let fMin = 0;
  for (let i = 0; i <= 60; i++) {
    const v = f(xa + (span * i) / 60);
    if (Number.isFinite(v)) {
      fMax = Math.max(fMax, v);
      fMin = Math.min(fMin, v);
    }
  }
  const towerRoom = p.tower ? span * 0.25 + span : 0;
  const auto = [Math.min(0, xa) - span * 0.12, xb + span * 0.12 + towerRoom, fMin - (fMax - fMin) * 0.12, fMax + (fMax - fMin) * 0.14];
  const [xMin, xMax, yMin, yMax] = p.view && p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : auto;

  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const xl = (k: number) => a + (k - 1) * dx;
  const xr = (k: number) => a + k * dx;
  const samp = (k: number) => (rule === "left" ? xl(k) : xr(k));
  const thin = n > 30;
  const mark = n <= 12; // 막대 하나에 폭·높이 표시
  const km = n; // 표시할 막대: 마지막 막대
  const towerX = b + span * 0.25;

  return (
    <WidgetFrame
      hint={p.tower ? "막대 개수를 늘리며 오른쪽에 쌓인 빨간 기둥을 보세요" : "막대 개수 n을 바꿔 보세요"}
      readout={
        <>
          <Readout label="막대 개수">
            <Tex>{`n = ${n}`}</Tex>
          </Readout>
          <Readout label="막대 폭" tone="brand">
            <Tex>{`\\Delta x = ${texNice(dx)}`}</Tex>
          </Readout>
          {p.tower ? (
            <>
              <Readout label="오른쪽 끝 막대 합" tone="geometry" emphasis>
                {fmtNum(right, { digits: 4 })}
              </Readout>
              <Readout label="왼쪽 끝 막대 합" tone="geometry">
                {fmtNum(left, { digits: 4 })}
              </Readout>
              <Readout label="차이(빨간 기둥)" tone="bad" emphasis>
                {fmtNum(right - left, { digits: 4 })}
              </Readout>
            </>
          ) : (
            <Readout label="막대 넓이의 합" tone="geometry" emphasis>
              {fmtNum(sum, { digits: 4 })}
            </Readout>
          )}
          {p.showExact && (
            <Readout label="실제 넓이" tone="function">
              <Tex>{`\\int_{${texFrac(a)}}^{${texFrac(b)}} ${F.tex}\\,dx = ${texNice(exact)}`}</Tex>
            </Readout>
          )}
          {p.showExact && !p.tower && (
            <Readout label="막대 합 − 실제 넓이" tone="bad">
              {fmtNum(sum - exact, { digits: 4 })}
            </Readout>
          )}
          {p.showSigma && (
            <Readout label="Σ로 쓴 막대 합">
              <SigmaFormula fn={F} a={a} b={b} rule={rule} />
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lk("n") && <Slider label="막대 개수 n" value={n} onChange={(v) => setN(Math.round(v))} min={1} max={nMax} step={1} tone="geometry" />}
          {!lk("rule") && !p.tower && (
            <Segmented
              label="막대 높이를 재는 곳"
              value={rule}
              onChange={(v) => setRule(v)}
              options={[
                { value: "right", label: "오른쪽 끝" },
                { value: "left", label: "왼쪽 끝" },
              ]}
            />
          )}
          {!lk("a") && (
            <Slider label="왼쪽 끝 a" value={a} onChange={(v) => setA(cleanFloat(Math.min(v, b - st)))} min={lowA} max={abR[1] - st} step={st} tone="algebra" format={(v) => fmtNum(v)} />
          )}
          {!lk("b") && (
            <Slider label="오른쪽 끝 b" value={b} onChange={(v) => setB(cleanFloat(Math.max(v, a + st)))} min={lowA + st} max={abR[1]} step={st} tone="algebra" format={(v) => fmtNum(v)} />
          )}
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.62}
        grid
        axes
        label={`곡선 y = ${F.tex.replace(/[\\{}]/g, "")} 아래를 ${n}개의 막대로 자른 그림. 막대 넓이의 합 ${fmtNum(sum, { digits: 4 })}`}
      >
        {/* 실제 넓이(곡선 아래 a ~ b): 옅은 파란 바탕 */}
        <FillBetween f={(x) => Math.max(f(x), 0)} from={a} to={b} tone="function" opacity={0.1} pxStep={1} />
        {/* 막대: 곡선 아래 = 초록, 곡선 위로 삐져나온 조각 = 빨강, 막대가 못 채운 곳 = 파랑 */}
        {!p.tower && ks.map((k) => <BarPiece key={k} f={f} xl={xl(k)} xr={xr(k)} h={f(samp(k))} thin={thin} gap={p.showGap} />)}
        {/* tower: 왼쪽 끝 막대(초록) + 오른쪽 끝 막대가 더 가진 조각(빨강), 그 조각을 오른쪽에 쌓기 */}
        {p.tower &&
          ks.map((k) => {
            const lo = f(xl(k));
            const hi = f(xr(k));
            return (
              <g key={`t${k}`}>
                <Rect x={xl(k)} y={0} width={dx} height={lo} tone="geometry" fillOpacity={0.32} weight={thin ? 0.4 : 1} />
                <Rect x={xl(k)} y={lo} width={dx} height={hi - lo} tone="bad" fillOpacity={0.5} weight={thin ? 0.4 : 1} />
                <Rect x={towerX} y={lo} width={dx} height={hi - lo} tone="bad" fillOpacity={k % 2 ? 0.6 : 0.35} weight={thin ? 0.4 : 1} />
              </g>
            );
          })}
        {p.tower && (
          <>
            <Segment from={[towerX, f(b)]} to={[towerX + dx, f(b)]} tone="bad" weight={2} />
            <Label x={towerX + dx / 2} y={f(b)} place="n" tone="bad" size={12} weight="bold">
              모은 조각
            </Label>
          </>
        )}
        <FunctionPlot f={f} weight={2.75} />
        {/* 막대 하나의 폭(청록)과 높이(주황) */}
        {mark && (
          <>
            <Segment from={[xl(km), (p.tower ? f(xr(km)) : f(samp(km)))]} to={[xr(km), (p.tower ? f(xr(km)) : f(samp(km)))]} tone="brand" weight={4} />
            <Label x={(xl(km) + xr(km)) / 2} y={(p.tower ? f(xr(km)) : f(samp(km)))} place="n" tone="brand" size={13} tex="\Delta x" />
            <Segment from={[p.tower ? xr(km) : samp(km), 0]} to={[p.tower ? xr(km) : samp(km), f(p.tower ? xr(km) : samp(km))]} tone="gold" weight={3.5} />
            {/* tower에서는 오른쪽에 쌓은 기둥까지의 틈이 좁으면(좁은 화면) 높이 이름이 기둥과 겹치므로 쓰지 않는다 */}
            <IfRoom units={p.tower ? towerX - xr(km) : Infinity} px={52}>
              <Label x={p.tower ? xr(km) : samp(km)} y={f(p.tower ? xr(km) : samp(km)) / 2} place={rule === "left" && !p.tower ? "w" : "e"} tone="gold" size={13} tex={rule === "left" && !p.tower ? "f(x_{k-1})" : "f(x_k)"} />
            </IfRoom>
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 그 가로 길이(수학 단위)가 화면에서 px 이상일 때만 그린다 */
function IfRoom({ units, px, children }: { units: number; px: number; children: ReactNode }) {
  const s = useStage();
  return units * s.unitX >= px ? <>{children}</> : null;
}
