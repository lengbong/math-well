"use client";
/**
 * 원과 직선의 위치 관계(고1 공통수학2, 원의 방정식): "중심에서 직선까지의 틈".
 * 레슨 내내 같은 그림: 중심에서 직선에 내린 파란 수선(거리 d)과, 같은 방향의 초록 반지름 r을 겹쳐 잰다.
 * 파란 d가 초록 r보다 짧으면 직선이 원을 뚫고(두 점), 같으면 스치고(한 점, 접선), 길면 닿지 않는다(0개).
 *
 * - "slide": 직선 y = mx + k를 슬라이더로 옮기고 기울인다. quad=true면 아래에
 *   "직선의 식을 원의 식에 대입한 이차식"의 그래프(포물선)를 같은 x 눈금으로 그린다.
 *   그 포물선이 x축과 만나는 점 = 원과 직선이 만나는 점의 x좌표, 꼭짓점의 높이 = d² − r².
 * - "tangent": 원 위의 점 T를 옮기며 T에서의 접선(반지름 OT에 수직)과 그 식 x₁x + y₁y = r²을 본다.
 *
 * params
 * - mode: "slide" | "tangent". 기본 "slide"
 * - center: 중심 [a, b](slide만). 기본 [0, 0]
 * - rr: 반지름의 제곱 r². 기본 slide 9, tangent 25
 * - m, k: slide 직선의 처음 기울기·y절편. 기본 0, 1
 * - mStep, kStep: 슬라이더 간격. 기본 1, 0.5
 * - mRange, kRange: [min, max]. 기본 [−3, 3], [−8, 8]
 * - quad: 대입한 이차식 그래프를 보일지. 기본 false
 * - T: tangent 점 T의 처음 자리(원 위의 점). 기본 [5, 0]이 원 위에 없으면 (r, 0)
 * - view: [xMin, xMax, yMin, yMax]. 기본 slide [−8, 8, −5, 5] / tangent [−7, 7, −7, 7]
 * - lock: true | ["m", "k"]
 *
 * onState
 *   slide:   { mode, a, b, rr, m, k, d2, count, tangent, A, B, C, D }  (A x² + B x + C = 0이 대입한 식, D = B² − 4AC)
 *   tangent: { mode, rr, tx, ty, slopeR, slopeT }  (기울기가 없으면 null)
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  FunctionPlot,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  WidgetFrame,
  fmtFrac,
  fmtNum,
  isLocked,
  tone,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "중심에서 직선까지의 틈",
  description: "중심에서 직선까지의 거리 d와 반지름 r을 겹쳐 재며 원과 직선이 만나는 점의 개수를 알아보고, 대입한 이차식의 그래프와 접선의 식을 봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "slide" | "tangent";

type Params = {
  mode?: Mode;
  center?: number[];
  rr?: number;
  m?: number;
  k?: number;
  mStep?: number;
  kStep?: number;
  mRange?: number[];
  kRange?: number[];
  quad?: boolean;
  T?: number[];
  view?: number[];
  lock?: boolean | string[];
};

export type CircleMeetGapState = {
  mode: Mode;
  a: number;
  b: number;
  rr: number;
  m: number;
  k: number;
  d2: number;
  count: number;
  tangent: boolean;
  A: number;
  B: number;
  C: number;
  D: number;
  tx: number;
  ty: number;
  slopeR: number | null;
  slopeT: number | null;
};

const EPS = 1e-9;
const n = (v: number) => fmtNum(v, { digits: 2 });
const GOLD = tone("gold").text;
const PURPLE = tone("algebra").text;
const GREEN = tone("geometry").text;
/** r² → r 글자: 9 → "3", 5 → "√5" */
const rootText = (sq: number) => {
  const s = Math.sqrt(sq);
  return Math.abs(s - Math.round(s)) < 1e-9 ? n(Math.round(s)) : `√${n(sq)}`;
};
const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;

