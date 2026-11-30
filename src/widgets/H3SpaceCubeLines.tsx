"use client";
/**
 * 정육면체 속 두 직선: 정육면체 ABCD-EFGH의 모서리·대각선 가운데 두 개를 눌러 고르면
 * 두 직선의 위치 관계(만난다 / 평행하다 / 꼬인 위치)와 이루는 각을 보여 준다.
 * 꼬인 위치이면 둘째 직선을 첫째 직선의 끝점까지 평행이동한 복사본(분홍 점선)을 그려 각을 잰다.
 *
 * 이 파일은 고3 공간도형 위젯(H3Space*)이 함께 쓰는 '수학 좌표(z가 위) 3D 도구'도 내보낸다.
 *
 * params
 * - lines: 누를 수 있는 선 "edges"(모서리 12개, 기본) | "faces"(모서리 + 면의 대각선) | "all"(+ 공간 대각선) | 이름 배열(예: ["AB","CH"])
 * - fixed: 첫째 선을 고정(예: "AB"). 그러면 누르는 선은 늘 둘째 선이 된다
 * - a, b: 처음에 골라 둘 선(기본 없음)
 * - plane: 색칠해 보여 줄 평면의 꼭짓점들(예: ["A","C","G","E"])
 * - move: 꼬인 위치일 때 평행이동 복사본을 보여 줄지 처음값(기본 true), moveToggle(기본 true)
 * - pick: 선을 눌러 고를 수 있는지(기본 true). false면 선 고르기·위치 관계 표시를 숨기고 그림만 돌린다
 * - shadow: plane을 아랫면 위로 수직으로 비춘 그림자를 보여 주는 단추를 둔다(기본 false).
 *   켜면 plane의 각 꼭짓점에서 아랫면으로 주황 점선(빛)과 회색 그림자, 두 넓이와 그 비를 보여 준다
 *
 * onState: { a, b, relation: "same"|"meet"|"parallel"|"skew"|null, angle: 도(소수 첫째 자리) | null }
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Toggle, WidgetFrame, clamp, fmtNum, josa, useReportState, withDefaults } from "@/widgets/kit";
import { DEG, HaloText, RotateButtons, TAP_RING_CSS, project, useMeasuredWidth, useOrbit, viewDir, type View3 } from "@/widgets/PrismPyramidViewer";

export const meta: WidgetMeta = {
  title: "정육면체 속 두 직선",
  description: "정육면체의 모서리와 대각선을 두 개 골라 만나는지, 평행한지, 꼬인 위치인지 보고 이루는 각을 재요.",
  strand: "geometry",
  lab: true,
};

/* ═════════════════ 3D 공용 도구(수학 좌표: x 앞, y 오른쪽, z 위) ═════════════════ */

