"use client";
/**
 * 이차방정식과 이차함수(고1). "만나는 점 = 두 그래프의 높이가 같은 곳".
 * - 포물선 y = ax² + bx + c(파랑)와 직선 y = mx + n(보라). line: false면 직선 대신 x축(y = 0)과 비교한다.
 * - 금색 막대(gaps): 정수 x마다 직선에서 포물선까지의 높이 차이. 막대 길이가 0이 되는 곳이 만나는 점(초록).
 * - 차이 포물선(diff): y = (포물선의 높이) − (직선의 높이)를 금색 점선으로 그린다. 이 곡선이 x축과 만나는 x가
 *   곧 만나는 점의 x좌표라서, "포물선과 직선"이 "포물선과 x축" 문제로 바뀌는 것이 눈에 보인다.
 * - 판별식 D = (b − m)² − 4a(c − n)의 부호(초록 > 0, 금색 = 0, 빨강 < 0)와 만나는 점의 수(2·1·0)를 함께 보인다.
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
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onVertical,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포물선과 직선이 만나는 곳",
  description: "포물선과 직선(또는 x축)을 움직이며 만나는 점을 세고, 높이 차이 막대와 판별식으로 그 개수를 확인해요.",
  strand: "function",
  lab: true,
};

type R3 = [number, number, number];

/**
 * params
 * - a, b, c: 포물선 y = ax² + bx + c. 기본 1, −2, −3 (a = 0이면 1)
 * - m, n: 직선 y = mx + n. 기본 0, 0
 * - line: 직선을 쓴다. false면 x축(y = 0)과 만나는 점을 본다(m, n은 0으로 고정). 기본 true
 * - lock: true | ["a", "b", "c", "m", "n"] — 잠근 값은 슬라이더·끌기가 없다
 * - aRange [-2, 2, 0.5], bRange [-6, 6, 1], cRange [-6, 6, 1], mRange [-4, 4, 0.5], nRange [-6, 6, 0.25]
 * - gaps: 정수 x마다 높이 차이 막대(금색). 기본 false(토글로 켤 수 있다)
 * - diff: 차이 포물선(금색 점선)과 정리한 이차방정식. 기본 false(토글로 켤 수 있다, line일 때만)
 * - showD: 판별식 값을 보인다. 기본 true
 * - showEquation: 식을 보인다. 기본 true
 * - showRoots: 만나는 점의 x좌표를 보인다. 기본 true
 * - curveName, lineName: 값 표시줄의 이름(예: "공의 높이", "드론"). 기본 "포물선", "직선"
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -6, 7]
 *
 * onState: { a, b, c, m, n, D, count, xs }  (D = (b − m)² − 4a(c − n), count = 만나는 점의 수, xs = 그 x좌표)
 */
type Params = {
  a?: number;
  b?: number;
  c?: number;
  m?: number;
  n?: number;
  line?: boolean;
  lock?: boolean | string[];
  aRange?: number[];
  bRange?: number[];
  cRange?: number[];
  mRange?: number[];
  nRange?: number[];
  gaps?: boolean;
  diff?: boolean;
  showD?: boolean;
  showEquation?: boolean;
  showRoots?: boolean;
  curveName?: string;
  lineName?: string;
  view?: number[];
};

export interface QuadLineMeetLabState {
  a: number;
  b: number;
  c: number;
  m: number;
  n: number;
  D: number;
  count: number;
  xs: number[];
}

const range3 = (v: number[], d: R3): R3 =>
  v.length === 3 && v.every((k) => typeof k === "number") && v[1] > v[0] && v[2] > 0 ? (v as R3) : d;

/** √D를 정수배·분수배로 간단히: √D = coef·√rad. D ≥ 0 */
function simplifySqrt(D: number): { coef: number; rad: number } | null {
  for (const d of [1, 2, 4, 8, 16]) {
    const N = D * d * d;
    if (Math.abs(N - Math.round(N)) > 1e-9) continue;
    let rad = Math.round(N);
    let k = 1;
    for (let f = 2; f * f <= rad; f++) {
      while (rad % (f * f) === 0) {
        rad /= f * f;
        k *= f;
      }
    }
    return { coef: k / d, rad };
  }
  return null;
}

