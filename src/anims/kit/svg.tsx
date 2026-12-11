/**
 * 장면에 쓰는 SVG 부품. 전부 상태 없는 순수 컴포넌트라 서버 렌더·정지 그림에서도 같은 모습이다.
 * 좌표는 장면 좌표(viewBox, y는 아래로). 색은 팔레트(C)만, 글자는 논리 18 이상.
 */
import type { ReactNode } from "react";
import { C, type Color } from "./palette";
import { r2, pts, type Pt } from "./geom";
import { AXIS, layoutTex, type TexItem } from "./tex";

/** 글자 최소 크기(논리 단위). 휴대폰(가로 326px)에서 12px 안팎 */
export const MIN_TEXT = 18;

const STRICT = process.env.NODE_ENV !== "production";

function checkSize(size: number, who: string) {
  if (STRICT && !(size >= MIN_TEXT)) throw new Error(`${who}: 글자 크기 ${size}는 너무 작아요(논리 ${MIN_TEXT} 이상)`);
}

const haloWidth = (size: number) => r2(Math.min(6, Math.max(3, size * 0.2)));
const haloOf = (halo: boolean | Color | undefined) => (halo === false ? null : typeof halo === "string" ? halo : C.paper);

/* ───────── 글자 ───────── */

export type Anchor = "start" | "middle" | "end";

export interface LabelProps {
  x: number;
  y: number;
  /** 보통 글(한글·숫자). 수식은 MathLabel로 — 여기에 $…$나 \명령을 쓰면 오류 */
  children: string | number | (string | number)[];
  /** 논리 크기(기본 20, 최소 18) */
  size?: number;
  color?: Color;
  /** 가로 기준: x가 글의 처음·가운데(기본)·끝 */
  anchor?: Anchor;
  /** 세로 기준: y가 글의 가운데(기본)·위·아래·기준선 */
  valign?: "middle" | "top" | "bottom" | "baseline";
  /** 굵기(기본 medium) */
  weight?: "normal" | "medium" | "bold";
  /** 글자 둘레 테두리 — 기본 바탕색(paper). 색을 주면 그 색, false면 없음 */
  halo?: boolean | Color;
  opacity?: number;
}

const VALIGN = { middle: 0.35, top: 0.8, bottom: -0.22, baseline: 0 } as const;
const WEIGHT = { normal: 400, medium: 500, bold: 600 } as const;

/** 읽기 쉬운 글자(바탕색 테두리를 둘러 선·칠 위에서도 읽힌다) */
export function Label({ x, y, children, size = 20, color = C.ink, anchor = "middle", valign = "middle", weight = "medium", halo, opacity }: LabelProps) {
  checkSize(size, "Label");
  const text = Array.isArray(children) ? children.join("") : String(children);
  if (STRICT && /\$|\\[a-zA-Z]/.test(text)) throw new Error(`Label "${text}": 수식은 MathLabel로 써요($·\\명령 금지)`);
  const h = haloOf(halo);
  return (
    <text
      x={r2(x)}
      y={r2(y + VALIGN[valign] * size)}
      fontSize={size}
      fontWeight={WEIGHT[weight]}
      textAnchor={anchor}
      opacity={opacity}
      style={{
        fill: color,
        ...(h ? { stroke: h, strokeWidth: haloWidth(size), strokeLinejoin: "round" as const, paintOrder: "stroke" as const } : null),
      }}
    >
      {text}
    </text>
  );
}

export interface MathLabelProps {
  /** TeX 수식($ 없이). 예: "3^2 + 4^2 = 5^2", "\\frac{2}{3}", "\\text{주기 }2\\pi" */
  tex: string;
  x: number;
  y: number;
  /** 논리 크기(기본 24, 최소 18 — 첨자는 0.75배) */
  size?: number;
  color?: Color;
  anchor?: Anchor;
  /** 세로 기준: axis(기본 — 수식 축, = 와 분수 막대의 높이) · middle(상자 가운데) · top · bottom · baseline */
  valign?: "axis" | "middle" | "top" | "bottom" | "baseline";
  halo?: boolean | Color;
  opacity?: number;
}

