"use client";
/**
 * 평행이동과 대칭이동(고1 공통수학2, 도형의 이동): "투명 종이에 그린 깃발".
 * 평행이동 = 투명 종이를 미는 것, 대칭이동 = 종이를 축(거울)에 대고 뒤집는 것.
 * 좌표의 색은 레슨 내내 같다: x좌표는 주황, y좌표는 보라. y = x 대칭은 두 색이 자리를 바꾼다.
 *
 * - "point": 점 P(깃대 밑동)와 깃발을 끌고, 이동 하나를 골라 P′과 깃발의 그림자를 본다.
 * - "chain": 단추로 이동을 차례로 쌓아(→, ←, ↑, ↓, 네 가지 대칭) 처음 깃발을 점선 목표 깃발에 겹친다.
 * - "equation": 원·포물선·직선을 이동하고 새 식을 본다. 새 도형 위의 점 Q를 거꾸로 되돌리면(되돌린 점)
 *   원래 도형 위에 떨어진다. 그래서 새 식 = 원래 식의 x, y 자리에 "되돌린 좌표"를 넣은 것.
 *
 * params
 * - mode: "point" | "chain" | "equation". 기본 "point"
 * - move: 처음 이동 "shift" | "xAxis" | "yAxis" | "origin" | "yx". 기본 "shift"
 * - moves: 고를 수 있는 이동 목록. 기본 다섯 가지 모두
 * - P: point·chain 깃대 밑동의 처음 자리. 기본 [2, 1]
 * - m, n: 평행이동의 처음 값(x축 방향 m, y축 방향 n). 기본 0, 0
 * - figure: equation의 도형 "circle" | "parabola" | "line". 기본 "parabola"
 * - shape: circle [a, b, r] / parabola [s, p, q](y = s(x − p)² + q) / line [기울기, y절편]
 * - hide: chain에서 감출 단추(이동 이름), 예: ["origin"]. 기본 없음
 * - target: chain의 목표(처음 깃발에 이 이동들을 차례로 한 것), 예: ["yx", "right"]. 기본 ["yx"]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−7, 7, −7, 7]
 * - lock: true | ["P", "move", "m", "n"]
 *
 * onState
 *   { mode, move, m, n, P, P2, ops, flag, match, figure, shape, eq }
 *   P2 = 이동한 점, ops = chain에서 한 이동들, flag = 지금 깃발의 꼭짓점(밑동, 꼭대기, 끝, 가운데),
 *   match = chain에서 목표와 겹쳤는지, shape = equation에서 이동한 도형의 값(위 shape 꼴, yx면 sideways=true),
 *   eq = 이동한 도형의 식(글자)
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  FunctionPlot,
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
  Vector,
  WidgetFrame,
  fmtNum,
  isLocked,
  tone,
  useReportState,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "투명 종이 밀기와 뒤집기",
  description: "깃발을 그린 투명 종이를 밀고(평행이동) 뒤집으며(대칭이동) 점의 좌표와 도형의 식이 어떻게 바뀌는지 봐요.",
  strand: "geometry",
  lab: true,
};

export type Move = "shift" | "xAxis" | "yAxis" | "origin" | "yx";
type Op = "right" | "left" | "up" | "down" | "xAxis" | "yAxis" | "origin" | "yx";
type Figure = "circle" | "parabola" | "line";

type Params = {
  mode?: "point" | "chain" | "equation";
  move?: Move;
  moves?: string[];
  P?: number[];
  m?: number;
  n?: number;
  figure?: Figure;
  shape?: number[];
  target?: string[];
  hide?: string[];
  view?: number[];
  lock?: boolean | string[];
};

export type FigureMoveMirrorState = {
  mode: "point" | "chain" | "equation";
  move: Move;
  m: number;
  n: number;
  P: Vec2;
  P2: Vec2;
  ops: string[];
  flag: Vec2[];
  match: boolean;
  figure: Figure;
  shape: number[];
  sideways: boolean;
  eq: string;
};

const ALL_MOVES: Move[] = ["shift", "xAxis", "yAxis", "origin", "yx"];
const MOVE_LABEL: Record<Move, string> = { shift: "평행이동", xAxis: "x축 대칭", yAxis: "y축 대칭", origin: "원점 대칭", yx: "y = x 대칭" };
const OPS: Op[] = ["right", "left", "up", "down", "xAxis", "yAxis", "origin", "yx"];
const OP_LABEL: Record<Op, string> = {
  right: "→ 오른쪽으로 1",
  left: "← 왼쪽으로 1",
  up: "↑ 위로 1",
  down: "↓ 아래로 1",
  xAxis: "x축에 뒤집기",
  yAxis: "y축에 뒤집기",
  origin: "원점에 뒤집기",
  yx: "y = x에 뒤집기",
};

const OP_SHORT: Record<Op, string> = { right: "→", left: "←", up: "↑", down: "↓", xAxis: "x축", yAxis: "y축", origin: "원점", yx: "y=x" };

const GOLD = tone("gold").text;
const PURPLE = tone("algebra").text;
const fm = (v: number) => fmtNum(v, { digits: 2 });
const clean = (v: number) => Math.round(v * 1e6) / 1e6;
const V = ({ children }: { children: ReactNode }) => <i className="font-serif">{children}</i>;

/** 이동 하나 */
function apply(move: Move, p: Vec2, m = 0, n = 0): Vec2 {
  const [x, y] = p;
  switch (move) {
    case "shift":
      return [x + m, y + n];
    case "xAxis":
      return [x, -y];
    case "yAxis":
      return [-x, y];
    case "origin":
      return [-x, -y];
    case "yx":
      return [y, x];
  }
}
function applyOp(op: Op, p: Vec2): Vec2 {
  if (op === "right") return [p[0] + 1, p[1]];
  if (op === "left") return [p[0] - 1, p[1]];
  if (op === "up") return [p[0], p[1] + 1];
  if (op === "down") return [p[0], p[1] - 1];
  return apply(op, p);
}

