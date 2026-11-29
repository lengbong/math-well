"use client";
/**
 * 일반각과 호도법(고2 대수, 삼각함수): "반지름 끈을 원에 감기".
 *
 * - "wrap": 반지름과 길이가 같은 초록 끈을 원둘레에 차례로 감는다. 감은 끈의 수가 곧 각의 크기(라디안)다.
 *   끈 1개를 감은 각은 원이 크든 작든 약 57.3°로 같고, 반 바퀴에는 끈 π(약 3.14)개, 한 바퀴에는 2π개가 든다.
 *   showSector면 부채꼴을 칠하고 넓이(½r²θ)도 보여 준다.
 * - "general": 시초선(오른쪽 x축)에서 동경을 돌린다. 시계 반대 방향 = 양의 각, 시계 방향 = 음의 각.
 *   여러 바퀴 돈 것은 나선 화살표로 보인다. 같은 동경을 갖는 각은 360°×n + α로 쓴다.
 *   unit="rad"면 각을 π로 나타낸다. target을 주면 목표 동경(점선)을 보여 준다.
 *
 * params
 * - mode: "wrap" | "general". 기본 "wrap"
 * - r: 반지름(wrap). 기본 2 · rMin, rMax(기본 1, 3) · lock: true | ["r", "t"]
 * - t: 처음에 감은 끈의 수(wrap, 0.05 단위). 기본 0
 * - showSector: 부채꼴 넓이도 보이기(wrap). 기본 false
 * - deg: 처음 각(general, 도). 기본 0 · min, max(기본 −720, 720) · step(기본 15)
 * - unit: "deg" | "rad"(general). 기본 "deg"
 * - target: 목표 동경의 각(general, 도). 기본 없음
 *
 * onState
 * - wrap: { mode, r, t, deg, arc, area }  (deg = t × 180/π, arc = r·t, area = ½r²t)
 * - general: { mode, deg, base, turns, dir, sameAsTarget }
 *   base = 0 이상 360 미만으로 접은 각, turns = 360°×n의 n, dir = 1(양)·−1(음)·0, sameAsTarget = 동경이 목표와 같은지
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Arc,
  Circle,
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  arrowHead,
  fmtNum,
  isLocked,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";
import { mod360, texPi, txtPi } from "./H2TrigShared";

export const meta: WidgetMeta = {
  title: "반지름 끈 감기: 호도법과 일반각",
  description: "반지름과 같은 길이의 끈을 원에 감아 각을 재요(라디안). 동경을 여러 바퀴, 양·음의 방향으로 돌려 일반각도 만들어요.",
  strand: "geometry",
  lab: true,
};

type Params = {
  mode?: "wrap" | "general";
  r?: number;
  rMin?: number;
  rMax?: number;
  t?: number;
  showSector?: boolean;
  deg?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: "deg" | "rad";
  target?: number;
  lock?: boolean | string[];
};

export type H2TrigRadianWrapState =
  | { mode: "wrap"; r: number; t: number; deg: number; arc: number; area: number }
  | { mode: "general"; deg: number; base: number; turns: number; dir: number; sameAsTarget: boolean };

const n2 = (v: number) => fmtNum(v, { digits: 2 });
const TAU = Math.PI * 2;

export default function H2TrigRadianWrap({ params, onState }: WidgetProps<Params, H2TrigRadianWrapState>) {
  const p = withDefaults(params, {
    mode: "wrap" as string,
    r: 2,
    rMin: 1,
    rMax: 3,
    t: 0,
    showSector: false,
    deg: 0,
    min: -720,
    max: 720,
    step: 15,
    unit: "deg" as string,
    target: undefined as number | undefined,
    lock: false as boolean | string[],
  });
  if (p.mode === "general")
    return (
      <General
        deg0={p.deg}
        min={p.min}
        max={p.max}
        step={p.step > 0 ? p.step : 15}
        rad={p.unit === "rad"}
        target={typeof p.target === "number" ? p.target : null}
        lock={p.lock}
        onState={onState}
      />
    );
  return <Wrap r0={p.r} rMin={p.rMin} rMax={p.rMax} t0={p.t} sector={p.showSector} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, H2TrigRadianWrapState>["onState"];

/* ───────── wrap: 끈 감기 ───────── */

