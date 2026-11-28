"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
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
  onGraph,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포물선 평행이동",
  description: "y = ax²의 그래프(점선)를 꼭짓점째 끌어 옮기며 y = a(x − p)² + q의 식과 꼭짓점, 축이 어떻게 바뀌는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a, p, q: 처음 값. 기본 1, 0, 0 (a = 0이면 1)
 * - aRange: [최소, 최대, 간격]. 기본 [-2, 2, 0.5] (슬라이더는 0을 건너뛴다). pRange·qRange 기본 [-4, 4, 1]
 * - lock: true | ["a", "p", "q"] — 잠긴 값은 슬라이더가 사라지고 꼭짓점도 그 방향으로 움직이지 않는다
 * - ghost: 원래 그래프 y = ax²를 점선으로 보인다. 기본 true
 * - arrows: 점선 위에서 평행이동 화살표를 그릴 x 값들. 기본 [-1, 1] (꼭짓점 화살표는 늘 그린다)
 * - probe: 새 그래프 위의 점 Q와, Q가 원래 있던 점선 위의 자리를 보인다. 기본 false
 * - probeX: 처음 Q의 x좌표. 기본 p + 1
 * - form: 식 보이기 "vertex"(y = a(x − p)² + q, 기본) | "general"(y = ax² + bx + c) | "both"
 * - showEquation: 식을 보일지. 기본 true (false면 꼭짓점·축 표시도 숨긴다 — 퍼즐용)
 * - showAxis: 축(x = p)을 점선으로. 기본 true
 * - marks: [[x, y], …] 지나가야 할 점(퍼즐용, 초록 고리)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 *
 * onState: { a, p, q, b, c, probeX: number|null, throughMarks }  (b, c는 펼친 식 y = ax² + bx + c의 계수)
 */
type Params = {
  a?: number;
  p?: number;
  q?: number;
  aRange?: [number, number, number];
  pRange?: [number, number, number];
  qRange?: [number, number, number];
  lock?: boolean | string[];
  ghost?: boolean;
  arrows?: number[];
  probe?: boolean;
  probeX?: number;
  form?: "vertex" | "general" | "both";
  showEquation?: boolean;
  showAxis?: boolean;
  marks?: number[][];
  view?: [number, number, number, number];
};

