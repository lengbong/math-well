"use client";
/**
 * 곡선과 가로선(고2 대수, 지수·로그 방정식과 부등식).
 * 파란 곡선 y = a^{x − m} 또는 y = log_a(x − m)과 주황 가로선 y = k가 만나는 점(초록)의 x좌표가 방정식의 해,
 * 곡선이 가로선보다 위(또는 아래)에 있는 x의 범위가 부등식의 해다.
 * answer 모드: 학생이 x축 위의 경계점(◆)을 끌고 '왼쪽/오른쪽'을 골라 해를 칠한다. 칠한 곳 위의 곡선이
 * 부등식을 만족하면 초록, 아니면 빨강으로 바뀐다. 로그는 정의역(x > m) 밖은 칠해지지 않는다.
 * answer 모드에서는 만나는 점의 x좌표(값과 내림 점선)를 ◆가 그 자리에 닿기 전까지 숨긴다(답을 미리 알려 주지 않게).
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
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  roundTo,
  texFrac,
  useReportState,
  useStage,
  withDefaults,
  josa,
  josaTail,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "곡선과 가로선",
  description: "지수·로그함수의 곡선과 가로선이 만나는 점으로 방정식을, 곡선이 가로선보다 위·아래인 범위로 부등식을 풀어요. 밑이 1보다 작으면 부등호 방향이 바뀌는 것도 보여요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - kind: "exp"(y = a^{x − m}) | "log"(y = log_a(x − m)). 기본 "exp"
 * - a: 밑. 기본 2. bases: 고를 수 있는 밑(둘 이상이면 고르기 칸). 기본 [] (고정)
 * - m: 안쪽 평행이동. 기본 0
 * - k: 가로선 높이. 기본 4. kSlider: k 슬라이더. 기본 false. kRange: 기본 [-1, 8, 0.5]
 * - ineq: 칠해 보여 줄 부등호 "none" | ">" | "<" | ">=" | "<=". 기본 "none"
 * - ineqChoice: '>'·'<' 고르기 칸. 기본 false
 * - answer: 학생이 해를 칠하는 모드(ineq의 정답 칠하기는 숨긴다). 기본 false
 * - b: 처음 경계점 x. 기본 0. bStep 기본 0.5. side: 처음 "left" | "right". 기본 "right"
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-4, 6, -2, 9]
 *
 * onState: { kind, a, m, k, ineq, cross, solLo, solHi, b, side, lo, hi, matches }
 *   cross = 만나는 점의 x(없으면 null). sol* = 참 해의 구간 끝(null = 끝없음), lo·hi = 학생이 칠한 구간.
 *   matches = 칠한 구간이 해와 같은지(answer 모드).
 */
type Params = {
  kind?: string;
  a?: number;
  bases?: number[];
  m?: number;
  k?: number;
  kSlider?: boolean;
  kRange?: number[];
  ineq?: string;
  ineqChoice?: boolean;
  answer?: boolean;
  b?: number;
  bStep?: number;
  side?: string;
  view?: number[];
};

export interface H2ExpFnCrossingState {
  kind: string;
  a: number;
  m: number;
  k: number;
  ineq: string;
  cross: number | null;
  solLo: number | null;
  solHi: number | null;
  b: number;
  side: string;
  lo: number | null;
  hi: number | null;
  matches: boolean;
}

const close = (u: number, v: number) => Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v));
const exact = (v: number) => Number.isInteger(cleanFloat(v * 64));
const nice = (v: number) => (exact(v) ? fmtFrac(cleanFloat(v)) : fmtNum(v, { digits: 3 }));
const niceTex = (v: number) => (exact(v) ? texFrac(cleanFloat(v)) : fmtNum(v, { digits: 3 }).replace("−", "-"));
const sameEnd = (u: number | null, v: number | null) => (u == null || v == null ? u === v : close(u, v));

const TEX_OP: Record<string, string> = { ">": ">", "<": "<", ">=": "\\ge", "<=": "\\le", none: "=" };

