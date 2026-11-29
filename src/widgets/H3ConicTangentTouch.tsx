"use client";
/**
 * 이차곡선의 접선(고3 기하, 이차곡선): "직선을 밀어 스치는 순간".
 * 고1 원과 직선 레슨과 같은 그림: 직선을 밀면 곡선과 만나는 분홍 점이 2개 → 1개 → 0개로 바뀐다.
 * 직선의 식을 곡선의 식에 넣은 이차방정식의 판별식 D가 0인 순간(두 교점이 한 점으로 겹친 순간)이 접선이다.
 * x²항이 사라지는 직선(포물선의 축과 나란한 직선, 쌍곡선의 점근선과 나란한 직선)은 한 점에서 만나도 뚫고 지나간다.
 *
 * - "slide": 직선 y = mx + k를 슬라이더로 옮기고 기울인다. 대입한 식과 판별식을 보인다.
 * - "point": 곡선 위의 점 T를 옮기며 T에서의 접선과 그 식(곡선의 식에 T의 좌표를 반씩 끼운 꼴)을 본다.
 *
 * params
 * - curve: "parabola"(y² = 4px) | "ellipse"(x²/A + y²/B = 1) | "hyperbola"(x²/A − y²/B = 1). 기본 "ellipse"
 * - p: 포물선. 기본 1
 * - aa, bb: 타원·쌍곡선의 A = a², B = b². 기본 타원 12, 4 / 쌍곡선 1, 3
 * - mode: "slide" | "point". 기본 "slide"
 * - m, k: slide 처음 기울기·y절편. 기본 1, 0
 * - mStep, kStep, mRange, kRange: 슬라이더. 기본 0.5, 0.5, [−3, 3], [−7, 7]
 * - T: point 처음 점(곡선 위의 "좋은 점" 중 가장 가까운 것). 기본 첫 점
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−6, 6, −5, 5]
 * - lock: true | ["m", "k"]
 *
 * onState
 *   slide: { mode, curve, m, k, qa, qb, qc, D, count, tangent, cross }
 *     qa x² + qb x + qc = 0이 대입한 식(정수면 공약수로 나눈 꼴), D = qb² − 4qa·qc,
 *     tangent = 접함(qa ≠ 0, D = 0), cross = x²항이 없어 한 점에서 뚫고 지나감
 *   point: { mode, curve, tx, ty, slope, yInt, xInt }  (없으면 null)
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  ParametricPlot,
  Point,
  Readout,
  Slider,
  Stage,
  WidgetFrame,
  fmtFrac,
  fmtNum,
  gcd,
  isLocked,
  josa,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선을 밀어 스치는 순간: 이차곡선의 접선",
  description: "직선을 밀어 포물선·타원·쌍곡선과 만나는 점의 개수를 세고, 판별식이 0인 순간의 접선과 곡선 위의 점에서의 접선의 식을 알아봐요.",
  strand: "geometry",
  lab: true,
};

type Curve = "parabola" | "ellipse" | "hyperbola";
type Mode = "slide" | "point";
type Params = {
  curve?: Curve;
  p?: number;
  aa?: number;
  bb?: number;
  mode?: Mode;
  m?: number;
  k?: number;
  mStep?: number;
  kStep?: number;
  mRange?: number[];
  kRange?: number[];
  T?: number[];
  view?: number[];
  lock?: boolean | string[];
};

export type H3ConicTangentTouchState = {
  mode: Mode;
  curve: Curve;
  m: number;
  k: number;
  qa: number;
  qb: number;
  qc: number;
  D: number;
  count: number;
  tangent: boolean;
  cross: boolean;
  tx: number;
  ty: number;
  slope: number | null;
  yInt: number | null;
  xInt: number | null;
};

const EPS = 1e-9;
const n2 = (v: number) => fmtNum(v, { digits: 2 });
const clean = (v: number) => Math.round(v * 1e6) / 1e6;
const GOLD = tone("gold").text;
const PURPLE = tone("algebra").text;
const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;
const fr = (v: number) => fmtFrac(clean(v));
const par = (v: number) => (v < 0 ? `(${fr(v)})` : fr(v));

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

type Spec = { curve: Curve; p: number; aa: number; bb: number };

export function curveText({ curve, p, aa, bb }: Spec) {
  if (curve === "parabola") return `y² = ${n2(4 * p)}x`;
  return `x²/${n2(aa)} ${curve === "ellipse" ? "+" : "−"} y²/${n2(bb)} = 1`;
}

/** 곡선 그리기 */
function CurveDraw({ spec, xMax, yMax }: { spec: Spec; xMax: number; yMax: number }) {
  const { curve, p, aa, bb } = spec;
  const a = Math.sqrt(aa);
  const b = Math.sqrt(bb);
  if (curve === "ellipse") return <ParametricPlot xy={(t) => [a * Math.cos(t), b * Math.sin(t)]} t={[0, 2 * Math.PI]} tone="geometry" weight={3} />;
  if (curve === "parabola") {
    const W = yMax + 2;
    return (
      <Clip>
        <ParametricPlot xy={(w) => [(w * w) / (4 * p), w]} t={[-W, W]} samples={300} tone="geometry" weight={3} />
      </Clip>
    );
  }
  const T = Math.acosh(Math.max(1, (xMax + 2) / a));
  return (
    <Clip>
      <ParametricPlot xy={(t) => [a * Math.cosh(t), b * Math.sinh(t)]} t={[-T, T]} samples={300} tone="geometry" weight={3} />
      <ParametricPlot xy={(t) => [-a * Math.cosh(t), b * Math.sinh(t)]} t={[-T, T]} samples={300} tone="geometry" weight={3} />
    </Clip>
  );
}

