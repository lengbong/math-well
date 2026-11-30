"use client";
/**
 * 모눈 → 띠 → 원: 100칸 모눈(백분율)을 한 줄로 펴면 띠그래프, 띠를 둥글게 말면 원그래프가 된다.
 * 칸 하나는 언제나 1%. 모양이 바뀌어도 칸 수(백분율)는 그대로라는 것을 손으로 확인한다.
 *
 * 모양 값 t: 0 = 100칸 모눈, 1 = 띠그래프, 2 = 둥글게 만 고리, 3 = 원그래프
 *
 * params
 * - items: [{ name, count, tone? }] 항목(최대 6개). 색은 BandPieGraph와 같은 순서
 * - t: 처음 모양. 기본 min
 * - min, max: 슬라이더 범위(0~3). 기본 0, 3
 * - unit: 자료 단위. 기본 "명"
 * - title: 무엇을 조사했는지
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Readout,
  Slider,
  WidgetFrame,
  clamp,
  fmtNum,
  josa,
  tone as toneOf,
  useReportState,
  withDefaults,
  type Tone,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "모눈 → 띠 → 원",
  description:
    "100칸 모눈을 한 줄로 펴면 띠그래프, 띠를 둥글게 말면 원그래프가 되는 것을 봐요.",
  strand: "data",
  lab: true,
};

type Item = { name: string; count: number; tone?: Tone };
type Params = {
  items?: Item[];
  t?: number;
  min?: number;
  max?: number;
  unit?: string;
  title?: string;
};
type Shape = "grid" | "band" | "ring" | "pie" | "between";

export interface E6RatioGridBandPieState {
  t: number;
  shape: Shape;
  total: number;
}

const TONES: Tone[] = [
  "data",
  "function",
  "number",
  "geometry",
  "algebra",
  "soft",
];
const SHAPE_NAME: Record<Exclude<Shape, "between">, string> = {
  grid: "100칸 모눈",
  band: "띠그래프",
  ring: "둥글게 만 띠",
  pie: "원그래프",
};

const W = 336; // 띠(320)에 양옆 여백만: 390폭 화면에서 글자가 11px 아래로 줄지 않게
const H = 260;
const CX = W / 2;
const CY = H / 2 + 4;
const S = 21; // 모눈 한 칸
const L = 320; // 띠 길이
const BH = 40; // 띠 두께
const CW = L / 100;
const R1 = L / (2 * Math.PI); // 다 말았을 때 바깥 반지름
const RP = 96; // 원그래프 반지름

type P = [number, number];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);

function shapeOf(t: number): Shape {
  if (t < 0.02) return "grid";
  if (Math.abs(t - 1) < 0.02) return "band";
  if (Math.abs(t - 2) < 0.02) return "ring";
  if (t > 2.98) return "pie";
  return "between";
}

/**
 * 띠 위의 점(s: 왼쪽 끝에서 잰 길이 0~L, v: 바깥쪽 가장자리에서 안쪽으로 0~1, 음수는 바깥) → 화면 좌표.
 * t ∈ [1, 3]에서만 쓴다. 중심을 (0,0)에 두고 나중에 옮긴다.
 */
function bandPoint(s: number, v: number, t: number): P {
  if (t <= 1.0005) return [s - L / 2, v * BH];
  if (t <= 2) {
    const k = t - 1;
    const R = R1 / k;
    // 왼쪽 끝(0%)을 맨 위에 붙잡아 두고 시계 방향으로 만다. 다 말면 0%가 처음부터 원의 맨 위에 있다
    const phi = s / R;
    const r = R - v * BH;
    return [r * Math.sin(phi), -r * Math.cos(phi) + R];
  }
  const u = ease(t - 2);
  const rOut = lerp(R1, RP, u);
  const rIn = lerp(R1 - BH, 0, u);
  const r = v < 0 ? rOut - v * BH : rOut - v * (rOut - rIn);
  const phi = s / R1;
  return [r * Math.sin(phi), -r * Math.cos(phi)];
}