/** 구간을 KaTeX로: (lo, hi), null = 끝없음 */
function texInterval(lo: number | null, hi: number | null, strict: boolean, logLo: number | null): string {
  const lt = strict ? "<" : "\\le";
  // 로그의 정의역 끝(lo = m)은 늘 열린 끝
  const loOp = logLo != null && lo != null && close(lo, logLo) ? "<" : lt;
  if (lo == null && hi == null) return "\\text{모든 실수}";
  if (lo != null && hi != null) return hi - lo <= 1e-12 ? "\\text{없음}" : `${niceTex(lo)} ${loOp} x ${lt} ${niceTex(hi)}`;
  if (lo != null) return `x ${loOp === "<" ? ">" : "\\ge"} ${niceTex(lo)}`;
  return `x ${lt} ${niceTex(hi as number)}`;
}

export default function H2ExpFnCrossing({ params, onState }: WidgetProps<Params, H2ExpFnCrossingState>) {
  const p = withDefaults(params, {
    kind: "exp" as string,
    a: 2,
    bases: [] as number[],
    m: 0,
    k: 4,
    kSlider: false,
    kRange: [-1, 8, 0.5] as number[],
    ineq: "none" as string,
    ineqChoice: false,
    answer: false,
    b: 0,
    bStep: 0.5,
    side: "right" as string,
    view: [-4, 6, -2, 9] as number[],
  });
  const kind = p.kind === "log" ? "log" : "exp";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-4, 6, -2, 9];
  const kR = p.kRange.length === 3 && p.kRange[1] > p.kRange[0] && p.kRange[2] > 0 ? p.kRange : [-1, 8, 0.5];
  const bases = p.bases.filter((v) => v > 0 && !close(v, 1));
  const m = p.m;

  const [a, setA] = useState(() => (p.a > 0 && !close(p.a, 1) ? p.a : 2));
  const [k, setK] = useState(p.k);
  const [ineq, setIneq] = useState(() => (p.ineq in TEX_OP ? p.ineq : "none"));
  const [bRaw, setB] = useState(p.b);
  const [side, setSide] = useState<"left" | "right">(p.side === "left" ? "left" : "right");

  const f = kind === "exp" ? (x: number) => Math.pow(a, x - m) : (x: number) => (x - m > 0 ? Math.log(x - m) / Math.log(a) : NaN);
  const inc = a > 1;
  const domLo = kind === "log" ? m : null;
  // 만나는 점
  const cross = kind === "exp" ? (k > 0 ? cleanFloat(m + Math.log(k) / Math.log(a)) : null) : cleanFloat(m + Math.pow(a, k));

  // 참 해: 곡선이 선보다 위(>)인지 아래(<)인지
  const above = ineq === ">" || ineq === ">=";
  let solLo: number | null = null, solHi: number | null = null, solEmpty = false;
  if (ineq !== "none") {
    if (cross == null) {
      // 지수함수에서 k ≤ 0: 곡선은 늘 선보다 위
      if (above) {
        solLo = null;
        solHi = null;
      } else solEmpty = true;
    } else if (above === inc) {
      solLo = cross;
      solHi = null;
    } else {
      solLo = domLo;
      solHi = cross;
    }
  }
  const strict = ineq === ">" || ineq === "<";

  // 학생이 칠한 구간
  const b = cleanFloat(clamp(roundTo(bRaw, p.bStep, 0), xMin, xMax));
  let lo: number | null, hi: number | null;
  if (side === "left") {
    lo = domLo;
    hi = b;
  } else {
    lo = domLo != null ? Math.max(b, domLo) : b;
    hi = null;
  }
  const emptyPick = lo != null && hi != null && hi <= lo;
  const matches = p.answer && ineq !== "none" && !solEmpty && !emptyPick && sameEnd(lo, solLo) && sameEnd(hi, solHi);

  useReportState(onState, { kind, a, m, k, ineq, cross, solLo, solHi, b, side, lo, hi, matches });

  // answer 모드: 만나는 점의 x좌표는 학생이 ◆를 그 자리에 놓았을 때만 알려 준다
  const found = cross != null && Math.abs(b - cross) <= p.bStep / 2 + 1e-9;
  const showCrossX = !p.answer || found;

  const ab = texFrac(a);
  const inner = m === 0 ? "x" : `x ${m > 0 ? "-" : "+"} ${texFrac(Math.abs(m))}`;
  const lhs = kind === "exp" ? `${Number.isInteger(a) ? ab : `\\left(${ab}\\right)`}^{${inner}}` : `\\log_{${ab}} ${m === 0 ? "x" : `(${inner})`}`;
  const sentence = `${lhs} ${TEX_OP[ineq]} ${texFrac(k)}`;
  const crossTex =
    cross == null
      ? ""
      : exact(cross)
        ? texFrac(cross)
        : kind === "exp"
          ? `${m === 0 ? "" : `${texFrac(m)} + `}\\log_{${ab}} ${texFrac(k)} \\approx ${niceTex(cross)}`
          : niceTex(cross);
  const sat = (x: number) => {
    const y = f(x);
    if (!Number.isFinite(y)) return false;
    if (ineq === ">") return y > k + 1e-12;
    if (ineq === ">=") return y >= k - 1e-12;
    if (ineq === "<") return y < k - 1e-12;
    if (ineq === "<=") return y <= k + 1e-12;
    return false;
  };

  // 칠할 구간(보여 줄 것): answer면 학생 것, 아니면 참 해
  const showLo = p.answer ? lo : solLo;
  const showHi = p.answer ? hi : solHi;
  const showBand = ineq !== "none" && (p.answer ? !emptyPick : !solEmpty);
  const vLo = Math.max(showLo ?? xMin, xMin);
  const vHi = Math.min(showHi ?? xMax, xMax);

  const hint = p.answer
    ? "◆를 x축을 따라 끌고, 왼쪽·오른쪽을 골라 해를 칠해 보세요"
    : p.kSlider
      ? "가로선의 높이 k를 바꿔 보세요"
      : bases.length > 1
        ? "밑 a를 바꿔 보세요. 칠해진 곳이 어느 쪽으로 가나요?"
        : "곡선과 가로선이 만나는 곳을 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout tone="function">
            <Tex>{sentence}</Tex>
          </Readout>
          {cross != null && cross >= xMin - 1e-9 && cross <= xMax + 1e-9 && (
            <Readout label="만나는 점의 x좌표" tone="geometry">
              {showCrossX ? <Tex>{`x = ${crossTex}`}</Tex> : "◆를 만나는 점 바로 아래에 놓으면 보여요"}
            </Readout>
          )}
          {cross == null && kind === "exp" && (
            <Readout tone="bad">
              곡선은 늘 x축 위에 있어서 <Tex>{`y = ${texFrac(k)}`}</Tex>{josaTail(texFrac(k), "과/와")} 만나지 않아요
            </Readout>
          )}
          {ineq !== "none" && !p.answer && (
            <Readout label="곡선이 가로선보다" tone="good" emphasis>
              {above ? "위" : "아래"}
              {ineq.length > 1 ? "(만나는 점 포함)" : ""}인 x: <Tex>{solEmpty ? "\\text{없음}" : texInterval(solLo, solHi, strict, domLo)}</Tex>
            </Readout>
          )}
          {p.answer && ineq !== "none" && (
            <Readout label="내가 칠한 x" tone="brand" emphasis>
              <Tex>{emptyPick ? "\\text{없음}" : texInterval(lo, hi, strict, domLo)}</Tex>
            </Readout>
          )}
          {!inc && ineq !== "none" && !p.answer && (
            <Readout tone="bad">밑이 1보다 작아 내려가는 곡선 · 부등호 방향이 바뀌어요</Readout>
          )}
        </>
      }
      controls={
        <>
          {bases.length > 1 && (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="text-sm text-ink-soft">
                밑 <Tex>a</Tex>
              </span>
              <Segmented
                label="밑 a"
                value={a}
                onChange={setA}
                tone="function"
                options={bases.map((v) => ({ value: v, label: fmtFrac(v), ariaLabel: `밑 ${fmtFrac(v)}` }))}
              />
            </div>
          )}
          {p.ineqChoice && (
            <Segmented
              label="부등호"
              value={ineq}
              onChange={setIneq}
              tone="good"
              options={[
                { value: "none", label: "= (만나는 점)", ariaLabel: "등호" },
                { value: ">", label: "> (위)", ariaLabel: "크다" },
                { value: "<", label: "< (아래)", ariaLabel: "작다" },
              ]}
            />
          )}
          {p.kSlider && (
            <Slider label={<Tex>k</Tex>} ariaLabel="k" value={k} onChange={setK} min={kR[0]} max={kR[1]} step={kR[2]} format={(v) => fmtFrac(v)} tone="gold" />
          )}
          {p.answer && (
            <Segmented
              label="칠할 쪽"
              value={side}
              onChange={setSide}
              tone="brand"
              options={[
                { value: "left", label: "◆보다 왼쪽" },
                { value: "right", label: "◆보다 오른쪽" },
              ]}
            />
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.68} grid axes label={`좌표평면 위의 곡선 y = ${josa(lhs, "과/와")} 가로선 y = ${texFrac(k)}`}>
        {kind === "log" && m >= xMin && m <= xMax && <Segment from={[m, yMin]} to={[m, yMax]} tone="faint" weight={1.5} dashed />}
        {showBand && vHi > vLo && <Band lo={vLo} hi={vHi} tone={p.answer ? "brand" : "good"} />}
        {k >= yMin && k <= yMax && (
          <>
            <Segment from={[xMin, k]} to={[xMax, k]} tone="gold" weight={2.5} />
            <Label x={xMin + 0.1} y={k} place="ne" tone="gold" weight="bold" size={13}>
              {`y = ${fmtFrac(k)}`}
            </Label>
          </>
        )}
        <FunctionPlot f={f} />
        {/* 칠한 구간 위의 곡선: 참이면 초록, 거짓이면 빨강 */}
        {showBand && vHi > vLo && <TruthCurve f={f} lo={vLo} hi={vHi} sat={sat} />}
        {cross != null && cross >= xMin && cross <= xMax && k >= yMin && k <= yMax && (
          <>
            {showCrossX && <Segment from={[cross, 0]} to={[cross, k]} tone="geometry" weight={1.5} dashed />}
            <Point x={cross} y={k} tone="geometry" radius={6} hollow={ineq !== "none" && strict} />
          </>
        )}
        {p.answer && (
          <DragPoint
            x={b}
            y={0}
            label="해의 경계점"
            tone="brand"
            constrain={(pt) => [pt[0], 0]}
            snap={[p.bStep, 0]}
            keyStep={p.bStep}
            aria={{ now: b, min: xMin, max: xMax }}
            valueText={() => `경계점 x = ${nice(b)}`}
            bubble={() => `x = ${nice(b)}`}
            onChange={([x]) => setB(x)}
          >
            <Diamond />
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** x축 위의 굵은 띠(칠한 범위) */
function Band({ lo, hi, tone }: { lo: number; hi: number; tone: "good" | "brand" }) {
  const s = useStage();
  const y = s.sy(0);
  return (
    <g pointerEvents="none">
      <line x1={s.sx(lo)} y1={y} x2={s.sx(hi)} y2={y} className={tone === "good" ? "stroke-good" : "stroke-brand"} strokeWidth={8} strokeLinecap="butt" opacity={0.55} />
    </g>
  );
}

/** [lo, hi]에서 곡선을 참(초록)·거짓(빨강) 조각으로 나눠 굵게 */
function TruthCurve({ f, lo, hi, sat }: { f: (x: number) => number; lo: number; hi: number; sat: (x: number) => boolean }) {
  const N = 160;
  const pieces: { a: number; b: number; ok: boolean }[] = [];
  let start = lo;
  let cur = sat(lo + (hi - lo) / (2 * N));
  for (let i = 1; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N;
    const mid = lo + ((hi - lo) * (i + 0.5)) / N;
    const ok = i < N ? sat(mid) : cur;
    if (ok !== cur || i === N) {
      pieces.push({ a: start, b: x, ok: cur });
      start = x;
      cur = ok;
    }
  }
  return (
    <>
      {pieces.map((pc, i) => (
        <FunctionPlot key={i} f={f} domain={[pc.a, pc.b]} tone={pc.ok ? "good" : "bad"} weight={5} opacity={0.85} />
      ))}
    </>
  );
}

/** 경계점 모양(◆) */
function Diamond() {
  return <path d="M0 -9L9 0L0 9L-9 0Z" className="fill-brand stroke-surface" strokeWidth={2} />;
}
