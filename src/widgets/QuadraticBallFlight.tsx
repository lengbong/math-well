"use client";
/**
 * 위로 던진 공: 지면에서 초속 v m로 똑바로 위로 던진 공의 t초 뒤 높이 h = vt − 5t² (m).
 * 시간을 움직이며 공이 목표 높이 H를 지나는 순간을 찾는다.
 * - 올라갈 때 한 번, 내려올 때 한 번 → 이차방정식의 두 근이 모두 답이 된다.
 * - 가장 높은 곳은 한 번만 지난다(중근). 그보다 높은 곳에는 닿지 않는다(해가 없다).
 * (그래프가 아니라 공이 오르내리는 모습만 보여 준다. 이차함수의 그래프는 다음 단원에서 배운다.)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stage, Stepper, Tex, WidgetFrame, clamp, cleanFloat, fmtNum, isLocked, texNum, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "위로 던진 공",
  description: "똑바로 위로 던진 공의 높이 vt − 5t²을 시간에 따라 살펴보고, 같은 높이를 지나는 두 순간을 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - v: 처음 속력(초속, m). 기본 30
 * - H: 목표 높이(m). 기본 40
 * - t: 처음 시각. 기본 0
 * - step: 시간 한 걸음. 기본 0.1
 * - lock: ["H"]
 */
type Params = { v?: number; H?: number; t?: number; step?: number; lock?: boolean | string[] };

export interface QuadraticBallFlightState {
  t: number;
  h: number;
  H: number;
  /** 공이 지금 목표 높이에 있는지 */
  atTarget: boolean;
  /** 목표 높이에서 찾은 시각들(작은 것부터) */
  hits: number[];
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

export default function QuadraticBallFlight({ params, onState }: WidgetProps<Params, QuadraticBallFlightState>) {
  const P = withDefaults(params, { v: 30, H: 40, t: 0, step: 0.1, lock: false as boolean | string[] });
  const v = Math.max(P.v, 5);
  const T = cleanFloat(v / 5); // 땅에 다시 닿는 시각
  const top = (v * v) / 20; // 가장 높은 곳
  const step = P.step > 0 ? P.step : 0.1;
  const hOf = (t: number) => cleanFloat(v * t - 5 * t * t);
  const Hmax = Math.ceil((top + 10) / 5) * 5;

  const [t, setTRaw] = useState(() => clamp(P.t, 0, T));
  const [H, setHRaw] = useState(() => clamp(P.H, 0, Hmax));
  const [hits, setHits] = useState<number[]>([]);
  const h = hOf(t);
  const atTarget = near(h, H);
  useReportState(onState, { t, h, H, atTarget, hits });

  const setT = (nt: number) => {
    setTRaw(nt);
    if (near(hOf(nt), H) && !hits.some((x) => near(x, nt))) setHits([...hits, nt].sort((a, b) => a - b));
  };
  const setH = (nh: number) => {
    setHRaw(nh);
    setHits(near(hOf(t), nh) ? [t] : []);
  };

  const rising = t < T / 2 - 1e-9;
  const status = t === 0 ? "던지기 전" : near(t, T) ? "땅에 닿았어요" : near(t, T / 2) ? "가장 높은 곳" : rising ? "올라가는 중" : "내려오는 중";

  return (
    <WidgetFrame
      title={<Tex>{`h = ${v}t - 5t^{2}`}</Tex>}
      hint="시간을 움직여 공을 따라가 보세요"
      readout={
        <>
          <Readout label={`t = ${fmtNum(t)}초`} tone={atTarget ? "good" : "function"} emphasis={atTarget}>
            <Tex>{`${v} \\times ${texNum(t)} - 5 \\times ${texNum(t)}^{2} = ${texNum(h)}`}</Tex>
          </Readout>
          <Readout tone="ink">{status}</Readout>
          <Readout label={`${fmtNum(H)} m에 있던 때`} tone={hits.length ? "good" : "ink"} emphasis={hits.length > 0}>
            {hits.length ? hits.map((x) => `${fmtNum(x)}초`).join(", ") : "아직 못 찾았어요"}
          </Readout>
        </>
      }
      controls={
        <>
          <Slider label="시간 t" value={t} onChange={setT} min={0} max={T} step={step} unit="초" tone="function" />
          {!isLocked(P.lock, "H") && <Stepper label="목표 높이" value={H} onChange={setH} min={5} max={Hmax} step={5} unit="m" tone="gold" />}
        </>
      }
    >
      <Stage xMin={-4} xMax={4} yMin={-4} yMax={Hmax + 3} height={340} label={`공의 높이 ${fmtNum(h)} m, 목표 높이 ${fmtNum(H)} m`}>
        <Tower Hmax={Hmax} H={H} h={h} hit={atTarget} hits={hits.map(hOf)} />
      </Stage>
    </WidgetFrame>
  );
}

function Tower({ Hmax, H, h, hit, hits }: { Hmax: number; H: number; h: number; hit: boolean; hits: number[] }) {
  const s = useStage();
  const x0 = s.sx(-1.6);
  const xBall = s.sx(0.6);
  const ticks: number[] = [];
  for (let y = 0; y <= Hmax; y += 5) ticks.push(y);
  return (
    <g>
      {/* 땅 */}
      <rect x={s.plot.left} y={s.sy(0)} width={s.plot.width} height={s.plot.bottom - s.sy(0)} className="fill-sunken" />
      <line x1={s.plot.left} x2={s.plot.right} y1={s.sy(0)} y2={s.sy(0)} className="stroke-ink" strokeWidth={2} />
      {/* 눈금자 */}
      <line x1={x0} x2={x0} y1={s.sy(0)} y2={s.sy(Hmax)} className="stroke-ink-soft" strokeWidth={1.5} />
      {ticks.map((y) => (
        <g key={y}>
          <line x1={x0 - (y % 10 === 0 ? 8 : 4)} x2={x0} y1={s.sy(y)} y2={s.sy(y)} className="stroke-ink-soft" strokeWidth={1} />
          {y % 10 === 0 && (
            <text x={x0 - 12} y={s.sy(y) + 4} textAnchor="end" className="fill-ink-soft" fontSize={11}>
              {y}
            </text>
          )}
        </g>
      ))}
      <text x={x0 - 12} y={s.sy(Hmax) - 8} textAnchor="end" className="fill-ink-faint" fontSize={11}>
        (m)
      </text>
      {/* 목표 높이 */}
      <line x1={x0} x2={s.plot.right - 4} y1={s.sy(H)} y2={s.sy(H)} className="stroke-gold" strokeWidth={2} strokeDasharray="6 5" />
      <text x={s.plot.right - 6} y={s.sy(H) - 6} textAnchor="end" className="fill-gold" fontSize={12} fontWeight="bold">
        {`목표 ${fmtNum(H)} m`}
      </text>
      {/* 찾은 순간의 흔적 */}
      {hits.map((y, i) => (
        <circle key={i} cx={xBall + (i + 1) * 22} cy={s.sy(y)} r={7} className="fill-good-soft stroke-good" strokeWidth={1.5} />
      ))}
      {/* 공 */}
      <line x1={xBall} x2={xBall} y1={s.sy(0)} y2={s.sy(h)} className="stroke-strand-function" strokeWidth={1} strokeDasharray="2 4" opacity={0.6} />
      <circle cx={xBall} cy={s.sy(h)} r={11} className={hit ? "fill-good stroke-surface" : "fill-strand-function stroke-surface"} strokeWidth={2} />
    </g>
  );
}
