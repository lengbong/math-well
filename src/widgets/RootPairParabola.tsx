"use client";
/**
 * 두 근 끌기 포물선(고1 근과 계수의 관계).
 * x축 위의 두 근 α(초록), β(분홍)를 끌면 포물선 y = a(x − α)(x − β)와 펼친 식 ax² + bx + c 가 함께 바뀐다.
 * 같은 색으로 잇는다:
 *   합 α + β (파랑) = x축 아래에서 0 → α → α+β 로 이어 붙인 화살표의 끝 = 가운데(대칭축)의 두 배 → x의 계수
 *   곱 αβ  (보라) = 포물선이 y축과 만나는 높이(a = 1일 때) → 상수항
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Stage,
  Stepper,
  SvgLabelAt,
  WidgetFrame,
  arrowHead,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  josa,
  onHorizontal,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "두 근 끌기 포물선",
  description: "두 근을 x축 위에서 끌면 이차방정식의 계수가 바뀌어요. 합과 곱이 그래프의 어디에 보이는지 찾아봐요.",
  strand: "algebra",
  lab: true,
};

export type RootPairParabolaParams = {
  alpha?: number;
  beta?: number;
  /** x²의 계수. 기본 1 */
  a?: number;
  aRange?: number[];
  /** 근이 움직이는 범위와 간격 */
  rootMin?: number;
  rootMax?: number;
  step?: number;
  /** [xMin, xMax, yMin, yMax] */
  view?: number[];
  /** 합 화살표와 대칭축 보이기. 기본 true */
  showSum?: boolean;
  /** 곱(y축과 만나는 높이) 보이기. 기본 true */
  showProduct?: boolean;
  /** true | ["alpha","beta","a"]. 기본 ["a"] */
  lock?: boolean | string[];
};

export interface RootPairParabolaState {
  alpha: number;
  beta: number;
  a: number;
  b: number;
  c: number;
  sum: number;
  product: number;
}

const MINUS = "−";
const f = (v: number) => fmtFrac(cleanFloat(v));
const abs = (v: number) => f(Math.abs(v));

