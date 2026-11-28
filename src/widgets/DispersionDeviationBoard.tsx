"use client";
/**
 * 편차·분산·표준편차 판: 변량 하나가 한 줄을 차지하고, 점을 좌우로 끌면
 * 평균선에서 그 점까지의 화살표(편차)가 늘었다 줄었다 한다.
 * 아래 막대는 편차의 제곱이고, 막대 높이의 평균(점선)이 분산이다.
 * 평균 ± 표준편차 띠를 겹쳐 "흩어진 정도"를 눈으로 본다.
 *
 * params
 * - data: 처음 자료(정수). 기본 [4, 6, 7, 8, 10]
 * - min, max: 수직선 범위(정수). 기본 0, 12
 * - unit: 단위(예: "점"). 기본 ""
 * - names: 줄 이름(예: ["1발", "2발"]). 기본 없음
 * - show: 보일 것 ["deviation", "square", "sd"]. 기본 셋 다
 * - movable: 끌 수 있는 점의 번호(0부터). 기본 전부
 * - table: 아래에 변량·편차·(편차)² 표. 기본 true
 *
 * onState: { values(주어진 순서), n, sum, mean, deviations, devSum, squares, sqSum, variance, sd }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Readout,
  Stage,
  WidgetFrame,
  arrowHead,
  clamp,
  cleanFloat,
  fmtNum,
  fmtSigned,
  onHorizontal,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "편차·분산·표준편차 판",
  description: "점을 끌어 편차 화살표와 편차의 제곱 막대가 어떻게 변하는지 보고, 분산과 표준편차가 무엇을 재는지 알아채요.",
  strand: "data",
  lab: true,
};

type Show = "deviation" | "square" | "sd";

export interface DispersionState {
  values: number[];
  n: number;
  sum: number;
  mean: number;
  deviations: number[];
  devSum: number;
  squares: number[];
  sqSum: number;
  variance: number;
  sd: number;
}

type Params = {
  data?: number[];
  min?: number;
  max?: number;
  unit?: string;
  names?: string[];
  show?: Show[];
  movable?: number[];
  table?: boolean;
};

/** 평균·편차·분산·표준편차(분산 = 편차의 제곱의 평균, 표준편차 = 분산의 양의 제곱근) */
export function dispersionOf(values: number[]): DispersionState {
  const n = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = n ? cleanFloat(sum / n) : NaN;
  const deviations = values.map((v) => cleanFloat(v - sum / n));
  const devSum = cleanFloat(deviations.reduce((a, b) => a + b, 0));
  const squares = deviations.map((d) => cleanFloat(d * d));
  const sqSum = cleanFloat(squares.reduce((a, b) => a + b, 0));
  const variance = n ? cleanFloat(sqSum / n) : NaN;
  const sd = cleanFloat(Math.sqrt(variance));
  return { values: [...values], n, sum, mean, deviations, devSum: Math.abs(devSum) < 1e-9 ? 0 : devSum, squares, sqSum, variance, sd };
}

/** 딱 떨어지면(소수 둘째 자리까지) 그대로, 아니면 "약 2.83" */
export const approx = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Math.abs(r - v) < 1e-9 ? fmtNum(v) : `약 ${fmtNum(r)}`;
};

const ROW = 34;
const TOP = 26; // 평균 이름표
const AXIS = 46; // 눈금 숫자 + 표준편차 괄호

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

