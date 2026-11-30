"use client";
/**
 * 포물선(고3 기하, 이차곡선): "핀 하나와 자 하나".
 * 레슨 내내 같은 그림: 초점 F에 꽂은 핀까지의 파란 줄 PF와, 준선(자)까지 수직으로 잰 주황 줄 PH.
 * 두 줄의 길이가 같은 점을 모으면 포물선이 된다.
 *
 * - "trace": 점 P를 끌어 파란 줄과 주황 줄이 같아지는 자리를 찾는다. 같으면 초록 도장이 남는다.
 *   hideCurve(기본 true)면 곡선을 숨기고 시작하고, "곡선 보기"로 켤 수 있다.
 * - "shape": 열리는 쪽(오른쪽·왼쪽·위·아래)과 |p|(꼭짓점에서 초점까지)를 바꾸며 식과 초점·준선을 본다.
 *   P는 곡선 위를 움직이고 PF = PH를 늘 보여 준다. shift=true면 꼭짓점을 (m, n)으로 옮기는 슬라이더가 생긴다.
 *
 * params
 * - mode: "trace" | "shape". 기본 "trace"
 * - p: 꼭짓점에서 초점까지의 부호 있는 거리. 기본 1
 * - axis: "x"(y² = 4px, 좌우로 열림) | "y"(x² = 4py, 위아래로 열림). 기본 "x"
 * - m, n: 꼭짓점 (m, n). 기본 0, 0
 * - shift: shape에서 꼭짓점 옮기기 슬라이더. 기본 false
 * - P: trace 점 P의 처음 자리. 기본 [2, 1]
 * - hideCurve: trace에서 곡선을 숨기고 시작. 기본 true
 * - pMax: shape |p| 슬라이더 최댓값. 기본 3
 * - view: [xMin, xMax, yMin, yMax]. 기본 trace [−2.5, 5.5, −4.5, 4.5] / shape [−6, 6, −6, 6]
 * - lock: true | ["dir", "p", "m", "n"]
 *
 * onState: { mode, axis, p, m, n, fx, fy, px, py, pf, ph, equal, found }
 *   F(fx, fy) = 초점, pf = PF, ph = PH(준선까지 거리), equal = PF와 PH가 같은지, found = 찾은 도장 수(trace)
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
  Segment,
  Segmented,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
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
  title: "핀 하나와 자 하나: 포물선",
  description: "초점(핀)까지의 거리와 준선(자)까지의 거리가 같은 점을 모아 포물선을 그리고, 식 y² = 4px와 초점·준선을 알아봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "trace" | "shape";
type Axis = "x" | "y";
type Dir = "right" | "left" | "up" | "down";

type Params = {
  mode?: Mode;
  p?: number;
  axis?: Axis;
  m?: number;
  n?: number;
  shift?: boolean;
  P?: number[];
  hideCurve?: boolean;
  pMax?: number;
  view?: number[];
  lock?: boolean | string[];
};

export type H3ConicParabolaPinState = {
  mode: Mode;
  axis: Axis;
  p: number;
  m: number;
  n: number;
  fx: number;
  fy: number;
  px: number;
  py: number;
  pf: number;
  ph: number;
  equal: boolean;
  found: number;
};

const EPS = 1e-9;
const n2 = (v: number) => fmtNum(v, { digits: 2 });
const clean = (v: number) => Math.round(v * 1e6) / 1e6;
const BLUE = tone("function").text;
const ORANGE = tone("gold").text;
const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;

/** 꼭짓점이 (m, n)인 포물선의 지역 좌표(u: 축 방향, w: 축에 수직) ↔ 전체 좌표 */
function toGlobal(axis: Axis, m: number, n: number, u: number, w: number): Vec2 {
  return axis === "x" ? [m + u, n + w] : [m + w, n + u];
}
function toLocal(axis: Axis, m: number, n: number, q: Vec2): [number, number] {
  return axis === "x" ? [q[0] - m, q[1] - n] : [q[1] - n, q[0] - m];
}
/** (x − m) 같은 글자: m = 0이면 x, m = 2면 (x − 2), m = −1이면 (x + 1) */
function shifted(v: string, c: number) {
  if (Math.abs(c) < EPS) return v;
  return `(${v} ${c > 0 ? "−" : "+"} ${n2(Math.abs(c))})`;
}
/** 포물선의 식 글자 */
export function parabolaText(axis: Axis, p: number, m: number, n: number) {
  const k = 4 * p;
  const coef = Math.abs(k - 1) < EPS ? "" : Math.abs(k + 1) < EPS ? "−" : n2(k);
  if (axis === "x") return `${shifted("y", n)}² = ${coef}${shifted("x", m)}`;
  return `${shifted("x", m)}² = ${coef}${shifted("y", n)}`;
}