export default function RootPairParabola({ params, onState }: WidgetProps<RootPairParabolaParams, RootPairParabolaState>) {
  const p = withDefaults(params, {
    alpha: 1,
    beta: 3,
    a: 1,
    aRange: [-3, 3] as number[],
    rootMin: -5,
    rootMax: 5,
    step: 1,
    view: [-5, 5, -7, 9] as number[],
    showSum: true,
    showProduct: true,
    lock: ["a"] as boolean | string[],
  });
  const step = p.step > 0 ? p.step : 1;
  const q = (v: number) => cleanFloat(clamp(roundTo(v, step), p.rootMin, p.rootMax));
  const aR = Array.isArray(p.aRange) && p.aRange.length === 2 && p.aRange[1] > p.aRange[0] ? p.aRange : [-3, 3];
  const fixA = (v: number) => {
    const r = clamp(Math.round(v), aR[0], aR[1]);
    return r === 0 ? 1 : r;
  };
  const [alpha, setAlpha] = useState(() => q(p.alpha));
  const [beta, setBeta] = useState(() => q(p.beta));
  const [a, setA] = useState(() => fixA(p.a));
  const sum = cleanFloat(alpha + beta);
  const product = cleanFloat(alpha * beta) + 0;
  const b = cleanFloat(-a * sum) + 0;
  const c = cleanFloat(a * product) + 0;
  useReportState(onState, { alpha, beta, a, b, c, sum, product });
  const lk = (k: string) => isLocked(p.lock, k);

  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 5, -7, 9];
  const g = (x: number) => a * (x - alpha) * (x - beta);
  const mid = sum / 2;

  /* 색을 맞춘 식: a(x − α)(x − β) = ax² + bx + c */
  const factor = (r: number, cls: string) => (
    <>
      (x {r < 0 ? "+" : MINUS} <span className={`font-bold ${cls}`}>{abs(r)}</span>)
    </>
  );
  const aTxt = a === 1 ? "" : a === -1 ? MINUS : f(a);
  const factored = (
    <span>
      {aTxt}
      {factor(alpha, "text-strand-geometry")}
      {factor(beta, "text-strand-data")}
    </span>
  );
  // 0인 항은 쓰지 않고, x의 계수 1은 생략한다(x² − x − 6)
  const expanded = (
    <span>
      {aTxt}x<sup>2</sup>{" "}
      {b !== 0 && (
        <>
          <span className="font-bold text-strand-function">
            {b < 0 ? MINUS : "+"} {Math.abs(b) === 1 ? "" : abs(b)}
          </span>
          x{" "}
        </>
      )}
      {c !== 0 && (
        <>
          <span className="font-bold text-strand-algebra">
            {c < 0 ? MINUS : "+"} {abs(c)}
          </span>{" "}
        </>
      )}
      = 0
    </span>
  );

  const readout = (
    <>
      <Readout label="방정식">
        <span className="text-base">
          {factored} = 0 → {expanded}
        </span>
      </Readout>
      <Readout label="두 근의 합 α + β">
        <Chip cls="text-strand-function">
          <span className="text-strand-geometry">{f(alpha)}</span> + <span className="text-strand-data">{paren(beta)}</span> = {f(sum)}
        </Chip>
      </Readout>
      <Readout label="두 근의 곱 αβ">
        <Chip cls="text-strand-algebra">
          <span className="text-strand-geometry">{f(alpha)}</span> × <span className="text-strand-data">{paren(beta)}</span> = {f(product)}
        </Chip>
      </Readout>
      {a !== 1 && (
        <>
          <Readout label="−b ÷ a">
            <Chip cls="text-strand-function">
              {f(-b)} ÷ {paren(a)} = {f(-b / a)}
            </Chip>
          </Readout>
          <Readout label="c ÷ a">
            <Chip cls="text-strand-algebra">
              {f(c)} ÷ {paren(a)} = {f(c / a)}
            </Chip>
          </Readout>
        </>
      )}
    </>
  );

  const controls = !lk("a") ? (
    <Stepper
      label="a (x²의 계수)"
      value={a}
      onChange={(v) => setA(fixA(v === 0 ? (a > 0 ? -1 : 1) : v))}
      min={aR[0]}
      max={aR[1]}
    />
  ) : undefined;

  const root = (key: "alpha" | "beta", v: number, set: (n: number) => void, tone: "geometry" | "data", name: string) =>
    !lk(key) && (
      <DragPoint
        key={key}
        x={v}
        y={0}
        label={`근 ${name}`}
        tone={tone}
        constrain={onHorizontal(0, Math.max(p.rootMin, xMin), Math.min(p.rootMax, xMax))}
        snap={(pt) => [q(pt[0]), 0]}
        keyStep={step}
        aria={{ now: v, min: p.rootMin, max: p.rootMax }}
        valueText={() => `${name} = ${f(v)}`}
        bubble={() => `${name} = ${f(v)}`}
        onChange={(pt) => set(q(pt[0]))}
      />
    );

  return (
    <WidgetFrame hint="초록 α와 분홍 β를 x축 위에서 끌어 보세요" readout={readout} controls={controls}>
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.78} grid axes label={`두 근이 ${josa(f(alpha), "과/와")} ${f(beta)}인 포물선`}>
        <Segment from={[xMin, 0]} to={[xMax, 0]} tone="ink" weight={2.5} opacity={0.5} />
        {p.showSum && <Segment from={[mid, yMin]} to={[mid, yMax]} tone="function" weight={1.5} dashed opacity={0.6} />}
        {p.showSum && <Label x={mid} y={yMax} place="se" tone="function" size={12}>{`가운데 ${f(mid)}`}</Label>}
        {p.showProduct && c !== 0 && <Segment from={[0, 0]} to={[0, clamp(c, yMin, yMax)]} tone="algebra" weight={7} opacity={0.7} />}
        <FunctionPlot f={g} />
        {p.showProduct && c >= yMin && c <= yMax && (
          <>
            <Point x={0} y={c} tone="algebra" radius={6} />
            <Label x={0} y={c} place={alpha > 0 && beta > 0 ? "nw" : "ne"} tone="algebra" weight="bold" size={13}>
              {a === 1 ? `높이 ${f(c)} = αβ` : `높이 ${f(c)} = c`}
            </Label>
          </>
        )}
        {p.showSum && <SumArrows alpha={alpha} beta={beta} />}
        {/* 고정된 근(잠금)은 점으로만 */}
        {lk("alpha") && <Point x={alpha} y={0} tone="geometry" radius={7} />}
        {lk("beta") && <Point x={beta} y={0} tone="data" radius={7} />}
        <RootName x={alpha} name="α" tone="geometry" other={beta} />
        <RootName x={beta} name="β" tone="data" other={alpha} />
        {root("alpha", alpha, setAlpha, "geometry", "α")}
        {root("beta", beta, setBeta, "data", "β")}
      </Stage>
    </WidgetFrame>
  );
}

