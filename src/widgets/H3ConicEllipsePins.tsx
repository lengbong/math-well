"use client";
/**
 * 타원(고3 기하, 이차곡선): "핀 두 개와 줄 한 가닥".
 * 레슨 내내 같은 그림: 두 초점 F, F′에 핀을 꽂고 길이 2a인 줄의 두 끝을 묶은 뒤, 연필 P로 줄을 팽팽하게 당겨 돈다.
 * 파란 줄 PF + 주황 줄 PF′ = 줄 길이 2a가 늘 일정하다. 아래 막대가 두 줄을 이어 붙여 보여 준다.
 *
 * - "string": 연필 P를 끌면 곡선을 따라 돌며 지나간 자리에 초록 선이 남는다. 줄 길이 2a와 핀 사이 거리 2c를 바꾼다.
 * - "shape": 반지름 같은 두 길이 a(가로), b(세로)를 바꾸며 식 x²/a² + y²/b² = 1과 초점을 본다.
 *   P를 (0, b)에 두면 보이는 직각삼각형(가로 c, 세로 b, 빗변 a)으로 c² = a² − b²을 본다.
 *   circle=true면 원 x² + y² = a²을 흐리게 겹쳐, 원의 높이를 b/a배로 줄이면 타원이 됨을 보인다.
 *
 * params
 * - mode: "string" | "shape". 기본 "string"
 * - a: string은 줄 길이의 절반, shape는 가로 반지름. 기본 5
 * - c: string 핀 위치 (±c, 0). 기본 4
 * - b: shape 세로 반지름. 기본 3
 * - t: 연필 P의 처음 각(도, 15의 배수 추천). 기본 60
 * - circle: shape에서 원을 겹쳐 보일지. 기본 false
 * - strings: shape에서 두 줄을 보일지. 기본 true
 * - abMax: shape a·b 슬라이더 최댓값. 기본 6
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−7, 7, −6, 6]
 * - lock: true | ["a", "c", "b"]
 *
 * onState: { mode, a, b, c, focusAxis, px, py, pf, pf2, sum, traced }
 *   shape에서 a·b는 가로·세로 반지름, c는 중심에서 초점까지(focusAxis = "x" | "y" | "none"(원)),
 *   pf·pf2는 P에서 두 초점까지, traced는 string에서 지나간 둘레의 비율(0~1)
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  Label,
  ParametricPlot,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  WidgetFrame,
  fmtNum,
  isLocked,
  josa,
  tone,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "핀 두 개와 줄 한 가닥: 타원",
  description: "두 핀(초점)에 묶은 줄을 연필로 팽팽하게 당겨 돌면 타원이 그려져요. 두 줄의 길이의 합이 늘 같다는 것과 식 x²/a² + y²/b² = 1을 알아봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "string" | "shape";
type Params = {
  mode?: Mode;
  a?: number;
  b?: number;
  c?: number;
  t?: number;
  circle?: boolean;
  strings?: boolean;
  abMax?: number;
  view?: number[];
  lock?: boolean | string[];
};

export type H3ConicEllipsePinsState = {
  mode: Mode;
  a: number;
  b: number;
  c: number;
  focusAxis: "x" | "y" | "none";
  px: number;
  py: number;
  pf: number;
  pf2: number;
  sum: number;
  traced: number;
};

const BINS = 48;
const STEP = (2 * Math.PI) / BINS;
const n2 = (v: number) => fmtNum(v, { digits: 2 });
const clean = (v: number) => Math.round(v * 1e6) / 1e6;
const BLUE = tone("function").text;
const ORANGE = tone("gold").text;
const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;
/** 제곱근 글자: 16 → "4", 7 → "√7" */
export const rootText = (sq: number) => {
  const r = Math.sqrt(sq);
  return Math.abs(r - Math.round(r)) < 1e-9 ? n2(Math.round(r)) : `√${n2(sq)}`;
};
const sq = (v: number) => n2(clean(v * v));
const wrap = (t: number) => ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
const binOf = (t: number) => Math.round(wrap(t) / STEP) % BINS;