export default function DispersionDeviationBoard({ params, onState }: WidgetProps<Params, DispersionState>) {
  const p = withDefaults(params, {
    data: [4, 6, 7, 8, 10] as number[],
    min: 0,
    max: 12,
    unit: "",
    names: undefined as string[] | undefined,
    show: ["deviation", "square", "sd"] as string[],
    movable: undefined as number[] | undefined,
    table: true,
  });
  const min = Math.round(p.min);
  const max = Math.max(min + 2, Math.round(p.max));
  const [vals, setVals] = useState<number[]>(() => p.data.map((v) => clamp(Math.round(v), min, max)));
  const [movable] = useState(() => (p.movable ? new Set(p.movable) : null));
  const show = new Set(p.show as Show[]);
  const st = dispersionOf(vals);
  useReportState(onState, st);
  const n = st.n;
  const u = p.unit;
  const named = !!p.names?.length;

  const setAt = (i: number, v: number) => setVals((a) => (a[i] === v ? a : a.map((x, j) => (j === i ? v : x))));

  return (
    <WidgetFrame
      hint="점을 좌우로 끌어 보세요(Tab → 화살표도 돼요)"
      readout={
        <>
          <Readout label="평균" tone="data" emphasis>
            {approx(st.mean)}
            {u}
          </Readout>
          {show.has("deviation") && <Readout label="편차의 합">{fmtNum(st.devSum)}</Readout>}
          {show.has("square") && (
            <Readout label="분산" tone="function" emphasis>
              {approx(st.variance)}
            </Readout>
          )}
          {show.has("sd") && (
            <Readout label="표준편차" tone="gold" emphasis>
              {approx(st.sd)}
              {u}
            </Readout>
          )}
        </>
      }
      footer={p.table ? <DevTable st={st} show={show} names={p.names} /> : undefined}
    >
      <Stage
        xMin={min - 0.5}
        xMax={max + 0.5}
        yMin={0}
        yMax={n}
        height={n * ROW + TOP + AXIS}
        padding={{ top: TOP, bottom: AXIS, left: named ? 40 : 8, right: 8 }}
        label={`자료 ${n}개, 평균 ${approx(st.mean)}, 분산 ${approx(st.variance)}, 표준편차 ${approx(st.sd)}`}
      >
        <Rows st={st} show={show} min={min} max={max} names={p.names} unit={u} />
        {vals.map((v, i) => {
          const can = !movable || movable.has(i);
          const y = n - i - 0.5;
          return (
            <DragPoint
              key={i}
              x={v}
              y={y}
              label={p.names?.[i] ?? `자료 ${i + 1}`}
              snap={[1, 0]}
              keyStep={1}
              constrain={onHorizontal(y, min, max)}
              onChange={([x]) => setAt(i, clamp(Math.round(x), min, max))}
              valueText={() => `${v}${u}, 편차 ${fmtNum(st.deviations[i])}`}
              aria={{ now: v, min, max }}
              bubble={() => `${v}${u}`}
              tone="data"
              radius={9}
              disabled={!can}
            >
              <circle r={9} className={`${can ? "fill-strand-data" : "fill-ink-faint"} stroke-surface`} strokeWidth={2} />
            </DragPoint>
          );
        })}
      </Stage>
      {show.has("square") && <SquareBars st={st} names={p.names} />}
    </WidgetFrame>
  );
}

