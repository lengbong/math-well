"use client";
/**
 * 고리 던지기 — 고2 모평균·모비율의 추정(신뢰구간).
 * 주황 기둥 = 모평균 m(또는 모비율 p). 실제로는 모르는 값이라 기둥은 움직이지 않는다.
 * 표본을 하나 뽑을 때마다 표본평균 x̄(점)를 가운데로 하는 고리(구간) x̄ ± z·σ/√n을 던진다.
 * 기둥에 걸린 고리는 초록, 빗나간 고리는 빨강. 많이 던지면 신뢰도 95%면 약 95%, 99%면 약 99%가 걸린다.
 * 표본이 클수록(n이 클수록) 고리가 짧아지고, 신뢰도를 높이면 고리가 길어진다.
 * mode "prop"이면 표본비율 p̂으로 고리 p̂ ± z·√(p̂(1−p̂)/n)을 던진다.
 *
 * params
 * - mode: "mean"(기본) | "prop"
 * - m(기본 50), sigma(기본 10) — mean 모드 / p(기본 0.4) — prop 모드
 * - n(기본 25), nMin(기본 4), nMax(기본 400), nStep(기본 1), lockN
 * - level: 95 | 99(기본 95), lockLevel
 * - xMin, xMax: 가로 범위(기본 처음 n에서 기둥 ± 4.5 × 표준오차)
 * - seed(기본 5)
 *
 * onState: { kind: "ring", mode, n, level, z, total, caught, rate, halfWidth, length, lastLo, lastHi }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Slider, Stage, WidgetFrame, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";
import { gauss, makeRng, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "고리 던지기(신뢰구간)",
  description: "표본마다 구간(고리)을 던져, 신뢰도 95%의 구간이 모평균(기둥)을 약 95% 품는 것을 봐요.",
  strand: "data",
  lab: true,
};

export interface H2StatsRingState {
  kind: "ring";
  mode: "mean" | "prop";
  n: number;
  level: number;
  z: number;
  total: number;
  caught: number;
  rate: number | null;
  halfWidth: number | null;
  length: number | null;
  lastLo: number | null;
  lastHi: number | null;
}

type Params = {
  mode?: string;
  m?: number;
  sigma?: number;
  p?: number;
  n?: number;
  nMin?: number;
  nMax?: number;
  nStep?: number;
  lockN?: boolean;
  level?: number;
  lockLevel?: boolean;
  xMin?: number;
  xMax?: number;
  seed?: number;
};

type Ring = { c: number; h: number; hit: boolean };
const SHOW = 40;

export default function H2StatsRingToss({ params, onState }: WidgetProps<Params, H2StatsRingState>) {
  const o = withDefaults(params, {
    mode: "mean" as string,
    m: 50,
    sigma: 10,
    p: 0.4,
    n: 25,
    nMin: 4,
    nMax: 400,
    nStep: 1,
    lockN: false,
    level: 95,
    lockLevel: false,
    xMin: undefined as number | undefined,
    xMax: undefined as number | undefined,
    seed: 5,
  });
  const prop = o.mode === "prop";
  const truth = prop ? o.p : o.m;
  const [n, setNRaw] = useState(o.n);
  const [level, setLevelRaw] = useState(o.level);
  const [rings, setRings] = useState<Ring[]>([]);
  const [rng] = useState(() => makeRng(o.seed));
  const z = level === 99 ? 2.58 : 1.96;
  const se = (k: number) => (prop ? Math.sqrt((o.p * (1 - o.p)) / k) : o.sigma / Math.sqrt(k));
  const xMin = o.xMin ?? truth - 4.5 * se(o.n);
  const xMax = o.xMax ?? truth + 4.5 * se(o.n);

  const setN = (v: number) => {
    setNRaw(v);
    setRings([]);
  };
  const setLevel = (v: number) => {
    setLevelRaw(v);
    setRings([]);
  };
  const toss = (k: number) => {
    const out: Ring[] = [];
    for (let i = 0; i < k; i++) {
      let c: number;
      let h: number;
      if (prop) {
        let x = 0;
        for (let j = 0; j < n; j++) if (rng() < o.p) x++;
        c = x / n;
        h = z * Math.sqrt((c * (1 - c)) / n);
      } else {
        c = o.m + gauss(rng) * se(n);
        h = z * se(n);
      }
      out.push({ c: tidy(c), h: tidy(h), hit: c - h <= truth && truth <= c + h });
    }
    setRings((r) => [...r, ...out]);
  };

  const total = rings.length;
  const caught = rings.filter((r) => r.hit).length;
  const last = total ? rings[total - 1] : null;
  const halfWidth = prop ? (last ? last.h : null) : tidy(z * se(n));
  const length = halfWidth == null ? null : tidy(2 * halfWidth);
  useReportState(onState, {
    kind: "ring",
    mode: prop ? "prop" : "mean",
    n,
    level,
    z,
    total,
    caught,
    rate: total ? tidy(caught / total) : null,
    halfWidth,
    length,
    lastLo: last ? tidy(last.c - last.h) : null,
    lastHi: last ? tidy(last.c + last.h) : null,
  });

  const d = prop ? 3 : 2;
  return (
    <WidgetFrame
      hint="고리를 던져 기둥에 몇 개나 걸리는지 보세요"
      readout={
        <>
          <Readout label="던진 고리">{total}개</Readout>
          <Readout label="기둥에 걸린 고리" tone="good" emphasis>
            {caught}개{total ? ` (${Math.round((caught / total) * 1000) / 10}%)` : ""}
          </Readout>
          <Readout label={prop ? "이번 고리의 길이" : "고리의 길이 2·z·σ/√n"} tone="algebra">
            {length == null ? "—" : fmtNum(length, { digits: d + 1 })}
          </Readout>
          {prop && (
            <Readout label="이번 고리 반쪽 길이(오차 범위)" tone="algebra">
              {halfWidth == null ? "—" : `±${fmtNum(halfWidth, { digits: d + 1 })}`}
            </Readout>
          )}
          {last && (
            <Readout label="이번 고리" tone="data">
              {fmtNum(last.c - last.h, { digits: d })} ~ {fmtNum(last.c + last.h, { digits: d })}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {!o.lockN && <Slider label="표본의 크기 n" ariaLabel="표본의 크기 n" value={n} min={o.nMin} max={o.nMax} step={o.nStep} tone="data" onChange={setN} />}
            {!o.lockLevel && (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-sm text-ink-soft">신뢰도</span>
                <Segmented
                  label="신뢰도"
                  value={level}
                  onChange={setLevel}
                  tone="algebra"
                  options={[
                    { value: 95, label: "95% (z = 1.96)" },
                    { value: 99, label: "99% (z = 2.58)" },
                  ]}
                />
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <KitButton tone="data" onClick={() => toss(1)}>
              고리 1개 던지기
            </KitButton>
            <KitButton variant="primary" tone="data" onClick={() => toss(20)}>
              고리 20개 던지기
            </KitButton>
            <KitButton variant="ghost" onClick={() => setRings([])}>
              비우기
            </KitButton>
          </div>
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={0}
        yMax={1}
        height={260}
        padding={{ top: 10, right: 14, bottom: 30, left: 14 }}
        label={`고리 던지기: ${total}개 중 ${caught}개가 기둥에 걸림`}
      >
        <Rings rings={rings.slice(-SHOW)} truth={truth} prop={prop} />
      </Stage>
    </WidgetFrame>
  );
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Rings({ rings, truth, prop }: { rings: Ring[]; truth: number; prop: boolean }) {
  const s = useStage();
  const y0 = s.sy(0);
  const H = y0 - s.plot.top - 16;
  const row = Math.min(10, H / SHOW);
  const L = s.plot.left;
  const R = s.plot.right;
  const xs: number[] = [];
  const span = s.xMax - s.xMin;
  const raw = span / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const st = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw) ?? raw;
  for (let v = Math.ceil(s.xMin / st) * st; v <= s.xMax; v += st) xs.push(tidy(v));
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${L} ${y0}H${R}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {xs.map((v) => (
        <g key={v}>
          <path d={`M${s.sx(v)} ${y0}v5`} className="stroke-ink-soft" />
          <text x={s.sx(v)} y={y0 + 18} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
            {fmtNum(v, { digits: 3 })}
          </text>
        </g>
      ))}
      {rings.map((r, i) => {
        const y = y0 - 8 - (i + 0.5) * row;
        const a = Math.max(L, s.sx(r.c - r.h));
        const b = Math.min(R, s.sx(r.c + r.h));
        const cls = r.hit ? "stroke-good" : "stroke-bad";
        return (
          <g key={i}>
            <path d={`M${a} ${y}H${b}`} className={cls} strokeWidth={Math.max(2, row * 0.55)} strokeLinecap="round" />
            <circle cx={s.sx(r.c)} cy={y} r={Math.max(1.6, row * 0.32)} className="fill-strand-data" />
          </g>
        );
      })}
      <path d={`M${s.sx(truth)} ${y0}V${s.plot.top}`} className="stroke-gold" strokeWidth={3} />
      <text x={s.sx(truth) + 5} y={s.plot.top + 10} fontSize={11} fontWeight={700} className="fill-gold" style={halo}>
        {prop ? "모비율 p" : "모평균 m"}
      </text>
    </g>
  );
}
