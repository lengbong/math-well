"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtCoord,
  fmtNum,
  texFrac,
  texNum,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선까지 거리 띠",
  description: "점 P에서 직선 ax + by + c = 0에 수선(초록)을 내리고, 직선과 나란한 '거리 띠'로 몇 칸 떨어졌는지 세요. 점을 식에 넣은 값(주황)을 √(a²+b²)(보라)로 나누면 거리가 돼요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - a, b, c: 직선 ax + by + c = 0 (정수 권장). 기본 3, 4, −12
 * - P: 점 P의 처음 위치(격자점). 기본 [5, 4]
 * - bands: 거리 띠(직선과 거리 1, 2, 3…인 평행선)를 처음부터 보일지. 기본 false
 * - bandsToggle: 거리 띠 토글을 보일지. 기본 true
 * - c2: 주면 평행한 둘째 직선 ax + by + c2 = 0을 그리고, P는 그 직선 위에서만 움직인다(x는 정수 칸)
 * - trail: P의 처음 자리에서 지금 자리까지 가로·세로 계단(점선)과 그 칸 수를 보일지. 기본 false
 *          (값이 x 한 칸에 a, y 한 칸에 b씩 늘어나는 것을 계단으로 보기)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3, 8, -3, 7]
 * - lock: true면 P를 못 움직인다
 *
 * onState: { P, value, s2, d, H }
 *   value = aP₁ + bP₂ + c(점을 식에 넣은 값), s2 = a² + b², d = 거리, H = 수선의 발
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  P?: Vec2;
  bands?: boolean;
  bandsToggle?: boolean;
  c2?: number;
  trail?: boolean;
  view?: [number, number, number, number];
  lock?: boolean;
};

export interface CoordLineFootGapState {
  P: Vec2;
  value: number;
  s2: number;
  d: number;
  H: Vec2;
}

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);
const withAlong = (fn: (p: Vec2) => Vec2, along: NonNullable<Constraint["along"]>): Constraint => Object.assign(fn, { along });

/** "3x + 4y - 12 = 0" */
export function texLineGeneral(a: number, b: number, c: number): string {
  const term = (co: number, v: string, first: boolean) => {
    if (co === 0) return "";
    const mag = Math.abs(co) === 1 && v ? "" : String(Math.abs(co));
    const sign = co < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
    return `${sign}${mag}${v}`;
  };
  let s = term(a, "x", true);
  s += term(b, "y", s === "");
  s += term(c, "", s === "");
  return `${s || "0"} = 0`;
}

/** √n: 정수면 그 수, 아니면 a√b 꼴 */
function texRoot(n: number): string {
  let out = 1;
  let inn = Math.round(n);
  for (let k = 2; k * k <= inn; k++) {
    while (inn % (k * k) === 0) {
      inn /= k * k;
      out *= k;
    }
  }
  if (inn === 1) return String(out);
  return `${out === 1 ? "" : out}\\sqrt{${inn}}`;
}

const mul = (co: number, v: number) => `${co < 0 ? `(${co})` : co}\\cdot ${v < 0 ? `(${v})` : v}`;