/** y = mx + k를 곡선에 넣은 x의 이차식 계수 */
function substitute({ curve, p, aa, bb }: Spec, m: number, k: number): [number, number, number] {
  if (curve === "parabola") return [m * m, 2 * m * k - 4 * p, k * k];
  if (curve === "ellipse") return [bb + aa * m * m, 2 * aa * m * k, aa * (k * k - bb)];
  return [bb - aa * m * m, -2 * aa * m * k, -aa * (k * k + bb)];
}

/** 정수 계수면 공약수로 나누고, 이차항이 음수면 −1을 곱해 보기 좋게 */
function tidy([A, B, C]: [number, number, number]): [number, number, number] {
  const ints = [A, B, C].every((v) => Math.abs(v - Math.round(v)) < 1e-9);
  let r: [number, number, number] = [clean(A), clean(B), clean(C)];
  if (ints) {
    const g = [A, B, C].map((v) => Math.abs(Math.round(v))).filter((v) => v > 0).reduce((x, y) => gcd(x, y), 0) || 1;
    r = [Math.round(A) / g, Math.round(B) / g, Math.round(C) / g];
  }
  const lead = Math.abs(r[0]) > EPS ? r[0] : r[1];
  if (lead < 0) r = [-r[0] || 0, -r[1] || 0, -r[2] || 0];
  return r;
}

function quadText(A: number, B: number, C: number) {
  const parts: string[] = [];
  const push = (c: number, v: string) => {
    if (Math.abs(c) < EPS) return;
    const abs = Math.abs(c);
    const body = v && Math.abs(abs - 1) < EPS ? v : `${n2(abs)}${v}`;
    if (!parts.length) parts.push(c < 0 ? `−${body}` : body);
    else parts.push(`${c < 0 ? "−" : "+"} ${body}`);
  };
  push(A, "x²");
  push(B, "x");
  push(C, "");
  return `${parts.join(" ") || "0"} = 0`;
}

function lineText(m: number, k: number) {
  const mf = fr(m);
  const mx = m === 0 ? "" : m === 1 ? "x" : m === -1 ? "−x" : mf.includes("/") ? (m < 0 ? `−(${fr(-m)})x` : `(${mf})x`) : `${mf}x`;
  if (!mx) return `y = ${fr(k)}`;
  if (Math.abs(k) < EPS) return `y = ${mx}`;
  return `y = ${mx} ${k > 0 ? "+" : "−"} ${fr(Math.abs(k))}`;
}

