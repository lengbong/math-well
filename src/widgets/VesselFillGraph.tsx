"use client";
/**
 * 그릇에 물 붓기: 모양이 다른 그릇에 일정한 빠르기로 물을 부으면 물의 높이–시간 그래프가 어떻게 휘는지 본다.
 * 좁은 곳에서는 높이가 빨리(그래프가 가파르게), 넓은 곳에서는 천천히(완만하게) 오른다.
 * 퍼즐: 점선 그래프를 보고 그 그래프를 만드는 그릇을 골라 끝까지 물을 채운다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { useSvgFit } from "@/widgets/M1SvgFit";
import {
  FunctionPlot,
  PlaybackControls,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  useAnimation,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "그릇에 물 붓기",
  description: "모양이 다른 그릇에 물을 일정하게 부으며 물의 높이 그래프가 어떻게 휘는지 봐요.",
  strand: "function",
  lab: true,
};

export type VesselId = "cylinder" | "wideTop" | "wideBottom" | "twoStep" | "bulb";

/**
 * params
 * - vessels: 고를 수 있는 그릇. 기본 전부 ["cylinder", "wideTop", "wideBottom", "twoStep", "bulb"]
 * - vessel: 처음 그릇. 기본 vessels[0]
 * - target: 이 그릇의 그래프를 점선으로 보여 준다(퍼즐: 어떤 그릇인지 맞히기). 이름은 보이지 않는다
 * - compare: 지금까지 채워 본 그릇들의 그래프를 흐리게 남기기. 기본 false
 *
 * onState: { vessel, t, height, full, matchesTarget: boolean|null }
 *   t: 0~10(초), height: 0~10(cm), full: 끝까지 채웠는지
 */
type Params = {
  vessels?: VesselId[];
  vessel?: VesselId;
  target?: VesselId;
  compare?: boolean;
};

export interface VesselFillGraphState {
  vessel: VesselId;
  t: number;
  height: number;
  full: boolean;
  matchesTarget: boolean | null;
}

const H = 10; // 그릇 높이(cm)
const T = 10; // 가득 차는 시간(초)
const ALL: VesselId[] = ["cylinder", "wideTop", "wideBottom", "twoStep", "bulb"];

/** 높이 h에서의 반지름(그림 단위). 단면의 넓이는 반지름의 제곱에 비례한다. */
const PROFILE: Record<VesselId, { name: string; r: (h: number) => number }> = {
  cylinder: { name: "원기둥", r: () => 2.2 },
  wideTop: { name: "위가 넓은 그릇", r: (h) => 0.9 + 0.27 * h },
  wideBottom: { name: "아래가 넓은 그릇", r: (h) => 3.6 - 0.27 * h },
  twoStep: { name: "아래가 넓은 두 단 그릇", r: (h) => (h < 5 ? 3 : 1.5) },
  bulb: { name: "가운데가 볼록한 병", r: (h) => 1 + 2.3 * Math.sin((Math.PI * h) / H) },
};

const N = 400;
/** 높이–부피 누적표 → 시간 t의 물 높이 h(t) (부어 넣는 빠르기는 일정, T초에 가득) */
function makeHeightFn(id: VesselId) {
  const r = PROFILE[id].r;
  const vol: number[] = [0];
  for (let i = 1; i <= N; i++) {
    const hm = ((i - 0.5) * H) / N;
    vol.push(vol[i - 1] + r(hm) ** 2 * (H / N));
  }
  const total = vol[N];
  return (t: number) => {
    const target = (clamp(t, 0, T) / T) * total;
    let lo = 0;
    let hi = N;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (vol[mid] <= target) lo = mid;
      else hi = mid;
    }
    const span = vol[hi] - vol[lo] || 1;
    return ((lo + (target - vol[lo]) / span) * H) / N;
  };
}
const HF: Record<VesselId, (t: number) => number> = Object.fromEntries(ALL.map((id) => [id, makeHeightFn(id)])) as Record<VesselId, (t: number) => number>;

