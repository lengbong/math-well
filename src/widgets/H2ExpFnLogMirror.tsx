"use client";
/**
 * 지수함수를 y = x 거울에 비추면 로그함수(고2 대수, 로그함수).
 * 파란 y = aˣ 위의 점 P(p, aᵖ)를 끌면 거울에 비친 초록 점 P′(aᵖ, p)가 따라온다. P′은 "aᵖ에 닿으려면 a를 p번 곱한다",
 * 곧 log_a(aᵖ) = p를 읽어 준다. '접기'로 좌표평면을 y = x를 따라 접으면 곡선 전체가 넘어가 y = log_a x가 된다.
 * shift를 켜면 지수함수 없이 y = log_a(x − m) + n을 옮겨 보고, 점근선 x = m(주황 점선)을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  ParametricPlot,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  isLocked,
  onGraph,
  roundTo,
  texFrac,
  useReportState,
  SvgLabelAt,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "지수함수를 거울에 비추면",
  description: "y = aˣ 위의 점을 끌면 직선 y = x에 비친 점이 따라와요. 좌표평면을 접으면 로그함수 y = logₐx의 그래프가 되고, 평행이동도 해 볼 수 있어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a: 처음 밑. 기본 2
 * - bases: 고를 수 있는 밑. 기본 [2] (둘 이상이면 고르기 칸이 생긴다)
 * - exp: 지수함수 y = aˣ(파랑)와 거울 y = x를 보일지. 기본 true
 * - pair: 지수함수 위의 점 P와 비친 점 P′. 기본 true (exp가 꺼지면 없다)
 * - pStep: P가 움직이는 간격. 기본 1. px: 처음 P의 x좌표. 기본 1
 * - foldable: '접기' 슬라이더. 기본 false (false면 로그함수를 처음부터 그린다)
 * - fold: 처음 접은 정도(0~1). 기본 0
 * - shift: m, n 슬라이더(y = log_a(x − m) + n). 기본 false. m, n 처음 값 기본 0, mRange·nRange 기본 [-3, 3, 1]
 * - asymptote: 로그함수의 점근선(주황 점선). 기본 false (shift면 늘 보인다)
 * - marks: [[x, y], …] 로그함수가 지나야 할 점(초록 고리)
 * - lock: ["m"] 등
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3, 9, -3, 9]
 *
 * onState: { a, px, py, qx, qy, fold, folded, m, n, throughMarks }
 *   P = (px, py)는 y = aˣ 위, P′ = (qx, qy) = (py, px)는 로그함수 위. pair가 없으면 px…qy = null.
 */
type Params = {
  a?: number;
  bases?: number[];
  exp?: boolean;
  pair?: boolean;
  pStep?: number;
  px?: number;
  foldable?: boolean;
  fold?: number;
  shift?: boolean;
  m?: number;
  n?: number;
  mRange?: number[];
  nRange?: number[];
  asymptote?: boolean;
  marks?: number[][];
  lock?: boolean | string[];
  view?: number[];
};

export interface H2ExpFnLogMirrorState {
  a: number;
  px: number | null;
  py: number | null;
  qx: number | null;
  qy: number | null;
  fold: number;
  folded: boolean;
  m: number;
  n: number;
  throughMarks: boolean;
}

const r3 = (v: number[], d: number[]) => (v.length === 3 && v[1] > v[0] && v[2] > 0 ? v : d);
const close = (u: number, v: number) => Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v));

/** 직선 y = x를 축으로 종이를 t만큼(0 → 1) 접었을 때 점이 보이는 자리 */
const foldPt = (x: number, y: number, t: number): [number, number] => {
  const mid = (x + y) / 2;
  const c = Math.cos(Math.PI * t);
  return [mid + ((x - y) / 2) * c, mid + ((y - x) / 2) * c];
};

