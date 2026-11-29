"use client";
/**
 * 이차함수의 최대·최소(고1). "범위 = 창문, 창문 안의 후보는 셋뿐".
 * - 포물선 y = a(x − p)² + q 위에 x의 범위(창문, 청록 띠)를 두 손잡이로 정한다. 창문 안의 곡선만 진하게 그린다.
 * - 후보 막대: 왼쪽 끝, 오른쪽 끝, (창문 안에 있으면) 꼭짓점의 높이. 가장 높은 막대 = 최댓값(금색 ▲),
 *   가장 낮은 막대 = 최솟값(보라 ▼). 꼭짓점이 창문 밖이면 후보는 양 끝 둘뿐이다.
 * - range: false면 창문 없이 x 전체를 본다: 꼭짓점 하나가 최솟값(또는 최댓값)이고 반대쪽은 끝없이 간다.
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
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "범위 창문 속 가장 높은 곳",
  description: "x의 범위를 창문처럼 옮기며 양 끝과 꼭짓점의 높이를 비교해 최댓값과 최솟값을 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, p, q: y = a(x − p)² + q. 기본 1, 1, −2 (a = 0이면 1)
 * - lo, hi: 범위 lo ≤ x ≤ hi. 기본 0, 3
 * - range: 범위(창문)를 쓴다. 기본 true. false면 x 전체
 * - lock: true | ["a", "vertex", "lo", "hi"] — "vertex"를 잠그면 꼭짓점을 끌 수 없다. 기본 ["a", "vertex"]
 * - aRange: [-2, 2, 0.5]
 * - step: 손잡이·꼭짓점 x 간격. 기본 0.5 / qStep: 꼭짓점 y 간격. 기본 0.5
 * - candidates: 후보 막대와 값. 기본 true
 * - form: "vertex"(y = a(x − p)² + q) | "general"(전개한 식) | "both". 기본 "both"
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3, 6, -6, 7]
 *
 * onState: { a, p, q, range, lo, hi, vertexIn, max, min, maxAt, minAt }
 *   max/min: 값(없으면 null), maxAt/minAt: 그 값이 되는 x들
 */
type Params = {
  a?: number;
  p?: number;
  q?: number;
  lo?: number;
  hi?: number;
  range?: boolean;
  lock?: boolean | string[];
  aRange?: number[];
  step?: number;
  qStep?: number;
  candidates?: boolean;
  form?: string;
  view?: number[];
};

export interface QuadWindowPeakFinderState {
  a: number;
  p: number;
  q: number;
  range: boolean;
  lo: number;
  hi: number;
  vertexIn: boolean;
  max: number | null;
  min: number | null;
  maxAt: number[];
  minAt: number[];
}

const near = (u: number, v: number) => Math.abs(u - v) < 1e-9;

