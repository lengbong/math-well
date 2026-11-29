"use client";
/**
 * 반씩 좁혀 근 가두기(고2 미적분I, 사잇값 정리).
 * 끊어지지 않은 그래프가 x축 아래(빨강 끝)에서 위(파랑 끝)로 가면 그 사이 어딘가에서 반드시 x축을 지난다.
 * 구간을 반으로 나눠 '양 끝 부호가 다른 반쪽'을 계속 고르면 근이 갇힌 구간이 점점 좁아진다.
 * level을 켜면 주황 가로선 y = k를 움직여, f(a)와 f(b) 사이의 어떤 k든 그래프와 만나는 것을 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  KitButton,
  Label,
  Point,
  Readout,
  Rect,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  cleanFloat,
  fmtFrac,
  fmtNum,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "반씩 좁혀 근 가두기",
  description: "끊어지지 않은 그래프의 양 끝 부호가 다르면 사이에 근이 있어요. 구간을 반씩 골라 근을 좁은 구간에 가둬요.",
  strand: "function",
  lab: true,
};

type Preset = { f: (x: number) => number; tex: string; a: number; b: number; view: [number, number, number, number] };
const PRESETS: Record<string, Preset> = {
  // x² − 2 = 0의 양수 근 √2
  sqrt2: { f: (x) => x * x - 2, tex: "f(x) = x^2 - 2", a: 0, b: 2, view: [-0.4, 2.4, -2.6, 2.6] },
  // x³ + x − 1 = 0의 근(약 0.68)
  cubic: { f: (x) => x * x * x + x - 1, tex: "f(x) = x^3 + x - 1", a: 0, b: 1, view: [-0.2, 1.2, -1.4, 1.4] },
  // x³ − 3x + 1: [0, 1]에 근(약 0.35)
  cubic2: { f: (x) => x * x * x - 3 * x + 1, tex: "f(x) = x^3 - 3x + 1", a: 0, b: 1, view: [-0.2, 1.2, -1.4, 1.4] },
};

/**
 * params
 * - fn: "sqrt2" | "cubic" | "cubic2". 기본 "sqrt2"
 * - halving: 반 고르기 버튼. 기본 true
 * - level: 주황 가로선 y = k 슬라이더. 기본 false
 * - k: level의 처음 k. 기본 0
 *
 * onState: { fn, lo, hi, width, flo, fhi, signChange, steps, k, crossings }
 *   crossings = [a, b] 안에서 그래프가 y = k와 만나는 점의 개수(level이 켜졌을 때)
 */
type Params = { fn?: string; halving?: boolean; level?: boolean; k?: number };

export interface H2LimitIvtHalvingState {
  fn: string;
  lo: number;
  hi: number;
  width: number;
  flo: number;
  fhi: number;
  signChange: boolean;
  steps: number;
  k: number | null;
  crossings: number | null;
}

/** [a, b]에서 f(x) = k인 x들(잘게 나눠 부호가 바뀌는 곳을 이분법으로) */
function solveAll(f: (x: number) => number, a: number, b: number, k: number): number[] {
  const out: number[] = [];
  const N = 400;
  let x0 = a;
  let g0 = f(a) - k;
  if (Math.abs(g0) < 1e-12) out.push(a);
  for (let i = 1; i <= N; i++) {
    const x1 = a + ((b - a) * i) / N;
    const g1 = f(x1) - k;
    if (Math.abs(g1) < 1e-12) out.push(x1);
    else if (g0 * g1 < 0) {
      let lo = x0, hi = x1;
      for (let j = 0; j < 50; j++) {
        const m = (lo + hi) / 2;
        if ((f(lo) - k) * (f(m) - k) <= 0) hi = m;
        else lo = m;
      }
      out.push((lo + hi) / 2);
    }
    x0 = x1;
    g0 = g1;
  }
  return out;
}

const sgn = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "0");