/** y = mx + k 글자 */
function lineText(m: number, k: number) {
  const mx = m === 0 ? "" : m === 1 ? "x" : m === -1 ? "−x" : `${n(m)}x`;
  if (!mx) return `y = ${n(k)}`;
  if (k === 0) return `y = ${mx}`;
  return `y = ${mx} ${k > 0 ? "+" : "−"} ${n(Math.abs(k))}`;
}
/** Ax² + Bx + C 글자(= 0까지) */
function quadText(A: number, B: number, C: number) {
  const parts: string[] = [];
  const push = (c: number, v: string) => {
    if (Math.abs(c) < EPS) return;
    const abs = Math.abs(c);
    const body = v && Math.abs(abs - 1) < EPS ? v : `${n(abs)}${v}`;
    if (!parts.length) parts.push(c < 0 ? `−${body}` : body);
    else parts.push(`${c < 0 ? "−" : "+"} ${body}`);
  };
  push(A, "x²");
  push(B, "x");
  push(C, "");
  return `${parts.join(" ") || "0"} = 0`;
}

const COUNT_TEXT = ["만나지 않아요", "한 점에서 만나요 · 접해요", "서로 다른 두 점에서 만나요"];

export default function CircleMeetGap({ params, onState }: WidgetProps<Params, CircleMeetGapState>) {
  const p = withDefaults(params, {
    mode: "slide" as string,
    center: [0, 0] as number[],
    rr: undefined as number | undefined,
    m: 0,
    k: 1,
    mStep: 1,
    kStep: 0.5,
    mRange: [-3, 3] as number[],
    kRange: [-8, 8] as number[],
    quad: false,
    T: undefined as number[] | undefined,
    view: undefined as number[] | undefined,
    lock: false as boolean | string[],
  });
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : null;
  if (p.mode === "tangent") {
    const rr = typeof p.rr === "number" && p.rr > 0 ? p.rr : 25;
    const T0 = Array.isArray(p.T) && p.T.length === 2 ? ([p.T[0], p.T[1]] as Vec2) : null;
    return <Tangent rr={rr} T0={T0} view={view ?? [-7, 7, -7, 7]} onState={onState} />;
  }
  const rr = typeof p.rr === "number" && p.rr > 0 ? p.rr : 9;
  const c: Vec2 = Array.isArray(p.center) && p.center.length === 2 ? [p.center[0], p.center[1]] : [0, 0];
  const mR = Array.isArray(p.mRange) && p.mRange.length === 2 ? p.mRange : [-3, 3];
  const kR = Array.isArray(p.kRange) && p.kRange.length === 2 ? p.kRange : [-8, 8];
  return (
    <Slide
      c={c}
      rr={rr}
      m0={p.m}
      k0={p.k}
      mStep={p.mStep}
      kStep={p.kStep}
      mR={mR}
      kR={kR}
      quad={p.quad}
      view={view ?? [-8, 8, -5, 5]}
      lock={p.lock}
      onState={onState}
    />
  );
}

type Report = WidgetProps<Params, CircleMeetGapState>["onState"];