const FONT = {
  main: { fontFamily: "KaTeX_Main, 'Times New Roman', serif" },
  math: { fontFamily: "KaTeX_Math, 'Times New Roman', serif", fontStyle: "italic" as const },
  sans: {},
};

type Run = { font: "main" | "math" | "sans"; size: number; color?: string; y: number; xs: number[]; chars: string; sy?: number; cy?: number };

function runsOf(items: TexItem[]): Run[] {
  const runs: Run[] = [];
  for (const it of items) {
    if (it.k !== "g") continue;
    const last = runs[runs.length - 1];
    if (last && !it.sy && !last.sy && last.font === it.font && last.size === it.size && last.color === it.color && last.y === it.y) {
      last.xs.push(it.x);
      last.chars += it.ch;
    } else runs.push({ font: it.font, size: it.size, color: it.color, y: it.y, xs: [it.x], chars: it.ch, sy: it.sy, cy: it.cy });
  }
  return runs;
}

function texLayer(items: TexItem[], runs: Run[], paint: (c: string | undefined) => string, extra: number, glyphStroke: boolean) {
  const out: ReactNode[] = [];
  runs.forEach((r, i) => {
    const c = paint(r.color);
    out.push(
      <text
        key={`g${i}`}
        x={r.xs.map(r2).join(" ")}
        y={r2(r.y)}
        fontSize={r2(r.size)}
        transform={r.sy ? `translate(0 ${r2(r.cy!)}) scale(1 ${r2(r.sy)}) translate(0 ${r2(-r.cy!)})` : undefined}
        style={{
          ...FONT[r.font],
          fill: c,
          ...(glyphStroke ? { stroke: c, strokeWidth: extra, strokeLinejoin: "round" as const } : null),
        }}
      >
        {r.chars}
      </text>,
    );
  });
  items.forEach((it, i) => {
    if (it.k === "rule")
      out.push(<line key={`r${i}`} x1={r2(it.x1)} x2={r2(it.x2)} y1={r2(it.y)} y2={r2(it.y)} strokeLinecap={extra ? "round" : "butt"} style={{ stroke: paint(it.color), strokeWidth: r2(it.w + extra) }} />);
    else if (it.k === "poly")
      out.push(
        <polyline key={`p${i}`} points={pts(it.points)} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: paint(it.color), strokeWidth: r2(it.w + extra) }} />,
      );
  });
  return out;
}

/** 수식 글자(KaTeX 글꼴로 SVG 안에서 바로 짠다). 기본은 (x, y)가 수식의 가운데·수식 축 */
export function MathLabel({ tex, x, y, size = 24, color = C.ink, anchor = "middle", valign = "axis", halo, opacity }: MathLabelProps) {
  checkSize(size, "MathLabel");
  const box = layoutTex(tex, size);
  const ox = x - (anchor === "middle" ? box.w / 2 : anchor === "end" ? box.w : 0);
  const oy =
    y +
    (valign === "axis" ? AXIS * size : valign === "middle" ? (box.h - box.d) / 2 : valign === "top" ? box.h : valign === "bottom" ? -box.d : 0);
  const runs = runsOf(box.items);
  const h = haloOf(halo);
  const hw = haloWidth(size);
  return (
    <g transform={`translate(${r2(ox)} ${r2(oy)})`} opacity={opacity}>
      {h && <g>{texLayer(box.items, runs, () => h, hw, true)}</g>}
      <g>{texLayer(box.items, runs, (c) => c ?? color, 0, false)}</g>
    </g>
  );
}

/* ───────── 선·화살표 ───────── */

const unit = (dx: number, dy: number): [number, number] => {
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};

/** 화살촉(끝 tip, 방향 u) */
function head(tip: Pt, u: Pt, len: number) {
  const w = len * 0.55;
  const bx = tip[0] - u[0] * len;
  const by = tip[1] - u[1] * len;
  return `M${r2(tip[0])} ${r2(tip[1])}L${r2(bx - u[1] * w)} ${r2(by + u[0] * w)}L${r2(bx + u[1] * w)} ${r2(by - u[0] * w)}Z`;
}

