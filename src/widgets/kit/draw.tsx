"use client";
import type { CSSProperties, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Tex } from "@/components/common/Md";
import { useStage, type StageApi } from "./Stage";
import type { Vec2 } from "./math";
import { tone as toneOf, type Tone } from "./tones";

/** 선 모양 공통 */
export interface StrokeProps {
  tone?: Tone;
  /** 선 굵기 px. 기본 2 */
  weight?: number;
  dashed?: boolean;
  opacity?: number;
}

const strokeAttrs = ({ tone = "ink", weight = 2, dashed, opacity }: StrokeProps) => ({
  className: toneOf(tone).stroke,
  strokeWidth: weight,
  strokeDasharray: dashed ? `${weight * 3} ${weight * 2.5}` : undefined,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
  opacity,
});

/* ───────── 점 ───────── */

export function Point({
  x,
  y,
  tone = "ink",
  radius = 5,
  hollow = false,
  opacity,
}: {
  x: number;
  y: number;
  tone?: Tone;
  radius?: number;
  /** 속이 빈 점(구간의 열린 끝, 불연속점) */
  hollow?: boolean;
  opacity?: number;
}) {
  const s = useStage();
  const t = toneOf(tone);
  return (
    <circle
      cx={s.sx(x)}
      cy={s.sy(y)}
      r={radius}
      className={hollow ? `fill-surface ${t.stroke}` : `${t.fill} stroke-surface`}
      strokeWidth={hollow ? 2 : 1.5}
      opacity={opacity}
      pointerEvents="none"
    />
  );
}

/* ───────── 선 ───────── */

export function Segment({ from, to, ...st }: { from: Vec2; to: Vec2 } & StrokeProps) {
  const s = useStage();
  const [x1, y1] = s.toSvg(from);
  const [x2, y2] = s.toSvg(to);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} {...strokeAttrs(st)} pointerEvents="none" />;
}

/** from과 to를 지나는 직선(무대 끝까지). */
export function Line({ from, to, ...st }: { from: Vec2; to: Vec2 } & StrokeProps) {
  const s = useStage();
  const [a, b] = extend(s, from, to, true);
  return (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...strokeAttrs(st)} clipPath={`url(#${s.clipId})`} pointerEvents="none" />
  );
}

/** from에서 시작해 to 쪽으로 무한히 가는 반직선. */
export function Ray({ from, to, ...st }: { from: Vec2; to: Vec2 } & StrokeProps) {
  const s = useStage();
  const [a, b] = extend(s, from, to, false);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...strokeAttrs(st)} clipPath={`url(#${s.clipId})`} pointerEvents="none" />;
}

/**
 * a→b 방향 직선(both) 또는 반직선을 그림 영역 사각형으로 잘라 SVG 끝점 두 개를 돌려준다(Liang–Barsky).
 * 아주 긴 선을 그려 clipPath에 맡기면 overflow:visible인 SVG가 페이지 가로 스크롤을 만들기 때문에 직접 자른다.
 */
function extend(s: StageApi, from: Vec2, to: Vec2, both: boolean): [Vec2, Vec2] {
  const a = s.toSvg(from);
  const b = s.toSvg(to);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let t0 = both ? -Infinity : 0, t1 = Infinity;
  const { left, right, top, bottom } = s.plot;
  const edges: [number, number][] = [
    [-dx, a[0] - left],
    [dx, right - a[0]],
    [-dy, a[1] - top],
    [dy, bottom - a[1]],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return [a, a];
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
  }
  if (!(t1 >= t0) || !Number.isFinite(t0) || !Number.isFinite(t1)) return [a, a];
  return [
    [a[0] + dx * t0, a[1] + dy * t0],
    [a[0] + dx * t1, a[1] + dy * t1],
  ];
}

/** 화살촉 경로(SVG 좌표, 끝점 tip, 방향 ux,uy) */
export function arrowHead(tip: Vec2, ux: number, uy: number, size = 10): string {
  const bx = tip[0] - ux * size, by = tip[1] - uy * size;
  const w = size * 0.5;
  return `M${tip[0]} ${tip[1]}L${bx - uy * w} ${by + ux * w}L${bx + uy * w} ${by - ux * w}Z`;
}