/** 깃발: 밑동 P에서 위로 2칸 깃대, 꼭대기에서 오른쪽으로 삼각 깃발 */
const flagAt = (P: Vec2): Vec2[] => [P, [P[0], P[1] + 2], [P[0] + 1.5, P[1] + 1.5], [P[0], P[1] + 1]];

function Flag({ verts, toneName, dashed, faint }: { verts: Vec2[]; toneName: "brand" | "soft" | "good" | "ink"; dashed?: boolean; faint?: boolean }) {
  const op = faint ? 0.45 : 1;
  return (
    <>
      <Polygon points={[verts[1], verts[2], verts[3]]} tone={toneName} fillOpacity={dashed ? 0.08 : 0.3} weight={2} dashed={dashed} opacity={op} />
      <Segment from={verts[0]} to={verts[1]} tone={toneName} weight={3} dashed={dashed} opacity={op} />
    </>
  );
}

/** 좌표를 색으로: (주황 x, 보라 y). swap이면 첫째 칸이 보라(원래 y에서 왔으니) */
function Coord({ p, swap }: { p: Vec2; swap?: boolean }) {
  return (
    <span className="whitespace-nowrap">
      (<span className={`font-bold ${swap ? PURPLE : GOLD}`}>{fm(p[0])}</span>, <span className={`font-bold ${swap ? GOLD : PURPLE}`}>{fm(p[1])}</span>)
    </span>
  );
}

/** 이동 규칙을 좌표 말로 */
function Rule({ move, m, n }: { move: Move; m: number; n: number }) {
  const X = <span className={`font-bold ${GOLD}`}>x</span>;
  const Y = <span className={`font-bold ${PURPLE}`}>y</span>;
  const sgn = (v: number) => (v === 0 ? "" : v > 0 ? ` + ${fm(v)}` : ` − ${fm(-v)}`);
  const right =
    move === "shift" ? (
      <>
        {X}
        {sgn(m)}, {Y}
        {sgn(n)}
      </>
    ) : move === "xAxis" ? (
      <>
        {X}, −{Y}
      </>
    ) : move === "yAxis" ? (
      <>
        −{X}, {Y}
      </>
    ) : move === "origin" ? (
      <>
        −{X}, −{Y}
      </>
    ) : (
      <>
        {Y}, {X}
      </>
    );
  return (
    <span className="whitespace-nowrap">
      ({X}, {Y}) → ({right})
    </span>
  );
}

