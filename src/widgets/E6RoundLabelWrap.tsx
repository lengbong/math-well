"use client";
/**
 * 캔에 라벨 감기: 길이를 고른 띠(라벨)를 캔 바닥 한가운데에 대고 양쪽으로 감아 올린다.
 * 라벨이 지름의 몇 배인지 고르면, 다 감았을 때 위쪽에 틈이 남는지·딱 맞는지·겹치는지가 보인다.
 * 띠에는 지름 길이마다 주황 눈금을 그어 "원주 = 지름 3개와 조금 더(× 3.14)"가 눈에 보이게 한다.
 *
 * 띠의 모양: 바닥 한가운데(0, 0)에서 시작해 둘레를 따라 잰 길이 s인 점은, 휘어진 정도 κ = t / 반지름일 때
 *   x = sin(κs)/κ,  y = (1 − cos(κs))/κ    (t = 0이면 곧은 띠, t = 1이면 캔 둘레에 꼭 붙는다)
 * 그래서 감는 동안에도 띠의 길이는 그대로다. 화면은 캔을 위에서 내려다본 모양.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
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
  title: "캔에 라벨 감기",
  description: "지름의 몇 배인 라벨이 캔을 꼭 맞게 감싸는지 감아 보며, 원기둥 옆면의 가로가 원주와 같은 까닭을 봐요.",
  strand: "geometry",
  lab: true,
};

export interface E6RoundLabelWrapParams {
  /** 캔(밑면)의 지름(cm). 기본 4 */
  diameter?: number;
  minDiameter?: number;
  maxDiameter?: number;
  /** 라벨 길이 = 지름 × times. 기본 3 */
  times?: number;
  /** 고를 수 있는 배수. 기본 [2, 3, 3.14, 4] */
  choices?: number[];
  /** 처음 감은 정도 0..1. 기본 0 */
  wrap?: number;
  /** 원주율로 쓸 수. 기본 3.14 */
  pi?: number;
  /** 잠금: "diameter", "times", "wrap" */
  lock?: boolean | string[];
}

export interface E6RoundLabelWrapState {
  diameter: number;
  times: number;
  /** 라벨의 길이(cm) = 지름 × times */
  length: number;
  /** 캔의 둘레(cm) = 지름 × 원주율 */
  circumference: number;
  /** 감은 정도 0..1 */
  wrap: number;
  /** 다 감았을 때의 결과(아직 덜 감았으면 null) */
  fit: "gap" | "fit" | "overlap" | null;
}

const round = (x: number, d = 6) => Math.round(x * 10 ** d) / 10 ** d;