export interface ArrowProps {
  from: Pt;
  to: Pt;
  color?: Color;
  /** 선 굵기(기본 3) */
  width?: number;
  /** 화살촉 자리(기본 end) */
  head?: "end" | "start" | "both" | "none";
  /** 화살촉 길이(기본 굵기의 3.4배 + 2) */
  headSize?: number;
  /** 휘기: 0이면 곧은 선. +는 from→to 방향의 오른쪽으로 볼록(길이에 대한 비율, 0.2 안팎) */
  bend?: number;
  dashed?: boolean;
  /** 그려진 정도 0~1 — 선이 from에서 자라 나간다 */
  progress?: number;
  /** 바탕색 테두리(선이 겹칠 때) */
  halo?: boolean;
  opacity?: number;
}

/** 화살표 — 곧거나 휜, 그려지며 자라는 */
export function Arrow({ from, to, color = C.ink, width = 3, head: where = "end", headSize, bend = 0, dashed, progress = 1, halo, opacity }: ArrowProps) {
  const p = Math.min(1, Math.max(0, progress));
  if (p <= 0.001) return null;
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (L < 0.01) return null;
  const n: Pt = [-(to[1] - from[1]) / L, (to[0] - from[0]) / L];
  const q: Pt = [(from[0] + to[0]) / 2 + n[0] * bend * L, (from[1] + to[1]) / 2 + n[1] * bend * L];
  // 0~p 구간의 2차 베지어(드 카스텔조)
  const q1: Pt = [from[0] + (q[0] - from[0]) * p, from[1] + (q[1] - from[1]) * p];
  const mq: Pt = [q[0] + (to[0] - q[0]) * p, q[1] + (to[1] - q[1]) * p];
  const end: Pt = [q1[0] + (mq[0] - q1[0]) * p, q1[1] + (mq[1] - q1[1]) * p];
  const uEnd = bend ? unit(end[0] - q1[0], end[1] - q1[1]) : unit(to[0] - from[0], to[1] - from[1]);
  const uStart = bend ? unit(from[0] - q[0], from[1] - q[1]) : unit(from[0] - to[0], from[1] - to[1]);
  const hl0 = headSize ?? width * 3.4 + 2;
  const drawn = L * p;
  const hl = Math.min(hl0, drawn * 0.6);
  const endHead = where === "end" || where === "both";
  const startHead = where === "start" || where === "both";
  const e: Pt = endHead ? [end[0] - uEnd[0] * hl * 0.7, end[1] - uEnd[1] * hl * 0.7] : end;
  const s: Pt = startHead ? [from[0] - uStart[0] * hl * 0.7, from[1] - uStart[1] * hl * 0.7] : from;
  const d = bend ? `M${r2(s[0])} ${r2(s[1])}Q${r2(q1[0])} ${r2(q1[1])} ${r2(e[0])} ${r2(e[1])}` : `M${r2(s[0])} ${r2(s[1])}L${r2(e[0])} ${r2(e[1])}`;
  const heads = `${endHead ? head(end, uEnd, hl) : ""}${startHead ? head(from, uStart, hl) : ""}`;
  const dash = dashed ? `${r2(width * 2.4)} ${r2(width * 2)}` : undefined;
  return (
    <g opacity={opacity}>
      {halo && (
        <>
          <path d={d} fill="none" strokeLinecap="round" style={{ stroke: C.paper, strokeWidth: width + 4 }} />
          {heads && <path d={heads} strokeLinejoin="round" style={{ fill: C.paper, stroke: C.paper, strokeWidth: 4 }} />}
        </>
      )}
      <path d={d} fill="none" strokeLinecap={dashed ? "butt" : "round"} strokeDasharray={dash} style={{ stroke: color, strokeWidth: width }} />
      {heads && <path d={heads} strokeLinejoin="round" style={{ fill: color, stroke: color, strokeWidth: 1 }} />}
    </g>
  );
}

export interface LineProps {
  from: Pt;
  to: Pt;
  color?: Color;
  width?: number;
  dashed?: boolean;
  /** 그려진 정도 0~1 */
  progress?: number;
  opacity?: number;
}

