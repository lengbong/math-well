"use client";
/**
 * 원과 현(중3 원의 성질): 원 위의 두 점을 끌어 현을 만들고, 중심에서 현에 내린 수선이 현을 이등분하는지,
 * 중심에서 같은 거리에 있는 두 현의 길이가 같은지 살펴본다. 깨진 원판 조각에서 원래 원의 중심을 찾을 수도 있다.
 *
 * params
 * - mode: "chord"(현 하나와 수선) | "two"(현 두 개 비교) | "center"(깨진 원판의 중심 찾기). 기본 "chord"
 * - r: 반지름(정수 권장, 기본 5)
 * - A, B, C, D: 점의 처음 자리(각, 도, +x축에서 시계 반대 방향). 기본 A 216.87, B 323.13(OM = 3, AB = 8), C 30, D 100
 * - snapDeg: 점이 원을 따라 맞춰지는 각 간격(도, 기본 1)
 * - lattice: 좌표가 정수인 원 위의 점(반지름 5면 (4, 3) 같은 점)에 붙을지. 기본 true. "center" 모드에서는 쓰지 않는다
 * - foot: 수선 OM(ON)을 처음부터 보일지. 기본 true
 * - radii: 반지름 OA, OB를 보일지. 기본 true
 * - arc: "center" 모드에서 남은 조각의 각 범위 [시작, 끝](도). 기본 [25, 155]
 * - P: "center" 모드에서 점 P의 처음 자리. 기본 [3.5, −5]
 * - lines: "center" 모드에서 두 현의 수직이등분선을 처음부터 보일지. 기본 false
 * - lock: true | ["A", "B", "C", "D", "foot", "lines"] — 점을 고정하거나 토글을 숨긴다
 *
 * onState: { mode, a, b, c, d, AB, AM, BM, OM, CD, ON, sameLength, sameDist, P, PA, PB, PC, PD, atCenter, foot, lines }
 *   a~d = 각(도, 소수 둘째 자리), 길이는 소수 넷째 자리까지. sameLength = |AB − CD| < 0.0001
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Arc,
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Stage,
  Toggle,
  WidgetFrame,
  dist,
  fmtNum,
  isLocked,
  onCircle,
  useReportState,
  useStage,
  withDefaults,
  type Place,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원과 현",
  description: "원 위의 두 점을 끌어 현을 만들고, 중심에서 현에 내린 수선이 현을 이등분하는지, 중심에서 같은 거리의 현은 길이가 같은지 알아봐요. 깨진 원판 조각에서 중심을 찾아볼 수도 있어요.",
  strand: "geometry",
  lab: true,
};

type Mode = "chord" | "two" | "center";

type Params = {
  mode?: Mode;
  r?: number;
  A?: number;
  B?: number;
  C?: number;
  D?: number;
  snapDeg?: number;
  lattice?: boolean;
  foot?: boolean;
  radii?: boolean;
  arc?: number[];
  P?: number[];
  lines?: boolean;
  lock?: boolean | string[];
};

export type CircleChordBisectorState = {
  mode: Mode;
  a: number;
  b: number;
  c: number;
  d: number;
  AB: number;
  AM: number;
  BM: number;
  OM: number;
  CD: number;
  ON: number;
  sameLength: boolean;
  sameDist: boolean;
  P: Vec2;
  PA: number;
  PB: number;
  PC: number;
  PD: number;
  atCenter: boolean;
  foot: boolean;
  lines: boolean;
};

const RAD = Math.PI / 180;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const norm = (deg: number) => ((deg % 360) + 360) % 360;
const angGap = (x: number, y: number) => {
  const g = Math.abs(norm(x) - norm(y));
  return Math.min(g, 360 - g);
};
const ptAt = (c: Vec2, r: number, deg: number): Vec2 => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
const angOf = (c: Vec2, p: Vec2) => norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
const mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** 반지름이 정수일 때 좌표가 정수인 원 위의 점의 각 */
function latticeAngles(r: number): number[] {
  if (!Number.isInteger(r)) return [];
  const out: number[] = [];
  for (let x = -r; x <= r; x++) {
    const y = Math.sqrt(r * r - x * x);
    if (Math.abs(y - Math.round(y)) < 1e-9) {
      out.push(norm(Math.atan2(Math.round(y), x) / RAD));
      if (Math.round(y) !== 0) out.push(norm(Math.atan2(-Math.round(y), x) / RAD));
    }
  }
  return out;
}