function dirOf(axis: Axis, p: number): Dir {
  return axis === "x" ? (p > 0 ? "right" : "left") : p > 0 ? "up" : "down";
}

/** 그림 영역 밖을 자른다(곡선이 무대 밖으로 길게 나가 가로 넘침을 만들지 않게) */
function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

/** 준선 이름표: 무대 가장자리, 준선 바로 옆 */
function DirectrixLabel({ axis, p, m, n, view }: { axis: Axis; p: number; m: number; n: number; view: number[] }) {
  const [, xMax, , yMax] = view;
  if (axis === "x") return <Label x={m - p} y={yMax} place={p > 0 ? "sw" : "se"} tone="gold" weight="bold">준선(자)</Label>;
  return <Label x={xMax} y={n - p} place={p > 0 ? "sw" : "nw"} tone="gold" weight="bold">준선(자)</Label>;
}

/** 포물선 곡선 + 초점 + 준선(자) */
function Drawing({ axis, p, m, n, show }: { axis: Axis; p: number; m: number; n: number; show: boolean }) {
  const F = toGlobal(axis, m, n, p, 0);
  const D1 = toGlobal(axis, m, n, -p, -1);
  const D2 = toGlobal(axis, m, n, -p, 1);
  const W = 14;
  return (
    <>
      <Line from={D1} to={D2} tone="gold" weight={5} opacity={0.35} />
      <Line from={D1} to={D2} tone="gold" weight={2} />
      {show && (
        <Clip>
          <ParametricPlot xy={(w) => toGlobal(axis, m, n, (w * w) / (4 * p), w)} t={[-W, W]} samples={360} tone="geometry" weight={3} />
        </Clip>
      )}
      <Point x={F[0]} y={F[1]} tone="function" radius={6} />
    </>
  );
}

export default function H3ConicParabolaPin({ params, onState }: WidgetProps<Params, H3ConicParabolaPinState>) {
  const p = withDefaults(params, {
    mode: "trace" as string,
    p: 1,
    axis: "x" as string,
    m: 0,
    n: 0,
    shift: false,
    P: [2, 1] as number[],
    hideCurve: true,
    pMax: 3,
    view: undefined as number[] | undefined,
    lock: false as boolean | string[],
  });
  const axis: Axis = p.axis === "y" ? "y" : "x";
  const p0 = Math.abs(p.p) < EPS ? 1 : p.p;
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : null;
  if (p.mode === "shape") {
    return (
      <Shape
        axis0={axis}
        p0={p0}
        m0={p.m}
        n0={p.n}
        shift={p.shift}
        pMax={p.pMax}
        view={view ?? [-6, 6, -6, 6]}
        lock={p.lock}
        onState={onState}
      />
    );
  }
  const P0: Vec2 = Array.isArray(p.P) && p.P.length === 2 ? [p.P[0], p.P[1]] : [2, 1];
  return <Trace axis={axis} pp={p0} m={p.m} n={p.n} P0={P0} hide={p.hideCurve} view={view ?? [-2.5, 5.5, -4.5, 4.5]} onState={onState} />;
}

type Report = WidgetProps<Params, H3ConicParabolaPinState>["onState"];

