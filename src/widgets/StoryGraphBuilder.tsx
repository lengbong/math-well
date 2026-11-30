"use client";
/**
 * 이야기 그래프: 1분마다 할 일(걷기·뛰기·쉬기·돌아오기 / 물 세게·약하게·잠그기·빼기)을 골라 이야기를 만들면
 * 위에서는 장면이 움직이고 아래에서는 시간–양 그래프가 그려진다. 시간 막대를 움직이면 그 순간의 장면과
 * 그래프 위의 점이 함께 움직여서, 그래프의 모양(올라감·평평함·내려감, 가파름)과 상황을 이어 읽게 된다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { useSvgFit } from "@/widgets/M1SvgFit";
import {
  KitButton,
  PlaybackControls,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  useAnimation,
  useReportState,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이야기 그래프",
  description: "1분마다 할 일을 골라 이야기를 만들면 장면과 그래프가 함께 움직여요. 그래프 모양으로 상황을 읽어요.",
  strand: "function",
  lab: true,
};

type SceneId = "walk" | "tank";

/**
 * params
 * - scene: "walk"(집에서 떨어진 거리, 기본) | "tank"(물통의 물의 양)
 * - segments: 처음 이야기. 1분마다의 변화량 목록. 예: [1, 1, 0, -2]
 *     walk: 1=걷기(1분에 100 m), 2=뛰기, 0=쉬기, −1=걸어서 돌아오기, −2=뛰어서 돌아오기
 *     tank: 2=수도 세게(1분에 2 L), 1=약하게, 0=잠그기, −1=조금 빼기, −2=많이 빼기
 * - target: 목표 그래프(점선, 퍼즐용). segments와 같은 꼴
 * - lock: true면 이야기를 바꿀 수 없다(그래프 읽기 전용)
 * - maxMinutes: 이야기 길이 상한(가로축 끝). 기본 8
 * - yMax: 세로축 끝(walk는 100 m 단위). 기본 6
 * - actions: 고를 수 있는 변화량만 남기기. 예: [1, 0, -1]
 *
 * onState: { scene, segments, t, value, matchesTarget: boolean|null }
 *   value는 walk면 m, tank면 L 단위
 */
type Params = {
  scene?: SceneId;
  segments?: number[];
  target?: number[];
  lock?: boolean;
  maxMinutes?: number;
  yMax?: number;
  actions?: number[];
};

export interface StoryGraphBuilderState {
  scene: SceneId;
  segments: number[];
  t: number;
  value: number;
  matchesTarget: boolean | null;
}

type Act = { r: number; label: string; doing: string };
const SCENES: Record<SceneId, { acts: Act[]; yName: string; unit: string; scale: number; xLabel: string; yLabel: string }> = {
  walk: {
    acts: [
      { r: 1, label: "걷기", doing: "걸어서 멀어지는 중" },
      { r: 2, label: "뛰기", doing: "뛰어서 멀어지는 중" },
      { r: 0, label: "쉬기", doing: "멈춰서 쉬는 중" },
      { r: -1, label: "걸어서 돌아오기", doing: "걸어서 집으로 오는 중" },
      { r: -2, label: "뛰어서 돌아오기", doing: "뛰어서 집으로 오는 중" },
    ],
    yName: "집에서 떨어진 거리",
    unit: "m",
    scale: 100,
    xLabel: "시간(분)",
    yLabel: "거리(m)",
  },
  tank: {
    acts: [
      { r: 2, label: "수도 세게", doing: "물이 빨리 차는 중" },
      { r: 1, label: "수도 약하게", doing: "물이 천천히 차는 중" },
      { r: 0, label: "잠그기", doing: "물의 양이 그대로" },
      { r: -1, label: "조금 빼기", doing: "물이 천천히 빠지는 중" },
      { r: -2, label: "많이 빼기", doing: "물이 빨리 빠지는 중" },
    ],
    yName: "물의 양",
    unit: "L",
    scale: 1,
    xLabel: "시간(분)",
    yLabel: "물의 양(L)",
  },
};

