"use client";
/**
 * 무리함수 y = ±√(a(x − p)) + q. 그래프가 시작하는 점 (p, q)를 끌면 곡선이 통째로 따라온다.
 * a의 부호는 곡선이 뻗는 좌우 방향을, 근호 앞의 부호는 위아래 방향을 정한다.
 *
 * params
 * - a, p, q: 처음 값. 기본 1, 0, 0 (a = 0이면 1). sign: 근호 앞의 부호 1 | -1. 기본 1
 * - aRange: [최소, 최대, 간격]. 기본 [-4, 4, 1](0은 건너뛴다). pRange·qRange 기본 [-5, 5, 1]
 * - lock: true | ["a", "p", "q", "sign"]
 * - ghost: 옮기기 전의 y = ±√(ax)를 점선으로. 기본 true
 * - form: "standard"(y = √(a(x − p)) + q, 기본) | "expanded"(y = √(ax + b) + q)
 * - showEquation: 식·정의역·치역 표시. 기본 true
 * - marks: [[x, y], …] 지나가야 할 점(초록 고리)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-8, 8, -6, 6]
 *
 * onState: { a, p, q, sign, throughMarks }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Point,
  Readout,
  Segmented,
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
  title: "시작점을 끄는 무리함수",
  description: "그래프가 시작하는 점을 끌어 y = √(a(x − p)) + q의 그래프를 옮기고, 정의역과 치역이 어떻게 바뀌는지 봐요.",
  strand: "function",
  lab: true,
};

type Params = {
  a?: number;
  p?: number;
  q?: number;
  sign?: number;
  aRange?: number[];
  pRange?: number[];
  qRange?: number[];
  lock?: boolean | string[];
  ghost?: boolean;
  form?: "standard" | "expanded";
  showEquation?: boolean;
  marks?: number[][];
  view?: number[];
};

export interface RadicalGraphShifterState {
  a: number;
  p: number;
  q: number;
  sign: number;
  throughMarks: boolean;
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

function texRadical(a: number, p: number, q: number, sign: number, expanded: boolean): string {
  let inner: string;
  if (expanded || p === 0) inner = texPoly([cleanFloat(-a * p), a], { frac: true });
  else {
    const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
    inner = `${coef}(x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))})`;
  }
  const tail = q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`;
  return `y = ${sign < 0 ? "-" : ""}\\sqrt{${inner}}${tail}`;
}

export default function RadicalGraphShifter({ params, onState }: WidgetProps<Params, RadicalGraphShifterState>) {
  const r = withDefaults(params, {
    a: 1,
    p: 0,
    q: 0,
    sign: 1,
    aRange: [-4, 4, 1] as number[],
    pRange: [-5, 5, 1] as number[],
    qRange: [-5, 5, 1] as number[],
    lock: false as boolean | string[],
    ghost: true,
    form: "standard" as string,
    showEquation: true,
    marks: [] as number[][],
    view: [-8, 8, -6, 6] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-8, 8, -6, 6];
  const aR = range3(r.aRange, [-4, 4, 1]);
  const pR = range3(r.pRange, [-5, 5, 1]);
  const qR = range3(r.qRange, [-5, 5, 1]);
  const q3 = (v: number, rg: [number, number, number]) => cleanFloat(clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]));
  const lk = (name: string) => isLocked(r.lock, name);

  const [a, setA] = useState(() => {
    const v = q3(r.a, aR);
    return v === 0 ? 1 : v;
  });
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [p, setP] = useState(() => q3(r.p, pR));
  const [q, setQ] = useState(() => q3(r.q, qR));
  const [sign, setSign] = useState<1 | -1>(r.sign < 0 ? -1 : 1);

  const root = (v: number) => (v < 0 ? NaN : Math.sqrt(v));
  const f = (x: number) => sign * root(cleanFloat(a * (x - p))) + q;
  const g = (x: number) => sign * root(a * x);
  const marks = r.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { a, p, q, sign, throughMarks });

  const eq = texRadical(a, p, q, sign, r.form === "expanded");
  const moved = p !== 0 || q !== 0;
  const canDrag = !(lk("p") && lk("q"));
  const moveText = !moved ? "옮기지 않았어요" : [p !== 0 ? `x축 방향으로 ${fmtFrac(p)}` : "", q !== 0 ? `y축 방향으로 ${fmtFrac(q)}` : ""].filter(Boolean).join(", ");

  return (
    <WidgetFrame
      hint={canDrag ? "그래프가 시작하는 점(●)을 끌어 옮겨 보세요" : "슬라이더를 움직여 보세요"}
      readout={
        <>
          {r.showEquation && (
            <>
              <Readout tone="function">
                <Tex>{eq}</Tex>
              </Readout>
              <Readout label="정의역">
                <Tex>{`\\{x \\mid x ${a > 0 ? "\\ge" : "\\le"} ${texFrac(p)}\\}`}</Tex>
              </Readout>
              <Readout label="치역">
                <Tex>{`\\{y \\mid y ${sign > 0 ? "\\ge" : "\\le"} ${texFrac(q)}\\}`}</Tex>
              </Readout>
            </>
          )}
          {r.ghost && <Readout label="점선에서 옮긴 양">{moveText}</Readout>}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 모두 지나요!</Readout> : <Readout label="초록 점">아직 다 지나지 않아요</Readout>)}
        </>
      }
      controls={
        <>
          {!lk("a") && (
            <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setANonZero} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {!lk("p") && <Slider label={<Tex>p</Tex>} ariaLabel="p" value={p} onChange={setP} min={pR[0]} max={pR[1]} step={pR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          {!lk("q") && <Slider label={<Tex>q</Tex>} ariaLabel="q" value={q} onChange={setQ} min={qR[0]} max={qR[1]} step={qR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          {!lk("sign") && (
            <Segmented
              label="근호 앞의 부호"
              value={sign}
              onChange={setSign}
              tone="function"
              options={[
                { value: 1, label: <Tex>{"+\\sqrt{\\phantom{x}}"}</Tex>, ariaLabel: "근호 앞 부호 양" },
                { value: -1, label: <Tex>{"-\\sqrt{\\phantom{x}}"}</Tex>, ariaLabel: "근호 앞 부호 음" },
              ]}
            />
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 무리함수 ${eq}의 그래프`}>
        {r.ghost && moved && <FunctionPlot f={g} tone="faint" weight={2} dashed />}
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
            label="그래프가 시작하는 점"
            tone="function"
            snap={(pt) => [lk("p") ? p : q3(pt[0], pR), lk("q") ? q : q3(pt[1], qR)]}
            keyStep={Math.min(lk("p") ? Infinity : pR[2], lk("q") ? Infinity : qR[2])}
            valueText={() => `시작하는 점 ${fmtFrac(p)}, ${fmtFrac(q)}`}
            bubble={() => `(${fmtFrac(p)}, ${fmtFrac(q)})`}
            onChange={(pt) => {
              setP(pt[0]);
              setQ(pt[1]);
            }}
          />
        ) : (
          <Point x={p} y={q} tone="function" radius={5} />
        )}
      </Stage>
    </WidgetFrame>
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
