"use client";
/**
 * 삼각함수의 그래프(고2 대수, 삼각함수): "관람차 높이를 시간 따라 적으면 파도".
 *
 * - "trace": 왼쪽 관람차(반지름 1)의 칸이 돌면, 칸의 높이(sin, 파랑) 또는 가로(cos, 보라)를
 *   오른쪽 그래프에 그 각만큼 옮겨 적는다. 다 돌면 파도 모양 그래프가 된다.
 * - "transform": y = a·f(b(x − p)) + d (f = sin, cos, tan). a는 위아래로 늘이기, b는 좁히기, d는 올리기, p는 옆으로.
 *   주기, 최댓값·최솟값 선을 보여 준다. target을 주면 목표 그래프(주황 점선)와 겹치는지 본다.
 * - "solve": 그래프와 가로선 y = k가 만나는 점 = 방정식 f(x) = k의 해(0 ≤ x < 2π).
 *   부등식을 고르면 그래프가 선보다 위(아래)인 x의 범위를 초록 띠로 칠한다.
 *
 * params
 * - mode: "trace" | "transform" | "solve". 기본 "trace"
 * - fn: "sin" | "cos" | "tan". 기본 "sin" · fnChoice: 함수를 고르는 버튼 보이기. 기본 false
 * - trace: deg(처음 각, 기본 0), maxDeg(기본 360), ghost(남은 그래프 흐리게, 기본 false)
 * - transform: a, b, d, p(라디안, π/6 단위), target: [a, b, d, p?], showShift(기본 false), lock: ["a","b","d","p"], yMax(기본 4)
 * - solve: k(처음 값, 아래 K_LIST 중 하나에 가장 가까운 것), ineq: "eq" | "gt" | "lt"(기본 "eq"), ineqChoice(기본 false)
 *
 * onState
 * - trace: { mode, fn, deg, value }
 * - transform: { mode, fn, a, b, d, p, period, max, min, match }   (max·min: tan이면 null, p는 라디안)
 * - solve: { mode, fn, k, sols(도, 0 이상 360 미만), count, ineq }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Rect,
  Segment,
  Segmented,
  Slider,
  Stage,
  SvgLabelAt,
  Tex,
  WidgetFrame,
  arrowHead,
  fmtNum,
  gcd,
  isLocked,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import { clean, texPi, txtPi } from "./H2TrigShared";

export const meta: WidgetMeta = {
  title: "관람차 높이로 그리는 파도: 삼각함수의 그래프",
  description: "관람차 칸의 높이를 각에 따라 옮겨 적으면 사인 곡선이 돼요. a, b, d를 바꿔 주기와 최댓값·최솟값을 읽고, 가로선으로 삼각방정식·부등식을 풀어요.",
  strand: "function",
  lab: true,
};

type Fn = "sin" | "cos" | "tan";
type Ineq = "eq" | "gt" | "lt";
type Params = {
  mode?: "trace" | "transform" | "solve";
  fn?: Fn;
  fnChoice?: boolean;
  deg?: number;
  maxDeg?: number;
  ghost?: boolean;
  a?: number;
  b?: number;
  d?: number;
  p?: number;
  target?: number[];
  showShift?: boolean;
  yMax?: number;
  k?: number;
  ineq?: Ineq;
  ineqChoice?: boolean;
  lock?: boolean | string[];
};

export type H2TrigWaveGraphState =
  | { mode: "trace"; fn: Fn; deg: number; value: number }
  | { mode: "transform"; fn: Fn; a: number; b: number; d: number; p: number; period: number; max: number | null; min: number | null; match: boolean }
  | { mode: "solve"; fn: Fn; k: number; sols: number[]; count: number; ineq: Ineq };

const F: Record<Fn, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const n2 = (v: number) => fmtNum(v, { digits: 2 });
const PI = Math.PI;
/** x축 눈금: π/2 간격, π로 쓰기 */
const piAxis = (v: number, axis: "x" | "y") => (axis === "x" ? txtPi(Math.round((v * 180) / PI)) : fmtNum(v));