/** 곧은 선(그려지며 자라는) */
export function Line({ from, to, color = C.ink, width = 2.5, dashed, progress = 1, opacity }: LineProps) {
  const p = Math.min(1, Math.max(0, progress));
  if (p <= 0.001) return null;
  const e: Pt = [from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p];
  return (
    <line
      x1={r2(from[0])}
      y1={r2(from[1])}
      x2={r2(e[0])}
      y2={r2(e[1])}
      strokeLinecap={dashed ? "butt" : "round"}
      strokeDasharray={dashed ? `${r2(width * 2.4)} ${r2(width * 2)}` : undefined}
      opacity={opacity}
      style={{ stroke: color, strokeWidth: width }}
    />
  );
}

/* ───────── 묶음 표시 ───────── */

/** 수식을 가운데 맞춰 놓을 때의 절반 높이(MathLabel valign="middle" 기준) */
function texHalfHeight(tex: string, size: number) {
  const b = layoutTex(tex, Math.max(size, MIN_TEXT));
  return (b.h + b.d) / 2;
}

/** 보통 글(Label)의 너비 어림 — 한글 0.95, 라틴 글자·숫자 0.58, 빈칸 0.28(글자 크기 배). 두 글을 이어 놓을 자리를 셀 때 */
export function labelWidth(text: string, size: number) {
  let w = 0;
  for (const ch of text) w += /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(ch) ? 0.95 : ch === " " ? 0.28 : /[A-Za-z0-9]/.test(ch) ? 0.58 : 0.6;
  return w * size;
}

/** 선분 from→to에 붙는 글자 자리: 오른쪽 법선 방향으로 gap만큼(세로 선이면 옆으로 붙여 쓴다) */
function sideLabel(at: Pt, n: Pt, gap: number, size: number, label?: string, tex?: string, color?: Color) {
  if (label == null && tex == null) return null;
  const sideways = Math.abs(n[0]) > 0.7;
  const anchor: Anchor = sideways ? (n[0] > 0 ? "start" : "end") : "middle";
  // 분수처럼 키 큰 수식은 그 절반 높이만큼 더 띄운다(한 줄 글자 기준이면 끝에 겹친다)
  const tall = tex != null && !sideways ? texHalfHeight(tex, size) : 0;
  const k = sideways ? gap : gap + (tall > size * 0.75 ? tall : size * 0.6);
  const x = at[0] + n[0] * k;
  const y = at[1] + n[1] * k;
  return tex != null ? (
    <MathLabel tex={tex} x={x} y={y} size={Math.max(size, MIN_TEXT)} anchor={anchor} valign="middle" color={color} />
  ) : (
    <Label x={x} y={y} size={size} anchor={anchor} color={color}>
      {label!}
    </Label>
  );
}

export interface BraceProps {
  from: Pt;
  to: Pt;
  /** 볼록한 깊이(기본 12) */
  depth?: number;
  color?: Color;
  width?: number;
  /** 뾰족한 끝 너머에 쓸 글(보통 글) 또는 수식 */
  label?: string;
  tex?: string;
  labelSize?: number;
  labelColor?: Color;
  /** 끝과 글 사이(기본 6) */
  gap?: number;
  opacity?: number;
}

/**
 * 중괄호 { — from에서 to까지. 뾰족한 끝은 from→to 방향의 **오른쪽**을 가리킨다
 * (왼쪽→오른쪽으로 그으면 아래, 오른쪽→왼쪽이면 위, 위→아래면 왼쪽).
 */
export function Brace({ from, to, depth = 12, color = C.inkSoft, width = 2.5, label, tex, labelSize = 20, labelColor, gap = 6, opacity }: BraceProps) {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (L < 1) return null;
  const u: Pt = [(to[0] - from[0]) / L, (to[1] - from[1]) / L];
  const n: Pt = [-u[1], u[0]];
  const P = (s: number, h: number) => `${r2(from[0] + u[0] * s + n[0] * h)} ${r2(from[1] + u[1] * s + n[1] * h)}`;
  const d2 = depth / 2;
  const r = Math.min(d2, L / 4);
  const d =
    `M${P(0, 0)}Q${P(0, d2)} ${P(r, d2)}L${P(L / 2 - r, d2)}Q${P(L / 2, d2)} ${P(L / 2, depth)}` +
    `Q${P(L / 2, d2)} ${P(L / 2 + r, d2)}L${P(L - r, d2)}Q${P(L, d2)} ${P(L, 0)}`;
  const tip: Pt = [from[0] + u[0] * (L / 2) + n[0] * depth, from[1] + u[1] * (L / 2) + n[1] * depth];
  return (
    <g opacity={opacity}>
      <path d={d} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: color, strokeWidth: width }} />
      {sideLabel(tip, n, gap, labelSize, label, tex, labelColor ?? color)}
    </g>
  );
}

