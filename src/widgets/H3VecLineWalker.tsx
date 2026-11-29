"use client";
/**
 * 벡터로 직선 만들기(고3 기하, 벡터를 이용한 직선의 방정식).
 * - direction: 점 A에서 파란 방향벡터 u를 t번 이어 걸으면 초록 점 P = A + t·u. t를 바꾸면 발자국이 직선을 그린다.
 * - normal: 보라 법선벡터 n에 수직인 방향으로만 갈 수 있다. 점 P를 끌면 n·AP(내적)가 보이고, 0인 곳이 직선.
 *
 * params
 * - mode: "direction" | "normal". 기본 "direction"
 * - A: 지나는 점. 기본 [-2, -1]
 * - u: 방향벡터(정수 성분). 기본 [2, 1]
 * - n: 법선벡터(정수 성분). 기본 [1, 2]
 * - t: 처음 t(−4~4, 0.5 간격). 기본 1
 * - P: normal 모드에서 움직이는 점. 기본 [2, 2]
 * - trail: direction 모드에서 지나온 직선을 처음부터 보일지. 기본 false
 * - showLine: normal 모드에서 직선을 처음부터 보일지. 기본 false
 * - showEq: 직선의 방정식(값 표시줄)을 보일지. 기본 false
 * - targets: 별(★) 목록 [[x, y], …]
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -4, 6]
 * - lock: true | ["A", "u", "n", "t", "P"]
 *
 * onState: { mode, A, u, n, t, P, dotN, through: 직선이 지나는 별의 수 }
 *  - direction 모드의 P = A + t·u, normal 모드의 P = 끄는 점. dotN = n·(P − A)
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  Toggle,
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  texParen,
  useReportState,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "방향벡터로 걷기",
  description: "한 점에서 방향벡터를 t번 이어 걸으며 직선을 그려요. 법선벡터에 수직인 곳만 모아도 직선이 돼요.",
  strand: "geometry",
  lab: true,
};

type Mode = "direction" | "normal";
export interface H3VecLineWalkerState {
  mode: Mode;
  A: Vec2;
  u: Vec2;
  n: Vec2;
  t: number;
  P: Vec2;
  dotN: number;
  through: number;
}

const U_TONE: Tone = "function";
const N_TONE: Tone = "algebra";
const P_TONE: Tone = "geometry";

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && Number.isFinite(x)) ? [v[0], v[1]] : d);
const tc = (p: Vec2) => `(${fmtNum(p[0])}, ${fmtNum(p[1])})`;
const nz = (v: Vec2) => v[0] !== 0 || v[1] !== 0;

function Star({ at, on }: { at: Vec2; on: boolean }) {
  return (
    <>
      <Point x={at[0]} y={at[1]} tone={on ? "good" : "gold"} radius={10} hollow />
      <Label x={at[0]} y={at[1]} place="c" tone={on ? "good" : "gold"} size={16} weight="bold">★</Label>
    </>
  );
}

/** a(x − x₁) 꼴: 계수가 1이면 생략, 0이면 항을 없앤다 */
function termTex(c: number, v: string, x1: number): string {
  const inner = x1 === 0 ? v : `(${v} ${x1 > 0 ? "-" : "+"} ${Math.abs(x1)})`;
  if (c === 1) return inner;
  if (c === -1) return `-${inner}`;
  return `${c}${inner}`;
}