function useMoveControls(p: { move: Move; moves: Move[]; m: number; n: number; lock: boolean | string[] }) {
  const [move, setMove] = useState<Move>(p.move);
  const [m, setM] = useState(p.m);
  const [n, setN] = useState(p.n);
  const controls = (
    <>
      {!isLocked(p.lock, "move") && p.moves.length > 1 && (
        <Segmented label="이동 고르기" value={move} onChange={setMove} options={p.moves.map((v) => ({ value: v, label: MOVE_LABEL[v] }))} />
      )}
      {move === "shift" && !isLocked(p.lock, "m") && <Slider label="m (x축 방향으로)" value={m} onChange={setM} min={-6} max={6} step={1} tone="gold" marks />}
      {move === "shift" && !isLocked(p.lock, "n") && <Slider label="n (y축 방향으로)" value={n} onChange={setN} min={-6} max={6} step={1} tone="algebra" marks />}
    </>
  );
  return { move, m: move === "shift" ? m : 0, n: move === "shift" ? n : 0, controls };
}

export default function FigureMoveMirror({ params, onState }: WidgetProps<Params, FigureMoveMirrorState>) {
  const p = withDefaults(params, {
    mode: "point" as string,
    move: "shift" as string,
    moves: ALL_MOVES as string[],
    P: [2, 1] as number[],
    m: 0,
    n: 0,
    figure: "parabola" as string,
    shape: undefined as number[] | undefined,
    target: ["yx"] as string[],
    hide: [] as string[],
    view: [-7, 7, -7, 7] as number[],
    lock: false as boolean | string[],
  });
  const moves = (Array.isArray(p.moves) ? p.moves : ALL_MOVES).filter((v): v is Move => (ALL_MOVES as string[]).includes(v));
  const move0: Move = (ALL_MOVES as string[]).includes(p.move) ? (p.move as Move) : moves[0] ?? "shift";
  const view = Array.isArray(p.view) && p.view.length === 4 ? p.view : [-7, 7, -7, 7];
  const P0: Vec2 = Array.isArray(p.P) && p.P.length === 2 ? [p.P[0], p.P[1]] : [2, 1];
  const ctl = { move: move0, moves: moves.length ? moves : ALL_MOVES, m: p.m, n: p.n, lock: p.lock };
  if (p.mode === "chain") {
    const target = (Array.isArray(p.target) ? p.target : ["yx"]).filter((v): v is Op => (OPS as string[]).includes(v));
    const hide = Array.isArray(p.hide) ? p.hide : [];
    return <Chain P0={P0} target={target} ops={OPS.filter((o) => !hide.includes(o))} view={view} onState={onState} />;
  }
  if (p.mode === "equation") {
    const fig: Figure = p.figure === "circle" || p.figure === "line" ? p.figure : "parabola";
    const def = fig === "circle" ? [1, 2, 2] : fig === "line" ? [2, 1] : [1, 0, 0];
    const shape = Array.isArray(p.shape) && p.shape.length === def.length ? p.shape : def;
    return <Equation fig={fig} shape={shape} ctl={ctl} view={view} onState={onState} />;
  }
  return <PointMode P0={P0} ctl={ctl} view={view} lockP={isLocked(p.lock, "P")} onState={onState} />;
}

type Report = WidgetProps<Params, FigureMoveMirrorState>["onState"];
type Ctl = { move: Move; moves: Move[]; m: number; n: number; lock: boolean | string[] };
const BASE = { ops: [] as string[], flag: [] as Vec2[], match: false, figure: "parabola" as Figure, shape: [] as number[], sideways: false, eq: "" };