/** 벡터 화살표 from → to */
export function Vector({ from, to, headSize = 10, ...st }: { from: Vec2; to: Vec2; headSize?: number } & StrokeProps) {
  const s = useStage();
  const a = s.toSvg(from);
  const b = s.toSvg(to);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.5) return null;
  const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const hs = Math.min(headSize, L * 0.6);
  const t = toneOf(st.tone ?? "ink");
  return (
    <g pointerEvents="none" opacity={st.opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0] - ux * hs * 0.8} y2={b[1] - uy * hs * 0.8} {...strokeAttrs({ ...st, opacity: undefined })} />
      <path d={arrowHead(b, ux, uy, hs)} className={t.fill} />
    </g>
  );
}

/* ───────── 면 ───────── */

export interface FillProps {
  /** 채울 색. 기본: 선 색 */
  fillTone?: Tone;
  /** 채움 불투명도. 기본 0.18 */
  fillOpacity?: number;
}

/** 다각형(closed=false면 꺾은선) */
export function Polygon({
  points,
  closed = true,
  fill = true,
  fillTone,
  fillOpacity = 0.18,
  ...st
}: { points: Vec2[]; closed?: boolean; fill?: boolean } & StrokeProps & FillProps) {
  const s = useStage();
  const pts = points.map((p) => s.toSvg(p).join(",")).join(" ");
  const ft = toneOf(fillTone ?? st.tone ?? "ink");
  const Tag = closed ? "polygon" : "polyline";
  return (
    <g pointerEvents="none">
      {closed && fill && <polygon points={pts} className={ft.fill} opacity={fillOpacity} />}
      <Tag points={pts} {...strokeAttrs(st)} />
    </g>
  );
}

/** 직사각형: (x, y)가 왼쪽 아래 꼭짓점, 수학 단위 크기. 리만 합 막대 등. */
export function Rect({
  x,
  y,
  width,
  height,
  fillTone,
  fillOpacity = 0.25,
  ...st
}: { x: number; y: number; width: number; height: number } & StrokeProps & FillProps) {
  const s = useStage();
  const x1 = s.sx(Math.min(x, x + width));
  const x2 = s.sx(Math.max(x, x + width));
  const y1 = s.sy(Math.max(y, y + height));
  const y2 = s.sy(Math.min(y, y + height));
  const ft = toneOf(fillTone ?? st.tone ?? "ink");
  return (
    <g pointerEvents="none">
      <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} className={ft.fill} opacity={fillOpacity} />
      <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} {...strokeAttrs({ weight: 1.25, ...st })} />
    </g>
  );
}

/** 원(수학 반지름). x·y 눈금이 다르면 타원으로 그려진다. */
export function Circle({
  center,
  r,
  fill = false,
  fillTone,
  fillOpacity = 0.15,
  ...st
}: { center: Vec2; r: number; fill?: boolean } & StrokeProps & FillProps) {
  const s = useStage();
  const [cx, cy] = s.toSvg(center);
  const ft = toneOf(fillTone ?? st.tone ?? "ink");
  return (
    <g pointerEvents="none">
      {fill && <ellipse cx={cx} cy={cy} rx={r * s.unitX} ry={r * s.unitY} className={ft.fill} opacity={fillOpacity} />}
      <ellipse cx={cx} cy={cy} rx={r * s.unitX} ry={r * s.unitY} {...strokeAttrs(st)} />
    </g>
  );
}

/** 원호: 각(라디안)은 +x축에서 시계 반대 방향. from에서 to로(to < from이면 시계 방향). sector=true면 부채꼴. */
export function Arc({
  center,
  r,
  from,
  to,
  sector = false,
  fillTone,
  fillOpacity = 0.18,
  ...st
}: { center: Vec2; r: number; from: number; to: number; sector?: boolean } & StrokeProps & FillProps) {
  const s = useStage();
  const d = arcPath(s, center, r, from, to);
  const [cx, cy] = s.toSvg(center);
  const ft = toneOf(fillTone ?? st.tone ?? "ink");
  return (
    <g pointerEvents="none">
      {sector && <path d={`M${cx} ${cy}L${d.slice(1)}Z`} className={ft.fill} opacity={fillOpacity} />}
      <path d={d} {...strokeAttrs(st)} />
    </g>
  );
}

