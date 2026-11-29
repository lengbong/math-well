"use client";
/**
 * 쌍곡선(고3 기하, 이차곡선): "핀 두 개와 두 줄의 차".
 * 타원 레슨과 같은 그림(두 핀 F, F′, 파란 줄 PF, 주황 줄 PF′)인데, 이번에는 합이 아니라
 * "긴 줄 − 짧은 줄 = 2a"가 늘 같은 점을 모은다. 아래 막대가 두 줄을 왼쪽 끝을 맞춰 겹쳐 보이고, 남는 보라 부분이 2a다.
 *
 * - "string": 연필 P를 끌면 곡선을 따라 움직이며 지나간 자리에 초록 선이 남는다. "다른 갈래로"로 반대쪽 갈래로 건너간다.
 *   거리의 차 2a와 핀 사이 거리 2c를 바꾼다.
 * - "shape": a, b를 바꾸며 식 x²/a² − y²/b² = ±1, 초점, 점근선을 본다. 가로 2a·세로 2b 상자의 대각선이 점근선이고,
 *   상자의 꼭짓점을 지나는 원(반지름 c)이 초점을 지난다(c² = a² + b²). P를 멀리 끌면 점근선과의 틈이 줄어든다.
 *
 * params
 * - mode: "string" | "shape". 기본 "string"
 * - a: 기본 3, c: string 핀 위치 (±c, 0). 기본 5, b: shape. 기본 4
 * - sign: shape 식의 오른쪽 1 | −1. 기본 1
 * - y: string 연필 P의 처음 y. 기본 2
 * - asym: shape 점근선·상자를 처음부터 보일지. 기본 true
 * - abMax: shape a·b 슬라이더 최댓값. 기본 5
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−8, 8, −6, 6]
 * - lock: true | ["a", "c", "b", "sign"]
 *
 * onState: { mode, sign, a, b, c, px, py, pf, pf2, diff, tracedR, tracedL, slope, gap }
 *   diff = |PF − PF′|, tracedR·tracedL = string에서 오른쪽·왼쪽 갈래를 지나간 비율(0~1),
 *   slope = 점근선의 양의 기울기 b/a, gap = P와 가까운 점근선 사이의 세로 틈(shape)
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  KitButton,
  Label,
  Line,
  ParametricPlot,
  Point,
  Polygon,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  fmtFrac,
  fmtNum,
  isLocked,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "핀 두 개와 두 줄의 차: 쌍곡선",
  description: "두 핀(초점)까지의 거리의 차가 늘 같은 점을 모으면 두 갈래의 쌍곡선이 돼요. 식 x²/a² − y²/b² = 1과 점근선을 알아봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "string" | "shape";
type Params = {
  mode?: Mode;
  a?: number;
  b?: number;
  c?: number;
  sign?: number;
  y?: number;
  asym?: boolean;
  abMax?: number;
  view?: number[];
  lock?: boolean | string[];
};

export type H3ConicHyperbolaPinsState = {
  mode: Mode;
  sign: 1 | -1;
  a: number;
  b: number;
  c: number;
  px: number;
  py: number;
  pf: number;
  pf2: number;
  diff: number;
  tracedR: number;
  tracedL: number;
  slope: number;
  gap: number;
};

const n2 = (v: number) => fmtNum(v, { digits: 2 });
const clean = (v: number) => Math.round(v * 1e6) / 1e6;
const BLUE = tone("function").text;
const ORANGE = tone("gold").text;
const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;
const rootText = (sq: number) => {
  const r = Math.sqrt(sq);
  return Math.abs(r - Math.round(r)) < 1e-9 ? n2(Math.round(r)) : `√${n2(clean(sq))}`;
};
const sq = (v: number) => n2(clean(v * v));

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

/** 두 줄을 왼쪽 끝을 맞춰 겹친 막대. 긴 줄에서 짧은 줄을 빼고 남는 보라 부분 = 2a */
function DiffBar({ pf, pf2, diff }: { pf: number; pf2: number; diff: number }) {
  const W = 300;
  const k = (W - 20) / Math.max(pf, pf2, 1e-9);
  const short = Math.min(pf, pf2);
  return (
    <svg viewBox={`0 0 ${W} 64`} width="100%" className="block max-w-md" role="img" aria-label={`파란 줄 ${n2(pf)}, 주황 줄 ${n2(pf2)}, 차 ${n2(diff)}`}>
      <rect x={10 + short * k} y={4} width={Math.max(0, diff * k)} height={27} className={`${tone("algebra").fillSoft} ${tone("algebra").stroke}`} strokeWidth={1.5}  />
      <line x1={10} x2={10 + pf * k} y1={10} y2={10} className={tone("function").stroke} strokeWidth={7} />
      <line x1={10} x2={10 + pf2 * k} y1={24} y2={24} className={tone("gold").stroke} strokeWidth={7} />
      <line x1={10} x2={10} y1={2} y2={32} className={tone("ink").stroke} strokeWidth={1.5} />
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} className={tone("algebra").fill}>
        {`긴 줄 − 짧은 줄 = ${n2(diff)} (늘 같아요)`}
      </text>
    </svg>
  );
}