export default function H3VecLineWalker({ params, onState }: WidgetProps<Record<string, unknown>, H3VecLineWalkerState>) {
  const p = withDefaults(params, {
    mode: "direction" as string,
    A: [-2, -1] as number[],
    u: [2, 1] as number[],
    n: [1, 2] as number[],
    t: 1,
    P: [2, 2] as number[],
    trail: false,
    showLine: false,
    showEq: false,
    targets: [] as number[][],
    view: [-5, 6, -4, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "normal" ? "normal" : "direction";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 6, -4, 6];
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const R = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), -4, 4), clamp(Math.round(v[1]), -4, 4)];
  const lk = (k: string) => isLocked(p.lock, k);

  const [A, setA] = useState<Vec2>(() => fit(vec(p.A, [-2, -1])));
  const [u, setU] = useState<Vec2>(() => R(vec(p.u, [2, 1])));
  const [n, setN] = useState<Vec2>(() => R(vec(p.n, [1, 2])));
  const [t, setT] = useState(() => clamp(Math.round(p.t * 2) / 2, -4, 4));
  const [Pn, setPn] = useState<Vec2>(() => fit(vec(p.P, [2, 2])));
  const [trail, setTrail] = useState(p.trail);
  const [showLine, setShowLine] = useState(p.showLine);
  const targets = (Array.isArray(p.targets) ? p.targets : []).map((q) => vec(q, [0, 0]));

  const P: Vec2 = mode === "direction" ? [cleanFloat(A[0] + t * u[0]), cleanFloat(A[1] + t * u[1])] : Pn;
  const AP: Vec2 = [cleanFloat(P[0] - A[0]), cleanFloat(P[1] - A[1])];
  const dotN = cleanFloat(n[0] * AP[0] + n[1] * AP[1]);
  // 직선이 별을 지나는지: direction 모드는 (Q − A) ∥ u, normal 모드는 n·(Q − A) = 0
  const onLine = (q: Vec2) => {
    const d: Vec2 = [q[0] - A[0], q[1] - A[1]];
    return mode === "direction" ? nz(u) && Math.abs(d[0] * u[1] - d[1] * u[0]) < 1e-9 : nz(n) && Math.abs(n[0] * d[0] + n[1] * d[1]) < 1e-9;
  };
  const through = targets.filter(onLine).length;
  useReportState(onState, { mode, A, u, n, t, P, dotN, through });

  const body: ReactNode[] = [];
  const readout: ReactNode[] = [];
  let controls: ReactNode = null;
  let hint: string;

  if (mode === "direction") {
    hint = lk("u") ? "t를 바꿔 초록 점을 걷게 해 보세요" : lk("t") ? "파란 끝점을 끌면 걷는 방향이 바뀌어요" : "t를 바꿔 초록 점을 걷게 해 보세요. 파란 끝점을 끌면 걷는 방향이 바뀌어요";
    const U: Vec2 = [A[0] + u[0], A[1] + u[1]];
    if (trail && nz(u)) body.push(<Line key="line" from={A} to={U} tone={P_TONE} weight={2.5} opacity={0.55} />);
    // 정수 t마다 발자국
    if (nz(u))
      for (let k = -4; k <= 4; k++) {
        const q: Vec2 = [A[0] + k * u[0], A[1] + k * u[1]];
        if (q[0] < xMin || q[0] > xMax || q[1] < yMin || q[1] > yMax) continue;
        body.push(<Point key={`f${k}`} x={q[0]} y={q[1]} tone="soft" radius={2.5} />);
      }
    // A에서 P까지 u를 이어 붙인 마디(정수 t일 때)
    if (Number.isInteger(t) && t !== 0 && nz(u)) {
      const s = Math.sign(t);
      for (let i = 0; i < Math.abs(t); i++) {
        const from: Vec2 = [A[0] + s * i * u[0], A[1] + s * i * u[1]];
        const to: Vec2 = [A[0] + s * (i + 1) * u[0], A[1] + s * (i + 1) * u[1]];
        body.push(<Vector key={`c${i}`} from={from} to={to} tone={P_TONE} weight={3} headSize={11} opacity={0.6} />);
      }
    } else if (t !== 0 && nz(u)) body.push(<Vector key="cP" from={A} to={P} tone={P_TONE} weight={3} headSize={11} opacity={0.6} />);
    if (nz(u)) body.push(<Vector key="u" from={A} to={U} tone={U_TONE} weight={4.5} headSize={14} />);
    body.push(<Label key="ul" x={U[0]} y={U[1]} place="se" gap={12} tone={U_TONE} tex={`\\vec{u}(${u[0]}, ${u[1]})`} />);
    for (const [i, q] of targets.entries()) body.push(<Star key={`s${i}`} at={q} on={onLine(q)} />);
    body.push(<Point key="A" x={A[0]} y={A[1]} tone="ink" radius={5} />);
    body.push(<Label key="Al" x={A[0]} y={A[1]} place="sw" gap={12} weight="bold">{`A${tc(A)}`}</Label>);
    body.push(<Point key="P" x={P[0]} y={P[1]} tone={P_TONE} radius={7} />);
    body.push(<Label key="Pl" x={P[0]} y={P[1]} place="nw" gap={12} tone={P_TONE} weight="bold">{`P${tc(P)}`}</Label>);
    if (!lk("A")) body.push(<DragPoint key="dA" x={A[0]} y={A[1]} snap={1} label="지나는 점 A" valueText={() => `A${tc(A)}`} onChange={(v) => setA(fit(v))} />);
    if (!lk("u"))
      body.push(
        <DragPoint key="dU" x={U[0]} y={U[1]} snap={1} label="방향벡터 u의 끝점" tone={U_TONE} valueText={() => `u(${u[0]}, ${u[1]})`} onChange={(v) => setU(R([v[0] - A[0], v[1] - A[1]]))} />,
      );
    readout.push(
      <Readout key="p" label="초록 점 P" tone={P_TONE} emphasis>
        <Tex>{`\\vec{p} = \\vec{a} + \\textcolor{#059669}{${fmtNum(t).replace("−", "-")}}\\,\\textcolor{#2563eb}{\\vec{u}}`}</Tex>
      </Readout>,
      <Readout key="xy" label="좌표" tone={P_TONE}>
        <Tex>{`(${A[0]} + ${texParen(t)}\\times${texParen(u[0])},\\ ${A[1]} + ${texParen(t)}\\times${texParen(u[1])}) = ${tc(P).replace(/−/g, "-")}`}</Tex>
      </Readout>,
    );
    if (p.showEq && u[0] !== 0 && u[1] !== 0)
      readout.push(
        <Readout key="eq" label="직선" tone={P_TONE}>
          <Tex>{`\\frac{${A[0] === 0 ? "x" : `x ${A[0] > 0 ? "-" : "+"} ${Math.abs(A[0])}`}}{${u[0]}} = \\frac{${A[1] === 0 ? "y" : `y ${A[1] > 0 ? "-" : "+"} ${Math.abs(A[1])}`}}{${u[1]}}`}</Tex>
        </Readout>,
      );
    controls = (
      <div className="flex min-w-0 flex-col gap-2">
        {!lk("t") && <Slider label="걸음 수 t" value={t} onChange={setT} min={-4} max={4} step={0.5} marks={[-4, -3, -2, -1, 0, 1, 2, 3, 4]} tone={P_TONE} />}
        <Toggle label="지나온 길(직선) 보기" checked={trail} onChange={setTrail} tone={P_TONE} />
      </div>
    );
  } else {
    hint = lk("P") ? "보라 끝점을 끌어 법선벡터를 바꿔 보세요. 직선은 어떻게 기울어지나요?" : "초록 점 P를 끌어 보세요. 보라 화살표와 수직이 되는 곳은 어디인가요?";
    const N: Vec2 = [A[0] + n[0], A[1] + n[1]];
    const perp = nz(n) && Math.abs(dotN) < 1e-9 && nz(AP);
    if (showLine && nz(n)) body.push(<Line key="line" from={A} to={[A[0] - n[1], A[1] + n[0]]} tone={P_TONE} weight={2.5} opacity={0.55} />);
    if (nz(AP)) body.push(<Vector key="ap" from={A} to={P} tone={P_TONE} weight={3.5} headSize={12} />);
    if (perp) body.push(<AngleMark key="rt" vertex={A} a={N} b={P} radius={14} tone="good" right />);
    if (nz(n)) body.push(<Vector key="n" from={A} to={N} tone={N_TONE} weight={4.5} headSize={14} />);
    body.push(<Label key="nl" x={N[0]} y={N[1]} place="ne" gap={12} tone={N_TONE} tex={`\\vec{n}(${n[0]}, ${n[1]})`} />);
    for (const [i, q] of targets.entries()) body.push(<Star key={`s${i}`} at={q} on={onLine(q)} />);
    body.push(<Point key="A" x={A[0]} y={A[1]} tone="ink" radius={5} />);
    body.push(<Label key="Al" x={A[0]} y={A[1]} place="sw" gap={12} weight="bold">{`A${tc(A)}`}</Label>);
    body.push(<Label key="Pl" x={P[0]} y={P[1]} place={P[0] >= A[0] ? "se" : "sw"} gap={14} tone={P_TONE} weight="bold">{`P${tc(P)}`}</Label>);
    if (!lk("n"))
      body.push(
        <DragPoint key="dN" x={N[0]} y={N[1]} snap={1} label="법선벡터 n의 끝점" tone={N_TONE} valueText={() => `n(${n[0]}, ${n[1]})`} onChange={(v) => setN(R([v[0] - A[0], v[1] - A[1]]))} />,
      );
    if (lk("P")) body.push(<Point key="P" x={P[0]} y={P[1]} tone={P_TONE} radius={7} />);
    else body.push(<DragPoint key="dP" x={P[0]} y={P[1]} snap={1} label="점 P" tone={P_TONE} valueText={() => `P${tc(P)}`} onChange={(v) => setPn(fit(v))} />);
    readout.push(
      <Readout key="dot" label={<Tex>{"\\textcolor{#7c3aed}{\\vec{n}}\\cdot\\textcolor{#059669}{\\overrightarrow{AP}}"}</Tex>} tone={N_TONE} emphasis>
        <Tex>{`${texParen(n[0])}\\times${texParen(AP[0])} + ${texParen(n[1])}\\times${texParen(AP[1])} = ${fmtNum(dotN).replace("−", "-")}`}</Tex>
      </Readout>,
    );
    if (perp) readout.push(<Readout key="ok" tone="good" emphasis>수직이에요! P는 직선 위에 있어요.</Readout>);
    else if (!nz(AP)) readout.push(<Readout key="at" tone="soft">P가 A와 같은 곳이에요(이 점도 직선 위).</Readout>);
    if (p.showEq && nz(n)) {
      const lhs = [n[0] !== 0 ? termTex(n[0], "x", A[0]) : "", n[1] !== 0 ? termTex(n[1], "y", A[1]) : ""].filter(Boolean).join(" + ").replace("+ -", "- ");
      readout.push(
        <Readout key="eq" label="직선" tone={P_TONE}>
          <Tex>{`${lhs} = 0`}</Tex>
        </Readout>,
      );
    }
    controls = <Toggle label="n·AP = 0인 곳(직선) 보기" checked={showLine} onChange={setShowLine} tone={P_TONE} />;
  }

  return (
    <WidgetFrame hint={hint} readout={<>{readout}</>} controls={controls}>
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={440} label={mode === "direction" ? "점 A에서 방향벡터로 걷는 점 P" : "법선벡터와 수직인 점들이 이루는 직선"}>
        {body}
      </Stage>
    </WidgetFrame>
  );
}
