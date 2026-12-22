"use client";
/**
 * 거듭제곱 곡선(고2 대수 '지수와 로그'). 타일로 셀 수 없는 수를 곡선에서 읽는다.
 *
 * mode
 * - "root": y = xⁿ 곡선과 높이 a인 가로줄. 만나는 점의 x좌표 = a의 n제곱근 중 실수인 것.
 *     n이 홀수면 늘 한 점, 짝수면 a > 0일 때 두 점(±), a = 0일 때 한 점, a < 0일 때 없음.
 * - "exp": y = bˣ 위의 점. 지수 간격을 1 → 1/2 → 1/4 → 모든 실수로 촘촘히 하면 점들이 곡선이 된다.
 *     chord: (0, 1)과 (1, b)를 곧은 선으로 이어, 2^(1/2)이 가운데 높이(1.5)가 아님을 비교한다.
 * - "log": 높이 N에서 곡선까지 가로로 간 뒤 x축으로 내려오면 x = log_b N.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Stepper,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  isLocked,
  onGraph,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "거듭제곱 곡선",
  description: "y = xⁿ과 가로줄이 만나는 곳에서 n제곱근을, y = 2ˣ 곡선에서 유리수·실수 지수와 로그를 읽어요.",
  strand: "number",
  lab: true,
};

type Mode = "root" | "exp" | "log";

export type H2ExpLogCurveParams = {
  mode?: string;
  /** root: 처음 n, 범위 */
  n?: number;
  nMin?: number;
  nMax?: number;
  /** root: 처음 a(가로줄 높이)와 범위 */
  a?: number;
  aMin?: number;
  aMax?: number;
  /** root: 목표 x 자리(퍼즐) */
  targetX?: number;
  /** exp·log: 밑 */
  base?: number;
  /** exp: 처음 지수 간격(1, 2, 4 = 1/1, 1/2, 1/4씩, 0 = 모든 실수), 처음 x, 곧은 선 비교 단추 */
  res?: number;
  x?: number;
  chord?: boolean;
  /** log: 처음 높이 N과 범위·간격 */
  N?: number;
  NMin?: number;
  NMax?: number;
  NStep?: number;
  /** true | ["n", "a", "res"] */
  lock?: boolean | string[];
};

export interface H2ExpLogCurveState {
  mode: Mode;
  /** root */
  n: number;
  a: number;
  /** 실수인 n제곱근(작은 것부터) */
  roots: number[];
  count: number;
  /** exp·log */
  base: number;
  /** exp: 점의 x, y, 간격 / log: x = log_b N */
  x: number;
  y: number;
  res: number;
  N: number;
}

