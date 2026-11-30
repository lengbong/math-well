"use client";
/**
 * 확대하면 직선이 되는 곡선(고2 미적분I, 미분계수).
 * 점 P(a, f(a))와 Q(a + h, f(a + h))를 잇는 주황 직선(할선)의 기울기는 평균변화율. h를 줄이면 Q가 P로 다가가고
 * 주황 직선이 한 직선(접선)으로 모인다. P 근처를 확대하면 곡선이 점점 곧게 펴져 그 직선과 겹친다.
 * guess를 켜면 P를 지나는 분홍 '자'의 기울기를 맞춰, 확대해도 곡선에서 떨어지지 않는 직선을 찾는다.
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
} from "@/widgets/kit";
import type { Place, Vec2 } from "@/widgets/kit";
import { pickPlace, type Obstacles } from "@/widgets/H2LimitLabelPlace";

export const meta: WidgetMeta = {
  title: "확대하면 직선이 되는 곡선",
  description: "Q를 P로 다가가게 해 할선이 접선으로 모이는 것을 보고, P 근처를 확대해 곡선이 곧게 펴지는 것을 봐요.",
  strand: "function",
  lab: true,
};

type Preset = { f: (x: number) => number; d: (x: number) => number; tex: string; view: [number, number, number, number]; v?: [string, string] };
const PRESETS: Record<string, Preset> = {
  sq: { f: (x) => x * x, d: (x) => 2 * x, tex: "f(x) = x^2", view: [-1, 4, -1, 10] },
  cube: { f: (x) => x * x * x, d: (x) => 3 * x * x, tex: "f(x) = x^3", view: [-2.5, 2.5, -6, 6] },
  cubic: { f: (x) => x * x * x - 3 * x, d: (x) => 3 * x * x - 3, tex: "f(x) = x^3 - 3x", view: [-2.5, 2.5, -4, 4] },
  fall: { f: (x) => 5 * x * x, d: (x) => 10 * x, tex: "s(t) = 5t^2", view: [-0.3, 4.3, -5, 85], v: ["t", "s"] },
  down: { f: (x) => -x * x + 4 * x, d: (x) => -2 * x + 4, tex: "f(x) = -x^2 + 4x", view: [-1, 5, -2, 6] },
  // 뾰족점: x = 0에서 미분계수가 없다
  abs: { f: (x) => Math.abs(x), d: (x) => (x > 0 ? 1 : x < 0 ? -1 : NaN), tex: "f(x) = |x|", view: [-2.5, 2.5, -1, 3] },
};

const HS = [2, 1, 0.5, 0.1, 0.01, 0.001];
const ZOOMS = [1, 4, 16, 64];

/**
 * params
 * - fn: "sq" | "cube" | "cubic" | "fall" | "down" | "abs". 기본 "sq" (abs는 x = 0에서 미분계수가 없다)
 * - a: P의 x. 기본 1. aStep: P가 움직이는 간격(기본 0.5). lock: ["a"]면 P 고정
 * - secant: Q와 할선, h 줄이기 슬라이더. 기본 true
 * - side: "right" | "left" | "both"(Q의 방향을 고르게). 기본 "both"
 * - step: 처음 h 단계(0~5: h = 2, 1, 0.5, 0.1, 0.01, 0.001). 기본 1
 * - zoom: 확대 버튼. 기본 true
 * - tangent: 접선(검은 점선)과 미분계수를 보일지. 기본 false. tangentToggle: 보이기 스위치를 둘지(기본 false)
 * - guess: P를 지나는 분홍 자와 기울기 슬라이더. 기본 false. m: 처음 기울기(기본 0), mRange [최소, 최대, 간격] 기본 [-6, 6, 0.5]
 *
 * onState: { fn, a, h, zoom, secant, m, fprime }
 *   secant = 할선 기울기(소수 넷째 자리), m = 자의 기울기(guess가 꺼져 있으면 null)
 */
