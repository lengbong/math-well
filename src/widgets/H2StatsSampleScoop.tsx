"use client";
/**
 * 국자로 떠서 평균 내기 — 고2 표본평균의 분포 / 표본비율의 분포.
 * 모집단(숫자 카드 주머니 또는 빨강·흰 구슬 항아리)에서 국자로 n개를 떠서(복원추출) 평균을 낸다.
 * 뜰 때마다 표본평균이 달라지고, 그 값을 아래 수직선에 점(분홍)으로 쌓는다.
 * 국자가 클수록(n이 클수록) 점 더미가 모평균(주황 받침점) 둘레로 좁게 모인다. 퍼진 정도 = σ/√n.
 * exact를 켜면 모든 경우를 따진 표본평균의 확률분포(옅은 막대)를 함께 보여 준다.
 * 막대의 세로축(확률)은 고를 수 있는 모든 국자 크기에 같은 눈금을 쓴다. 그래야 n을 바꿨을 때 막대 높이를 서로 비교할 수 있다.
 * mode "prop"이면 구슬 항아리에서 빨간 구슬의 비율(표본비율 p̂)을 쌓는다(빨강 = 1, 흰 = 0인 평균과 같다).
 *
 * params
 * - mode: "mean"(기본) | "prop"
 * - values, weights: 모집단 카드의 값과 장수(기본 [1, 2, 3], [1, 1, 1]) — mean 모드
 * - p: 빨간 구슬의 비율(기본 0.4) — prop 모드. 항아리에는 구슬 20개를 그린다
 * - n: 처음 국자 크기(기본 2), nChoices(기본 mean [1, 2, 4, 9, 16], prop [10, 25, 50, 100, 400]), lockN
 * - exact: 표본평균의 확률분포 막대(기본 false), sim: 뜨기 버튼과 점 더미(기본 true)
 * - seed: 난수 씨앗(기본 11)
 *
 * onState: { kind: "scoop", mode, n, draws, last, lastMean, meanOfMeans, sdOfMeans, popMean, popSd, theorySd }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stage, WidgetFrame, fmtFrac, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";
import { makeRng, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "국자로 떠서 평균 내기",
  description: "모집단에서 표본을 여러 번 떠서 표본평균(표본비율)을 쌓아, 표본이 클수록 모평균 둘레로 좁게 모이는 것을 봐요.",
  strand: "data",
  lab: true,
};

export interface H2StatsScoopState {
  kind: "scoop";
  mode: "mean" | "prop";
  n: number;
  draws: number;
  last: number[];
  lastMean: number | null;
  meanOfMeans: number | null;
  sdOfMeans: number | null;
  popMean: number;
  popSd: number;
  theorySd: number;
}

type Params = {
  mode?: string;
  values?: number[];
  weights?: number[];
  p?: number;
  n?: number;
  nChoices?: number[];
  lockN?: boolean;
  exact?: boolean;
  sim?: boolean;
  seed?: number;
};

const MAX_DRAWS = 600;

/** 합의 분포(값이 정수일 때). 결과: Map<합, 확률> */
function sumDist(values: number[], probs: number[], n: number): Map<number, number> {
  let cur = new Map<number, number>([[0, 1]]);
  for (let i = 0; i < n; i++) {
    const next = new Map<number, number>();
    for (const [s, q] of cur) values.forEach((v, j) => next.set(s + v, (next.get(s + v) ?? 0) + q * probs[j]));
    cur = next;
  }
  return cur;
}

