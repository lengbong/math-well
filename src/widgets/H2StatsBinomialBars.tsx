"use client";
/**
 * 이항분포 막대 — 고2 이항분포.
 * 시행 횟수 n과 성공 확률 p를 바꾸면 B(n, p)의 막대(분홍)가 바로 바뀐다.
 * 주황 받침점은 평균 np(확률 막대 시소와 같은 그림), 보라 띠는 평균 ± 표준편차.
 * range를 켜면 고른 범위의 막대를 진하게 칠하고 그 확률의 합을 보여 준다.
 *
 * params
 * - n(기본 5), nMin(1), nMax(30), lockN
 * - p(기본 0.5), pStep(0.05), pChoices: 고를 수 있는 p 목록(주면 슬라이더 대신 버튼), lockP
 * - fulcrum: 평균 받침점(기본 true), sdBand: 평균 ± 표준편차 띠(기본 false)
 * - range: 범위 고르기(기본 false), lo, hi: 처음 범위
 * - pLabel: p 슬라이더 이름(기본 "성공 확률 p")
 *
 * onState: { kind: "binomial", n, p, mean, variance, sd, lo, hi, rangeProb, probs }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Slider, Stage, Stepper, WidgetFrame, fmtFrac, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";
import { binomialProbs, fmtDec, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "이항분포 막대",
  description: "시행 횟수 n과 성공 확률 p를 바꾸며 이항분포 B(n, p)의 모양과 평균 np, 표준편차를 봐요.",
  strand: "data",
  lab: true,
};

export interface H2StatsBinomialState {
  kind: "binomial";
  n: number;
  p: number;
  mean: number;
  variance: number;
  sd: number;
  lo: number;
  hi: number;
  rangeProb: number;
  probs: number[];
}

type Params = {
  n?: number;
  nMin?: number;
  nMax?: number;
  lockN?: boolean;
  p?: number;
  pStep?: number;
  pChoices?: number[];
  lockP?: boolean;
  fulcrum?: boolean;
  sdBand?: boolean;
  range?: boolean;
  lo?: number;
  hi?: number;
  pLabel?: string;
};

/** 0.2처럼 소수 둘째 자리 안에서 끝나면 소수로, 1/3처럼 끝나지 않으면 분수로 */
const pText = (p: number) => (Math.abs(p * 100 - Math.round(p * 100)) < 1e-9 ? fmtNum(p) : fmtFrac(p, { maxDen: 12 }));

