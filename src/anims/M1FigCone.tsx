/**
 * 중1 뿔과 구 — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다). 원뿔 하나를 받은 길이의 비 그대로 그린다(단위 cm).
 *   { r, l }            = 세운 원뿔. 밑면의 반지름과 **모선**에 길이를 적는다(높이는 문제에 없으니 그리지 않는다).
 *   { r, h, scoop: true } = 거꾸로 세운 콘 위에 반지름이 같은 반구. 콘의 밑면의 반지름과 높이에 길이를 적는다.
 * 살짝 내려다본 평행 투영: 밑면은 가로 r, 세로 r × sin(각)인 타원, 옆선은 꼭짓점에서 타원에 그은 접선.
 * 쓰는 문제: m1-pyramid-cone-sphere-measure cone-surface-96 · ice-cream.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Label, Line, mix, r2, type Pt } from "@/anims/kit";
import { DEG } from "@/anims/kit/solid";

const W = 360;
const H = 226;

export const meta: AnimMeta = {
  title: "길이가 표시된 원뿔",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [W, H],
};

interface Params {
  /** 밑면의 반지름 */
  r?: number;
  /** 모선의 길이(세운 원뿔) */
  l?: number;
  /** 높이(콘) */
  h?: number;
  /** 콘 위에 반구를 올린다 */
  scoop?: boolean;
}

const GIVEN = C.geometry;
const PITCH = 20 * DEG;
const pos = (v: unknown, or: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : or);

export default function M1FigCone({ params }: AnimProps<Params>) {
  const scoop = params?.scoop === true;
  const r = pos(params?.r, 3);
  const l = Math.max(pos(params?.l, 5), r * 1.05);
  const h = scoop ? pos(params?.h, 4) : Math.sqrt(l * l - r * r);
  const tall = h * Math.cos(PITCH); // 화면에서의 높이(길이 1 = 1)
  const flat = r * Math.sin(PITCH); // 밑면 타원의 세로 반지름
  const s = Math.min((H - 28) / (tall + (scoop ? r : flat)), 230 / (2 * r));
  const [a, b, t] = [r * s, flat * s, tall * s];
  const up = scoop ? 1 : -1; // 꼭짓점이 놓이는 쪽(화면 아래 +)
  const O: Pt = [W / 2, scoop ? 14 + a : 14 + t];
  const V: Pt = [O[0], O[1] + up * t];
  // 꼭짓점에서 밑면 타원에 그은 접선이 닿는 점
  const tx = a * Math.sqrt(1 - (b / t) ** 2);
  const ty = O[1] + (up * b * b) / t;
  const left: Pt = [O[0] - tx, ty];
  const right: Pt = [O[0] + tx, ty];
  const arc = (from: Pt, to: Pt, sweep: 0 | 1, large: 0 | 1 = 0) => `A${r2(a)} ${r2(b)} 0 ${large} ${sweep} ${r2(to[0])} ${r2(to[1])}`;
  const M = (p: Pt) => `${r2(p[0])} ${r2(p[1])}`;
  const west: Pt = [O[0] - a, O[1]];
  const east: Pt = [O[0] + a, O[1]];

  if (scoop) {
    return (
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d={`M${M(left)}L${M(V)}L${M(right)}`} style={{ fill: mix(C.surface, C.gold, 0.32), stroke: C.ink, strokeWidth: 2.5 }} />
        <path d={`M${M(west)}A${r2(a)} ${r2(a)} 0 0 1 ${M(east)}${arc(east, west, 1)}Z`} style={{ fill: mix(C.surface, C.function, 0.16), stroke: C.ink, strokeWidth: 2.5 }} />
        <path d={`M${M(west)}${arc(west, east, 1)}`} fill="none" strokeDasharray="5 5" style={{ stroke: C.inkSoft, strokeWidth: 1.8 }} />
        <Line from={O} to={east} color={GIVEN} width={3.4} />
        <Dot at={O} r={4} ring={false} />
        <Label x={O[0] + a / 2} y={O[1] - 15}>{`${r} cm`}</Label>
        <Dim from={[O[0] - a, V[1]]} to={[O[0] - a, O[1]]} offset={-22} label={`${h} cm`} color={GIVEN} width={2.2} />
      </g>
    );
  }
  const m: Pt = [(V[0] + right[0]) / 2, (V[1] + right[1]) / 2];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${M(V)}L${M(left)}${arc(left, right, 0, 1)}Z`} style={{ fill: mix(C.surface, C.geometry, 0.2), stroke: C.ink, strokeWidth: 2.5 }} />
      <path d={`M${M(left)}${arc(left, right, 1)}`} fill="none" strokeDasharray="5 5" style={{ stroke: C.inkSoft, strokeWidth: 1.8 }} />
      <Line from={V} to={right} color={GIVEN} width={3.6} />
      <Line from={O} to={west} color={GIVEN} width={3.4} />
      <Dot at={O} r={4} ring={false} />
      <Label x={m[0] + 14} y={m[1] - 6} anchor="start">{`${l} cm`}</Label>
      <Label x={O[0] - a * 0.42} y={O[1] + 14}>{`${r} cm`}</Label>
    </g>
  );
}