export interface DimProps {
  from: Pt;
  to: Pt;
  /** 재는 물건에서 떨어진 거리(+는 from→to 방향의 오른쪽). 0이 아니면 보조선을 긋는다 */
  offset?: number;
  label?: string;
  tex?: string;
  size?: number;
  color?: Color;
  width?: number;
  /** 끝 모양: 화살촉(기본) 또는 짧은 가로막대 */
  ends?: "arrow" | "tick";
  opacity?: number;
}

/** 길이 표시(치수선) — 글은 선 가운데, 글 자리만큼 선을 비운다(짧으면 바탕색 테두리로 얹는다) */
export function Dim({ from, to, offset = 0, label, tex, size = 20, color = C.inkSoft, width = 1.8, ends = "arrow", opacity }: DimProps) {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (L < 1) return null;
  const u: Pt = [(to[0] - from[0]) / L, (to[1] - from[1]) / L];
  const n: Pt = [-u[1], u[0]];
  const A: Pt = [from[0] + n[0] * offset, from[1] + n[1] * offset];
  const B: Pt = [to[0] + n[0] * offset, to[1] + n[1] * offset];
  const sg = Math.sign(offset);
  const ext = (p: Pt, q: Pt) => (
    <line x1={r2(p[0] + n[0] * sg * 3)} y1={r2(p[1] + n[1] * sg * 3)} x2={r2(q[0] + n[0] * sg * 5)} y2={r2(q[1] + n[1] * sg * 5)} style={{ stroke: color, strokeWidth: 1.2 }} />
  );
  const tick = (p: Pt) => (
    <line x1={r2(p[0] - n[0] * 6)} y1={r2(p[1] - n[1] * 6)} x2={r2(p[0] + n[0] * 6)} y2={r2(p[1] + n[1] * 6)} strokeLinecap="round" style={{ stroke: color, strokeWidth: width }} />
  );
  const midPt: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // 글 자리만큼 선을 비운다 — 글자 테두리만으로는 낱말 사이 빈칸으로 선이 비친다("회전판-한-바퀴").
  // 선이 짧아 비우면 남는 게 없을 때는 예전처럼 글을 선 위에 얹는다
  const textW = tex != null ? layoutTex(tex, Math.max(size, MIN_TEXT)).w : label != null ? labelWidth(label, size) : 0;
  const textH = tex != null ? texHalfHeight(tex, size) : size * 0.6;
  const half = textW > 0 ? Math.abs(u[0]) * (textW / 2) + Math.abs(u[1]) * textH + 4 : 0;
  const gap = half > 0 && L / 2 - half >= 14 ? half : 0;
  const at = (s: number): Pt => [midPt[0] + u[0] * s, midPt[1] + u[1] * s];
  const seg = (p: Pt, q: Pt) => <line x1={r2(p[0])} y1={r2(p[1])} x2={r2(q[0])} y2={r2(q[1])} style={{ stroke: color, strokeWidth: width }} />;
  return (
    <g opacity={opacity}>
      {offset !== 0 && (
        <>
          {ext(from, A)}
          {ext(to, B)}
        </>
      )}
      {ends === "arrow" ? (
        <Arrow from={at(gap)} to={B} head="end" color={color} width={width} headSize={9} />
      ) : gap > 0 ? (
        <>
          {seg(A, at(-gap))}
          {seg(at(gap), B)}
        </>
      ) : (
        seg(A, B)
      )}
      {ends === "arrow" ? <Arrow from={at(-gap)} to={A} head="end" color={color} width={width} headSize={9} /> : null}
      {ends === "tick" && (
        <>
          {tick(A)}
          {tick(B)}
        </>
      )}
      {tex != null ? (
        <MathLabel tex={tex} x={midPt[0]} y={midPt[1]} size={Math.max(size, MIN_TEXT)} valign="middle" color={color} />
      ) : label != null ? (
        <Label x={midPt[0]} y={midPt[1]} size={size} color={color}>
          {label}
        </Label>
      ) : null}
    </g>
  );
}