/* ───────── slide: 직선을 옮기며 만나는 점 세기 ───────── */
function Slide({
  c,
  rr,
  m0,
  k0,
  mStep,
  kStep,
  mR,
  kR,
  quad,
  view,
  lock,
  onState,
}: {
  c: Vec2;
  rr: number;
  m0: number;
  k0: number;
  mStep: number;
  kStep: number;
  mR: number[];
  kR: number[];
  quad: boolean;
  view: number[];
  lock: boolean | string[];
  onState: Report;
}) {
  const [m, setM] = useState(m0);
  const [k, setK] = useState(k0);
  const [a, b] = c;
  const r = Math.sqrt(rr);
  // 직선 위의 점 (x, mx + k)를 원의 식 (x − a)² + (y − b)² = r²에 대입: A x² + B x + C = 0
  const A = 1 + m * m;
  const B = 2 * (m * (k - b) - a);
  const C = a * a + (k - b) * (k - b) - rr;
  const D = B * B - 4 * A * C;
  const count = D > EPS ? 2 : D < -EPS ? 0 : 1;
  // 중심에서 직선 mx − y + k = 0 까지의 거리
  const num = m * a - b + k;
  const d2 = (num * num) / A;
  const d = Math.sqrt(d2);
  // 수선의 발 H
  const H: Vec2 = [a - (m * num) / A, b + num / A];
  // 반지름: 중심에서 H 쪽으로(H가 중심이면 직선에 수직인 위쪽)
  const ux = d > EPS ? (H[0] - a) / d : -m / Math.sqrt(A);
  const uy = d > EPS ? (H[1] - b) / d : 1 / Math.sqrt(A);
  const Rend: Vec2 = [a + ux * r, b + uy * r];
  const xs = count === 2 ? [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)] : count === 1 ? [-B / (2 * A)] : [];
  useReportState(onState, {
    mode: "slide",
    a,
    b,
    rr,
    m,
    k,
    d2: Math.round(d2 * 1e6) / 1e6,
    count,
    tangent: count === 1,
    A,
    B,
    C,
    D: Math.round(D * 1e6) / 1e6,
    tx: 0,
    ty: 0,
    slopeR: null,
    slopeT: null,
  });
  const [xMin, xMax, yMin, yMax] = view;
  const cmp = count === 2 ? "d < r" : count === 1 ? "d = r" : "d > r";
  const lineTone = count === 1 ? "good" : "brand";
  const fmin = d2 - rr; // 대입한 식(= 거리² − r²)의 가장 낮은 값
  const qTop = Math.max(rr + 2, 10);
  return (
    <WidgetFrame
      hint="슬라이더로 직선을 옮기고 기울여 보세요"
      readout={
        <>
          <Readout label="직선" tone={lineTone}>{lineText(m, k)}</Readout>
          <Readout label="파란 틈 d" tone="function">{n(d)}</Readout>
          <Readout label="초록 반지름 r" tone="geometry">{rootText(rr)}</Readout>
          <Readout label="비교" tone={count === 1 ? "good" : "ink"} emphasis={count === 1}>{cmp}</Readout>
          <Readout label="만나는 점" tone={count === 1 ? "good" : "data"}>{`${count}개 · ${COUNT_TEXT[count]}`}</Readout>
          {quad && (
            <>
              <Readout label="대입한 식" tone="ink">{quadText(A, B, C)}</Readout>
              <Readout label="판별식 D" tone={count === 1 ? "good" : "ink"}>
                {`${n(D)} ${D > EPS ? "> 0" : D < -EPS ? "< 0" : "= 0"}`}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(lock, "k") && <Slider label="k (직선을 위아래로)" value={k} onChange={setK} min={kR[0]} max={kR[1]} step={kStep} tone="brand" />}
          {!isLocked(lock, "m") && <Slider label="m (기울기)" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mStep} tone="brand" marks />}
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        grid
        axes
        maxHeight={620}
        label={`반지름 ${rootText(rr)}인 원과 직선 ${lineText(m, k)}. 중심에서 직선까지 거리 ${n(d)}, 만나는 점 ${count}개`}
      >
        <Circle center={c} r={r} tone="ink" weight={2.5} fill fillTone="geometry" fillOpacity={0.07} />
        <Line from={[0, k]} to={[1, m + k]} tone={lineTone} weight={2.5} />
        <Segment from={c} to={Rend} tone="geometry" weight={6} opacity={0.55} />
        {d > 0.05 && (
          <>
            <Segment from={c} to={H} tone="function" weight={3} dashed />
            <AngleMark vertex={H} a={c} b={[H[0] + 1, H[1] + m]} radius={11} tone="function" right />
            <Point x={H[0]} y={H[1]} tone="function" radius={4} />
            <Label x={(a + H[0]) / 2} y={(b + H[1]) / 2} place={m >= 0 ? "se" : "sw"} tone="function" weight="bold" size={15}>d</Label>
          </>
        )}
        <Label x={Rend[0]} y={Rend[1]} place={uy >= 0 ? "ne" : "se"} tone="geometry" weight="bold" size={15}>r</Label>
        {xs.map((x) => (
          <Point key={x} x={x} y={m * x + k} tone={count === 1 ? "good" : "data"} radius={6} />
        ))}
        <Point x={a} y={b} radius={5} />
        <Label x={a} y={b} place="sw" weight="bold">{a === 0 && b === 0 ? "O" : "C"}</Label>
      </Stage>
      {quad && (
        <div className="mt-1 border-t border-dashed border-line pt-1">
          <p className="px-2 text-xs text-ink-soft">
            아래: 직선의 식을 원의 식에 넣어 만든 <V>x</V>의 이차식 그래프. 분홍 점이 위 그림의 교점과 같은 <V>x</V>에 있어요.
          </p>
          <Stage
            xMin={xMin}
            xMax={xMax}
            yMin={-rr - 2}
            yMax={qTop}
            aspect={0.4}
            grid={{ step: [1, Math.max(1, Math.round(rr / 3))] }}
            axes={{ show: "x" }}
            label={`대입한 이차식 ${quadText(A, B, C)}의 그래프. 꼭짓점의 높이 ${n(fmin)}, x축과 만나는 점 ${count}개`}
          >
            <FunctionPlot f={(x) => A * x * x + B * x + C} tone="function" />
            {xs.map((x) => (
              <Segment key={x} from={[x, 0]} to={[x, qTop]} tone={count === 1 ? "good" : "data"} weight={1.5} dashed />
            ))}
            {xs.map((x) => (
              <Point key={`z${x}`} x={x} y={0} tone={count === 1 ? "good" : "data"} radius={6} />
            ))}
            {fmin > qTop && (
              <Label x={(xMin + xMax) / 2} y={qTop} place="s" tone="function">
                포물선이 x축보다 한참 위에 있어요
              </Label>
            )}
          </Stage>
        </div>
      )}
    </WidgetFrame>
  );
}