function Rows({ st, show, min, max, names, unit }: { st: DispersionState; show: Set<Show>; min: number; max: number; names?: string[]; unit: string }) {
  const s = useStage();
  const n = st.n;
  const ay = s.sy(0);
  const mx = s.sx(st.mean);
  const step = s.unitX >= 26 ? 1 : s.unitX >= 13 ? 2 : 5;
  const ticks: number[] = [];
  for (let v = min; v <= max; v++) ticks.push(v);
  const sdOn = show.has("sd") && st.sd > 0;
  const lo = s.sx(st.mean - st.sd);
  const hi = s.sx(st.mean + st.sd);
  const inside = (x: number, half: number) => clamp(x, s.plot.left + half, s.plot.right - half);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {/* 평균 ± 표준편차 띠 */}
      {sdOn && <rect x={lo} y={s.sy(n)} width={hi - lo} height={ay - s.sy(n)} className="fill-gold-soft" opacity={0.75} />}
      {/* 줄 */}
      {st.values.map((_, i) => {
        const y = s.sy(n - i - 0.5);
        return (
          <g key={i}>
            <path d={`M${s.plot.left} ${y}H${s.plot.right}`} className="stroke-line" strokeWidth={1} />
            {names?.[i] && (
              <text x={s.plot.left - 6} y={y + 4} textAnchor="end" fontSize={11} className="fill-ink-soft">
                {names[i]}
              </text>
            )}
          </g>
        );
      })}
      {/* 수직선 */}
      <path d={`M${s.plot.left} ${ay}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {ticks.map((v) => {
        const big = (v - min) % step === 0;
        return (
          <g key={v}>
            <path d={`M${s.sx(v)} ${ay}v${big ? 6 : 3}`} className="stroke-ink-soft" strokeWidth={1} />
            {big && (
              <text x={s.sx(v)} y={ay + 18} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
                {v}
              </text>
            )}
          </g>
        );
      })}
      {/* 표준편차 괄호: 평균에서 오른쪽으로 표준편차만큼 */}
      {sdOn && (
        <g>
          <path d={`M${mx} ${ay + 26}v6H${hi}v-6`} fill="none" className="stroke-gold" strokeWidth={1.5} />
          <text x={inside((mx + hi) / 2, 40)} y={ay + 44} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-gold" style={halo}>
            표준편차 {approx(st.sd)}
            {unit}
          </text>
        </g>
      )}
      {/* 평균선 */}
      <path d={`M${mx} ${ay}V${s.sy(n) - 4}`} className="stroke-strand-data" strokeWidth={2} strokeDasharray="5 4" />
      <text x={inside(mx, 36)} y={s.sy(n) - 9} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-strand-data" style={halo}>
        평균 {approx(st.mean)}
        {unit}
      </text>
      {/* 편차 화살표 */}
      {show.has("deviation") &&
        st.values.map((v, i) => {
          const d = st.deviations[i];
          const y = s.sy(n - i - 0.5);
          const x1 = s.sx(v);
          const pos = d > 0;
          const cls = pos ? "strand-function" : "strand-algebra";
          if (Math.abs(d) < 1e-9)
            return (
              <text key={i} x={x1 + 14} y={y - 8} fontSize={11} fontWeight={600} className="fill-ink-soft" style={halo}>
                0
              </text>
            );
          const len = Math.abs(x1 - mx);
          const tipX = x1 + (pos ? -10 : 10); // 점 가장자리에서 멈춘다
          return (
            <g key={i}>
              {len > 12 && (
                <>
                  <path d={`M${mx} ${y}H${tipX}`} className={pos ? "stroke-strand-function" : "stroke-strand-algebra"} strokeWidth={2.5} />
                  <path d={arrowHead([tipX, y], pos ? 1 : -1, 0, 8)} className={pos ? "fill-strand-function" : "fill-strand-algebra"} />
                </>
              )}
              <text
                x={(mx + x1) / 2}
                y={y - 8}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                className={cls === "strand-function" ? "fill-strand-function" : "fill-strand-algebra"}
                style={halo}
              >
                {fmtSigned(cleanFloat(Math.round(d * 100) / 100))}
              </text>
            </g>
          );
        })}
    </g>
  );
}

/** 편차의 제곱 막대: 막대 높이의 평균(점선) = 분산 */
function SquareBars({ st, names }: { st: DispersionState; names?: string[] }) {
  const n = st.n;
  const top = Math.max(4, Math.ceil(Math.max(...st.squares, st.variance) / 4) * 4);
  return (
    <div className="mt-1 border-t border-dashed border-line pt-1">
      <p className="px-2 text-xs text-ink-faint">(편차)² 막대 — 점선은 막대 높이의 평균, 곧 분산</p>
      <Stage xMin={0} xMax={n} yMin={0} yMax={top} height={150} padding={{ top: 18, bottom: 22, left: 34, right: 12 }} label={`편차의 제곱 ${st.squares.map((q) => fmtNum(q)).join(", ")}, 분산 ${approx(st.variance)}`}>
        <Bars st={st} top={top} names={names} />
      </Stage>
    </div>
  );
}

function Bars({ st, top, names }: { st: DispersionState; top: number; names?: string[] }) {
  const s = useStage();
  const ys = top <= 8 ? 2 : top <= 20 ? 4 : top <= 40 ? 10 : 20;
  const yt: number[] = [];
  for (let v = 0; v <= top; v += ys) yt.push(v);
  const w = Math.min(36, s.unitX * 0.6);
  const vy = s.sy(st.variance);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {yt.map((v) => (
        <g key={v}>
          {v > 0 && <path d={`M${s.plot.left} ${s.sy(v)}H${s.plot.right}`} className="stroke-line" strokeWidth={1} />}
          <text x={s.plot.left - 6} y={s.sy(v) + 4} textAnchor="end" fontSize={11} className="fill-ink-soft" style={halo}>
            {v}
          </text>
        </g>
      ))}
      <path d={`M${s.plot.left} ${s.sy(0)}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {st.squares.map((q, i) => {
        const cx = s.sx(i + 0.5);
        const y = s.sy(q);
        return (
          <g key={i}>
            <rect x={cx - w / 2} y={y} width={w} height={s.sy(0) - y} rx={2} className="fill-strand-function-soft stroke-strand-function" strokeWidth={1.5} style={{ transition: "y 160ms ease-out, height 160ms ease-out" }} />
            <text x={cx} y={y - 5} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-strand-function" style={halo}>
              {fmtNum(q)}
            </text>
            <text x={cx} y={s.sy(0) + 15} textAnchor="middle" fontSize={10} className="fill-ink-faint">
              {names?.[i] ?? i + 1}
            </text>
          </g>
        );
      })}
      <path d={`M${s.plot.left} ${vy}H${s.plot.right}`} className="stroke-strand-function" strokeWidth={2} strokeDasharray="6 4" />
      <text x={s.plot.right} y={vy - 5} textAnchor="end" fontSize={11} fontWeight={700} className="fill-strand-function" style={halo}>
        분산 {approx(st.variance)}
      </text>
    </g>
  );
}

