"use client";
/**
 * 원의 방정식(고1 공통수학2, 원의 방정식): "말뚝에 묶인 줄".
 * 중심 C는 말뚝, 반지름 r은 줄의 길이. 줄이 팽팽하게 닿는 자리를 모으면 원이 된다.
 * 거리는 두 점 사이의 거리 레슨과 같은 색의 계단으로 잰다: 주황 가로, 보라 세로, 초록 줄(반지름).
 *
 * - "probe": 점 P를 끌어 C에서 P까지의 계단(가로, 세로)과 줄의 길이를 본다.
 *   (가로)² + (세로)² 이 r²과 같으면 "줄이 팽팽해요". 그런 점은 발자국으로 남는다(hideCircle이면 원을 숨기고 시작).
 * - "build": 말뚝 C를 끌고 줄 길이(반지름)를 바꾸며 원의 방정식이 어떻게 바뀌는지 본다.
 *   target을 주면 목표 식을 보여 주고, form="general"이면 식을 펼친 꼴(x² + y² + Ax + By + C = 0)로 보인다.
 *
 * params
 * - mode: "probe" | "build". 기본 "probe"
 * - center: 중심 [a, b](정수). 기본 [0, 0]
 * - r: 반지름(probe는 고정, build는 처음 값, 1 단위). 기본 5
 * - P: probe 점 P의 처음 자리. 기본 [1, 2]
 * - hideCircle: probe에서 원을 숨기고 시작(발자국으로 원을 찾게). 기본 false
 * - target: build의 목표 [a, b, r]. 기본 없음
 * - form: "standard" | "general" — build에서 식을 보이는 꼴. 기본 "standard"
 * - rMax: build 반지름 슬라이더 최댓값. 기본 6
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−7, 7, −7, 7]
 * - lock: true | ["center", "r"]
 *
 * onState: { mode, a, b, r, px, py, dx, dy, d2, where, found, A, B, C, match }
 *   dx = P의 x − a, dy = P의 y − b, d2 = dx² + dy², where = "on" | "in" | "out"(P가 원 위·안·밖),
 *   found = 찾은 발자국(원 위 격자점) 수, A·B·C = 펼친 꼴의 계수, match = build에서 목표 원과 같은지
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  fmtNum,
  isLocked,
  tone,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "말뚝에 묶인 줄: 원의 방정식",
  description: "말뚝(중심)에 묶인 줄(반지름)이 팽팽하게 닿는 점을 모으면 원이 돼요. 계단(가로·세로)으로 거리를 재며 원의 방정식을 만들어요.",
  strand: "geometry",
  lab: true,
};

type Mode = "probe" | "build";
type Where = "on" | "in" | "out";

type Params = {
  mode?: Mode;
  center?: number[];
  r?: number;
  P?: number[];
  hideCircle?: boolean;
  target?: number[];
  form?: "standard" | "general";
  rMax?: number;
  view?: number[];
  lock?: boolean | string[];
};

export type CircleEqTetherState = {
  mode: Mode;
  a: number;
  b: number;
  r: number;
  px: number;
  py: number;
  dx: number;
  dy: number;
  d2: number;
  where: Where;
  found: number;
  A: number;
  B: number;
  C: number;
  match: boolean;
};

const GOLD = tone("gold").text;
const PURPLE = tone("algebra").text;
const GREEN = tone("geometry").text;
const n = (v: number) => fmtNum(v, { digits: 2 });
/** 루트 꼴: 25 → "5", 20 → "√20" */
const rootText = (sq: number) => {
  const s = Math.sqrt(sq);
  return Math.abs(s - Math.round(s)) < 1e-9 ? n(Math.round(s)) : `√${n(sq)}`;
};
/** 식 안의 음수는 괄호: −2 → "(−2)" */
const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));

const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;
const Sq = () => <sup>2</sup>;

/** (x − a)² 꼴의 한 덩이. a = 0이면 x², a < 0이면 (x + |a|)². 부호 부분을 색으로 */
function SquarePart({ v, c, cls }: { v: string; c: number; cls: string }) {
  if (c === 0)
    return (
      <span className={cls}>
        <V>{v}</V>
        <Sq />
      </span>
    );
  return (
    <span>
      (<V>{v}</V> <span className={`font-bold ${cls}`}>{c > 0 ? `− ${n(c)}` : `+ ${n(-c)}`}</span>)
      <Sq />
    </span>
  );
}

