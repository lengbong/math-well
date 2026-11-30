"use client";
/**
 * 원 굴리기: 바퀴를 바닥 위로 끌어 굴리면, 바닥에 닿았던 둘레(원주)가 그만큼 바닥에 칠해진다.
 * 한 바퀴를 굴리면 칠해진 길이가 곧 원주. 바닥 아래에는 지름 길이 자를 이어 놓아
 * "원주는 지름의 3배보다 조금 길다"를 눈으로 본다.
 *
 * 굴러간 거리 = 반지름 × 돈 각(라디안). 원주는 Math.PI로 계산하고, 화면 값은 소수 둘째 자리까지.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Readout,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  tone,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원 굴리기",
  description: "바퀴를 굴려 원주를 바닥에 펴 보고, 지름 몇 개만큼인지 견주어 봐요.",
  strand: "geometry",
  lab: true,
};

export interface CircleRollerParams {
  /** 처음 지름(cm). 기본 2 */
  diameter?: number;
  /** 지름 범위. 기본 1, 3 */
  minDiameter?: number;
  maxDiameter?: number;
  /** 지름 슬라이더 간격. 기본 0.5 */
  step?: number;
  /** 지름 자 보이기. 기본 true */
  rulers?: boolean;
  /** 원주 ÷ 지름 보이기. 기본 true */
  showRatio?: boolean;
  /** 잠금: "diameter" */
  lock?: boolean | string[];
}

export interface CircleRollerState {
  diameter: number;
  /** 굴러간 거리(cm) */
  distance: number;
  /** 돈 바퀴 수 */
  turns: number;
  /** 정확히 한 바퀴(자석으로 맞춰짐) */
  oneTurn: boolean;
  /** 원주(cm, 실제 값) */
  circumference: number;
}