export default function H3ConicTangentTouch({ params, onState }: WidgetProps<Params, H3ConicTangentTouchState>) {
  const p = withDefaults(params, {
    curve: "ellipse" as string,
    p: 1,
    aa: undefined as number | undefined,
    bb: undefined as number | undefined,
    mode: "slide" as string,
    m: 1,
    k: 0,
    mStep: 0.5,
    kStep: 0.5,
    mRange: [-3, 3] as number[],
    kRange: [-7, 7] as number[],
    T: undefined as number[] | undefined,
    view: [-6, 6, -5, 5] as number[],
    lock: false as boolean | string[],
  });
  const curve: Curve = p.curve === "parabola" || p.curve === "hyperbola" ? p.curve : "ellipse";
  const spec: Spec = {
    curve,
    p: Math.abs(p.p) > EPS ? p.p : 1,
    aa: typeof p.aa === "number" && p.aa > 0 ? p.aa : curve === "hyperbola" ? 1 : 12,
    bb: typeof p.bb === "number" && p.bb > 0 ? p.bb : curve === "hyperbola" ? 3 : 4,
  };
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : [-6, 6, -5, 5];
  if (p.mode === "point") {
    const T0 = Array.isArray(p.T) && p.T.length === 2 ? ([p.T[0], p.T[1]] as Vec2) : null;
    return <PointMode spec={spec} T0={T0} view={view} onState={onState} />;
  }
  return (
    <Slide
      spec={spec}
      m0={p.m}
      k0={p.k}
      mStep={p.mStep}
      kStep={p.kStep}
      mR={Array.isArray(p.mRange) && p.mRange.length === 2 ? p.mRange : [-3, 3]}
      kR={Array.isArray(p.kRange) && p.kRange.length === 2 ? p.kRange : [-7, 7]}
      view={view}
      lock={p.lock}
      onState={onState}
    />
  );
}

type Report = WidgetProps<Params, H3ConicTangentTouchState>["onState"];

const COUNT_TEXT = ["만나지 않아요", "한 점에서 접해요", "서로 다른 두 점에서 만나요"];

/* ───────── slide ───────── */
function Slide({
  spec,
  m0,
  k0,
  mStep,
  kStep,
  mR,
  kR,
  view,
  lock,
  onState,
}: {
  spec: Spec;
  m0: number;
  k0: number;
  mStep: number;
  kStep: number;
  mR: number[];
  kR: number[];
  view: number[];
  lock: boolean | string[];
  onState: Report;
}) {
  const [m, setM] = useState(m0);
  const [k, setK] = useState(k0);
  const raw = substitute(spec, m, k);
  const [qa, qb, qc] = tidy(raw);
  const quad = Math.abs(qa) > EPS;
  const D = quad ? qb * qb - 4 * qa * qc : 0;
  let xs: number[] = [];
  let cross = false;
  if (quad) {
    // 판별은 원래 계수로(정리 전후 부호는 같다)
    const [A, B, C] = raw;
    const DD = B * B - 4 * A * C;
    const tol = 1e-7 * Math.max(1, B * B, Math.abs(4 * A * C));
    if (DD > tol) xs = [(-B - Math.sqrt(DD)) / (2 * A), (-B + Math.sqrt(DD)) / (2 * A)];
    else if (DD >= -tol) xs = [-B / (2 * A)];
  } else if (Math.abs(qb) > EPS) {
    xs = [-qc / qb];
    cross = true;
  }
  const count = xs.length;
  const tangent = quad && count === 1;
  useReportState(onState, {
    mode: "slide",
    curve: spec.curve,
    m,
    k,
    qa,
    qb,
    qc,
    D: clean(D),
    count,
    tangent,
    cross,
    tx: 0,
    ty: 0,
    slope: m,
    yInt: k,
    xInt: null,
  });
  const [xMin, xMax, yMin, yMax] = view;
  const lineTone = "function";
  const status = cross ? "한 점에서 만나지만 뚫고 지나가요(접선이 아니에요)" : COUNT_TEXT[count];
  const dText = quad ? `${n2(clean(D))} ${D > EPS ? "> 0" : D < -EPS ? "< 0" : "= 0"}` : "x²항이 없어요(일차방정식)";
  return (
    <WidgetFrame
      hint="슬라이더로 직선을 밀고 기울여 보세요"
      readout={
        <>
          <Readout label="곡선" tone="geometry">{curveText(spec)}</Readout>
          <Readout label="직선" tone={tangent ? "good" : lineTone}>{lineText(m, k)}</Readout>
          <Readout label="대입한 식" tone="ink">{quadText(qa, qb, qc)}</Readout>
          <Readout label="판별식 D" tone={tangent ? "good" : "ink"} emphasis={tangent}>{dText}</Readout>
          <Readout label="만나는 점" tone={tangent ? "good" : cross ? "bad" : "data"}>{`${count}개 · ${status}`}</Readout>
        </>
      }
      controls={
        <>
          {!isLocked(lock, "k") && <Slider label="k (직선을 위아래로)" value={k} onChange={setK} min={kR[0]} max={kR[1]} step={kStep} tone="brand" />}
          {!isLocked(lock, "m") && <Slider label="m (기울기)" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mStep} tone="brand" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`${josa(curveText(spec), "과/와")} 직선 ${lineText(m, k)}. 만나는 점 ${count}개`}>
        <CurveDraw spec={spec} xMax={Math.max(-xMin, xMax)} yMax={Math.max(-yMin, yMax)} />
        <Line from={[0, k]} to={[1, m + k]} tone={lineTone} weight={tangent ? 3.5 : 2.5} />
        {xs.map((x) => (
          <Point key={x} x={x} y={m * x + k} tone={tangent ? "good" : "data"} radius={6} />
        ))}
      </Stage>
      <p className="px-2 pt-1 text-xs text-ink-soft">
        대입한 식은 직선의 식 <V>y</V> = <V>mx</V> + <V>k</V>를 곡선의 식에 넣고 정리한 <V>x</V>의 방정식이에요. 실근이 분홍 점의 <V>x</V>좌표예요. 식은 공통인 수로 나눈 꼴이라 <V>D</V>의 크기는 손으로 푼 것과 달라도 부호는 같아요.
      </p>
    </WidgetFrame>
  );
}