/** 거울(대칭축)과 원점 표시 */
function Mirror({ move, view }: { move: Move; view: number[] }) {
  const [xMin, xMax, yMin, yMax] = view;
  if (move === "xAxis") return <Segment from={[xMin, 0]} to={[xMax, 0]} tone="data" weight={4} opacity={0.6} />;
  if (move === "yAxis") return <Segment from={[0, yMin]} to={[0, yMax]} tone="data" weight={4} opacity={0.6} />;
  if (move === "yx") {
    const lo = Math.max(xMin, yMin);
    const hi = Math.min(xMax, yMax);
    return (
      <>
        <Segment from={[lo, lo]} to={[hi, hi]} tone="data" weight={4} opacity={0.6} />
        <Label x={hi - 0.5} y={hi - 0.5} place="se" tone="data" weight="bold">y = x</Label>
      </>
    );
  }
  if (move === "origin") return <Point x={0} y={0} tone="data" radius={7} />;
  return null;
}

/* ───────── point: 점 하나와 깃발 ───────── */
function PointMode({ P0, ctl, view, lockP, onState }: { P0: Vec2; ctl: Ctl; view: number[]; lockP: boolean; onState: Report }) {
  const [P, setP] = useState<Vec2>(P0);
  const { move, m, n, controls } = useMoveControls(ctl);
  const P2 = apply(move, P, m, n);
  const flag = flagAt(P);
  const flag2 = flag.map((q) => apply(move, q, m, n));
  useReportState(onState, { ...BASE, mode: "point", move, m, n, P, P2, flag: flag2 });
  const [xMin, xMax, yMin, yMax] = view;
  const same = P[0] === P2[0] && P[1] === P2[1];
  return (
    <WidgetFrame
      hint="깃대 밑동 P를 끌고, 이동을 골라 보세요"
      readout={
        <>
          <Readout label="규칙" tone="ink">
            <Rule move={move} m={m} n={n} />
          </Readout>
          <Readout label="P" tone="ink">
            <Coord p={P} />
          </Readout>
          <Readout label="P′" tone="brand" emphasis>
            <Coord p={P2} swap={move === "yx"} />
          </Readout>
          {same && <Readout tone="soft">P가 제자리에 있어요</Readout>}
        </>
      }
      controls={controls}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`${MOVE_LABEL[move]}: 점 ${josa(`P(${fm(P[0])}, ${fm(P[1])})`, "이/가")} ${josa(`P′(${fm(P2[0])}, ${fm(P2[1])})`, "으로/로")}`}>
        <Mirror move={move} view={view} />
        {move === "shift" && (m !== 0 || n !== 0) && (
          <>
            {m !== 0 && <Vector from={P} to={[P[0] + m, P[1]]} tone="gold" weight={2.5} />}
            {n !== 0 && <Vector from={[P[0] + m, P[1]]} to={P2} tone="algebra" weight={2.5} />}
          </>
        )}
        {move !== "shift" && !same && <Segment from={P} to={P2} tone="soft" weight={1.5} dashed />}
        <Flag verts={flag} toneName="soft" faint />
        <Flag verts={flag2} toneName="brand" />
        <Point x={P2[0]} y={P2[1]} tone="brand" radius={6} />
        <Label x={P2[0]} y={P2[1]} place="sw" tone="brand" weight="bold">P′</Label>
        {lockP ? <Point x={P[0]} y={P[1]} radius={6} /> : <DragPoint x={P[0]} y={P[1]} onChange={setP} label="깃대 밑동 P" snap={1} tone="ink" bubble={(q) => `P(${fm(q[0])}, ${fm(q[1])})`} />}
        <Label x={P[0]} y={P[1]} place="sw" weight="bold">P</Label>
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── chain: 이동을 쌓아 목표 깃발에 겹치기 ───────── */
function Chain({ P0, target, ops: buttons, view, onState }: { P0: Vec2; target: Op[]; ops: Op[]; view: number[]; onState: Report }) {
  const [ops, setOps] = useState<Op[]>([]);
  const start = flagAt(P0);
  const cur = start.map((q) => ops.reduce((acc, op) => applyOp(op, acc), q));
  const goal = start.map((q) => target.reduce((acc, op) => applyOp(op, acc), q));
  const match = cur.every((q, i) => Math.abs(q[0] - goal[i][0]) < 1e-9 && Math.abs(q[1] - goal[i][1]) < 1e-9);
  useReportState(onState, { ...BASE, mode: "chain", move: "shift", m: 0, n: 0, P: P0, P2: cur[0], ops, flag: cur, match });
  const [xMin, xMax, yMin, yMax] = view;
  const recent = ops.slice(-6);
  return (
    <WidgetFrame
      hint="단추를 눌러 파란 깃발을 점선 깃발에 겹쳐 보세요"
      readout={
        <>
          <Readout label="밑동" tone="brand">
            <Coord p={cur[0]} />
          </Readout>
          <Readout label="목표 밑동" tone="soft">
            <Coord p={goal[0]} />
          </Readout>
          <Readout label="한 이동" tone="ink">{ops.length ? `${ops.length}번${ops.length > recent.length ? " · …" : " ·"} ${recent.map((o) => OP_SHORT[o]).join(", ")}` : "아직 없음"}</Readout>
          <Readout tone={match ? "good" : "soft"} emphasis={match}>
            {match ? "딱 겹쳤어요!" : "아직 안 겹쳐요"}
          </Readout>
        </>
      }
      controls={
        <div className="flex min-w-0 flex-wrap gap-2">
          {buttons.map((op) => (
            <KitButton key={op} variant="secondary" onClick={() => setOps((o) => [...o, op])}>
              {OP_LABEL[op]}
            </KitButton>
          ))}
          <KitButton variant="ghost" onClick={() => setOps([])} disabled={!ops.length}>
            처음으로
          </KitButton>
        </div>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`처음 깃발 밑동 (${fm(P0[0])}, ${fm(P0[1])}), 지금 밑동 (${fm(cur[0][0])}, ${fm(cur[0][1])}), 목표 밑동 (${fm(goal[0][0])}, ${fm(goal[0][1])})`}>
        <Segment from={[Math.max(xMin, yMin), Math.max(xMin, yMin)]} to={[Math.min(xMax, yMax), Math.min(xMax, yMax)]} tone="data" weight={1.5} dashed opacity={0.6} />
        <Label x={Math.min(xMax, yMax) - 0.5} y={Math.min(xMax, yMax) - 0.5} place="se" tone="data">y = x</Label>
        <Flag verts={start} toneName="soft" faint />
        <Flag verts={goal} toneName={match ? "good" : "ink"} dashed />
        <Flag verts={cur} toneName={match ? "good" : "brand"} />
        <Point x={cur[0][0]} y={cur[0][1]} tone={match ? "good" : "brand"} radius={6} />
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── equation: 도형의 식 옮기기 ───────── */

/** (v − c)² 꼴 글자 */
const sq = (v: string, c: number) => (Math.abs(c) < 1e-9 ? `${v}²` : `(${v} ${c > 0 ? "−" : "+"} ${fm(Math.abs(c))})²`);
const plus = (c: number) => (Math.abs(c) < 1e-9 ? "" : ` ${c > 0 ? "+" : "−"} ${fm(Math.abs(c))}`);
const coef = (s: number) => (s === 1 ? "" : s === -1 ? "−" : fm(s));
function linear(a: number, b: number, lhs: string, v: string) {
  const ax = a === 0 ? "" : `${coef(a)}${v}`;
  if (!ax) return `${lhs} = ${fm(b)}`;
  return `${lhs} = ${ax}${plus(b)}`;
}

/** 도형의 식(글자) */
function eqText(fig: Figure, sh: number[], sideways: boolean) {
  if (fig === "circle") return `${sq("x", sh[0])} + ${sq("y", sh[1])} = ${fm(sh[2] * sh[2])}`;
  if (fig === "parabola") {
    const [s, pp, q] = sh;
    return sideways ? `x = ${coef(s)}${sq("y", pp)}${plus(q)}` : `y = ${coef(s)}${sq("x", pp)}${plus(q)}`;
  }
  return sideways ? linear(sh[0], sh[1], "x", "y") : linear(sh[0], sh[1], "y", "x");
}

/** 이동한 도형의 값: 원은 중심을 옮기고, 포물선·직선은 식을 바꾼다. yx면 x와 y가 바뀐 꼴(sideways) */
function movedShape(fig: Figure, sh: number[], move: Move, m: number, n: number): { shape: number[]; sideways: boolean } {
  if (fig === "circle") {
    const c = apply(move, [sh[0], sh[1]], m, n);
    return { shape: [c[0], c[1], sh[2]], sideways: false };
  }
  if (fig === "parabola") {
    const [s, pp, q] = sh;
    if (move === "shift") return { shape: [s, pp + m, q + n], sideways: false };
    if (move === "xAxis") return { shape: [-s, pp, -q], sideways: false };
    if (move === "yAxis") return { shape: [s, -pp, q], sideways: false };
    if (move === "origin") return { shape: [-s, -pp, -q], sideways: false };
    return { shape: [s, pp, q], sideways: true };
  }
  const [a, b] = sh;
  if (move === "shift") return { shape: [a, b - a * m + n], sideways: false };
  if (move === "xAxis") return { shape: [-a, -b], sideways: false };
  if (move === "yAxis") return { shape: [-a, b], sideways: false };
  if (move === "origin") return { shape: [a, -b], sideways: false };
  return { shape: [a, b], sideways: true };
}

/** 원래 도형 위의 점(매개변수 t) */
function pointOn(fig: Figure, sh: number[], t: number): Vec2 {
  if (fig === "circle") {
    const ang = (t * Math.PI) / 180;
    return [sh[0] + sh[2] * Math.cos(ang), sh[1] + sh[2] * Math.sin(ang)];
  }
  if (fig === "parabola") return [t, sh[0] * (t - sh[1]) ** 2 + sh[2]];
  return [t, sh[0] * t + sh[1]];
}

/** 새 식에서 x, y 자리에 넣는 글자(되돌린 좌표) */
function subsText(move: Move, m: number, n: number): [string, string] {
  const sh = (v: string, k: number) => (k === 0 ? v : `(${v} ${k > 0 ? "−" : "+"} ${fm(Math.abs(k))})`);
  if (move === "shift") return [sh("x", m), sh("y", n)];
  if (move === "xAxis") return ["x", "(−y)"];
  if (move === "yAxis") return ["(−x)", "y"];
  if (move === "origin") return ["(−x)", "(−y)"];
  return ["y", "x"];
}
/** 원래 식의 x, y 자리에 X, Y를 그대로 넣은 글자(정리하기 전) */
function substituted(fig: Figure, sh: number[], X: string, Y: string) {
  if (fig === "circle") return `${sq(X, sh[0])} + ${sq(Y, sh[1])} = ${fm(sh[2] * sh[2])}`;
  if (fig === "parabola") return `${Y} = ${coef(sh[0])}${sq(X, sh[1])}${plus(sh[2])}`;
  const ax = sh[0] === 0 ? "" : `${coef(sh[0])}${X}`;
  return ax ? `${Y} = ${ax}${plus(sh[1])}` : `${Y} = ${fm(sh[1])}`;
}

/** 새 식에서 x, y 자리에 넣는 것(되돌린 좌표) */
function Substitute({ move, m, n }: { move: Move; m: number; n: number }) {
  const X = (s: string) => <span className={`font-bold ${GOLD}`}>{s}</span>;
  const Y = (s: string) => <span className={`font-bold ${PURPLE}`}>{s}</span>;
  const sh = (v: string, k: number) => (k === 0 ? v : `${v} ${k > 0 ? "−" : "+"} ${fm(Math.abs(k))}`);
  const [xs, ys] =
    move === "shift"
      ? [X(m === 0 ? "x" : `(${sh("x", m)})`), Y(n === 0 ? "y" : `(${sh("y", n)})`)]
      : move === "xAxis"
        ? [X("x"), Y("(−y)")]
        : move === "yAxis"
          ? [X("(−x)"), Y("y")]
          : move === "origin"
            ? [X("(−x)"), Y("(−y)")]
            : [Y("y"), X("x")];
  return (
    // 320 폭에서는 한 줄에 안 들어간다. x 쪽과 y 쪽 사이에서만 줄을 바꾼다
    <>
      <span className="whitespace-nowrap">
        <V>x</V> 자리에 {xs},
      </span>{" "}
      <span className="whitespace-nowrap">
        <V>y</V> 자리에 {ys}
      </span>
    </>
  );
}

function Equation({ fig, shape, ctl, view, onState }: { fig: Figure; shape: number[]; ctl: Ctl; view: number[]; onState: Report }) {
  const { move, m, n, controls } = useMoveControls(ctl);
  const tRange = fig === "circle" ? { min: 0, max: 330, step: 30 } : { min: -3, max: 3, step: 0.5 };
  const [t, setT] = useState(fig === "circle" ? 0 : 1);
  const moved = movedShape(fig, shape, move, m, n);
  const eq = eqText(fig, moved.shape, moved.sideways);
  const back = pointOn(fig, shape, t); // 원래 도형 위의 점 = Q를 되돌린 점
  const Q = apply(move, back, m, n);
  useReportState(onState, {
    ...BASE,
    mode: "equation",
    move,
    m,
    n,
    P: [clean(back[0]), clean(back[1])],
    P2: [clean(Q[0]), clean(Q[1])],
    figure: fig,
    shape: moved.shape.map(clean),
    sideways: moved.sideways,
    eq,
  });
  const [xMin, xMax, yMin, yMax] = view;
  const draw = (sh: number[], sideways: boolean, toneName: "soft" | "brand", weight: number) => {
    if (fig === "circle") return <Circle center={[sh[0], sh[1]]} r={sh[2]} tone={toneName} weight={weight} />;
    if (fig === "parabola") {
      const [s, pp, q] = sh;
      if (sideways) return <ParametricPlot xy={(u) => [s * (u - pp) ** 2 + q, u]} t={[yMin, yMax]} tone={toneName} weight={weight} />;
      return <FunctionPlot f={(x) => s * (x - pp) ** 2 + q} tone={toneName} weight={weight} />;
    }
    const [a, b] = sh;
    if (sideways) return <Line from={[b, 0]} to={[a + b, 1]} tone={toneName} weight={weight} />;
    return <Line from={[0, b]} to={[1, a + b]} tone={toneName} weight={weight} />;
  };
  const backTxt = move === "shift" ? "거꾸로 밀어" : "다시 뒤집어";
  return (
    <WidgetFrame
      hint="이동을 고르고, 점 Q를 움직여 보세요"
      readout={
        <>
          <Readout label="원래 식" tone="soft">{eqText(fig, shape, false)}</Readout>
          <Readout label="규칙" tone="ink">
            <Substitute move={move} m={m} n={n} />
          </Readout>
          <Readout label="넣으면" tone="ink">{substituted(fig, shape, ...subsText(move, m, n))}</Readout>
          <Readout label="정리한 새 식" tone="brand" emphasis>{eq}</Readout>
          <Readout label="Q" tone="brand">
            <Coord p={[clean(Q[0]), clean(Q[1])]} swap={move === "yx"} />
          </Readout>
          <Readout label={`${backTxt} 되돌린 점`} tone="good">
            <Coord p={[clean(back[0]), clean(back[1])]} />
          </Readout>
          <Readout tone="good">되돌린 점은 원래 도형 위에 있어요</Readout>
        </>
      }
      controls={
        <>
          {controls}
          <Slider label="점 Q 옮기기" value={t} onChange={setT} min={tRange.min} max={tRange.max} step={tRange.step} tone="brand" format={(v) => (fig === "circle" ? `${fm(v)}°` : fm(v))} />
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={440} label={`원래 도형 ${josa(eqText(fig, shape, false), "을/를")} ${MOVE_LABEL[move]}한 도형 ${eq}`}>
        <Mirror move={move} view={view} />
        {draw(shape, false, "soft", 2.5)}
        {draw(moved.shape, moved.sideways, "brand", 3)}
        {Math.hypot(Q[0] - back[0], Q[1] - back[1]) > 0.3 && <Vector from={Q} to={back} tone="good" weight={2} dashed headSize={9} />}
        <Point x={back[0]} y={back[1]} tone="good" radius={6} />
        <Point x={Q[0]} y={Q[1]} tone="brand" radius={7} />
        <Label x={Q[0]} y={Q[1]} place="ne" tone="brand" weight="bold">Q</Label>
      </Stage>
    </WidgetFrame>
  );
}