export interface ParabolaShifterState {
  a: number;
  p: number;
  q: number;
  b: number;
  c: number;
  probeX: number | null;
  throughMarks: boolean;
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

/** y = a(x − p)² + q 의 KaTeX */
function texVertexForm(a: number, p: number, q: number): string {
  const inner = p === 0 ? "x" : `(x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))})`;
  const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
  const sq = `${coef}${inner}^{2}`;
  const tail = q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`;
  return `y = ${sq}${tail}`;
}

export default function ParabolaShifter({ params, onState }: WidgetProps<Params, ParabolaShifterState>) {
  const r = withDefaults(params, {
    a: 1,
    p: 0,
    q: 0,
    aRange: [-2, 2, 0.5] as number[],
    pRange: [-4, 4, 1] as number[],
    qRange: [-4, 4, 1] as number[],
    lock: false as boolean | string[],
    ghost: true,
    arrows: [-1, 1] as number[],
    probe: false,
    probeX: undefined as number | undefined,
    form: "vertex" as string,
    showEquation: true,
    showAxis: true,
    marks: [] as number[][],
    view: [-6, 6, -6, 6] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-6, 6, -6, 6];
  const aR = range3(r.aRange, [-2, 2, 0.5]);
  const pR = range3(r.pRange, [-4, 4, 1]);
  const qR = range3(r.qRange, [-4, 4, 1]);
  const q3 = (v: number, rg: [number, number, number]) => clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]);
  const lk = (k: string) => isLocked(r.lock, k);
  const form = r.form === "general" || r.form === "both" ? r.form : "vertex";

  const [a, setA] = useState(() => {
    const v = q3(r.a, aR);
    return v === 0 ? 1 : v;
  });
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [p, setP] = useState(() => q3(r.p, pR));
  const [q, setQ] = useState(() => q3(r.q, qR));
  const [probeRaw, setProbe] = useState(() => r.probeX ?? q3(r.p, pR) + 1);

  const f = (x: number) => a * (x - p) ** 2 + q;
  const g = (x: number) => a * x * x;
  const b = cleanFloat(-2 * a * p);
  const c = cleanFloat(a * p * p + q);

  // Q가 다닐 수 있는 x: 새 곡선과 원래 자리가 모두 무대 안에 있는 곳
  const inY = (y: number) => y >= yMin + 0.2 && y <= yMax - 0.2;
  const probeOk = (x: number) => x >= xMin + 0.3 && x <= xMax - 0.3 && x - p >= xMin + 0.3 && x - p <= xMax - 0.3 && inY(f(x)) && inY(g(x - p));
  let probeX: number | null = null;
  if (r.probe) {
    const want = Math.round(probeRaw);
    const cands: number[] = [];
    for (let x = Math.ceil(xMin); x <= xMax; x += 1) if (probeOk(x)) cands.push(x);
    if (cands.length) probeX = cands.reduce((best, x) => (Math.abs(x - want) < Math.abs(best - want) ? x : best), cands[0]);
  }
  const probeLo = probeX == null ? 0 : Math.min(...rangeOk(probeOk, xMin, xMax));
  const probeHi = probeX == null ? 0 : Math.max(...rangeOk(probeOk, xMin, xMax));

  const marks = r.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { a, p, q, b, c, probeX, throughMarks });

  const vEq = texVertexForm(a, p, q);
  const gEq = `y = ${texPoly([c, b, a], { frac: true })}`;
  const arrows = r.ghost && (p !== 0 || q !== 0) ? r.arrows.filter((x) => typeof x === "number" && x !== 0) : [];
  const inStage = ([x, y]: [number, number]) => x >= xMin && x <= xMax && y >= yMin && y <= yMax;
  const canDragVertex = !(lk("p") && lk("q"));
  const moveText =
    p === 0 && q === 0
      ? "옮기지 않았어요"
      : [p !== 0 ? `x축 방향으로 ${fmtFrac(p)}` : "", q !== 0 ? `y축 방향으로 ${fmtFrac(q)}` : ""].filter(Boolean).join(", ");

  return (
    <WidgetFrame
      hint={canDragVertex ? "꼭짓점(●)을 끌어 그래프를 옮겨 보세요" : r.probe ? "새 그래프 위의 점 Q(●)를 끌어 보세요" : "슬라이더를 움직여 보세요"}
      readout={
        <>
          {r.showEquation && (form === "vertex" || form === "both") && (
            <Readout tone="function">
              <Tex>{vEq}</Tex>
            </Readout>
          )}
          {r.showEquation && (form === "general" || form === "both") && (
            <Readout tone="function" label={form === "both" ? "펼치면" : undefined}>
              <Tex>{gEq}</Tex>
            </Readout>
          )}
          {r.showEquation && (
            <>
              <Readout label="꼭짓점">
                <Tex>{`(${texFrac(p)}, ${texFrac(q)})`}</Tex>
              </Readout>
              <Readout label="축">
                <Tex>{`x = ${texFrac(p)}`}</Tex>
              </Readout>
            </>
          )}
          {r.ghost && (
            <Readout label="점선에서 옮긴 양" tone="gold">
              {moveText}
            </Readout>
          )}
          {probeX != null && (
            <Readout label="Q는 점선의 이 점에서 왔어요" tone="gold" emphasis>
              <Tex>{`(${texFrac(probeX)} ${p >= 0 ? "-" : "+"} ${texFrac(Math.abs(p))},\\ ${texFrac(g(probeX - p))}) = (${texFrac(probeX - p)}, ${texFrac(g(probeX - p))})`}</Tex>
            </Readout>
          )}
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
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 포물선 ${vEq}`}>
        {r.ghost && <FunctionPlot f={g} tone="faint" weight={2} dashed />}
        {r.showEquation && r.showAxis && <ParabolaAxisLine x={p} />}
        {arrows.map((x) => {
          const from: [number, number] = [x, g(x)];
          const to: [number, number] = [x + p, g(x) + q];
          if (!inStage(from) || !inStage(to)) return null;
          return (
            <g key={x}>
              <Point x={from[0]} y={from[1]} tone="faint" radius={3.5} />
              <Vector from={from} to={to} tone="gold" weight={1.75} headSize={8} opacity={0.85} />
            </g>
          );
        })}
        {r.ghost && (p !== 0 || q !== 0) && (
          <>
            <Point x={0} y={0} tone="faint" radius={4} />
            <Vector from={[0, 0]} to={[p, q]} tone="gold" weight={2.5} />
          </>
        )}
        <FunctionPlot f={f} />
        {probeX != null && (
          <>
            <Point x={probeX - p} y={g(probeX - p)} tone="gold" radius={6} hollow />
            {(p !== 0 || q !== 0) && <Vector from={[probeX - p, g(probeX - p)]} to={[probeX, f(probeX)]} tone="gold" weight={2} headSize={9} />}
          </>
        )}
        {marks.map((m, i) => (
          <MarkRing key={i} x={m[0]} y={m[1]} hit={hit(m)} />
        ))}
        {canDragVertex ? (
          <DragPoint
            x={p}
            y={q}
            label="꼭짓점 손잡이"
            tone="function"
            snap={(pt) => [lk("p") ? p : q3(pt[0], pR), lk("q") ? q : q3(pt[1], qR)]}
            keyStep={Math.min(lk("p") ? Infinity : pR[2], lk("q") ? Infinity : qR[2])}
            valueText={() => `꼭짓점 ${fmtFrac(p)}, ${fmtFrac(q)}`}
            bubble={() => `(${fmtFrac(p)}, ${fmtFrac(q)})`}
            onChange={(pt) => {
              setP(pt[0]);
              setQ(pt[1]);
            }}
          />
        ) : (
          <Point x={p} y={q} tone="function" radius={5} />
        )}
        {probeX != null && (
          <DragPoint
            x={probeX}
            y={f(probeX)}
            label="새 그래프 위의 점 Q"
            tone="gold"
            constrain={onGraph(f, probeLo, probeHi)}
            snap={[1, 0]}
            keyStep={1}
            valueText={() => `Q의 x좌표 ${fmtFrac(probeX)}, y좌표 ${fmtFrac(f(probeX))}`}
            bubble={() => `Q(${fmtFrac(probeX)}, ${fmtFrac(f(probeX))})`}
            onChange={(pt) => setProbe(pt[0])}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 1 간격으로 조건을 만족하는 x들(없으면 [0]) */
function rangeOk(ok: (x: number) => boolean, lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let x = Math.ceil(lo); x <= hi; x += 1) {
    const v = x;
    if (ok(v)) out.push(v);
  }
  return out.length ? out : [0];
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

/** 축(세로 점선). x축 아래 눈금 숫자 자리는 비워 숫자를 가리지 않는다. */
function ParabolaAxisLine({ x }: { x: number }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax) return null;
  const gap = 22 / s.unitY;
  const parts: [number, number][] = s.yMin < 0 && s.yMax > 0 ? [[s.yMin, -gap], [0, s.yMax]] : [[s.yMin, s.yMax]];
  return (
    <>
      {parts.map(([y0, y1]) => (y1 > y0 ? <Segment key={y0} from={[x, y0]} to={[x, y1]} tone="function" weight={1.25} dashed opacity={0.6} /> : null))}
    </>
  );
}