function arcPath(s: StageApi, c: Vec2, r: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (Math.abs(sweep) >= Math.PI * 2 - 1e-9) {
    const [cx, cy] = s.toSvg(c);
    const rx = r * s.unitX, ry = r * s.unitY;
    return `M${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}`;
  }
  const p0 = s.toSvg([c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0)]);
  const p1 = s.toSvg([c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)]);
  const large = Math.abs(sweep) > Math.PI ? 1 : 0;
  const sw = sweep > 0 ? 0 : 1; // 화면은 y가 아래로: 수학의 반시계 = SVG sweep 0
  return `M${p0[0]} ${p0[1]}A${r * s.unitX} ${r * s.unitY} 0 ${large} ${sw} ${p1[0]} ${p1[1]}`;
}

/**
 * 각 표시: 꼭짓점 vertex에서 a, b로 가는 두 반직선 사이(작은 쪽). 화면 px 반지름.
 * 90°면 자동으로 직각 표시(ㄱ자). label은 글자, tex는 KaTeX.
 */
export function AngleMark({
  vertex,
  a,
  b,
  radius = 22,
  tone = "geometry",
  label,
  tex,
  right = "auto",
}: {
  vertex: Vec2;
  a: Vec2;
  b: Vec2;
  radius?: number;
  tone?: Tone;
  label?: string;
  tex?: string;
  right?: "auto" | boolean;
}) {
  const s = useStage();
  const t = toneOf(tone);
  const v = s.toSvg(vertex);
  const pa = s.toSvg(a);
  const pb = s.toSvg(b);
  const t1 = Math.atan2(pa[1] - v[1], pa[0] - v[0]);
  let t2 = Math.atan2(pb[1] - v[1], pb[0] - v[0]);
  let d = t2 - t1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  // 평각(180°): ±π 어느 쪽인지가 부동소수 오차로 갈리므로, 수학 좌표의 반시계 방향(a → b)으로 정한다.
  // SVG는 y가 아래로 커서 수학의 반시계 = SVG의 음의 방향이다.
  const straight = Math.abs(Math.abs(d) - Math.PI) < 0.009;
  if (straight) d = -Math.PI;
  t2 = t1 + d;
  const isRight = !straight && (right === true || (right === "auto" && Math.abs(Math.abs(d) - Math.PI / 2) < 0.009));
  const P = (ang: number, r: number): Vec2 => [v[0] + r * Math.cos(ang), v[1] + r * Math.sin(ang)];
  const mid = t1 + d / 2;
  const lp = P(mid, radius + 14);
  let shape: ReactNode;
  if (isRight) {
    const r = radius * 0.6;
    const q1 = P(t1, r), q2 = P(t2, r);
    const corner: Vec2 = [q1[0] + q2[0] - v[0], q1[1] + q2[1] - v[1]];
    shape = <path d={`M${q1[0]} ${q1[1]}L${corner[0]} ${corner[1]}L${q2[0]} ${q2[1]}`} className={t.stroke} strokeWidth={1.75} fill="none" />;
  } else {
    const p1 = P(t1, radius), p2 = P(t2, radius);
    const sw = d > 0 ? 1 : 0;
    // 반원은 끝점이 정반대라 호의 방향이 모호하다: 가운데 점을 거쳐 사분원 두 개로 그린다
    const pm = P(t1 + d / 2, radius);
    const arc = straight
      ? `A${radius} ${radius} 0 0 ${sw} ${pm[0]} ${pm[1]}A${radius} ${radius} 0 0 ${sw} ${p2[0]} ${p2[1]}`
      : `A${radius} ${radius} 0 0 ${sw} ${p2[0]} ${p2[1]}`;
    shape = (
      <>
        <path d={`M${v[0]} ${v[1]}L${p1[0]} ${p1[1]}${arc}Z`} className={t.fill} opacity={0.15} />
        <path d={`M${p1[0]} ${p1[1]}${arc}`} className={t.stroke} strokeWidth={1.75} fill="none" />
      </>
    );
  }
  return (
    <g pointerEvents="none">
      {shape}
      {(label || tex) && <SvgLabelAt px={lp[0]} py={lp[1]} text={label} tex={tex} tone={tone} place="c" />}
    </g>
  );
}

/* ───────── 레이블 ───────── */