/* ───────── 점·각 표시·판 ───────── */

/** 점(테두리 있는 원) */
export function Dot({ at, r = 5, color = C.ink, ring = true, opacity }: { at: Pt; r?: number; color?: Color; ring?: boolean; opacity?: number }) {
  return <circle cx={r2(at[0])} cy={r2(at[1])} r={r} opacity={opacity} style={{ fill: color, ...(ring ? { stroke: C.paper, strokeWidth: 2 } : null) }} />;
}

/** 직각 표시 — 꼭짓점 at에서 점 u 쪽, 점 v 쪽으로 size 크기의 작은 네모 */
export function RightAngle({ at, u, v, size = 12, color = C.ink, width = 1.8 }: { at: Pt; u: Pt; v: Pt; size?: number; color?: Color; width?: number }) {
  const a = unit(u[0] - at[0], u[1] - at[1]);
  const b = unit(v[0] - at[0], v[1] - at[1]);
  const p1: Pt = [at[0] + a[0] * size, at[1] + a[1] * size];
  const p2: Pt = [p1[0] + b[0] * size, p1[1] + b[1] * size];
  const p3: Pt = [at[0] + b[0] * size, at[1] + b[1] * size];
  return <polyline points={pts([p1, p2, p3])} fill="none" strokeLinejoin="round" style={{ stroke: color, strokeWidth: width }} />;
}

/** 글·수식을 올려 두는 판(둥근 네모). 장면 전체 바탕으로 쓰지 않는다 */
export function Panel({
  x,
  y,
  w,
  h,
  r = 12,
  fill = C.surface,
  stroke = C.line,
  opacity,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  fill?: Color;
  stroke?: Color;
  opacity?: number;
}) {
  return <rect x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={r} opacity={opacity} style={{ fill, stroke, strokeWidth: 1.5 }} />;
}

/* ───────── 나타나기 ───────── */

/** 투명도로 나타났다 사라지기. show=0이면 아예 그리지 않는다 */
export function Fade({ show, children }: { show: number; children: ReactNode }) {
  if (!(show > 0.001)) return null;
  return show >= 0.999 ? <g>{children}</g> : <g opacity={r2(show)}>{children}</g>;
}

/**
 * 미끄러지며(·커지며) 나타나기. p=0이면 안 보임, 1이면 제자리.
 * dx·dy: 출발 위치의 어긋남(기본 아래 10), scale: 출발 크기(기본 1 — 그대로), origin: 커지는 중심
 */
export function Appear({ p, dx = 0, dy = 10, scale = 1, origin, children }: { p: number; dx?: number; dy?: number; scale?: number; origin?: Pt; children: ReactNode }) {
  if (!(p > 0.001)) return null;
  // p는 1을 조금 넘을 수 있다(ease.back) — 투명도만 1에서 멈추고 위치·크기는 살짝 지나쳤다 돌아온다
  const k = 1 - p;
  const parts: string[] = [];
  if (Math.abs(k) > 0.0005) {
    if (dx || dy) parts.push(`translate(${r2(dx * k)} ${r2(dy * k)})`);
    if (scale !== 1 && origin) {
      const s = Math.round((scale + (1 - scale) * p) * 1000) / 1000;
      parts.push(`translate(${r2(origin[0])} ${r2(origin[1])}) scale(${s}) translate(${r2(-origin[0])} ${r2(-origin[1])})`);
    }
  }
  return (
    <g opacity={p >= 0.999 ? undefined : r2(p)} transform={parts.length ? parts.join(" ") : undefined}>
      {children}
    </g>
  );
}
