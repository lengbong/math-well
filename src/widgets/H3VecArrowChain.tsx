"use client";
/**
 * 벡터 = 화살표 이어 붙이기(고3 기하, 벡터의 뜻과 연산).
 * 파란 화살표 a, 주황 화살표 b, 그 결과는 언제나 초록 화살표.
 *
 * params
 * - mode: "move"(화살표 통째로 옮기기: 같은 벡터) | "add"(a 끝에 b 이어 붙이기) | "scale"(k배)
 *         | "sub"(a − b) | "combo"(a를 m번, b를 n번 이어 붙이기). 기본 "add"
 * - a, b: 처음 벡터(정수 성분). 기본 [3, 1], [1, 2]
 * - tail: move 모드에서 화살표의 처음 시작점. 기본 [-3, -2]
 * - k: scale 모드의 처음 배수(−3~3, 0.5 간격). 기본 2
 * - m, n: combo 모드의 처음 횟수(−4~4). 기본 1, 1
 * - parallelogram: add 모드에서 평행사변형을 처음부터 보일지. 기본 false
 * - negB: sub 모드에서 −b 이어 붙이기를 처음부터 보일지. 기본 false
 * - comp: 값 표시줄에 "오른쪽 3칸, 위로 1칸" 대신 성분 (3, 1)로 보일지. 기본 false
 * - target: 별(★) [x, y] — 초록 화살표의 끝점이 닿을 곳
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 7, -4, 6]
 * - lock: true | ["a", "b", "k", "m", "n", "tail"]
 *
 * onState: { mode, tail, a, b, k, m, n, result, end }
 *  - result: 초록 화살표의 성분(move 모드에서는 a), end: 초록 화살표 끝점의 좌표
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  useStage,
  Point,
  Polygon,
  Readout,
  Slider,
  Stage,
  Stepper,
  Tex,
  Toggle,
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "화살표 이어 붙이기",
  description: "벡터를 화살표로 끌어 보고, 화살표를 이어 붙여 덧셈·뺄셈·실수배를 눈으로 확인해요.",
  strand: "geometry",
  lab: true,
};

type Mode = "move" | "add" | "scale" | "sub" | "combo";

export interface H3VecArrowChainState {
  mode: Mode;
  tail: Vec2;
  a: Vec2;
  b: Vec2;
  k: number;
  m: number;
  n: number;
  result: Vec2;
  end: Vec2;
}

const A_TONE: Tone = "function";
const B_TONE: Tone = "gold";
const R_TONE: Tone = "geometry";

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && Number.isFinite(x)) ? [v[0], v[1]] : d);
const add = (p: Vec2, q: Vec2): Vec2 => [cleanFloat(p[0] + q[0]), cleanFloat(p[1] + q[1])];
const sub = (p: Vec2, q: Vec2): Vec2 => [cleanFloat(p[0] - q[0]), cleanFloat(p[1] - q[1])];
const mul = (p: Vec2, k: number): Vec2 => [cleanFloat(p[0] * k), cleanFloat(p[1] * k)];
const same = (p: Vec2, q: Vec2) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const tc = (p: Vec2) => `(${fmtNum(p[0])}, ${fmtNum(p[1])})`;

/** 화살표 가운데에서 법선 방향(왼쪽, right면 오른쪽)으로 떨어진 곳에 이름표 */
function ArrowName({ at, from, to, right, tone, tex }: { at: Vec2; from: Vec2; to: Vec2; right: boolean; tone: Tone; tex: string }) {
  const st = useStage();
  const d = sub(to, from);
  const L = Math.hypot(d[0], d[1]) || 1;
  const nx = (right ? d[1] : -d[1]) / L;
  const ny = (right ? -d[0] : d[0]) / L;
  // 글자 폭을 어림해 화살표에서 겹치지 않게: 가로로 누운 법선일수록 더 멀리
  const px = 14 + 18 * Math.abs(nx) * Math.min(tex.length / 8, 2);
  const off = px / st.unitX;
  return <Label x={at[0] + nx * off} y={at[1] + ny * off} place="c" tone={tone} size={16} tex={tex} />;
}