/** 표준형: (x − a)² + (y − b)² = r² */
function StandardEq({ a, b, r }: { a: number; b: number; r: number }) {
  return (
    <span className="whitespace-nowrap">
      <SquarePart v="x" c={a} cls={GOLD} /> + <SquarePart v="y" c={b} cls={PURPLE} /> = <span className={`font-bold ${GREEN}`}>{n(r * r)}</span>
    </span>
  );
}

/** 펼친 꼴의 계수: x² + y² + Ax + By + C = 0 */
const general = (a: number, b: number, r: number) => ({ A: -2 * a, B: -2 * b, C: a * a + b * b - r * r });

function Term({ k, v, cls }: { k: number; v?: string; cls: string }) {
  if (k === 0) return null;
  const abs = Math.abs(k);
  return (
    <span className={`font-bold ${cls}`}>
      {k < 0 ? " − " : " + "}
      {v && abs === 1 ? "" : n(abs)}
      {v && <V>{v}</V>}
    </span>
  );
}

function GeneralEq({ a, b, r }: { a: number; b: number; r: number }) {
  const { A, B, C } = general(a, b, r);
  return (
    <span className="whitespace-nowrap">
      <V>x</V>
      <Sq /> + <V>y</V>
      <Sq />
      <Term k={A} v="x" cls={GOLD} />
      <Term k={B} v="y" cls={PURPLE} />
      <Term k={C} cls="text-ink" /> = 0
    </span>
  );
}

const WHERE_TEXT: Record<Where, string> = {
  on: "줄이 팽팽해요 · 원 위의 점",
  in: "줄이 남아요(초록 점선만큼) · 원 안의 점",
  out: "줄이 모자라요 · 원 밖의 점",
};

