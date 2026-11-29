"use client";
/**
 * 원과 직선의 위치 관계(고1 공통수학2).
 * - "line": 직선 y = mx + n을 기울이고 옮기며, 중심과 직선 사이의 거리 d와 반지름 r,
 *   그리고 직선의 식을 원의 방정식에 넣어 얻은 이차방정식의 판별식 D를 나란히 본다.
 * - "point": 원 x² + y² = r² 위의 격자점 T를 옮기며 그 점에서의 접선 x₁x + y₁y = r²을 본다.
 *
 * params
 * - mode: "line" | "point". 기본 "line"
 * - center: 원의 중심 [a, b](정수, "line"만). 기본 [0, 0]
 * - r2: 반지름의 제곱(자연수). 기본 16("point"는 25)
 * - m, n: 직선의 기울기와 y절편(0.25 단위). 기본 1, 1
 * - show: "line"에서 보일 것 "distance" | "discriminant" | "both". 기본 "both"
 * - T: "point"에서 접점의 처음 자리 [x, y](원 위의 격자점). 기본 첫 번째 격자점
 * - mark: "point"에서 접선이 지나야 할 점 [x, y](퍼즐용)
 * - view: 무대 반 폭. 기본 7("point"는 8)
 * - lock: true | ["m", "n", "T"]
 *
 * onState: { mode, a, b, r2, m, n, d, count, tangent, D, T, passes }
 *   d = 중심과 직선 사이의 거리, count = 만나는 점의 개수, D = 판별식의 부호(1, 0, −1),
 *   T = 접점("point"), passes = 접선이 mark를 지나는지
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtFrac,
  fmtNum,
  gcd,
  isLocked,
  onVertical,
  roundTo,
  texFrac,
  texLinear,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Place,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원과 직선의 위치 관계",
  description: "직선을 기울이고 옮기며 중심과 직선 사이의 거리 d와 반지름 r, 판별식 D의 부호를 견주어 봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "line" | "point";
type Params = {
  mode?: Mode;
  center?: number[];
  r2?: number;
  m?: number;
  n?: number;
  show?: "distance" | "discriminant" | "both";
  T?: number[];
  mark?: number[];
  view?: number;
  lock?: boolean | string[];
};

export interface CircleLineDistanceState {
  mode: Mode;
  a: number;
  b: number;
  r2: number;
  m: number;
  n: number;
  d: number;
  count: number;
  tangent: boolean;
  D: number;
  T: Vec2;
  passes: boolean;
}

const isSq = (k: number) => Number.isInteger(Math.sqrt(k));
const rTex = (r2: number) => (isSq(r2) ? `${Math.sqrt(r2)}` : `\\sqrt{${r2}} \\approx ${Math.sqrt(r2).toFixed(2)}`);
const g3 = (x: number, y: number, z: number) => gcd(gcd(Math.abs(x), Math.abs(y)), Math.abs(z)) || 1;
/** 일차식·이차식의 항: 첫 항이면 부호를 붙여 쓰지 않는다 */
function terms(parts: [number, string][]): string {
  let out = "";
  for (const [c, v] of parts) {
    if (c === 0) continue;
    const mag = Math.abs(c) === 1 && v ? "" : `${Math.abs(c)}`;
    out += out ? ` ${c > 0 ? "+" : "-"} ${mag}${v}` : `${c < 0 ? "-" : ""}${mag}${v}`;
  }
  return out || "0";
}
const COMPASS: [Place, number][] = [["e", 0], ["ne", 45], ["n", 90], ["nw", 135], ["w", 180], ["sw", 225], ["s", 270], ["se", 315]];
function placeToward(dx: number, dy: number): Place {
  const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
  const gap = (x: number) => Math.min(Math.abs(x - deg), 360 - Math.abs(x - deg));
  return COMPASS.reduce((best, cur) => (gap(cur[1]) < gap(best[1]) ? cur : best))[0];
}

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function CircleLineDistance({ params, onState }: WidgetProps<Params, CircleLineDistanceState>) {
  const p = withDefaults(params, {
    mode: "line" as string,
    center: [0, 0] as number[],
    r2: undefined as number | undefined,
    m: 1,
    n: 1,
    show: "both" as string,
    T: undefined as number[] | undefined,
    mark: undefined as number[] | undefined,
    view: undefined as number | undefined,
    lock: false as boolean | string[],
  });
  const r2ok = typeof p.r2 === "number" && Number.isInteger(p.r2) && p.r2 > 0;
  if (p.mode === "point") {
    return <PointMode r2={r2ok ? (p.r2 as number) : 25} T0={p.T} mark={p.mark} V={typeof p.view === "number" ? p.view : 8} lock={p.lock} onState={onState} />;
  }
  const c: Vec2 = Array.isArray(p.center) && p.center.length === 2 ? [Math.round(p.center[0]), Math.round(p.center[1])] : [0, 0];
  const show = p.show === "distance" || p.show === "discriminant" ? p.show : "both";
  return <LineMode c={c} r2={r2ok ? (p.r2 as number) : 16} m0={p.m} n0={p.n} show={show} V={typeof p.view === "number" ? p.view : 7} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, CircleLineDistanceState>["onState"];

/* ───────── line: d와 r, 판별식 ───────── */
function LineMode({ c, r2, m0, n0, show, V, lock, onState }: { c: Vec2; r2: number; m0: number; n0: number; show: "distance" | "discriminant" | "both"; V: number; lock: boolean | string[]; onState: Report }) {
  const nLim = V - 0.5;
  const [m, setM] = useState(() => clamp(roundTo(m0, 0.25), -3, 3));
  const [n, setN] = useState(() => clamp(roundTo(n0, 0.25), -nLim, nLim));
  const [a, b] = c;
  const r = Math.sqrt(r2);

  // 일반형 Ax + By + C = 0 (정수 계수, 첫 계수는 양수)
  let A = Math.round(4 * m), B = -4, C0 = Math.round(4 * n);
  const g = g3(A, B, C0);
  A /= g;
  B /= g;
  C0 /= g;
  if (A < 0 || (A === 0 && B < 0)) {
    A = -A;
    B = -B;
    C0 = -C0;
  }
  const num = Math.abs(A * a + B * b + C0);
  const den2 = A * A + B * B;
  const d = num / Math.sqrt(den2);
  const cmp = Math.sign(num * num - r2 * den2); // d² − r² 의 부호(정수 계산)
  const count = cmp < 0 ? 2 : cmp === 0 ? 1 : 0;

  // y = mx + n 을 원의 방정식에 넣은 이차방정식(16배 해서 정수 계수로)
  let qa = Math.round(16 * (1 + m * m)), qb = Math.round(16 * 2 * (m * (n - b) - a)), qc = Math.round(16 * (a * a + (n - b) ** 2 - r2));
  const qg = g3(qa, qb, qc);
  qa /= qg;
  qb /= qg;
  qc /= qg;
  const disc = qb * qb - 4 * qa * qc;
  const D = Math.sign(disc);

  useReportState(onState, { mode: "line", a, b, r2, m, n, d: Math.round(d * 1e4) / 1e4, count, tangent: count === 1, D, T: [0, 0] as Vec2, passes: false });

  const k = (m * a - b + n) / (m * m + 1);
  const H: Vec2 = [a - m * k, b + k];
  const u: Vec2 = [1 / Math.sqrt(1 + m * m), m / Math.sqrt(1 + m * m)];
  const half = count === 2 ? Math.sqrt(Math.max(0, r2 - d * d)) : 0;
  const far = d > 0.35;
  const cName = a === 0 && b === 0 ? "O" : "C";
  const tone = count === 1 ? "good" : "brand";
  const text = count === 2 ? "서로 다른 두 점에서 만나요" : count === 1 ? "한 점에서 만나요(접해요)" : "만나지 않아요";
  const sign = (s: number) => (s > 0 ? ">" : s < 0 ? "<" : "=");
  const dVal = isSq(den2) ? texFrac(d) : d.toFixed(2);
  const dTex = `d = \\frac{${num}}{\\sqrt{${den2}}} ${isSq(den2) ? "=" : "\\approx"} ${dVal}`;

  return (
    <WidgetFrame
      hint={isLocked(lock, "n") ? "기울기를 바꿔 보세요" : "y축 위의 점(●)을 끌어 직선을 옮겨 보세요"}
      readout={
        <>
          <Readout label="직선" tone="brand">
            <Tex>{`${texLinear(m, n, { frac: true })}`}</Tex>
          </Readout>
          {show !== "discriminant" && (
            <>
              <Readout label="일반형">
                <Tex>{`${terms([[A, "x"], [B, "y"], [C0, ""]])} = 0`}</Tex>
              </Readout>
              <Readout label="중심과 직선 사이의 거리" tone="algebra">
                <Tex>{dTex}</Tex>
              </Readout>
              <Readout label="반지름">
                <Tex>{`r = ${rTex(r2)}`}</Tex>
              </Readout>
              <Readout tone={count === 1 ? "good" : "algebra"} emphasis>
                <Tex>{`d ${sign(cmp)} r`}</Tex>
              </Readout>
            </>
          )}
          {show !== "distance" && (
            <>
              <Readout label="직선의 식을 원에 대입" tone="function">
                <Tex>{`${terms([[qa, "x^2"], [qb, "x"], [qc, ""]])} = 0`}</Tex>
              </Readout>
              <Readout label="판별식" tone={count === 1 ? "good" : "function"} emphasis>
                <Tex>{`D = ${disc} ${D === 0 ? "" : `${sign(D)} 0`}`}</Tex>
              </Readout>
            </>
          )}
          <Readout label="만나는 점" tone={count === 1 ? "good" : "geometry"} emphasis={count === 1}>{`${count}개`}</Readout>
          <Readout tone={count === 1 ? "good" : "soft"}>{text}</Readout>
        </>
      }
      controls={!isLocked(lock, "m") && <Slider label="기울기" value={m} onChange={setM} min={-3} max={3} step={0.25} format={(v) => fmtFrac(v)} tone="brand" />}
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} grid={{ step: 1 }} axes maxHeight={440} label={`원과 직선. 중심과 직선 사이의 거리 ${fmtNum(d)}, 반지름 ${fmtNum(r)}, 만나는 점 ${count}개`}>
        <Clip>
          <Circle center={c} r={r} tone="geometry" weight={2.5} fill fillOpacity={0.07} />
        </Clip>
        <Line from={[0, n]} to={[1, m + n]} tone={tone} weight={2.5} />
        {show !== "discriminant" && far && (
          <>
            <Segment from={c} to={H} tone="algebra" weight={2.5} />
            <AngleMark vertex={H} a={c} b={[H[0] + u[0], H[1] + u[1]]} radius={10} tone="algebra" right />
            <Label x={H[0]} y={H[1]} place={placeToward(H[0] - a, H[1] - b)} gap={10} tone="algebra" weight="bold">
              H
            </Label>
          </>
        )}
        {count === 2 && (
          <>
            <Point x={H[0] - half * u[0]} y={H[1] - half * u[1]} tone="geometry" radius={5} />
            <Point x={H[0] + half * u[0]} y={H[1] + half * u[1]} tone="geometry" radius={5} />
          </>
        )}
        {count === 1 && <Point x={H[0]} y={H[1]} tone="good" radius={5.5} />}
        <Point x={a} y={b} tone="geometry" radius={4.5} />
        {cName === "C" && (
          <Label x={a} y={b} place={far ? placeToward(a - H[0], b - H[1]) : m >= 0 ? "se" : "sw"} gap={10} tone="geometry" weight="bold">
            C
          </Label>
        )}
        {!isLocked(lock, "n") && (
          <DragPoint
            x={0}
            y={n}
            label="직선의 y절편"
            tone={tone}
            radius={7}
            snap={[0, 0.25]}
            keyStep={0.25}
            constrain={onVertical(0, -nLim, nLim)}
            onChange={(q) => setN(q[1])}
            aria={{ now: n, min: -nLim, max: nLim }}
            valueText={() => `y절편 ${fmtFrac(n)}, 거리 ${fmtNum(d)}, ${text}`}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── point: 원 위의 점에서의 접선 ───────── */
function PointMode({ r2, T0, mark, V, lock, onState }: { r2: number; T0: number[] | undefined; mark: number[] | undefined; V: number; lock: boolean | string[]; onState: Report }) {
  const r = Math.sqrt(r2);
  const pts: Vec2[] = [];
  const R = Math.floor(r);
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) if (x * x + y * y === r2) pts.push([x, y]);
  pts.sort((s, t) => Math.atan2(s[1], s[0]) - Math.atan2(t[1], t[0]));
  const first = Math.max(0, pts.findIndex((q) => Array.isArray(T0) && q[0] === T0[0] && q[1] === T0[1]));
  const [i, setI] = useState(first);
  const T: Vec2 = pts[i] ?? [r, 0];
  const [x1, y1] = T;
  const M: Vec2 | null = Array.isArray(mark) && mark.length === 2 ? [mark[0], mark[1]] : null;
  const passes = !!M && x1 * M[0] + y1 * M[1] === r2;
  useReportState(onState, { mode: "point", a: 0, b: 0, r2, m: 0, n: 0, d: r, count: 1, tangent: true, D: 0, T, passes });

  const nearest = (q: Vec2) => pts.reduce((best, j, idx) => (Math.hypot(pts[idx][0] - q[0], pts[idx][1] - q[1]) < Math.hypot(pts[best][0] - q[0], pts[best][1] - q[1]) ? idx : best), 0);
  const snap: Constraint = (q) => pts[nearest(q)] ?? T;
  snap.along = (q, dir) => pts[(nearest(q) + dir + pts.length) % pts.length] ?? T;
  const slopes = x1 !== 0 && y1 !== 0;

  return (
    <WidgetFrame
      hint="원 위의 점 T(●)를 끌어 접점을 옮겨 보세요"
      readout={
        <>
          <Readout label="접점 T" tone="brand">{`(${fmtNum(x1)}, ${fmtNum(y1)})`}</Readout>
          <Readout label="접선" tone="good" emphasis>
            <Tex>{`${terms([[x1, "x"], [y1, "y"]])} = ${r2}`}</Tex>
          </Readout>
          {slopes ? (
            <>
              <Readout label="OT의 기울기" tone="algebra">
                <Tex>{texFrac(y1 / x1)}</Tex>
              </Readout>
              <Readout label="접선의 기울기" tone="good">
                <Tex>{texFrac(-x1 / y1)}</Tex>
              </Readout>
            </>
          ) : (
            <Readout tone="soft">{y1 === 0 ? "OT는 x축 위, 접선은 y축에 평행해요" : "OT는 y축 위, 접선은 x축에 평행해요"}</Readout>
          )}
          {M && (passes ? <Readout tone="good" emphasis>접선이 점 P를 지나요!</Readout> : <Readout label="점 P">접선이 아직 지나지 않아요</Readout>)}
        </>
      }
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} grid={{ step: 1 }} axes maxHeight={440} label={`원 위의 점 T (${x1}, ${y1})에서의 접선`}>
        <Circle center={[0, 0]} r={r} tone="geometry" weight={2.5} fill fillOpacity={0.07} />
        <Line from={T} to={[x1 - y1, y1 + x1]} tone="good" weight={2.5} />
        <Segment from={[0, 0]} to={T} tone="algebra" weight={2.5} />
        <AngleMark vertex={T} a={[0, 0]} b={[x1 - y1, y1 + x1]} radius={10} tone="algebra" right />
        <Point x={0} y={0} tone="geometry" radius={4.5} />
        {M && (
          <>
            <Point x={M[0]} y={M[1]} tone={passes ? "good" : "gold"} radius={6} />
            <Label x={M[0]} y={M[1]} place="s" gap={12} tone={passes ? "good" : "gold"} weight="bold">
              P
            </Label>
          </>
        )}
        <Label x={x1} y={y1} place={placeToward(x1, y1)} gap={13} tone="brand" weight="bold">
          T
        </Label>
        {isLocked(lock, "T") ? (
          <Point x={x1} y={y1} tone="brand" radius={5.5} />
        ) : (
          <DragPoint x={x1} y={y1} label="접점 T" tone="brand" radius={7} constrain={snap} onChange={(q) => setI(nearest(q))} valueText={() => `x ${fmtNum(x1)}, y ${fmtNum(y1)}`} />
        )}
      </Stage>
    </WidgetFrame>
  );
}