/** 두 줄을 이어 붙인 막대: 파란 PF + 주황 PF′ = 2a */
function StringBar({ pf, pf2, total }: { pf: number; pf2: number; total: number }) {
  const W = 300;
  const k = (W - 20) / Math.max(total, 1e-9);
  const x1 = 10 + pf * k;
  const x2 = 10 + (pf + pf2) * k;
  return (
    <svg viewBox={`0 0 ${W} 50`} width="100%" className="block max-w-md" role="img" aria-label={`파란 줄 ${josa(n2(pf), "과/와")} 주황 줄 ${josa(n2(pf2), "을/를")} 이으면 ${n2(total)}`}>
      <line x1={10} x2={x1} y1={16} y2={16} className={tone("function").stroke} strokeWidth={8} strokeLinecap="butt" />
      <line x1={x1} x2={x2} y1={16} y2={16} className={tone("gold").stroke} strokeWidth={8} strokeLinecap="butt" />
      <line x1={10} x2={10} y1={6} y2={26} className={tone("ink").stroke} strokeWidth={1.5} />
      <line x1={W - 10} x2={W - 10} y1={6} y2={26} className={tone("ink").stroke} strokeWidth={1.5} />
      <text x={W / 2} y={46} textAnchor="middle" fontSize={16} className={tone("algebra").fill}>
        {`줄 길이 2a = ${n2(total)} (늘 같아요)`}
      </text>
    </svg>
  );
}