/* ───────── tangent: 원 위의 점에서의 접선 ───────── */

/** 원 위의 "좋은" 점들: 격자점이 8개 이상이면 격자점, 아니면 15°마다 */
function circlePoints(rr: number): Vec2[] {
  const r = Math.sqrt(rr);
  const pts: Vec2[] = [];
  const R = Math.floor(r);
  for (let x = -R; x <= R; x++) {
    const y2 = rr - x * x;
    const y = Math.round(Math.sqrt(y2));
    if (y * y === y2) {
      pts.push([x, y]);
      if (y !== 0) pts.push([x, -y]);
    }
  }
  if (pts.length >= 8) return pts.sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
  return Array.from({ length: 24 }, (_, i) => [r * Math.cos((i * Math.PI) / 12), r * Math.sin((i * Math.PI) / 12)] as Vec2);
}

function Tangent({ rr, T0, view, onState }: { rr: number; T0: Vec2 | null; view: number[]; onState: Report }) {
  const pts = circlePoints(rr);
  const nearest = (p: Vec2) => {
    let best = 0;
    let bd = Infinity;
    pts.forEach((q, i) => {
      const dd = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    });
    return best;
  };
  const start = T0 && Math.abs(T0[0] ** 2 + T0[1] ** 2 - rr) < 1e-6 ? T0 : pts[nearest([Math.sqrt(rr), 0])];
  const [T, setT] = useState<Vec2>(start);
  const constrain: Constraint = Object.assign((p: Vec2) => {
    // 원 둘레 쪽으로 보고 가장 가까운 좋은 점에 붙인다
    const ang = Math.atan2(p[1], p[0]);
    const q: Vec2 = [Math.sqrt(rr) * Math.cos(ang), Math.sqrt(rr) * Math.sin(ang)];
    return pts[nearest(q)];
  }, {
    along: (p: Vec2, dir: 1 | -1) => pts[(nearest(p) + dir + pts.length) % pts.length],
  });
  const [x1, y1] = T;
  const clean = (v: number) => Math.round(v * 1e6) / 1e6;
  const slopeR = Math.abs(x1) < EPS ? null : clean(y1 / x1);
  const slopeT = Math.abs(y1) < EPS ? null : clean(-x1 / y1);
  // 글자로 보일 때는 반올림 전 값을 써야 4/3 같은 분수가 "1.333"으로 바뀌지 않는다
  const rawR = Math.abs(x1) < EPS ? null : y1 / x1;
  const rawT = Math.abs(y1) < EPS ? null : -x1 / y1;
  useReportState(onState, { mode: "tangent", a: 0, b: 0, rr, m: 0, k: 0, d2: rr, count: 1, tangent: true, A: 0, B: 0, C: 0, D: 0, tx: clean(x1), ty: clean(y1), slopeR, slopeT });
  const [xMin, xMax, yMin, yMax] = view;
  const lattice = pts.every((q) => Number.isInteger(q[0]) && Number.isInteger(q[1]));
  const sl = (s: number | null) => (s === null ? "없음(세로)" : fmtFrac(s));
  const dir: Vec2 = [-y1, x1];
  return (
    <WidgetFrame
      hint="점 T를 원을 따라 옮겨 보세요"
      readout={
        <>
          <Readout label="T" tone="ink">
            (<span className={GOLD}>{n(x1)}</span>, <span className={PURPLE}>{n(y1)}</span>)
          </Readout>
          <Readout label="초록 반지름 OT의 기울기" tone="geometry">{sl(rawR)}</Readout>
          <Readout label="접선의 기울기" tone="brand">{sl(rawT)}</Readout>
          {rawR !== null && rawT !== null && (
            <Readout label="두 기울기의 곱" tone="good" emphasis>{`${rawR < 0 ? `(${fmtFrac(rawR)})` : fmtFrac(rawR)} × ${rawT < 0 ? `(${fmtFrac(rawT)})` : fmtFrac(rawT)} = ${n(rawR * rawT)}`}</Readout>
          )}
          {lattice && (
            <Readout label="접선의 식" tone="ink" emphasis>
              <span className="whitespace-nowrap">
                <span className={`font-bold ${GOLD}`}>{n(x1)}</span>
                <V>x</V> + <span className={`font-bold ${PURPLE}`}>{y1 < 0 ? `(${n(y1)})` : n(y1)}</span>
                <V>y</V> = <span className={`font-bold ${GREEN}`}>{n(rr)}</span>
              </span>
            </Readout>
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`반지름 ${rootText(rr)}인 원 위의 점 T(${n(x1)}, ${n(y1)})에서 그은 접선`}>
        <Circle center={[0, 0]} r={Math.sqrt(rr)} tone="ink" weight={2.5} fill fillTone="geometry" fillOpacity={0.07} />
        <Line from={T} to={[x1 + dir[0], y1 + dir[1]]} tone="brand" weight={3} />
        <Segment from={[0, 0]} to={T} tone="geometry" weight={4} />
        <AngleMark vertex={T} a={[0, 0]} b={[x1 + dir[0], y1 + dir[1]]} radius={13} tone="good" right />
        {x1 !== 0 && <Segment from={[0, y1]} to={T} tone="gold" weight={1.5} dashed />}
        {y1 !== 0 && <Segment from={[x1, 0]} to={T} tone="algebra" weight={1.5} dashed />}
        <Point x={0} y={0} radius={5} />
        <Label x={0} y={0} place="sw" weight="bold">O</Label>
        <DragPoint
          x={x1}
          y={y1}
          onChange={setT}
          constrain={constrain}
          label="원 위의 점 T"
          tone="geometry"
          bubble={(q) => `T(${n(q[0])}, ${n(q[1])})`}
          valueText={(q) => `T(${n(q[0])}, ${n(q[1])})`}
        />
        <Label x={x1} y={y1} place={x1 >= 0 ? (y1 >= 0 ? "ne" : "se") : y1 >= 0 ? "nw" : "sw"} gap={14} weight="bold">T</Label>
      </Stage>
    </WidgetFrame>
  );
}
