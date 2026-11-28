"use client";
import { useStage, type StageApi } from "./Stage";
import { tone as toneOf, type Tone } from "./tones";
import type { Vec2 } from "./math";
import type { StrokeProps } from "./draw";

type Fn = (x: number) => number;

/**
 * y = f(x)를 화면 px 간격으로 표본화해 SVG path로.
 * - 값이 NaN/±∞이면 끊는다(√x의 x<0, 1/x의 x=0). 정의역 경계는 이분법으로 찾아 끝까지 그린다.
 * - 이웃 표본 사이가 많이 벌어지면 반씩 나눠 다시 잰다: 가파르지만 이어진 곳은 매끄럽게,
 *   끝까지 벌어지면(점프, 점근선) 끊는다. 그래서 tan x, 1/x, [x](가우스)에서 세로 헛선이 생기지 않는다.
 */
export function sampleFunctionPath(s: StageApi, f: Fn, x0: number, x1: number, pxStep = 2): string {
  const H = s.plot.height;
  const lo = s.plot.top - 2 * H;
  const hi = s.plot.bottom + 2 * H;
  const Y = (x: number) => {
    let y: number;
    try {
      y = f(x);
    } catch {
      return NaN;
    }
    if (!Number.isFinite(y)) return NaN;
    const v = s.sy(y);
    return v < lo ? lo : v > hi ? hi : v;
  };
  const X = s.sx;
  let budget = 30000; // sin(1/x)처럼 끝없이 흔들리는 함수에서도 멈추도록
  let d = "";
  let pen = false;
  const move = (x: number, y: number) => {
    d += `M${X(x).toFixed(2)} ${y.toFixed(2)}`;
    pen = true;
  };
  const line = (x: number, y: number) => {
    if (!pen) return move(x, y);
    d += `L${X(x).toFixed(2)} ${y.toFixed(2)}`;
  };
  /** 유한(a)과 NaN(b) 사이 경계를 찾아 그 근처의 유한한 점 */
  const edge = (a: number, ya: number, b: number): [number, number] => {
    for (let i = 0; i < 20; i++) {
      const m = (a + b) / 2;
      const ym = Y(m);
      if (Number.isNaN(ym)) b = m;
      else {
        a = m;
        ya = ym;
      }
    }
    return [a, ya];
  };
  const refine = (xa: number, ya: number, xb: number, yb: number, depth: number) => {
    if (Math.abs(yb - ya) <= 8 || --budget < 0) return line(xb, yb);
    if (depth >= 14) {
      // 끝까지 벌어짐 = 불연속
      pen = false;
      return move(xb, yb);
    }
    const xm = (xa + xb) / 2;
    const ym = Y(xm);
    if (Number.isNaN(ym)) {
      const [ex, ey] = edge(xa, ya, xm);
      line(ex, ey);
      pen = false;
      const [fx, fy] = edge(xb, yb, xm);
      move(fx, fy);
      return line(xb, yb);
    }
    refine(xa, ya, xm, ym, depth + 1);
    refine(xm, ym, xb, yb, depth + 1);
  };

  const n = Math.max(2, Math.ceil(Math.abs(X(x1) - X(x0)) / pxStep));
  let px = x0;
  let py = Y(x0);
  if (!Number.isNaN(py)) move(px, py);
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = Y(x);
    const pNaN = Number.isNaN(py), cNaN = Number.isNaN(y);
    if (!pNaN && !cNaN) refine(px, py, x, y, 0);
    else if (!pNaN && cNaN) {
      const [ex, ey] = edge(px, py, x);
      line(ex, ey);
      pen = false;
    } else if (pNaN && !cNaN) {
      const [ex, ey] = edge(x, y, px);
      move(ex, ey);
      line(x, y);
    }
    px = x;
    py = y;
  }
  return d;
}

export interface FunctionPlotProps extends StrokeProps {
  /** y = f(x). 정의되지 않는 곳은 NaN을 돌려주면 끊어 그린다. */
  f: Fn;
  /** 그릴 x 범위. 기본: 무대 전체 */
  domain?: [number, number];
  /** 표본 간격(px). 기본 2 */
  pxStep?: number;
}