/** 이름표 붙은 화살표. away를 주면 그 점에서 먼 쪽에 이름표를 붙인다 */
function Arrow({ from, to, tone, tex, weight = 4, dashed, opacity, flip, away }: { from: Vec2; to: Vec2; tone: Tone; tex?: string; weight?: number; dashed?: boolean; opacity?: number; flip?: boolean; away?: Vec2 }) {
  if (same(from, to)) return <Point x={from[0]} y={from[1]} tone={tone} radius={4} />;
  const c = mid(from, to);
  let f = flip;
  if (away) {
    const d = sub(to, from);
    const w = sub(away, from);
    const cr = d[0] * w[1] - d[1] * w[0];
    if (Math.abs(cr) > 1e-9) f = cr > 0;
  }
  return (
    <>
      <Vector from={from} to={to} tone={tone} weight={weight} headSize={14} dashed={dashed} opacity={opacity} />
      {tex && <ArrowName at={c} from={from} to={to} right={!!f} tone={tone} tex={tex} />}
    </>
  );
}

function Star({ at }: { at: Vec2 }) {
  return (
    <>
      <Point x={at[0]} y={at[1]} tone="gold" radius={10} hollow />
      <Label x={at[0]} y={at[1]} place="c" tone="gold" size={16} weight="bold">★</Label>
    </>
  );
}