export default function VesselFillGraph({ params, onState }: WidgetProps<Params, VesselFillGraphState>) {
  const p = withDefaults(params, {
    vessels: ALL as string[],
    vessel: undefined as string | undefined,
    target: undefined as string | undefined,
    compare: false,
  });
  const vessels = (p.vessels.filter((v) => ALL.includes(v as VesselId)) as VesselId[]).slice(0, 5);
  const list = vessels.length ? vessels : ALL;
  const target = ALL.includes(p.target as VesselId) ? (p.target as VesselId) : null;
  const [vessel, setVessel] = useState<VesselId>(() => (list.includes(p.vessel as VesselId) ? (p.vessel as VesselId) : list[0]));
  const [tried, setTried] = useState<VesselId[]>([]);
  const anim = useAnimation({ duration: T, speed: 2 });
  const t = clamp(anim.t, 0, T);
  const f = HF[vessel];
  const h = f(t);
  const full = t >= T - 1e-9;

  const choose = (v: VesselId) => {
    if (p.compare && t > 0 && !tried.includes(vessel)) setTried((a) => [...a, vessel]);
    setVessel(v);
    anim.reset();
  };

  useReportState(onState, {
    vessel,
    t: cleanFloat(Math.round(t * 10) / 10),
    height: cleanFloat(Math.round(h * 10) / 10),
    full,
    matchesTarget: target ? vessel === target : null,
  });

  // 지금 순간 높이가 오르는 빠르기(cm/초)
  const ra = clamp(t - 0.05, 0, T);
  const rb = clamp(t + 0.05, 0, T);
  const rate = rb > ra ? (f(rb) - f(ra)) / (rb - ra) : 0;
  const speedWord = rate > 1.6 ? "빠르게" : rate < 0.7 ? "천천히" : "보통 빠르기로";

  return (
    <WidgetFrame
      hint="그릇을 고르고 ▶ 또는 시간 막대로 물을 부어요"
      readout={
        <>
          <Readout label="시간">{`${fmtNum(t, { digits: 1 })}초`}</Readout>
          <Readout label="물의 높이" tone="function">{`${fmtNum(h, { digits: 1 })} cm`}</Readout>
          <Readout label="높이가 오르는 빠르기">{full ? "가득 찼어요" : t === 0 ? "—" : speedWord}</Readout>
          {target && full && (
            <Readout tone={vessel === target ? "good" : "bad"} emphasis>
              {vessel === target ? "점선 그래프와 꼭 맞아요!" : "점선 그래프와 달라요"}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <Segmented
            label="그릇 고르기"
            value={vessel}
            onChange={choose}
            options={list.map((v) => ({ value: v, label: <VesselIcon id={v} />, ariaLabel: PROFILE[v].name }))}
          />
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <PlaybackControls anim={anim} />
            <Slider
              label="시간"
              value={cleanFloat(Math.round(t * 10) / 10)}
              onChange={(v) => {
                anim.pause();
                anim.seek(v);
              }}
              min={0}
              max={T}
              step={0.1}
              unit="초"
              className="min-w-48 flex-1"
            />
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2">
        <VesselView id={vessel} h={h} />
        <Stage
          xMin={0}
          xMax={T + 0.4}
          yMin={0}
          yMax={H + 0.6}
          aspect={0.9}
          padding={{ top: 14, right: 12, bottom: 24, left: 30 }}
          grid={{ step: 1 }}
          axes={{ xLabel: "시간(초)", yLabel: "높이(cm)", step: 2 }}
          label={`물의 높이 그래프. ${fmtNum(t, { digits: 1 })}초에 ${fmtNum(h, { digits: 1 })} cm`}
        >
          {target && (
            <>
              <FunctionPlot f={HF[target]} domain={[0, T]} tone="soft" weight={6} opacity={0.25} />
              <FunctionPlot f={HF[target]} domain={[0, T]} tone="soft" weight={1.5} dashed />
            </>
          )}
          {tried
            .filter((v) => v !== vessel)
            .map((v) => (
              <FunctionPlot key={v} f={HF[v]} domain={[0, T]} tone="faint" weight={1.5} opacity={0.6} />
            ))}
          {t > 0 && <FunctionPlot f={f} domain={[0, t]} tone="function" weight={3} />}
          <Segment from={[t, 0]} to={[t, h]} tone="faint" weight={1} dashed />
          <Point x={t} y={h} tone="ink" radius={5.5} />
        </Stage>
      </div>
    </WidgetFrame>
  );
}

/** 그릇 단면과 차오른 물 */
function VesselView({ id, h }: { id: VesselId; h: number }) {
  const W = 160;
  const VH = 220;
  const { ref: svgRef, fs } = useSvgFit(W);
  const cx = W / 2;
  const top = 14;
  const bot = 206;
  const k = 17; // 반지름 1 = 17px
  const r = PROFILE[id].r;
  const yOf = (hh: number) => bot - ((bot - top) * hh) / H;
  const M = 60;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= M; i++) {
    const hh = (i * H) / M;
    left.push(`${cx - r(hh) * k},${yOf(hh)}`);
    right.push(`${cx + r(hh) * k},${yOf(hh)}`);
  }
  // twoStep은 계단이 꺾이도록 점을 보탠다
  const outline = id === "twoStep" ? stepOutline(cx, k, yOf) : `M${left.reverse().join(" L")} L${right.join(" L")}`;
  const water: string[] = [];
  const steps = Math.max(2, Math.ceil((h / H) * M));
  for (let i = 0; i <= steps; i++) {
    const hh = (h * i) / steps;
    water.push(`${cx - r(Math.min(hh, H - 1e-6)) * k},${yOf(hh)}`);
  }
  for (let i = steps; i >= 0; i--) {
    const hh = (h * i) / steps;
    water.push(`${cx + r(Math.min(hh, H - 1e-6)) * k},${yOf(hh)}`);
  }
  // 좁은 화면에서 글자를 키우면 이름이 그릇 바닥에 닿거나 옆이 잘린다: 그때만 아래를 늘리고, 긴 이름은 폭에 맞춘다
  const name = PROFILE[id].name;
  const fsz = fs(11);
  const grown = fsz > 11;
  const vh = grown ? Math.max(VH, bot + fsz + 10) : VH;
  const nameWidth = [...name].reduce((w, ch) => w + (ch === " " ? 0.3 : 1), 0) * fsz;
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${vh}`} className="mx-auto block h-auto w-full max-w-48" role="img" aria-label={`${PROFILE[id].name}에 물이 ${fmtNum(h, { digits: 1 })} cm 차 있어요`}>
      {h > 0.01 && <path d={`M${water.join(" L")} Z`} className="fill-strand-function-soft stroke-strand-function" strokeWidth={1.5} />}
      <path d={outline} className="stroke-ink-soft" strokeWidth={3} fill="none" strokeLinejoin="round" />
      <text
        x={cx}
        y={grown ? vh - 4 : VH - 1}
        textAnchor="middle"
        fontSize={fsz}
        className="fill-ink-faint"
        {...(grown && nameWidth > W - 6 ? { textLength: W - 6, lengthAdjust: "spacingAndGlyphs" as const } : {})}
      >
        {name}
      </text>
    </svg>
  );
}

function stepOutline(cx: number, k: number, yOf: (h: number) => number) {
  const a = 3 * k;
  const b = 1.5 * k;
  return `M${cx - b},${yOf(H)} L${cx - b},${yOf(5)} L${cx - a},${yOf(5)} L${cx - a},${yOf(0)} L${cx + a},${yOf(0)} L${cx + a},${yOf(5)} L${cx + b},${yOf(5)} L${cx + b},${yOf(H)}`;
}

/** 고르기 단추 안의 작은 그릇 그림 */
function VesselIcon({ id }: { id: VesselId }) {
  const r = PROFILE[id].r;
  const k = 3.2;
  const y = (hh: number) => 26 - hh * 2.2;
  const pts: string[] = [];
  const M = 20;
  if (id === "twoStep") {
    pts.push(`${14 - 1.5 * k},${y(H)}`, `${14 - 1.5 * k},${y(5)}`, `${14 - 3 * k},${y(5)}`, `${14 - 3 * k},${y(0)}`, `${14 + 3 * k},${y(0)}`, `${14 + 3 * k},${y(5)}`, `${14 + 1.5 * k},${y(5)}`, `${14 + 1.5 * k},${y(H)}`);
  } else {
    for (let i = M; i >= 0; i--) pts.push(`${14 - r((i * H) / M) * k},${y((i * H) / M)}`);
    for (let i = 0; i <= M; i++) pts.push(`${14 + r((i * H) / M) * k},${y((i * H) / M)}`);
  }
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden="true">
      <path d={`M${pts.join(" L")}`} className="stroke-current" strokeWidth={1.8} fill="none" strokeLinejoin="round" />
    </svg>
  );
}