export type P3 = [number, number, number];
export const padd = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const psub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const pmul = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
export const pdot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const pcross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const plen = (a: P3) => Math.hypot(a[0], a[1], a[2]);
export const punit = (a: P3): P3 => {
  const l = plen(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** 두 방향이 이루는 예각(0~90°) */
export const acuteDeg = (u: P3, v: P3) => {
  const c = Math.abs(pdot(u, v)) / ((plen(u) || 1) * (plen(v) || 1));
  return Math.acos(clamp(c, 0, 1)) / DEG;
};
/** 두 방향 사이의 각(0~180°) */
export const angleDeg3 = (u: P3, v: P3) => {
  const c = pdot(u, v) / ((plen(u) || 1) * (plen(v) || 1));
  return Math.acos(clamp(c, -1, 1)) / DEG;
};
/** 소수 첫째 자리까지 반올림한 각 */
export const round1 = (x: number) => Math.round(x * 10) / 10;
/** "90°" 또는 "약 54.7°" */
export const fmtDeg = (x: number) => (Math.abs(x - Math.round(x)) < 0.05 ? `${Math.round(x)}°` : `약 ${fmtNum(x, { digits: 1 })}°`);

/** 수학 좌표 → PrismPyramidViewer의 세계 좌표(y가 위) */
const toWorld = (p: P3): [number, number, number] => [p[1], p[2], p[0]];

export interface Proj {
  /** 수학 좌표 → SVG px */
  pt: (p: P3) => [number, number];
  /** 클수록 보는 사람에게 가깝다 */
  depth: (p: P3) => number;
  scale: number;
  W: number;
  H: number;
  view: View3;
}
export function makeProj(view: View3, center: P3, scale: number, W: number, H: number): Proj {
  const q = (p: P3) => project(toWorld(psub(p, center)), view);
  return {
    pt: (p) => {
      const r = q(p);
      return [W / 2 + r[0] * scale, H / 2 + r[1] * scale];
    },
    depth: (p) => q(p)[2],
    scale,
    W,
    H,
    view,
  };
}
/** 바깥 법선 n인 면이 보는 사람 쪽을 향하는지 */
export const facing = (n: P3, view: View3) => {
  const w = toWorld(n);
  const d = viewDir(view);
  return w[0] * d[0] + w[1] * d[1] + w[2] * d[2] > 1e-9;
};

/** 기본 시점: x축이 왼쪽 아래로, y축이 오른쪽으로, z축이 위로 보이는 교과서 그림 */
export const TEXTBOOK_VIEW: View3 = { yaw: -38 * DEG, pitch: 22 * DEG };

/**
 * 끌어서 돌리는 3D 무대. children은 투영기 pr를 받아 그린다.
 * radius: 장면이 들어갈 반지름(수학 단위), center: 장면의 가운데.
 */
export function SpaceStage({
  orbit,
  radius,
  center,
  label,
  role = "img",
  aspect = 0.72,
  minH = 250,
  maxH = 400,
  narrowAspect,
  children,
}: {
  orbit: ReturnType<typeof useOrbit>;
  radius: number;
  center: P3;
  label: string;
  role?: "img" | "group";
  aspect?: number;
  minH?: number;
  maxH?: number;
  /** 폭이 440px보다 좁을 때 쓸 높이 비(aspect보다 클 때만) */
  narrowAspect?: number;
  children: (pr: Proj) => ReactNode;
}) {
  const [ref, W] = useMeasuredWidth<HTMLDivElement>();
  // 좁은 화면에서는 높이가 그림 크기를 정한다(가로가 남는다). narrowAspect를 주면 그때만 더 높게 잡아 그림을 크게 그린다.
  // 가로로 넓은 장면(바닥 판 등)은 좌우가 잘리므로 주지 않는다.
  const H = Math.round(clamp(W * (W < 440 && narrowAspect != null ? Math.max(aspect, narrowAspect) : aspect), minH, maxH));
  const scale = Math.min(W, H) / (2 * radius);
  const pr = makeProj(orbit.view, center, scale, W, H);
  return (
    <div ref={ref} className="w-full">
      <svg
        width="100%"
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role={role}
        aria-label={`${label} 화살표 키로 돌려 볼 수 있어요.`}
        tabIndex={0}
        className={`block select-none focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-brand ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ touchAction: "none" }}
        {...orbit.bind}
      >
        <style href="mw-tap-ring" precedence="default">
          {TAP_RING_CSS}
        </style>
        {children(pr)}
      </svg>
    </div>
  );
}

const DASH = "6 5";

export function Seg({ pr, a, b, cls = "stroke-ink", w = 2, dashed, op }: { pr: Proj; a: P3; b: P3; cls?: string; w?: number; dashed?: boolean; op?: number }) {
  const [x1, y1] = pr.pt(a);
  const [x2, y2] = pr.pt(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} className={cls} strokeWidth={w} strokeDasharray={dashed ? DASH : undefined} strokeLinecap="round" opacity={op} style={{ pointerEvents: "none" }} />;
}

export function Poly({ pr, pts, cls = "fill-brand-soft", op = 0.55, stroke, w = 1.5, dashed }: { pr: Proj; pts: P3[]; cls?: string; op?: number; stroke?: string; w?: number; dashed?: boolean }) {
  const d = pts.map((p) => pr.pt(p).map((v) => v.toFixed(1)).join(",")).join(" ");
  return (
    <polygon
      points={d}
      className={`${cls} ${stroke ?? ""}`}
      fillOpacity={op}
      strokeWidth={stroke ? w : 0}
      strokeDasharray={dashed ? DASH : undefined}
      strokeLinejoin="round"
      style={{ pointerEvents: "none" }}
    />
  );
}

/** 3D 점들을 이은 꺾은선(닫지 않음) */
export function Path3({ pr, pts, cls = "stroke-ink", w = 2, dashed, closed, op }: { pr: Proj; pts: P3[]; cls?: string; w?: number; dashed?: boolean; closed?: boolean; op?: number }) {
  const d = pts.map((p, i) => `${i ? "L" : "M"}${pr.pt(p).map((v) => v.toFixed(1)).join(" ")}`).join("") + (closed ? "Z" : "");
  return <path d={d} fill="none" className={cls} strokeWidth={w} strokeDasharray={dashed ? DASH : undefined} strokeLinejoin="round" strokeLinecap="round" opacity={op} style={{ pointerEvents: "none" }} />;
}

export function Dot({ pr, p, r = 4.5, cls = "fill-ink", hollow }: { pr: Proj; p: P3; r?: number; cls?: string; hollow?: boolean }) {
  const [x, y] = pr.pt(p);
  return hollow ? (
    <circle cx={x} cy={y} r={r} className={`fill-surface ${cls.replace("fill-", "stroke-")}`} strokeWidth={2} style={{ pointerEvents: "none" }} />
  ) : (
    <circle cx={x} cy={y} r={r} className={cls} style={{ pointerEvents: "none" }} />
  );
}

/** 점 p 옆에 글자. away가 있으면 그 점에서 멀어지는 쪽(화면 기준)으로 비켜 쓴다 */
export function Txt({ pr, p, children, cls = "fill-ink", size = 13, away, off = 14, dx = 0, dy = 0 }: { pr: Proj; p: P3; children: ReactNode; cls?: string; size?: number; away?: P3; off?: number; dx?: number; dy?: number }) {
  const [x, y] = pr.pt(p);
  let ox = dx,
    oy = dy;
  if (away) {
    const [cx, cy] = pr.pt(away);
    const l = Math.hypot(x - cx, y - cy) || 1;
    ox += ((x - cx) / l) * off;
    oy += ((y - cy) / l) * off;
  }
  return (
    <HaloText x={x + ox} y={y + oy} className={cls} size={size}>
      {children}
    </HaloText>
  );
}

/** 꼭짓점 at에서 두 방향 u, v 사이의 직각 표시 */
export function RightMark({ pr, at, u, v, s = 0.32, cls = "stroke-ink" }: { pr: Proj; at: P3; u: P3; v: P3; s?: number; cls?: string }) {
  const a = padd(at, pmul(punit(u), s));
  const b = padd(a, pmul(punit(v), s));
  const c = padd(at, pmul(punit(v), s));
  return <Path3 pr={pr} pts={[a, b, c]} cls={cls} w={1.6} />;
}

/** 꼭짓점 at에서 두 방향 u, v 사이의 호(3D에서 그린다) */
export function AngleArc({ pr, at, u, v, r = 0.6, cls = "stroke-ink", label, labelCls, fill }: { pr: Proj; at: P3; u: P3; v: P3; r?: number; cls?: string; label?: string; labelCls?: string; fill?: string }) {
  const e1 = punit(u);
  const vv = punit(v);
  const ang = Math.acos(clamp(pdot(e1, vv), -1, 1));
  let e2 = psub(vv, pmul(e1, pdot(e1, vv)));
  if (plen(e2) < 1e-9) e2 = punit(pcross(e1, Math.abs(e1[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  e2 = punit(e2);
  const n = 20;
  const pts: P3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (ang * i) / n;
    pts.push(padd(at, padd(pmul(e1, r * Math.cos(t)), pmul(e2, r * Math.sin(t)))));
  }
  const mid = padd(at, padd(pmul(e1, r * 1.75 * Math.cos(ang / 2)), pmul(e2, r * 1.75 * Math.sin(ang / 2))));
  return (
    <g style={{ pointerEvents: "none" }}>
      {fill && <Poly pr={pr} pts={[at, ...pts]} cls={fill} op={0.35} />}
      <Path3 pr={pr} pts={pts} cls={cls} w={1.8} />
      {label && (
        <Txt pr={pr} p={mid} cls={labelCls ?? "fill-ink"} size={12}>
          {label}
        </Txt>
      )}
    </g>
  );
}

/** 누를 수 있는 선(보이는 선 + 44px 가까운 투명 잡는 선 + 키보드 초점 고리) */
function TapLine({ pr, a, b, tapProps, children }: { pr: Proj; a: P3; b: P3; tapProps: Record<string, unknown>; children: ReactNode }) {
  const [x1, y1] = pr.pt(a);
  const [x2, y2] = pr.pt(b);
  return (
    <g {...tapProps} className={Object.keys(tapProps).length ? "cursor-pointer" : undefined}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="mw-tap-ring stroke-brand opacity-0" strokeWidth={9} strokeLinecap="round" strokeOpacity={0.45} />
      {children}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={22} strokeLinecap="round" />
    </g>
  );
}

/* ═════════════════ 정육면체 ABCD-EFGH ═════════════════ */

/** 한 모서리 2. 아랫면 ABCD(앞 왼쪽 A부터 시곗바늘 반대 방향), 윗면 EFGH(E는 A 위) */
export const CUBE: Record<string, P3> = {
  A: [2, 0, 0],
  B: [2, 2, 0],
  C: [0, 2, 0],
  D: [0, 0, 0],
  E: [2, 0, 2],
  F: [2, 2, 2],
  G: [0, 2, 2],
  H: [0, 0, 2],
};
const CUBE_CENTER: P3 = [1, 1, 1];
const FACES: { v: string; n: P3 }[] = [
  { v: "ABCD", n: [0, 0, -1] },
  { v: "EFGH", n: [0, 0, 1] },
  { v: "ABFE", n: [1, 0, 0] },
  { v: "DCGH", n: [-1, 0, 0] },
  { v: "BCGF", n: [0, 1, 0] },
  { v: "ADHE", n: [0, -1, 0] },
];
export const EDGES = ["AB", "BC", "CD", "DA", "EF", "FG", "GH", "HE", "AE", "BF", "CG", "DH"];
export const FACE_DIAGS = ["AC", "BD", "EG", "FH", "AF", "BE", "CH", "DG", "BG", "CF", "AH", "DE"];
export const SPACE_DIAGS = ["AG", "BH", "CE", "DF"];

export type LineRelation = "same" | "meet" | "parallel" | "skew";

/** 두 직선(무한히 늘인 것)의 위치 관계와 만나는 점 */
export function relationOf(p1: P3, p2: P3, q1: P3, q2: P3): { rel: LineRelation; at?: P3 } {
  const d1 = psub(p2, p1);
  const d2 = psub(q2, q1);
  const w = psub(q1, p1);
  const cr = pcross(d1, d2);
  const eps = 1e-9;
  if (plen(cr) < eps) return { rel: plen(pcross(d1, w)) < eps ? "same" : "parallel" };
  if (Math.abs(pdot(w, cr)) > eps) return { rel: "skew" };
  const s = pdot(pcross(w, d2), cr) / pdot(cr, cr);
  return { rel: "meet", at: padd(p1, pmul(d1, s)) };
}

const inCube = (p: P3) => p.every((v) => v >= -1e-9 && v <= 2 + 1e-9);

export interface H3SpaceCubeLinesState {
  a: string | null;
  b: string | null;
  relation: LineRelation | null;
  angle: number | null;
}

const isName = (s: unknown): s is string => typeof s === "string" && s.length === 2 && s[0] in CUBE && s[1] in CUBE && s[0] !== s[1];
const ends = (n: string): [P3, P3] => [CUBE[n[0]], CUBE[n[1]]];
const lineKind = (n: string) => (EDGES.includes(n) || EDGES.includes(n[1] + n[0]) ? "모서리" : SPACE_DIAGS.includes(n) ? "대각선" : "면의 대각선");

const REL_TEXT: Record<LineRelation, string> = {
  same: "같은 직선이에요",
  meet: "한 점에서 만나요",
  parallel: "평행해요",
  skew: "꼬인 위치예요(만나지도, 평행하지도 않아요)",
};

export default function H3SpaceCubeLines({ params, onState }: WidgetProps<Record<string, unknown>, H3SpaceCubeLinesState>) {
  const p = withDefaults(params, {
    lines: "edges" as unknown,
    fixed: undefined as string | undefined,
    a: undefined as string | undefined,
    b: undefined as string | undefined,
    plane: undefined as unknown,
    move: true,
    moveToggle: true,
    pick: true,
    shadow: false,
  });
  const lines: string[] = Array.isArray(p.lines)
    ? (p.lines as unknown[]).filter(isName)
    : p.lines === "all"
      ? [...EDGES, ...FACE_DIAGS, ...SPACE_DIAGS]
      : p.lines === "faces"
        ? [...EDGES, ...FACE_DIAGS]
        : EDGES;
  const fixed = isName(p.fixed) ? p.fixed : null;
  const all = fixed && !lines.includes(fixed) ? [fixed, ...lines] : lines;
  const plane = Array.isArray(p.plane) ? (p.plane as unknown[]).filter((v): v is string => typeof v === "string" && v in CUBE) : [];

  const [sel, setSel] = useState<{ a: string | null; b: string | null }>(() => ({
    a: fixed ?? (isName(p.a) ? p.a : null),
    b: isName(p.b) ? p.b : null,
  }));
  const [move, setMove] = useState(p.move);
  const [shadowOn, setShadowOn] = useState(false);
  const pick = p.pick;
  const plane3 = plane.map((c) => CUBE[c]);
  const planeDown = plane3.map((q) => [q[0], q[1], 0] as P3);
  const areaOf = (pts: P3[]) => {
    let acc: P3 = [0, 0, 0];
    for (let i = 1; i + 1 < pts.length; i++) acc = padd(acc, pcross(psub(pts[i], pts[0]), psub(pts[i + 1], pts[0])));
    return plen(acc) / 2;
  };
  const planeName = plane.join("");
  const downName = plane3.map((q) => Object.keys(CUBE).find((k) => plen(psub(CUBE[k], [q[0], q[1], 0])) < 1e-9) ?? "?").join("");

  const onTap = (key: string) => {
    if (!pick || !key.startsWith("l:")) return;
    const n = key.slice(2);
    setSel((s) => {
      if (fixed) return n === fixed ? s : { a: fixed, b: s.b === n ? null : n };
      if (!s.a) return { a: n, b: null };
      if (s.a === n) return { a: s.b, b: null };
      if (s.b === n) return { a: s.a, b: null };
      if (!s.b) return { a: s.a, b: n };
      return { a: n, b: null };
    });
  };
  const orbit = useOrbit(TEXTBOOK_VIEW, { onTap });

  const { a, b } = sel;
  let relation: LineRelation | null = null;
  let angle: number | null = null;
  let meetAt: P3 | undefined;
  if (a && b) {
    const [p1, p2] = ends(a);
    const [q1, q2] = ends(b);
    const r = relationOf(p1, p2, q1, q2);
    relation = r.rel;
    meetAt = r.at;
    if (r.rel === "meet" || r.rel === "skew") angle = round1(acuteDeg(psub(p2, p1), psub(q2, q1)));
  }
  useReportState(onState, { a, b, relation, angle });

  // 꼬인 위치: b를 a의 끝점으로 평행이동(정육면체 안에 들어가는 것을 먼저)
  let copy: { from: P3; to: P3; u: P3 } | null = null;
  if (a && b && relation === "skew") {
    const [p1, p2] = ends(a);
    const [q1, q2] = ends(b);
    const db = psub(q2, q1);
    const cands: { from: P3; to: P3; u: P3; score: number }[] = [];
    for (const [e, other] of [
      [p1, p2],
      [p2, p1],
    ] as [P3, P3][])
      for (const sgn of [1, -1]) {
        const to = padd(e, pmul(db, sgn));
        const u = psub(other, e);
        const acute = pdot(u, pmul(db, sgn)) > 0;
        cands.push({ from: e, to, u, score: (inCube(to) ? 2 : 0) + (acute ? 1 : 0) });
      }
    cands.sort((x, y) => y.score - x.score);
    copy = cands[0];
  }

  const view = orbit.view;
  const faceVis = FACES.map((f) => facing(f.n, view));
  const edgeHidden = (n: string) => {
    const adj = FACES.map((f, i) => (f.v.includes(n[0]) && f.v.includes(n[1]) ? i : -1)).filter((i) => i >= 0);
    return adj.length === 2 && adj.every((i) => !faceVis[i]);
  };

  const colorOf = (n: string) => (n === a ? "stroke-strand-function" : n === b ? "stroke-strand-data" : null);

  return (
    <WidgetFrame
      hint={!pick ? "그림을 끌면 돌아가요" : fixed ? `선을 눌러 ${josa(fixed, "과/와")} 비교할 선을 골라 보세요. 끌면 돌아가요` : "선을 두 개 눌러 골라 보세요. 끌면 돌아가요"}
      readout={
        !pick ? (
          p.shadow && shadowOn && plane3.length >= 3 ? (
            <>
              <Readout label={`삼각형 ${planeName}의 넓이 S`} tone="geometry">{`약 ${fmtNum(areaOf(plane3), { digits: 2 })}`}</Readout>
              <Readout label={`그림자 ${downName}의 넓이 S′`} tone="ink" emphasis>{`약 ${fmtNum(areaOf(planeDown), { digits: 2 })}`}</Readout>
              <Readout label="S′ ÷ S = cos θ" tone="gold">{`약 ${fmtNum(areaOf(planeDown) / (areaOf(plane3) || 1), { digits: 3 })}`}</Readout>
            </>
          ) : null
        ) : (
        <>
          <Readout label="고른 선" tone="function">
            {a ? `파랑 ${a}` : "파랑: 아직 없음"}
            {" · "}
            {b ? `분홍 ${b}` : "분홍: 아직 없음"}
          </Readout>
          {relation && (
            <Readout label="위치 관계" tone={relation === "skew" ? "data" : "brand"} emphasis>
              {REL_TEXT[relation]}
            </Readout>
          )}
          {angle !== null && (
            <Readout label="이루는 각" tone="gold" emphasis>
              {fmtDeg(angle)}
            </Readout>
          )}
        </>
        )
      }
      controls={
        <>
          {p.shadow && <Toggle label="아랫면에 수직으로 빛 비추기" checked={shadowOn} onChange={setShadowOn} />}
          {pick && p.moveToggle && <Toggle label="꼬인 위치면 평행이동해 보기" checked={move} onChange={setMove} />}
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      <SpaceStage
        orbit={orbit}
        radius={2.1}
        center={CUBE_CENTER}
        role={pick ? "group" : "img"}
        narrowAspect={0.95}
        label={`정육면체 ABCD-EFGH. ${a ? `파랑 선 ${a}` : ""} ${b ? `분홍 선 ${b}` : ""} ${relation ? REL_TEXT[relation] : ""} ${angle !== null ? `이루는 각 ${fmtDeg(angle)}` : ""}.`}
      >
        {(pr) => (
          <>
            {FACES.map((f, i) => (
              <Poly key={f.v} pr={pr} pts={f.v.split("").map((c) => CUBE[c])} cls="fill-sunken" op={faceVis[i] ? 0.35 : 0.15} />
            ))}
            {p.shadow && shadowOn && plane3.length >= 3 && (
              <>
                <Poly pr={pr} pts={planeDown} cls="fill-ink" op={0.3} stroke="stroke-ink" w={1.5} />
              </>
            )}
            {plane.length >= 3 && <Poly pr={pr} pts={plane3} cls="fill-strand-geometry" op={0.28} stroke="stroke-strand-geometry" w={1.5} />}
            {/* 바탕 모서리 */}
            {EDGES.map((n) => {
              const [u, v] = ends(n);
              return <Seg key={n} pr={pr} a={u} b={v} cls="stroke-ink-faint" w={1.6} dashed={edgeHidden(n)} />;
            })}
            {/* 누를 수 있는 선 */}
            {all.map((n) => {
              const [u, v] = ends(n);
              const col = colorOf(n);
              const isEdge = EDGES.includes(n);
              const tapProps = !pick || (fixed && n === fixed) ? {} : orbit.tap(`l:${n}`, `${lineKind(n)} ${n}`, n === a || n === b);
              return (
                <TapLine key={n} pr={pr} a={u} b={v} tapProps={tapProps}>
                  {col ? (
                    <Seg pr={pr} a={u} b={v} cls={col} w={4} />
                  ) : isEdge ? (
                    <Seg pr={pr} a={u} b={v} cls="stroke-ink-soft" w={2} dashed={edgeHidden(n)} />
                  ) : (
                    <Seg pr={pr} a={u} b={v} cls="stroke-ink-faint" w={1.4} dashed />
                  )}
                </TapLine>
              );
            })}
            {/* 그림자 빛줄기(아랫면으로 수직) */}
            {p.shadow && shadowOn && plane3.map((q, i) => (plen(psub(q, planeDown[i])) > 1e-9 ? <Seg key={`drop${i}`} pr={pr} a={q} b={planeDown[i]} cls="stroke-gold" w={2.6} dashed /> : null))}
            {/* 만나는 점과 각 */}
            {relation === "meet" && meetAt && a && b && (
              <>
                {(() => {
                  const [p1, p2] = ends(a);
                  const [q1, q2] = ends(b);
                  const far = (x: P3, y: P3) => (plen(psub(x, meetAt)) > plen(psub(y, meetAt)) ? x : y);
                  const u = psub(far(p1, p2), meetAt);
                  let v = psub(far(q1, q2), meetAt);
                  if (pdot(u, v) < 0) v = pmul(v, -1);
                  const outside = !inCube(meetAt) || ![p1, p2, q1, q2].some((q) => plen(psub(q, meetAt)) < 1e-9);
                  return (
                    <>
                      {outside && (
                        <>
                          <Seg pr={pr} a={meetAt} b={p1} cls="stroke-strand-function" w={1.5} dashed />
                          <Seg pr={pr} a={meetAt} b={q1} cls="stroke-strand-data" w={1.5} dashed />
                        </>
                      )}
                      {angle === 90 ? (
                        <RightMark pr={pr} at={meetAt} u={u} v={v} cls="stroke-gold" />
                      ) : (
                        <AngleArc pr={pr} at={meetAt} u={u} v={v} r={0.5} cls="stroke-gold" />
                      )}
                      <Dot pr={pr} p={meetAt} r={4} cls="fill-gold" />
                    </>
                  );
                })()}
              </>
            )}
            {copy && move && (
              <>
                <Seg pr={pr} a={copy.from} b={copy.to} cls="stroke-strand-data" w={3} dashed />
                {angle === 90 ? (
                  <RightMark pr={pr} at={copy.from} u={copy.u} v={psub(copy.to, copy.from)} cls="stroke-gold" />
                ) : (
                  <AngleArc pr={pr} at={copy.from} u={copy.u} v={psub(copy.to, copy.from)} r={0.5} cls="stroke-gold" />
                )}
                <Dot pr={pr} p={copy.from} r={4} cls="fill-gold" />
              </>
            )}
            {/* 꼭짓점 이름 */}
            {Object.entries(CUBE).map(([k, v]) => (
              <Txt key={k} pr={pr} p={v} away={CUBE_CENTER} off={13}>
                {k}
              </Txt>
            ))}
          </>
        )}
      </SpaceStage>
    </WidgetFrame>
  );
}