/** 함수 그래프. 기본 색은 함수 갈래(파랑), 굵기 2.5. */
export function FunctionPlot({ f, domain, pxStep = 2, tone = "function", weight = 2.5, dashed, opacity }: FunctionPlotProps) {
  const s = useStage();
  const x0 = Math.max(domain?.[0] ?? s.xMin, s.xMin);
  const x1 = Math.min(domain?.[1] ?? s.xMax, s.xMax);
  if (!(x1 > x0)) return null;
  const d = sampleFunctionPath(s, f, x0, x1, pxStep);
  return (
    <path
      d={d}
      className={toneOf(tone).stroke}
      strokeWidth={weight}
      strokeDasharray={dashed ? `${weight * 3} ${weight * 2.5}` : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity={opacity}
      clipPath={`url(#${s.clipId})`}
      pointerEvents="none"
    />
  );
}

/** 매개변수 곡선 t ↦ (x(t), y(t)). 원, 사이클로이드, 단위원 위의 점 자취 등. */
export function ParametricPlot({
  xy,
  t,
  samples = 240,
  tone = "function",
  weight = 2.5,
  dashed,
  opacity,
}: { xy: (t: number) => Vec2; t: [number, number]; samples?: number } & StrokeProps) {
  const s = useStage();
  let d = "";
  let pen = false;
  for (let i = 0; i <= samples; i++) {
    const p = xy(t[0] + ((t[1] - t[0]) * i) / samples);
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${s.sx(p[0]).toFixed(2)} ${s.sy(p[1]).toFixed(2)}`;
    pen = true;
  }
  return (
    <path
      d={d}
      className={toneOf(tone).stroke}
      strokeWidth={weight}
      strokeDasharray={dashed ? `${weight * 3} ${weight * 2.5}` : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity={opacity}
      clipPath={`url(#${s.clipId})`}
      pointerEvents="none"
    />
  );
}

/**
 * 두 곡선 사이 영역 채우기. g를 안 주면 x축(y=0)까지 = 정적분의 넓이.
 * 부등식 영역 y > ax + b 는 g를 무대 위쪽 끝(yMax)으로: <FillBetween f={(x)=>a*x+b} g={stage.yMax} />
 * f, g가 정의되지 않는 곳에서는 끊어서 여러 조각으로 채운다.
 */
export function FillBetween({
  f,
  g = 0,
  from,
  to,
  tone = "function",
  opacity = 0.2,
  pxStep = 2,
}: {
  f: Fn | number;
  g?: Fn | number;
  from?: number;
  to?: number;
  tone?: Tone;
  opacity?: number;
  pxStep?: number;
}) {
  const s = useStage();
  const F = typeof f === "number" ? () => f : f;
  const G = typeof g === "number" ? () => g : g;
  const a = Math.max(from ?? s.xMin, s.xMin);
  const b = Math.min(to ?? s.xMax, s.xMax);
  if (!(b > a)) return null;
  const H = s.plot.height;
  const cl = (v: number) => Math.min(Math.max(v, s.plot.top - H), s.plot.bottom + H);
  const n = Math.max(2, Math.ceil((s.sx(b) - s.sx(a)) / pxStep));
  let d = "";
  let top: string[] = [];
  let bot: string[] = [];
  const flush = () => {
    if (top.length > 1) d += `M${top.join("L")}L${bot.reverse().join("L")}Z`;
    top = [];
    bot = [];
  };
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const y1 = F(x), y2 = G(x);
    if (!Number.isFinite(y1) || !Number.isFinite(y2)) {
      flush();
      continue;
    }
    const X = s.sx(x).toFixed(2);
    top.push(`${X} ${cl(s.sy(y1)).toFixed(2)}`);
    bot.push(`${X} ${cl(s.sy(y2)).toFixed(2)}`);
  }
  flush();
  return <path d={d} className={toneOf(tone).fill} opacity={opacity} clipPath={`url(#${s.clipId})`} pointerEvents="none" />;
}