function paren(v: number) {
  return v < 0 ? `(${f(v)})` : f(v);
}

function Chip({ cls, children }: { cls: string; children: ReactNode }) {
  return <span className={`font-semibold ${cls}`}>{children}</span>;
}

/** 근 이름 글자: 두 근이 겹치면 옆으로 비켜 쓴다 */
function RootName({ x, name, tone, other }: { x: number; name: string; tone: "geometry" | "data"; other: number }) {
  const s = useStage();
  const same = x === other;
  const dx = same ? (name === "α" ? -10 : 10) : 0;
  return <SvgLabelAt px={s.sx(x) + dx} py={s.sy(0) - 14} text={name} place="n" tone={tone} weight="bold" size={15} />;
}

/** x축 아래에 0 → α(초록), α → α+β(분홍) 화살표를 이어 붙이고, 끝(파랑 점)에 합을 쓴다. */
function SumArrows({ alpha, beta }: { alpha: number; beta: number }) {
  const s = useStage();
  const y1 = s.sy(0) + 24;
  const y2 = s.sy(0) + 40;
  const x0 = s.sx(0);
  const xa = s.sx(alpha);
  const xs = s.sx(alpha + beta);
  const inView = alpha + beta >= s.xMin && alpha + beta <= s.xMax;
  const arrow = (from: number, to: number, y: number, cls: string, fillCls: string) => {
    const d = to - from;
    if (Math.abs(d) < 2) return null;
    const ux = Math.sign(d);
    return (
      <>
        <line x1={from} y1={y} x2={to - ux * 6} y2={y} className={cls} strokeWidth={3} strokeLinecap="round" />
        <path d={arrowHead([to, y], ux, 0, 9)} className={fillCls} />
      </>
    );
  };
  return (
    <g pointerEvents="none" clipPath={`url(#${s.clipId})`}>
      {arrow(x0, xa, y1, "stroke-strand-geometry", "fill-strand-geometry")}
      <line x1={xa} y1={y1} x2={xa} y2={y2} className="stroke-ink-faint" strokeWidth={1} strokeDasharray="2 2" />
      {arrow(xa, xs, y2, "stroke-strand-data", "fill-strand-data")}
      {inView && (
        <>
          <line x1={xs} y1={s.sy(0)} x2={xs} y2={y2} className="stroke-strand-function" strokeWidth={1.5} strokeDasharray="3 3" />
          <circle cx={xs} cy={y2} r={6} className="fill-strand-function stroke-surface" strokeWidth={1.5} />
          <SvgLabelAt px={xs} py={y2 + 4} text={`α+β = ${f(alpha + beta)}`} place="s" tone="function" weight="bold" size={13} />
        </>
      )}
    </g>
  );
}