/** log의 밑 KaTeX */
export const texLogBase = (a: number) => `\\log_{${texFrac(a)}}`;
/** 정확히 나누어떨어지면 분수, 아니면 소수 셋째 자리까지 */
const nice = (v: number) => (Number.isInteger(cleanFloat(v * 64)) ? fmtFrac(cleanFloat(v)) : fmtNum(v, { digits: 3 }));
const niceTex = (v: number) => (Number.isInteger(cleanFloat(v * 64)) ? texFrac(cleanFloat(v)) : fmtNum(v, { digits: 3 }).replace("−", "-"));
const exact = (v: number) => Number.isInteger(cleanFloat(v * 64));

export default function H2ExpFnLogMirror({ params, onState }: WidgetProps<Params, H2ExpFnLogMirrorState>) {
  const p = withDefaults(params, {
    a: 2,
    bases: [2] as number[],
    exp: true,
    pair: true,
    pStep: 1,
    px: 1,
    foldable: false,
    fold: 0,
    shift: false,
    m: 0,
    n: 0,
    mRange: [-3, 3, 1] as number[],
    nRange: [-3, 3, 1] as number[],
    asymptote: false,
    marks: [] as number[][],
    lock: false as boolean | string[],
    view: [-3, 9, -3, 9] as number[],
  });
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-3, 9, -3, 9];
  const bases = p.bases.filter((b) => b > 0 && !close(b, 1));
  const mR = r3(p.mRange, [-3, 3, 1]);
  const nR = r3(p.nRange, [-3, 3, 1]);
  const lk = (key: string) => isLocked(p.lock, key);

  const [a, setA] = useState(() => (p.a > 0 && !close(p.a, 1) ? p.a : 2));
  const [m, setM] = useState(() => clamp(roundTo(p.m, mR[2], mR[0]), mR[0], mR[1]));
  const [n, setN] = useState(() => clamp(roundTo(p.n, nR[2], nR[0]), nR[0], nR[1]));
  const [fold, setFold] = useState(() => (p.foldable ? clamp(p.fold, 0, 1) : 1));
  const [pxRaw, setPx] = useState(p.px);

  const ex = (x: number) => Math.pow(a, x);
  const lg = (x: number) => (x - m > 0 ? Math.log(x - m) / Math.log(a) + n : NaN);
  const showExp = p.exp && !p.shift;
  const pair = p.pair && showExp;

  // P가 다닐 수 있는 x: P와 P′이 모두 무대 안
  const inside = (x: number) => {
    const y = ex(x);
    return x >= xMin && x <= xMax && y >= yMin && y <= yMax && y >= xMin && y <= xMax && x >= yMin && x <= yMax;
  };
  const cands: number[] = [];
  for (let x = Math.ceil(xMin / p.pStep) * p.pStep; x <= xMax + 1e-9; x += p.pStep) if (inside(cleanFloat(x))) cands.push(cleanFloat(x));
  const want = roundTo(pxRaw, p.pStep);
  const pxv = cands.length ? cands.reduce((best, x) => (Math.abs(x - want) < Math.abs(best - want) ? x : best), cands[0]) : 0;
  const px = pair ? pxv : null;
  const py = px == null ? null : cleanFloat(ex(px));
  const qx = py, qy = px;
  const folded = fold >= 1 - 1e-9;

  const marks = p.marks.filter((mk) => Array.isArray(mk) && mk.length === 2 && mk.every((v) => typeof v === "number"));
  const hit = (mk: number[]) => close(lg(mk[0]), mk[1]);
  const throughMarks = marks.length > 0 && marks.every(hit);

  useReportState(onState, { a, px, py, qx, qy, fold, folded, m, n, throughMarks });

  const ab = texFrac(a);
  const inner = m === 0 ? "x" : `(x ${m > 0 ? "-" : "+"} ${texFrac(Math.abs(m))})`;
  const tail = n === 0 ? "" : ` ${n > 0 ? "+" : "-"} ${texFrac(Math.abs(n))}`;
  const logEq = `y = ${texLogBase(a)} ${inner}${tail}`;
  const expEq = `y = ${Number.isInteger(a) ? ab : `\\left(${ab}\\right)`}^{x}`;
  const showLog = !showExp || !p.foldable || fold > 0;
  const showAsym = p.asymptote || p.shift;
  const [mx, my] = px != null && py != null ? foldPt(px, py, fold) : [0, 0];
  const moved = m !== 0 || n !== 0;

  const hint = p.shift
    ? "m, n 슬라이더로 그래프를 옮겨 보세요"
    : p.foldable && !folded
      ? "점 P(●)를 끌고, '접기'를 끝까지 밀어 보세요"
      : pair
        ? "파란 점 P(●)를 곡선을 따라 끌어 보세요"
        : "밑 a를 바꿔 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          {showExp && (
            <Readout tone="function">
              <Tex>{expEq}</Tex>
            </Readout>
          )}
          {showLog && (fold >= 1 - 1e-9 || !p.foldable) && (
            <Readout tone="geometry" emphasis={p.foldable}>
              <Tex>{logEq}</Tex>
            </Readout>
          )}
          {p.foldable && fold > 0 && fold < 1 && <Readout tone="geometry">접는 중…</Readout>}
          {pair && px != null && py != null && (
            <>
              <Readout label="P" tone="function">
                <Tex>{`(${niceTex(px)}, ${niceTex(py)})`}</Tex>
              </Readout>
              <Readout label="거울에 비친 P′" tone="geometry">
                <Tex>{`(${niceTex(py)}, ${niceTex(px)})`}</Tex>
              </Readout>
              <Readout label="P′이 알려 주는 것" tone="geometry" emphasis>
                <Tex>{`${texLogBase(a)} ${niceTex(py)} ${exact(py) ? "=" : "\\approx"} ${niceTex(px)}`}</Tex>
              </Readout>
            </>
          )}
          {showAsym && (
            <Readout label="점근선(주황 점선)" tone="gold">
              <Tex>{`x = ${texFrac(m)}`}</Tex>
            </Readout>
          )}
          {p.shift && (
            <Readout label="정의역" tone="geometry">
              <Tex>{`x > ${texFrac(m)}`}</Tex>
            </Readout>
          )}
          {marks.length > 0 &&
            (throughMarks ? (
              <Readout tone="good" emphasis>
                초록 점을 모두 지나요!
              </Readout>
            ) : (
              <Readout label="초록 점">아직 다 지나지 않아요</Readout>
            ))}
        </>
      }
      controls={
        <>
          {bases.length > 1 && !lk("a") && (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="text-sm text-ink-soft">
                밑 <Tex>a</Tex>
              </span>
              <Segmented
                label="밑 a"
                value={a}
                onChange={setA}
                tone="function"
                options={bases.map((b) => ({ value: b, label: fmtFrac(b), ariaLabel: `밑 ${fmtFrac(b)}` }))}
              />
            </div>
          )}
          {p.foldable && showExp && (
            <Slider
              label="접기"
              value={fold}
              onChange={setFold}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${Math.round(v * 100)}%`}
              valueText={(v) => `${Math.round(v * 100)}퍼센트 접음`}
              tone="geometry"
            />
          )}
          {p.shift && !lk("m") && (
            <Slider label={<Tex>m</Tex>} ariaLabel="m" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} format={(v) => fmtFrac(v)} tone="gold" />
          )}
          {p.shift && !lk("n") && (
            <Slider label={<Tex>n</Tex>} ariaLabel="n" value={n} onChange={setN} min={nR[0]} max={nR[1]} step={nR[2]} format={(v) => fmtFrac(v)} tone="gold" />
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes maxHeight={460} label={`좌표평면 위의 ${showExp ? `${josa(expEq, "과/와")} ` : ""}${logEq}의 그래프`}>
        {showExp && <MirrorLine />}
        {showAsym && m >= xMin && m <= xMax && <Segment from={[m, yMin]} to={[m, yMax]} tone="gold" weight={2} dashed />}
        {p.shift && moved && <FunctionPlot f={(x) => (x > 0 ? Math.log(x) / Math.log(a) : NaN)} tone="faint" weight={2} dashed />}
        {showExp && <FunctionPlot f={ex} />}
        {showExp && p.foldable && fold > 0 && fold < 1 && (
          <ParametricPlot xy={(t) => foldPt(t, ex(t), fold)} t={[xMin - 4, xMax + 2]} samples={500} tone="geometry" />
        )}
        {showLog && (!p.foldable || folded || !showExp) && <FunctionPlot f={lg} tone="geometry" />}
        {/* (1 + m, n): y = log_a x의 (1, 0)이 옮겨 간 자리 */}
        {showLog && (!p.foldable || folded || !showExp) && 1 + m >= xMin && 1 + m <= xMax && n >= yMin && n <= yMax && (
          <>
            <Point x={1 + m} y={n} tone="geometry" radius={5} />
            {!pair && (
              <AnchorName x={1 + m} y={n} below={a > 1} onAxis={n === 0} text={`(${fmtFrac(1 + m)}, ${fmtFrac(n)})`} />
            )}
          </>
        )}
        {marks.map((mk, i) => (
          <MarkRing key={i} x={mk[0]} y={mk[1]} hit={hit(mk)} />
        ))}
        {pair && px != null && py != null && qx != null && qy != null && (
          <>
            {!close(px, py) && <Segment from={[px, py]} to={[qx, qy]} tone="gold" weight={1.5} dashed opacity={0.8} />}
            {(folded || !p.foldable) && <Point x={qx} y={qy} tone="geometry" radius={6} />}
            {(folded || !p.foldable) && (
              <Label x={qx} y={qy} place="se" tone="geometry" weight="bold">
                P′
              </Label>
            )}
            {p.foldable && fold > 0 && fold < 1 && <Point x={mx} y={my} tone="geometry" radius={5} hollow />}
            <Label x={px} y={py} place="nw" tone="function" weight="bold">
              P
            </Label>
            <DragPoint
              x={px}
              y={py}
              label="지수함수 위의 점 P"
              tone="function"
              constrain={onGraph(ex, cands[0] ?? xMin, cands[cands.length - 1] ?? xMax)}
              snap={[p.pStep, 0]}
              keyStep={p.pStep}
              aria={{ now: px, min: cands[0] ?? 0, max: cands[cands.length - 1] ?? 0 }}
              valueText={() => `P의 x좌표 ${nice(px)}, y좌표 ${nice(py)}`}
              bubble={() => `P(${nice(px)}, ${nice(py)})`}
              onChange={([x]) => setPx(x)}
            />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 직선 y = x (주황 점선 거울) */
function MirrorLine() {
  const s = useStage();
  const lo = Math.max(s.xMin, s.yMin), hi = Math.min(s.xMax, s.yMax);
  return (
    <>
      <Segment from={[lo, lo]} to={[hi, hi]} tone="gold" weight={2.5} dashed />
      <Label x={hi - 0.2} y={hi - 0.2} place="nw" tone="gold" weight="bold">
        y = x (거울)
      </Label>
    </>
  );
}

function MarkRing({ x, y, hit }: { x: number; y: number; hit: boolean }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax || y < s.yMin || y > s.yMax) return null;
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={9} className={hit ? "fill-good-soft stroke-good" : "fill-none stroke-good"} strokeWidth={2.5} />
      <circle cx={s.sx(x)} cy={s.sy(y)} r={2.5} className="fill-good" />
    </g>
  );
}

/**
 * 점 (1 + m, n)의 좌표 글자. 점이 x축 위에 있고 글자가 아래로 갈 때는 x축 눈금 숫자와 한 줄로 붙어 읽히지 않게
 * 눈금 숫자 줄보다 아래, 곡선(왼쪽 아래로 내려간다)을 피해 조금 오른쪽에 쓴다.
 */
function AnchorName({ x, y, below, onAxis, text }: { x: number; y: number; below: boolean; onAxis: boolean; text: string }) {
  const s = useStage();
  if (below && onAxis) return <SvgLabelAt px={s.sx(x) + 16} py={s.sy(y)} place="s" gap={22} text={text} tone="geometry" size={13} />;
  return (
    <Label x={x} y={y} place={below ? "se" : "ne"} tone="geometry" size={13}>
      {text}
    </Label>
  );
}