export default function CircleRoller({ params, onState }: WidgetProps<CircleRollerParams, CircleRollerState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    diameter: 2,
    minDiameter: 1,
    maxDiameter: 3,
    step: 0.5,
    rulers: true,
    showRatio: true,
    lock: false as boolean | string[],
  });
  const dMax = Math.max(p.minDiameter, p.maxDiameter);
  const [d, setD] = useState(clamp(p.diameter, p.minDiameter, dMax));
  const [turns, setTurns] = useState(0);
  const [rulers, setRulers] = useState(p.rulers);
  const reduced = useReducedMotion();
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const r = d / 2;
  const C = Math.PI * d;
  const xMax = Math.PI * dMax + dMax * 0.5 + 0.8;
  const maxTurns = Math.max(1.05, (xMax - 0.2 - r) / C);
  const t = Math.min(turns, maxTurns);
  const dist = t * C;
  const oneTurn = Math.abs(t - 1) < 1e-9;

  useReportState(onState, {
    diameter: d,
    distance: Math.round(dist * 1000) / 1000,
    turns: Math.round(t * 10000) / 10000,
    oneTurn,
    circumference: Math.round(C * 1000) / 1000,
  });

  const stop = () => cancelAnimationFrame(raf.current);
  const rollTo = (target: number) => {
    stop();
    if (reduced) return setTurns(target);
    const from = t;
    const t0 = performance.now();
    const dur = 1600 * Math.abs(target - from) + 1;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setTurns(k >= 1 ? target : from + (target - from) * e);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  return (
    <WidgetFrame
      hint="바퀴 가운데 점을 끌어 굴려 보세요"
      readout={
        <>
          <Readout label="지름">{fmtNum(d)} cm</Readout>
          <Readout label="굴러간 거리" tone="function">
            {fmtNum(dist, { digits: 2 })} cm
          </Readout>
          <Readout label="바퀴">{oneTurn ? "딱 한 바퀴" : `${fmtNum(t, { digits: 2 })}바퀴`}</Readout>
          {p.showRatio && oneTurn && (
            <Readout label="원주 ÷ 지름" tone="geometry" emphasis>
              {fmtNum(C, { digits: 2 })} ÷ {fmtNum(d)} = 약 {fmtNum(C / d, { digits: 2 })}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "diameter") && (
            <Slider
              label="지름"
              value={d}
              onChange={(v) => {
                stop();
                setD(v);
              }}
              min={p.minDiameter}
              max={dMax}
              step={p.step}
              unit="cm"
              tone="geometry"
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <KitButton onClick={() => rollTo(t >= 1 - 1e-9 ? 0 : 1)}>{t >= 1 - 1e-9 ? "처음으로" : "한 바퀴 굴리기"}</KitButton>
            <Toggle label="지름 자" checked={rulers} onChange={setRulers} tone="number" />
          </div>
        </>
      }
    >
      <Stage xMin={-0.6} xMax={xMax} yMin={-1.5} yMax={dMax + 0.35} maxHeight={320} padding={6} label={`지름 ${d}센티미터 바퀴, ${fmtNum(dist, { digits: 2 })}센티미터 굴러감`}>
        <Scene d={d} t={t} rulers={rulers} xMax={xMax} />
        <DragPoint
          x={dist}
          y={r}
          label="바퀴 굴리기"
          tone="function"
          keyStep={C / 24}
          snap={(q) => {
            // 한 바퀴 근처에서는 딱 맞게 붙는다
            const x = Math.abs(q[0] - C) < C * 0.025 ? C : q[0];
            return [x, r];
          }}
          constrain={(q) => [clamp(q[0], 0, maxTurns * C), r]}
          aria={{ now: Math.round(t * 100) / 100, min: 0, max: Math.round(maxTurns * 100) / 100 }}
          valueText={(q) => `${fmtNum(q[0] / C, { digits: 2 })}바퀴, ${fmtNum(q[0], { digits: 2 })}센티미터`}
          onDragStart={stop}
          onChange={([x]) => setTurns(x / C)}
        />
      </Stage>
    </WidgetFrame>
  );
}

function Scene({ d, t, rulers, xMax }: { d: number; t: number; rulers: boolean; xMax: number }) {
  const s = useStage();
  const r = d / 2;
  const C = Math.PI * d;
  const dist = t * C;
  const th = dist / r; // 시계 방향으로 돈 각
  const cx = s.sx(dist), cy = s.sy(r);
  const R = r * s.unitX;
  const g = s.sy(0);
  const fn = tone("function");
  const num = tone("number");
  // 바퀴 위에서 바닥에 닿았던 부분: 표시점(처음 맨 아래)에서 지금 닿는 점까지
  const covered = Math.min(th, 2 * Math.PI);
  const pt = (ang: number) => [cx + R * Math.cos(ang), cy - R * Math.sin(ang)] as const;
  const start = -Math.PI / 2 - covered; // 표시점의 지금 각
  // 원 둘레를 시계 반대 방향으로 from → from+sweep 그리는 path
  const arcPath = (from: number, sweep: number) => {
    if (sweep <= 1e-6) return "";
    if (sweep >= 2 * Math.PI - 1e-6) return `M${cx + R} ${cy}A${R} ${R} 0 1 0 ${cx - R} ${cy}A${R} ${R} 0 1 0 ${cx + R} ${cy}`;
    const [x0, y0] = pt(from);
    const [x1, y1] = pt(from + sweep);
    return `M${x0} ${y0}A${R} ${R} 0 ${sweep > Math.PI ? 1 : 0} 0 ${x1} ${y1}`;
  };
  const usedD = arcPath(start, covered); // 이미 바닥에 펴진 부분
  const leftD = arcPath(-Math.PI / 2, 2 * Math.PI - covered); // 아직 안 펴진 부분
  const [mx, my] = pt(start);
  const [sx1, sy1] = pt(start + Math.PI);
  const nR = Math.floor((xMax - 0.2) / d);

  return (
    <g>
      {/* 바닥 */}
      <line x1={s.sx(-0.6)} y1={g} x2={s.sx(xMax)} y2={g} className="stroke-ink-soft" strokeWidth={1.5} />
      <line x1={s.sx(0)} y1={g - 6} x2={s.sx(0)} y2={g + 6} className="stroke-ink-soft" strokeWidth={1.5} />
      {/* 한 바퀴 자리 */}
      <line x1={s.sx(C)} y1={g - 8} x2={s.sx(C)} y2={g + 8} className="stroke-ink-faint" strokeWidth={1.25} strokeDasharray="3 3" />
      {/* 바닥에 펴진 원주 */}
      {dist > 0 && <line x1={s.sx(0)} y1={g} x2={s.sx(Math.min(dist, C))} y2={g} className={fn.stroke} strokeWidth={5} strokeLinecap="round" />}
      {dist > C && <line x1={s.sx(C)} y1={g} x2={s.sx(dist)} y2={g} className={fn.stroke} strokeWidth={5} opacity={0.4} />}
      {/* 지름 자 */}
      {rulers &&
        Array.from({ length: nR }, (_, k) => {
          const x0 = s.sx(k * d), x1 = s.sx((k + 1) * d);
          const y = s.sy(-0.75);
          return (
            <g key={k}>
              <rect x={x0} y={y - 7} width={x1 - x0} height={14} className={k % 2 ? num.fillSoft : num.fill} opacity={k % 2 ? 1 : 0.55} rx={2} />
              <text x={(x0 + x1) / 2} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-ink">
                {k + 1}
              </text>
            </g>
          );
        })}
      {rulers && (
        <text x={s.sx(0)} y={s.sy(-0.75) + 24} fontSize={11} className="fill-ink-faint">
          지름 하나 = {fmtNum(d)} cm
        </text>
      )}
      {/* 바퀴 */}
      <circle cx={cx} cy={cy} r={R} className="fill-strand-function-soft stroke-ink-faint" strokeWidth={2} />
      {usedD && <path d={usedD} fill="none" className="stroke-ink-faint" strokeWidth={2} strokeDasharray="3 3" />}
      {leftD && <path d={leftD} fill="none" className={fn.stroke} strokeWidth={5} strokeLinecap="round" />}
      {/* 지름(돌아가는 막대) */}
      <line x1={mx} y1={my} x2={sx1} y2={sy1} className={num.stroke} strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={mx} cy={my} r={5} className="fill-bad stroke-surface" strokeWidth={1.5} />
      {t === 0 && (
        // 바퀴 오른쪽 바깥, 바닥 바로 위에 쓴다(바퀴가 작아도 바퀴 선과 겹치지 않게)
        <text x={mx + Math.sqrt(Math.max(0, 2 * R * 16 - 256)) + 5} y={g - 8} fontSize={12} className="fill-bad stroke-surface" strokeWidth={3} paintOrder="stroke">
          출발점
        </text>
      )}
    </g>
  );
}
