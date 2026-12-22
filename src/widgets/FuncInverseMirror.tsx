"use client";
/**
 * y = x 거울(고1 역함수·무리함수).
 * 그래프 위의 점 P(a, b)를 끌면 거울에 비친 점 P'(b, a)가 따라온다. '접기' 슬라이더로 좌표평면을 직선 y = x를 따라
 * 종이처럼 접으면 그래프 전체가 넘어가 역함수의 그래프가 된다.
 * kind "sq"는 y = x² (x ≥ 0) → y = √x. 'x < 0 쪽도 그리기'를 켜면 넘어간 곡선이 함수의 그래프가 아니게 된다.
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
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  onGraph,
  roundTo,
  texFrac,
  texLinear,
  useReportState,
  useStage,
  withDefaults,
  josaTail,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "y = x 거울",
  description: "그래프 위의 점을 끌면 직선 y = x에 비친 점이 따라와요. 좌표평면을 y = x로 접으면 역함수의 그래프가 보여요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - kind: "linear"(y = ax + b) | "sq"(y = x², x ≥ 0). 기본 "linear"
 * - a, b: 처음 값(linear). 기본 2, -3
 * - sliders: a, b 슬라이더를 둘지. 기본 false (a는 0을 건너뛴다)
 * - aRange, bRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5], [-4, 4, 1]
 * - px: 처음 P의 x좌표. 기본 1
 * - fold: 처음 접은 정도(0~1). 기본 0
 * - foldable: '접기' 슬라이더를 둘지. 기본 true
 * - pair: 점 P와 P'을 보일지. 기본 true
 * - fullToggle: kind "sq"에서 'x < 0 쪽도 그리기' 스위치. 기본 false
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-4, 6, -4, 6]
 *
 * onState: { kind, a, b, px, py, qx, qy, fold, folded, onMirror, full }
 *   P = (px, py)는 원래 그래프 위, P' = (qx, qy) = (py, px)는 거울에 비친 점. folded = 끝까지 접었는지.
 */
type Params = {
  kind?: string;
  a?: number;
  b?: number;
  sliders?: boolean;
  aRange?: number[];
  bRange?: number[];
  px?: number;
  fold?: number;
  foldable?: boolean;
  pair?: boolean;
  fullToggle?: boolean;
  view?: number[];
};

export interface FuncInverseMirrorState {
  kind: string;
  a: number;
  b: number;
  px: number;
  py: number;
  qx: number;
  qy: number;
  fold: number;
  folded: boolean;
  onMirror: boolean;
  full: boolean;
}

/** 직선 y = x를 축으로 종이를 t만큼(0 → 1) 접었을 때 점이 보이는 자리 */
const foldPt = (x: number, y: number, t: number): [number, number] => {
  const m = (x + y) / 2;
  const c = Math.cos(Math.PI * t);
  return [m + ((x - y) / 2) * c, m + ((y - x) / 2) * c];
};

