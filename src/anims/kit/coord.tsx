/**
 * 수학 좌표를 장면 안의 네모 칸에 놓기 — 좌표 창(coordWindow), 모눈, 축, 그래프, 수직선.
 *
 *   const W = coordWindow({ x: [0, 4 * Math.PI], y: [-1.4, 1.4], box: [200, 40, 260, 220] });
 *   <Grid win={W} step={[Math.PI / 2, 0.5]} />
 *   <Axes win={W} xLabel="x" yLabel="y" />
 *   <Plot win={W} f={Math.sin} progress={seg(t, 1, 6, ease.linear)} />
 */
import type { ReactNode } from "react";
import { C, type Color } from "./palette";
import { num, r2, type Pt } from "./geom";
import { Arrow, Label, MathLabel } from "./svg";

export interface CoordWindow {
  /** 수학 x → 장면 x */
  X(x: number): number;
  /** 수학 y → 장면 y(위가 +) */
  Y(y: number): number;
  P(x: number, y: number): [number, number];
  /** 수학 1의 장면 길이(가로·세로) */
  ux: number;
  uy: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  x: readonly [number, number];
  y: readonly [number, number];
}

/**
 * 수학 범위 x·y를 장면의 네모 box = [왼쪽, 위, 너비, 높이]에 맞춘다.
 * equal: true면 가로·세로 1의 길이를 같게(원·정사각형·각이 찌그러지지 않게) 하고 네모 가운데에 둔다.
 */
export function coordWindow({ x, y, box, equal = false }: { x: readonly [number, number]; y: readonly [number, number]; box: readonly [number, number, number, number]; equal?: boolean }): CoordWindow {
  let [left, top, width, height] = box;
  let ux = width / (x[1] - x[0]);
  let uy = height / (y[1] - y[0]);
  if (equal) {
    const u = Math.min(ux, uy);
    const w = u * (x[1] - x[0]);
    const h = u * (y[1] - y[0]);
    left += (width - w) / 2;
    top += (height - h) / 2;
    width = w;
    height = h;
    ux = uy = u;
  }
  const X = (v: number) => left + (v - x[0]) * ux;
  const Y = (v: number) => top + (y[1] - v) * uy;
  return { X, Y, P: (a, b) => [X(a), Y(b)], ux, uy, left, top, right: left + width, bottom: top + height, x, y };
}

const multiples = (lo: number, hi: number, step: number) => {
  const out: number[] = [];
  if (!(step > 0)) return out;
  for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + 1e-9; k++) out.push(k * step);
  return out;
};

/** 모눈. step = 칸 간격(수학 단위, [가로, 세로]로 따로 줄 수 있다) */
export function Grid({ win, step = 1, color = C.line, width = 1 }: { win: CoordWindow; step?: number | readonly [number, number]; color?: Color; width?: number }) {
  const [sx, sy] = typeof step === "number" ? [step, step] : step;
  return (
    <g style={{ stroke: color, strokeWidth: width }}>
      {multiples(win.x[0], win.x[1], sx).map((v) => (
        <line key={`x${v}`} x1={r2(win.X(v))} x2={r2(win.X(v))} y1={r2(win.top)} y2={r2(win.bottom)} />
      ))}
      {multiples(win.y[0], win.y[1], sy).map((v) => (
        <line key={`y${v}`} y1={r2(win.Y(v))} y2={r2(win.Y(v))} x1={r2(win.left)} x2={r2(win.right)} />
      ))}
    </g>
  );
}

/** 눈금 하나: 값만 주면 숫자로, label(보통 글)·tex(수식)를 주면 그것으로 쓴다 */
export type Tick = number | { at: number; label?: string; tex?: string };

