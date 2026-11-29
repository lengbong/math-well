"use client";
/**
 * 점근선으로 다가가는 곡선(고1 유리함수).
 * y = k/(x − p) + q 의 그래프를 점근선 교점(●)째 끌어 옮기고, k로 곡선이 교점에서 얼마나 떨어질지 정한다.
 * 곡선 위의 걷는 점(◆)을 멀리 보내면 점근선과의 거리가 줄어들지만 0이 되지는 않는다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Readout,
  Segment,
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
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "점근선으로 다가가는 곡선",
  description: "y = k/(x − p) + q의 그래프를 점근선 교점째 끌어 옮기고, 곡선 위의 점을 멀리 보내 점근선에 끝없이 다가가는 모습을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - k, p, q: 처음 값. 기본 1, 0, 0 (k = 0이면 1)
 * - kRange: [최소, 최대, 간격]. 기본 [-6, 6, 1] (0은 건너뛴다). pRange·qRange 기본 [-4, 4, 1]
 * - lock: true | ["k", "p", "q"] — 잠긴 값은 슬라이더가 사라지고 교점도 그 방향으로 움직이지 않는다
 * - ghost: y = k/x를 흐린 점선으로. 기본 true(옮겼을 때만 보인다)
 * - walker: 곡선 위의 걷는 점과 점근선까지의 거리. 기본 false
 * - walkerX: 걷는 점의 처음 x. 기본 p + 1
 * - form: "standard"(y = k/(x − p) + q) | "both"(펼친 분수 꼴도). 기본 "standard"
 * - showEquation: 식·점근선을 읽어 줄지. 기본 true (false면 퍼즐용으로 숨긴다)
 * - domain: 정의역·치역 칩을 보일지. 기본 false
 * - marks: [[x, y], …] 지나가야 할 점(초록 고리)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 *
 * onState: { k, p, q, wx: number|null, wy: number|null, gapY: number|null, gapX: number|null, throughMarks }
 *   gapY = 걷는 점과 가로 점근선 y = q 사이 거리, gapX = 세로 점근선 x = p 사이 거리.
 */
type Params = {
  k?: number;
  p?: number;
  q?: number;
  kRange?: number[];
  pRange?: number[];
  qRange?: number[];
  lock?: boolean | string[];
  ghost?: boolean;
  walker?: boolean;
  walkerX?: number;
  form?: string;
  showEquation?: boolean;
  domain?: boolean;
  marks?: number[][];
  view?: number[];
};

export interface FuncRationalAsymptoteState {
  k: number;
  p: number;
  q: number;
  wx: number | null;
  wy: number | null;
  gapY: number | null;
  gapX: number | null;
  throughMarks: boolean;
}

const r3 = (v: number[], d: number[]) => (v.length === 3 && v[1] > v[0] && v[2] > 0 ? v : d);