/** Ax² + Bx + C = 0의 실근(작은 것부터)과 KaTeX 글 */
function quadRootsTex(A: number, B: number, C: number): { xs: number[]; tex: string[]; D: number } {
  const D = cleanFloat(B * B - 4 * A * C);
  if (Math.abs(D) < 1e-9) {
    const x = cleanFloat(-B / (2 * A));
    return { xs: [x], tex: [texFrac(x)], D: 0 };
  }
  if (D < 0) return { xs: [], tex: [], D };
  const sq = Math.sqrt(D);
  const xs = [(-B - sq) / (2 * A), (-B + sq) / (2 * A)].sort((u, v) => u - v).map(cleanFloat);
  const s = simplifySqrt(D);
  if (!s || s.rad === 1) return { xs, tex: xs.map((x) => texFrac(x)), D };
  const center = cleanFloat(-B / (2 * A));
  const k = cleanFloat(s.coef / (2 * Math.abs(A)));
  const term = `${k === 1 ? "" : texFrac(k)}\\sqrt{${s.rad}}`;
  const head = center === 0 ? "" : texFrac(center);
  return { xs, tex: [`${head} - ${term}`.replace(/^ - /, "-"), center === 0 ? term : `${head} + ${term}`], D };
}

const dTone = (D: number): Tone => (D > 0 ? "good" : D < 0 ? "bad" : "gold");

