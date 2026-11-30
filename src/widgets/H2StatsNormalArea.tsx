"use client";
/**
 * 종 모양 곡선 아래 넓이 — 고2 정규분포.
 * 정규분포 N(m, σ²)의 곡선(파랑)을 그리고, 아래 넓이가 곧 확률이다.
 * 평균 m(주황 점선)은 곡선의 가운데, σ는 퍼진 정도. 눈금은 m에서 σ씩 떨어진 자리에 찍힌다.
 * interval을 켜면 두 손잡이(분홍)로 구간을 고르고 그 넓이 P(a ≤ X ≤ b)를 본다. 손잡이를 끝까지 밀면 ∞.
 * zAxis를 켜면 x 눈금 아래에 표준화한 z = (x − m)/σ 눈금이 함께 나온다.
 * bins를 주면 곡선 아래를 폭이 같은 막대로 잘라, 막대가 가늘어질수록 곡선에 가까워지는 것을 본다.
 *
 * params
 * - m(기본 0), sigma(기본 1), lockM, lockS, mMin/mMax/mStep, sMin/sMax/sStep
 * - xMin, xMax: 가로 범위(기본 m ± 4·sMax)
 * - interval(기본 false), a, b(기본 m−σ, m+σ), step: 손잡이 간격(기본 σ/2), lockA, lockB
 * - target: { m, sigma } 점선 목표 곡선
 * - zAxis(기본 false), table: P(0 ≤ Z ≤ z) 표(기본 false), tableZ(기본 [0.5, 1, 1.5, 2, 2.5, 3])
 * - bins: 고를 수 있는 막대 폭(예: [4, 2, 1, 0.5]). 주면 막대 모드
 * - name(기본 "X"), unit(기본 "")
 *
 * onState: { kind: "normal", m, sigma, a, b, aInf, bInf, za, zb, prob, binWidth }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FillBetween,
  FunctionPlot,
  Readout,
  Segmented,
  Slider,
  Stage,
  WidgetFrame,
  clamp,
  fmtNum,
  onHorizontal,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import { fmtDec, normalPdf, normalProb, phi, round4, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "종 모양 곡선 아래 넓이",
  description: "정규분포 곡선의 평균과 표준편차를 바꾸고, 구간을 골라 곡선 아래 넓이(확률)를 재요.",
  strand: "data",
  lab: true,
};

export interface H2StatsNormalState {
  kind: "normal";
  m: number;
  sigma: number;
  a: number;
  b: number;
  aInf: boolean;
  bInf: boolean;
  za: number | null;
  zb: number | null;
  prob: number;
  binWidth: number | null;
}

type Params = {
  m?: number;
  sigma?: number;
  lockM?: boolean;
  lockS?: boolean;
  mMin?: number;
  mMax?: number;
  mStep?: number;
  sMin?: number;
  sMax?: number;
  sStep?: number;
  xMin?: number;
  xMax?: number;
  interval?: boolean;
  a?: number;
  b?: number;
  step?: number;
  lockA?: boolean;
  lockB?: boolean;
  target?: { m: number; sigma: number };
  zAxis?: boolean;
  table?: boolean;
  tableZ?: number[];
  bins?: number[];
  name?: string;
  unit?: string;
};

export default function H2StatsNormalArea({ params, onState }: WidgetProps<Params, H2StatsNormalState>) {
  const o = withDefaults(params, {
    m: 0,
    sigma: 1,
    lockM: true,
    lockS: true,
    mMin: undefined as number | undefined,
    mMax: undefined as number | undefined,
    mStep: 1,
    sMin: undefined as number | undefined,
    sMax: undefined as number | undefined,
    sStep: 1,
    xMin: undefined as number | undefined,
    xMax: undefined as number | undefined,
    interval: false,
    a: undefined as number | undefined,
    b: undefined as number | undefined,
    step: undefined as number | undefined,
    lockA: false,
    lockB: false,
    target: undefined as { m: number; sigma: number } | undefined,
    zAxis: false,
    table: false,
    tableZ: [0.5, 1, 1.5, 2, 2.5, 3] as number[],
    bins: undefined as number[] | undefined,
    name: "X",
    unit: "",
  });
  const sMin = o.sMin ?? o.sigma;
  const sMax = o.sMax ?? o.sigma;
  const mMin = o.mMin ?? o.m;
  const mMax = o.mMax ?? o.m;
  const xMin = o.xMin ?? mMin - 4 * sMax;
  const xMax = o.xMax ?? mMax + 4 * sMax;
  const step = o.step ?? o.sigma / 2;
  const [m, setM] = useState(o.m);
  const [sigma, setS] = useState(o.sigma);
  const [a, setA] = useState(o.a ?? o.m - o.sigma);
  const [b, setB] = useState(o.b ?? o.m + o.sigma);
  const [bw, setBw] = useState<number | null>(o.bins ? o.bins[0] : null);

  const aInf = a <= xMin + 1e-9;
  const bInf = b >= xMax - 1e-9;
  const A = aInf ? -Infinity : a;
  const B = bInf ? Infinity : b;
  const prob = o.interval ? round4(normalProb(A, B, m, sigma)) : 1;
  const za = aInf ? null : tidy((a - m) / sigma);
  const zb = bInf ? null : tidy((b - m) / sigma);
  useReportState(onState, { kind: "normal", m, sigma, a: tidy(a), b: tidy(b), aInf, bInf, za, zb, prob, binWidth: bw });

  const yTop = normalPdf(0, 0, Math.min(sMin, o.target?.sigma ?? sMin)) * 1.18;
  const X = o.name;
  const u = o.unit;
  const f = (x: number) => normalPdf(x, m, sigma);
  const endTxt = (v: number, inf: boolean, neg: boolean) => (inf ? (neg ? "−∞" : "∞") : `${fmtNum(v)}${u}`);
  const zTxt = (z: number | null, neg: boolean) => (z == null ? (neg ? "−∞" : "∞") : fmtNum(z, { digits: 2 }));

  return (
    <WidgetFrame
      hint={o.interval && !(o.lockA && o.lockB) ? "분홍 손잡이를 끌어 구간을 골라 보세요" : !o.lockM || !o.lockS ? "평균과 표준편차를 바꿔 보세요" : undefined}
      readout={
        <>
          <Readout label="분포" tone="function">
            N({fmtNum(m)}, {fmtNum(sigma)}²)
          </Readout>
          {o.interval && (
            <Readout label={`P(${endTxt(a, aInf, true)} ≤ ${X} ≤ ${endTxt(b, bInf, false)})`} tone="data" emphasis>
              {fmtDec(prob, 4)}
            </Readout>
          )}
          {o.interval && o.zAxis && (
            <Readout label="표준화하면" tone="algebra">
              P({zTxt(za, true)} ≤ Z ≤ {zTxt(zb, false)})
            </Readout>
          )}
          {bw != null && (
            <Readout label="막대 넓이의 합" tone="data">
              {fmtDec(binAreaSum(m, sigma, bw, xMin, xMax), 3)}
            </Readout>
          )}
        </>
      }
      controls={
        !o.lockM || !o.lockS || o.bins ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {!o.lockM && <Slider label={`평균 m`} ariaLabel="평균 m" value={m} min={mMin} max={mMax} step={o.mStep} tone="gold" unit={u} onChange={setM} />}
              {!o.lockS && <Slider label={`표준편차 σ`} ariaLabel="표준편차 σ" value={sigma} min={sMin} max={sMax} step={o.sStep} tone="algebra" unit={u} onChange={setS} />}
            </div>
            {o.bins && (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-sm text-ink-soft">막대 폭</span>
                <Segmented label="막대 폭" value={bw ?? o.bins[0]} onChange={setBw} tone="data" options={o.bins.map((v) => ({ value: v, label: `${v}${u}` }))} />
              </div>
            )}
          </>
        ) : undefined
      }
      footer={o.table ? <ZTable zs={o.tableZ} /> : undefined}
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={-yTop * (o.zAxis ? 0.3 : 0.17)}
        yMax={yTop}
        height={o.zAxis ? 270 : 250}
        padding={{ top: 14, right: 14, bottom: 6, left: 14 }}
        label={`정규분포 N(${m}, ${sigma}²)의 곡선${o.interval ? `, 구간 ${endTxt(a, aInf, true)}부터 ${endTxt(b, bInf, false)}까지 넓이 ${fmtDec(prob, 4)}` : ""}`}
      >
        {bw != null && <Bins m={m} sigma={sigma} w={bw} xMin={xMin} xMax={xMax} />}
        {o.interval && <FillBetween f={f} from={aInf ? xMin : a} to={bInf ? xMax : b} tone="data" opacity={0.35} />}
        {o.target && <FunctionPlot f={(x) => normalPdf(x, o.target!.m, o.target!.sigma)} tone="soft" dashed weight={2} />}
        <FunctionPlot f={f} tone="function" />
        <Ticks m={m} sigma={sigma} yTop={yTop} zAxis={o.zAxis} xMin={xMin} xMax={xMax} />
        {o.interval && (
          <>
            {!o.lockA ? (
              <Handle v={a} set={(v) => setA(Math.min(v, b))} step={step} xMin={xMin} xMax={xMax} name="구간의 왼쪽 끝" u={u} />
            ) : (
              <Mark v={a} />
            )}
            {!o.lockB ? (
              <Handle v={b} set={(v) => setB(Math.max(v, a))} step={step} xMin={xMin} xMax={xMax} name="구간의 오른쪽 끝" u={u} />
            ) : (
              <Mark v={b} />
            )}
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

function binAreaSum(m: number, s: number, w: number, xMin: number, xMax: number) {
  let t = 0;
  for (let x = m - Math.ceil((m - xMin) / w) * w; x < xMax; x += w) t += normalProb(x, x + w, m, s);
  return t;
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Bins({ m, sigma, w, xMin, xMax }: { m: number; sigma: number; w: number; xMin: number; xMax: number }) {
  const s = useStage();
  const out = [];
  for (let x = m - Math.ceil((m - xMin) / w) * w; x < xMax - 1e-9; x += w) {
    const h = normalProb(x, x + w, m, sigma) / w;
    out.push(
      <rect key={x} x={s.sx(x)} y={s.sy(h)} width={w * s.unitX} height={s.sy(0) - s.sy(h)} className="fill-strand-data-soft stroke-strand-data" strokeWidth={1} />,
    );
  }
  return <g aria-hidden="true" className="pointer-events-none">{out}</g>;
}

function Ticks({ m, sigma, yTop, zAxis, xMin, xMax }: { m: number; sigma: number; yTop: number; zAxis: boolean; xMin: number; xMax: number }) {
  const s = useStage();
  const y0 = s.sy(0);
  const ks = [-3, -2, -1, 0, 1, 2, 3].filter((k) => m + k * sigma >= xMin - 1e-9 && m + k * sigma <= xMax + 1e-9);
  const tight = sigma * s.unitX < 34;
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${s.plot.left} ${y0}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      <path d={`M${s.sx(m)} ${y0}V${s.sy(yTop * 0.98)}`} className="stroke-gold" strokeWidth={1.5} strokeDasharray="4 3" />
      {ks.map((k) => {
        const x = s.sx(m + k * sigma);
        const show = !tight || k % 2 === 0;
        return (
          <g key={k}>
            <path d={`M${x} ${y0}v6`} className={k === 0 ? "stroke-gold" : "stroke-ink-soft"} strokeWidth={1.2} />
            {show && (
              <text x={x} y={y0 + 18} textAnchor="middle" fontSize={11} fontWeight={k === 0 ? 700 : 500} className={k === 0 ? "fill-gold" : "fill-ink-soft"} style={halo}>
                {fmtNum(m + k * sigma)}
              </text>
            )}
            {zAxis && show && (
              <text x={x} y={y0 + 36} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-strand-algebra" style={halo}>
                {k === 0 ? "z=0" : k > 0 ? k : `−${-k}`}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Mark({ v }: { v: number }) {
  const s = useStage();
  return <path d={`M${s.sx(v)} ${s.sy(0) - 2}V${s.plot.top + 8}`} className="stroke-strand-data pointer-events-none" strokeWidth={2} aria-hidden="true" />;
}

function Handle({ v, set, step, xMin, xMax, name, u }: { v: number; set: (v: number) => void; step: number; xMin: number; xMax: number; name: string; u: string }) {
  const s = useStage();
  const inf = v <= xMin + 1e-9 || v >= xMax - 1e-9;
  const txt = inf ? (v <= xMin + 1e-9 ? "−∞" : "∞") : `${fmtNum(v)}${u}`;
  return (
    <>
      <path d={`M${s.sx(v)} ${s.sy(0)}V${s.plot.top + 8}`} className="stroke-strand-data pointer-events-none" strokeWidth={2} aria-hidden="true" />
      <DragPoint
        x={v}
        y={0}
        label={name}
        snap={[step, 0]}
        keyStep={step}
        constrain={onHorizontal(0, xMin, xMax)}
        onChange={([x]) => set(tidy(clamp(roundTo(x, step, xMin), xMin, xMax)))}
        valueText={() => txt}
        aria={{ now: tidy(v), min: xMin, max: xMax }}
        bubble={() => txt}
        tone="data"
      />
    </>
  );
}

function ZTable({ zs }: { zs: number[] }) {
  const cell = "border border-line px-2 py-1 text-center";
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
        <caption className="pb-1 text-xs text-ink-soft">표준정규분포표 (일부)</caption>
        <tbody>
          <tr>
            <th className={`${cell} bg-sunken font-medium text-ink-soft`}>z</th>
            {zs.map((z) => (
              <td key={z} className={`${cell} font-semibold text-strand-algebra`}>
                {z.toFixed(z * 100 % 10 === 0 ? 1 : 2)}
              </td>
            ))}
          </tr>
          <tr>
            <th className={`${cell} bg-sunken font-medium whitespace-nowrap text-ink-soft`}>P(0 ≤ Z ≤ z)</th>
            {zs.map((z) => (
              <td key={z} className={`${cell} text-strand-data`}>
                {(phi(z) - 0.5).toFixed(4)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
