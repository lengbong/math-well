"use client";
/**
 * 좌표공간의 벡터(고3 기하). 끌어서 돌려 보는 3D 좌표공간에
 * - vector: 원점에서 P(x, y, z)로 가는 화살표를 x(보라) → y(분홍) → z(청록) 세 계단으로 나눠 보기, 크기 = 상자의 대각선
 * - line: 점 A에서 방향벡터 u를 t번 걸어 공간의 직선 그리기
 * - plane: 점 A와 법선벡터 n으로 평면 만들기(n과 수직인 곳만 모은 판), 점 Q가 판 위에 있는지 n·AQ로 확인
 * - sphere: 중심 C에서 거리가 r인 점들(구)
 *
 * params
 * - mode: "vector" | "line" | "plane" | "sphere". 기본 "vector"
 * - size: 축 길이 L(3~5). 기본 4
 * - P: vector 모드의 끝점. 기본 [2, 3, 2]
 * - box: vector 모드에서 상자를 처음부터 보일지. 기본 true
 * - A: line·plane 모드의 지나는 점. 기본 [0, 0, 0]
 * - u: line 모드의 방향벡터. 기본 [1, 1, 1]
 * - t: line 모드의 처음 t(−4~4, 0.5 간격). 기본 1
 * - n: plane 모드의 법선벡터. 기본 [0, 0, 1]
 * - Q: plane 모드의 움직이는 점(주면 Q 조작 칸이 생긴다)
 * - C: sphere 모드의 중심. 기본 [0, 0, 0]
 * - r: sphere 모드의 반지름(0.5~5, 0.5 간격). 기본 2
 * - targets: 별(★) 목록 [[x, y, z], …]
 * - ball: plane 모드에서 함께 그릴 구 [중심 x, y, z, 반지름] (접평면 보기)
 * - showEq: 방정식을 값 표시줄에 보일지. 기본 false
 * - range: 성분 조작 범위(절댓값). 기본 3
 * - yaw, pitch: 처음 보는 각(도). 기본 −40, 20
 * - lock: true | ["P", "u", "t", "n", "Q", "C", "r"]
 *
 * onState: { mode, P, len2, A, u, t, X, n, Q, dotQ, C, r, on: 도형 위에 있는 별의 수, total: 별의 수, tangent }
 *  - X: line 모드의 초록 점 A + t·u
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stepper, Tex, Toggle, WidgetFrame, clamp, cleanFloat, fmtNum, isLocked, texParen, tone as toneOf, useReportState, withDefaults, type Tone, josa } from "@/widgets/kit";
import { DEG, HaloText, RotateButtons, project, useMeasuredWidth, useOrbit, type V3, type View3 } from "@/widgets/PrismPyramidViewer";

export const meta: WidgetMeta = {
  title: "좌표공간의 화살표",
  description: "돌려 볼 수 있는 좌표공간에서 벡터를 세 계단으로 나누고, 방향벡터로 직선을, 법선벡터로 평면을, 중심과 반지름으로 구를 만들어요.",
  strand: "geometry",
  lab: true,
};

type Mode = "vector" | "line" | "plane" | "sphere";
export interface H3VecSpaceState {
  mode: Mode;
  P: V3;
  len2: number;
  A: V3;
  u: V3;
  t: number;
  X: V3;
  n: V3;
  Q: V3 | null;
  dotQ: number | null;
  C: V3;
  r: number;
  on: number;
  total: number;
  /** plane 모드에 ball이 있을 때 판이 그 구에 접하는지 */
  tangent: boolean;
}

const X_TONE: Tone = "algebra";
const Y_TONE: Tone = "data";
const Z_TONE: Tone = "brand";