export default function H2LimitIvtHalving({ params, onState }: WidgetProps<Params, H2LimitIvtHalvingState>) {
  const r = withDefaults(params, { fn: "sqrt2" as string, halving: true, level: false, k: 0 });
  const key = PRESETS[r.fn] ? r.fn : "sqrt2";
  const P = PRESETS[key];
  const [hist, setHist] = useState<[number, number][]>([[P.a, P.b]]);
  const [k, setK] = useState(r.k);
  const [lo, hi] = hist[hist.length - 1];
  const mid = cleanFloat((lo + hi) / 2);
  const flo = cleanFloat(P.f(lo));
  const fhi = cleanFloat(P.f(hi));
  const fmid = cleanFloat(P.f(mid));
  const signChange = flo * fhi <= 0;
  const width = cleanFloat(hi - lo);
  const fa = P.f(P.a), fb = P.f(P.b);
  const kLo = Math.min(fa, fb), kHi = Math.max(fa, fb);
  const cross = r.level ? solveAll(P.f, P.a, P.b, k) : [];
  useReportState(onState, {
    fn: key,
    lo,
    hi,
    width,
    flo,
    fhi,
    signChange,
    steps: hist.length - 1,
    k: r.level ? k : null,
    crossings: r.level ? cross.length : null,
  });

  const pick = (side: "left" | "right") => setHist((h) => [...h, side === "left" ? [lo, mid] : [mid, hi]]);
  const fx = (v: number) => fmtFrac(v, { maxDen: 64 });
  const [xMin, xMax, yMin, yMax] = P.view;

  return (
    <WidgetFrame
      hint={r.halving ? "가운데 점(◆)의 부호를 보고, 양 끝 부호가 다른 반쪽을 골라 보세요" : "주황 가로선을 위아래로 옮겨 보세요"}
      readout={
        <>
          <Readout tone="function">
            <Tex>{P.tex}</Tex>
          </Readout>
          {r.halving && (
            <>
              <Readout label="근을 가둔 구간(주황 띠)" tone="gold" emphasis>
                [{fx(lo)}, {fx(hi)}] · 폭 {fx(width)}
              </Readout>
              <Readout label="양 끝의 부호" tone={signChange ? "good" : "bad"}>
                {sgn(flo)} … {sgn(fhi)} {signChange ? "다르니 사이에 근이 있어요" : "같아요: 근이 있다고 장담할 수 없어요"}
              </Readout>
              <Readout label={<>가운데 <Tex>{`x = ${fx(mid).replace("−", "-")}`}</Tex></>}>
                <Tex>{`f = ${fmtNum(fmid, { digits: 4 }).replace("−", "-")}`}</Tex> ({sgn(fmid)})
              </Readout>
            </>
          )}
          {r.level && (
            <Readout label={<>가로선 <Tex>{`y = ${fmtNum(k).replace("−", "-")}`}</Tex>과 만나는 점</>} tone="gold" emphasis>
              {cross.length}개
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {r.halving && (
            <>
              <KitButton variant="secondary" onClick={() => pick("left")}>
                왼쪽 반 고르기
              </KitButton>
              <KitButton variant="secondary" onClick={() => pick("right")}>
                오른쪽 반 고르기
              </KitButton>
              <KitButton variant="ghost" onClick={() => setHist((h) => (h.length > 1 ? h.slice(0, -1) : h))} >
                되돌리기
              </KitButton>
            </>
          )}
          {r.level && (
            <Slider label="가로선의 높이 k" value={k} onChange={setK} min={Math.ceil(kLo * 2) / 2} max={Math.floor(kHi * 2) / 2} step={0.5} tone="gold" />
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.7} grid axes label={`${P.tex}의 그래프와 근을 가둔 구간`}>
        {r.halving && <Band lo={lo} hi={hi} />}
        <FunctionPlot f={P.f} tone="faint" weight={2} />
        <FunctionPlot f={P.f} domain={[P.a, P.b]} />
        {r.level && !r.halving && (
          <>
            {/* 양 끝 f(a)(빨강·음수), f(b)(파랑·양수): 가로선이 이 두 높이 사이에 있으면 반드시 만난다 */}
            <End x={P.a} y={fa} />
            <End x={P.b} y={fb} />
          </>
        )}
        {r.level && (
          <>
            <Segment from={[xMin, k]} to={[xMax, k]} tone="gold" weight={2} dashed />
            {cross.map((c, i) => (
              <Point key={i} x={c} y={k} tone="gold" radius={6} />
            ))}
          </>
        )}
        {r.halving && (
          <>
            <End x={lo} y={flo} />
            <End x={hi} y={fhi} />
            <Segment from={[mid, 0]} to={[mid, fmid]} tone="ink" weight={1.5} dashed />
            <Point x={mid} y={fmid} tone="ink" radius={4} />
            <Point x={mid} y={0} tone="ink" radius={4} />
            <Label x={mid} y={0} place="s" size={13}>
              ◆
            </Label>
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

function Band({ lo, hi }: { lo: number; hi: number }) {
  const s = useStage();
  return <Rect x={lo} y={s.yMin} width={hi - lo} height={s.yMax - s.yMin} tone="gold" fillTone="gold" fillOpacity={0.14} weight={0} />;
}

/** 구간 끝: 함숫값 점과 x축까지 막대(음수 빨강, 양수 파랑) */
function End({ x, y }: { x: number; y: number }) {
  const t = y < 0 ? "bad" : y > 0 ? "function" : "good";
  return (
    <>
      <Segment from={[x, 0]} to={[x, y]} tone={t} weight={3} />
      <Point x={x} y={y} tone={t} />
      <Label x={x} y={y} place={y < 0 ? "s" : "n"} tone={t} size={13} weight="bold">
        {sgn(y)}
      </Label>
    </>
  );
}