/* ───────── point ───────── */

/** 곡선 위의 "좋은 점"(분모가 작은 유리수 좌표). 곡선을 따라가는 순서로 */
function nicePoints({ curve, p, aa, bb }: Spec, view: number[]): Vec2[] {
  const [xMin, xMax, yMin, yMax] = view;
  const inV = (q: Vec2) => q[0] >= xMin && q[0] <= xMax && q[1] >= yMin && q[1] <= yMax;
  if (curve === "parabola") {
    const pts: Vec2[] = [];
    for (let y = Math.ceil(yMin); y <= yMax; y++) {
      const q: Vec2 = [(y * y) / (4 * p), y];
      if (inV(q)) pts.push(q);
    }
    return pts;
  }
  const isNice = (v: number) => [1, 2, 3, 4, 5].some((d) => Math.abs(v * d - Math.round(v * d)) < 1e-9);
  const found: Vec2[] = [];
  for (let i = Math.ceil(xMin * 4); i <= xMax * 4; i++) {
    const x = i / 4;
    const y2 = curve === "ellipse" ? bb * (1 - (x * x) / aa) : bb * ((x * x) / aa - 1);
    if (y2 < -1e-12) continue;
    const y = Math.sqrt(Math.max(0, y2));
    if (!isNice(y)) continue;
    for (const q of y < 1e-12 ? [[x, 0] as Vec2] : [[x, y] as Vec2, [x, -y] as Vec2]) if (inV(q)) found.push(q);
  }
  if (curve === "ellipse") return found.sort((P, Q) => Math.atan2(P[1], P[0]) - Math.atan2(Q[1], Q[0]));
  // 쌍곡선: 오른쪽 갈래 아래→위, 그다음 왼쪽 갈래 위→아래
  const R = found.filter((q) => q[0] > 0).sort((P, Q) => P[1] - Q[1]);
  const L = found.filter((q) => q[0] < 0).sort((P, Q) => Q[1] - P[1]);
  return [...R, ...L];
}

/** T(x₁, y₁)에서의 접선 ax + by = c */
function tangentAt({ curve, p, aa, bb }: Spec, [x1, y1]: Vec2): [number, number, number] {
  if (curve === "parabola") return [-2 * p, y1, 2 * p * x1]; // y₁y = 2p(x + x₁)
  if (curve === "ellipse") return [x1 / aa, y1 / bb, 1];
  return [x1 / aa, -y1 / bb, 1];
}

