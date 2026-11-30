"use client";
/**
 * 원 잘라 붙이기: 원을 똑같은 부채꼴 n조각으로 잘라 위아래로 엇갈려 이어 붙인다.
 * 조각이 많을수록 모양이 직사각형에 가까워지고, 가로는 원주의 반(파랑), 세로는 반지름(주황)이 된다.
 *
 * 조각 i의 가운데 각 φ = (i + ½)·α (α = 360°/n).
 *  - 위쪽 반원 조각(φ < 180°): 호가 위로 가게(가운데 방향 90°) 돌려 아랫줄 사이에 끼운다.
 *  - 아래쪽 반원 조각: 호가 아래로 가게(가운데 방향 270°) 돌려 나란히 놓는다.
 * 이웃 조각의 곧은 변이 꼭 맞도록 간격은 현의 길이 2r·sin(α/2)로 둔다.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
  Tex,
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
  title: "원 잘라 붙이기",
  description: "원을 피자 조각처럼 잘게 잘라 엇갈려 붙이면 어떤 도형에 가까워지는지 봐요.",
  strand: "geometry",
  lab: true,
};

export interface CircleSectorRearrangerParams {
  /** 조각 수(짝수). 기본 8 */
  pieces?: number;
  /** 고를 수 있는 조각 수. 기본 [4, 8, 16, 32, 64] */
  choices?: number[];
  /** 반지름(cm). 기본 3 */
  radius?: number;
  /** 반지름 범위. 기본 1..5 */
  minRadius?: number;
  maxRadius?: number;
  /** 처음 펼친 정도 0..1. 기본 0 */
  spread?: number;
  /** 다 붙였을 때 가로·세로 길이 표시. 기본 true */
  labels?: boolean;
  /** 원주율로 쓸 수. 기본 3.14 */
  pi?: number;
  /** 잠금: "pieces", "radius", "spread" */
  lock?: boolean | string[];
}

export interface CircleSectorRearrangerState {
  pieces: number;
  radius: number;
  spread: number;
  /** 원의 넓이(반지름 × 반지름 × pi) */
  area: number;
}