export default function H2StatsSampleScoop({ params, onState }: WidgetProps<Params, H2StatsScoopState>) {
  const o = withDefaults(params, {
    mode: "mean" as string,
    values: [1, 2, 3] as number[],
    weights: [1, 1, 1] as number[],
    p: 0.4,
    n: 2,
    nChoices: undefined as number[] | undefined,
    lockN: false,
    exact: false,
    sim: true,
    seed: 11,
  });
  const prop = o.mode === "prop";
  const values = prop ? [0, 1] : o.values;
  const weights = prop ? [1 - o.p, o.p] : o.weights;
  const wsum = weights.reduce((a, b) => a + b, 0);
  const probs = weights.map((w) => w / wsum);
  const popMean = tidy(values.reduce((a, v, i) => a + v * probs[i], 0));
  const popSd = tidy(Math.sqrt(values.reduce((a, v, i) => a + (v - popMean) ** 2 * probs[i], 0)));
  const nChoices = o.nChoices ?? (prop ? [10, 25, 50, 100, 400] : [1, 2, 4, 9, 16]);

  const [n, setNRaw] = useState(o.n);
  const [means, setMeans] = useState<number[]>([]);
  const [last, setLast] = useState<number[]>([]);
  const [rng] = useState(() => makeRng(o.seed));
  const setN = (v: number) => {
    setNRaw(v);
    setMeans([]);
    setLast([]);
  };
  const pickOne = () => {
    let r = rng();
    for (let j = 0; j < values.length; j++) {
      r -= probs[j];
      if (r < 0) return values[j];
    }
    return values[values.length - 1];
  };
  const scoop = (times: number) => {
    const ms: number[] = [];
    let s: number[] = [];
    for (let t = 0; t < times && means.length + ms.length < MAX_DRAWS; t++) {
      s = Array.from({ length: n }, pickOne);
      ms.push(tidy(s.reduce((a, b) => a + b, 0) / n));
    }
    if (!ms.length) return;
    setMeans((m) => [...m, ...ms]);
    setLast(s);
  };

  const draws = means.length;
  const meanOfMeans = draws ? tidy(means.reduce((a, b) => a + b, 0) / draws) : null;
  const sdOfMeans = draws && meanOfMeans != null ? tidy(Math.sqrt(means.reduce((a, b) => a + (b - meanOfMeans) ** 2, 0) / draws)) : null;
  const theorySd = tidy(popSd / Math.sqrt(n));
  const lastMean = draws ? means[draws - 1] : null;
  useReportState(onState, { kind: "scoop", mode: prop ? "prop" : "mean", n, draws, last, lastMean, meanOfMeans, sdOfMeans, popMean, popSd, theorySd });

  const exact = o.exact
    ? [...sumDist(values, probs, n).entries()].map(([sm, q]) => [tidy(sm / n), q] as [number, number]).sort((a, b) => a[0] - b[0])
    : null;
  // 세로축(확률)의 꼭대기: 고를 수 있는 모든 n에서 가장 높은 막대. n을 바꿔도 눈금이 그대로다
  const exactTop = o.exact
    ? Math.max(...[...new Set([...(o.lockN ? [] : nChoices), n])].map((k) => Math.max(...sumDist(values, probs, k).values())))
    : 1;

  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = (hi - lo) * 0.08;
  const nm = prop ? "표본비율 p̂" : "표본평균 X̄";
  const fmtV = (v: number) => (prop ? fmtNum(v, { digits: 3 }) : fmtNum(v, { digits: 3 }));

  return (
    <WidgetFrame
      hint={o.sim ? "국자로 떠 보세요" : !o.lockN ? "국자 크기를 바꿔 보세요" : undefined}
      readout={
        <>
          <Readout label={prop ? "모비율 p" : "모평균 m"} tone="gold">
            {prop ? fmtNum(popMean) : fmtFrac(popMean, { maxDen: 20 })}
          </Readout>
          <Readout label={prop ? "√(p(1−p)/n)" : "σ/√n"} tone="algebra">
            {fmtNum(theorySd, { digits: 3 })}
          </Readout>
          {o.sim && (
            <>
              <Readout label="뜬 횟수">{draws}번</Readout>
              <Readout label={`이번 ${nm}`} tone="data" emphasis>
                {lastMean == null ? "—" : fmtV(lastMean)}
              </Readout>
              <Readout label={`${nm}들의 평균`} tone="gold">
                {meanOfMeans == null ? "—" : fmtV(meanOfMeans)}
              </Readout>
              <Readout label={`${nm}들의 표준편차`} tone="algebra">
                {sdOfMeans == null || draws < 2 ? "—" : fmtNum(sdOfMeans, { digits: 3 })}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!o.lockN && (
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm text-ink-soft">국자 크기(표본의 크기 n)</span>
              <Segmented label="국자 크기(표본의 크기 n)" value={n} onChange={setN} tone="data" options={nChoices.map((v) => ({ value: v, label: `${v}개` }))} />
            </div>
          )}
          {o.sim && (
            <div className="flex flex-wrap gap-1.5">
              <KitButton tone="data" onClick={() => scoop(1)}>
                한 국자 뜨기
              </KitButton>
              <KitButton variant="primary" tone="data" onClick={() => scoop(50)}>
                50번 뜨기
              </KitButton>
              <KitButton variant="ghost" onClick={() => setN(n)}>
                비우기
              </KitButton>
            </div>
          )}
        </>
      }
    >
      <Population prop={prop} values={values} weights={weights} p={o.p} last={last} />
      <Stage
        xMin={lo - pad}
        xMax={hi + pad}
        yMin={0}
        yMax={1}
        height={200}
        padding={{ top: exact ? 22 : 12, right: 14, bottom: 34, left: exact ? 40 : 14 }}
        label={`${nm}의 더미: ${draws}개, 국자 크기 ${n}`}
      >
        <Pile means={means} exact={exact} exactTop={exactTop} popMean={popMean} lo={lo} hi={hi} prop={prop} n={n} />
      </Stage>
    </WidgetFrame>
  );
}

function Population({ prop, values, weights, p, last }: { prop: boolean; values: number[]; weights: number[]; p: number; last: number[] }) {
  if (prop) {
    const red = Math.round(p * 20);
    return (
      <div className="flex flex-wrap items-center gap-3 px-1 pb-2">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs text-ink-soft">항아리(모집단): 빨간 구슬 비율 {fmtNum(p)}</span>
          <div className="grid w-fit grid-cols-10 gap-1 rounded-2xl border-2 border-line bg-sunken p-2" aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => (
              <span key={i} className={`size-3.5 rounded-full ${i < red ? "bg-bad" : "border border-ink-faint bg-surface"}`} />
            ))}
          </div>
        </div>
        {last.length > 0 && (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-xs text-ink-soft">
              이번 국자: 빨강 {last.filter((v) => v === 1).length}개 / {last.length}개
            </span>
            <div className="flex max-w-xs flex-wrap gap-0.5" aria-hidden="true">
              {last.slice(0, 100).map((v, i) => (
                <span key={i} className={`size-2 rounded-full ${v ? "bg-bad" : "border border-ink-faint bg-surface"}`} />
              ))}
              {last.length > 100 && <span className="text-xs text-ink-faint">…</span>}
            </div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-start gap-3 px-1 pb-2">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-xs text-ink-soft">주머니(모집단)</span>
        <div className="flex flex-wrap gap-1 rounded-2xl border-2 border-line bg-sunken p-2" aria-label={`주머니: ${values.map((v, i) => `${v} 카드 ${weights[i]}장`).join(", ")}`}>
          {values.flatMap((v, i) =>
            Array.from({ length: weights[i] }, (_, k) => (
              <span key={`${i}-${k}`} className="grid h-8 w-6 place-items-center rounded-md border border-strand-function bg-surface text-sm font-bold text-strand-function">
                {v}
              </span>
            )),
          )}
        </div>
      </div>
      {last.length > 0 && (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs text-ink-soft">이번 국자(표본)</span>
          <div className="flex max-w-xs flex-wrap gap-1">
            {last.slice(0, 25).map((v, i) => (
              <span key={i} className="grid h-7 w-5 place-items-center rounded border border-strand-data bg-strand-data-soft text-xs font-bold text-ink">
                {v}
              </span>
            ))}
            {last.length > 25 && <span className="text-xs text-ink-faint">…</span>}
          </div>
        </div>
      )}
    </div>
  );
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Pile({ means, exact, exactTop, popMean, lo, hi, prop, n }: { means: number[]; exact: [number, number][] | null; exactTop: number; popMean: number; lo: number; hi: number; prop: boolean; n: number }) {
  const s = useStage();
  const y0 = s.sy(0);
  const H = y0 - s.plot.top;
  // 점 더미: 같은 칸(폭 res)의 점끼리 쌓는다
  const res = prop ? Math.max(1 / n, 0.01) : 1 / n;
  const stacks = new Map<number, number>();
  for (const m of means) {
    const key = tidy(Math.round(m / res) * res);
    stacks.set(key, (stacks.get(key) ?? 0) + 1);
  }
  const maxStack = Math.max(1, ...stacks.values());
  const colPx = Math.max(2, res * s.unitX);
  const r = Math.max(1.3, Math.min(5, colPx / 2 - 0.4, H / maxStack / 2 - 0.3));
  // 확률 눈금: 꼭대기(exactTop)까지 2~5칸이 되게
  const pStep = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5].find((v) => exactTop / v <= 5) ?? 0.5;
  const pH = (q: number) => (q / exactTop) * H * 0.9;
  const pTicks: number[] = [];
  for (let v = pStep; v <= exactTop / 0.9 + 1e-9; v += pStep) pTicks.push(tidy(v));
  const ticks: number[] = [];
  const st = prop ? 0.1 : (hi - lo) / Math.min(hi - lo, 6);
  for (let v = lo; v <= hi + 1e-9; v += st) ticks.push(tidy(v));
  const seen = new Map<number, number>();
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {exact && (
        <>
          <text x={s.plot.left - 6} y={s.plot.top - 8} textAnchor="end" fontSize={11} className="fill-ink-soft">
            확률
          </text>
          {pTicks.map((v) => (
            <g key={v}>
              <path d={`M${s.plot.left} ${y0 - pH(v)}H${s.plot.right}`} className="stroke-line" strokeWidth={1} />
              <text x={s.plot.left - 6} y={y0 - pH(v) + 4} textAnchor="end" fontSize={11} className="fill-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
                {fmtNum(v)}
              </text>
            </g>
          ))}
        </>
      )}
      {exact?.map(([x, q]) => {
        const h = pH(q);
        const w = Math.max(2, Math.min(30, colPx * 0.8));
        return (
          <g key={x}>
            <rect x={s.sx(x) - w / 2} y={y0 - h} width={w} height={h} className="fill-strand-data-soft stroke-strand-data" strokeWidth={1} opacity={0.75} />
            {exact.length <= 9 && (
              <text x={s.sx(x)} y={y0 - h - 4} textAnchor="middle" fontSize={11} className="fill-strand-data" style={halo}>
                {fmtFrac(q, { maxDen: 400 })}
              </text>
            )}
          </g>
        );
      })}
      {means.map((m, i) => {
        const key = tidy(Math.round(m / res) * res);
        const k = seen.get(key) ?? 0;
        seen.set(key, k + 1);
        return <circle key={i} cx={s.sx(key)} cy={y0 - r - k * 2 * r} r={r} className="fill-strand-data" opacity={0.85} />;
      })}
      <path d={`M${s.plot.left} ${y0}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {ticks.map((v) => (
        <g key={v}>
          <path d={`M${s.sx(v)} ${y0}v5`} className="stroke-ink-soft" />
          <text x={s.sx(v)} y={y0 + 27} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
            {fmtNum(v)}
          </text>
        </g>
      ))}
      <path d={`M${s.sx(popMean)} ${y0 + 2}l-8 11h16z`} className="fill-gold stroke-surface" strokeWidth={1.5} />
    </g>
  );
}