export default function H2StatsBinomialBars({ params, onState }: WidgetProps<Params, H2StatsBinomialState>) {
  const o = withDefaults(params, {
    n: 5,
    nMin: 1,
    nMax: 30,
    lockN: false,
    p: 0.5,
    pStep: 0.05,
    pChoices: undefined as number[] | undefined,
    lockP: false,
    fulcrum: true,
    sdBand: false,
    range: false,
    lo: 0,
    hi: 0,
    pLabel: "성공 확률 p",
  });
  const [n, setN] = useState(o.n);
  const [p, setP] = useState(o.p);
  const [lo, setLo] = useState(o.lo);
  const [hi, setHi] = useState(o.hi);
  const L = Math.min(lo, n);
  const H = Math.min(Math.max(hi, L), n);
  const probs = binomialProbs(n, p);
  const mean = tidy(n * p);
  const variance = tidy(n * p * (1 - p));
  const sd = Math.sqrt(variance);
  const rangeProb = tidy(probs.slice(L, H + 1).reduce((a, b) => a + b, 0));

  useReportState(onState, { kind: "binomial", n, p: tidy(p), mean, variance, sd: tidy(sd), lo: L, hi: H, rangeProb, probs: probs.map((v) => tidy(v)) });

  const yTop = Math.max(0.12, Math.max(...probs) * (o.sdBand ? 1.36 : 1.22)); // 띠 이름표가 가장 높은 막대의 숫자와 겹치지 않게

  return (
    <WidgetFrame
      hint={!o.lockN || !o.lockP ? "n과 p를 바꿔 보세요" : undefined}
      readout={
        <>
          <Readout label="분포" tone="data">
            B({n}, {pText(p)})
          </Readout>
          <Readout label="평균 np" tone="gold" emphasis>
            {fmtNum(mean, { digits: 3 })}
          </Readout>
          <Readout label="분산 np(1−p)" tone="algebra">
            {fmtNum(variance, { digits: 3 })}
          </Readout>
          <Readout label="표준편차" tone="algebra">
            {fmtNum(sd, { digits: 3 })}
          </Readout>
          {o.range && (
            <Readout label={`P(${L} ≤ X ≤ ${H})`} tone="data" emphasis>
              {fmtDec(rangeProb, 4)}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {!o.lockN && <Slider label="시행 횟수 n" ariaLabel="시행 횟수 n" value={n} min={o.nMin} max={o.nMax} step={1} tone="data" onChange={setN} />}
            {!o.lockP &&
              (o.pChoices ? (
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-sm text-ink-soft">{o.pLabel}</span>
                  <Segmented
                    label={o.pLabel}
                    value={p}
                    onChange={setP}
                    tone="data"
                    options={o.pChoices.map((v) => ({ value: v, label: pText(v) }))}
                  />
                </div>
              ) : (
                <Slider label={o.pLabel} ariaLabel={o.pLabel} value={p} min={o.pStep} max={1 - o.pStep} step={o.pStep} tone="data" onChange={(v) => setP(tidy(v))} />
              ))}
          </div>
          {o.range && (
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <Stepper label="몇 번부터" ariaLabel="범위의 시작" value={L} min={0} max={n} tone="data" onChange={(v) => {
                setLo(v);
                if (v > H) setHi(v);
              }} />
              <Stepper label="몇 번까지" ariaLabel="범위의 끝" value={H} min={0} max={n} tone="data" onChange={(v) => {
                setHi(v);
                if (v < L) setLo(v);
              }} />
            </div>
          )}
        </>
      }
    >
      <Stage
        xMin={-0.7}
        xMax={n + 0.7}
        yMin={-yTop * 0.2}
        yMax={yTop}
        height={250}
        padding={{ top: 22, right: 10, bottom: 26, left: 10 }}
        label={`이항분포 B(${n}, ${pText(p)})의 막대. 평균 ${fmtNum(mean)}`}
      >
        {o.sdBand && <SdBand mean={mean} sd={sd} yTop={yTop} />}
        {o.fulcrum && <Tri x={mean} yTop={yTop} part="base" />}
        <Bars probs={probs} lo={o.range ? L : -1} hi={o.range ? H : -2} part="bars" />
        {o.fulcrum && <Tri x={mean} yTop={yTop} part="line" />}
        {/* 숫자는 평균 점선보다 위에 그려 점선이 숫자를 긋지 않게 */}
        <Bars probs={probs} lo={o.range ? L : -1} hi={o.range ? H : -2} part="labels" />
      </Stage>
    </WidgetFrame>
  );
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Bars({ probs, lo, hi, part }: { probs: number[]; lo: number; hi: number; part: "bars" | "labels" }) {
  const s = useStage();
  const n = probs.length - 1;
  const w = Math.max(3, Math.min(48, s.unitX * 0.8));
  const y0 = s.sy(0);
  const every = Math.max(1, Math.ceil(26 / s.unitX));
  const showP = s.unitX >= 34;
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {part === "bars" && <path d={`M${s.plot.left} ${y0}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />}
      {probs.map((v, k) => {
        const inR = k >= lo && k <= hi;
        const h = v * s.unitY;
        return (
          <g key={k}>
            {part === "bars" && (
              <rect
                x={s.sx(k) - w / 2}
                y={y0 - h}
                width={w}
                height={h}
                className={inR ? "fill-strand-data stroke-strand-data" : "fill-strand-data-soft stroke-strand-data"}
                strokeWidth={1}
                style={{ transition: "y 160ms, height 160ms" }}
              />
            )}
            {part === "labels" && showP && v >= 0.0005 && (
              <text x={s.sx(k)} y={y0 - h - 5} textAnchor="middle" fontSize={11} className="fill-strand-data" style={halo}>
                {v.toFixed(3).replace(/^0/, "")}
              </text>
            )}
            {part === "bars" && (k % every === 0 || k === n) && (
              <text x={s.sx(k)} y={y0 + 15} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-ink-soft" style={halo}>
                {k}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** 주황 받침점. base = 세모(눈금 글자 아래에 깔리게 막대보다 먼저), line = 점선(막대 위에) */
function Tri({ x, yTop, part }: { x: number; yTop: number; part: "base" | "line" }) {
  const s = useStage();
  const cx = s.sx(x);
  const y0 = s.sy(0) + 18;
  const h = Math.min(18, s.sy(-yTop * 0.2) - y0 + 16);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {part === "line" ? (
        <path d={`M${cx} ${s.sy(0)}V${s.plot.top + 4}`} className="stroke-gold" strokeWidth={1.5} strokeDasharray="4 3" />
      ) : (
        <path d={`M${cx} ${s.sy(0) + 2}L${cx - 9} ${s.sy(0) + 2 + h}H${cx + 9}Z`} className="fill-gold stroke-surface" strokeWidth={1.5} />
      )}
    </g>
  );
}

function SdBand({ mean, sd, yTop }: { mean: number; sd: number; yTop: number }) {
  const s = useStage();
  const y = s.sy(yTop * 0.94);
  const a = s.sx(mean - sd);
  const b = s.sx(mean + sd);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <rect x={a} y={s.plot.top} width={Math.max(1, b - a)} height={s.sy(0) - s.plot.top} className="fill-strand-algebra-soft" opacity={0.45} />
      <path d={`M${a} ${y}H${b}`} className="stroke-strand-algebra" strokeWidth={2} />
      <path d={`M${a} ${y - 5}v10M${b} ${y - 5}v10`} className="stroke-strand-algebra" strokeWidth={2} />
      <text x={(a + b) / 2} y={y - 6} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-strand-algebra" style={halo}>
        평균 ± 표준편차
      </text>
    </g>
  );
}