function DevTable({ st, show, names }: { st: DispersionState; show: Set<Show>; names?: string[] }) {
  const cell = "px-1.5 py-1 text-center tabular-nums";
  const head = "px-1.5 py-1 text-left text-xs font-normal whitespace-nowrap text-ink-faint";
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <tbody>
          <tr className="border-b border-line">
            <th className={head} scope="row"></th>
            {st.values.map((_, i) => (
              <td key={i} className={`${cell} text-xs text-ink-faint`}>
                {names?.[i] ?? i + 1}
              </td>
            ))}
            <td className={`${cell} text-xs text-ink-faint`}>합</td>
          </tr>
          <tr className="border-b border-line">
            <th className={head} scope="row">
              변량
            </th>
            {st.values.map((v, i) => (
              <td key={i} className={`${cell} text-ink`}>
                {v}
              </td>
            ))}
            <td className={`${cell} text-ink-soft`}>{st.sum}</td>
          </tr>
          {show.has("deviation") && (
            <tr className="border-b border-line">
              <th className={head} scope="row">
                편차
              </th>
              {st.deviations.map((d, i) => (
                <td key={i} className={`${cell} ${d > 0 ? "text-strand-function" : d < 0 ? "text-strand-algebra" : "text-ink-soft"}`}>
                  {fmtNum(d)}
                </td>
              ))}
              <td className={`${cell} font-semibold text-ink`}>{fmtNum(st.devSum)}</td>
            </tr>
          )}
          {show.has("square") && (
            <tr>
              <th className={head} scope="row">
                (편차)²
              </th>
              {st.squares.map((q, i) => (
                <td key={i} className={`${cell} text-strand-function`}>
                  {fmtNum(q)}
                </td>
              ))}
              <td className={`${cell} font-semibold text-ink`}>{fmtNum(st.sqSum)}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