export default function CircleSectorRearranger({ params, onState }: WidgetProps<CircleSectorRearrangerParams, CircleSectorRearrangerState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    pieces: 8,
    choices: [4, 8, 16, 32, 64] as number[],
    radius: 3,
    minRadius: 1,
    maxRadius: 5,
    spread: 0,
    labels: true,
    pi: 3.14,
    lock: false as boolean | string[],
  });
  const choices = p.choices.filter((n) => Number.isInteger(n) && n >= 2 && n % 2 === 0 && n <= 128);
  const [n, setN] = useState(choices.includes(p.pieces) ? p.pieces : (choices[0] ?? 8));
  const [r, setR] = useState(clamp(p.radius, p.minRadius, p.maxRadius));
  const [t, setT] = useState(clamp(p.spread, 0, 1));
  const reduced = useReducedMotion();
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const area = Math.round(r * r * p.pi * 1e6) / 1e6;

  useReportState(onState, { pieces: n, radius: r, spread: Math.round(t * 1000) / 1000, area });

  const stop = () => cancelAnimationFrame(raf.current);
  const animateTo = (target: number) => {
    stop();
    if (reduced) return setT(target);
    const from = t;
    const t0 = performance.now();
    const dur = 1400 * Math.abs(target - from) + 1;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      setT(from + (target - from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const R = p.maxRadius;
  const half = cleanPi(r, p.pi);
  const done = t > 0.98;

  return (
    <WidgetFrame
      hint="조각 수를 고르고 펼쳐 보세요"
      readout={
        <>
          <Readout label="조각">{n}개</Readout>
          <Readout label="반지름">{fmtNum(r)} cm</Readout>
          {done && p.labels && (
            <>
              <Readout label="가로" tone="function">
                원주의 반 ≈ <Tex>{`${fmtNum(r)} \\times ${p.pi} = ${half}`}</Tex>
              </Readout>
              <Readout label="세로" tone="number">
                반지름 {fmtNum(r)}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "spread") && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider label="잘라 붙이기" value={t} onChange={(v) => (stop(), setT(v))} min={0} max={1} step={0.01} tone="gold" format={(v) => `${Math.round(v * 100)}%`} />
              <KitButton onClick={() => animateTo(t > 0.5 ? 0 : 1)}>{t > 0.5 ? "원으로 되돌리기" : "잘라 붙이기"}</KitButton>
            </div>
          )}
          {!isLocked(p.lock, "pieces") && choices.length > 1 && (
            <div className="flex w-full flex-wrap items-center gap-2 [contain:inline-size]">
              <span className="text-sm text-ink-soft">조각 수</span>
              <Segmented label="조각 수" value={n} onChange={setN} tone="geometry" options={choices.map((c) => ({ value: c, label: `${c}`, ariaLabel: `${c}조각` }))} />
            </div>
          )}
          {!isLocked(p.lock, "radius") && (
            <Slider label="반지름" value={r} onChange={setR} min={p.minRadius} max={p.maxRadius} step={1} unit="cm" tone="function" className="max-w-xs" />
          )}
        </>
      }
    >
      <Stage xMin={-0.3} xMax={3.6 * R + 0.9} yMin={-1.5} yMax={2 * R + 0.5} maxHeight={330} padding={6} label={`반지름 ${r}센티미터 원을 ${n}조각으로 잘라 붙이기`}>
        <Pieces n={n} r={r} R={R} t={t} labels={p.labels && done} pi={p.pi} />
      </Stage>
    </WidgetFrame>
  );
}

const cleanPi = (r: number, pi: number) => fmtNum(Math.round(r * pi * 1e6) / 1e6, { digits: 4 });

function Pieces({ n, r, R, t, labels, pi }: { n: number; r: number; R: number; t: number; labels: boolean; pi: number }) {
  const s = useStage();
  const alpha = (2 * Math.PI) / n;
  const chord = 2 * r * Math.sin(alpha / 2);
  const width = (n / 2) * chord + chord / 2;
  // 원의 중심과 붙인 모양의 가운데를 같은 세로선에 둔다(제자리에서 모양이 바뀐다)
  const C: [number, number] = [1.8 * R + 0.3, R + 0.2];
  const X0 = C[0] - width / 2;
  const Ytop = r - 0.05 + 0.2; // 아랫줄 조각의 꼭짓점 높이(아랫줄 호의 바닥이 거의 0.15)
  const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const geo = tone("geometry"), fn = tone("function"), num = tone("number");
  const steps = Math.max(4, Math.ceil(64 / n));

  const paths = Array.from({ length: n }, (_, i) => {
    const phi = (i + 0.5) * alpha;
    const upper = phi < Math.PI;
    let target: [number, number], rho: number;
    if (upper) {
      const k = n / 2 - 1 - i;
      target = [X0 + (k + 1) * chord, Ytop - r * Math.cos(alpha / 2)];
      rho = Math.PI / 2 - phi;
    } else {
      const k = i - n / 2;
      target = [X0 + chord / 2 + k * chord, Ytop];
      rho = (3 * Math.PI) / 2 - phi;
    }
    const ax = C[0] + (target[0] - C[0]) * e;
    const ay = C[1] + (target[1] - C[1]) * e;
    const rot = rho * e;
    const a0 = i * alpha + rot, a1 = (i + 1) * alpha + rot;
    const [px, py] = s.toSvg([ax, ay]);
    let arc = "";
    for (let k = 0; k <= steps; k++) {
      const a = a0 + ((a1 - a0) * k) / steps;
      const [x, y] = s.toSvg([ax + r * Math.cos(a), ay + r * Math.sin(a)]);
      arc += `L${x} ${y}`;
    }
    return { upper, d: `M${px} ${py}${arc}Z`, arc: `M${arc.slice(1)}` };
  });

  // 길이 표시(다 붙였을 때)
  const yb = s.sy(Ytop - r) + 16;
  return (
    <g>
      {t < 0.02 && <circle cx={s.sx(C[0])} cy={s.sy(C[1])} r={2.5} className="fill-ink" />}
      {paths.map((q, i) => (
        <g key={i}>
          <path d={q.d} className={`${q.upper ? geo.fillSoft : fn.fillSoft} stroke-ink-soft`} strokeWidth={n > 32 ? 0.5 : 1} strokeLinejoin="round" />
          <path d={q.arc} fill="none" className={q.upper ? geo.stroke : fn.stroke} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      ))}
      {labels && (
        <g className="pointer-events-none">
          <line x1={s.sx(X0)} y1={yb} x2={s.sx(X0 + width)} y2={yb} className={fn.stroke} strokeWidth={1.5} />
          <line x1={s.sx(X0)} y1={yb - 5} x2={s.sx(X0)} y2={yb + 5} className={fn.stroke} strokeWidth={1.5} />
          <line x1={s.sx(X0 + width)} y1={yb - 5} x2={s.sx(X0 + width)} y2={yb + 5} className={fn.stroke} strokeWidth={1.5} />
          <text x={s.sx(X0 + width / 2)} y={yb + 16} textAnchor="middle" fontSize={12} className={fn.fill}>
            원주의 반(파란 굽은 선) ≈ {fmtNum(r)} × {pi}
          </text>
          <line x1={s.sx(X0) - 8} y1={s.sy(Ytop - r)} x2={s.sx(X0) - 8} y2={s.sy(Ytop)} className={num.stroke} strokeWidth={2.5} strokeLinecap="round" />
          <text
            x={s.sx(X0) - 13}
            y={s.sy(Ytop - r / 2)}
            transform={`rotate(-90 ${s.sx(X0) - 13} ${s.sy(Ytop - r / 2)})`}
            textAnchor="middle"
            fontSize={12}
            className={`${num.fill} stroke-surface`}
            strokeWidth={3}
            paintOrder="stroke"
          >
            반지름
          </text>
        </g>
      )}
    </g>
  );
}