/* ───────── trace: 두 줄이 같은 자리 찾기 ───────── */
function Trace({ axis, pp, m, n, P0, hide, view, onState }: { axis: Axis; pp: number; m: number; n: number; P0: Vec2; hide: boolean; view: number[]; onState: Report }) {
  const [P, setP] = useState<Vec2>(P0);
  const [found, setFound] = useState<string[]>([]);
  const [show, setShow] = useState(!hide);
  const measure = (q: Vec2) => {
    const [u, w] = toLocal(axis, m, n, q);
    const pf = Math.sqrt((u - pp) ** 2 + w * w);
    const ph = Math.abs(u + pp);
    // PF = PH ⇔ PF² = PH² ⇔ w² = 4pu (제곱해서 비교하면 부동소수 오차가 없다)
    const equal = Math.abs(w * w - 4 * pp * u) < EPS;
    return { pf, ph, equal };
  };
  const { pf, ph, equal } = measure(P);
  const move = (q: Vec2) => {
    setP(q);
    if (measure(q).equal) {
      const key = `${q[0]},${q[1]}`;
      setFound((f) => (f.includes(key) ? f : [...f, key]));
    }
  };
  const F = toGlobal(axis, m, n, pp, 0);
  const [, w] = toLocal(axis, m, n, P);
  const H = toGlobal(axis, m, n, -pp, w);
  useReportState(onState, { mode: "trace", axis, p: pp, m, n, fx: F[0], fy: F[1], px: P[0], py: P[1], pf: clean(pf), ph: clean(ph), equal, found: found.length });
  const cmp = equal ? "두 줄의 길이가 같아요 · 도장 쾅!" : pf > ph ? "파란 줄이 더 길어요" : "주황 줄이 더 길어요";
  const [xMin, xMax, yMin, yMax] = view;
  return (
    <WidgetFrame
      hint="점 P를 끌어 파란 줄과 주황 줄의 길이가 같아지는 곳을 찾아보세요"
      readout={
        <>
          <Readout label="파란 줄 PF (핀까지)" tone="function">{n2(pf)}</Readout>
          <Readout label="주황 줄 PH (자까지)" tone="gold">{n2(ph)}</Readout>
          <Readout tone={equal ? "good" : "soft"} emphasis={equal}>{cmp}</Readout>
          <Readout label="찾은 도장" tone="geometry">{`${found.length}개`}</Readout>
        </>
      }
      controls={<Toggle label="곡선 보기" checked={show} onChange={setShow} tone="geometry" />}
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        grid
        axes
        maxHeight={520}
        label={`초점 F(${n2(F[0])}, ${n2(F[1])}), 준선(자)도 있어요. 점 P(${n2(P[0])}, ${n2(P[1])})에서 초점까지 ${n2(pf)}, 준선까지 ${n2(ph)}`}
      >
        <Drawing axis={axis} p={pp} m={m} n={n} show={show} />
        {found.map((k) => {
          const [x, y] = k.split(",").map(Number);
          return <Point key={k} x={x} y={y} tone="geometry" radius={5} />;
        })}
        <Segment from={P} to={H} tone="gold" weight={3.5} />
        <Segment from={P} to={F} tone="function" weight={3.5} />
        <Point x={H[0]} y={H[1]} tone="gold" radius={4} />
        <Label x={H[0]} y={H[1]} place={axis === "x" ? "w" : "s"} tone="gold" weight="bold">H</Label>
        <Label x={F[0]} y={F[1]} place={axis === "x" ? "s" : "se"} gap={axis === "x" ? 24 : 8} tone="function" weight="bold">초점 F</Label>
        <DirectrixLabel axis={axis} p={pp} m={m} n={n} view={view} />
        <DragPoint
          x={P[0]}
          y={P[1]}
          onChange={move}
          label="점 P"
          snap={0.25}
          bigStepFactor={4}
          tone={equal ? "good" : "brand"}
          bubble={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
          valueText={(q) => `P(${n2(q[0])}, ${n2(q[1])}), 파란 줄 ${n2(measure(q).pf)}, 주황 줄 ${n2(measure(q).ph)}`}
        />
        <Label x={P[0]} y={P[1]} place="ne" gap={14} tone="brand" weight="bold">P</Label>
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── shape: 열리는 쪽과 p 바꾸기 ───────── */
const DIRS: { value: Dir; label: string }[] = [
  { value: "right", label: "오른쪽" },
  { value: "left", label: "왼쪽" },
  { value: "up", label: "위" },
  { value: "down", label: "아래" },
];

function Shape({
  axis0,
  p0,
  m0,
  n0,
  shift,
  pMax,
  view,
  lock,
  onState,
}: {
  axis0: Axis;
  p0: number;
  m0: number;
  n0: number;
  shift: boolean;
  pMax: number;
  view: number[];
  lock: boolean | string[];
  onState: Report;
}) {
  const [dir, setDir] = useState<Dir>(dirOf(axis0, p0));
  const [ap, setAp] = useState(Math.abs(p0));
  const [m, setM] = useState(m0);
  const [n, setN] = useState(n0);
  const [w, setW] = useState(2);
  const axis: Axis = dir === "right" || dir === "left" ? "x" : "y";
  const pp = dir === "right" || dir === "up" ? ap : -ap;
  const F = toGlobal(axis, m, n, pp, 0);
  const u = (w * w) / (4 * pp);
  const P = toGlobal(axis, m, n, u, w);
  const H = toGlobal(axis, m, n, -pp, w);
  const dist = Math.abs(u + pp); // PF = PH = |u + p|
  const [xMin, xMax, yMin, yMax] = view;
  // 곡선 위의 점: 축에 수직인 좌표 w를 0.5 간격으로
  const wMax = axis === "x" ? Math.max(Math.abs(yMax - n), Math.abs(yMin - n)) : Math.max(Math.abs(xMax - m), Math.abs(xMin - m));
  const fit = (ww: number) => {
    const q = toGlobal(axis, m, n, (ww * ww) / (4 * pp), ww);
    return q[0] >= xMin && q[0] <= xMax && q[1] >= yMin && q[1] <= yMax;
  };
  const constrain: Constraint = Object.assign(
    (q: Vec2) => {
      let ww = Math.round(toLocal(axis, m, n, q)[1] * 2) / 2;
      while (Math.abs(ww) > 0 && !fit(ww)) ww -= Math.sign(ww) * 0.5;
      return toGlobal(axis, m, n, (ww * ww) / (4 * pp), ww);
    },
    {
      along: (q: Vec2, d: 1 | -1) => {
        const cur = toLocal(axis, m, n, q)[1];
        const next = Math.round((cur + d * 0.5) * 2) / 2;
        const ww = Math.abs(next) <= wMax && fit(next) ? next : cur;
        return toGlobal(axis, m, n, (ww * ww) / (4 * pp), ww);
      },
    },
  );
  // 슬라이더를 바꿔 P가 무대 밖으로 나가면 꼭짓점 쪽으로 당긴다
  let wShow = w;
  while (Math.abs(wShow) > 0 && !fit(wShow)) wShow -= Math.sign(wShow) * 0.5;
  const Pd = wShow === w ? P : toGlobal(axis, m, n, (wShow * wShow) / (4 * pp), wShow);
  const Hd = wShow === w ? H : toGlobal(axis, m, n, -pp, wShow);
  const distD = wShow === w ? dist : Math.abs((wShow * wShow) / (4 * pp) + pp);
  useReportState(onState, {
    mode: "shape",
    axis,
    p: pp,
    m,
    n,
    fx: clean(F[0]),
    fy: clean(F[1]),
    px: clean(Pd[0]),
    py: clean(Pd[1]),
    pf: clean(distD),
    ph: clean(distD),
    equal: true,
    found: 0,
  });
  const directrix = axis === "x" ? `x = ${n2(m - pp)}` : `y = ${n2(n - pp)}`;
  return (
    <WidgetFrame
      hint="열리는 쪽과 p를 바꿔 보세요. 점 P는 곡선을 따라 움직여요"
      readout={
        <>
          <Readout label="식" tone="geometry" emphasis>{parabolaText(axis, pp, m, n)}</Readout>
          <Readout label="p" tone="ink">{n2(pp)}</Readout>
          <Readout label="초점 F" tone="function">{`(${n2(F[0])}, ${n2(F[1])})`}</Readout>
          <Readout label="준선(자)" tone="gold">{directrix}</Readout>
          {shift && <Readout label="꼭짓점" tone="ink">{`(${n2(m)}, ${n2(n)})`}</Readout>}
          <Readout label="PF = PH" tone="ink">
            <span className={BLUE}>{n2(distD)}</span> = <span className={ORANGE}>{n2(distD)}</span>
          </Readout>
        </>
      }
      controls={
        <>
          {!isLocked(lock, "dir") && <Segmented label="열리는 쪽" value={dir} onChange={setDir} options={DIRS} tone="geometry" />}
          {!isLocked(lock, "p") && (
            <Slider label="|p| (꼭짓점에서 초점까지)" value={ap} onChange={setAp} min={0.5} max={pMax} step={0.5} tone="function" />
          )}
          {shift && !isLocked(lock, "m") && <Slider label="m (꼭짓점 가로 옮기기)" value={m} onChange={setM} min={-4} max={4} step={1} tone="brand" />}
          {shift && !isLocked(lock, "n") && <Slider label="n (꼭짓점 세로 옮기기)" value={n} onChange={setN} min={-4} max={4} step={1} tone="brand" />}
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
        maxHeight={520}
        label={`포물선 ${parabolaText(axis, pp, m, n)}. 초점 (${n2(F[0])}, ${n2(F[1])}), 준선 ${directrix}`}
      >
        <Drawing axis={axis} p={pp} m={m} n={n} show />
        <Segment from={Pd} to={Hd} tone="gold" weight={3.5} />
        <Segment from={Pd} to={F} tone="function" weight={3.5} />
        <Point x={Hd[0]} y={Hd[1]} tone="gold" radius={4} />
        <Point x={m} y={n} tone="ink" radius={4} />
        <Label x={F[0]} y={F[1]} place={axis === "x" ? "s" : "e"} gap={axis === "x" ? 24 : 8} tone="function" weight="bold">F</Label>
        <DirectrixLabel axis={axis} p={pp} m={m} n={n} view={view} />
        <DragPoint
          x={Pd[0]}
          y={Pd[1]}
          onChange={(q) => setW(toLocal(axis, m, n, q)[1])}
          constrain={constrain}
          label="곡선 위의 점 P"
          tone="brand"
          bubble={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
          valueText={(q) => `P(${n2(q[0])}, ${n2(q[1])})`}
        />
        <Label x={Pd[0]} y={Pd[1]} place="ne" gap={14} tone="brand" weight="bold">P</Label>
      </Stage>
      <p className="px-2 pt-1 text-xs text-ink-soft">
        <V>p</V>가 양수면 오른쪽(또는 위)으로, 음수면 왼쪽(또는 아래)으로 열려요. 검은 점이 꼭짓점이에요.
      </p>
    </WidgetFrame>
  );
}