export default function H2TrigWaveGraph({ params, onState }: WidgetProps<Params, H2TrigWaveGraphState>) {
  const p = withDefaults(params, {
    mode: "trace" as string,
    fn: "sin" as string,
    fnChoice: false,
    deg: 0,
    maxDeg: 360,
    ghost: false,
    a: 1,
    b: 1,
    d: 0,
    p: 0,
    target: undefined as number[] | undefined,
    showShift: false,
    yMax: 4,
    k: 0.5,
    ineq: "eq" as string,
    ineqChoice: false,
    lock: false as boolean | string[],
  });
  const fn0: Fn = p.fn === "cos" ? "cos" : p.fn === "tan" ? "tan" : "sin";
  if (p.mode === "transform")
    return <Transform fn0={fn0} fnChoice={p.fnChoice} a0={p.a} b0={p.b} d0={p.d} p0={p.p} target={Array.isArray(p.target) && p.target.length >= 3 ? p.target : null} shift={p.showShift} yMax={p.yMax} lock={p.lock} onState={onState} />;
  if (p.mode === "solve")
    return <Solve fn0={fn0 === "tan" ? "sin" : fn0} fnChoice={p.fnChoice} k0={p.k} ineq0={p.ineq === "gt" ? "gt" : p.ineq === "lt" ? "lt" : "eq"} ineqChoice={p.ineqChoice} onState={onState} />;
  return <Trace fn0={fn0 === "tan" ? "sin" : fn0} fnChoice={p.fnChoice} deg0={p.deg} maxDeg={p.maxDeg} ghost={p.ghost} onState={onState} />;
}

type Report = WidgetProps<Params, H2TrigWaveGraphState>["onState"];

function FnPicker({ fn, setFn, withTan }: { fn: Fn; setFn: (f: Fn) => void; withTan?: boolean }) {
  const opts: { value: Fn; label: string }[] = [
    { value: "sin", label: "sin" },
    { value: "cos", label: "cos" },
  ];
  if (withTan) opts.push({ value: "tan", label: "tan" });
  return <Segmented label="함수 고르기" value={fn} onChange={setFn} options={opts} />;
}

/* ───────── trace: 관람차 → 그래프 ───────── */

const K = 0.6; // 그래프에서 각 1(라디안)의 가로 길이
const CX = -1.75; // 관람차 중심

function Trace({ fn0, fnChoice, deg0, maxDeg, ghost, onState }: { fn0: Fn; fnChoice: boolean; deg0: number; maxDeg: number; ghost: boolean; onState: Report }) {
  const [fn, setFn] = useState<Fn>(fn0);
  const [deg, setDeg] = useState(deg0);
  const th = (deg * PI) / 180;
  const value = clean(F[fn](th));
  useReportState(onState, { mode: "trace", fn, deg, value });
  const isSin = fn === "sin";
  const P: Vec2 = [CX + Math.cos(th), Math.sin(th)];
  const gx = th * K;
  const xMaxG = ((maxDeg * PI) / 180) * K;
  const col = isSin ? "function" : "algebra";
  const ticks: number[] = [];
  for (let d = 90; d <= maxDeg; d += 90) ticks.push(d);
  return (
    <WidgetFrame
      hint="관람차를 돌리면 칸의 높이가 오른쪽 그래프에 옮겨 적혀요"
      readout={
        <>
          <Readout label="돌린 각 x" emphasis>
            <Tex>{`x = ${texPi(deg)}`}</Tex>
          </Readout>
          <Readout label={isSin ? "칸의 높이 = sin x" : "칸의 가로 = cos x"} tone={col}>
            {n2(value)}
          </Readout>
        </>
      }
      controls={
        <>
          <Slider
            label="돌린 각 x"
            value={deg}
            onChange={setDeg}
            min={0}
            max={maxDeg}
            step={15}
            bigStep={90}
            format={(v) => <Tex>{texPi(v)}</Tex>}
            valueText={(v) => txtPi(v)}
            tone={col}
          />
          {fnChoice && <FnPicker fn={fn} setFn={setFn} />}
        </>
      }
    >
      <Stage xMin={-2.95} xMax={xMaxG + 0.45} yMin={-1.45} yMax={1.5} maxHeight={320} label={`관람차를 ${txtPi(deg)}만큼 돌린 그림과 y = ${fn} x의 그래프`}>
        {/* 관람차 */}
        <Circle center={[CX, 0]} r={1} tone="soft" weight={2} />
        <Segment from={[CX - 1.15, 0]} to={[CX + 1.15, 0]} tone="faint" weight={1} />
        <Segment from={[CX, -1.15]} to={[CX, 1.15]} tone="faint" weight={1} />
        <Segment from={[CX, 0]} to={P} tone="ink" weight={2} />
        {isSin ? (
          <Segment from={[P[0], 0]} to={P} tone="function" weight={5} />
        ) : (
          <Segment from={[CX, 0]} to={[P[0], 0]} tone="algebra" weight={5} />
        )}
        <Point x={P[0]} y={P[1]} tone="brand" radius={6} />
        <Label x={CX} y={-1} place="s" tone="soft" size={12}>
          관람차
        </Label>
        {/* 그래프 축 */}
        <Segment from={[-0.1, 0]} to={[xMaxG + 0.35, 0]} tone="soft" weight={1.25} />
        <Segment from={[0, -1.3]} to={[0, 1.35]} tone="soft" weight={1.25} />
        {[1, -1].map((v) => (
          <g key={v}>
            <Segment from={[0, v]} to={[xMaxG, v]} tone="faint" weight={1} dashed />
            <Label x={0} y={v} place="w" tone="soft" size={12}>
              {fmtNum(v)}
            </Label>
          </g>
        ))}
        <TraceTicks ticks={ticks} isSin={isSin} />
        {ghost && <FunctionPlot f={(x) => F[fn](x / K)} domain={[0, xMaxG]} tone="faint" weight={1.5} dashed />}
        {deg > 0 && <FunctionPlot f={(x) => F[fn](x / K)} domain={[0, gx]} tone={col} weight={3} />}
        {/* 옮겨 적기: 높이(또는 가로)를 그래프의 막대로 */}
        {isSin && <Segment from={P} to={[gx, value]} tone="function" weight={1.25} dashed opacity={0.7} />}
        {Math.abs(value) > 1e-9 && <Segment from={[gx, 0]} to={[gx, value]} tone={col} weight={5} />}
        <Point x={gx} y={value} tone={col} radius={5} />
      </Stage>
    </WidgetFrame>
  );
}