type Params = {
  fn?: string;
  a?: number;
  aStep?: number;
  lock?: boolean | string[];
  secant?: boolean;
  side?: string;
  step?: number;
  zoom?: boolean;
  tangent?: boolean;
  tangentToggle?: boolean;
  guess?: boolean;
  m?: number;
  mRange?: number[];
};

export interface H2LimitTangentZoomState {
  fn: string;
  a: number;
  h: number | null;
  zoom: number;
  secant: number | null;
  m: number | null;
  /** 미분계수(없으면 null) */
  fprime: number | null;
}

const r4 = (v: number) => cleanFloat(Math.round(v * 1e4) / 1e4);

export default function H2LimitTangentZoom({ params, onState }: WidgetProps<Params, H2LimitTangentZoomState>) {
  const r = withDefaults(params, {
    fn: "sq" as string,
    a: 1,
    aStep: 0.5,
    lock: false as boolean | string[],
    secant: true,
    side: "both" as string,
    step: 1,
    zoom: true,
    tangent: false,
    tangentToggle: false,
    guess: false,
    m: 0,
    mRange: [-6, 6, 0.5] as number[],
  });
  const key = PRESETS[r.fn] ? r.fn : "sq";
  const P = PRESETS[key];
  const [X0, X1, Y0, Y1] = P.view;
  const as = r.aStep > 0 ? r.aStep : 0.5;
  const aLo = Math.ceil((X0 + 0.2) / as) * as;
  const aHi = Math.floor((X1 - 0.2) / as) * as;
  const qa = (v: number) => clamp(cleanFloat(roundTo(v, as)), aLo, aHi);
  const mr = r.mRange.length === 3 && r.mRange[1] > r.mRange[0] && r.mRange[2] > 0 ? r.mRange : [-6, 6, 0.5];

  const [a, setA] = useState(() => qa(r.a));
  const [si, setSi] = useState(() => clamp(Math.round(r.step), 0, HS.length - 1));
  const [dir, setDir] = useState<"right" | "left">(r.side === "left" ? "left" : "right");
  const [zi, setZi] = useState(0);
  const [m, setM] = useState(() => clamp(roundTo(r.m, mr[2], mr[0]), mr[0], mr[1]));
  const [showT, setShowT] = useState(r.tangent);

  const fa = P.f(a);
  const h = r.secant ? (dir === "left" ? -HS[si] : HS[si]) : null;
  const xq = h == null ? null : cleanFloat(a + h);
  const fq = xq == null ? null : P.f(xq);
  const sec = h == null || fq == null ? null : (fq - fa) / h;
  const dRaw = P.d(a);
  const fprime = Number.isFinite(dRaw) ? cleanFloat(dRaw) : null;
  const Z = ZOOMS[zi];
  useReportState(onState, {
    fn: key,
    a,
    h,
    zoom: Z,
    secant: sec == null ? null : r4(sec),
    m: r.guess ? cleanFloat(m) : null,
    fprime,
  });

  // 보는 창: ×1은 기본 창, 확대하면 P를 가운데로 가로·세로를 같은 배율로 좁힌다
  const hw = (X1 - X0) / 2 / Z;
  const hh = (Y1 - Y0) / 2 / Z;
  const view = Z === 1 ? { xMin: X0, xMax: X1, yMin: Y0, yMax: Y1 } : { xMin: a - hw, xMax: a + hw, yMin: fa - hh, yMax: fa + hh };
  const [xs, ys] = P.v ?? ["x", "y"];
  const fn = key === "fall" ? "s" : "f";
  const fx = (v: number) => fmtNum(v, { digits: 4 });
  const tx = (v: number) => fx(v).replace(/−/g, "-");
  const showTangent = showT;

  const lineAt = (k: number) => (x: number) => fa + k * (x - a);
  const lines = [
    ...(showTangent && fprime != null ? [lineAt(fprime)] : []),
    ...(r.guess ? [lineAt(m)] : []),
    ...(sec != null ? [lineAt(sec)] : []),
  ];

  return (
    <WidgetFrame
      hint={r.secant ? "'Q를 P로'를 오른쪽으로 옮겨 Q를 P에 가까이 보내 보세요. 확대 버튼으로 P 근처를 크게 볼 수 있어요" : "확대 버튼을 눌러 P 근처를 크게 보세요"}
      readout={
        <>
          <Readout tone="function">
            <Tex>{P.tex}</Tex>
          </Readout>
          <Readout label="점 P">
            <Tex>{`(${tx(a)},\\ ${tx(fa)})`}</Tex>
          </Readout>
          {r.secant && h != null && xq != null && sec != null && (
            <Readout label="P와 Q를 잇는 주황 직선의 기울기" tone="gold" emphasis>
              <Tex>{`\\frac{${fn}(${tx(xq)}) - ${fn}(${tx(a)})}{${h < 0 ? `(${tx(h)})` : tx(h)}} = ${tx(sec)}`}</Tex>
            </Readout>
          )}
          {r.guess && (
            <Readout label="분홍 자의 기울기" tone="data" emphasis>
              {fmtFrac(m)}
            </Readout>
          )}
          {showTangent && (
            <Readout label={<>P에서의 접선(검은 점선) 기울기 = 미분계수</>} tone="ink">
              {fprime == null ? "없어요: 양쪽 기울기가 달라요" : <Tex>{`${fn}'(${tx(a)}) = ${tx(fprime)}`}</Tex>}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {r.secant && (
            <Slider
              label="Q를 P로"
              value={si}
              onChange={(v) => setSi(Math.round(v))}
              min={0}
              max={HS.length - 1}
              step={1}
              format={(v) => `h = ${dir === "left" ? "−" : ""}${fmtNum(HS[Math.round(v)] ?? 1, { digits: 3 })}`}
              valueText={(v) => `P와 Q의 ${xs} 차이 ${fmtNum(HS[Math.round(v)] ?? 1, { digits: 3 })}`}
              tone="gold"
            />
          )}
          {r.secant && r.side === "both" && (
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-sm text-ink-soft">Q의 자리</span>
              <Segmented
                label="Q의 자리"
                value={dir}
                onChange={(v) => setDir(v)}
                options={[
                  { value: "right", label: "P의 오른쪽 (h > 0)" },
                  { value: "left", label: "P의 왼쪽 (h < 0)" },
                ]}
              />
            </div>
          )}
          {r.zoom && (
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-sm text-ink-soft">P 근처 확대</span>
              <Segmented
                label="확대 배율"
                value={String(Z)}
                onChange={(v) => setZi(Math.max(0, ZOOMS.indexOf(Number(v))))}
                options={ZOOMS.map((z) => ({ value: String(z), label: `×${z}` }))}
              />
            </div>
          )}
          {r.guess && (
            <Slider label="분홍 자의 기울기" value={m} onChange={setM} min={mr[0]} max={mr[1]} step={mr[2]} format={(v) => fmtFrac(v)} tone="data" />
          )}
          {r.tangentToggle && <Toggle label="접선 보이기" checked={showT} onChange={setShowT} />}
        </>
      }
    >
      {/* 이름표가 피해야 할 직선들(접선, 분홍 자, 할선) */}
      <Stage {...view} aspect={0.72} grid axes={Z === 1 ? { xLabel: xs, yLabel: ys } : false} label={`${P.tex}의 그래프와 점 P 근처`}>
        {showTangent && fprime != null && <ClipLine x0={a} y0={fa} m={fprime} tone="ink" dashed />}
        {r.guess && <ClipLine x0={a} y0={fa} m={m} tone="data" />}
        {sec != null && <ClipLine x0={a} y0={fa} m={sec} tone="gold" />}
        <FunctionPlot f={P.f} />
        {xq != null && fq != null && <Point x={xq} y={fq} tone="gold" radius={6} />}
        {Z > 1 && <ScaleNote hw={hw} xs={xs} f={P.f} lines={lines} />}
        <DragPoint
          x={a}
          y={fa}
          label="점 P"
          tone="ink"
          disabled={isLocked(r.lock, "a")}
          constrain={onGraph(P.f, aLo, aHi)}
          snap={[as, 0]}
          keyStep={as}
          aria={{ now: a, min: aLo, max: aHi }}
          valueText={() => `P의 ${xs} ${fmtFrac(a)}`}
          bubble={() => `P(${fmtFrac(a)}, ${fmtNum(fa)})`}
          onChange={([x]) => setA(qa(x))}
        />
        <Names f={P.f} lines={lines} p={[a, fa]} q={xq != null && fq != null ? [xq, fq] : null} axes={Z === 1} />
      </Stage>
    </WidgetFrame>
  );
}

type Fn = (x: number) => number;

/** 이름표 P, Q: 곡선·직선·축 눈금·서로와 겹치지 않는 쪽에 둔다 */
function Names({ f, lines, p, q, axes }: { f: Fn; lines: Fn[]; p: Vec2; q: Vec2 | null; axes: boolean }) {
  const s = useStage();
  const ob: Obstacles = { curves: [f, ...lines], axes };
  const around: Place[] = ["nw", "se", "ne", "sw", "n", "s", "w", "e"];
  const pp = pickPlace(s, p, "P", { bold: true, candidates: around }, { ...ob, points: q ? [q] : [] });
  const pq = q && pickPlace(s, q, "Q", { bold: true, candidates: around }, { ...ob, points: [p], boxes: pp ? [pp.box] : [] });
  return (
    <>
      {q && (
        <Label x={q[0]} y={q[1]} place={pq?.place ?? "se"} tone="gold" size={14} weight="bold">
          Q
        </Label>
      )}
      <Label x={p[0]} y={p[1]} place={pp?.place ?? "nw"} size={14} weight="bold">
        P
      </Label>
    </>
  );
}

/** 확대했을 때 보이는 가로 폭 안내. 네 귀퉁이 가운데 곡선·직선이 지나지 않는 곳에 둔다 */
function ScaleNote({ hw, xs, f, lines }: { hw: number; xs: string; f: Fn; lines: Fn[] }) {
  const s = useStage();
  const text = `보이는 가로 폭: ${xs}의 값으로 ${fmtNum(hw * 2, { digits: 3 })}만큼`;
  const corners: [Vec2, Place][] = [
    [[s.xMax, s.yMin], "nw"],
    [[s.xMin, s.yMax], "se"],
    [[s.xMin, s.yMin], "ne"],
    [[s.xMax, s.yMax], "sw"],
  ];
  let best: { at: Vec2; place: Place; score: number } | null = null;
  for (const [at, place] of corners) {
    const got = pickPlace(s, at, text, { size: 12, candidates: [place] }, { curves: [f, ...lines] });
    if (got && (!best || got.score < best.score)) best = { at, place, score: got.score };
    if (got?.score === 0) break;
  }
  const c = best ?? { at: corners[0][0], place: corners[0][1] };
  return (
    <Label x={c.at[0]} y={c.at[1]} place={c.place} tone="soft" size={12}>
      {text}
    </Label>
  );
}

/** (x0, y0)을 지나고 기울기 m인 직선을 그림 영역 안에서만 */
function ClipLine({ x0, y0, m, tone, dashed }: { x0: number; y0: number; m: number; tone: "gold" | "ink" | "data"; dashed?: boolean }) {
  const s = useStage();
  const y = (x: number) => y0 + m * (x - x0);
  let xa = s.xMin, xb = s.xMax;
  if (m !== 0) {
    const x1 = x0 + (s.yMax - y0) / m;
    const x2 = x0 + (s.yMin - y0) / m;
    xa = Math.max(s.xMin, Math.min(x1, x2));
    xb = Math.min(s.xMax, Math.max(x1, x2));
  }
  if (!(xb > xa)) return null;
  return <Segment from={[xa, y(xa)]} to={[xb, y(xb)]} tone={tone} weight={dashed ? 2 : 2.5} dashed={dashed} />;
}