/** k/(x − p) + q 의 KaTeX */
export function texRational(k: number, p: number, q: number): string {
  const den = p === 0 ? "x" : `x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))}`;
  const frac = `\\frac{${texFrac(Math.abs(k))}}{${den}}`;
  const tail = q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`;
  return `y = ${k < 0 ? "-" : ""}${frac}${tail}`;
}

export default function FuncRationalAsymptote({ params, onState }: WidgetProps<Params, FuncRationalAsymptoteState>) {
  const r = withDefaults(params, {
    k: 1,
    p: 0,
    q: 0,
    kRange: [-6, 6, 1] as number[],
    pRange: [-4, 4, 1] as number[],
    qRange: [-4, 4, 1] as number[],
    lock: false as boolean | string[],
    ghost: true,
    walker: false,
    walkerX: undefined as number | undefined,
    form: "standard" as string,
    showEquation: true,
    domain: false,
    marks: [] as number[][],
    view: [-6, 6, -6, 6] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-6, 6, -6, 6];
  const kR = r3(r.kRange, [-6, 6, 1]);
  const pR = r3(r.pRange, [-4, 4, 1]);
  const qR = r3(r.qRange, [-4, 4, 1]);
  const q3 = (v: number, rg: number[]) => clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]);
  const lk = (key: string) => isLocked(r.lock, key);

  const [k, setK] = useState(() => {
    const v = q3(r.k, kR);
    return v === 0 ? 1 : v;
  });
  const [p, setP] = useState(() => q3(r.p, pR));
  const [q, setQ] = useState(() => q3(r.q, qR));
  const [wRaw, setW] = useState(() => r.walkerX ?? q3(r.p, pR) + 1);

  const f = (x: number) => (Math.abs(x - p) < 1e-12 ? NaN : k / (x - p) + q);
  const g = (x: number) => (x === 0 ? NaN : k / x);

  // 걷는 점: 오른쪽 가지, 무대 안
  const wLo = p + 0.25, wHi = xMax - 0.1;
  const inY = (x: number) => {
    const y = f(x);
    return y >= yMin && y <= yMax;
  };
  let wx: number | null = null;
  if (r.walker && wHi > wLo) {
    let x = clamp(roundTo(wRaw, 0.25), wLo, wHi);
    if (!inY(x)) {
      // 무대 밖이면 안쪽으로 당긴다(교점 쪽으로 가면 커지므로 오른쪽으로)
      while (x < wHi && !inY(x)) x = cleanFloat(x + 0.25);
    }
    wx = inY(x) ? cleanFloat(x) : null;
  }
  const wy = wx == null ? null : cleanFloat(f(wx));
  const gapY = wx == null ? null : cleanFloat(Math.abs(k / (wx - p)));
  const gapX = wx == null ? null : cleanFloat(wx - p);

  const marks = r.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { k, p, q, wx, wy, gapY, gapX, throughMarks });

  const eq = texRational(k, p, q);
  const num = texPoly([k - p * q, q], { frac: true });
  const den = texPoly([-p, 1], { frac: true });
  const general = `y = \\frac{${num}}{${den}}`;
  const shifted = p !== 0 || q !== 0;
  const canDrag = !(lk("p") && lk("q"));

  return (
    <WidgetFrame
      hint={canDrag ? "점근선 교점(●)을 끌어 그래프를 옮겨 보세요" : r.walker ? "곡선 위의 점(●)을 오른쪽으로 멀리 끌어 보세요" : "슬라이더를 움직여 보세요"}
      readout={
        <>
          {r.showEquation && (
            <Readout tone="function">
              <Tex>{eq}</Tex>
            </Readout>
          )}
          {r.showEquation && r.form === "both" && (
            <Readout label="분수 하나로" tone="function">
              <Tex>{general}</Tex>
            </Readout>
          )}
          {r.showEquation && (
            <Readout label="점근선(주황 점선)" tone="gold">
              <Tex>{`x = ${texFrac(p)},\\ y = ${texFrac(q)}`}</Tex>
            </Readout>
          )}
          {r.showEquation && r.domain && (
            <>
              <Readout label="정의역" tone="geometry">
                <Tex>{`x \\ne ${texFrac(p)}`}</Tex>
              </Readout>
              <Readout label="치역" tone="function">
                <Tex>{`y \\ne ${texFrac(q)}`}</Tex>
              </Readout>
            </>
          )}
          {wx != null && gapY != null && (
            <Readout label={`가로 점선까지 거리`} tone="gold" emphasis>
              {fmtNum(gapY, { digits: 3 })}
              {gapY < 0.3 ? " · 거의 닿을 듯하지만 0은 아니에요" : ""}
            </Readout>
          )}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 모두 지나요!</Readout> : <Readout label="초록 점">아직 다 지나지 않아요</Readout>)}
        </>
      }
      controls={
        <>
          {!lk("k") && (
            <Slider
              label={<Tex>k</Tex>}
              ariaLabel="k"
              value={k}
              onChange={(v) => setK((cur) => (v === 0 ? cleanFloat(cur > 0 ? -kR[2] : kR[2]) : v))}
              min={kR[0]}
              max={kR[1]}
              step={kR[2]}
              format={(v) => fmtFrac(v)}
              tone="function"
            />
          )}
          {!lk("p") && <Slider label={<Tex>p</Tex>} ariaLabel="p" value={p} onChange={setP} min={pR[0]} max={pR[1]} step={pR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          {!lk("q") && <Slider label={<Tex>q</Tex>} ariaLabel="q" value={q} onChange={setQ} min={qR[0]} max={qR[1]} step={qR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 ${eq}의 그래프`}>
        {r.ghost && shifted && <FunctionPlot f={g} tone="faint" weight={2} dashed />}
        <AsymptoteLines p={p} q={q} />
        <FunctionPlot f={f} />
        {wx != null && wy != null && (
          <>
            <Segment from={[wx, wy]} to={[wx, q]} tone="gold" weight={3} />
            <Label x={wx} y={(wy + q) / 2} place="e" tone="gold" size={13}>
              {fmtNum(gapY ?? 0, { digits: 2 })}
            </Label>
          </>
        )}
        {marks.map((m, i) => (
          <MarkRing key={i} x={m[0]} y={m[1]} hit={hit(m)} />
        ))}
        {canDrag && (
          <DragPoint
            x={p}
            y={q}
            label="점근선 교점 손잡이"
            tone="gold"
            snap={(pt) => [lk("p") ? p : q3(pt[0], pR), lk("q") ? q : q3(pt[1], qR)]}
            keyStep={Math.min(lk("p") ? Infinity : pR[2], lk("q") ? Infinity : qR[2])}
            valueText={() => `점근선 교점 ${fmtFrac(p)}, ${fmtFrac(q)}`}
            bubble={() => `(${fmtFrac(p)}, ${fmtFrac(q)})`}
            onChange={(pt) => {
              setP(pt[0]);
              setQ(pt[1]);
              setW((w) => w + (pt[0] - p));
            }}
          />
        )}
        {wx != null && (
          <DragPoint
            x={wx}
            y={wy ?? 0}
            label="곡선 위를 걷는 점"
            tone="function"
            constrain={onGraph(f, wLo, wHi)}
            snap={[0.25, 0]}
            keyStep={0.25}
            aria={{ now: wx, min: wLo, max: wHi }}
            valueText={() => `x ${fmtNum(wx)}, 가로 점선까지 거리 ${fmtNum(gapY ?? 0, { digits: 3 })}`}
            bubble={() => `(${fmtNum(wx)}, ${fmtNum(wy ?? 0)})`}
            onChange={([x]) => setW(x)}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 두 점근선(주황 점선) */
function AsymptoteLines({ p, q }: { p: number; q: number }) {
  const s = useStage();
  return (
    <>
      {p >= s.xMin && p <= s.xMax && <Segment from={[p, s.yMin]} to={[p, s.yMax]} tone="gold" weight={2} dashed />}
      {q >= s.yMin && q <= s.yMax && <Segment from={[s.xMin, q]} to={[s.xMax, q]} tone="gold" weight={2} dashed />}
    </>
  );
}

function MarkRing({ x, y, hit }: { x: number; y: number; hit: boolean }) {
  const s = useStage();
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={9} className={hit ? "fill-good-soft stroke-good" : "fill-none stroke-good"} strokeWidth={2.5} />
      <circle cx={s.sx(x)} cy={s.sy(y)} r={2.5} className="fill-good" />
    </g>
  );
}