export default function H3VecArrowChain({ params, onState }: WidgetProps<Record<string, unknown>, H3VecArrowChainState>) {
  const p = withDefaults(params, {
    mode: "add" as string,
    a: [3, 1] as number[],
    b: [1, 2] as number[],
    tail: [-3, -2] as number[],
    k: 2,
    m: 1,
    n: 1,
    parallelogram: false,
    negB: false,
    comp: false,
    target: undefined as number[] | undefined,
    view: [-5, 7, -4, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode: Mode = (["move", "add", "scale", "sub", "combo"] as const).includes(p.mode as Mode) ? (p.mode as Mode) : "add";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 7, -4, 6];
  const lk = (k: string) => isLocked(p.lock, k);
  const inView = (q: Vec2): Vec2 => [clamp(Math.round(q[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(q[1]), Math.ceil(yMin), Math.floor(yMax))];
  const R = (q: Vec2): Vec2 => [Math.round(q[0]), Math.round(q[1])];

  const [a, setA] = useState<Vec2>(() => R(vec(p.a, [3, 1])));
  const [b, setB] = useState<Vec2>(() => R(vec(p.b, [1, 2])));
  const tail0 = inView(vec(p.tail, [-3, -2]));
  const [tail, setTail] = useState<Vec2>(tail0);
  const [k, setK] = useState(() => clamp(Math.round(p.k * 2) / 2, -3, 3));
  const [m, setM] = useState(() => clamp(Math.round(p.m), -4, 4));
  const [n, setN] = useState(() => clamp(Math.round(p.n), -4, 4));
  const [para, setPara] = useState(p.parallelogram);
  const [negB, setNegB] = useState(p.negB);
  const target = p.target ? vec(p.target, [0, 0]) : null;

  const O: Vec2 = mode === "move" ? tail : [0, 0];
  let result: Vec2;
  if (mode === "move") result = a;
  else if (mode === "add") result = add(a, b);
  else if (mode === "scale") result = mul(a, k);
  else if (mode === "sub") result = sub(a, b);
  else result = add(mul(a, m), mul(b, n));
  // 초록 화살표의 끝점(sub는 b의 끝에서 a의 끝으로 가므로 끝점은 a의 끝)
  const end: Vec2 = mode === "sub" ? a : add(O, result);

  useReportState(onState, { mode, tail, a, b, k, m, n, result, end });

  const hit = !!target && same(end, target);
  const body: ReactNode[] = [];
  const readout: ReactNode[] = [];
  let controls: ReactNode = null;
  let hint = "";

  const compText = (v: Vec2) => {
    if (p.comp) return `(${fmtNum(v[0])}, ${fmtNum(v[1])})`;
    const h = v[0] === 0 ? "" : `${v[0] > 0 ? "오른쪽" : "왼쪽"} ${Math.abs(v[0])}칸`;
    const w = v[1] === 0 ? "" : `${v[1] > 0 ? "위로" : "아래로"} ${Math.abs(v[1])}칸`;
    return [h, w].filter(Boolean).join(", ") || "움직이지 않아요";
  };

  if (mode === "move") {
    hint = lk("tail") ? "끝점을 끌어 화살표를 바꿔 보세요" : "시작점(꼬리)을 끌면 화살표가 통째로 옮겨 가요. 끝점(머리)을 끌면 화살표가 바뀌어요";
    const H = add(tail, a);
    if (!same(tail, tail0)) body.push(<Arrow key="ghost" from={tail0} to={add(tail0, a)} tone="faint" weight={3} dashed />);
    body.push(<Arrow key="a" from={tail} to={H} tone={A_TONE} tex="\vec{a}" />);
    if (!lk("tail")) body.push(<DragPoint key="dt" x={tail[0]} y={tail[1]} snap={1} label="화살표의 시작점" tone="soft" valueText={() => `시작점 ${tc(tail)}`} onChange={(v) => setTail(inView(v))} />);
    if (!lk("a"))
      body.push(
        <DragPoint key="dh" x={H[0]} y={H[1]} snap={1} label="화살표의 끝점" tone={A_TONE} valueText={() => `끝점 ${tc(H)}`} onChange={(v) => setA(sub(inView(v), tail))} />,
      );
    readout.push(
      <Readout key="mv" label="움직임" tone={A_TONE} emphasis>
        {compText(a)}
      </Readout>,
      <Readout key="len" label={<Tex>{"|\\vec{a}|"}</Tex>} tone={A_TONE}>
        <Tex>{lenTex(a)}</Tex>
      </Readout>,
    );
  } else if (mode === "add") {
    hint = lk("a") ? "주황 끝점을 끌어 보세요. 초록 화살표는 어디로 가나요?" : lk("b") ? "파란 끝점을 끌어 보세요. 초록 화살표는 어디로 가나요?" : "파란 끝점과 주황 끝점을 끌어 보세요. 초록 화살표는 어디로 가나요?";
    const Ta = a;
    const Tb = add(a, b);
    if (para) {
      body.push(<Polygon key="pg" points={[O, a, Tb, b]} tone="faint" fillTone={R_TONE} fillOpacity={0.07} weight={1} dashed />);
      body.push(<Arrow key="b2" from={O} to={b} tone={B_TONE} weight={3} dashed opacity={0.75} />);
      body.push(<Arrow key="a2" from={b} to={Tb} tone={A_TONE} weight={3} dashed opacity={0.75} />);
    }
    body.push(<Arrow key="r" from={O} to={Tb} tone={R_TONE} tex="\vec{a} + \vec{b}" weight={5} away={Ta} />);
    body.push(<Arrow key="a" from={O} to={Ta} tone={A_TONE} tex="\vec{a}" away={Tb} />);
    body.push(<Arrow key="b" from={Ta} to={Tb} tone={B_TONE} tex="\vec{b}" away={O} />);
    if (target) body.push(<Star key="star" at={target} />);
    if (!lk("a")) body.push(<DragPoint key="da" x={Ta[0]} y={Ta[1]} snap={1} label="파란 화살표 a의 끝점" tone={A_TONE} valueText={() => `a의 끝 ${tc(Ta)}`} onChange={(v) => setA(inView(v))} />);
    if (!lk("b"))
      body.push(<DragPoint key="db" x={Tb[0]} y={Tb[1]} snap={1} label="주황 화살표 b의 끝점" tone={B_TONE} valueText={() => `b의 끝 ${tc(Tb)}`} onChange={(v) => setB(sub(inView(v), a))} />);
    readout.push(
      <Readout key="a" label={<Tex>{"\\vec{a}"}</Tex>} tone={A_TONE}>
        {compText(a)}
      </Readout>,
      <Readout key="b" label={<Tex>{"\\vec{b}"}</Tex>} tone={B_TONE}>
        {compText(b)}
      </Readout>,
      <Readout key="r" label={<Tex>{"\\vec{a} + \\vec{b}"}</Tex>} tone={R_TONE} emphasis>
        {compText(result)}
      </Readout>,
    );
    controls = <Toggle label="b를 먼저 붙여 보기(평행사변형)" checked={para} onChange={setPara} tone={R_TONE} />;
  } else if (mode === "scale") {
    hint = "k를 바꿔 보세요. 초록 화살표는 파란 화살표와 어떤 관계인가요?";
    // 정수 배면 파란 화살표를 그만큼 이어 붙인 마디를 보여 준다
    const whole = Number.isInteger(k) ? Math.abs(k) : 0;
    const dir = k < 0 ? mul(a, -1) : a;
    for (let i = 0; i < whole; i++) {
      const s = mul(dir, i);
      const e = mul(dir, i + 1);
      body.push(<Vector key={`c${i}`} from={s} to={e} tone={A_TONE} weight={2.5} headSize={10} opacity={0.5} />);
    }
    if (k !== 0) body.push(<Arrow key="r" from={O} to={result} tone={R_TONE} tex={`${k === -1 ? "-" : fmtK(k)}\\vec{a}`} weight={7} opacity={0.55} flip />);
    else body.push(<Point key="z" x={0} y={0} tone={R_TONE} radius={6} />);
    body.push(<Arrow key="a" from={O} to={a} tone={A_TONE} tex="\vec{a}" weight={4} />);
    if (target) body.push(<Star key="star" at={target} />);
    if (!lk("a")) body.push(<DragPoint key="da" x={a[0]} y={a[1]} snap={1} label="파란 화살표 a의 끝점" tone={A_TONE} valueText={() => `a의 끝 ${tc(a)}`} onChange={(v) => setA(inView(v))} />);
    readout.push(
      <Readout key="r" label={<Tex>{`${fmtK(k)}\\vec{a}`}</Tex>} tone={R_TONE} emphasis>
        {k === 0 ? "길이가 0인 화살표(영벡터)" : `${compText(result)} · 방향은 ${k > 0 ? "a와 같아요" : "a와 반대예요"}`}
      </Readout>,
      <Readout key="len" label="길이" tone={R_TONE}>
        <Tex>{`|${fmtK(k)}\\vec{a}| = ${fmtNum(Math.abs(k))} \\times |\\vec{a}|`}</Tex>
      </Readout>,
    );
    controls = !lk("k") && <Slider label="배수 k" value={k} onChange={setK} min={-3} max={3} step={0.5} marks={[-3, -2, -1, 0, 1, 2, 3]} tone={R_TONE} />;
  } else if (mode === "sub") {
    hint = "두 끝점을 끌어 보세요. 초록 화살표는 어디에서 어디로 가나요?";
    if (negB) {
      const nb = mul(b, -1);
      body.push(<Arrow key="nb" from={a} to={add(a, nb)} tone={B_TONE} tex="-\vec{b}" weight={3} dashed />);
      body.push(<Arrow key="r2" from={O} to={add(a, nb)} tone={R_TONE} weight={3} dashed opacity={0.7} />);
    }
    body.push(<Arrow key="a" from={O} to={a} tone={A_TONE} tex="\vec{a}" away={b} />);
    body.push(<Arrow key="b" from={O} to={b} tone={B_TONE} tex="\vec{b}" away={a} />);
    body.push(<Arrow key="r" from={b} to={a} tone={R_TONE} tex="\vec{a} - \vec{b}" weight={5} away={O} />);
    if (target) body.push(<Star key="star" at={target} />);
    if (!lk("a")) body.push(<DragPoint key="da" x={a[0]} y={a[1]} snap={1} label="파란 화살표 a의 끝점" tone={A_TONE} valueText={() => `a의 끝 ${tc(a)}`} onChange={(v) => setA(inView(v))} />);
    if (!lk("b")) body.push(<DragPoint key="db" x={b[0]} y={b[1]} snap={1} label="주황 화살표 b의 끝점" tone={B_TONE} valueText={() => `b의 끝 ${tc(b)}`} onChange={(v) => setB(inView(v))} />);
    readout.push(
      <Readout key="r" label={<Tex>{"\\vec{a} - \\vec{b}"}</Tex>} tone={R_TONE} emphasis>
        {`주황 끝 → 파란 끝: ${compText(result)}`}
      </Readout>,
    );
    controls = <Toggle label="−b를 a 끝에 이어 붙여 보기" checked={negB} onChange={setNegB} tone={B_TONE} />;
  } else {
    hint = "m과 n을 바꿔 파란 화살표와 주황 화살표를 이어 붙여 보세요";
    // a를 m번(음수면 반대로) 이어 붙인 뒤 b를 n번
    let cur: Vec2 = [0, 0];
    const da = m < 0 ? mul(a, -1) : a;
    for (let i = 0; i < Math.abs(m); i++) {
      const nx = add(cur, da);
      body.push(<Vector key={`a${i}`} from={cur} to={nx} tone={A_TONE} weight={3.5} headSize={12} />);
      cur = nx;
    }
    const db = n < 0 ? mul(b, -1) : b;
    for (let i = 0; i < Math.abs(n); i++) {
      const nx = add(cur, db);
      body.push(<Vector key={`b${i}`} from={cur} to={nx} tone={B_TONE} weight={3.5} headSize={12} />);
      cur = nx;
    }
    if (!same(result, [0, 0])) body.push(<Arrow key="r" from={O} to={result} tone={R_TONE} weight={5} opacity={0.8} />);
    body.push(<Point key="o" x={0} y={0} tone="ink" radius={4} />);
    if (target) body.push(<Star key="star" at={target} />);
    body.push(<Point key="e" x={result[0]} y={result[1]} tone={R_TONE} radius={6} />);
    readout.push(
      <Readout key="r" label="초록 화살표" tone={R_TONE} emphasis>
        <Tex>{`${fmtK(m)}\\vec{a} ${n < 0 ? "-" : "+"} ${fmtK(Math.abs(n))}\\vec{b}`}</Tex>
      </Readout>,
      <Readout key="e" label="끝점" tone={R_TONE}>
        {tc(result)}
      </Readout>,
    );
    controls = (
      <div className="flex min-w-0 flex-wrap gap-3">
        {!lk("m") && <Stepper label="파란 화살표 a를 몇 번(m)" value={m} onChange={setM} min={-4} max={4} tone={A_TONE} />}
        {!lk("n") && <Stepper label="주황 화살표 b를 몇 번(n)" value={n} onChange={setN} min={-4} max={4} tone={B_TONE} />}
      </div>
    );
  }

  if (target && hit) readout.push(<Readout key="hit" tone="good" emphasis>★에 딱 닿았어요!</Readout>);

  return (
    <WidgetFrame hint={hint} readout={<>{readout}</>} controls={controls || undefined}>
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes={mode !== "move"} maxHeight={440} label="격자 위의 화살표(벡터)">
        {body}
      </Stage>
    </WidgetFrame>
  );
}

/** k를 계수로: 1 → "", −1 → "-", 2 → "2", 0.5 → "\frac{1}{2}" */
function fmtK(k: number): string {
  if (k === 1) return "";
  if (k === -1) return "-";
  if (Number.isInteger(k)) return String(k);
  const twice = Math.round(k * 2);
  return `${twice < 0 ? "-" : ""}\\frac{${Math.abs(twice)}}{2}`;
}

/** 화살표 길이를 √ 꼴로 */
function lenTex(v: Vec2): string {
  const s = v[0] * v[0] + v[1] * v[1];
  const r = Math.round(Math.sqrt(s));
  return r * r === s ? String(r) : `\\sqrt{${s}}`;
}