/** trace 그래프의 x축 눈금(π/2 간격). 좁은 화면에서 눈금 글자가 서로 붙으면 π 간격으로만 글자를 쓴다 */
function TraceTicks({ ticks, isSin }: { ticks: number[]; isSin: boolean }) {
  const s = useStage();
  const sparse = (PI / 2) * K * s.unitX < 30;
  return (
    <>
      {ticks.map((d) => (
        <g key={d}>
          <Segment from={[((d * PI) / 180) * K, -0.05]} to={[((d * PI) / 180) * K, 0.05]} tone="soft" weight={1.25} />
          {(!sparse || d % 180 === 0) && (
            <Label x={((d * PI) / 180) * K} y={0} place={isSin && d % 360 === 270 ? "n" : "s"} tone="soft" size={12} tex={texPi(d)} />
          )}
        </g>
      ))}
    </>
  );
}

/* ───────── transform: a, b, d, p ───────── */

const SAMPLES = Array.from({ length: 23 }, (_, i) => 0.1234 + i * 0.4517);

function Transform({
  fn0,
  fnChoice,
  a0,
  b0,
  d0,
  p0,
  target,
  shift,
  yMax,
  lock,
  onState,
}: {
  fn0: Fn;
  fnChoice: boolean;
  a0: number;
  b0: number;
  d0: number;
  p0: number;
  target: number[] | null;
  shift: boolean;
  yMax: number;
  lock: boolean | string[];
  onState: Report;
}) {
  const [fn, setFn] = useState<Fn>(fn0);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [d, setD] = useState(d0);
  const [ph, setPh] = useState(Math.round((p0 / PI) * 6)); // π/6 단위
  const pr = (ph * PI) / 6;
  const f = (x: number) => a * F[fn](b * (x - pr)) + d;
  const isTan = fn === "tan";
  const period = (isTan ? PI : 2 * PI) / Math.abs(b);
  const max = isTan ? null : clean(Math.abs(a) + d);
  const min = isTan ? null : clean(d - Math.abs(a));
  const tg = target ? { a: target[0], b: target[1], d: target[2], p: target[3] ?? 0 } : null;
  const g = tg ? (x: number) => tg.a * F[fn](tg.b * (x - tg.p)) + tg.d : null;
  const match = !!g && SAMPLES.every((x) => Math.abs(f(x) - g(x)) < 1e-6);
  useReportState(onState, { mode: "transform", fn, a, b, d, p: clean(pr), period: clean(period), max, min, match });

  const xMin = -0.6;
  const xMax = 4 * PI + 0.4;
  const yM = Math.max(yMax, 1.5);
  const sgn = (v: number) => (v < 0 ? "-" : "+");
  const aTex = a === 1 ? "" : a === -1 ? "-" : n2(a).replace("−", "-");
  const bTex = b === 1 ? "" : n2(b);
  const inner = ph === 0 ? `${bTex}x` : `${bTex}\\left(x ${ph > 0 ? "-" : "+"} ${texPi(Math.abs(ph) * 30)}\\right)`;
  const eq = `y = ${aTex}\\${fn} ${inner}${d === 0 ? "" : ` ${sgn(d)} ${n2(Math.abs(d))}`}`;
  // 주기를 정확한 π의 분수로(b는 0.5 단위): sin·cos는 2π/|b| = 4/(2|b|)·π, tan은 π/|b| = 2/(2|b|)·π
  const b2 = Math.round(Math.abs(b) * 2);
  const pNum = isTan ? 2 : 4;
  const pg = gcd(pNum, b2) || 1;
  const pn = pNum / pg;
  const pd = b2 / pg;
  const periodTex = pd === 1 ? `${pn === 1 ? "" : pn}\\pi` : pn === 1 ? `\\frac{\\pi}{${pd}}` : `\\frac{${pn}}{${pd}}\\pi`;
  const free = (["a", "b", "d"] as const).filter((k) => !isLocked(lock, k));
  // tan의 점근선: b(x − p) = π/2 + nπ
  const asym: number[] = [];
  if (isTan) for (let n = -20; n <= 20; n++) {
    const x = pr + (PI / 2 + n * PI) / b;
    if (x > xMin && x < xMax) asym.push(x);
  }
  return (
    <WidgetFrame
      hint={`${free.join(", ")}를 바꿔 그래프가 어떻게 변하는지 보세요`}
      readout={
        <>
          <Readout label="식" tone="function" emphasis>
            <Tex>{eq}</Tex>
          </Readout>
          <Readout label="주기">
            <Tex>{periodTex}</Tex>
          </Readout>
          <Readout label="최댓값" tone="geometry">
            {max === null ? "없음" : n2(max)}
          </Readout>
          <Readout label="최솟값" tone="geometry">
            {min === null ? "없음" : n2(min)}
          </Readout>
          {tg && (
            <Readout label="목표 그래프" tone={match ? "good" : "soft"}>
              {match ? "딱 겹쳐요!" : "아직 달라요"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {fnChoice && <FnPicker fn={fn} setFn={setFn} withTan />}
          {!isLocked(lock, "a") && <Slider label="a (위아래로 늘이기)" value={a} onChange={setA} min={-3} max={3} step={0.5} format={n2} tone="function" />}
          {!isLocked(lock, "b") && <Slider label="b (옆으로 좁히기)" value={b} onChange={setB} min={0.5} max={4} step={0.5} format={n2} tone="algebra" />}
          {!isLocked(lock, "d") && <Slider label="d (위아래로 옮기기)" value={d} onChange={setD} min={-2} max={2} step={0.5} format={n2} tone="geometry" />}
          {shift && !isLocked(lock, "p") && (
            <Slider label="p (옆으로 옮기기)" value={ph} onChange={setPh} min={-6} max={6} step={1} format={(v) => <Tex>{texPi(v * 30)}</Tex>} valueText={(v) => txtPi(v * 30)} tone="gold" />
          )}
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={-yM}
        yMax={yM}
        aspect={0.6}
        grid={{ step: [PI / 2, 1] }}
        axes={{ step: [PI / 2, 1], format: piAxis }}
        label={`${eq.replace(/\\/g, "")}의 그래프`}
      >
        <FunctionPlot f={(x) => F[fn](x)} tone="faint" weight={1.5} />
        {g && <FunctionPlot f={g} tone="gold" weight={3} dashed />}
        {max !== null && <Segment from={[xMin, max]} to={[xMax, max]} tone="geometry" weight={1.25} dashed />}
        {min !== null && <Segment from={[xMin, min]} to={[xMax, min]} tone="geometry" weight={1.25} dashed />}
        {asym.map((x) => (
          <Segment key={x} from={[x, -yM]} to={[x, yM]} tone="soft" weight={1.25} dashed />
        ))}
        <FunctionPlot f={f} tone="function" weight={3} />
        <PeriodBracket from={pr >= 0 ? pr : pr + period * Math.ceil(-pr / period)} len={period} y={Math.min(yM - 0.35, (max ?? 2) + 0.45)} />
      </Stage>
    </WidgetFrame>
  );
}

/** 한 주기의 길이를 가로 화살표로. from = 0 이상인 첫 주기의 시작(b를 바꿔도 화살표의 시작은 그대로라 길이만 달라진다) */
function PeriodBracket({ from, len, y }: { from: number; len: number; y: number }) {
  const s = useStage();
  const [x0, py] = s.toSvg([from, y]);
  const [x1] = s.toSvg([from + len, y]);
  if (x1 - x0 < 16) return null;
  // '한 주기' 글자가 y축 눈금 숫자(축 왼쪽)·y축과 붙지 않게: 화살표가 짧으면 글자만 y축 오른쪽으로 민다
  const half = 21; // 12px 굵은 글자 "한 주기"의 반 폭
  const hasAxis = s.xMin <= 0 && s.xMax >= 0;
  // 화살표가 무대 맨 위 가까이 있으면 축 이름 y(축 오른쪽 위)도 비켜 간다
  const left = s.sx(0) + (py - 18 < s.plot.top + 18 ? 24 : 6);
  const tx = hasAxis ? Math.max((x0 + x1) / 2, left + half) : (x0 + x1) / 2;
  return (
    <g pointerEvents="none">
      <line x1={x0} y1={py} x2={x1} y2={py} className={tone("algebra").stroke} strokeWidth={1.75} />
      <path d={arrowHead([x0, py], -1, 0, 7)} className={tone("algebra").fill} />
      <path d={arrowHead([x1, py], 1, 0, 7)} className={tone("algebra").fill} />
      <SvgLabelAt px={tx} py={py - 2} place="n" text="한 주기" tone="algebra" size={12} weight="bold" />
    </g>
  );
}

/* ───────── solve: 가로선과 만나는 점 ───────── */

/** k로 고를 수 있는 값(특수각의 sin·cos 값) */
const K_LIST: { v: number; tex: string; txt: string }[] = [
  { v: -1, tex: "-1", txt: "−1" },
  { v: -Math.sqrt(3) / 2, tex: "-\\frac{\\sqrt{3}}{2}", txt: "−√3/2" },
  { v: -Math.SQRT2 / 2, tex: "-\\frac{\\sqrt{2}}{2}", txt: "−√2/2" },
  { v: -0.5, tex: "-\\frac{1}{2}", txt: "−1/2" },
  { v: 0, tex: "0", txt: "0" },
  { v: 0.5, tex: "\\frac{1}{2}", txt: "1/2" },
  { v: Math.SQRT2 / 2, tex: "\\frac{\\sqrt{2}}{2}", txt: "√2/2" },
  { v: Math.sqrt(3) / 2, tex: "\\frac{\\sqrt{3}}{2}", txt: "√3/2" },
  { v: 1, tex: "1", txt: "1" },
];

function Solve({ fn0, fnChoice, k0, ineq0, ineqChoice, onState }: { fn0: Fn; fnChoice: boolean; k0: number; ineq0: Ineq; ineqChoice: boolean; onState: Report }) {
  const [fn, setFn] = useState<Fn>(fn0);
  const start = K_LIST.reduce((best, e, i) => (Math.abs(e.v - k0) < Math.abs(K_LIST[best].v - k0) ? i : best), 0);
  const [ki, setKi] = useState(start);
  const [ineq, setIneq] = useState<Ineq>(ineq0);
  const k = K_LIST[ki].v;
  const f = F[fn];
  const sols: number[] = [];
  for (let dg = 0; dg < 360; dg++) if (Math.abs(f((dg * PI) / 180) - k) < 1e-9) sols.push(dg);
  useReportState(onState, { mode: "solve", fn, k: clean(k), sols, count: sols.length, ineq });

  // 부등식의 범위: 경계(0, 해들, 2π) 사이 가운데 값으로 판정
  const cuts = [0, ...sols.filter((s) => s > 0), 360];
  const parts: { from: number; to: number }[] = [];
  if (ineq !== "eq")
    for (let i = 0; i < cuts.length - 1; i++) {
      const mid = ((cuts[i] + cuts[i + 1]) / 2) * (PI / 180);
      const ok = ineq === "gt" ? f(mid) > k + 1e-9 : f(mid) < k - 1e-9;
      if (!ok) continue;
      const last = parts[parts.length - 1];
      if (last && last.to === cuts[i] && !sols.includes(cuts[i])) last.to = cuts[i + 1];
      else parts.push({ from: cuts[i], to: cuts[i + 1] });
    }
  const sym = ineq === "gt" ? ">" : ineq === "lt" ? "<" : "=";
  const eqTex = `\\${fn} x ${sym} ${K_LIST[ki].tex}`;
  const partTex = (pt: { from: number; to: number }) => {
    const left = pt.from === 0 && !sols.includes(0) ? `0 \\le x` : `${texPi(pt.from)} < x`;
    return `${left} < ${texPi(pt.to)}`;
  };
  const X0 = -0.45;
  const X1 = 2 * PI + 0.45;
  return (
    <WidgetFrame
      hint="가로선의 높이 k를 바꿔 그래프와 만나는 점을 찾아보세요"
      readout={
        <>
          <Readout label="풀 식" tone="gold" emphasis>
            <Tex>{eqTex}</Tex>
          </Readout>
          {ineq === "eq" ? (
            <Readout label={`해 ${sols.length}개 (0 ≤ x < 2π)`}>{sols.length ? <Tex>{`x = ${sols.map(texPi).join(",\\ ")}`}</Tex> : "없어요"}</Readout>
          ) : (
            <Readout label="x의 범위" tone="geometry">
              {parts.length ? <Tex>{parts.map(partTex).join(" \\ \\text{또는}\\ ")}</Tex> : "없어요"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider
            label="가로선의 높이 k"
            value={ki}
            onChange={setKi}
            min={0}
            max={K_LIST.length - 1}
            step={1}
            format={(i) => <Tex>{K_LIST[i].tex}</Tex>}
            valueText={(i) => K_LIST[i].txt}
            tone="gold"
          />
          {fnChoice && <FnPicker fn={fn} setFn={setFn} />}
          {ineqChoice && (
            <Segmented
              label="방정식 또는 부등식"
              value={ineq}
              onChange={setIneq}
              options={[
                { value: "eq", label: "= (만나는 점)" },
                { value: "gt", label: "> (선보다 위)" },
                { value: "lt", label: "< (선보다 아래)" },
              ]}
            />
          )}
        </>
      }
    >
      <Stage xMin={X0} xMax={X1} yMin={-1.5} yMax={1.5} aspect={0.55} grid={{ step: [PI / 6, 0.5] }} axes={{ step: [PI / 2, 0.5], format: piAxis }} label={`y = ${fn} x의 그래프와 가로선 y = ${K_LIST[ki].txt}`}>
        {/* 0 ≤ x < 2π 밖은 흐리게 */}
        <Rect x={X0} y={-1.5} width={-X0} height={3} tone="faint" weight={0} fillTone="faint" fillOpacity={0.12} />
        <Rect x={2 * PI} y={-1.5} width={X1 - 2 * PI} height={3} tone="faint" weight={0} fillTone="faint" fillOpacity={0.12} />
        {parts.map((pt, i) => (
          <g key={i}>
            <Rect x={(pt.from * PI) / 180} y={-1.5} width={((pt.to - pt.from) * PI) / 180} height={3} tone="geometry" weight={0} fillTone="geometry" fillOpacity={0.1} />
            <FunctionPlot f={f} domain={[(pt.from * PI) / 180, (pt.to * PI) / 180]} tone="geometry" weight={6} opacity={0.45} />
          </g>
        ))}
        <FunctionPlot f={f} tone={fn === "sin" ? "function" : "algebra"} weight={3} />
        <Segment from={[X0, k]} to={[X1, k]} tone="gold" weight={2.5} />
        {sols.map((s) => (
          <g key={s}>
            <Segment from={[(s * PI) / 180, 0]} to={[(s * PI) / 180, k]} tone="gold" weight={1.25} dashed />
            <Point x={(s * PI) / 180} y={k} tone="gold" radius={6} />
            <Label x={(s * PI) / 180} y={k} place={k >= 0 ? "n" : "s"} gap={10} tone="gold" size={13} weight="bold" tex={texPi(s)} />
          </g>
        ))}
        <DragPoint
          x={X1 - 0.2}
          y={k}
          onChange={([, y]) => setKi(K_LIST.reduce((best, e, i) => (Math.abs(e.v - y) < Math.abs(K_LIST[best].v - y) ? i : best), 0))}
          constrain={Object.assign((q: Vec2): Vec2 => [X1 - 0.2, q[1]], {
            along: (q: Vec2, dir: 1 | -1): Vec2 => [X1 - 0.2, K_LIST[Math.max(0, Math.min(K_LIST.length - 1, ki + dir))].v],
          })}
          tone="gold"
          label="가로선 손잡이"
          valueText={() => `k = ${K_LIST[ki].txt}`}
        />
      </Stage>
    </WidgetFrame>
  );
}