const ROOT_NAME: Record<number, string> = { 2: "제곱근", 3: "세제곱근", 4: "네제곱근", 5: "다섯제곱근", 6: "여섯제곱근" };
const isInt = (v: number) => Math.abs(v - Math.round(v)) < 1e-9;
const num = (v: number, d = 2) => (v < 0 ? `-${fmtNum(-v, { digits: d })}` : fmtNum(v, { digits: d }));
const rootTex = (n: number, inner: string) => (n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`);
/** 실수 n제곱근 */
function realRoots(n: number, a: number): number[] {
  if (a === 0) return [0];
  if (n % 2 === 1) return [Math.sign(a) * Math.abs(a) ** (1 / n)];
  if (a < 0) return [];
  const r = a ** (1 / n);
  return [-r, r];
}
const clean = (v: number) => (isInt(v) ? Math.round(v) : cleanFloat(v));
/** 정확하면 "= 2", 아니면 "≈ 1.71" */
const eqTex = (v: number) => (isInt(v) ? `= ${num(Math.round(v))}` : `\\approx ${num(v)}`);
/** x = m/n 을 KaTeX 분수로 */
function fracTexOf(x: number, den: number): string {
  if (den === 0 || isInt(x)) return num(Math.round(x));
  const m = Math.round(x * den);
  let a = Math.abs(m);
  let b = den;
  while (b) [a, b] = [b, a % b];
  const g = a;
  return `${m < 0 ? "-" : ""}\\frac{${Math.abs(m) / g}}{${den / g}}`;
}

export default function H2ExpLogCurve({ params, onState }: WidgetProps<H2ExpLogCurveParams, H2ExpLogCurveState>) {
  const P = withDefaults(params, {
    mode: "root",
    n: 3,
    nMin: 2,
    nMax: 6,
    a: 8,
    aMin: -16,
    aMax: 16,
    targetX: undefined as number | undefined,
    base: 2,
    res: 1,
    x: 1,
    chord: false,
    N: 3,
    NMin: 0.25,
    NMax: 8,
    NStep: 0.25,
    lock: false as boolean | string[],
  });
  const mode: Mode = P.mode === "exp" || P.mode === "log" ? P.mode : "root";
  const lk = (k: string) => isLocked(P.lock, k);
  const base = P.base > 0 && P.base !== 1 ? P.base : 2;

  const [n, setN] = useState(() => clamp(Math.round(P.n), P.nMin, P.nMax));
  const [a, setA] = useState(() => clamp(P.a, P.aMin, P.aMax));
  const [res, setResRaw] = useState(() => ([0, 1, 2, 4].includes(P.res) ? P.res : 1));
  const [ex, setEx] = useState(() => P.x);
  const [chordOn, setChordOn] = useState(false);
  const [N, setNh] = useState(() => clamp(P.N, P.NMin, P.NMax));

  /* 무대 */
  const root = mode === "root";
  const [xMin, xMax, yMin, yMax] = root ? [-4.5, 4.5, -18, 18] : [-3, 3.5, -0.8, 9];
  const f = root ? (t: number) => t ** n : (t: number) => base ** t;
  const xHi = root ? xMax : Math.min(xMax, Math.log(yMax * 0.96) / Math.log(base));
  const xLo = root ? xMin : xMin;

  /* 계산 */
  const roots = root ? realRoots(n, a).map(clean) : [];
  const step = res === 0 ? 0.01 : 1 / res;
  const exX = clamp(roundTo(ex, step), xLo, xHi);
  const exY = clean(base ** exX);
  const logX = clean(Math.log(N) / Math.log(base));

  const setRes = (r: number) => {
    setResRaw(r);
    if (r !== 0) setEx((v) => roundTo(v, 1 / r));
  };

  useReportState(onState, {
    mode,
    n,
    a,
    roots,
    count: roots.length,
    base,
    x: mode === "exp" ? clean(exX) : mode === "log" ? logX : 0,
    y: mode === "exp" ? exY : mode === "log" ? N : 0,
    res,
    N,
  });

  /* ───────── root ───────── */
  if (root) {
    const aTex = num(a, 2);
    const odd = n % 2 === 1;
    const rootsTex =
      roots.length === 0
        ? null
        : a === 0
          ? `${rootTex(n, "0")} = 0`
          : odd
            ? `${rootTex(n, aTex)} ${eqTex(roots[0])}`
            : `${rootTex(n, aTex)} ${eqTex(roots[1])},\\quad -${rootTex(n, aTex)} ${eqTex(roots[0])}`;
    const tX = P.targetX;
    return (
      <WidgetFrame
        hint={lk("n") ? "가로줄의 높이 a를 옮겨 보세요" : lk("a") ? "n을 바꿔 보세요" : "n을 바꾸고 가로줄의 높이 a를 옮겨 보세요"}
        readout={
          <>
            <Readout label={`실수인 ${ROOT_NAME[n] ?? `${n}제곱근`}`} tone="good" emphasis>
              {roots.length}개
            </Readout>
            <Readout label="" tone="good">
              {rootsTex ? <Tex>{rootsTex}</Tex> : <span>없어요: {n}번(짝수 번) 곱하면 음수가 될 수 없어요</span>}
            </Readout>
          </>
        }
        controls={
          <>
            {!lk("n") && <Stepper label="몇 제곱? n" value={n} onChange={setN} min={P.nMin} max={P.nMax} tone="function" />}
            {!lk("a") && <Slider label="가로줄 높이 a" value={a} onChange={setA} min={P.aMin} max={P.aMax} step={1} tone="gold" format={(v) => fmtNum(v)} />}
          </>
        }
      >
        <Stage
          xMin={xMin}
          xMax={xMax}
          yMin={yMin}
          yMax={yMax}
          height={340}
          grid={{ step: [1, 2] }}
          axes={{ step: [1, 4] }}
          label={`y = x의 ${n}제곱 곡선과 높이 ${fmtNum(a)}인 가로줄. 만나는 점 ${roots.length}개`}
        >
          <FunctionPlot f={f} />
          <CurveName n={n} a={a} />
          <Segment from={[xMin, a]} to={[xMax, a]} tone="gold" weight={2.5} />
          <Label x={xMin + 0.1} y={a} place="ne" tone="gold" tex={`y = ${aTex}`} />
          {tX != null && (
            <>
              <Point x={tX} y={0} tone="good" radius={11} hollow />
              {/* x축 눈금 숫자(축 아래)와 붙어 읽히지 않게 고리 왼쪽 옆, 축 높이에 쓴다(띄어 쓴 말이면 빈칸으로 축 선이 비쳐 보인다) */}
              <Label x={tX} y={0} place="w" gap={16} tone="good" size={12} weight="bold">
                목표
              </Label>
            </>
          )}
          {roots.map((r, i) => (
            <g key={i}>
              <Segment from={[r, 0]} to={[r, a]} tone="good" weight={1.5} dashed />
              <Point x={r} y={a} tone="good" radius={6} />
              <Point x={r} y={0} tone="good" radius={4} />
              {/* 값은 눈금 숫자가 없는 쪽(축 위, 점선 옆)에. 가로줄이 축에 붙어 있으면(a = 0, 1: 값이 눈금과 같다) 축 아래에.
                  목표 고리와 같은 자리면 고리 위로 띄운다 */}
              <Label
                x={r}
                y={0}
                place={tX != null && Math.abs(r - tX) < 1e-9 ? "n" : a < 0 ? "n" : a < 2 ? "s" : r >= 0 ? "ne" : "nw"}
                gap={tX != null && Math.abs(r - tX) < 1e-9 ? 14 : a >= 2 ? 5 : 8}
                tone="good"
                weight="bold"
              >
                {fmtNum(r, { digits: 2 })}
              </Label>
            </g>
          ))}
        </Stage>
      </WidgetFrame>
    );
  }

  /* ───────── exp ───────── */
  if (mode === "exp") {
    const dots: number[] = [];
    if (res !== 0) for (let t = Math.ceil(xLo * res) / res; t <= xHi + 1e-9; t += 1 / res) dots.push(cleanFloat(t));
    const xTex = res === 0 ? num(exX, 2) : fracTexOf(exX, res);
    const m = Math.round(exX * (res || 1));
    const nn = res || 1;
    const expanded =
      res === 0 || isInt(exX) ? "" : (() => {
        let gA = Math.abs(m);
        let gB = nn;
        while (gB) [gA, gB] = [gB, gA % gB];
        const mm = m / gA;
        const dd = nn / gA;
        return mm > 0 ? ` = (${rootTex(dd, String(base))})^{${mm}}` : ` = \\frac{1}{(${rootTex(dd, String(base))})^{${-mm}}}`;
      })();
    const mid = (1 + base) / 2;
    return (
      <WidgetFrame
        hint="점의 간격을 촘촘하게 바꾸고, 곡선 위의 점을 끌어 보세요"
        readout={
          <>
            <Readout label="점" tone="function" emphasis>
              <Tex>{`${base}^{${xTex}}${expanded} ${eqTex(exY)}`}</Tex>
            </Readout>
            {chordOn && (
              <Readout label="곧은 선의 가운데" tone="bad">
                {fmtNum(mid)} (실제 <Tex>{`${base}^{\\frac{1}{2}} \\approx ${num(Math.sqrt(base), 3)}`}</Tex>)
              </Readout>
            )}
          </>
        }
        controls={
          <>
            {!lk("res") && (
              <Segmented
                label="지수 간격"
                value={res}
                onChange={setRes}
                options={[
                  { value: 1, label: "1씩" },
                  { value: 2, label: "1/2씩" },
                  { value: 4, label: "1/4씩" },
                  { value: 0, label: "모든 실수" },
                ]}
              />
            )}
            {P.chord && <Toggle label={`(0, 1)과 ${josa(`(1, ${base})`, "을/를")} 곧은 선으로 이어 보기`} checked={chordOn} onChange={setChordOn} />}
          </>
        }
      >
        <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} height={340} grid={{ step: [0.5, 1] }} axes={{ step: [1, 1] }} label={`y = ${base}의 x제곱 위의 점. 지금 x = ${fmtFrac(exX)}`}>
          {res === 0 ? <FunctionPlot f={f} domain={[xLo, xMax]} /> : dots.map((t) => <Point key={t} x={t} y={base ** t} tone="function" radius={isInt(t) ? 5 : 3.5} />)}
          {res === 0 && <Label x={2.6} y={Math.min(8.4, base ** 2.6)} place="w" tone="function" tex={`y = ${base}^{x}`} />}
          {chordOn && (
            <>
              <Segment from={[0, 1]} to={[1, base]} tone="bad" weight={2} dashed />
              <Point x={0.5} y={mid} tone="bad" radius={5} hollow />
              <Point x={0.5} y={Math.sqrt(base)} tone="good" radius={5} />
            </>
          )}
          <Segment from={[exX, 0]} to={[exX, exY]} tone="function" weight={1.5} dashed />
          <Segment from={[0, exY]} to={[exX, exY]} tone="function" weight={1.5} dashed />
          <DragPoint
            x={exX}
            y={exY}
            label="곡선 위의 점"
            tone="brand"
            constrain={onGraph(f, xLo, xHi)}
            snap={[step, 0]}
            keyStep={res === 0 ? 0.05 : step}
            aria={{ now: exX, min: xLo, max: xHi }}
            valueText={() => `x ${fmtFrac(exX)}, y ${fmtNum(exY, { digits: 3 })}`}
            bubble={() => `x = ${res === 0 ? fmtNum(exX) : fmtFrac(exX)}`}
            onChange={([t]) => setEx(t)}
          />
        </Stage>
      </WidgetFrame>
    );
  }

  /* ───────── log ───────── */
  const nTex = isInt(N) ? String(Math.round(N)) : fmtFrac(N).includes("/") ? `\\frac{${fmtFrac(N).split("/")[0]}}{${fmtFrac(N).split("/")[1]}}` : num(N);
  return (
    <WidgetFrame
      hint="높이 N을 옮겨 보세요. 곡선까지 가로로 간 뒤 아래로 내려오면 x가 보여요"
      readout={
        <>
          <Readout label="x" tone="good" emphasis>
            <Tex>{`\\log_{${base}} ${N < 1 ? `\\left(${nTex}\\right)` : nTex} ${eqTex(logX)}`}</Tex>
          </Readout>
          <Readout label="확인">
            <Tex>{`${base}^{${num(logX)}} ${isInt(logX) ? "=" : "\\approx"} ${nTex}`}</Tex>
          </Readout>
        </>
      }
      controls={<Slider label="높이 N" value={N} onChange={setNh} min={P.NMin} max={P.NMax} step={P.NStep} tone="gold" format={(v) => fmtFrac(v)} valueText={(v) => `N ${fmtFrac(v)}`} />}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} height={340} grid={{ step: [0.5, 1] }} axes={{ step: [1, 1] }} label={`y = ${base}의 x제곱 곡선. 높이 ${fmtFrac(N)}에서 x는 ${fmtNum(logX)}`}>
        <FunctionPlot f={f} />
        <Label x={2.6} y={Math.min(8.4, base ** 2.6)} place="w" tone="function" tex={`y = ${base}^{x}`} />
        <Segment from={[0, N]} to={[logX, N]} tone="gold" weight={2.5} />
        <Segment from={[logX, N]} to={[logX, 0]} tone="good" weight={2.5} dashed />
        <Point x={0} y={N} tone="gold" radius={5} />
        <Label x={0} y={N} place={logX >= 0 ? "w" : "e"} tone="gold" weight="bold">
          {`N = ${fmtFrac(N)}`}
        </Label>
        <Point x={logX} y={N} tone="function" radius={5} />
        <Point x={logX} y={0} tone="good" radius={6} />
        {/* 눈금 숫자와 붙지 않게: x ≥ 0이면 축 위 오른쪽(그쪽 곡선은 높이 1 위), x < 0이면 곡선 위의 점 왼쪽 위(곡선 위쪽 빈 곳) */}
        <Label x={logX} y={logX >= 0 ? 0 : N} place={logX >= 0 ? "ne" : "nw"} gap={logX >= 0 ? 5 : 8} tone="good" weight="bold">
          {fmtNum(logX, { digits: 2 })}
        </Label>
      </Stage>
    </WidgetFrame>
  );
}

/**
 * 곡선 이름표 y = xⁿ. 곡선이 높이 H를 지나는 곳 오른쪽 아래에 붙이되, 오른쪽 자리가 모자라면 왼쪽 위에 붙이고,
 * 주황 가로줄(높이 a)과 겹치는 높이는 피한다. 만나는 점에서 내린 초록 점선(x = ⁿ√a)이 이름표를 가로지르면
 * 이름표를 그 점선의 오른쪽으로 옮긴다.
 */
function CurveName({ n, a }: { n: number; a: number }) {
  const s = useStage();
  const pad = 6 / s.unitY;
  const tall = 26 / s.unitY;
  const wide = 62;
  let pick: { H: number; place: "se" | "nw" } = { H: 10, place: "se" };
  for (const H of [10, 14, 6]) {
    const x = H ** (1 / n);
    const place = s.sx(x) + wide <= s.plot.right ? "se" : "nw";
    const lo = place === "se" ? H - tall : H;
    const hi = place === "se" ? H : H + tall;
    if (a < lo - pad || a > hi + pad) {
      pick = { H, place };
      break;
    }
  }
  let x = pick.H ** (1 / n);
  // 오른쪽 만나는 점(a > 0일 때 x = ⁿ√a)의 점선은 높이 0부터 a까지 선다
  const r = a > 0 ? a ** (1 / n) : null;
  if (pick.place === "se" && r != null && r > x && a > pick.H - tall && s.sx(r) < s.sx(x) + wide + 8 && s.sx(r) + wide + 8 <= s.plot.right) x = r;
  // 왼쪽 위에 붙일 때는 가파르게 올라가는 곡선이 지수 글자에 닿지 않게 조금 더 띄운다
  return <Label x={x} y={pick.H} place={pick.place} gap={pick.place === "nw" ? 16 : undefined} tone="function" tex={`y = x^{${n}}`} />;
}