const v3 = (v: unknown, d: V3): V3 => (Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number" && Number.isFinite(x)) ? [v[0], v[1], v[2]] : d);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mulV = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dotV = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossV = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nzV = (a: V3) => a[0] !== 0 || a[1] !== 0 || a[2] !== 0;
const tc = (p: V3) => `(${p.map((x) => fmtNum(x)).join(", ")})`;
const texC = (p: V3) => `(${p.map((x) => fmtNum(x).replace("−", "-")).join(", ")})`;
function sqrtTex(s: number): string {
  const r = Math.round(Math.sqrt(s));
  return Math.abs(r * r - s) < 1e-9 ? String(r) : Number.isInteger(s) ? `\\sqrt{${s}}` : `\\sqrt{${fmtNum(s)}}`;
}
/** (x − a) 꼴 */
const shiftTex = (v: string, a: number) => (a === 0 ? v : `(${v} ${a > 0 ? "-" : "+"} ${fmtNum(Math.abs(a))})`);

/** 평면 n·(X − A) = 0 과 상자 [-L, L]³ 의 교선 다각형 */
function planeInBox(n: V3, A: V3, L: number): V3[] {
  if (!nzV(n)) return [];
  const f = (p: V3) => dotV(n, sub(p, A));
  const pts: V3[] = [];
  const push = (p: V3) => {
    if (!pts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-6)) pts.push(p);
  };
  const s = [-L, L];
  for (let axis = 0; axis < 3; axis++)
    for (const a of s)
      for (const b of s) {
        const c1: V3 = [0, 0, 0];
        const c2: V3 = [0, 0, 0];
        const o = [0, 1, 2].filter((i) => i !== axis);
        c1[o[0]] = a;
        c1[o[1]] = b;
        c2[o[0]] = a;
        c2[o[1]] = b;
        c1[axis] = -L;
        c2[axis] = L;
        const f1 = f(c1);
        const f2 = f(c2);
        if (Math.abs(f1) < 1e-9) push(c1);
        if (Math.abs(f2) < 1e-9) push(c2);
        if (f1 * f2 < 0) push(addV(c1, mulV(sub(c2, c1), f1 / (f1 - f2))));
      }
  if (pts.length < 3) return [];
  const c = mulV(
    pts.reduce((s2, p) => addV(s2, p), [0, 0, 0] as V3),
    1 / pts.length,
  );
  const ref: V3 = Math.abs(n[0]) < 0.9 * Math.hypot(...n) ? [1, 0, 0] : [0, 1, 0];
  const e1 = crossV(n, ref);
  const e2 = crossV(n, e1);
  return pts.sort((p, q) => Math.atan2(dotV(sub(p, c), e2), dotV(sub(p, c), e1)) - Math.atan2(dotV(sub(q, c), e2), dotV(sub(q, c), e1)));
}

