"use client";
/**
 * 유리함수 y = k/(x − p) + q. 두 점근선이 만나는 점을 끌면 곡선이 통째로 따라온다.
 * 점선은 옮기기 전의 반비례 그래프 y = k/x. 곡선은 점근선에 한없이 가까워지지만 닿지 않는다.
 *
 * params
 * - k, p, q: 처음 값. 기본 2, 0, 0 (k = 0이면 1)
 * - kRange: [최소, 최대, 간격]. 기본 [-6, 6, 1](0은 건너뛴다). pRange·qRange 기본 [-5, 5, 1]
 * - lock: true | ["k", "p", "q"]
 * - ghost: 옮기기 전의 y = k/x를 점선으로. 기본 true
 * - form: "standard"(y = k/(x − p) + q, 기본) | "general"((ax + b)/(x − p) 꼴) | "both"
 * - showEquation: 식·점근선·정의역·치역 표시. 기본 true (false면 퍼즐용으로 숨긴다)
 * - marks: [[x, y], …] 지나가야 할 점(초록 고리)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-8, 8, -8, 8]
 *
 * onState: { k, p, q, throughMarks }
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
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "점근선을 끄는 유리함수",
  description: "두 점근선이 만나는 점을 끌어 y = k/(x − p) + q의 그래프를 옮기고, 식과 점근선, 정의역, 치역이 어떻게 바뀌는지 봐요.",
  strand: "function",
  lab: true,
};

type Params = {
  k?: number;
  p?: number;
  q?: number;
  kRange?: number[];
  pRange?: number[];
  qRange?: number[];
  lock?: boolean | string[];
  ghost?: boolean;
  form?: "standard" | "general" | "both";
  showEquation?: boolean;
  marks?: number[][];
  view?: number[];
};

export interface AsymptoteDraggerState {
  k: number;
  p: number;
  q: number;
  throughMarks: boolean;
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

/** y = k/(x − p) + q 의 KaTeX */
function texStandard(k: number, p: number, q: number): string {
  const den = p === 0 ? "x" : `x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))}`;
  const frac = `${k < 0 ? "-" : ""}\\frac{${texFrac(Math.abs(k))}}{${den}}`;
  const tail = q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`;
  return `y = ${frac}${tail}`;
}

export default function AsymptoteDragger({ params, onState }: WidgetProps<Params, AsymptoteDraggerState>) {
  const r = withDefaults(params, {
    k: 2,
    p: 0,
    q: 0,
    kRange: [-6, 6, 1] as number[],
    pRange: [-5, 5, 1] as number[],
    qRange: [-5, 5, 1] as number[],
    lock: false as boolean | string[],
    ghost: true,
    form: "standard" as string,
    showEquation: true,
    marks: [] as number[][],
    view: [-8, 8, -8, 8] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-8, 8, -8, 8];
  const kR = range3(r.kRange, [-6, 6, 1]);
  const pR = range3(r.pRange, [-5, 5, 1]);
  const qR = range3(r.qRange, [-5, 5, 1]);
  const q3 = (v: number, rg: [number, number, number]) => cleanFloat(clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]));
  const lk = (name: string) => isLocked(r.lock, name);
  const form = r.form === "general" || r.form === "both" ? r.form : "standard";

  const [k, setK] = useState(() => {
    const v = q3(r.k, kR);
    return v === 0 ? 1 : v;
  });
  const setKNonZero = (v: number) => setK((cur) => (v === 0 ? cleanFloat(cur > 0 ? -kR[2] : kR[2]) : v));
  const [p, setP] = useState(() => q3(r.p, pR));
  const [q, setQ] = useState(() => q3(r.q, qR));

  const f = (x: number) => (x === p ? NaN : k / (x - p) + q);
  const g = (x: number) => (x === 0 ? NaN : k / x);
  const marks = r.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { k, p, q, throughMarks });

  const sEq = texStandard(k, p, q);
  const gEq = `y = \\frac{${texPoly([cleanFloat(k - p * q), q], { frac: true }) || "0"}}{${texPoly([-p, 1], { frac: true })}}`;
  const moved = p !== 0 || q !== 0;
  const canDrag = !(lk("p") && lk("q"));
  const moveText = !moved ? "옮기지 않았어요" : [p !== 0 ? `x축 방향으로 ${fmtFrac(p)}` : "", q !== 0 ? `y축 방향으로 ${fmtFrac(q)}` : ""].filter(Boolean).join(", ");

  return (
    <WidgetFrame
      hint={canDrag ? "두 점근선이 만나는 점(●)을 끌어 그래프를 옮겨 보세요" : "슬라이더를 움직여 보세요"}
      readout={
        <>
          {r.showEquation && form !== "general" && (
            <Readout tone="function">
              <Tex>{sEq}</Tex>
            </Readout>
          )}
          {r.showEquation && form !== "standard" && (
            <Readout tone="function" label={form === "both" ? "통분하면" : undefined}>
              <Tex>{gEq}</Tex>
            </Readout>
          )}
          {r.showEquation && (
            <>
              <Readout label="점근선" tone="gold">
                <Tex>{`x = ${texFrac(p)},\\ y = ${texFrac(q)}`}</Tex>
              </Readout>
              <Readout label="정의역">
                <Tex>{`\\{x \\mid x \\neq ${texFrac(p)}\\}`}</Tex>
              </Readout>
              <Readout label="치역">
                <Tex>{`\\{y \\mid y \\neq ${texFrac(q)}\\}`}</Tex>
              </Readout>
            </>
          )}
          {r.ghost && <Readout label="점선에서 옮긴 양">{moveText}</Readout>}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 모두 지나요!</Readout> : <Readout label="초록 점">아직 다 지나지 않아요</Readout>)}
        </>
      }
      controls={
        <>
          {!lk("k") && (
            <Slider label={<Tex>k</Tex>} ariaLabel="k" value={k} onChange={setKNonZero} min={kR[0]} max={kR[1]} step={kR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {!lk("p") && <Slider label={<Tex>p</Tex>} ariaLabel="p" value={p} onChange={setP} min={pR[0]} max={pR[1]} step={pR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          {!lk("q") && <Slider label={<Tex>q</Tex>} ariaLabel="q" value={q} onChange={setQ} min={qR[0]} max={qR[1]} step={qR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 유리함수 ${sEq}의 그래프와 점근선`}>
        {r.ghost && moved && <FunctionPlot f={g} tone="faint" weight={2} dashed />}
        <Asymptotes p={p} q={q} k={k} labels={r.showEquation} />
        {r.ghost && moved && (
          <>
            <Point x={0} y={0} tone="faint" radius={4} />
            <Vector from={[0, 0]} to={[p, q]} tone="gold" weight={2.5} />
          </>
        )}
        <FunctionPlot f={f} />
        {marks.map((m, i) => (
          <MarkRing key={i} x={m[0]} y={m[1]} hit={hit(m)} />
        ))}
        {canDrag ? (
          <DragPoint
            x={p}
            y={q}
            label="두 점근선이 만나는 점"
            tone="gold"
            snap={(pt) => [lk("p") ? p : q3(pt[0], pR), lk("q") ? q : q3(pt[1], qR)]}
            keyStep={Math.min(lk("p") ? Infinity : pR[2], lk("q") ? Infinity : qR[2])}
            valueText={() => `점근선 x = ${fmtFrac(p)}, y = ${fmtFrac(q)}`}
            bubble={() => `(${fmtFrac(p)}, ${fmtFrac(q)})`}
            onChange={(pt) => {
              setP(pt[0]);
              setQ(pt[1]);
            }}
          />
        ) : (
          <Point x={p} y={q} tone="gold" radius={4} />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/**
 * 두 점근선(점선)과 이름표. 이름표는 곡선이 지나지 않는 쪽 끝에 둔다:
 * 세로 점근선은 k > 0이면 아래 끝 오른쪽(곡선은 왼쪽으로 내려간다), k < 0이면 위 끝 오른쪽.
 * 가로 점근선은 선 위쪽에(축 눈금 숫자는 아래에 있다), k > 0이면 왼쪽 끝, k < 0이면 오른쪽 끝.
 */
function Asymptotes({ p, q, k, labels }: { p: number; q: number; k: number; labels: boolean }) {
  const s = useStage();
  const inX = p > s.xMin && p < s.xMax;
  const inY = q > s.yMin && q < s.yMax;
  const ux = 1 / s.unitX;
  const uy = 1 / s.unitY;
  return (
    <>
      {inX && <Segment from={[p, s.yMin]} to={[p, s.yMax]} tone="gold" weight={1.75} dashed />}
      {inY && <Segment from={[s.xMin, q]} to={[s.xMax, q]} tone="gold" weight={1.75} dashed />}
      {labels && inX && (
        <Label x={p} y={k > 0 ? s.yMin + 16 * uy : s.yMax - 30 * uy} place="e" gap={6} tone="gold" size={13} weight="bold">
          {`x = ${fmtFrac(p)}`}
        </Label>
      )}
      {labels && inY && (
        <Label x={k > 0 ? s.xMin + 6 * ux : s.xMax - 34 * ux} y={q} place={k > 0 ? "ne" : "nw"} gap={5} tone="gold" size={13} weight="bold">
          {`y = ${fmtFrac(q)}`}
        </Label>
      )}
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