export default function E6RatioGridBandPie({
  params,
  onState,
}: WidgetProps<Params, E6RatioGridBandPieState>) {
  const p = withDefaults(params, {
    items: [
      { name: "떡볶이", count: 8 },
      { name: "짜장면", count: 5 },
      { name: "돈가스", count: 4 },
      { name: "카레", count: 3 },
    ] as Item[],
    t: undefined as number | undefined,
    min: 0,
    max: 3,
    unit: "명",
    title: "",
  });
  const lo = clamp(p.min, 0, 3);
  const hi = clamp(p.max, lo, 3);
  const [t, setT] = useState(() => clamp(p.t ?? lo, lo, hi));
  const items = p.items.slice(0, 6).map((it, i) => ({
    name: it.name,
    count: Math.max(0, Math.round(it.count)),
    tone: it.tone ?? TONES[i % TONES.length],
  }));
  const total = items.reduce((a, b) => a + b.count, 0);
  const shape = shapeOf(t);
  useReportState(onState, { t, shape, total });

  // 항목 i가 차지하는 백분율 구간 [from, to)
  const ranges: { from: number; to: number }[] = [];
  let acc = 0;
  for (const it of items) {
    const from = total > 0 ? (acc / total) * 100 : 0;
    acc += it.count;
    ranges.push({ from, to: total > 0 ? (acc / total) * 100 : 0 });
  }
  const catOf = (j: number) =>
    ranges.findIndex((r) => j + 0.5 >= r.from && j + 0.5 < r.to);
  const perOne = total > 0 ? 100 / total : 0;
  const pct = (c: number) =>
    total > 0 ? fmtNum((c / total) * 100, { digits: 1 }) : "0";

  const name =
    shape === "between"
      ? t < 1
        ? "모눈을 펴는 중"
        : t < 2
          ? "띠를 마는 중"
          : "가운데를 채우는 중"
      : SHAPE_NAME[shape];

  return (
    <WidgetFrame
      title={p.title || undefined}
      hint="슬라이더를 끌어 모양을 바꿔 보세요. 칸 수는 그대로일까요?"
      readout={
        <>
          <Readout label="지금 모양" tone="data" emphasis>
            {name}
          </Readout>
          <Readout label="전체">
            {total}
            {p.unit} = 100칸
          </Readout>
          <Readout label={`1${josa(p.unit, "이/가")} 차지하는 칸`}>
            {fmtNum(perOne, { digits: 2 })}칸
          </Readout>
        </>
      }
      controls={
        <Slider
          label="모양 바꾸기"
          value={t}
          onChange={setT}
          min={lo}
          max={hi}
          step={0.05}
          marks={[0, 1, 2, 3].filter((m) => m >= lo && m <= hi)}
          format={(v) => {
            const sh = shapeOf(v);
            return sh === "between" ? "…" : SHAPE_NAME[sh];
          }}
          valueText={(v) => {
            const sh = shapeOf(v);
            return sh === "between"
              ? `모양 바꾸는 중 ${fmtNum(v)}`
              : SHAPE_NAME[sh];
          }}
          tone="data"
        />
      }
      footer={
        <div className="flex flex-wrap gap-x-5 gap-y-1.5">
          {items.map((it, i) => (
            <span
              key={it.name + i}
              className="inline-flex items-center gap-1.5 text-sm"
            >
              <span
                className={`inline-block size-2.5 rounded-full ${toneOf(it.tone).bg}`}
              />
              <span className="text-ink">{it.name}</span>
              <span className="tabular-nums text-ink-soft">
                {it.count}
                {p.unit} → {pct(it.count)}칸 = {pct(it.count)}%
              </span>
            </span>
          ))}
        </div>
      }
    >
      <Drawing t={t} items={items} ranges={ranges} catOf={catOf} pct={pct} />
    </WidgetFrame>
  );
}