/** 평면 위 점들의 볼록 껍질(반시계 순서) */
function convexHull(pts: [number, number][]): [number, number][] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of p) {
    while (lower.length >= 2 && cr(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && cr(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** 직선 A + t·u 가 상자 [-L, L]³ 안에 있는 t 구간 */
function lineInBox(A: V3, u: V3, L: number): [number, number] | null {
  let t0 = -Infinity;
  let t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (u[i] === 0) {
      if (Math.abs(A[i]) > L) return null;
      continue;
    }
    const a = (-L - A[i]) / u[i];
    const b = (L - A[i]) / u[i];
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
  }
  return t1 > t0 ? [t0, t1] : null;
}

export default function H3VecSpace({ params, onState }: WidgetProps<Record<string, unknown>, H3VecSpaceState>) {
  const p = withDefaults(params, {
    mode: "vector" as string,
    size: 4,
    P: [2, 3, 2] as number[],
    box: true,
    A: [0, 0, 0] as number[],
    u: [1, 1, 1] as number[],
    t: 1,
    n: [0, 0, 1] as number[],
    Q: undefined as number[] | undefined,
    C: [0, 0, 0] as number[],
    r: 2,
    targets: [] as number[][],
    ball: undefined as number[] | undefined,
    showEq: false,
    range: 3,
    yaw: -40,
    pitch: 20,
    lock: false as boolean | string[],
  });
  const mode: Mode = (["vector", "line", "plane", "sphere"] as const).includes(p.mode as Mode) ? (p.mode as Mode) : "vector";
  const L = clamp(Math.round(p.size), 3, 5);
  const rg = clamp(Math.round(p.range), 1, 5);
  const lk = (k: string) => isLocked(p.lock, k);
  const ri = (v: V3): V3 => [clamp(Math.round(v[0]), -rg, rg), clamp(Math.round(v[1]), -rg, rg), clamp(Math.round(v[2]), -rg, rg)];

  const [P, setP] = useState<V3>(() => ri(v3(p.P, [2, 3, 2])));
  const [box, setBox] = useState(p.box);
  const A = v3(p.A, [0, 0, 0]);
  const [u, setU] = useState<V3>(() => ri(v3(p.u, [1, 1, 1])));
  const [t, setT] = useState(() => clamp(Math.round(p.t * 2) / 2, -4, 4));
  const [n, setN] = useState<V3>(() => ri(v3(p.n, [0, 0, 1])));
  const [Q, setQ] = useState<V3 | null>(() => (p.Q ? ri(v3(p.Q, [0, 0, 0])) : null));
  const [C, setC] = useState<V3>(() => ri(v3(p.C, [0, 0, 0])));
  const [r, setR] = useState(() => clamp(Math.round(p.r * 2) / 2, 0.5, 5));
  const targets = (Array.isArray(p.targets) ? p.targets : []).map((q) => v3(q, [0, 0, 0]));

  const orbit = useOrbit({ yaw: p.yaw * DEG, pitch: p.pitch * DEG }, { pitchMin: -10 * DEG, pitchMax: 80 * DEG });
  const [wrapRef, W] = useMeasuredWidth<HTMLDivElement>();
  const H = Math.round(clamp(W * 0.78, 280, 440));
  const scale = Math.min(W, H * 1.3) / (2 * (L + 0.9));
  const view: View3 = orbit.view;
  const S = (q: V3): V3 => {
    const pr = project([q[1], q[2], q[0]], view);
    return [W / 2 + pr[0] * scale, H / 2 + pr[1] * scale, pr[2]];
  };

  const X: V3 = addV(A, mulV(u, t)).map(cleanFloat) as V3;
  const len2 = dotV(P, P);
  const dotQ = Q ? dotV(n, sub(Q, A)) : null;
  const isOn = (q: V3) => {
    if (mode === "line") return nzV(u) && !nzV(crossV(sub(q, A), u).map((x) => (Math.abs(x) < 1e-9 ? 0 : x)) as V3);
    if (mode === "plane") return nzV(n) && Math.abs(dotV(n, sub(q, A))) < 1e-9;
    if (mode === "sphere") return Math.abs(dotV(sub(q, C), sub(q, C)) - r * r) < 1e-9;
    return Math.abs(q[0] - P[0]) < 1e-9 && Math.abs(q[1] - P[1]) < 1e-9 && Math.abs(q[2] - P[2]) < 1e-9;
  };
  const on = targets.filter(isOn).length;
  

  /* ── 그리기 ── */
  const g: ReactNode[] = [];
  const line = (key: string, a: V3, b: V3, cls: string, w = 2, dash?: string, op?: number) => {
    const s1 = S(a);
    const s2 = S(b);
    g.push(<line key={key} x1={s1[0]} y1={s1[1]} x2={s2[0]} y2={s2[1]} className={cls} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />);
  };
  const arrow = (key: string, a: V3, b: V3, tn: Tone, w = 4) => {
    const s1 = S(a);
    const s2 = S(b);
    const Lp = Math.hypot(s2[0] - s1[0], s2[1] - s1[1]);
    if (Lp < 1) return;
    const ux = (s2[0] - s1[0]) / Lp;
    const uy = (s2[1] - s1[1]) / Lp;
    const hs = Math.min(15, Lp * 0.5);
    const bx = s2[0] - ux * hs;
    const by = s2[1] - uy * hs;
    const hw = hs * 0.5;
    g.push(
      <g key={key}>
        <line x1={s1[0]} y1={s1[1]} x2={bx + ux * 2} y2={by + uy * 2} className={toneOf(tn).stroke} strokeWidth={w} strokeLinecap="round" />
        <path d={`M${s2[0]} ${s2[1]}L${bx - uy * hw} ${by + ux * hw}L${bx + uy * hw} ${by - ux * hw}Z`} className={toneOf(tn).fill} />
      </g>,
    );
  };
  const dot = (key: string, q: V3, tn: Tone, rad = 5, hollow = false) => {
    const s = S(q);
    g.push(<circle key={key} cx={s[0]} cy={s[1]} r={rad} className={hollow ? `fill-surface ${toneOf(tn).stroke}` : `${toneOf(tn).fill} stroke-surface`} strokeWidth={hollow ? 2.5 : 1.5} />);
  };
  const text = (key: string, q: V3, s: string, cls: string, dx = 0, dy = -14, size = 13, anchor: "start" | "middle" | "end" = "middle") => {
    const sp = S(q);
    g.push(
      <HaloText key={key} x={sp[0] + dx} y={sp[1] + dy} className={cls} size={size} anchor={anchor}>
        {s}
      </HaloText>,
    );
  };
  /** 바닥(xy평면)까지 내린 기둥: 공간에서 점의 위치를 읽기 쉽게 */
  const drop = (key: string, q: V3) => {
    if (Math.abs(q[2]) < 1e-9) return;
    line(`${key}-d`, q, [q[0], q[1], 0], "stroke-ink-faint", 1.25, "3 3");
    const s = S([q[0], q[1], 0]);
    g.push(<circle key={`${key}-f`} cx={s[0]} cy={s[1]} r={2.5} className="fill-ink-faint" />);
  };
  const star = (key: string, q: V3) => {
    const ok = isOn(q);
    drop(key, q);
    dot(`${key}-c`, q, ok ? "good" : "gold", 10, true);
    const s = S(q);
    g.push(
      <text key={`${key}-s`} x={s[0]} y={s[1]} textAnchor="middle" dominantBaseline="central" className={ok ? "fill-good" : "fill-gold"} style={{ fontSize: 15, fontWeight: 700, pointerEvents: "none" }}>
        ★
      </text>,
    );
    text(`${key}-t`, q, tc(q), ok ? "fill-good" : "fill-gold", 0, 20, 12);
  };

  // 바닥 격자(xy평면)
  for (let i = -L; i <= L; i++) {
    line(`gx${i}`, [i, -L, 0], [i, L, 0], "stroke-line", 1);
    line(`gy${i}`, [-L, i, 0], [L, i, 0], "stroke-line", 1);
  }

  /** 구: 화면에 비친 원 + 적도(앞쪽 반은 실선, 뒤쪽 반은 점선) */
  const ballAt = (key: string, c3: V3, rr: number, tn: Tone) => {
    const c = S(c3);
    g.push(<circle key={`${key}-o`} cx={c[0]} cy={c[1]} r={rr * scale} className={`${toneOf(tn).fill} ${toneOf(tn).stroke}`} fillOpacity={0.1} strokeWidth={2} />);
    const M = 48;
    const ring: V3[] = Array.from({ length: M + 1 }, (_, i) => addV(c3, [rr * Math.cos((2 * Math.PI * i) / M), rr * Math.sin((2 * Math.PI * i) / M), 0]));
    for (let i = 0; i < M; i++) {
      const front = (S(ring[i])[2] + S(ring[i + 1])[2]) / 2 >= c[2];
      line(`${key}-e${i}`, ring[i], ring[i + 1], toneOf(tn).stroke, front ? 1.6 : 1.2, front ? undefined : "3 3", front ? 0.8 : 0.5);
    }
  };
  const ball = mode === "plane" && Array.isArray(p.ball) && p.ball.length === 4 && p.ball.every((x) => typeof x === "number") ? { c: [p.ball[0], p.ball[1], p.ball[2]] as V3, r: p.ball[3] } : null;
  // 그리는 순서로 앞뒤를 나타낸다: 구 전체 → 평면(반투명) → 구에서 평면보다 앞에 있는 조각.
  // 그러면 평면 뒤쪽의 구는 평면에 덮여 흐리게, 앞쪽의 구는 평면을 가리고 또렷하게 보인다.
  if (ball) ballAt("ball", ball.c, ball.r, "data");
  if (mode === "plane") {
    const poly = planeInBox(n, A, L);
    if (poly.length >= 3) {
      const pts = poly.map(S);
      g.push(<polygon key="plane" points={pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ")} className="fill-strand-geometry stroke-strand-geometry" fillOpacity={0.16} strokeWidth={1.5} strokeOpacity={0.6} />);
    }
  }
  if (ball && nzV(n)) {
    // 보는 쪽: 평면에서 법선 방향으로 간 점이 화면에서 더 앞(깊이 값이 큼)이면 +, 아니면 −
    const dn = S(addV(A, n))[2] - S(A)[2];
    if (Math.abs(dn) > 1e-6) {
      const side = Math.sign(dn);
      const pts: [number, number][] = [];
      const add = (q: V3) => {
        const sp = S(q);
        pts.push([sp[0], sp[1]]);
      };
      // 구면 위의 점 가운데 평면보다 앞쪽인 것
      for (let i = 0; i <= 14; i++) {
        const ph = (Math.PI * i) / 14;
        for (let j = 0; j < 36; j++) {
          const th = (2 * Math.PI * j) / 36;
          const q = addV(ball.c, [ball.r * Math.sin(ph) * Math.cos(th), ball.r * Math.sin(ph) * Math.sin(th), ball.r * Math.cos(ph)]);
          if (side * dotV(n, sub(q, A)) >= 0) add(q);
        }
      }
      // 평면이 구를 자른 원
      const nl = Math.hypot(...n);
      const nu = mulV(n, 1 / nl);
      const off = dotV(nu, sub(ball.c, A));
      if (Math.abs(off) < ball.r) {
        const cc = sub(ball.c, mulV(nu, off));
        const cr = Math.sqrt(ball.r * ball.r - off * off);
        const ref: V3 = Math.abs(nu[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        const e1r = crossV(nu, ref);
        const e1 = mulV(e1r, 1 / Math.hypot(...e1r));
        const e2 = crossV(nu, e1);
        for (let j = 0; j < 48; j++) {
          const th = (2 * Math.PI * j) / 48;
          add(addV(cc, addV(mulV(e1, cr * Math.cos(th)), mulV(e2, cr * Math.sin(th)))));
        }
      }
      const hull = convexHull(pts);
      if (hull.length >= 3)
        g.push(<polygon key="ball-front" points={hull.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ")} className={`${toneOf("data").fill} ${toneOf("data").stroke}`} fillOpacity={0.22} strokeWidth={2} strokeLinejoin="round" />);
    }
  }
  const ballDist = ball && nzV(n) ? Math.abs(dotV(n, sub(ball.c, A))) / Math.hypot(...n) : null;
  const tangent = ball && ballDist !== null && Math.abs(ballDist - ball.r) < 1e-9;
  if (mode === "sphere") ballAt("sph", C, r, "geometry");
  useReportState(onState, { mode, P, len2, A, u, t, X, n, Q, dotQ, C, r, on, total: targets.length, tangent: !!tangent });

  // 축
  const axisEnd = L + 0.8;
  const axes: [V3, string][] = [
    [[1, 0, 0], "x"],
    [[0, 1, 0], "y"],
    [[0, 0, 1], "z"],
  ];
  for (const [e, name] of axes) {
    line(`an${name}`, [0, 0, 0], mulV(e, -L), "stroke-ink-faint", 1.25, "4 4");
    line(`ap${name}`, [0, 0, 0], mulV(e, axisEnd), "stroke-ink-soft", 1.6);
    for (let i = 1; i <= L; i++) {
      const q = mulV(e, i);
      const s = S(q);
      g.push(<circle key={`tk${name}${i}`} cx={s[0]} cy={s[1]} r={1.8} className="fill-ink-soft" />);
      text(`tl${name}${i}`, q, String(i), "fill-ink-faint", name === "z" ? -12 : 0, name === "z" ? 0 : 13, 11);
    }
    text(`al${name}`, mulV(e, axisEnd + 0.3), name, "fill-ink-soft", 0, 0, 15);
  }
  text("O", [0, 0, 0], "O", "fill-ink-soft", -10, 10, 12);

  let readout: ReactNode = null;
  let controls: ReactNode = null;
  let hint = "";
  const cmpStep = (label: string, value: number, set: (v: number) => void, tn: Tone) => <Stepper key={label} label={label} value={value} onChange={set} min={-rg} max={rg} tone={tn} />;
  const set3 = (setter: (f: (v: V3) => V3) => void, i: number) => (v: number) => setter((old) => old.map((x, j) => (j === i ? v : x)) as V3);

  if (mode === "vector") {
    hint = "x, y, z를 바꿔 보세요. 화면을 끌면 공간이 돌아가요";
    const c1: V3 = [P[0], 0, 0];
    const c2: V3 = [P[0], P[1], 0];
    if (box) {
      // 원점과 P를 마주 보는 꼭짓점으로 하는 상자
      // 성분이 0이면 같은 값이 겹치니 하나만(같은 key가 생기지 않게)
      const xs = P[0] === 0 ? [0] : [0, P[0]];
      const ys = P[1] === 0 ? [0] : [0, P[1]];
      const zs = P[2] === 0 ? [0] : [0, P[2]];
      for (const y of ys) for (const z of zs) if (P[0] !== 0) line(`bx${y}${z}`, [0, y, z], [P[0], y, z], "stroke-ink-faint", 1, "3 3");
      for (const x of xs) for (const z of zs) if (P[1] !== 0) line(`by${x}${z}`, [x, 0, z], [x, P[1], z], "stroke-ink-faint", 1, "3 3");
      for (const x of xs) for (const y of ys) if (P[2] !== 0) line(`bz${x}${y}`, [x, y, 0], [x, y, P[2]], "stroke-ink-faint", 1, "3 3");
      if (P[0] !== 0 || P[1] !== 0) line("diag", [0, 0, 0], c2, "stroke-ink-soft", 1.5, "6 4");
    }
    if (P[0] !== 0) line("sx", [0, 0, 0], c1, toneOf(X_TONE).stroke, 5, undefined, 0.85);
    if (P[1] !== 0) line("sy", c1, c2, toneOf(Y_TONE).stroke, 5, undefined, 0.85);
    if (P[2] !== 0) line("sz", c2, P, toneOf(Z_TONE).stroke, 5, undefined, 0.85);
    arrow("OP", [0, 0, 0], P, "function", 4.5);
    dot("P", P, "function", 5);
    text("Pl", P, `P${tc(P)}`, "fill-strand-function", 0, -16, 13);
    for (const [i, q] of targets.entries()) star(`s${i}`, q);
    const floor2 = P[0] * P[0] + P[1] * P[1];
    readout = (
      <>
        <Readout label="성분" tone="function" emphasis>
          <Tex>{`\\overrightarrow{OP} = (\\textcolor{#7c3aed}{${P[0]}},\\ \\textcolor{#db2777}{${P[1]}},\\ \\textcolor{#0e7490}{${P[2]}})`}</Tex>
        </Readout>
        <Readout label="바닥의 대각선" tone="soft">
          <Tex>{`\\sqrt{\\textcolor{#7c3aed}{${texParen(P[0])}}^2 + \\textcolor{#db2777}{${texParen(P[1])}}^2} = ${sqrtTex(floor2)}`}</Tex>
        </Readout>
        <Readout label="크기" tone="function" emphasis>
          <Tex>{`|\\overrightarrow{OP}| = \\sqrt{${floor2} + \\textcolor{#0e7490}{${texParen(P[2])}}^2} = ${sqrtTex(len2)}`}</Tex>
        </Readout>
        {targets.length > 0 && on === targets.length && (
          <Readout tone="good" emphasis>
            ★에 닿았어요!
          </Readout>
        )}
      </>
    );
    controls = (
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {!lk("P") && (
          <>
            {cmpStep("x성분", P[0], set3(setP, 0), X_TONE)}
            {cmpStep("y성분", P[1], set3(setP, 1), Y_TONE)}
            {cmpStep("z성분", P[2], set3(setP, 2), Z_TONE)}
          </>
        )}
        <Toggle label="상자 보기" checked={box} onChange={setBox} tone="soft" />
      </div>
    );
  } else if (mode === "line") {
    hint = "t를 바꿔 초록 점을 걷게 하고, 방향벡터 u의 성분을 바꿔 보세요";
    const seg = nzV(u) ? lineInBox(A, u, L) : null;
    if (seg) line("ln", addV(A, mulV(u, seg[0])), addV(A, mulV(u, seg[1])), "stroke-strand-geometry", 2.5, undefined, 0.55);
    if (seg)
      for (let k = Math.ceil(seg[0]); k <= Math.floor(seg[1]); k++) {
        const q = addV(A, mulV(u, k));
        const s = S(q);
        g.push(<circle key={`fp${k}`} cx={s[0]} cy={s[1]} r={2.6} className="fill-ink-soft" />);
      }
    drop("A", A);
    dot("A", A, "ink", 5);
    text("Al", A, `A${tc(A)}`, "fill-ink", -6, 18, 13, "end");
    if (nzV(u)) arrow("u", A, addV(A, u), "function", 4.5);
    text("ul", addV(A, u), "u", "fill-strand-function", 10, -10, 15);
    for (const [i, q] of targets.entries()) star(`s${i}`, q);
    drop("X", X);
    dot("X", X, "geometry", 7);
    text("Xl", X, `P${tc(X)}`, "fill-strand-geometry", 0, -16, 13);
    readout = (
      <>
        <Readout label="초록 점 P" tone="geometry" emphasis>
          <Tex>{`\\vec{p} = \\vec{a} + \\textcolor{#059669}{${fmtNum(t).replace("−", "-")}}\\,\\textcolor{#2563eb}{\\vec{u}} = ${texC(X)}`}</Tex>
        </Readout>
        <Readout label="방향벡터" tone="function">
          <Tex>{`\\vec{u} = ${texC(u)}`}</Tex>
        </Readout>
        {p.showEq && u.every((x) => x !== 0) && (
          <Readout label="직선" tone="geometry">
            <Tex>{["x", "y", "z"].map((v, i) => `\\frac{${A[i] === 0 ? v : `${v} ${A[i] > 0 ? "-" : "+"} ${Math.abs(A[i])}`}}{${u[i]}}`).join(" = ")}</Tex>
          </Readout>
        )}
        {targets.length > 0 && on === targets.length && (
          <Readout tone="good" emphasis>
            직선이 ★을 지나요!
          </Readout>
        )}
      </>
    );
    controls = (
      <div className="flex min-w-0 flex-col gap-3">
        {!lk("t") && <Slider label="걸음 수 t" value={t} onChange={setT} min={-4} max={4} step={0.5} marks={[-4, -2, 0, 2, 4]} tone="geometry" />}
        {!lk("u") && (
          <div className="flex min-w-0 flex-wrap gap-3">
            {cmpStep("u의 x성분", u[0], set3(setU, 0), "function")}
            {cmpStep("u의 y성분", u[1], set3(setU, 1), "function")}
            {cmpStep("u의 z성분", u[2], set3(setU, 2), "function")}
          </div>
        )}
      </div>
    );
  } else if (mode === "plane") {
    hint = lk("n") && Q ? "점 Q의 좌표를 바꿔 보세요. 화면을 끌면 돌아가요" : "법선벡터 n의 성분을 바꿔 판(평면)을 기울여 보세요. 화면을 끌면 돌아가요";
    drop("A", A);
    dot("A", A, "ink", 5);
    text("Al", A, `A${tc(A)}`, "fill-ink", -6, 18, 13, "end");
    if (nzV(n)) arrow("n", A, addV(A, n), "algebra", 4.5);
    text("nl", addV(A, n), "n", "fill-strand-algebra", 10, -10, 15);
    if (Q) {
      drop("Q", Q);
      if (nzV(sub(Q, A))) arrow("AQ", A, Q, "geometry", 3.5);
      dot("Q", Q, "geometry", 6);
      text("Ql", Q, `Q${tc(Q)}`, "fill-strand-geometry", 0, -16, 13);
    }
    for (const [i, q] of targets.entries()) star(`s${i}`, q);
    const d = -dotV(n, A);
    const eq = (() => {
      const terms = ["x", "y", "z"]
        .map((v, i) => (n[i] === 0 ? "" : `${n[i] === 1 ? "" : n[i] === -1 ? "-" : n[i]}${v}`))
        .filter(Boolean);
      let s = terms.join(" + ").replace(/\+ -/g, "- ");
      if (d !== 0) s += ` ${d > 0 ? "+" : "-"} ${Math.abs(d)}`;
      return `${s || "0"} = 0`;
    })();
    readout = (
      <>
        <Readout label="법선벡터" tone="algebra">
          <Tex>{`\\vec{n} = ${texC(n)}`}</Tex>
        </Readout>
        {Q && dotQ !== null && (
          <Readout label={<Tex>{"\\textcolor{#7c3aed}{\\vec{n}}\\cdot\\textcolor{#059669}{\\overrightarrow{AQ}}"}</Tex>} tone="geometry" emphasis>
            <Tex>{`${n.map((c, i) => `${texParen(c)}\\times${texParen(Q[i] - A[i])}`).join(" + ")} = ${dotQ}`}</Tex>
          </Readout>
        )}
        {Q && dotQ === 0 && nzV(n) && (
          <Readout tone="good" emphasis>
            0이에요! Q는 판 위에 있어요.
          </Readout>
        )}
        {ball && (
          <Readout label="구의 중심에서 판까지" tone={tangent ? "good" : "data"} emphasis={!!tangent}>
            {ballDist === null ? "−" : tangent ? `반지름 ${josa(fmtNum(ball.r), "과/와")} 같아요. 판이 구에 딱 접해요!` : `${fmtNum(Math.round(ballDist * 100) / 100)} (반지름 ${fmtNum(ball.r)})`}
          </Readout>
        )}
        {p.showEq && nzV(n) && (
          <Readout label="평면" tone="geometry">
            <Tex>{eq}</Tex>
          </Readout>
        )}
        {targets.length > 0 && (
          <Readout label="판 위의 ★" tone={on === targets.length ? "good" : "gold"} emphasis={on === targets.length}>
            {`${targets.length}개 중 ${on}개`}
          </Readout>
        )}
      </>
    );
    controls = (
      <div className="flex min-w-0 flex-col gap-3">
        {!lk("n") && (
          <div className="flex min-w-0 flex-wrap gap-3">
            {cmpStep("n의 x성분", n[0], set3(setN, 0), "algebra")}
            {cmpStep("n의 y성분", n[1], set3(setN, 1), "algebra")}
            {cmpStep("n의 z성분", n[2], set3(setN, 2), "algebra")}
          </div>
        )}
        {Q && !lk("Q") && (
          <div className="flex min-w-0 flex-wrap gap-3">
            {cmpStep("Q의 x좌표", Q[0], (v) => setQ((o) => (o ? [v, o[1], o[2]] : o)), "geometry")}
            {cmpStep("Q의 y좌표", Q[1], (v) => setQ((o) => (o ? [o[0], v, o[2]] : o)), "geometry")}
            {cmpStep("Q의 z좌표", Q[2], (v) => setQ((o) => (o ? [o[0], o[1], v] : o)), "geometry")}
          </div>
        )}
      </div>
    );
  } else {
    hint = lk("C") ? "반지름 r을 바꿔 보세요. 화면을 끌면 돌아가요" : lk("r") ? "중심 C를 바꿔 보세요. 화면을 끌면 돌아가요" : "반지름 r과 중심 C를 바꿔 보세요. 화면을 끌면 돌아가요";
    const R0: V3 = addV(C, [0, 0, r]);
    arrow("rad2", C, R0, "gold", 3);
    // 별은 보통 반지름의 오른쪽에 있어 이름표는 왼쪽에
    text("rl", addV(C, [0, 0, r / 2]), `r = ${fmtNum(r)}`, "fill-gold", -10, 0, 13, "end");
    drop("C", C);
    dot("C", C, "ink", 5);
    text("Cl", C, `C${tc(C)}`, "fill-ink", -6, 18, 13, "end");
    for (const [i, q] of targets.entries()) star(`s${i}`, q);
    const lhs = ["x", "y", "z"].map((v, i) => `${shiftTex(v, C[i])}^2`).join(" + ");
    const near = targets[0];
    const near2 = near ? dotV(sub(near, C), sub(near, C)) : 0;
    readout = (
      <>
        <Readout label="구" tone="geometry" emphasis>
          <Tex>{`${lhs} = ${fmtNum(r * r)}`}</Tex>
        </Readout>
        {near && (
          <Readout label="중심에서 ★까지" tone={isOn(near) ? "good" : "gold"}>
            <Tex>{`|\\overrightarrow{C\\bigstar}| = ${near2 === 0 ? "0" : Number.isInteger(Math.sqrt(near2)) ? `\\sqrt{${near2}} = ${Math.sqrt(near2)}` : `\\sqrt{${near2}}`} ${isOn(near) ? "=" : "\\ne"} r`}</Tex>
          </Readout>
        )}
        {targets.length > 0 && on === targets.length && (
          <Readout tone="good" emphasis>
            구가 ★을 지나요!
          </Readout>
        )}
      </>
    );
    controls = (
      <div className="flex min-w-0 flex-col gap-3">
        {!lk("r") && <Slider label="반지름 r" value={r} onChange={setR} min={0.5} max={5} step={0.5} tone="gold" />}
        {!lk("C") && (
          <div className="flex min-w-0 flex-wrap gap-3">
            {cmpStep("중심의 x좌표", C[0], set3(setC, 0), "ink")}
            {cmpStep("중심의 y좌표", C[1], set3(setC, 1), "ink")}
            {cmpStep("중심의 z좌표", C[2], set3(setC, 2), "ink")}
          </div>
        )}
      </div>
    );
  }

  return (
    <WidgetFrame
      hint={hint}
      readout={readout}
      controls={
        <div className="flex min-w-0 flex-col gap-3">
          {controls}
          <RotateButtons rotate={orbit.rotate} />
        </div>
      }
    >
      <div ref={wrapRef} className="w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height={H}
          className={`mw-draggable block select-none ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          role="img"
          tabIndex={0}
          aria-label="좌표공간. 끌거나 화살표 키로 돌려요"
          {...orbit.bind}
        >
          {g}
        </svg>
      </div>
    </WidgetFrame>
  );
}