export default function FuncInverseMirror({ params, onState }: WidgetProps<Params, FuncInverseMirrorState>) {
  const p = withDefaults(params, {
    kind: "linear" as string,
    a: 2,
    b: -3,
    sliders: false,
    aRange: [-3, 3, 0.5] as number[],
    bRange: [-4, 4, 1] as number[],
    px: 1,
    fold: 0,
    foldable: true,
    pair: true,
    fullToggle: false,
    view: [-4, 6, -4, 6] as number[],
  });
  const kind = p.kind === "sq" ? "sq" : "linear";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-4, 6, -4, 6];
  const aR = p.aRange.length === 3 ? p.aRange : [-3, 3, 0.5];
  const bR = p.bRange.length === 3 ? p.bRange : [-4, 4, 1];

  const [a, setA] = useState(() => (p.a === 0 ? 1 : p.a));
  const [b, setB] = useState(p.b);
  const [fold, setFold] = useState(() => clamp(p.fold, 0, 1));
  const [full, setFull] = useState(false);
  const [pxRaw, setPx] = useState(p.px);

  const f = kind === "sq" ? (x: number) => x * x : (x: number) => a * x + b;
  const lo = kind === "sq" && !full ? 0 : xMin;
  // P가 다닐 수 있는 x: 점과 거울 점이 모두 무대 안
  const inside = (x: number) => {
    const y = f(x);
    return x >= Math.max(lo, xMin) && x <= xMax && y >= yMin && y <= yMax && y >= xMin && y <= xMax && x >= yMin && x <= yMax;
  };
  const cands: number[] = [];
  for (let x = Math.ceil(xMin * 2) / 2; x <= xMax + 1e-9; x += 0.5) if (inside(cleanFloat(x))) cands.push(cleanFloat(x));
  const want = roundTo(pxRaw, 0.5);
  const px = cands.length ? cands.reduce((best, x) => (Math.abs(x - want) < Math.abs(best - want) ? x : best), cands[0]) : 0;
  const py = cleanFloat(f(px));
  const qx = py, qy = px;
  const folded = fold >= 1 - 1e-9;
  const onMirror = Math.abs(px - py) < 1e-9;

  useReportState(onState, { kind, a, b, px, py, qx, qy, fold, folded, onMirror, full });

  const fTex = kind === "sq" ? (full ? "y = x^{2}" : "y = x^{2}\\ (x \\ge 0)") : texLinear(a, b, { frac: true });
  const invTex = kind === "sq" ? "y = \\sqrt{x}" : texLinear(1 / a, -b / a, { frac: true });
  // 접는 곡선: 원래 그래프의 x 범위를 넉넉히(무대 밖은 잘린다)
  const tLo = kind === "sq" && !full ? 0 : xMin - 2;
  const tHi = xMax + 2;
  const [mx, my] = foldPt(px, py, fold);
  const notFunction = kind === "sq" && full && fold > 0.5;

  return (
    <WidgetFrame
      hint={p.foldable ? "점 P(●)를 끌고, '접기'를 끝까지 밀어 보세요" : "점 P(●)를 그래프를 따라 끌어 보세요"}
      readout={
        <>
          <Readout tone="function">
            <Tex>{fTex}</Tex>
          </Readout>
          {p.pair && (
            <>
              <Readout label="P" tone="function">
                <Tex>{`(${texFrac(px)}, ${texFrac(py)})`}</Tex>
              </Readout>
              <Readout label="거울에 비친 P′" tone="geometry">
                <Tex>{`(${texFrac(qx)}, ${texFrac(qy)})`}</Tex>
              </Readout>
            </>
          )}
          {p.pair && onMirror && (
            <Readout tone="gold" emphasis>
              P가 거울 위에 있어서 P′과 겹쳐요
            </Readout>
          )}
          {folded && !notFunction && (
            <Readout label="접어서 생긴 그래프" tone="geometry" emphasis>
              <Tex>{invTex}</Tex>
            </Readout>
          )}
          {notFunction && (
            <Readout tone="bad" emphasis>
              넘어간 곡선은 세로선과 두 번 만나요 · 함수의 그래프가 아니에요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {p.foldable && <Slider label="접기" value={fold} onChange={setFold} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} valueText={(v) => `${Math.round(v * 100)}퍼센트 접음`} tone="geometry" />}
          {p.sliders && kind === "linear" && (
            <>
              <Slider
                label={<Tex>a</Tex>}
                ariaLabel="a"
                value={a}
                onChange={(v) => setA((cur) => (v === 0 ? (cur > 0 ? -aR[2] : aR[2]) : v))}
                min={aR[0]}
                max={aR[1]}
                step={aR[2]}
                format={(v) => fmtFrac(v)}
                tone="function"
              />
              <Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone="function" />
            </>
          )}
          {p.fullToggle && kind === "sq" && <Toggle label="x < 0 쪽도 그리기" checked={full} onChange={setFull} tone="bad" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 ${fTex}${josaTail(fTex.replace(/\\ \(.*\)$/, ""), "과/와")} 직선 y = x`}>
        <MirrorLine />
        {/* 처음 자리(흐린 점선)와 접히는 곡선 */}
        {fold > 0 && <FunctionPlot f={f} domain={[Math.max(lo, xMin), xMax]} tone="faint" weight={2} dashed />}
        {folded && kind === "sq" && !full ? (
          <FunctionPlot f={(x) => (x >= 0 ? Math.sqrt(x) : NaN)} domain={[0, xMax]} tone="geometry" />
        ) : (
          <ParametricPlot xy={(t) => foldPt(t, f(t), fold)} t={[tLo, tHi]} samples={400} tone={fold > 0 ? (notFunction ? "bad" : "geometry") : "function"} />
        )}
        {fold > 0 && fold < 1 && <Label x={xMax - 0.3} y={yMin + 0.3} place="nw" tone="geometry">접는 중…</Label>}
        {p.pair && (
          <>
            {!onMirror && <Segment from={[px, py]} to={[qx, qy]} tone="gold" weight={1.5} dashed opacity={0.8} />}
            {!onMirror && <RightAngleOnMirror x={px} y={py} />}
            <Point x={qx} y={qy} tone="geometry" radius={6} />
            <Label x={qx} y={qy} place={qx > qy ? "se" : "nw"} tone="geometry" weight="bold">
              P′
            </Label>
            {fold > 0 && fold < 1 && <Point x={mx} y={my} tone="function" radius={4} hollow />}
            <Label x={px} y={py} place={px > py ? "se" : "nw"} tone="function" weight="bold">
              P
            </Label>
            <DragPoint
              x={px}
              y={py}
              label="그래프 위의 점 P"
              tone="function"
              constrain={onGraph(f, Math.max(lo, xMin), xMax)}
              snap={[0.5, 0]}
              keyStep={0.5}
              aria={{ now: px, min: cands[0] ?? 0, max: cands[cands.length - 1] ?? 0 }}
              valueText={() => `P의 x좌표 ${fmtFrac(px)}, y좌표 ${fmtFrac(py)}`}
              bubble={() => `P(${fmtFrac(px)}, ${fmtFrac(py)})`}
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

/** PP′이 거울과 만나는 곳의 직각 표시 */
function RightAngleOnMirror({ x, y }: { x: number; y: number }) {
  const s = useStage();
  const m = (x + y) / 2;
  const [cx, cy] = s.toSvg([m, m]);
  const k = 7;
  // 화면에서 거울 방향 (1, −1)/√2, 수선 방향: P 쪽
  const u: [number, number] = [Math.SQRT1_2, -Math.SQRT1_2];
  const [pxs, pys] = s.toSvg([x, y]);
  const L = Math.hypot(pxs - cx, pys - cy) || 1;
  const v: [number, number] = [(pxs - cx) / L, (pys - cy) / L];
  const d = `M${cx + u[0] * k} ${cy + u[1] * k}L${cx + u[0] * k + v[0] * k} ${cy + u[1] * k + v[1] * k}L${cx + v[0] * k} ${cy + v[1] * k}`;
  return <path d={d} className="stroke-gold" strokeWidth={1.5} fill="none" pointerEvents="none" />;
}