export default function CircleEqTether({ params, onState }: WidgetProps<Params, CircleEqTetherState>) {
  const p = withDefaults(params, {
    mode: "probe" as string,
    center: [0, 0] as number[],
    r: 5,
    P: [1, 2] as number[],
    hideCircle: false,
    target: undefined as number[] | undefined,
    form: "standard" as string,
    rMax: 6,
    view: [-7, 7, -7, 7] as number[],
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "build" ? "build" : "probe";
  const c0: Vec2 = Array.isArray(p.center) && p.center.length === 2 ? [p.center[0], p.center[1]] : [0, 0];
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : [-7, 7, -7, 7];
  const r0 = typeof p.r === "number" && p.r > 0 ? p.r : 5;
  if (mode === "build") {
    const target = Array.isArray(p.target) && p.target.length === 3 ? (p.target as [number, number, number]) : null;
    return <Build c0={c0} r0={r0} rMax={p.rMax} view={view} target={target} general={p.form === "general"} lock={p.lock} onState={onState} />;
  }
  const P0: Vec2 = Array.isArray(p.P) && p.P.length === 2 ? [p.P[0], p.P[1]] : [1, 2];
  return <Probe c={c0} r={r0} P0={P0} view={view} hide={p.hideCircle} onState={onState} />;
}

type Report = WidgetProps<Params, CircleEqTetherState>["onState"];

/** 계단 + 줄: C에서 P로. 가로(주황) → 세로(보라), 줄(초록). 줄이 모자라면 모자란 만큼 빨간 점선 */
function Tether({ c, P, r }: { c: Vec2; P: Vec2; r: number }) {
  const dx = P[0] - c[0];
  const dy = P[1] - c[1];
  const d = Math.hypot(dx, dy);
  const corner: Vec2 = [P[0], c[1]];
  const where: Where = Math.abs(d - r) < 1e-9 ? "on" : d < r ? "in" : "out";
  const reach: Vec2 = d > 0 ? [c[0] + (dx / d) * Math.min(d, r), c[1] + (dy / d) * Math.min(d, r)] : c;
  return (
    <>
      {dx !== 0 && <Segment from={c} to={corner} tone="gold" weight={3.5} />}
      {dy !== 0 && <Segment from={corner} to={P} tone="algebra" weight={3.5} />}
      {dx !== 0 && (
        <Label x={(c[0] + P[0]) / 2} y={c[1]} place={dy > 0 ? "s" : "n"} tone="gold" size={15} weight="bold">
          {n(Math.abs(dx))}
        </Label>
      )}
      {dy !== 0 && (
        <Label x={P[0]} y={(c[1] + P[1]) / 2} place={dx >= 0 ? "e" : "w"} tone="algebra" size={15} weight="bold">
          {n(Math.abs(dy))}
        </Label>
      )}
      {d > 0 && <Segment from={c} to={reach} tone={where === "on" ? "good" : "geometry"} weight={where === "on" ? 4.5 : 3.5} />}
      {where === "out" && <Segment from={reach} to={P} tone="bad" weight={2.5} dashed />}
      {where === "in" && d > 0 && <Segment from={P} to={[c[0] + (dx / d) * r, c[1] + (dy / d) * r]} tone="geometry" weight={2.5} dashed opacity={0.6} />}
    </>
  );
}

/* ───────── probe: 줄이 팽팽한 점 찾기 ───────── */
function Probe({ c, r, P0, view, hide, onState }: { c: Vec2; r: number; P0: Vec2; view: number[]; hide: boolean; onState: Report }) {
  const [P, setP] = useState<Vec2>(P0);
  const [found, setFound] = useState<string[]>([]);
  const [show, setShow] = useState(!hide);
  const dx = P[0] - c[0];
  const dy = P[1] - c[1];
  const d2 = dx * dx + dy * dy;
  const where: Where = Math.abs(d2 - r * r) < 1e-9 ? "on" : d2 < r * r ? "in" : "out";
  const move = (q: Vec2) => {
    setP(q);
    const ex = q[0] - c[0];
    const ey = q[1] - c[1];
    if (Math.abs(ex * ex + ey * ey - r * r) < 1e-9) {
      const key = `${q[0]},${q[1]}`;
      setFound((f) => (f.includes(key) ? f : [...f, key]));
    }
  };
  const g = general(c[0], c[1], r);
  useReportState(onState, { mode: "probe", a: c[0], b: c[1], r, px: P[0], py: P[1], dx, dy, d2, where, found: found.length, ...g, match: false });
  const xPart = c[0] === 0 ? `${par(P[0])}` : `(${n(P[0])} − ${par(c[0])})`;
  const yPart = c[1] === 0 ? `${par(P[1])}` : `(${n(P[1])} − ${par(c[1])})`;
  const [xMin, xMax, yMin, yMax] = view;
  return (
    <WidgetFrame
      hint="점 P를 끌어 줄이 팽팽해지는 자리를 찾아보세요"
      readout={
        <>
          <Readout label="가로²" tone="gold">{`${xPart}² = ${n(dx * dx)}`}</Readout>
          <Readout label="세로²" tone="algebra">{`${yPart}² = ${n(dy * dy)}`}</Readout>
          <Readout label="더하면" tone={where === "on" ? "good" : "ink"} emphasis={where === "on"}>
            {`${n(dx * dx)} + ${n(dy * dy)} = ${n(d2)}`}
          </Readout>
          <Readout label="P까지 거리" tone="ink">{rootText(d2)}</Readout>
          <Readout label="줄²(반지름²)" tone="geometry">{`${n(r)}² = ${n(r * r)}`}</Readout>
          <Readout tone={where === "on" ? "good" : where === "out" ? "bad" : "soft"}>{WHERE_TEXT[where]}</Readout>
          {hide && <Readout label="찾은 발자국" tone="geometry">{`${found.length}개`}</Readout>}
        </>
      }
      controls={hide ? <Toggle label="원 그려 보기" checked={show} onChange={setShow} tone="geometry" /> : undefined}
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        grid
        axes
        maxHeight={440}
        label={`중심 (${n(c[0])}, ${n(c[1])})에 길이 ${n(r)}인 줄이 묶여 있어요. 점 P(${n(P[0])}, ${n(P[1])})까지 가로 ${n(Math.abs(dx))}, 세로 ${n(Math.abs(dy))}`}
      >
        {show && <Circle center={c} r={r} tone="geometry" weight={2.5} fill fillOpacity={0.06} />}
        {found.map((k) => {
          const [x, y] = k.split(",").map(Number);
          return <Point key={k} x={x} y={y} tone="geometry" radius={5} />;
        })}
        <Tether c={c} P={P} r={r} />
        <Point x={c[0]} y={c[1]} tone="ink" radius={6} />
        <Label x={c[0]} y={c[1]} place={dx >= 0 ? (dy >= 0 ? "sw" : "nw") : dy >= 0 ? "se" : "ne"} weight="bold">{c[0] === 0 && c[1] === 0 ? "말뚝 O" : "말뚝 C"}</Label>
        <Label x={P[0]} y={P[1]} place={dx >= 0 ? "ne" : "nw"} gap={12} tone="brand" weight="bold">P</Label>
        <DragPoint
          x={P[0]}
          y={P[1]}
          onChange={move}
          label="점 P"
          snap={1}
          tone={where === "on" ? "good" : "brand"}
          bubble={(q) => `P(${n(q[0])}, ${n(q[1])})`}
          valueText={(q) => `P(${n(q[0])}, ${n(q[1])}), ${WHERE_TEXT[where]}`}
        />
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── build: 말뚝과 줄로 원 만들기 ───────── */
function Build({
  c0,
  r0,
  rMax,
  view,
  target,
  general: gen,
  lock,
  onState,
}: {
  c0: Vec2;
  r0: number;
  rMax: number;
  view: number[];
  target: [number, number, number] | null;
  general: boolean;
  lock: boolean | string[];
  onState: Report;
}) {
  const [c, setC] = useState<Vec2>(c0);
  const [r, setR] = useState(r0);
  const [a, b] = c;
  const g = general(a, b, r);
  const match = !!target && target[0] === a && target[1] === b && Math.abs(target[2] - r) < 1e-9;
  // 반지름은 y축에서 먼 쪽으로 긋는다(y축 위의 "b = …" 글자와 겹치지 않게)
  const side = a < 0 ? -1 : 1;
  useReportState(onState, { mode: "build", a, b, r, px: a + side * r, py: b, dx: side * r, dy: 0, d2: r * r, where: "on", found: 0, ...g, match });
  const [xMin, xMax, yMin, yMax] = view;
  const Eq = gen ? GeneralEq : StandardEq;
  return (
    <WidgetFrame
      hint="말뚝 C를 끌고, 줄의 길이를 바꿔 보세요"
      readout={
        <>
          <Readout label="중심" tone="ink">
            (<span className={GOLD}>{n(a)}</span>, <span className={PURPLE}>{n(b)}</span>)
          </Readout>
          <Readout label="반지름" tone="geometry">{n(r)}</Readout>
          <Readout label="내 원" tone="ink" emphasis={match}>
            <Eq a={a} b={b} r={r} />
          </Readout>
          {target && (
            <Readout label="목표" tone="ink">
              <Eq a={target[0]} b={target[1]} r={target[2]} />
            </Readout>
          )}
          {target && <Readout tone={match ? "good" : "soft"}>{match ? "목표 원과 똑같아요!" : "아직 달라요"}</Readout>}
        </>
      }
      controls={!isLocked(lock, "r") && <Slider label="줄의 길이(반지름)" value={r} onChange={setR} min={1} max={rMax} step={1} tone="geometry" marks />}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`중심 (${n(a)}, ${n(b)}), 반지름 ${n(r)}인 원`}>
        <Circle center={c} r={r} tone="geometry" weight={2.5} fill fillOpacity={0.08} />
        {a !== 0 && <Segment from={[0, b]} to={c} tone="gold" weight={2} dashed />}
        {b !== 0 && <Segment from={[a, 0]} to={c} tone="algebra" weight={2} dashed />}
        {a !== 0 && <Point x={a} y={0} tone="gold" radius={4} />}
        {b !== 0 && <Point x={0} y={b} tone="algebra" radius={4} />}
        {a !== 0 && (
          <Label x={a} y={0} place={b >= 0 ? "s" : "n"} tone="gold" weight="bold" size={14}>
            {`a = ${n(a)}`}
          </Label>
        )}
        {b !== 0 && (
          <Label x={0} y={b} place={a >= 0 ? "w" : "e"} tone="algebra" weight="bold" size={14}>
            {`b = ${n(b)}`}
          </Label>
        )}
        <Segment from={c} to={[a + side * r, b]} tone="geometry" weight={3.5} />
        <Label x={a + (side * r) / 2} y={b} place="n" tone="geometry" weight="bold" size={15}>{`r = ${n(r)}`}</Label>
        <Point x={a + side * r} y={b} tone="geometry" radius={4} />
        {isLocked(lock, "center") ? (
          <Point x={a} y={b} radius={6} />
        ) : (
          <DragPoint x={a} y={b} onChange={setC} label="말뚝 C(중심)" snap={1} tone="ink" bubble={(q) => `C(${n(q[0])}, ${n(q[1])})`} />
        )}
        {/* 반지름의 반대쪽에, 중심이 x축 위(b = 0)이면 아래의 "a = …" 글자와 겹치지 않게 위로 */}
        <Label x={a} y={b} place={side > 0 ? (b === 0 ? "nw" : "sw") : b === 0 ? "ne" : "se"} gap={12} weight="bold">C</Label>
      </Stage>
    </WidgetFrame>
  );
}