export default function H3ConicHyperbolaPins({ params, onState }: WidgetProps<Params, H3ConicHyperbolaPinsState>) {
  const p = withDefaults(params, {
    mode: "string" as string,
    a: 3,
    b: 4,
    c: 5,
    sign: 1,
    y: 2,
    asym: true,
    abMax: 5,
    view: [-8, 8, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : [-8, 8, -6, 6];
  if (p.mode === "shape")
    return <Shape a0={p.a} b0={p.b} sign0={p.sign < 0 ? -1 : 1} asym0={p.asym} abMax={p.abMax} view={view} lock={p.lock} onState={onState} />;
  return <StringMode a0={p.a} c0={Math.max(p.c, p.a + 0.5)} y0={p.y} view={view} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, H3ConicHyperbolaPinsState>["onState"];

/* ───────── string: 차가 같은 점 따라가기 ───────── */
const YSTEP = 0.5;
function StringMode({ a0, c0, y0, view, lock, onState }: { a0: number; c0: number; y0: number; view: number[]; lock: boolean | string[]; onState: Report }) {
  const [xMin, xMax, yMin, yMax] = view;
  const [a, setA] = useState(a0);
  const [c, setC] = useState(c0);
  const [y, setY] = useState(Math.round(y0 / YSTEP) * YSTEP);
  const [s, setS] = useState<1 | -1>(1);
  const b = Math.sqrt(c * c - a * a);
  const xAt = (yy: number, side: number) => side * a * Math.sqrt(1 + (yy * yy) / (b * b));
  const inView = (yy: number) => {
    const x = xAt(yy, 1);
    return x <= Math.min(-xMin, xMax) && yy >= yMin && yy <= yMax;
  };
  // 무대 안에 들어오는 y 칸들
  const cells: number[] = [];
  for (let yy = Math.ceil(yMin / YSTEP) * YSTEP; yy <= yMax + 1e-9; yy += YSTEP) if (inView(yy)) cells.push(clean(yy));
  const [seen, setSeen] = useState<string[]>([`${1}:${clean(y)}`]);
  const yy = cells.length && !cells.includes(clean(y)) ? cells.reduce((p, q) => (Math.abs(q - y) < Math.abs(p - y) ? q : p)) : y;
  const P: Vec2 = [xAt(yy, s), yy];
  const F: Vec2 = [c, 0];
  const F2: Vec2 = [-c, 0];
  const pf = Math.hypot(P[0] - c, P[1]);
  const pf2 = Math.hypot(P[0] + c, P[1]);
  const diff = Math.abs(pf - pf2);
  const mark = (side: number, from: number, to: number) => {
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const add = cells.filter((q) => q >= lo - 1e-9 && q <= hi + 1e-9).map((q) => `${side}:${q}`);
    setSeen((old) => Array.from(new Set([...old, ...add])));
  };
  const reset = () => setSeen([`${s}:${clean(yy)}`]);
  const changeA = (v: number) => {
    setA(v / 2);
    reset();
  };
  const changeC = (v: number) => {
    const nc = v / 2;
    setC(nc);
    if (a > nc - 0.5) setA(Math.max(0.5, nc - 0.5));
    reset();
  };
  const constrain: Constraint = Object.assign(
    (q: Vec2): Vec2 => {
      const side = q[0] === 0 ? s : q[0] > 0 ? 1 : -1;
      let ny = Math.round(q[1] / YSTEP) * YSTEP;
      while (Math.abs(ny) > 0 && !inView(ny)) ny -= Math.sign(ny) * YSTEP;
      return [xAt(ny, side), ny];
    },
    {
      along: (q: Vec2, d: 1 | -1): Vec2 => {
        const side = q[0] > 0 ? 1 : -1;
        const ny = clean(Math.round(q[1] / YSTEP) * YSTEP + d * YSTEP);
        return inView(ny) ? [xAt(ny, side), ny] : q;
      },
    },
  );
  const move = (q: Vec2) => {
    const side: 1 | -1 = q[0] > 0 ? 1 : -1;
    if (side === s) mark(side, yy, q[1]);
    else mark(side, q[1], q[1]);
    setS(side);
    setY(q[1]);
  };
  const flip = () => {
    const ns: 1 | -1 = s === 1 ? -1 : 1;
    setS(ns);
    mark(ns, yy, yy);
  };
  const count = (side: number) => cells.filter((q) => seen.includes(`${side}:${q}`)).length / Math.max(cells.length, 1);
  const tracedR = count(1);
  const tracedL = count(-1);
  useReportState(onState, {
    mode: "string",
    sign: 1,
    a,
    b: clean(b),
    c,
    px: clean(P[0]),
    py: clean(P[1]),
    pf: clean(pf),
    pf2: clean(pf2),
    diff: clean(diff),
    tracedR: clean(tracedR),
    tracedL: clean(tracedL),
    slope: clean(b / a),
    gap: 0,
  });
  const curve = (side: number) => (t: number): Vec2 => [xAt(t, side), t];
  const longer = pf > pf2 ? "파란 줄 − 주황 줄" : "주황 줄 − 파란 줄";
  return (
    <WidgetFrame
      hint="연필 P를 끌어 곡선을 따라가 보세요. 반대쪽 갈래도 있어요"
      readout={
        <>
          <Readout label="파란 줄 PF" tone="function">{n2(pf)}</Readout>
          <Readout label="주황 줄 PF′" tone="gold">{n2(pf2)}</Readout>
          <Readout label={longer} tone="algebra" emphasis>
            {pf > pf2 ? (
              <>
                <span className={BLUE}>{n2(pf)}</span> − <span className={ORANGE}>{n2(pf2)}</span>
              </>
            ) : (
              <>
                <span className={ORANGE}>{n2(pf2)}</span> − <span className={BLUE}>{n2(pf)}</span>
              </>
            )}{" "}
            = {n2(diff)}
          </Readout>
          <Readout label="그린 정도" tone="geometry">{`오른쪽 ${Math.round(tracedR * 100)}% · 왼쪽 ${Math.round(tracedL * 100)}%`}</Readout>
        </>
      }
      controls={
        <>
          <KitButton variant="secondary" onClick={flip}>
            다른 갈래로
          </KitButton>
          {!isLocked(lock, "a") && <Slider label="거리의 차 2a" value={2 * a} onChange={changeA} min={1} max={Math.max(1, 2 * c - 1)} step={1} tone="algebra" />}
          {!isLocked(lock, "c") && <Slider label="핀 사이 거리 2c" value={2 * c} onChange={changeC} min={2} max={12} step={1} tone="ink" />}
        </>
      }
      footer={<DiffBar pf={pf} pf2={pf2} diff={diff} />}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`핀 F(${n2(c)}, 0)과 F′(${n2(-c)}, 0), 거리의 차 ${n2(2 * a)}. 연필 P(${n2(P[0])}, ${n2(P[1])})`}>
        <Clip>
          <ParametricPlot xy={curve(1)} t={[yMin, yMax]} tone="faint" weight={1} dashed />
          <ParametricPlot xy={curve(-1)} t={[yMin, yMax]} tone="faint" weight={1} dashed />
          {seen.map((k) => {
            const [side, q] = k.split(":").map(Number);
            if (!cells.includes(q)) return null;
            return <ParametricPlot key={k} xy={curve(side)} t={[q - YSTEP / 2, q + YSTEP / 2]} samples={8} tone="geometry" weight={3.5} />;
          })}
        </Clip>
        <Segment from={F2} to={P} tone="gold" weight={3} />
        <Segment from={F} to={P} tone="function" weight={3} />
        <Point x={c} y={0} tone="function" radius={6} />
        <Point x={-c} y={0} tone="gold" radius={6} />
        <Label x={c} y={0} place="se" tone="function" weight="bold">F</Label>
        <Label x={-c} y={0} place="sw" tone="gold" weight="bold">F′</Label>
        <DragPoint
          x={P[0]}
          y={P[1]}
          onChange={move}
          constrain={constrain}
          label="연필 P"
          tone="brand"
          bubble={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
          valueText={(q) => `P(${n2(q[0])}, ${n2(q[1])}), ${q[0] > 0 ? "오른쪽" : "왼쪽"} 갈래`}
        />
        <Label x={P[0]} y={P[1]} place={P[0] >= 0 ? "ne" : "nw"} gap={14} tone="brand" weight="bold">P</Label>
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── shape: 식, 상자, 점근선 ───────── */
function Shape({
  a0,
  b0,
  sign0,
  asym0,
  abMax,
  view,
  lock,
  onState,
}: {
  a0: number;
  b0: number;
  sign0: 1 | -1;
  asym0: boolean;
  abMax: number;
  view: number[];
  lock: boolean | string[];
  onState: Report;
}) {
  const [xMin, xMax, yMin, yMax] = view;
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [sign, setSign] = useState<1 | -1>(sign0);
  const [asym, setAsym] = useState(asym0);
  const [px0, setPx] = useState(sign0 === 1 ? Math.ceil(a0 + 1) : 2);
  const cc = a * a + b * b;
  const c = Math.sqrt(cc);
  const k = b / a;
  // P: 오른쪽 위 갈래(=1) 또는 위쪽 갈래(=−1)의 점. x를 0.5 간격으로
  const yOf = (x: number) => (sign === 1 ? b * Math.sqrt(Math.max(0, (x * x) / (a * a) - 1)) : b * Math.sqrt(1 + (x * x) / (a * a)));
  const xLo = sign === 1 ? a : 0;
  const fits = (x: number) => x >= xLo - 1e-9 && x <= xMax && yOf(x) <= yMax;
  const snapX = (x: number) => {
    let nx = Math.max(xLo, Math.round(x * 2) / 2);
    if (nx < xLo) nx = xLo;
    while (nx > xLo && !fits(nx)) nx -= 0.5;
    return Math.max(xLo, nx);
  };
  const px = snapX(px0);
  const P: Vec2 = [px, yOf(px)];
  const F: Vec2 = sign === 1 ? [c, 0] : [0, c];
  const F2: Vec2 = sign === 1 ? [-c, 0] : [0, -c];
  const pf = Math.hypot(P[0] - F[0], P[1] - F[1]);
  const pf2 = Math.hypot(P[0] - F2[0], P[1] - F2[1]);
  const gap = Math.abs(k * P[0] - P[1]);
  useReportState(onState, {
    mode: "shape",
    sign,
    a,
    b,
    c: clean(c),
    px: clean(P[0]),
    py: clean(P[1]),
    pf: clean(pf),
    pf2: clean(pf2),
    diff: clean(Math.abs(pf - pf2)),
    tracedR: 0,
    tracedL: 0,
    slope: clean(k),
    gap: clean(gap),
  });
  const eq = `x²/${sq(a)} − y²/${sq(b)} = ${sign === 1 ? "1" : "−1"}`;
  const focusText = sign === 1 ? `(±${rootText(cc)}, 0)` : `(0, ±${rootText(cc)})`;
  const slopeText = fmtFrac(k).includes("/") ? `(${fmtFrac(k)})` : fmtFrac(k) === "1" ? "" : fmtFrac(k);
  const constrain: Constraint = Object.assign((q: Vec2): Vec2 => {
    const nx = snapX(q[0]);
    return [nx, yOf(nx)];
  }, {
    along: (q: Vec2, d: 1 | -1): Vec2 => {
      const nx = Math.round(q[0] * 2) / 2 + d * 0.5;
      const ok = nx >= xLo - 1e-9 && fits(nx);
      const x = ok ? nx : q[0];
      return [x, yOf(x)];
    },
  });
  const branch = (side: number) => (t: number): Vec2 =>
    sign === 1 ? [side * a * Math.cosh(t), b * Math.sinh(t)] : [a * Math.sinh(t), side * b * Math.cosh(t)];
  const T = 3.2;
  return (
    <WidgetFrame
      hint="a와 b를 바꿔 보세요. 점 P를 멀리 끌면 곡선이 점근선에 다가가요"
      readout={
        <>
          <Readout label="식" tone="geometry" emphasis>{eq}</Readout>
          <Readout label="초점" tone="function">{focusText}</Readout>
          <Readout label="c²" tone="data">{`c² = a² + b² = ${sq(a)} + ${sq(b)} = ${n2(clean(cc))}`}</Readout>
          <Readout label="점근선" tone="algebra">{`y = ±${slopeText}x`}</Readout>
          <Readout label="P와 점근선의 세로 틈" tone="ink">{n2(gap)}</Readout>
        </>
      }
      controls={
        <>
          {!isLocked(lock, "sign") && (
            <Segmented
              label="식의 오른쪽"
              value={sign}
              onChange={setSign}
              options={[
                { value: 1 as const, label: "= 1 (좌우로)" },
                { value: -1 as const, label: "= −1 (위아래로)" },
              ]}
              tone="geometry"
            />
          )}
          {!isLocked(lock, "a") && <Slider label="a (가로 반폭)" value={a} onChange={setA} min={0.5} max={abMax} step={0.5} tone="algebra" />}
          {!isLocked(lock, "b") && <Slider label="b (세로 반폭)" value={b} onChange={setB} min={0.5} max={abMax} step={0.5} tone="algebra" />}
          <Toggle label="상자와 점근선 보기" checked={asym} onChange={setAsym} tone="algebra" />
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`쌍곡선 ${eq}. 초점 ${focusText}, 점근선 y = ±${slopeText}x`}>
        {asym && (
          <>
            <Polygon points={[[a, b], [-a, b], [-a, -b], [a, -b]]} tone="algebra" weight={1.5} dashed fill={false} />
            <Line from={[0, 0]} to={[a, b]} tone="algebra" weight={2} />
            <Line from={[0, 0]} to={[a, -b]} tone="algebra" weight={2} />
            <Circle center={[0, 0]} r={c} tone="faint" weight={1} dashed />
            <Segment from={[0, 0]} to={[a, b]} tone="data" weight={3} />
            <Label x={a / 2} y={b / 2} place="nw" tone="data" weight="bold">c</Label>
          </>
        )}
        <Clip>
          <ParametricPlot xy={branch(1)} t={[-T, T]} samples={300} tone="geometry" weight={3} />
          <ParametricPlot xy={branch(-1)} t={[-T, T]} samples={300} tone="geometry" weight={3} />
        </Clip>
        {asym && <Segment from={P} to={[P[0], k * P[0]]} tone="ink" weight={2} dashed />}
        <Point x={F[0]} y={F[1]} tone="function" radius={5} />
        <Point x={F2[0]} y={F2[1]} tone="gold" radius={5} />
        <Label x={F[0]} y={F[1]} place={sign === 1 ? "ne" : "e"} tone="function" weight="bold">F</Label>
        <Label x={F2[0]} y={F2[1]} place={sign === 1 ? "nw" : "e"} tone="gold" weight="bold">F′</Label>
        <DragPoint
          x={P[0]}
          y={P[1]}
          onChange={(q) => setPx(q[0])}
          constrain={constrain}
          label="곡선 위의 점 P"
          tone="brand"
          bubble={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
          valueText={(q) => `P(${n2(q[0])}, ${n2(q[1])}), 점근선과의 세로 틈 ${n2(Math.abs(k * q[0] - q[1]))}`}
        />
        <Label x={P[0]} y={P[1]} place="se" gap={14} tone="brand" weight="bold">P</Label>
      </Stage>
      <p className="px-2 pt-1 text-xs text-ink-soft">
        보라 상자는 가로 2<V>a</V>, 세로 2<V>b</V>예요. 상자의 대각선을 늘인 직선이 점근선이고, 상자의 꼭짓점을 지나는 원이 두 초점을 지나요.
      </p>
    </WidgetFrame>
  );
}