export default function H3ConicEllipsePins({ params, onState }: WidgetProps<Params, H3ConicEllipsePinsState>) {
  const p = withDefaults(params, {
    mode: "string" as string,
    a: 5,
    b: 3,
    c: 4,
    t: 60,
    circle: false,
    strings: true,
    abMax: 6,
    view: [-7, 7, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : [-7, 7, -6, 6];
  const t0 = (p.t * Math.PI) / 180;
  if (p.mode === "shape")
    return <Shape a0={p.a} b0={p.b} t0={t0} circle={p.circle} strings={p.strings} abMax={p.abMax} view={view} lock={p.lock} onState={onState} />;
  return <StringMode a0={p.a} c0={Math.min(p.c, p.a - 0.5)} t0={t0} view={view} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, H3ConicEllipsePinsState>["onState"];

/** 각 t로 타원 위의 점을 잡는 제약(15° 단위가 아니라 7.5° 단위) */
function angleConstraint(a: number, b: number): Constraint {
  const at = (t: number): Vec2 => [a * Math.cos(t), b * Math.sin(t)];
  const tOf = (q: Vec2) => Math.round(Math.atan2(q[1] / b, q[0] / a) / STEP) * STEP;
  return Object.assign((q: Vec2) => at(tOf(q)), { along: (q: Vec2, d: 1 | -1) => at(tOf(q) + d * STEP) });
}

/* ───────── string: 연필로 줄을 당겨 돌기 ───────── */
function StringMode({ a0, c0, t0, view, lock, onState }: { a0: number; c0: number; t0: number; view: number[]; lock: boolean | string[]; onState: Report }) {
  const [a, setA] = useState(a0);
  const [c, setC] = useState(Math.max(0, c0));
  const [t, setT] = useState(Math.round(t0 / STEP) * STEP);
  const [seen, setSeen] = useState<number[]>([binOf(t0)]);
  const b = Math.sqrt(a * a - c * c);
  const P: Vec2 = [a * Math.cos(t), b * Math.sin(t)];
  const F: Vec2 = [c, 0];
  const F2: Vec2 = [-c, 0];
  const pf = Math.hypot(P[0] - c, P[1]);
  const pf2 = Math.hypot(P[0] + c, P[1]);
  const reset = () => setSeen([binOf(t)]);
  const changeA = (v: number) => {
    const na = v / 2;
    setA(na);
    if (c > na - 0.5) setC(Math.max(0, na - 0.5));
    reset();
  };
  const changeC = (v: number) => {
    setC(Math.min(v / 2, a - 0.5));
    reset();
  };
  const move = (q: Vec2) => {
    const nt = Math.atan2(q[1] / b, q[0] / a);
    // 지나간 칸을 모두 칠한다(짧은 쪽으로)
    const from = binOf(t);
    const to = binOf(nt);
    let diff = (to - from + BINS) % BINS;
    let dir = 1;
    if (diff > BINS / 2) {
      diff = BINS - diff;
      dir = -1;
    }
    const add: number[] = [];
    for (let i = 0; i <= diff; i++) add.push((from + dir * i + BINS) % BINS);
    setSeen((s) => Array.from(new Set([...s, ...add])));
    setT(nt);
  };
  const traced = seen.length / BINS;
  useReportState(onState, {
    mode: "string",
    a,
    b: clean(b),
    c,
    focusAxis: c === 0 ? "none" : "x",
    px: clean(P[0]),
    py: clean(P[1]),
    pf: clean(pf),
    pf2: clean(pf2),
    sum: clean(pf + pf2),
    traced: clean(traced),
  });
  const [xMin, xMax, yMin, yMax] = view;
  return (
    <WidgetFrame
      hint="연필 P를 끌어 줄을 팽팽하게 당긴 채 한 바퀴 돌아보세요"
      readout={
        <>
          <Readout label="파란 줄 PF" tone="function">{n2(pf)}</Readout>
          <Readout label="주황 줄 PF′" tone="gold">{n2(pf2)}</Readout>
          <Readout label="두 줄의 합" tone="algebra" emphasis>
            <span className={BLUE}>{n2(pf)}</span> + <span className={ORANGE}>{n2(pf2)}</span> = {n2(pf + pf2)}
          </Readout>
          <Readout label="그린 둘레" tone="geometry">{`${Math.round(traced * 100)}%`}</Readout>
        </>
      }
      controls={
        <>
          {!isLocked(lock, "a") && <Slider label="줄 길이 2a" value={2 * a} onChange={changeA} min={2} max={12} step={1} tone="algebra" />}
          {!isLocked(lock, "c") && <Slider label="핀 사이 거리 2c" value={2 * c} onChange={changeC} min={0} max={Math.max(0, 2 * a - 1)} step={1} tone="ink" />}
        </>
      }
      footer={<StringBar pf={pf} pf2={pf2} total={2 * a} />}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`핀 F(${n2(c)}, 0)과 F′(${n2(-c)}, 0), 줄 길이 ${n2(2 * a)}. 연필 P(${n2(P[0])}, ${n2(P[1])})`}>
        <ParametricPlot xy={(s) => [a * Math.cos(s), b * Math.sin(s)]} t={[0, 2 * Math.PI]} tone="faint" weight={1} dashed />
        {seen.map((i) => (
          <ParametricPlot key={i} xy={(s) => [a * Math.cos(s), b * Math.sin(s)]} t={[(i - 0.5) * STEP, (i + 0.5) * STEP]} samples={8} tone="geometry" weight={3.5} />
        ))}
        <Segment from={F2} to={P} tone="gold" weight={3} />
        <Segment from={F} to={P} tone="function" weight={3} />
        <Point x={F[0]} y={0} tone="function" radius={6} />
        <Point x={F2[0]} y={0} tone="gold" radius={6} />
        <Label x={F[0]} y={0} place="se" tone="function" weight="bold">F</Label>
        <Label x={F2[0]} y={0} place="sw" tone="gold" weight="bold">F′</Label>
        <DragPoint
          x={P[0]}
          y={P[1]}
          onChange={move}
          constrain={angleConstraint(a, b)}
          label="연필 P"
          tone="brand"
          bubble={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
          valueText={(q) => `P(${n2(q[0])}, ${n2(q[1])}), 그린 둘레 ${Math.round(traced * 100)}%`}
        />
        <Label x={P[0]} y={P[1]} place={P[0] >= 0 ? (P[1] >= 0 ? "ne" : "se") : P[1] >= 0 ? "nw" : "sw"} gap={14} tone="brand" weight="bold">P</Label>
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── shape: 가로·세로 반지름으로 식 보기 ───────── */
function Shape({
  a0,
  b0,
  t0,
  circle,
  strings,
  abMax,
  view,
  lock,
  onState,
}: {
  a0: number;
  b0: number;
  t0: number;
  circle: boolean;
  strings: boolean;
  abMax: number;
  view: number[];
  lock: boolean | string[];
  onState: Report;
}) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [t, setT] = useState(Math.round(t0 / STEP) * STEP);
  const P: Vec2 = [a * Math.cos(t), b * Math.sin(t)];
  const cc = Math.abs(a * a - b * b);
  const c = Math.sqrt(cc);
  const axis: "x" | "y" | "none" = a > b ? "x" : b > a ? "y" : "none";
  const F: Vec2 = axis === "y" ? [0, c] : [c, 0];
  const F2: Vec2 = axis === "y" ? [0, -c] : [-c, 0];
  const pf = Math.hypot(P[0] - F[0], P[1] - F[1]);
  const pf2 = Math.hypot(P[0] - F2[0], P[1] - F2[1]);
  const long = Math.max(a, b);
  useReportState(onState, {
    mode: "shape",
    a,
    b,
    c: clean(c),
    focusAxis: axis,
    px: clean(P[0]),
    py: clean(P[1]),
    pf: clean(pf),
    pf2: clean(pf2),
    sum: clean(pf + pf2),
    traced: 0,
  });
  const [xMin, xMax, yMin, yMax] = view;
  const eq = `x²/${sq(a)} + y²/${sq(b)} = 1`;
  const focusText = axis === "none" ? "중심 하나(원)" : axis === "x" ? `(±${rootText(cc)}, 0)` : `(0, ±${rootText(cc)})`;
  const cRule = axis === "y" ? `c² = b² − a² = ${sq(b)} − ${sq(a)} = ${n2(clean(cc))}` : `c² = a² − b² = ${sq(a)} − ${sq(b)} = ${n2(clean(cc))}`;
  // 직각삼각형: 짧은 쪽 꼭짓점 Q, 중심 O, 초점 F. 빗변 QF = 긴 반지름
  const Q: Vec2 = axis === "y" ? [a, 0] : [0, b];
  const showTri = axis !== "none";
  // 원을 눌러 만드는 화살표(원 위의 점 → 타원 위의 점)
  const squashX = [-0.8, -0.45, 0.45, 0.8].map((f) => f * a);
  return (
    <WidgetFrame
      hint={`${isLocked(lock, "a") ? "b를" : isLocked(lock, "b") ? "a를" : "a와 b를"} 바꿔 보세요${strings ? ". 연필 P도 끌어 보세요" : ""}`}
      readout={
        <>
          <Readout label="식" tone="geometry" emphasis>{eq}</Readout>
          <Readout label="초점" tone="function">{focusText}</Readout>
          <Readout label="c²" tone="data">{axis === "none" ? "0 (두 초점이 겹쳐요)" : cRule}</Readout>
          {strings && (
            <Readout label="PF + PF′" tone="algebra">
              <span className={BLUE}>{n2(pf)}</span> + <span className={ORANGE}>{n2(pf2)}</span> = {n2(pf + pf2)}
            </Readout>
          )}
          {circle && <Readout label="원의 높이를" tone="ink">{`${n2(b)}/${n2(a)} = ${n2(b / a)}배로`}</Readout>}
        </>
      }
      controls={
        <>
          {!isLocked(lock, "a") && <Slider label="a (가로 반지름)" value={a} onChange={setA} min={1} max={abMax} step={0.5} tone="function" />}
          {!isLocked(lock, "b") && <Slider label="b (세로 반지름)" value={b} onChange={setB} min={1} max={abMax} step={0.5} tone="algebra" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`타원 ${eq}. 초점 ${focusText}`}>
        {circle && (
          <>
            <Circle center={[0, 0]} r={a} tone="faint" weight={1.5} dashed />
            {squashX.map((x) => {
              const yc = Math.sqrt(Math.max(0, a * a - x * x));
              return (
                <g key={x}>
                  <Segment from={[x, yc]} to={[x, (yc * b) / a]} tone="soft" weight={1.5} dashed />
                  <Segment from={[x, -yc]} to={[x, (-yc * b) / a]} tone="soft" weight={1.5} dashed />
                </g>
              );
            })}
          </>
        )}
        <ParametricPlot xy={(s) => [a * Math.cos(s), b * Math.sin(s)]} t={[0, 2 * Math.PI]} tone="geometry" weight={3} />
        {showTri && (
          <>
            <Segment from={[0, 0]} to={F} tone="data" weight={4} />
            <Segment from={[0, 0]} to={Q} tone="algebra" weight={4} />
            <Segment from={Q} to={F} tone="function" weight={2} dashed />
            <Label x={F[0] / 2} y={F[1] / 2} place={axis === "y" ? "w" : "s"} tone="data" weight="bold">c</Label>
            <Label x={Q[0] / 2} y={Q[1] / 2} place={axis === "y" ? "s" : "w"} tone="algebra" weight="bold">{axis === "y" ? "a" : "b"}</Label>
            <Label x={(Q[0] + F[0]) / 2} y={(Q[1] + F[1]) / 2} place="ne" tone="function" weight="bold">{axis === "y" ? "b" : "a"}</Label>
          </>
        )}
        {strings && (
          <>
            <Segment from={F2} to={P} tone="gold" weight={2.5} />
            <Segment from={F} to={P} tone="function" weight={2.5} />
          </>
        )}
        <Point x={F[0]} y={F[1]} tone="function" radius={5} />
        {axis !== "none" && <Point x={F2[0]} y={F2[1]} tone="gold" radius={5} />}
        {axis !== "none" && (
          <>
            <Label x={F[0]} y={F[1]} place={axis === "y" ? "e" : "se"} tone="function" weight="bold">F</Label>
            <Label x={F2[0]} y={F2[1]} place={axis === "y" ? "e" : "sw"} tone="gold" weight="bold">F′</Label>
          </>
        )}
        {strings && (
          <>
            <DragPoint
              x={P[0]}
              y={P[1]}
              onChange={(q) => setT(Math.atan2(q[1] / b, q[0] / a))}
              constrain={angleConstraint(a, b)}
              label="연필 P"
              tone="brand"
              bubble={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
              valueText={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
            />
            <Label x={P[0]} y={P[1]} place={P[0] >= 0 ? (P[1] >= 0 ? "ne" : "se") : P[1] >= 0 ? "nw" : "sw"} gap={14} tone="brand" weight="bold">P</Label>
          </>
        )}
      </Stage>
      <p className="px-2 pt-1 text-xs text-ink-soft">
        {long === a && a !== b ? (
          <>
            가로가 길어서 두 초점이 <V>x</V>축 위에 있어요. 두 줄의 합은 긴 지름 2<V>a</V> = {josa(n2(2 * a), "이에요/예요")}.
          </>
        ) : b > a ? (
          <>
            세로가 길어서 두 초점이 <V>y</V>축 위에 있어요. 두 줄의 합은 긴 지름 2<V>b</V> = {josa(n2(2 * b), "이에요/예요")}.
          </>
        ) : (
          <>가로와 세로가 같으면 원이에요. 두 핀이 중심 한 곳에 겹쳐요.</>
        )}
      </p>
    </WidgetFrame>
  );
}