export default function QuadWindowPeakFinder({ params, onState }: WidgetProps<Params, QuadWindowPeakFinderState>) {
  const r = withDefaults(params, {
    a: 1,
    p: 1,
    q: -2,
    lo: 0,
    hi: 3,
    range: true,
    lock: ["a", "vertex"] as boolean | string[],
    aRange: [-2, 2, 0.5] as number[],
    step: 0.5,
    qStep: 0.5,
    candidates: true,
    form: "both" as string,
    view: [-3, 6, -6, 7] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-3, 6, -6, 7];
  const aR = r.aRange.length === 3 && r.aRange[1] > r.aRange[0] && r.aRange[2] > 0 ? r.aRange : [-2, 2, 0.5];
  const st = r.step > 0 ? r.step : 0.5;
  const qs = r.qStep > 0 ? r.qStep : 0.5;
  const lk = (k: string) => isLocked(r.lock, k);
  const sx = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), xMin, xMax));

  const [a, setA] = useState(() => (r.a === 0 ? 1 : cleanFloat(clamp(roundTo(r.a, aR[2], aR[0]), aR[0], aR[1]))));
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [vx, setVx] = useState(() => sx(r.p));
  const [vy, setVy] = useState(() => cleanFloat(roundTo(r.q, qs, 0)));
  const [lo, setLo] = useState(() => sx(Math.min(r.lo, r.hi)));
  const [hi, setHi] = useState(() => {
    const h = sx(Math.max(r.lo, r.hi));
    return h > sx(Math.min(r.lo, r.hi)) ? h : cleanFloat(sx(Math.min(r.lo, r.hi)) + st);
  });

  const p = vx;
  const q = vy;
  const f = (x: number) => cleanFloat(a * (x - p) * (x - p) + q);
  const useRange = r.range;
  const vertexIn = useRange ? p >= lo - 1e-9 && p <= hi + 1e-9 : true;

  // 후보: 양 끝 + 창문 안의 꼭짓점
  const cands: { x: number; kind: "left" | "right" | "vertex" }[] = useRange
    ? [{ x: lo, kind: "left" }, { x: hi, kind: "right" }, ...(vertexIn && !near(p, lo) && !near(p, hi) ? [{ x: p, kind: "vertex" as const }] : [])]
    : [{ x: p, kind: "vertex" }];
  let max: number | null = null;
  let min: number | null = null;
  if (useRange) {
    const vals = cands.map((k) => f(k.x));
    max = Math.max(...vals);
    min = Math.min(...vals);
  } else if (a > 0) min = q;
  else max = q;
  const maxAt = max == null ? [] : cands.filter((k) => near(f(k.x), max as number)).map((k) => k.x);
  const minAt = min == null ? [] : cands.filter((k) => near(f(k.x), min as number)).map((k) => k.x);
  useReportState(onState, { a, p, q, range: useRange, lo, hi, vertexIn, max, min, maxAt, minAt });

  const inner = p === 0 ? "x" : `(x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))})`;
  const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
  const vTex = `y = ${coef}${inner}^{2}${q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`}`;
  const gTex = `y = ${texPoly([cleanFloat(a * p * p + q), cleanFloat(-2 * a * p), a], { frac: true })}`;
  const rangeTex = `${texFrac(lo)} \\le x \\le ${texFrac(hi)}`;
  const atTex = (xs: number[]) => xs.map((x) => `x = ${texFrac(x)}`).join(",\\ ");

  const yHandle = yMin + (yMax - yMin) * 0.06;
  const candTone = (x: number) => (max != null && near(f(x), max) ? "gold" : min != null && near(f(x), min) ? "algebra" : "faint");

  return (
    <WidgetFrame
      hint={useRange ? "아래 청록 손잡이를 끌어 범위(창문)를 옮겨 보세요" : lk("vertex") ? "포물선 전체에서 가장 높은 곳과 낮은 곳을 찾아보세요" : "꼭짓점을 끌어 포물선을 옮겨 보세요"}
      readout={
        <>
          {(r.form === "vertex" || r.form === "both") && (
            <Readout tone="function">
              <Tex>{vTex}</Tex>
            </Readout>
          )}
          {(r.form === "general" || r.form === "both") && (
            <Readout tone="function">
              <Tex>{gTex}</Tex>
            </Readout>
          )}
          {useRange && (
            <Readout label="범위" tone="brand">
              <Tex>{rangeTex}</Tex>
            </Readout>
          )}
          <Readout label="꼭짓점">
            <Tex>{`(${texFrac(p)}, ${texFrac(q)})`}</Tex>
            {useRange && <span className="ml-1 text-ink-soft">{vertexIn ? "범위 안" : "범위 밖"}</span>}
          </Readout>
          <Readout label="최댓값" tone="gold" emphasis>
            {max == null ? "없어요(끝없이 커져요)" : <Tex>{`${texFrac(max)}\\ (${atTex(maxAt)})`}</Tex>}
          </Readout>
          <Readout label="최솟값" tone="algebra" emphasis>
            {min == null ? "없어요(끝없이 작아져요)" : <Tex>{`${texFrac(min)}\\ (${atTex(minAt)})`}</Tex>}
          </Readout>
        </>
      }
      controls={
        !lk("a") ? (
          <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setANonZero} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
        ) : undefined
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.8}
        grid
        axes
        label={`포물선 ${vTex}${useRange ? `, 범위 ${fmtFrac(lo)}부터 ${fmtFrac(hi)}까지` : ""}`}
      >
        {useRange && <WindowBand lo={lo} hi={hi} />}
        <FunctionPlot f={f} tone={useRange ? "faint" : "function"} weight={useRange ? 1.75 : 2.5} dashed={useRange} />
        {useRange && <FunctionPlot f={f} domain={[lo, hi]} weight={3.25} />}
        {r.candidates &&
          cands.map((k) => <CandidateBar key={k.kind} x={k.x} y={f(k.x)} toneName={candTone(k.x)} label={texFrac(f(k.x))} />)}
        {!useRange && <EndlessArrows up={a > 0} />}
        {(!useRange || !vertexIn) && <Point x={p} y={q} tone={useRange ? "faint" : "ink"} radius={4} hollow={useRange} />}
        {max != null && maxAt.map((x) => <PeakMark key={`M${x}`} x={x} y={max as number} kind="max" left={useRange && x < (lo + hi) / 2} />)}
        {min != null && minAt.map((x) => <PeakMark key={`m${x}`} x={x} y={min as number} kind="min" left={useRange && x < (lo + hi) / 2} />)}
        {!lk("vertex") && (
          <DragPoint
            x={p}
            y={q}
            label="꼭짓점"
            tone="function"
            snap={[st, qs]}
            valueText={([x, y]) => `꼭짓점 (${fmtFrac(x)}, ${fmtFrac(y)})`}
            onChange={([x, y]) => {
              setVx(sx(x));
              setVy(cleanFloat(clamp(roundTo(y, qs, 0), yMin, yMax)));
            }}
          />
        )}
        {useRange && !lk("lo") && (
          <DragPoint
            x={lo}
            y={yHandle}
            label="범위의 왼쪽 끝"
            tone="brand"
            snap={[st, 0]}
            constrain={(pt) => [clamp(pt[0], xMin, hi - st), yHandle]}
            aria={{ now: lo, min: xMin, max: hi - st }}
            valueText={([x]) => `왼쪽 끝 x = ${fmtFrac(x)}`}
            onChange={([x]) => setLo(sx(Math.min(x, hi - st)))}
          >
            <HandleShape />
          </DragPoint>
        )}
        {useRange && !lk("hi") && (
          <DragPoint
            x={hi}
            y={yHandle}
            label="범위의 오른쪽 끝"
            tone="brand"
            snap={[st, 0]}
            constrain={(pt) => [clamp(pt[0], lo + st, xMax), yHandle]}
            aria={{ now: hi, min: lo + st, max: xMax }}
            valueText={([x]) => `오른쪽 끝 x = ${fmtFrac(x)}`}
            onChange={([x]) => setHi(sx(Math.max(x, lo + st)))}
          >
            <HandleShape />
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 범위 창문: 청록 띠 + 양쪽 세로 점선 */
function WindowBand({ lo, hi }: { lo: number; hi: number }) {
  const s = useStage();
  const x1 = s.sx(lo);
  const x2 = s.sx(hi);
  return (
    <g pointerEvents="none">
      <rect x={x1} y={s.plot.top} width={Math.max(x2 - x1, 0)} height={s.plot.height} className={tone("brand").fill} opacity={0.08} />
      <Segment from={[lo, s.yMin]} to={[lo, s.yMax]} tone="brand" weight={1.5} dashed />
      <Segment from={[hi, s.yMin]} to={[hi, s.yMax]} tone="brand" weight={1.5} dashed />
    </g>
  );
}

/** 손잡이 모양: 세로로 긴 둥근 탭 */
function HandleShape() {
  const t = tone("brand");
  return (
    <g>
      <rect x={-7} y={-13} width={14} height={26} rx={7} className={`${t.fill} stroke-surface`} strokeWidth={2} />
      <path d="M-2 -5V5M2 -5V5" className="stroke-surface" strokeWidth={1.5} strokeLinecap="round" />
    </g>
  );
}

/** 후보 막대: x축에서 그 점까지 */
function CandidateBar({ x, y, toneName, label }: { x: number; y: number; toneName: "gold" | "algebra" | "faint"; label: string }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax) return null;
  const yc = clamp(y, s.yMin, s.yMax);
  const strong = toneName !== "faint";
  return (
    <>
      <Segment from={[x, 0]} to={[x, yc]} tone={toneName} weight={strong ? 5 : 3.5} opacity={strong ? 0.85 : 0.6} />
      {y >= s.yMin && y <= s.yMax && <Point x={x} y={y} tone={strong ? toneName : "soft"} radius={4.5} />}
      {y >= s.yMin && y <= s.yMax && !strong && <Label x={x} y={y} tex={label} place={y >= 0 ? "n" : "s"} tone="soft" size={12} />}
    </>
  );
}

/** 최댓값(금색 ▲)·최솟값(보라 ▼) 표시 */
function PeakMark({ x, y, kind, left }: { x: number; y: number; kind: "max" | "min"; left: boolean }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax || y < s.yMin || y > s.yMax) return null;
  const px = s.sx(x);
  const py = s.sy(y);
  const t = tone(kind === "max" ? "gold" : "algebra");
  // 최대는 점 위에 ▲, 최소는 점 아래에 ▼
  const d = kind === "max" ? `M${px} ${py - 31}l-7 11h14z` : `M${px} ${py + 31}l-7 -11h14z`;
  return (
    <>
      <circle cx={px} cy={py} r={7.5} className={`${t.fill} stroke-surface`} strokeWidth={2} pointerEvents="none" />
      <path d={d} className={t.fill} pointerEvents="none" />
      <Label x={x} y={y} place={kind === "max" ? (left ? "nw" : "ne") : left ? "sw" : "se"} tone={kind === "max" ? "gold" : "algebra"} size={13} gap={12} weight="bold">
        {`${kind === "max" ? "최대" : "최소"} ${fmtFrac(y)}`}
      </Label>
    </>
  );
}

/** 범위가 없을 때: 곡선 양 끝에 '끝없이' 화살표 */
function EndlessArrows({ up }: { up: boolean }) {
  const s = useStage();
  const yEdge = up ? s.yMax : s.yMin;
  const lbl = up ? "끝없이 올라가요" : "끝없이 내려가요";
  return (
    <>
      <Label x={s.xMin + (s.xMax - s.xMin) * 0.02} y={yEdge} place={up ? "se" : "ne"} tone="soft" size={12}>
        {`${up ? "↑" : "↓"} ${lbl}`}
      </Label>
      <Label x={s.xMax - (s.xMax - s.xMin) * 0.02} y={yEdge} place={up ? "sw" : "nw"} tone="soft" size={12}>
        {`${lbl} ${up ? "↑" : "↓"}`}
      </Label>
    </>
  );
}