export interface AxesProps {
  win: CoordWindow;
  color?: Color;
  width?: number;
  /** 축 끝 화살촉(기본 true) */
  arrows?: boolean;
  /** 축 이름(수식) — 가로축 오른쪽 끝, 세로축 위 끝 */
  xLabel?: string;
  yLabel?: string;
  xTicks?: readonly Tick[];
  yTicks?: readonly Tick[];
  /** 눈금 글자 크기(기본 18) */
  tickSize?: number;
  /** 원점에 O */
  origin?: boolean;
}

/** x축·y축(원점을 지나게, 원점이 창 밖이면 가장자리에) */
export function Axes({ win, color = C.inkSoft, width = 2, arrows = true, xLabel, yLabel, xTicks = [], yTicks = [], tickSize = 18, origin = false }: AxesProps) {
  const ay = win.y[0] <= 0 && win.y[1] >= 0 ? win.Y(0) : win.bottom;
  const ax = win.x[0] <= 0 && win.x[1] >= 0 ? win.X(0) : win.left;
  const tick = (t: Tick) => (typeof t === "number" ? { at: t, label: num(t) } : t);
  const out: ReactNode[] = [];
  out.push(
    arrows ? (
      <Arrow key="xa" from={[win.left, ay]} to={[win.right + 8, ay]} color={color} width={width} headSize={10} />
    ) : (
      <line key="xa" x1={r2(win.left)} x2={r2(win.right)} y1={r2(ay)} y2={r2(ay)} style={{ stroke: color, strokeWidth: width }} />
    ),
    arrows ? (
      <Arrow key="ya" from={[ax, win.bottom]} to={[ax, win.top - 8]} color={color} width={width} headSize={10} />
    ) : (
      <line key="ya" x1={r2(ax)} x2={r2(ax)} y1={r2(win.top)} y2={r2(win.bottom)} style={{ stroke: color, strokeWidth: width }} />
    ),
  );
  xTicks.map(tick).forEach((t, i) => {
    const x = win.X(t.at);
    out.push(<line key={`xt${i}`} x1={r2(x)} x2={r2(x)} y1={r2(ay - 5)} y2={r2(ay + 5)} style={{ stroke: color, strokeWidth: width }} />);
    if (t.tex != null) out.push(<MathLabel key={`xl${i}`} tex={t.tex} x={x} y={ay + 8} size={Math.max(tickSize, 18)} valign="top" color={color} />);
    else if (t.label != null)
      out.push(
        <Label key={`xl${i}`} x={x} y={ay + 8} size={tickSize} valign="top" color={color}>
          {t.label}
        </Label>,
      );
  });
  yTicks.map(tick).forEach((t, i) => {
    const y = win.Y(t.at);
    out.push(<line key={`yt${i}`} x1={r2(ax - 5)} x2={r2(ax + 5)} y1={r2(y)} y2={r2(y)} style={{ stroke: color, strokeWidth: width }} />);
    if (t.tex != null) out.push(<MathLabel key={`yl${i}`} tex={t.tex} x={ax - 9} y={y} size={Math.max(tickSize, 18)} anchor="end" valign="middle" color={color} />);
    else if (t.label != null)
      out.push(
        <Label key={`yl${i}`} x={ax - 9} y={y} size={tickSize} anchor="end" color={color}>
          {t.label}
        </Label>,
      );
  });
  if (origin)
    out.push(<MathLabel key="o" tex="O" x={ax - 8} y={ay + 6} size={Math.max(tickSize, 18)} anchor="end" valign="top" color={color} />);
  if (xLabel) out.push(<MathLabel key="xn" tex={xLabel} x={win.right + 4} y={ay - 10} size={22} anchor="end" valign="bottom" color={color} />);
  if (yLabel) out.push(<MathLabel key="yn" tex={yLabel} x={ax + 12} y={win.top - 4} size={22} anchor="start" valign="top" color={color} />);
  return <g>{out}</g>;
}

/**
 * 함수 그래프의 path d. 정의되지 않는 곳(NaN·무한)과 창 밖으로 크게 튀는 곳에서는 선을 끊는다.
 */