function Drawing({
  t,
  items,
  ranges,
  catOf,
  pct,
}: {
  t: number;
  items: { name: string; count: number; tone: Tone }[];
  ranges: { from: number; to: number }[];
  catOf: (j: number) => number;
  pct: (c: number) => string;
}) {
  // 1) 칸 100개의 네 꼭짓점(중심 (0,0) 기준)
  const gridCorner = (j: number, du: number, dv: number): P => {
    const c = j % 10;
    const r = Math.floor(j / 10);
    return [(c + du - 5) * S, (r + dv - 5) * S];
  };
  const corner = (j: number, du: number, dv: number): P => {
    if (t < 1) {
      const k = ease(t);
      const g = gridCorner(j, du, dv);
      const b = bandPoint((j + du) * CW, dv, 1);
      return [lerp(g[0], b[0], k), lerp(g[1], b[1], k)];
    }
    // 휘어진 칸은 가장자리에 점을 하나 더 찍어 매끄럽게
    return bandPoint((j + du) * CW, dv, t);
  };
  const cells = Array.from({ length: 100 }, (_, j) => {
    const pts: P[] = [
      corner(j, 0, 0),
      corner(j, 0.5, 0),
      corner(j, 1, 0),
      corner(j, 1, 1),
      corner(j, 0.5, 1),
      corner(j, 0, 1),
    ];
    return { j, cat: catOf(j), pts };
  });

  // 2) 모양의 상자 가운데가 무대 가운데에 오게
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const c of cells)
    for (const [x, y] of c.pts) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  const ox = CX - (x0 + x1) / 2;
  const oy = CY - (y0 + y1) / 2;
  const T = ([x, y]: P): P => [x + ox, y + oy];

  // 3) 눈금(띠·원에서만): 바깥 가장자리 1칸마다
  const tickOpacity = clamp((t - 0.7) / 0.3, 0, 1);
  const ticks =
    tickOpacity > 0
      ? Array.from({ length: 101 }, (_, m) => {
          const len = m % 10 === 0 ? 0.24 : m % 5 === 0 ? 0.15 : 0.08;
          const a = T(bandPoint(m * CW, 0, Math.max(1, t)));
          const b = T(bandPoint(m * CW, -len, Math.max(1, t)));
          return { m, a, b };
        })
      : [];
  const tickLabels = [0, 25, 50, 75].map((m) => ({
    m,
    at: T(bandPoint(m * CW + (m === 0 ? 5 : 0), -0.6, Math.max(1, t))),
  }));

  // 4) 항목 이름표: 구간 가운데 칸의 가운데
  const labelAt = (from: number, to: number): P => {
    const mid = (from + to) / 2;
    if (t < 1) {
      const k = ease(t);
      // 모눈에서는 그 항목이 차지한 칸들의 한가운데(무게중심)
      let gx = 0, gy = 0, cnt = 0;
      for (let j = Math.round(from); j < Math.round(to); j++) {
        const q = gridCorner(j, 0.5, 0.5);
        gx += q[0];
        gy += q[1];
        cnt++;
      }
      const g: P = cnt ? [gx / cnt, gy / cnt] : gridCorner(clamp(Math.floor(mid), 0, 99), 0.5, 0.5);
      const b = bandPoint(mid * CW, 0.5, 1);
      return T([lerp(g[0], b[0], k), lerp(g[1], b[1], k)]);
    }
    const v = t > 2 ? lerp(0.5, 0.4, ease(t - 2)) : 0.5;
    return T(bandPoint(mid * CW, v, t));
  };

  const desc = items.map((it) => `${it.name} ${pct(it.count)}칸`).join(", ");
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto block h-auto w-full max-w-[28rem]"
      role="img"
      aria-label={`100칸으로 나눈 그림: ${desc}`}
    >
      {cells.map(({ j, cat, pts }) => {
        const d =
          pts
            .map(
              (q, i) =>
                `${i ? "L" : "M"}${T(q)[0].toFixed(2)} ${T(q)[1].toFixed(2)}`,
            )
            .join("") + "Z";
        return (
          <path
            key={j}
            d={d}
            className={
              cat < 0
                ? "fill-sunken stroke-line"
                : `${toneOf(items[cat].tone).fill} ${t < 0.5 ? "stroke-surface" : toneOf(items[cat].tone).stroke}`
            }
            strokeWidth={t < 0.5 ? 1 : 0.6}
            opacity={0.88}
          />
        );
      })}
      {/* 경계선은 띠 자리에 그리므로, 모눈이 거의 다 펴진 뒤에만 */}
      {t >= 0.95 &&
        ranges.slice(1).map(({ from }, i) => {
          if (from <= 0 || from >= 100) return null;
          const a = T(bandPoint(from * CW, 0, Math.max(1, t)));
          const b = T(bandPoint(from * CW, 1, Math.max(1, t)));
          return (
            <line
              key={`edge${i}`}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              className="stroke-surface"
              strokeWidth={2}
            />
          );
        })}
      {ticks.map(({ m, a, b }) => (
        <line
          key={m}
          x1={a[0]}
          y1={a[1]}
          x2={b[0]}
          y2={b[1]}
          className="stroke-ink-faint"
          strokeWidth={m % 10 === 0 ? 1.1 : 0.6}
          opacity={tickOpacity}
        />
      ))}
      {tickOpacity > 0.5 &&
        tickLabels.map(({ m, at }) => (
          <text
            key={m}
            x={at[0]}
            y={at[1] + 3}
            textAnchor="middle"
            className="fill-ink-faint text-[12px]"
            opacity={tickOpacity}
          >
            {m}
          </text>
        ))}
      {items.map((it, i) => {
        const { from, to } = ranges[i];
        if (to - from < 7 || (t > 0.15 && t < 0.85) || (t > 1.15 && t < 2.7))
          return null;
        const [x, y] = labelAt(from, to);
        return (
          <g key={it.name + i} className="pointer-events-none">
            <text
              x={x}
              y={y - 3}
              textAnchor="middle"
              className={`fill-surface ${toneOf(it.tone).stroke} text-[12px] font-semibold`}
              strokeWidth={3}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {it.name}
            </text>
            <text
              x={x}
              y={y + 13}
              textAnchor="middle"
              className={`fill-surface ${toneOf(it.tone).stroke} text-[12px]`}
              strokeWidth={3}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {pct(it.count)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