function Wrap({ r0, rMin, rMax, t0, sector, lock, onState }: { r0: number; rMin: number; rMax: number; t0: number; sector: boolean; lock: boolean | string[]; onState: Report }) {
  const [r, setR] = useState(r0);
  const [t, setT] = useState(Math.round(t0 * 20) / 20);
  const deg = (t * 180) / Math.PI;
  const arc = r * t;
  const area = (r * r * t) / 2;
  useReportState(onState, { mode: "wrap", r, t, deg, arc, area });
  const V = rMax + 0.9;
  const whole = Math.floor(t + 1e-9);
  const pieces: [number, number][] = [];
  for (let k = 0; k < Math.ceil(t - 1e-9); k++) pieces.push([k, Math.min(k + 1, t)]);
  const P: Vec2 = [r * Math.cos(t), r * Math.sin(t)];
  return (
    <WidgetFrame
      hint={
        isLocked(lock, "r")
          ? "끈을 감아 보세요. 반 바퀴, 한 바퀴에는 끈이 몇 개 들까요?"
          : isLocked(lock, "t")
            ? "반지름을 바꿔 보세요. 끈 1개의 각은 그대로일까요?"
            : "끈을 감아 보세요. 반지름을 바꿔도 끈 1개의 각은 그대로일까요?"
      }
      readout={
        <>
          <Readout label="감은 끈" tone="geometry" emphasis>
            {`반지름 ${n2(t)}개`}
          </Readout>
          <Readout label="각의 크기">{`약 ${fmtNum(deg, { digits: 1 })}°`}</Readout>
          <Readout label="호의 길이" tone="geometry">
            {`${n2(r)} × ${n2(t)} = ${n2(arc)}`}
          </Readout>
          {sector && <Readout label="부채꼴 넓이">{`½ × ${n2(r)}² × ${n2(t)} = ${n2(area)}`}</Readout>}
        </>
      }
      controls={
        <>
          {!isLocked(lock, "t") && (
            <Slider label="감은 끈(반지름 몇 개)" value={t} onChange={setT} min={0} max={6.5} step={0.05} bigStep={0.5} tone="geometry" format={(v) => `${n2(v)}개`} marks={[1, 2, 3, 4, 5, 6]} />
          )}
          {!isLocked(lock, "r") && <Slider label="반지름" value={r} onChange={setR} min={rMin} max={rMax} step={0.5} format={(v) => n2(v)} />}
        </>
      }
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} maxHeight={380} label={`반지름 ${n2(r)}인 원에 반지름 길이의 끈을 ${n2(t)}개 감은 그림`}>
        <Circle center={[0, 0]} r={r} tone="faint" weight={1.5} />
        <Segment from={[-r, 0]} to={[r, 0]} tone="faint" weight={1} dashed />
        {sector && t > 0 && <Arc center={[0, 0]} r={r} from={0} to={Math.min(t, TAU)} sector tone="geometry" weight={0} fillOpacity={0.14} />}
        {pieces.map(([a, b], i) => (
          <Arc key={i} center={[0, 0]} r={r} from={a} to={b} tone="geometry" weight={6} opacity={i % 2 === 0 ? 1 : 0.55} />
        ))}
        {/* 처음 끈 = 반지름 OA */}
        <Segment from={[0, 0]} to={[r, 0]} tone="geometry" weight={4} />
        <Label x={r / 2} y={0} place="s" tone="geometry" size={13} weight="bold">
          {`반지름 ${n2(r)}`}
        </Label>
        {t > 0 && <Segment from={[0, 0]} to={P} tone="ink" weight={2.5} />}
        {t > 0 && <AngleSweep r={Math.min(0.45, r * 0.3)} to={t} />}
        {Array.from({ length: whole }, (_, i) => i + 1).map((k) => (
          <g key={k}>
            <Point x={r * Math.cos(k)} y={r * Math.sin(k)} tone="geometry" radius={4} />
            <Label x={(r + 0.38) * Math.cos(k)} y={(r + 0.38) * Math.sin(k)} place="c" tone="geometry" size={13} weight="bold">
              {String(k)}
            </Label>
          </g>
        ))}
        <Point x={0} y={0} tone="ink" radius={3} />
        <Label x={0} y={0} place="sw" tone="soft" size={12}>
          O
        </Label>
        <Label x={-r} y={0} place="w" tone="faint" size={12}>
          반 바퀴
        </Label>
      </Stage>
    </WidgetFrame>
  );
}