/** 레이블이 점의 어느 쪽에 놓일지(나침반 방향). c = 가운데 */
export type Place = "c" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const PLACE: Record<Place, { dx: number; dy: number; anchor: "start" | "middle" | "end"; tx: string; ty: string }> = {
  c: { dx: 0, dy: 0, anchor: "middle", tx: "-50%", ty: "-50%" },
  n: { dx: 0, dy: -1, anchor: "middle", tx: "-50%", ty: "-100%" },
  s: { dx: 0, dy: 1, anchor: "middle", tx: "-50%", ty: "0%" },
  e: { dx: 1, dy: 0, anchor: "start", tx: "0%", ty: "-50%" },
  w: { dx: -1, dy: 0, anchor: "end", tx: "-100%", ty: "-50%" },
  ne: { dx: 0.75, dy: -0.75, anchor: "start", tx: "0%", ty: "-100%" },
  nw: { dx: -0.75, dy: -0.75, anchor: "end", tx: "-100%", ty: "-100%" },
  se: { dx: 0.75, dy: 0.75, anchor: "start", tx: "0%", ty: "0%" },
  sw: { dx: -0.75, dy: 0.75, anchor: "end", tx: "-100%", ty: "0%" },
};

export interface LabelProps {
  x: number;
  y: number;
  /** 보통 글자(SVG text, 가장 가볍다) */
  children?: string;
  /** KaTeX 수식. HTML 겹침층에 그린다(사파리에서 foreignObject보다 안전). */
  tex?: string;
  /** 점에서 어느 쪽에. 기본 "ne" */
  place?: Place;
  /** 점에서 떨어진 거리 px. 기본 8 */
  gap?: number;
  tone?: Tone;
  /** 글자 크기 px. 기본 14 */
  size?: number;
  weight?: "normal" | "bold";
}

/** 수학 좌표 (x, y) 근처의 레이블. 글자 둘레에 흰 테두리(halo)를 둘러 격자 위에서도 읽힌다. */
export function Label({ x, y, children, tex, place = "ne", gap = 8, tone = "ink", size = 14, weight = "normal" }: LabelProps) {
  const s = useStage();
  return <SvgLabelAt px={s.sx(x)} py={s.sy(y)} text={children} tex={tex} place={place} gap={gap} tone={tone} size={size} weight={weight} />;
}

/** 무대 가장자리 밖으로 나갈 것 같으면 반대쪽으로 뒤집는다(폭은 어림). */
function flipPlace(place: Place, px: number, py: number, s: StageApi, approxW: number): Place {
  let p: string = place;
  if (p.includes("e") && px + approxW + 10 > s.width) p = p.replace("e", "w");
  else if (p.includes("w") && px - approxW - 10 < 0) p = p.replace("w", "e");
  if (p.startsWith("n") && py < 22) p = "s" + p.slice(1);
  else if (p.startsWith("s") && py > s.height - 22) p = "n" + p.slice(1);
  return p as Place;
}

/** SVG 좌표(px)에 레이블. Label·AngleMark·NumberLine이 쓴다. */
export function SvgLabelAt({
  px,
  py,
  text,
  tex,
  place = "ne",
  gap = 0,
  tone = "ink",
  size = 14,
  weight = "normal",
}: {
  px: number;
  py: number;
  text?: string;
  tex?: string;
  place?: Place;
  gap?: number;
  tone?: Tone;
  size?: number;
  weight?: "normal" | "bold";
}) {
  const s = useStage();
  const P = PLACE[flipPlace(place, px, py, s, (text ?? tex ?? "").length * size * 0.55)];
  const x = px + P.dx * gap;
  const y = py + P.dy * gap;
  if (tex != null) {
    if (!s.overlay) return null;
    const style: CSSProperties = {
      left: `${(x / s.width) * 100}%`,
      top: `${(y / s.height) * 100}%`,
      transform: `translate(${P.tx}, ${P.ty})`,
      fontSize: size,
      fontWeight: weight === "bold" ? 600 : undefined,
      textShadow: "0 0 3px var(--color-surface), 0 0 3px var(--color-surface), 0 0 2px var(--color-surface)",
      lineHeight: 1.1,
    };
    return createPortal(
      <div className={`absolute whitespace-nowrap ${toneOf(tone).text}`} style={style}>
        <Tex>{tex}</Tex>
      </div>,
      s.overlay,
    );
  }
  const ty = P.dy < 0 ? -size * 0.2 : P.dy > 0 ? size * 0.85 : size * 0.35;
  return (
    <text
      x={x}
      y={y + ty}
      textAnchor={P.anchor}
      fontSize={size}
      fontWeight={weight === "bold" ? 600 : undefined}
      className={`${toneOf(tone).fill} stroke-surface`}
      strokeWidth={3.5}
      strokeLinejoin="round"
      paintOrder="stroke"
      pointerEvents="none"
    >
      {text}
    </text>
  );
}