const segTone = (r: number): Tone => (r > 0 ? "function" : r < 0 ? "algebra" : "gold");
const shapeWord = (r: number) =>
  r === 0 ? "가로로 평평해요" : r > 0 ? (r >= 2 ? "가파르게 올라가요" : "완만하게 올라가요") : r <= -2 ? "가파르게 내려가요" : "완만하게 내려가요";

/** 꺾은선 꼭짓점 [(0, 0), (1, v1), …] */
const vertices = (segs: number[]): Vec2[] => {
  const out: Vec2[] = [[0, 0]];
  let v = 0;
  segs.forEach((r, i) => {
    v += r;
    out.push([i + 1, v]);
  });
  return out;
};
const valueAt = (segs: number[], t: number) => {
  let v = 0;
  for (let i = 0; i < segs.length; i++) {
    if (t >= i + 1) v += segs[i];
    else {
      v += segs[i] * Math.max(0, t - i);
      break;
    }
  }
  return cleanFloat(v);
};

export default function StoryGraphBuilder({ params, onState }: WidgetProps<Params, StoryGraphBuilderState>) {
  const p = withDefaults(params, {
    scene: "walk" as string,
    segments: [] as number[],
    target: undefined as number[] | undefined,
    lock: false as boolean | string[],
    maxMinutes: 8,
    yMax: 6,
    actions: undefined as number[] | undefined,
  });
  const scene: SceneId = p.scene === "tank" ? "tank" : "walk";
  const S = SCENES[scene];
  const maxM = clamp(Math.round(p.maxMinutes), 2, 12);
  const yMax = clamp(Math.round(p.yMax), 2, 12);
  const locked = p.lock === true;
  const acts = Array.isArray(p.actions) ? S.acts.filter((a) => p.actions!.includes(a.r)) : S.acts;
  const target = Array.isArray(p.target) && p.target.every((n) => typeof n === "number") ? p.target.slice(0, maxM) : null;

  const [segs, setSegs] = useState<number[]>(() => {
    // 범위 밖으로 나가는 처음 이야기는 거기서 자른다
    const out: number[] = [];
    let v = 0;
    for (const r of p.segments.slice(0, maxM)) {
      if (typeof r !== "number" || v + r < 0 || v + r > yMax) break;
      out.push(r);
      v += r;
    }
    return out;
  });
  const n = segs.length;
  const anim = useAnimation({ duration: Math.max(n, 0.001) });
  const [scrubbed, setScrubbed] = useState(false);
  // 처음엔(그리고 이야기를 바꾼 직후엔) 끝까지 보여 준다
  const t = scrubbed || anim.playing ? clamp(anim.t, 0, n) : n;

  const end = valueAt(segs, n);
  const value = valueAt(segs, t);
  const k = Math.min(Math.floor(t), n - 1);
  const nowRate = n === 0 ? null : t >= n ? null : segs[Math.max(0, k)];
  const matchesTarget = target ? target.length === n && target.every((r, i) => r === segs[i]) : null;

  useReportState(onState, { scene, segments: segs, t: cleanFloat(Math.round(t * 100) / 100), value: cleanFloat(value * S.scale), matchesTarget });

  const add = (r: number) => {
    setSegs((s) => [...s, r]);
    setScrubbed(false);
    anim.pause();
  };
  const undo = () => {
    setSegs((s) => s.slice(0, -1));
    setScrubbed(false);
    anim.pause();
  };
  const clear = () => {
    setSegs([]);
    setScrubbed(false);
    anim.pause();
  };

  const fmtV = (v: number) => `${fmtNum(v * S.scale)} ${S.unit}`;
  const verts = vertices(segs);
  // t까지 그린 부분
  const traced: Vec2[] = verts.filter(([x]) => x <= t);
  if (t > Math.floor(t) && t < n) traced.push([t, value]);
  const doing = nowRate == null ? (n === 0 ? "아직 이야기가 없어요" : "이야기 끝") : S.acts.find((a) => a.r === nowRate)?.doing ?? "";

  return (
    <WidgetFrame
      hint={locked ? "시간 막대를 움직이거나 ▶를 눌러 보세요" : "할 일을 1분씩 골라 이야기를 만들어요"}
      readout={
        <>
          <Readout label="시간">{`${fmtNum(t, { digits: 1 })}분`}</Readout>
          <Readout label={S.yName} tone="function">
            {fmtV(value)}
          </Readout>
          <Readout label="지금">{doing}</Readout>
          {nowRate != null && <Readout label="그래프">{shapeWord(nowRate)}</Readout>}
          {matchesTarget && (
            <Readout tone="good" emphasis>
              목표 그래프와 똑같아요!
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {!locked && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="다음 1분 동안 할 일">
              {acts.map((a) => (
                <KitButton key={a.r} tone={segTone(a.r)} onClick={() => add(a.r)} disabled={n >= maxM || end + a.r < 0 || end + a.r > yMax}>
                  <span aria-hidden="true" className={`inline-block size-2.5 rounded-full ${a.r > 0 ? "bg-strand-function" : a.r < 0 ? "bg-strand-algebra" : "bg-gold"}`} />
                  {a.label}
                </KitButton>
              ))}
              <KitButton variant="ghost" onClick={undo} disabled={n === 0}>
                되돌리기
              </KitButton>
              <KitButton variant="ghost" onClick={clear} disabled={n === 0}>
                처음부터
              </KitButton>
            </div>
          )}
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <PlaybackControls
              playing={anim.playing}
              onToggle={() => {
                setScrubbed(true);
                if (!anim.playing && anim.t >= n) anim.seek(0);
                anim.toggle();
              }}
              onReset={() => {
                setScrubbed(true);
                anim.reset();
              }}
            />
            <Slider
              label="시간"
              value={cleanFloat(Math.round(t * 10) / 10)}
              onChange={(v) => {
                setScrubbed(true);
                anim.pause();
                anim.seek(v);
              }}
              min={0}
              max={Math.max(n, 1)}
              step={0.1}
              unit="분"
              disabled={n === 0}
              className="min-w-48 flex-1"
            />
          </div>
        </div>
      }
      footer={
        n > 0 ? (
          <ol className="flex flex-wrap gap-1.5" aria-label="만든 이야기">
            {segs.map((r, i) => {
              const a = S.acts.find((x) => x.r === r);
              const now = nowRate != null && i === k;
              return (
                <li key={i} className={`rounded-full border px-2.5 py-1 text-xs ${now ? "border-ink-soft bg-sunken font-semibold text-ink" : "border-line text-ink-soft"}`}>
                  <span className="tabular-nums">{`${i}~${i + 1}분`}</span> {a?.label ?? r}
                </li>
              );
            })}
          </ol>
        ) : (
          <span>아래 단추로 첫 1분 동안 할 일을 골라 보세요.</span>
        )
      }
    >
      <SceneView scene={scene} value={value} yMax={yMax} rate={nowRate} />
      <div className="mt-1">
        <Stage
          xMin={0}
          xMax={maxM + 0.35}
          yMin={0}
          yMax={yMax + 0.4}
          aspect={0.58}
          padding={{ top: 14, right: 14, bottom: 26, left: 44 }}
          grid={{ step: 1 }}
          axes={{ xLabel: S.xLabel, yLabel: S.yLabel, step: [1, yMax > 8 ? 2 : 1], format: (v, ax) => (ax === "y" ? fmtNum(v * S.scale) : fmtNum(v)) }}
          label={`${S.yName} 그래프. ${n}분짜리 이야기, 지금 ${fmtNum(t, { digits: 1 })}분에 ${fmtV(value)}`}
        >
          {target && target.length > 0 && (
            <TargetLine verts={vertices(target)} />
          )}
          {segs.map((r, i) => (
            <Segment key={`f${i}`} from={verts[i]} to={verts[i + 1]} tone={segTone(r)} weight={2} opacity={0.25} />
          ))}
          {traced.slice(1).map((v, i) => (
            <Segment key={`t${i}`} from={traced[i]} to={v} tone={segTone(segs[Math.min(i, n - 1)])} weight={3.5} />
          ))}
          {n > 0 && <Segment from={[t, 0]} to={[t, value]} tone="faint" weight={1} dashed />}
          <Point x={t} y={value} tone="ink" radius={6} />
        </Stage>
      </div>
    </WidgetFrame>
  );
}

function TargetLine({ verts }: { verts: Vec2[] }) {
  return (
    <>
      {verts.slice(1).map((v, i) => (
        <Segment key={i} from={verts[i]} to={v} tone="soft" weight={6} opacity={0.3} />
      ))}
      {verts.slice(1).map((v, i) => (
        <Segment key={`d${i}`} from={verts[i]} to={v} tone="soft" weight={1.5} dashed />
      ))}
    </>
  );
}

/* ───────── 장면 ───────── */

function SceneView({ scene, value, yMax, rate }: { scene: SceneId; value: number; yMax: number; rate: number | null }) {
  return scene === "walk" ? <WalkScene value={value} yMax={yMax} rate={rate} /> : <TankScene value={value} yMax={yMax} rate={rate} />;
}

function WalkScene({ value, yMax, rate }: { value: number; yMax: number; rate: number | null }) {
  const W = 420;
  const H = 100;
  const { ref: svgRef, fs } = useSvgFit(W);
  const x0 = 46;
  const x1 = 360;
  const road = 74;
  const px = x0 + ((x1 - x0) * value) / yMax;
  const dir = rate == null || rate === 0 ? 0 : rate > 0 ? 1 : -1;
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[480px]" role="img" aria-label={`집에서 ${fmtNum(value * 100)} m 떨어진 곳에 있어요`}>
      <rect x={x0} y={road - 3} width={x1 - x0} height={6} rx={3} className="fill-sunken" />
      {Array.from({ length: yMax + 1 }, (_, i) => {
        const x = x0 + ((x1 - x0) * i) / yMax;
        return (
          <g key={i}>
            <path d={`M${x} ${road + 4}v6`} className="stroke-ink-faint" strokeWidth={1} />
            {(yMax <= 8 || i % 2 === 0) && (
              <text x={x} y={road + 22} textAnchor="middle" fontSize={fs(12)} className="fill-ink-faint" style={{ fontVariantNumeric: "tabular-nums" }}>
                {i * 100}
              </text>
            )}
          </g>
        );
      })}
      {/* 집 */}
      <g transform={`translate(${x0 - 34} ${road - 34})`}>
        <path d="M2 16 L16 3 L30 16 V32 H2 Z" className="fill-gold-soft stroke-gold" strokeWidth={2} strokeLinejoin="round" />
        <rect x={12} y={21} width={8} height={11} className="fill-gold" />
      </g>
      <text x={x0 - 18} y={road + 22} textAnchor="middle" fontSize={fs(12)} fontWeight={700} className="fill-ink-soft">
        집
      </text>
      {/* 공원(나무) */}
      <g transform={`translate(${x1 + 6} ${road - 40})`}>
        <rect x={10} y={22} width={5} height={16} className="fill-gold" />
        <circle cx={12.5} cy={16} r={13} className="fill-strand-geometry-soft stroke-strand-geometry" strokeWidth={2} />
      </g>
      <text x={x1 + 18} y={road - 46} textAnchor="middle" fontSize={fs(12)} fontWeight={700} className="fill-ink-soft">
        공원
      </text>
      {/* 사람 */}
      <g transform={`translate(${px} ${road - 6})`}>
        <circle cx={0} cy={-34} r={7} className="fill-brand" />
        <path d="M0 -26 V-10 M0 -10 L-7 0 M0 -10 L7 0 M-8 -20 L8 -20" className="stroke-brand" strokeWidth={3.5} strokeLinecap="round" fill="none" />
        {dir !== 0 && (
          <path
            d={dir > 0 ? "M14 -26 h16 m-6 -5 l6 5 l-6 5" : "M-14 -26 h-16 m6 -5 l-6 5 l6 5"}
            className="stroke-ink-soft"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
        {rate === 0 && (
          <text x={14} y={-38} fontSize={fs(12)} className="fill-ink-soft">
            쉬는 중
          </text>
        )}
      </g>
    </svg>
  );
}

function TankScene({ value, yMax, rate }: { value: number; yMax: number; rate: number | null }) {
  const W = 420;
  const H = 150;
  const { ref: svgRef, fs } = useSvgFit(W);
  const tx = 140;
  const tw = 130;
  const top = 34;
  const bot = 138;
  const level = bot - ((bot - top) * value) / yMax;
  const inflow = rate != null && rate > 0 ? rate : 0;
  const outflow = rate != null && rate < 0 ? -rate : 0;
  // 좁은 화면에서 글자를 키우면 눈금 숫자가 위아래로 붙는다: 그때만 한 칸 건너 적는다(넓은 화면은 그대로)
  const grown = fs(12) > 12;
  const dense = grown && (bot - top) / yMax < fs(12) * 1.15;
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[480px]" role="img" aria-label={`물통에 물이 ${fmtNum(value)} L 들어 있어요`}>
      {/* 눈금 */}
      {Array.from({ length: yMax + 1 }, (_, i) => {
        const y = bot - ((bot - top) * i) / yMax;
        return (
          <g key={i}>
            <path d={`M${tx - 8} ${y}h8`} className="stroke-ink-faint" strokeWidth={1} />
            {((yMax <= 8 && !dense) || i % 2 === 0) && (
              <text x={tx - 12} y={y + 4} textAnchor="end" fontSize={fs(12)} className="fill-ink-faint" style={{ fontVariantNumeric: "tabular-nums" }}>
                {`${i} L`}
              </text>
            )}
          </g>
        );
      })}
      {/* 물 */}
      <rect x={tx} y={level} width={tw} height={Math.max(0, bot - level)} className="fill-strand-function-soft" />
      <path d={`M${tx} ${level}H${tx + tw}`} className="stroke-strand-function" strokeWidth={2} />
      {/* 통 */}
      <path d={`M${tx} ${top - 6} V${bot} H${tx + tw} V${top - 6}`} className="stroke-ink-soft" strokeWidth={3} fill="none" strokeLinejoin="round" />
      {/* 수도꼭지 */}
      <path d={`M${tx - 70} 14 H${tx + 22} V24`} className="stroke-ink-soft" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={tx - 2} y={4} width={16} height={8} rx={2} className={inflow ? "fill-brand" : "fill-ink-faint"} />
      {inflow > 0 && <path d={`M${tx + 22} 28 V${level}`} className="stroke-strand-function" strokeWidth={inflow * 3} strokeLinecap="round" opacity={0.8} />}
      {/* 빼는 마개 */}
      <path d={`M${tx + tw} ${bot - 8} h26`} className="stroke-ink-soft" strokeWidth={8} strokeLinecap="round" />
      {outflow > 0 && value > 0 && <path d={`M${tx + tw + 30} ${bot - 6} q8 6 8 14`} className="stroke-strand-function" strokeWidth={outflow * 3} fill="none" strokeLinecap="round" opacity={0.8} />}
      <text x={tx + tw / 2} y={Math.min(bot - 8, level + 18)} textAnchor="middle" fontSize={fs(13)} fontWeight={700} className="fill-strand-function" style={{ fontVariantNumeric: "tabular-nums" }}>
        {`${fmtNum(value)} L`}
      </text>
      {/* 글자를 키운 좁은 화면에서는 눈금 숫자와 붙지 않게 물통 오른쪽 위에 적는다 */}
      <text x={grown ? tx + tw + 12 : 10} y={grown ? 22 : 44} fontSize={fs(12)} className="fill-ink-faint">
        {inflow === 2 ? "수도: 세게" : inflow === 1 ? "수도: 약하게" : "수도: 잠금"}
      </text>
      {outflow > 0 && (
        <text x={tx + tw + 44} y={bot + 4} fontSize={fs(12)} className="fill-ink-faint">
          빼는 중
        </text>
      )}
    </svg>
  );
}