export function plotPath(win: CoordWindow, f: (x: number) => number, from = win.x[0], to = win.x[1], samples = 240): string {
  const span = win.y[1] - win.y[0];
  const lo = win.y[0] - span;
  const hi = win.y[1] + span;
  let d = "";
  let pen = false;
  const n = Math.max(2, Math.ceil(samples * Math.abs(to - from) / (win.x[1] - win.x[0] || 1)));
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    const y = f(x);
    if (!Number.isFinite(y) || y < lo || y > hi) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${r2(win.X(x))} ${r2(win.Y(y))}`;
    pen = true;
  }
  return d;
}

export interface PlotProps {
  win: CoordWindow;
  f: (x: number) => number;
  from?: number;
  to?: number;
  /** 그려진 정도 0~1 — from에서 to로 펜이 나아간다 */
  progress?: number;
  color?: Color;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}

/** 함수 그래프(펜이 지나가며 그리는) */
export function Plot({ win, f, from = win.x[0], to = win.x[1], progress = 1, color = C.function, width = 3, dashed, opacity }: PlotProps) {
  const p = Math.min(1, Math.max(0, progress));
  if (p <= 0.0005) return null;
  const d = plotPath(win, f, from, from + (to - from) * p);
  if (!d) return null;
  return (
    <path
      d={d}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeDasharray={dashed ? `${r2(width * 2.4)} ${r2(width * 2)}` : undefined}
      opacity={opacity}
      style={{ stroke: color, strokeWidth: width }}
    />
  );
}

/* ───────── 수직선 ───────── */

export interface NumberLineScale {
  /** 수 → 장면 x */
  X(v: number): number;
  y: number;
  min: number;
  max: number;
  /** 수 1의 장면 길이 */
  unit: number;
}

/** 수 min~max를 장면 가로 x0~x1에, 높이 y에 놓는 수직선 자 */
export function numberLine({ min, max, x0, x1, y }: { min: number; max: number; x0: number; x1: number; y: number }): NumberLineScale {
  const unit = (x1 - x0) / (max - min);
  return { X: (v) => x0 + (v - min) * unit, y, min, max, unit };
}

/** 수직선 그리기 — step마다 눈금, labelStep마다 숫자(기본 step과 같게). 숫자 대신 labels로 바꿔 쓸 수 있다 */
export function NumberLine({
  line,
  step = 1,
  labelStep,
  labels,
  color = C.inkSoft,
  size = 18,
  arrow = true,
}: {
  line: NumberLineScale;
  step?: number;
  labelStep?: number;
  /** 수 → 글(보통 글). null이면 그 눈금은 숫자를 쓰지 않는다 */
  labels?: (v: number) => string | null;
  color?: Color;
  size?: number;
  arrow?: boolean;
}) {
  const ls = labelStep ?? step;
  const x0 = line.X(line.min);
  const x1 = line.X(line.max);
  return (
    <g>
      {arrow ? (
        <Arrow from={[x0 - 6, line.y]} to={[x1 + 18, line.y]} color={color} width={2} headSize={10} />
      ) : (
        <line x1={r2(x0)} x2={r2(x1)} y1={r2(line.y)} y2={r2(line.y)} style={{ stroke: color, strokeWidth: 2 }} />
      )}
      {multiples(line.min, line.max, step).map((v) => {
        const x = line.X(v);
        const major = Math.abs(v / ls - Math.round(v / ls)) < 1e-6;
        const text = major ? (labels ? labels(v) : num(v)) : null;
        return (
          <g key={v}>
            <line x1={r2(x)} x2={r2(x)} y1={r2(line.y - (major ? 7 : 4))} y2={r2(line.y + (major ? 7 : 4))} style={{ stroke: color, strokeWidth: 2 }} />
            {text != null && (
              <Label x={x} y={line.y + 11} size={size} valign="top" color={color}>
                {text}
              </Label>
            )}
          </g>
        );
      })}
    </g>
  );
}

export type { Pt };