function snapAngle(deg: number, step: number, lattice: number[]): number {
  const s = step > 0 ? step : 1;
  const rounded = norm(Math.round(deg / s) * s);
  for (const L of lattice) if (angGap(L, rounded) < s / 2) return L;
  return rounded;
}

const COMPASS: [Place, number][] = [
  ["e", 0],
  ["ne", 45],
  ["n", 90],
  ["nw", 135],
  ["w", 180],
  ["sw", 225],
  ["s", 270],
  ["se", 315],
];
/** 그 방향에 가장 가까운 나침반 자리 */
const placeToward = (deg: number): Place => COMPASS.reduce((best, cur) => (angGap(cur[1], deg) < angGap(best[1], deg) ? cur : best))[0];
/** 피해야 할 방향들에서 가장 멀리 떨어진 자리 */
function freePlace(avoid: number[]): Place {
  if (!avoid.length) return "sw";
  let best: Place = "sw";
  let bestGap = -1;
  for (const [pl, d] of COMPASS) {
    const g = Math.min(...avoid.map((a) => angGap(a, d)));
    if (g > bestGap + 1e-9) {
      bestGap = g;
      best = pl;
    }
  }
  return best;
}

/** 같은 길이 표시(선분 가운데의 짧은 눈금) */
function Tick({ at, along, count = 1 }: { at: Vec2; along: Vec2; count?: number }) {
  const s = useStage();
  const L = Math.hypot(along[0], along[1]) || 1;
  const u: Vec2 = [along[0] / L, along[1] / L];
  const nrm: Vec2 = [-u[1], u[0]];
  const h = 7 / s.unitX;
  const gap = 4 / s.unitX;
  const items: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * gap;
    const c: Vec2 = [at[0] + u[0] * off, at[1] + u[1] * off];
    items.push(<Segment key={i} from={[c[0] - nrm[0] * h, c[1] - nrm[1] * h]} to={[c[0] + nrm[0] * h, c[1] + nrm[1] * h]} tone="good" weight={2} />);
  }
  return <>{items}</>;
}

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function CircleChordBisector({ params, onState }: WidgetProps<Params, CircleChordBisectorState>) {
  const p = withDefaults(params, {
    mode: "chord" as string,
    r: 5,
    A: 216.8698976458,
    B: 323.1301023542,
    C: 30,
    D: 100,
    snapDeg: 1,
    lattice: true,
    foot: true,
    radii: true,
    arc: [25, 155] as number[],
    P: [3.5, -5] as number[],
    lines: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "two" ? "two" : p.mode === "center" ? "center" : "chord";
  const r = p.r > 0 ? p.r : 5;
  const O: Vec2 = mode === "center" ? [0, -1.5] : [0, 0];
  const arcFrom = Array.isArray(p.arc) && p.arc.length === 2 ? p.arc[0] : 25;
  const arcTo = Array.isArray(p.arc) && p.arc.length === 2 ? p.arc[1] : 155;
  const lattice = mode !== "center" && p.lattice ? latticeAngles(r) : [];
  const step = p.snapDeg > 0 ? p.snapDeg : 1;

  const [angs, setAngs] = useState<[number, number, number, number]>(() => {
    const init: [number, number, number, number] = [p.A, p.B, p.C, p.D];
    if (mode === "center") {
      // 조각 위의 점으로 고쳐 둔다(기본값은 조각 안쪽에 고르게)
      const span = arcTo - arcFrom;
      const inArc = (x: number) => norm(x - arcFrom) <= span;
      const fallback = [arcFrom + span * 0.04, arcFrom + span * 0.38, arcFrom + span * 0.62, arcFrom + span * 0.96];
      const given = params && typeof params.A === "number" ? init : (fallback as [number, number, number, number]);
      return given.map((x, i) => (inArc(x) ? x : fallback[i])) as [number, number, number, number];
    }
    return init;
  });
  const [foot, setFoot] = useState(p.foot);
  const [lines, setLines] = useState(p.lines);
  const [Pp, setPp] = useState<Vec2>(() => (Array.isArray(p.P) && p.P.length === 2 ? [p.P[0], p.P[1]] : [3.5, -5]));

  const [a, b, c, d] = angs;
  const A = ptAt(O, r, a), B = ptAt(O, r, b), C = ptAt(O, r, c), D = ptAt(O, r, d);
  const M = mid(A, B), N = mid(C, D);
  const AB = dist(A, B), CD = dist(C, D);
  const OM = dist(O, M), ON = dist(O, N);
  const sameLength = Math.abs(AB - CD) < 1e-4;
  const sameDist = Math.abs(OM - ON) < 1e-4;
  const atCenter = mode === "center" && dist(Pp, O) < 1e-9;
  const PA = dist(Pp, A), PB = dist(Pp, B), PC = dist(Pp, C), PD = dist(Pp, D);

  useReportState(onState, {
    mode,
    a: Math.round(a * 100) / 100,
    b: Math.round(b * 100) / 100,
    c: Math.round(c * 100) / 100,
    d: Math.round(d * 100) / 100,
    AB: r4(AB),
    AM: r4(dist(A, M)),
    BM: r4(dist(B, M)),
    OM: r4(OM),
    CD: r4(CD),
    ON: r4(ON),
    sameLength,
    sameDist,
    P: [r4(Pp[0]), r4(Pp[1])] as Vec2,
    PA: r4(PA),
    PB: r4(PB),
    PC: r4(PC),
    PD: r4(PD),
    atCenter,
    foot,
    lines,
  });

  const minGap = mode === "center" ? 12 : 8;
  const move = (i: 0 | 1 | 2 | 3) => (q: Vec2) => {
    let deg = angOf(O, q);
    if (mode === "center") {
      const span = arcTo - arcFrom;
      let rel = norm(deg - arcFrom);
      if (rel > span) rel = rel - span < (360 - span) / 2 ? span : 0;
      deg = norm(arcFrom + Math.round(rel / step) * step);
    } else deg = snapAngle(deg, step, lattice);
    // 같은 현의 두 끝이 겹치지 않게
    const partner = i ^ 1;
    if (angGap(deg, angs[partner]) < minGap) return;
    if (angGap(deg, angs[i]) < 1e-9) return;
    const n: [number, number, number, number] = [...angs];
    n[i] = deg;
    setAngs(n);
  };

  const len = (x: number) => fmtNum(x, { digits: 2 });
  const showTwo = mode !== "chord";
  const keyStep = r * step * RAD;

  // 레이블 자리
  const outward = (deg: number) => placeToward(deg);
  const mPlace = OM > 0.4 ? placeToward(angOf(O, M)) : freePlace([a, b]);
  const nPlace = ON > 0.4 ? placeToward(angOf(O, N)) : freePlace([c, d]);
  const oAvoid: number[] = [];
  if (mode !== "center") {
    if (p.radii) oAvoid.push(a, b);
    if (foot && OM > 0.4) oAvoid.push(angOf(O, M));
    if (mode === "two") {
      if (p.radii) oAvoid.push(c, d);
      if (foot && ON > 0.4) oAvoid.push(angOf(O, N));
    }
    if (OM <= 0.4) oAvoid.push(a, b);
  }
  const oPlace = freePlace(oAvoid);

  const pts: { q: Vec2; n: string; i: 0 | 1 | 2 | 3; deg: number }[] = [
    { q: A, n: "A", i: 0, deg: a },
    { q: B, n: "B", i: 1, deg: b },
    ...(showTwo
      ? [
          { q: C, n: "C", i: 2 as const, deg: c },
          { q: D, n: "D", i: 3 as const, deg: d },
        ]
      : []),
  ];

  const footFor = (P1: Vec2, P2: Vec2, F: Vec2, d0: number, name: string, place: Place, ticks: number) =>
    d0 > 0.05 ? (
      <g key={name}>
        <Segment from={O} to={F} tone="algebra" weight={2} />
        <AngleMark vertex={F} a={O} b={P2} radius={13} tone="algebra" right />
        <Tick at={mid(P1, F)} along={[P2[0] - P1[0], P2[1] - P1[1]]} count={ticks} />
        <Tick at={mid(F, P2)} along={[P2[0] - P1[0], P2[1] - P1[1]]} count={ticks} />
        <Point x={F[0]} y={F[1]} tone="algebra" radius={3.5} />
        <Label x={F[0]} y={F[1]} place={place} gap={10} tone="algebra" weight="bold">
          {name}
        </Label>
      </g>
    ) : (
      <g key={name}>
        <Tick at={mid(P1, F)} along={[P2[0] - P1[0], P2[1] - P1[1]]} count={ticks} />
        <Tick at={mid(F, P2)} along={[P2[0] - P1[0], P2[1] - P1[1]]} count={ticks} />
      </g>
    );

  /* ───────── 깨진 원판 ───────── */
  if (mode === "center") {
    const Mab = mid(A, B), Ncd = mid(C, D);
    const perp = (m: Vec2, u: Vec2, v: Vec2): Vec2 => [m[0] - (v[1] - u[1]), m[1] + (v[0] - u[0])];
    return (
      <WidgetFrame
        hint="조각 위의 점을 옮겨 현을 바꾸고, 점 P를 끌어 원래 원의 중심을 찾아보세요"
        readout={
          <>
            <Readout label="PA" tone={Math.abs(PA - PB) < 0.05 ? "good" : "brand"}>{len(PA)}</Readout>
            <Readout label="PB" tone={Math.abs(PA - PB) < 0.05 ? "good" : "brand"}>{len(PB)}</Readout>
            <Readout label="PC" tone={Math.abs(PC - PD) < 0.05 ? "good" : "algebra"}>{len(PC)}</Readout>
            <Readout label="PD" tone={Math.abs(PC - PD) < 0.05 ? "good" : "algebra"}>{len(PD)}</Readout>
            <Readout tone={atCenter ? "good" : "soft"} emphasis={atCenter}>
              {atCenter ? "찾았어요! 원래 원이 다시 그려져요" : "네 점까지의 거리가 모두 같은 곳이 중심이에요"}
            </Readout>
          </>
        }
        controls={!isLocked(p.lock, "lines") && <Toggle label="두 현의 수직이등분선 보기" checked={lines} onChange={setLines} tone="algebra" />}
      >
        <Stage xMin={-6} xMax={6} yMin={-7} yMax={4.6} maxHeight={420} label={`깨진 원판 조각과 현 AB, CD, 점 P. PA ${len(PA)}, PB ${len(PB)}, PC ${len(PC)}, PD ${len(PD)}`}>
          {atCenter && <Circle center={O} r={r} tone="good" weight={2} dashed fill fillOpacity={0.05} />}
          <Arc center={O} r={r} from={arcFrom * RAD} to={arcTo * RAD} tone="geometry" weight={4} />
          <Clip>
            {lines && (
              <>
                <Line from={Mab} to={perp(Mab, A, B)} tone="brand" weight={1.5} dashed />
                <Line from={Ncd} to={perp(Ncd, C, D)} tone="algebra" weight={1.5} dashed />
              </>
            )}
          </Clip>
          <Segment from={A} to={B} tone="brand" weight={2.5} />
          <Segment from={C} to={D} tone="algebra" weight={2.5} />
          {lines && (
            <>
              <AngleMark vertex={Mab} a={B} b={perp(Mab, A, B)} radius={11} tone="brand" right />
              <AngleMark vertex={Ncd} a={D} b={perp(Ncd, C, D)} radius={11} tone="algebra" right />
            </>
          )}
          {!atCenter && (
            <>
              <Segment from={Pp} to={A} tone="faint" weight={1} dashed />
              <Segment from={Pp} to={B} tone="faint" weight={1} dashed />
              <Segment from={Pp} to={C} tone="faint" weight={1} dashed />
              <Segment from={Pp} to={D} tone="faint" weight={1} dashed />
            </>
          )}
          {pts.map(({ q, n, deg }) => (
            <Label key={n} x={q[0]} y={q[1]} place={outward(deg)} gap={12} weight="bold">
              {n}
            </Label>
          ))}
          {pts.map(({ q, n, i }) =>
            isLocked(p.lock, n) ? (
              <Point key={n} x={q[0]} y={q[1]} radius={5} />
            ) : (
              <DragPoint key={n} x={q[0]} y={q[1]} label={`조각 위의 점 ${n}`} tone="ink" radius={6} constrain={onCircle(O, r)} keyStep={keyStep} onChange={move(i)} />
            ),
          )}
          <DragPoint
            x={Pp[0]}
            y={Pp[1]}
            label="점 P"
            tone={atCenter ? "good" : "brand"}
            snap={(q) => (dist(q, O) < 0.35 ? [O[0], O[1]] : [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10])}
            keyStep={0.2}
            onChange={setPp}
            valueText={() => `PA ${len(PA)}, PB ${len(PB)}, PC ${len(PC)}, PD ${len(PD)}`}
          />
          <Label x={Pp[0]} y={Pp[1]} place={Pp[1] < O[1] + 2 && Pp[0] > O[0] ? "se" : "ne"} gap={12} tone={atCenter ? "good" : "brand"} weight="bold">
            {atCenter ? "O" : "P"}
          </Label>
        </Stage>
      </WidgetFrame>
    );
  }

  /* ───────── 현 하나 / 둘 ───────── */
  const equalTone = (ok: boolean) => (ok ? "good" : "geometry");
  return (
    <WidgetFrame
      hint={mode === "chord" ? "원 위의 점 A, B를 끌어 현을 바꿔 보세요" : "네 점을 끌어 두 현 AB, CD를 바꿔 보세요"}
      readout={
        mode === "chord" ? (
          <>
            {foot && (
              <>
                <Readout label="AM" tone="good">{len(dist(A, M))}</Readout>
                <Readout label="BM" tone="good">{len(dist(B, M))}</Readout>
                <Readout label="OM" tone="algebra">{len(OM)}</Readout>
              </>
            )}
            <Readout label="현 AB" tone="geometry">{len(AB)}</Readout>
            <Readout label="반지름" tone="soft">{len(r)}</Readout>
          </>
        ) : (
          <>
            {foot && (
              <>
                <Readout label="OM" tone={sameDist ? "good" : "algebra"}>{len(OM)}</Readout>
                <Readout label="ON" tone={sameDist ? "good" : "algebra"}>{len(ON)}</Readout>
              </>
            )}
            <Readout label="AB" tone={equalTone(sameLength)} emphasis={sameLength}>{len(AB)}</Readout>
            <Readout label="CD" tone={equalTone(sameLength)} emphasis={sameLength}>{len(CD)}</Readout>
            {sameLength && <Readout tone="good">두 현의 길이가 같아요</Readout>}
          </>
        )
      }
      controls={!isLocked(p.lock, "foot") && <Toggle label={mode === "chord" ? "중심에서 현에 수선 긋기" : "중심에서 두 현에 수선 긋기"} checked={foot} onChange={setFoot} tone="algebra" />}
    >
      <Stage xMin={-r - 1.6} xMax={r + 1.6} yMin={-r - 1.6} yMax={r + 1.6} grid={{ step: 1 }} maxHeight={420} label={`반지름 ${r}인 원 O와 현 AB${showTwo ? ", 현 CD" : ""}. AB ${len(AB)}${foot ? `, OM ${len(OM)}` : ""}${showTwo ? `, CD ${len(CD)}${foot ? `, ON ${len(ON)}` : ""}` : ""}`}>
        <Circle center={O} r={r} tone="ink" weight={2.5} />
        {p.radii && (
          <>
            <Segment from={O} to={A} tone="soft" weight={1.5} dashed />
            <Segment from={O} to={B} tone="soft" weight={1.5} dashed />
            {showTwo && (
              <>
                <Segment from={O} to={C} tone="soft" weight={1.5} dashed />
                <Segment from={O} to={D} tone="soft" weight={1.5} dashed />
              </>
            )}
          </>
        )}
        <Segment from={A} to={B} tone="geometry" weight={3} />
        {showTwo && <Segment from={C} to={D} tone="brand" weight={3} />}
        {foot && footFor(A, B, M, OM, "M", mPlace, 1)}
        {foot && showTwo && footFor(C, D, N, ON, "N", nPlace, 2)}
        <Point x={O[0]} y={O[1]} radius={4} />
        <Label x={O[0]} y={O[1]} place={oPlace} gap={10} weight="bold">
          O
        </Label>
        {pts.map(({ q, n, deg }) => (
          <Label key={n} x={q[0]} y={q[1]} place={outward(deg)} gap={12} weight="bold">
            {n}
          </Label>
        ))}
        {pts.map(({ q, n, i }) =>
          isLocked(p.lock, n) ? (
            <Point key={n} x={q[0]} y={q[1]} radius={5} />
          ) : (
            <DragPoint
              key={n}
              x={q[0]}
              y={q[1]}
              label={`원 위의 점 ${n}`}
              tone={i < 2 ? "geometry" : "brand"}
              radius={6}
              constrain={onCircle(O, r)}
              keyStep={keyStep}
              onChange={move(i)}
              valueText={() => (i < 2 ? `현 AB ${len(AB)}` : `현 CD ${len(CD)}`)}
            />
          ),
        )}
      </Stage>
    </WidgetFrame>
  );
}