export default function CoordLineFootGap({ params, onState }: WidgetProps<Params, CoordLineFootGapState>) {
  const pr = withDefaults(params, {
    a: 3,
    b: 4,
    c: -12,
    P: [5, 4] as number[],
    bands: false,
    bandsToggle: true,
    c2: undefined as number | undefined,
    trail: false,
    view: [-3, 8, -3, 7] as number[],
    lock: false,
  });
  let { a, b } = pr;
  if (a === 0 && b === 0) [a, b] = [3, 4];
  const c = pr.c;
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-3, 8, -3, 7];
  const X0 = Math.ceil(xMin), X1 = Math.floor(xMax), Y0 = Math.ceil(yMin), Y1 = Math.floor(yMax);
  const s2 = a * a + b * b;
  const s = Math.sqrt(s2);
  const c2 = pr.c2;
  const hasL2 = typeof c2 === "number" && c2 !== c;

  // 둘째 직선 위에서 움직일 때: 화면 안의 x(또는 세로선이면 y) 정수 칸들
  const l2pts: Vec2[] = [];
  if (hasL2) {
    if (b !== 0) {
      for (let x = X0; x <= X1; x++) {
        const y = cleanFloat((-(c2 as number) - a * x) / b);
        if (y >= yMin + 0.2 && y <= yMax - 0.2) l2pts.push([x, y]);
      }
    } else {
      for (let y = Y0; y <= Y1; y++) l2pts.push([cleanFloat(-(c2 as number) / a), y]);
    }
  }
  const nearL2 = (p: Vec2): Vec2 =>
    l2pts.length ? l2pts.reduce((best, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1]) ? q : best), l2pts[0]) : p;
  const fit = (v: Vec2): Vec2 => (hasL2 ? nearL2(v) : [clamp(Math.round(v[0]), X0, X1), clamp(Math.round(v[1]), Y0, Y1)]);

  const [P, setP] = useState<Vec2>(() => fit(vec(pr.P, [5, 4])));
  const [P0] = useState<Vec2>(() => fit(vec(pr.P, [5, 4])));
  const [bands, setBands] = useState(pr.bands);

  const value = cleanFloat(a * P[0] + b * P[1] + c);
  const d = Math.abs(value) / s;
  const H: Vec2 = [cleanFloat(P[0] - (value / s2) * a), cleanFloat(P[1] - (value / s2) * b)];
  useReportState(onState, { P, value, s2, d, H });

  // 직선 위 두 점(그리기용)
  const n0: Vec2 = [(-c * a) / s2, (-c * b) / s2]; // 원점에서 내린 수선의 발
  const u: Vec2 = [b / s, -a / s]; // 직선 방향
  const linePts = (k: number): [Vec2, Vec2] => {
    // ax + by + c = k 인 직선
    const base: Vec2 = [n0[0] + (k * a) / s2, n0[1] + (k * b) / s2];
    return [base, [base[0] + u[0], base[1] + u[1]]];
  };

  // 거리 띠: 값이 ±s, ±2s, … 인 평행선(직선에서 거리 1, 2, …)
  const corners: Vec2[] = [
    [xMin, yMin],
    [xMax, yMin],
    [xMin, yMax],
    [xMax, yMax],
  ];
  /** 직선 p0 + t·u 가 그림 영역 안에 있는 t 구간(없으면 null) */
  const clipT = (p0: Vec2): [number, number] | null => {
    let lo = -Infinity;
    let hi = Infinity;
    const axis = (p: number, d: number, mn: number, mx: number) => {
      if (Math.abs(d) < 1e-12) {
        if (p < mn || p > mx) lo = Infinity;
        return;
      }
      const t1 = (mn - p) / d;
      const t2 = (mx - p) / d;
      lo = Math.max(lo, Math.min(t1, t2));
      hi = Math.min(hi, Math.max(t1, t2));
    };
    axis(p0[0], u[0], xMin, xMax);
    axis(p0[1], u[1], yMin, yMax);
    return lo < hi ? [lo, hi] : null;
  };
  const bandEls: ReactNode[] = [];
  if (bands) {
    for (let k = -12; k <= 12; k++) {
      if (k === 0) continue;
      const [p0, p1] = linePts(k * s);
      // 화면에 걸치는지: 네 귀퉁이의 값 범위 안에 있는지
      const vals = corners.map((q) => a * q[0] + b * q[1] + c);
      if (k * s < Math.min(...vals) || k * s > Math.max(...vals)) continue;
      // 이름표 자리: 이 띠가 그림 영역을 빠져나가는 곳(직선 방향 끝)에서 조금 안쪽
      const span = clipT(p0);
      const labelIn = !!span && span[1] - span[0] > 1.6;
      const tl = span ? span[1] - 0.7 : 0;
      const lp: Vec2 = [p0[0] + tl * u[0], p0[1] + tl * u[1]];
      bandEls.push(
        <g key={k}>
          <Line from={p0} to={p1} tone="geometry" weight={1.5} dashed opacity={0.55} />
          {labelIn && (
            <Label x={lp[0]} y={lp[1]} place="c" tone="geometry" size={12} weight="bold">
              {`${Math.abs(k)}칸`}
            </Label>
          )}
        </g>,
      );
    }
  }

  // 수선 위 1칸마다 눈금
  const tickEls: ReactNode[] = [];
  const dirPH: Vec2 = d > 1e-9 ? [(P[0] - H[0]) / d, (P[1] - H[1]) / d] : [0, 0];
  for (let i = 1; i < d - 1e-9 && i < 20; i++) {
    tickEls.push(<Point key={i} x={H[0] + dirPH[0] * i} y={H[1] + dirPH[1] * i} tone="geometry" radius={3.5} />);
  }

  const constrainL2 = hasL2
    ? withAlong(
        (p) => nearL2(p),
        (p, dir) => {
          const cur = nearL2(p);
          const i = l2pts.findIndex((q) => q[0] === cur[0] && q[1] === cur[1]);
          return l2pts[clamp(i + dir, 0, l2pts.length - 1)] ?? cur;
        },
      )
    : undefined;

  const dExact = Number.isInteger(s) ? texFrac(Math.abs(value) / s) : null;
  const L1 = linePts(0);

  return (
    <WidgetFrame
      hint={hasL2 ? "점 P를 둘째 직선을 따라 옮겨 보세요. 거리가 바뀌나요?" : "점 P를 끌어 보세요. 초록 수선의 길이가 거리예요"}
      readout={
        <>
          <Readout label="직선" tone="function">
            <Tex>{texLineGeneral(a, b, c)}</Tex>
          </Readout>
          {hasL2 && (
            <Readout label="둘째 직선" tone="data">
              <Tex>{texLineGeneral(a, b, c2 as number)}</Tex>
            </Readout>
          )}
          <Readout label="P를 넣은 값" tone="gold">
            <Tex>{`${mul(a, P[0])} + ${mul(b, P[1])} ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${texNum(value)}`}</Tex>
          </Readout>
          <Readout label="띠 한 칸의 값" tone="algebra">
            <Tex>{`\\sqrt{${a < 0 ? `(${a})` : a}^2 + ${b < 0 ? `(${b})` : b}^2} = ${texRoot(s2)}`}</Tex>
          </Readout>
          <Readout label="거리 PH" tone="geometry" emphasis>
            <Tex>{`\\frac{|${texNum(value)}|}{${texRoot(s2)}} ${dExact ? `= ${dExact}` : `\\approx ${texNum(d, { digits: 2 })}`}`}</Tex>
          </Readout>
          {pr.trail && !hasL2 && (
            <Readout label="처음 자리보다 늘어난 값" tone="gold">
              <Tex>{`${mul(a, P[0] - P0[0])} + ${mul(b, P[1] - P0[1])} = ${texNum(cleanFloat(a * (P[0] - P0[0]) + b * (P[1] - P0[1])))}`}</Tex>
            </Readout>
          )}
          {value === 0 && <Readout tone="good">P가 직선 위에 있어요. 거리 0</Readout>}
        </>
      }
      controls={pr.bandsToggle ? <Toggle label="거리 띠 보기(직선에서 1칸, 2칸, …)" checked={bands} onChange={setBands} tone="geometry" /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={420} label={`직선과 점 P${fmtCoord(P)} 사이의 거리 ${fmtNum(d)}`}>
        {bandEls}
        <Line from={L1[0]} to={L1[1]} tone="function" weight={3} />
        {hasL2 && <Line from={linePts((c2 as number) * -1 + c)[0]} to={linePts((c2 as number) * -1 + c)[1]} tone="data" weight={3} />}
        {d > 1e-9 && (
          <>
            <Segment from={P} to={H} tone="geometry" weight={4} />
            {tickEls}
            {d > 0.4 && <AngleMark vertex={H} a={P} b={[H[0] + u[0], H[1] + u[1]]} radius={13} tone="geometry" />}
            <Point x={H[0]} y={H[1]} tone="geometry" radius={5} />
            <Label x={H[0]} y={H[1]} place={value > 0 ? "sw" : "ne"} gap={10} tone="geometry" weight="bold">H</Label>
          </>
        )}
        {pr.trail && !hasL2 && (P[0] !== P0[0] || P[1] !== P0[1]) && (
          <>
            <Point x={P0[0]} y={P0[1]} tone="ink" radius={4} hollow />
            {P[0] !== P0[0] && <Segment from={P0} to={[P[0], P0[1]]} tone="ink" weight={2} dashed />}
            {P[1] !== P0[1] && <Segment from={[P[0], P0[1]]} to={P} tone="ink" weight={2} dashed />}
            {P[0] !== P0[0] && (
              <Label x={(P0[0] + P[0]) / 2} y={P0[1]} place={P[1] >= P0[1] ? "s" : "n"} gap={8} size={13} weight="bold">
                {`가로 ${P[0] - P0[0]}`}
              </Label>
            )}
            {P[1] !== P0[1] && (
              <Label x={P[0]} y={(P0[1] + P[1]) / 2} place={P[0] >= P0[0] ? "e" : "w"} gap={8} size={13} weight="bold">
                {`세로 ${P[1] - P0[1]}`}
              </Label>
            )}
          </>
        )}
        <Label x={P[0]} y={P[1]} place={value >= 0 ? "ne" : "sw"} gap={14} weight="bold">{`P${fmtCoord(P)}`}</Label>
        {pr.lock ? (
          <Point x={P[0]} y={P[1]} />
        ) : (
          <DragPoint x={P[0]} y={P[1]} snap={hasL2 ? undefined : 1} constrain={constrainL2} label="점 P" valueText={() => `P(${fmtNum(P[0])}, ${fmtNum(P[1])})`} onChange={(v) => setP(fit(v))} />
        )}
      </Stage>
    </WidgetFrame>
  );
}