export default function E6RoundLabelWrap({ params, onState }: WidgetProps<E6RoundLabelWrapParams, E6RoundLabelWrapState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    diameter: 4,
    minDiameter: 2,
    maxDiameter: 6,
    times: 3,
    choices: [2, 3, 3.14, 4] as number[],
    wrap: 0,
    pi: 3.14,
    lock: false as boolean | string[],
  });
  const [d, setD] = useState(clamp(p.diameter, p.minDiameter, p.maxDiameter));
  const [k, setK] = useState(p.times);
  const [t, setT] = useState(clamp(p.wrap, 0, 1));
  const reduced = useReducedMotion();
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const len = round(d * k);
  const circ = round(d * p.pi);
  const done = t >= 0.99;
  const diff = round(len - circ);
  const fit: E6RoundLabelWrapState["fit"] = !done ? null : Math.abs(diff) < 1e-6 ? "fit" : diff < 0 ? "gap" : "overlap";
  useReportState(onState, { diameter: d, times: k, length: len, circumference: circ, wrap: Math.round(t * 1000) / 1000, fit });

  const stop = () => cancelAnimationFrame(raf.current);
  const animateTo = (target: number) => {
    stop();
    if (reduced) return setT(target);
    const from = t;
    const t0 = performance.now();
    const dur = 1400 * Math.abs(target - from) + 1;
    const tick = (now: number) => {
      const q = Math.min(1, (now - t0) / dur);
      setT(q >= 1 ? target : from + (target - from) * (q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2));
      if (q < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const L = (key: string) => isLocked(p.lock, key);
  const kText = (v: number) => `지름 × ${fmtNum(v)}`;

  // 무대: 가장 긴 라벨(지름 × 4)의 반이 양쪽으로 펴진다. 모든 것이 지름에 비례하므로 지름으로 잰다.
  const maxK = Math.max(...p.choices, k);
  const xr = (d * maxK) / 2 + d * 0.2;

  const fitText =
    fit === "fit" ? "딱 맞아요!" : fit === "gap" ? `${fmtNum(-diff, { digits: 2 })} cm만큼 틈이 남아요` : fit === "overlap" ? `${fmtNum(diff, { digits: 2 })} cm만큼 겹쳐요` : `${Math.round(t * 100)}% 감았어요`;

  return (
    <WidgetFrame
      hint="라벨 길이를 고르고 [감기]를 눌러 보세요. 위에서 내려다본 캔이에요"
      readout={
        <>
          <Readout tone={fit === "fit" ? "good" : fit ? "bad" : "soft"} emphasis={!!fit}>
            {fitText}
          </Readout>
          <Readout label="라벨 길이" tone="function">
            {fmtNum(d)} × {fmtNum(k)} = {fmtNum(len, { digits: 2 })} cm
          </Readout>
          <Readout label="캔의 둘레(원주)" tone="geometry">
            {fmtNum(d)} × {fmtNum(p.pi)} = {fmtNum(circ, { digits: 2 })} cm
          </Readout>
        </>
      }
      controls={
        <>
          {!L("times") && (
            <Segmented
              label="라벨 길이"
              value={k}
              onChange={(v) => (stop(), setK(v), setT(0))}
              tone="function"
              options={p.choices.map((v) => ({ value: v, label: kText(v) }))}
            />
          )}
          {!L("wrap") && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider label="감기" value={t} onChange={(v) => (stop(), setT(v))} min={0} max={1} step={0.01} tone="gold" format={(v) => `${Math.round(v * 100)}%`} />
              <KitButton onClick={() => animateTo(t > 0.5 ? 0 : 1)}>{t > 0.5 ? "펴기" : "감기"}</KitButton>
            </div>
          )}
          {!L("diameter") && <Slider label="캔의 지름" value={d} onChange={setD} min={p.minDiameter} max={p.maxDiameter} step={1} unit="cm" tone="geometry" />}
        </>
      }
    >
      <Stage
        xMin={-xr}
        xMax={xr}
        yMin={-d * 0.42}
        yMax={d * 1.3}
        maxHeight={300}
        padding={6}
        label={`지름 ${fmtNum(d)}센티미터 캔에 지름의 ${fmtNum(k)}배 길이 라벨을 ${Math.round(t * 100)}퍼센트 감은 모양`}
      >
        <Drawing d={d} len={len} t={t} fit={fit} />
      </Stage>
    </WidgetFrame>
  );
}

function Drawing({ d, len, t, fit }: { d: number; len: number; t: number; fit: E6RoundLabelWrapState["fit"] }) {
  const s = useStage();
  const R = d / 2;
  const w = d * 0.09; // 띠의 두께(그림용)
  const kap = t / R;
  /** 띠 가운데 선 위 점과 바깥쪽(캔에서 먼 쪽) 방향 */
  const at = (sArc: number): { x: number; y: number; nx: number; ny: number } => {
    if (kap < 1e-6) return { x: sArc, y: 0, nx: 0, ny: -1 };
    const a = kap * sArc;
    return { x: Math.sin(a) / kap, y: (1 - Math.cos(a)) / kap, nx: Math.sin(a), ny: -Math.cos(a) };
  };
  // 두 끝이 서로 지나치는 곳(휘어진 원의 반 바퀴) 너머는 오른쪽 끝을 한 겹 바깥에 그린다
  const sMeet = kap < 1e-6 ? Infinity : Math.PI / kap;
  const band = (s0: number, s1: number, lift: number) => {
    const n = Math.max(2, Math.ceil((Math.abs(s1 - s0) / (Math.PI * d)) * 96));
    const inner: string[] = [], outer: string[] = [];
    for (let i = 0; i <= n; i++) {
      const q = at(s0 + ((s1 - s0) * i) / n);
      inner.push(`${s.sx(q.x + q.nx * lift)} ${s.sy(q.y + q.ny * lift)}`);
      outer.push(`${s.sx(q.x + q.nx * (lift + w))} ${s.sy(q.y + q.ny * (lift + w))}`);
    }
    return `M${inner.join("L")}L${outer.reverse().join("L")}Z`;
  };
  const half = len / 2;
  const fn = tone("function"), gold = tone("gold"), geo = tone("geometry"), bad = tone("bad");
  const overR = half > sMeet;

  // 지름 눈금: 왼쪽 끝에서부터 지름 길이마다
  const ticks: number[] = [];
  for (let j = 1; j * d < len - 1e-9; j++) ticks.push(-half + j * d);
  const nums: { s: number; n: number }[] = [];
  for (let j = 0; (j + 1) * d <= len + 1e-9; j++) nums.push({ s: -half + (j + 0.5) * d, n: j + 1 });

  const C = [s.sx(0), s.sy(R)];
  const top = at(Math.PI * R);
  return (
    <g>
      {/* 캔(위에서 본 밑면)과 지름 */}
      <circle cx={C[0]} cy={C[1]} r={R * s.unitX} className={`${geo.fillSoft} ${geo.stroke}`} strokeWidth={1.5} />
      <line x1={s.sx(-R)} y1={C[1]} x2={s.sx(R)} y2={C[1]} className={gold.stroke} strokeWidth={3} strokeLinecap="round" />
      <text x={C[0]} y={C[1] - 8} textAnchor="middle" fontSize={12} fontWeight={600} className={`${gold.fill} stroke-surface`} strokeWidth={3} paintOrder="stroke">
        지름 {fmtNum(d)} cm
      </text>
      {/* 라벨 띠: 왼쪽 반, 오른쪽 반(겹치는 부분은 한 겹 바깥) */}
      <path d={band(-Math.min(half, sMeet), 0, 0)} className={`${fn.fillSoft} ${fn.stroke}`} strokeWidth={1.5} strokeLinejoin="round" />
      {half > sMeet && <path d={band(-half, -sMeet, 0)} className={`${fn.fillSoft} ${fn.stroke}`} strokeWidth={1.5} strokeLinejoin="round" />}
      <path d={band(0, Math.min(half, sMeet), 0)} className={`${fn.fillSoft} ${fn.stroke}`} strokeWidth={1.5} strokeLinejoin="round" />
      {overR && <path d={band(sMeet, half, w)} className={`${bad.fillSoft} ${bad.stroke}`} strokeWidth={1.5} strokeLinejoin="round" />}
      {/* 지름 눈금(주황)과 번호 */}
      {ticks.map((sv, i) => {
        const q = at(sv);
        const lift = sv > sMeet ? w : 0;
        return (
          <line
            key={i}
            x1={s.sx(q.x + q.nx * lift)}
            y1={s.sy(q.y + q.ny * lift)}
            x2={s.sx(q.x + q.nx * (lift + w))}
            y2={s.sy(q.y + q.ny * (lift + w))}
            className={gold.stroke}
            strokeWidth={2.5}
          />
        );
      })}
      {t < 0.35 &&
        nums.map(({ s: sv, n }) => {
          const q = at(sv);
          return (
            <text key={n} x={s.sx(q.x + q.nx * (w + d * 0.12))} y={s.sy(q.y + q.ny * (w + d * 0.12)) + 4} textAnchor="middle" fontSize={11} fontWeight={600} className={`${gold.fill} stroke-surface`} strokeWidth={3} paintOrder="stroke">
              {n}
            </text>
          );
        })}
      {/* 다 감았을 때 위쪽 표시 */}
      {fit && fit !== "fit" && (
        <text x={s.sx(top.x)} y={s.sy(top.y + w + d * 0.08)} textAnchor="middle" fontSize={12} fontWeight={700} className={`${bad.fill} stroke-surface`} strokeWidth={3} paintOrder="stroke">
          {fit === "gap" ? "틈" : "겹침"}
        </text>
      )}
      {fit === "fit" && (
        <text x={s.sx(top.x)} y={s.sy(top.y + w + d * 0.08)} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-good stroke-surface" strokeWidth={3} paintOrder="stroke">
          딱 맞음
        </text>
      )}
    </g>
  );
}