export default function QuadLineMeetLab({ params, onState }: WidgetProps<Params, QuadLineMeetLabState>) {
  const r = withDefaults(params, {
    a: 1,
    b: -2,
    c: -3,
    m: 0,
    n: 0,
    line: true,
    lock: false as boolean | string[],
    aRange: [-2, 2, 0.5] as number[],
    bRange: [-6, 6, 1] as number[],
    cRange: [-6, 6, 1] as number[],
    mRange: [-4, 4, 0.5] as number[],
    nRange: [-6, 6, 0.25] as number[],
    gaps: false,
    diff: false,
    showD: true,
    showEquation: true,
    showRoots: true,
    curveName: "포물선",
    lineName: "직선",
    view: [-5, 6, -6, 7] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-5, 6, -6, 7];
  const aR = range3(r.aRange, [-2, 2, 0.5]);
  const bR = range3(r.bRange, [-6, 6, 1]);
  const cR = range3(r.cRange, [-6, 6, 1]);
  const mR = range3(r.mRange, [-4, 4, 0.5]);
  const nR = range3(r.nRange, [-6, 6, 0.25]);
  const q3 = (v: number, rg: R3) => cleanFloat(clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]));
  const lk = (k: string) => isLocked(r.lock, k);
  const useLine = r.line;

  const [a, setA] = useState(() => {
    const v = q3(r.a, aR);
    return v === 0 ? 1 : v;
  });
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [b, setB] = useState(() => q3(r.b, bR));
  const [c, setC] = useState(() => q3(r.c, cR));
  const [m, setM] = useState(() => (useLine ? q3(r.m, mR) : 0));
  const [n, setN] = useState(() => (useLine ? q3(r.n, nR) : 0));
  const [gaps, setGaps] = useState(r.gaps);
  const [diff, setDiff] = useState(r.diff && useLine);

  const f = (x: number) => a * x * x + b * x + c;
  const g = (x: number) => m * x + n;
  const A = a;
  const B = cleanFloat(b - m);
  const C = cleanFloat(c - n);
  const roots = quadRootsTex(A, B, C);
  const D = roots.D;
  const count = roots.xs.length;
  useReportState(onState, { a, b, c, m, n, D, count, xs: roots.xs });

  const curveTex = `y = ${texPoly([c, b, a], { frac: true })}`;
  const lineTex = useLine ? `y = ${texPoly([n, m], { frac: true })}` : "y = 0";
  const meetText = count === 2 ? "2개" : count === 1 ? "1개 (접해요)" : "없어요";
  const intGaps: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) intGaps.push(x);
  const curveMovable = !lk("a") || !lk("b") || !lk("c");
  const lineMovable = useLine && (!lk("m") || !lk("n"));
  const hint = lineMovable
    ? lk("n")
      ? "슬라이더로 직선을 기울여 보세요"
      : "직선의 보라 점을 위아래로 끌거나 슬라이더를 움직여 보세요"
    : curveMovable
      ? "슬라이더로 포물선을 움직여 만나는 점을 세어 보세요"
      : "'높이 차이 막대 보기'를 켜고 초록 점을 살펴보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          {r.showEquation && (
            <>
              <Readout label={r.curveName} tone="function">
                <Tex>{curveTex}</Tex>
              </Readout>
              <Readout label={useLine ? r.lineName : "x축"} tone="algebra">
                <Tex>{lineTex}</Tex>
              </Readout>
            </>
          )}
          <Readout label="만나는 점" tone="good" emphasis>
            {meetText}
          </Readout>
          {r.showRoots && count > 0 && (
            <Readout label="만나는 점의 x좌표" tone="good">
              <Tex>{`x = ${roots.tex.join(",\\ ")}`}</Tex>
            </Readout>
          )}
          {r.showEquation && useLine && diff && (
            <Readout label="높이 차이 = 0" tone="gold">
              <Tex>{`${texPoly([C, B, A], { frac: true })} = 0`}</Tex>
            </Readout>
          )}
          {r.showD && (
            <Readout label="판별식" tone={dTone(D)} emphasis>
              <Tex>{`D = ${texFrac(D)} ${D > 0 ? "> 0" : D < 0 ? "< 0" : ""}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lk("a") && (
            <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setANonZero} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {!lk("b") && <Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />}
          {!lk("c") && <Slider label={<Tex>c</Tex>} ariaLabel="c" value={c} onChange={setC} min={cR[0]} max={cR[1]} step={cR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />}
          {useLine && !lk("m") && (
            <Slider label={<>기울기 <Tex>m</Tex></>} ariaLabel="직선의 기울기 m" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="algebra" />
          )}
          {useLine && !lk("n") && (
            <Slider label={<>y절편 <Tex>n</Tex></>} ariaLabel="직선의 y절편 n" value={n} onChange={setN} min={nR[0]} max={nR[1]} step={nR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="algebra" />
          )}
          <Toggle label="높이 차이 막대 보기" checked={gaps} onChange={setGaps} tone="gold" />
          {useLine && <Toggle label="차이 포물선 보기" checked={diff} onChange={setDiff} tone="gold" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.78} grid axes label={`좌표평면 위의 포물선 ${josa(curveTex, "과/와")} ${useLine ? `직선 ${lineTex}` : "x축"}`}>
        {!useLine && <Segment from={[xMin, 0]} to={[xMax, 0]} tone="algebra" weight={3.5} opacity={0.55} />}
        {gaps && intGaps.map((x) => <GapBar key={x} x={x} y0={g(x)} y1={f(x)} />)}
        {diff && <FunctionPlot f={(x) => f(x) - g(x)} tone="gold" weight={2} dashed />}
        {useLine && <FunctionPlot f={g} tone="algebra" weight={2.5} />}
        <FunctionPlot f={f} />
        {roots.xs.map((x, i) => (
          <MeetMark key={i} x={x} y={f(x)} diff={diff} label={r.showRoots ? roots.tex[i] : undefined} up={i === 1 || count === 1} />
        ))}
        {useLine && !lk("n") && n >= yMin && n <= yMax && (
          <DragPoint
            x={0}
            y={n}
            label="직선의 y절편 점"
            tone="algebra"
            snap={[0, nR[2]]}
            constrain={onVertical(0, Math.max(nR[0], yMin), Math.min(nR[1], yMax))}
            valueText={([, y]) => `y절편 ${fmtFrac(y)}`}
            onChange={([, y]) => setN(q3(y, nR))}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 직선(y0)에서 포물선(y1)까지 높이 차이 막대. 그림 영역 안으로 자른다. */
function GapBar({ x, y0, y1 }: { x: number; y0: number; y1: number }) {
  const s = useStage();
  const lo = clamp(Math.min(y0, y1), s.yMin, s.yMax);
  const hi = clamp(Math.max(y0, y1), s.yMin, s.yMax);
  if (hi - lo < 1e-6) return null;
  return <Segment from={[x, lo]} to={[x, hi]} tone="gold" weight={4} opacity={0.75} />;
}

/** 만나는 점(초록). diff가 켜져 있으면 x축까지 점선을 내려 차이 포물선의 x절편과 잇는다. */
function MeetMark({ x, y, diff, label, up }: { x: number; y: number; diff: boolean; label?: string; up: boolean }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax) return null;
  const inY = y >= s.yMin && y <= s.yMax;
  return (
    <>
      {diff && <Segment from={[x, clamp(y, s.yMin, s.yMax)]} to={[x, 0]} tone="good" weight={1.5} dashed opacity={0.8} />}
      {diff && <Point x={x} y={0} tone="gold" radius={5} />}
      {inY && <Point x={x} y={y} tone="good" radius={7} />}
      {inY && label && <Label x={x} y={y} tex={`x = ${label}`} place={up ? "ne" : "nw"} gap={11} tone="good" size={13} />}
    </>
  );
}
