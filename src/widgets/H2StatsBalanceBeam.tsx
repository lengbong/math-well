"use client";
/**
 * 확률 막대 시소 — 고2 이산확률변수와 확률분포.
 * 수직선(시소 판) 위 값 x마다 확률 블록(분홍, 한 칸 = 1/den)을 쌓는다. 블록 높이의 합은 1.
 * 주황 받침점을 끌어 시소가 수평이 되는 곳을 찾으면 그곳이 평균(기댓값) E(X)다.
 * spread를 켜면 받침점에서 각 값까지의 거리(보라 화살표 = 편차)와 분산·표준편차 표가 나온다.
 * transform을 켜면 모든 값을 Y = aX + b로 바꿔 받침점과 퍼짐이 어떻게 따라가는지 본다.
 *
 * params
 * - values: 확률변수가 갖는 값(기본 [0, 1, 2]), den: 블록 한 칸의 분모(기본 4), counts: 처음 블록 수(기본 [1, 2, 1])
 * - outcomes: [{label, x}] — 주면 '결과 카드 나누기' 모드. 카드를 골라 값 칸에 놓으면 블록이 쌓인다(카드 하나 = 1/den).
 *   모두 놓으면 x가 다른 칸에 놓인 카드에 '?' 표시
 * - edit: true 또는 바꿀 수 있는 값의 번호 배열 — 블록 수를 −/+로 바꾼다(기본 false)
 * - fulcrum: "mean"(평균 자리에 받침점, 기본) | "drag"(학생이 끌기) | "fixed"(fulcrumAt에 고정) | "none"
 * - fulcrumAt: 받침점 처음 자리(기본 values의 첫 값), fulcrumStep: 끌기 간격(기본 0.1)
 * - spread: 편차 화살표와 분산 표(기본 false)
 * - transform: Y = aX + b 바꾸기(기본 false), name: 확률변수 이름(기본 "X")
 * - slotLabel: 결과 카드를 놓는 칸의 이름 틀(선택). "{x}" 자리에 값이 들어간다(예: "앞면 {x}개" → "앞면 2개 칸에 놓기").
 *   확률변수 X를 아직 소개하지 않은 곳에서 쓴다. 없으면 "X = 2 칸에 놓기"
 * - meanLabel: 평균 값 표시의 이름(선택). 없으면 "평균 E(X)". 기호 E(X)를 배우기 전(도입)에 "받침점의 자리"처럼 쓴다
 * - xMin, xMax: 수직선 범위(기본 값 범위에서 1씩 더), yMax: 세로 최댓값(기본 0.6)
 * - table: 확률분포표(기본 true), unit: 값의 단위(기본 "")
 *
 * onState: { kind: "balance", values, counts, den, countSum, sumIsOne, mean, variance, sd, fulcrum, balanced, tilt,
 *            a, b, placed(카드마다 놓인 값 또는 null), placedAll, wrong }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Readout,
  Slider,
  Stage,
  Stepper,
  WidgetFrame,
  clamp,
  fmtFrac,
  fmtNum,
  onHorizontal,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import { meanVar, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "확률 막대 시소",
  description: "확률 블록을 수직선 위에 쌓고 받침점을 끌어 시소가 수평이 되는 곳, 곧 평균(기댓값)을 찾아요.",
  strand: "data",
  lab: true,
};

export interface H2StatsBalanceState {
  kind: "balance";
  values: number[];
  counts: number[];
  den: number;
  countSum: number;
  sumIsOne: boolean;
  mean: number;
  variance: number;
  sd: number;
  fulcrum: number | null;
  balanced: boolean;
  tilt: number;
  a: number;
  b: number;
  placed: (number | null)[];
  placedAll: boolean;
  wrong: number;
}

type Outcome = { label: string; x: number };
type Params = {
  values?: number[];
  den?: number;
  counts?: number[];
  outcomes?: Outcome[];
  edit?: boolean | number[];
  fulcrum?: string;
  fulcrumAt?: number;
  fulcrumStep?: number;
  spread?: boolean;
  transform?: boolean;
  name?: string;
  slotLabel?: string;
  meanLabel?: string;
  xMin?: number;
  xMax?: number;
  yMax?: number;
  table?: boolean;
  unit?: string;
};

const fr = (c: number, d: number) => (c === 0 ? "0" : fmtFrac(c / d, { maxDen: 400 }));

export default function H2StatsBalanceBeam({ params, onState }: WidgetProps<Params, H2StatsBalanceState>) {
  const p = withDefaults(params, {
    values: [0, 1, 2] as number[],
    den: 4,
    counts: [1, 2, 1] as number[],
    outcomes: undefined as Outcome[] | undefined,
    edit: undefined as boolean | number[] | undefined,
    fulcrum: "mean" as string,
    fulcrumAt: undefined as number | undefined,
    fulcrumStep: 0.1,
    spread: false,
    transform: false,
    name: "X",
    slotLabel: undefined as string | undefined,
    meanLabel: undefined as string | undefined,
    xMin: undefined as number | undefined,
    xMax: undefined as number | undefined,
    yMax: 0.6,
    table: true,
    unit: "",
  });
  const base = p.values;
  const sorting = !!p.outcomes?.length;
  const outcomes = p.outcomes ?? [];
  const [counts, setCounts] = useState<number[]>(() => base.map((_, i) => Math.max(0, Math.round(p.counts[i] ?? 0))));
  const [placed, setPlaced] = useState<(number | null)[]>(() => outcomes.map(() => null));
  const [pick, setPick] = useState<number | null>(null);
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const mode = p.fulcrum;
  const [fDrag, setFDrag] = useState(() => p.fulcrumAt ?? base[0]);

  const cnt = sorting ? base.map((x) => placed.filter((v) => v === x).length) : counts;
  const values = base.map((x) => tidy(a * x + b));
  const countSum = cnt.reduce((s, c) => s + c, 0);
  const sumIsOne = countSum === p.den;
  const probs = cnt.map((c) => c / p.den);
  const mvRaw = meanVar(values, probs);
  const mv = { mean: tidy(mvRaw.mean), variance: tidy(mvRaw.variance), sd: tidy(mvRaw.sd) };
  const fulcrum = mode === "none" ? null : mode === "mean" ? mv.mean : mode === "fixed" ? tidy(a * (p.fulcrumAt ?? 0) + b) : tidy(fDrag);
  // 돌림힘: Σ (x − 받침점) × 확률. 양수면 오른쪽이 무겁다
  const torque = fulcrum == null || countSum === 0 ? 0 : tidy(values.reduce((s, x, i) => s + (x - fulcrum) * probs[i], 0));
  const balanced = fulcrum != null && countSum > 0 && Math.abs(torque) < 1e-9;
  const wrongIdx = outcomes.map((o, i) => placed[i] != null && placed[i] !== o.x);
  const placedAll = sorting && placed.every((v) => v != null);
  const wrong = wrongIdx.filter(Boolean).length;

  const lo0 = Math.min(...values);
  const hi0 = Math.max(...values);
  const xMin = p.transform ? Math.min(lo0, p.xMin ?? lo0 - 1) : (p.xMin ?? lo0 - 1);
  const xMax = p.transform ? Math.max(hi0, p.xMax ?? hi0 + 1) : (p.xMax ?? hi0 + 1);
  const span = xMax - xMin;
  const tilt = balanced || mode === "mean" ? 0 : clamp((torque / span) * 60, -6, 6);

  useReportState(onState, {
    kind: "balance",
    values,
    counts: cnt,
    den: p.den,
    countSum,
    sumIsOne,
    mean: mv.mean,
    variance: mv.variance,
    sd: mv.sd,
    fulcrum,
    balanced,
    tilt: Math.round(tilt * 100) / 100,
    a,
    b,
    placed,
    placedAll,
    wrong,
  });

  const editable = (i: number) => (Array.isArray(p.edit) ? p.edit.includes(i) : !!p.edit);
  const X = p.name;
  /** 칸 이름: 화면 글과 낭독용 */
  const slot = (x: number) => (p.slotLabel ? p.slotLabel.replace("{x}", fmtNum(x)) : `${X} = ${x}`);
  const slotAria = (x: number) => (p.slotLabel ? p.slotLabel.replace("{x}", fmtNum(x)) : `${X}=${x}`);
  const showStats = sumIsOne && (mode === "mean" || balanced);
  const u = p.unit;
  const place = (x: number) => {
    if (pick == null) return;
    setPlaced((pl) => pl.map((v, j) => (j === pick ? x : v)));
    const nextFree = outcomes.findIndex((_, j) => j !== pick && placed[j] == null);
    setPick(nextFree >= 0 ? nextFree : null);
  };

  const readout = (
    <>
      <Readout label="확률의 합" tone={sumIsOne ? "good" : "bad"} emphasis={!sumIsOne}>
        {fr(countSum, p.den)}
        {sumIsOne ? "" : " (1이 아니에요)"}
      </Readout>
      {p.transform && (
        <Readout label="바꾸는 규칙" tone="function">
          {X} = {a === 1 ? "" : a}X{b === 0 ? "" : b > 0 ? ` + ${b}` : ` − ${-b}`}
        </Readout>
      )}
      {(mode === "drag" || mode === "fixed") && fulcrum != null && (
        <Readout label="받침점" tone="gold">
          {fmtNum(fulcrum)}
          {u}
          {balanced ? " · 수평!" : torque > 0 ? " · 오른쪽으로 기울어요" : " · 왼쪽으로 기울어요"}
        </Readout>
      )}
      {showStats && countSum > 0 && (
        <Readout label={p.meanLabel ?? `평균 E(${X})`} tone="gold" emphasis>
          {fmtFrac(mv.mean, { maxDen: 400 })}
          {u}
        </Readout>
      )}
      {p.spread && showStats && countSum > 0 && (
        <>
          <Readout label={`분산 V(${X})`} tone="algebra">
            {fmtFrac(mv.variance, { maxDen: 400 })}
          </Readout>
          <Readout label={`표준편차 σ(${X})`} tone="algebra">
            {fmtNum(mv.sd, { digits: 3 })}
            {u}
          </Readout>
        </>
      )}
    </>
  );

  const anyEdit = !sorting && base.some((_, i) => editable(i));
  const controls =
    sorting || anyEdit || p.transform ? (
      <>
        {sorting && (
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-sm text-ink-soft">결과 카드를 고른 다음, 그 결과에 붙일 수의 칸에 놓아요.</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="결과 카드">
              {outcomes.map((o, i) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={pick === i}
                  aria-label={`${o.label} 고르기${placed[i] != null ? ` (지금 ${slotAria(placed[i] as number)})` : ""}`}
                  onClick={() => setPick(i)}
                  className={`min-h-11 rounded-full border-2 px-3 text-sm font-medium outline-none transition focus-visible:ring-4 ring-strand-data/30 ${
                    pick === i
                      ? "border-strand-data bg-strand-data text-surface"
                      : placedAll && wrongIdx[i]
                        ? "border-bad bg-bad-soft text-ink"
                        : placed[i] != null
                          ? "border-strand-data bg-strand-data-soft text-ink"
                          : "border-line bg-surface text-ink"
                  }`}
                >
                  {o.label}
                  {placed[i] != null && <span className="ml-1 text-xs opacity-80">→ {placed[i]}</span>}
                  {placedAll && wrongIdx[i] && <span className="ml-1 font-bold">?</span>}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="놓을 칸">
              {base.map((x) => (
                <KitButton key={x} tone="function" disabled={pick == null} onClick={() => place(x)} aria-label={`${slotAria(x)} 칸에 놓기`}>
                  {slot(x)} 칸에 놓기
                </KitButton>
              ))}
              <KitButton
                variant="ghost"
                onClick={() => {
                  setPlaced(outcomes.map(() => null));
                  setPick(null);
                }}
              >
                처음부터
              </KitButton>
            </div>
          </div>
        )}
        {anyEdit && (
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {base.map((x, i) =>
              editable(i) ? (
                <Stepper
                  key={x}
                  label={`${X} = ${values[i]}${u}의 블록`}
                  ariaLabel={`${X}=${values[i]}의 블록 수`}
                  value={counts[i]}
                  min={0}
                  max={p.den}
                  tone="data"
                  onChange={(v) => setCounts((cs) => cs.map((c, j) => (j === i ? v : c)))}
                />
              ) : null,
            )}
          </div>
        )}
        {p.transform && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Stepper label="a (몇 배)" ariaLabel="a" value={a} min={1} max={3} tone="function" onChange={setA} />
            <Slider label="b (더하기)" ariaLabel="b" value={b} min={-3} max={3} step={1} tone="function" onChange={setB} />
          </div>
        )}
      </>
    ) : undefined;

  return (
    <WidgetFrame
      hint={sorting ? "카드를 골라 칸에 놓아 보세요" : mode === "drag" ? "주황 받침점을 끌어 시소를 수평으로 만들어 보세요" : undefined}
      readout={readout}
      controls={controls}
      footer={p.table ? <DistTable base={p.transform ? base : null} values={values} cnt={cnt} den={p.den} X={X} mean={mv.mean} spread={p.spread && showStats} /> : undefined}
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={-p.yMax * (p.spread ? 0.62 : 0.42)}
        yMax={p.yMax}
        height={p.spread ? 300 : 260}
        padding={{ top: 22, right: 18, bottom: 8, left: 18 }}
        label={`확률 막대 시소: ${values.map((x, i) => `${X}=${x}에 ${fr(cnt[i], p.den)}`).join(", ")}${fulcrum != null ? `, 받침점 ${fmtNum(fulcrum)}` : ""}`}
      >
        {fulcrum != null && <Fulcrum x={fulcrum} yMax={p.yMax} glow={balanced} />}
        <Beam
          values={values}
          cnt={cnt}
          den={p.den}
          labels={sorting ? base.map((x) => outcomes.filter((_, j) => placed[j] === x).map((o) => o.label)) : null}
          fulcrum={fulcrum}
          tilt={tilt}
          xMin={xMin}
          xMax={xMax}
          yMax={p.yMax}
        />
        {p.spread && showStats && countSum > 0 && <Deviations values={values} cnt={cnt} mean={mv.mean} yMax={p.yMax} />}
        {mode === "drag" && (
          <DragPoint
            x={fDrag}
            y={-p.yMax * 0.16}
            label="받침점"
            snap={[p.fulcrumStep, 0]}
            keyStep={p.fulcrumStep}
            constrain={onHorizontal(-p.yMax * 0.16, xMin, xMax)}
            onChange={([x]) => setFDrag(roundTo(clamp(x, xMin, xMax), p.fulcrumStep))}
            valueText={() => `받침점 ${fmtNum(fDrag)}`}
            aria={{ now: tidy(fDrag), min: xMin, max: xMax }}
            bubble={() => fmtNum(fDrag)}
            tone="gold"
          >
            <circle r={9} className="fill-transparent stroke-transparent" />
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Beam(props: {
  values: number[];
  cnt: number[];
  den: number;
  labels: string[][] | null;
  fulcrum: number | null;
  tilt: number;
  xMin: number;
  xMax: number;
  yMax: number;
}) {
  const s = useStage();
  const { values, cnt, den, labels, fulcrum, tilt, xMin, xMax } = props;
  const gaps = values.slice(1).map((v, i) => Math.abs(v - values[i])).filter((g) => g > 0);
  const minGap = gaps.length ? Math.min(...gaps) : 1;
  const wPx = Math.min(54, Math.max(14, minGap * s.unitX * 0.62));
  const cellPx = s.unitY / den;
  const y0 = s.sy(0);
  const px = s.sx(fulcrum ?? (xMin + xMax) / 2);
  const ticks: number[] = [];
  const st = xMax - xMin > 14 ? 2 : 1;
  for (let v = Math.ceil(xMin / st) * st; v <= xMax + 1e-9; v += st) ticks.push(v);
  return (
    <g
      aria-hidden="true"
      className="pointer-events-none"
      style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${px}px ${y0}px`, transition: "transform 380ms cubic-bezier(.3,1.4,.5,1)" }}
    >
      {/* 시소 판 = 수직선 */}
      <rect x={s.plot.left} y={y0 - 2} width={s.plot.width} height={5} rx={2.5} className="fill-ink-soft" />
      {ticks.map((v) => (
        <g key={v}>
          <path d={`M${s.sx(v)} ${y0 + 3}v5`} className="stroke-ink-faint" strokeWidth={1} />
          {!values.includes(v) && (
            <text x={s.sx(v)} y={y0 + 19} textAnchor="middle" fontSize={11} className="fill-ink-faint" style={halo}>
              {fmtNum(v)}
            </text>
          )}
        </g>
      ))}
      {values.map((x, i) => {
        const cx = s.sx(x);
        const top = y0 - 2 - cnt[i] * cellPx;
        return (
          <g key={i}>
            {Array.from({ length: cnt[i] }, (_, k) => (
              <g key={k}>
                <rect
                  x={cx - wPx / 2}
                  y={y0 - 2 - (k + 1) * cellPx}
                  width={wPx}
                  height={cellPx}
                  className="fill-strand-data-soft stroke-strand-data"
                  strokeWidth={1.3}
                />
                {labels && cellPx >= 13 && wPx >= 26 && (
                  <text x={cx} y={y0 - 2 - (k + 0.5) * cellPx + 4} textAnchor="middle" fontSize={Math.min(11, cellPx - 3)} className="fill-ink">
                    {labels[i][k]}
                  </text>
                )}
              </g>
            ))}
            {cnt[i] > 0 && (
              <text x={cx} y={top - 6} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-strand-data" style={halo}>
                {cnt[i]}/{den}
              </text>
            )}
            <text x={cx} y={y0 + 20} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-strand-function" style={halo}>
              {fmtNum(x)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Fulcrum({ x, yMax, glow }: { x: number; yMax: number; glow: boolean }) {
  const s = useStage();
  const cx = s.sx(x);
  const y0 = s.sy(0) + 3;
  const h = Math.min(34, s.sy(-yMax * 0.3) - y0);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {glow && <circle cx={cx} cy={y0 + h * 0.55} r={h * 0.85} className="fill-gold-soft" />}
      <path d={`M${cx} ${y0}L${cx - h * 0.62} ${y0 + h}H${cx + h * 0.62}Z`} className="fill-gold stroke-surface" strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function Deviations({ values, cnt, mean, yMax }: { values: number[]; cnt: number[]; mean: number; yMax: number }) {
  const s = useStage();
  const mx = s.sx(mean);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {values.map((x, i) => {
        if (cnt[i] === 0) return null;
        const y = s.sy(-yMax * (0.38 + 0.07 * (i % 3)));
        const ex = s.sx(x);
        const d = tidy(x - mean);
        if (Math.abs(ex - mx) < 2) return null;
        const dir = ex > mx ? 1 : -1;
        return (
          <g key={i}>
            <path d={`M${mx} ${y}H${ex - dir * 6}`} className="stroke-strand-algebra" strokeWidth={2} />
            <path d={`M${ex} ${y}l${-dir * 7} -4.5v9z`} className="fill-strand-algebra" />
            <text x={(mx + ex) / 2} y={y - 5} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-strand-algebra" style={halo}>
              {d > 0 ? "+" : "−"}
              {fmtFrac(Math.abs(d), { maxDen: 400 })}
            </text>
          </g>
        );
      })}
      <path d={`M${mx} ${s.sy(0) + 36}V${s.sy(-yMax * 0.55)}`} className="stroke-gold" strokeWidth={1.5} strokeDasharray="4 3" />
    </g>
  );
}

function DistTable({ base, values, cnt, den, X, mean, spread }: { base: number[] | null; values: number[]; cnt: number[]; den: number; X: string; mean: number; spread: boolean }) {
  const cell = "border border-line px-2 py-1 text-center";
  const head = `${cell} bg-sunken font-medium text-ink-soft whitespace-nowrap`;
  const total = cnt.reduce((a, c) => a + c, 0);
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
        <tbody>
          {base && (
            <tr>
              <th className={head}>X</th>
              {base.map((x, i) => (
                <td key={i} className={`${cell} text-ink-soft`}>
                  {fmtNum(x)}
                </td>
              ))}
              <td className={cell} />
            </tr>
          )}
          <tr>
            <th className={head}>{X}</th>
            {values.map((x, i) => (
              <td key={i} className={`${cell} font-semibold text-strand-function`}>
                {fmtNum(x)}
              </td>
            ))}
            <td className={`${cell} text-ink-soft`}>합계</td>
          </tr>
          <tr>
            <th className={head}>
              P({X}={X.toLowerCase()})
            </th>
            {cnt.map((c, i) => (
              <td key={i} className={`${cell} font-semibold text-strand-data`}>
                {fr(c, den)}
              </td>
            ))}
            <td className={`${cell} ${total === den ? "text-good" : "text-bad"} font-semibold`}>{fr(total, den)}</td>
          </tr>
          {spread && (
            <>
              <tr>
                <th className={head}>편차</th>
                {values.map((x, i) => (
                  <td key={i} className={`${cell} text-strand-algebra`}>
                    {fmtFrac(tidy(x - mean), { maxDen: 400 })}
                  </td>
                ))}
                <td className={cell} />
              </tr>
              <tr>
                <th className={head}>(편차)² × 확률</th>
                {values.map((x, i) => (
                  <td key={i} className={`${cell} text-strand-algebra`}>
                    {fmtFrac(tidy((x - mean) ** 2 * (cnt[i] / den)), { maxDen: 400 })}
                  </td>
                ))}
                <td className={`${cell} font-semibold text-strand-algebra`}>
                  {fmtFrac(tidy(values.reduce((a, x, i) => a + (x - mean) ** 2 * (cnt[i] / den), 0)), { maxDen: 400 })}
                </td>
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}