function PointMode({ spec, T0, view, onState }: { spec: Spec; T0: Vec2 | null; view: number[]; onState: Report }) {
  const pts = nicePoints(spec, view);
  const nearest = (q: Vec2) => {
    let best = 0;
    let bd = Infinity;
    pts.forEach((r, i) => {
      const d = (r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };
  const [T, setT] = useState<Vec2>(pts.length ? pts[nearest(T0 ?? pts[0])] : [0, 0]);
  const constrain: Constraint = Object.assign((q: Vec2) => pts[nearest(q)], {
    along: (q: Vec2, d: 1 | -1) => pts[(nearest(q) + d + pts.length) % pts.length],
  });
  const [x1, y1] = T;
  const [la, lb, lc] = tangentAt(spec, T);
  const slope = Math.abs(lb) < EPS ? null : -la / lb;
  const yInt = Math.abs(lb) < EPS ? null : lc / lb;
  const xInt = Math.abs(la) < EPS ? null : lc / la;
  useReportState(onState, {
    mode: "point",
    curve: spec.curve,
    m: 0,
    k: 0,
    qa: 0,
    qb: 0,
    qc: 0,
    D: 0,
    count: 1,
    tangent: true,
    cross: false,
    tx: clean(x1),
    ty: clean(y1),
    slope: slope === null ? null : clean(slope),
    yInt: yInt === null ? null : clean(yInt),
    xInt: xInt === null ? null : clean(xInt),
  });
  // 접선 위의 두 점
  const dir: Vec2 = [lb, -la];
  const [xMin, xMax, yMin, yMax] = view;
  const X = <span className={`font-bold ${GOLD}`}>{par(x1)}</span>;
  const Y = <span className={`font-bold ${PURPLE}`}>{par(y1)}</span>;
  const { curve, p, aa, bb } = spec;
  const formula =
    curve === "parabola" ? (
      <>
        {Y}·<V>y</V> = {n2(2 * p)}(<V>x</V> + {X})
      </>
    ) : (
      <>
        {X}·<V>x</V>/{n2(aa)} {curve === "ellipse" ? "+" : "−"} {Y}·<V>y</V>/{n2(bb)} = 1
      </>
    );
  const simple = slope === null ? `x = ${fr(lc / la)}` : lineText(clean(slope), clean(yInt ?? 0));
  return (
    <WidgetFrame
      hint="점 T를 곡선을 따라 옮겨 보세요"
      readout={
        <>
          <Readout label="곡선" tone="geometry">{curveText(spec)}</Readout>
          <Readout label="T" tone="ink">
            ({X}, {Y})
          </Readout>
          <Readout label="접선(끼워 넣은 꼴)" tone="ink" emphasis>
            <span className="whitespace-nowrap">{formula}</span>
          </Readout>
          <Readout label="정리하면" tone="good">{simple}</Readout>
          <Readout label="기울기" tone="brand">{slope === null ? "없음(세로)" : fr(slope)}</Readout>
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`${curveText(spec)} 위의 점 T(${n2(x1)}, ${n2(y1)})에서의 접선 ${simple}`}>
        <CurveDraw spec={spec} xMax={Math.max(-xMin, xMax)} yMax={Math.max(-yMin, yMax)} />
        <Line from={T} to={[x1 + dir[0], y1 + dir[1]]} tone="function" weight={3} />
        {pts.map((q) => (
          <Point key={`${q[0]},${q[1]}`} x={q[0]} y={q[1]} tone="faint" radius={3} />
        ))}
        <DragPoint
          x={x1}
          y={y1}
          onChange={setT}
          constrain={constrain}
          label="곡선 위의 점 T"
          tone="geometry"
          bubble={(q) => `T(${fr(q[0])}, ${fr(q[1])})`}
          valueText={(q) => `T(${fr(q[0])}, ${fr(q[1])})`}
        />
        <Label x={x1} y={y1} place={x1 >= 0 ? (y1 >= 0 ? "ne" : "se") : y1 >= 0 ? "nw" : "sw"} gap={14} weight="bold">T</Label>
      </Stage>
      <p className="px-2 pt-1 text-xs text-ink-soft">
        {curve === "parabola" ? (
          <>
            곡선의 식에서 <V>y</V>² 자리에 <span className={PURPLE}>y₁</span>·<V>y</V>, <V>x</V> 자리에 (<V>x</V> + <span className={GOLD}>x₁</span>)/2를 넣었어요.
          </>
        ) : (
          <>
            곡선의 식에서 <V>x</V>² 자리에 <span className={GOLD}>x₁</span>·<V>x</V>, <V>y</V>² 자리에 <span className={PURPLE}>y₁</span>·<V>y</V>를 넣었어요.
          </>
        )}
      </p>
    </WidgetFrame>
  );
}