/** 중심에서 작은 원호로 각을 표시(한 바퀴가 넘으면 조금씩 커지는 나선) */
function AngleSweep({ r, to }: { r: number; to: number }) {
  const s = useStage();
  const N = Math.max(8, Math.ceil(Math.abs(to) * 24));
  const grow = (u: number) => r * (1 + 0.28 * (Math.abs(u) / TAU));
  let d = "";
  for (let i = 0; i <= N; i++) {
    const u = (to * i) / N;
    const [x, y] = s.toSvg([grow(u) * Math.cos(u), grow(u) * Math.sin(u)]);
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const tip = s.toSvg([grow(to) * Math.cos(to), grow(to) * Math.sin(to)]);
  // 접선 방향(진행 방향). SVG는 y가 아래로
  const sg = to >= 0 ? 1 : -1;
  const ux = -Math.sin(to) * sg;
  const uy = -Math.cos(to) * sg;
  return (
    <g pointerEvents="none">
      <path d={d} className={tone("ink").stroke} strokeWidth={1.75} fill="none" />
      <path d={arrowHead(tip, ux, uy, 8)} className={tone("ink").fill} />
    </g>
  );
}

/* ───────── general: 일반각 ───────── */

const R_HANDLE = 2;

function General({
  deg0,
  min,
  max,
  step,
  rad,
  target,
  lock,
  onState,
}: {
  deg0: number;
  min: number;
  max: number;
  step: number;
  rad: boolean;
  target: number | null;
  lock: boolean | string[];
  onState: Report;
}) {
  const [deg, setDeg] = useState(deg0);
  const base = mod360(deg);
  const turns = Math.floor(deg / 360);
  const dir = deg > 0 ? 1 : deg < 0 ? -1 : 0;
  const sameAsTarget = target !== null && mod360(target) === base;
  useReportState(onState, { mode: "general", deg, base, turns, dir, sameAsTarget });

  const th = (deg * Math.PI) / 180;
  const P: Vec2 = [R_HANDLE * Math.cos(th), R_HANDLE * Math.sin(th)];
  const fmt = (d: number) => (rad ? txtPi(d) : `${d}°`);
  const texOf = (d: number) => (rad ? texPi(d) : `${d}^\\circ`);

  // 원 위에서 step° 간격으로만 서는 손잡이. 끌면 지금 각에서 가장 가까운 같은 자리(바퀴 수 유지)를 고른다.
  const snapDeg = (q: Vec2) => Math.round(((Math.atan2(q[1], q[0]) * 180) / Math.PI) / step) * step;
  const onCircleStep: Constraint = Object.assign(
    (q: Vec2): Vec2 => {
      const a = (snapDeg(q) * Math.PI) / 180;
      return [R_HANDLE * Math.cos(a), R_HANDLE * Math.sin(a)];
    },
    {
      along: (q: Vec2, d: 1 | -1): Vec2 => {
        const a = ((snapDeg(q) + d * step) * Math.PI) / 180;
        return [R_HANDLE * Math.cos(a), R_HANDLE * Math.sin(a)];
      },
    },
  );
  const fromHandle = (q: Vec2) => {
    const a = snapDeg(q);
    let best = deg;
    let bestGap = Infinity;
    for (let k = -4; k <= 4; k++) {
      const c = a + 360 * k;
      const gap = Math.abs(c - deg);
      if (c >= min && c <= max && gap < bestGap) {
        best = c;
        bestGap = gap;
      }
    }
    if (bestGap <= 180) setDeg(best);
  };

  const rest = deg - 360 * turns;
  const tgt = target === null ? null : ((target * Math.PI) / 180) as number;
  return (
    <WidgetFrame
      hint="동경 끝의 점을 끌어 돌리거나 슬라이더를 움직여 보세요"
      readout={
        <>
          <Readout label="각 θ" tone="brand" emphasis>
            <Tex>{`\\theta = ${texOf(deg)}`}</Tex>
          </Readout>
          {rad && <Readout label="도로는">{`${deg}°`}</Readout>}
          <Readout label="같은 동경">
            <Tex>{`${rad ? "2\\pi" : "360^\\circ"} \\times ${turns < 0 ? `(${turns})` : turns} + ${texOf(rest)}`}</Tex>
          </Readout>
          <Readout label="방향">{dir > 0 ? "시계 반대(양의 각)" : dir < 0 ? "시계 방향(음의 각)" : "돌지 않음"}</Readout>
          {target !== null && (
            <Readout label="목표 동경" tone={sameAsTarget ? "good" : "soft"}>
              {sameAsTarget ? "겹쳐요!" : "아직 달라요"}
            </Readout>
          )}
        </>
      }
      controls={
        !isLocked(lock, "deg") && (
          <Slider
            label="돌린 각"
            value={deg}
            onChange={setDeg}
            min={min}
            max={max}
            step={step}
            bigStep={step * 6}
            format={(v) => (rad ? <Tex>{texPi(v)}</Tex> : `${v}°`)}
            valueText={(v) => fmt(v)}
            marks={[-720, -360, 0, 360, 720].filter((m) => m >= min && m <= max)}
          />
        )
      }
    >
      <Stage xMin={-3} xMax={3} yMin={-3} yMax={3} maxHeight={360} axes={{ labels: false }} label={`시초선에서 ${fmt(deg)}만큼 돌린 동경`}>
        <Circle center={[0, 0]} r={R_HANDLE} tone="faint" weight={1} dashed />
        {tgt !== null && <Segment from={[0, 0]} to={[2.75 * Math.cos(tgt), 2.75 * Math.sin(tgt)]} tone="gold" weight={3} dashed />}
        {tgt !== null && (
          <Label x={2.75 * Math.cos(tgt)} y={2.75 * Math.sin(tgt)} place={Math.cos(tgt) >= 0 ? "e" : "w"} tone="gold" size={12} weight="bold">
            목표
          </Label>
        )}
        <Segment from={[0, 0]} to={[2.75, 0]} tone="geometry" weight={4} />
        <Label x={2.75} y={0} place="s" tone="geometry" size={12} weight="bold">
          시초선
        </Label>
        {deg !== 0 && <AngleSweep r={0.55} to={th} />}
        <Segment from={[0, 0]} to={[2.75 * Math.cos(th), 2.75 * Math.sin(th)]} tone="brand" weight={4} />
        <Label x={2.75 * Math.cos(th)} y={2.75 * Math.sin(th)} place={Math.sin(th) >= -0.01 ? "n" : "s"} tone="brand" size={12} weight="bold">
          동경
        </Label>
        <Point x={0} y={0} tone="ink" radius={3} />
        {!isLocked(lock, "deg") && (
          <DragPoint x={P[0]} y={P[1]} onChange={fromHandle} constrain={onCircleStep} tone="brand" label="동경 끝" valueText={() => fmt(deg)} />
        )}
      </Stage>
    </WidgetFrame>
  );
}

