"use client";
/**
 * 시작점이 있는 곡선(고1 무리함수).
 * y = s·√(a(x − p)) + q 의 그래프는 시작점 (p, q)에서 한쪽으로만 뻗는다. 시작점(●)을 끌어 옮기고,
 * 네 방향(↗ ↖ ↘ ↙) 가운데 하나를 골라 a와 근호 앞 부호를 바꾼다. 근호 안이 0 이상인 x만 정의역(초록 띠)이다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Readout,
  Segment,
  Segmented,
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
  title: "시작점이 있는 곡선",
  description: "y = √(a(x − p)) + q의 시작점을 끌어 옮기고 뻗는 방향을 바꿔 보며, 정의역과 치역이 어떻게 정해지는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - dir: 처음 방향 "ne"(y = √x) | "nw"(y = √(−x)) | "se"(y = −√x) | "sw"(y = −√(−x)). 기본 "ne"
 * - mag: |a|의 처음 값. 기본 1. mags: 고를 수 있는 |a| 목록(2개 이상이면 고르기가 생긴다). 기본 [1]
 * - p, q: 시작점. 기본 0, 0. pRange·qRange: [최소, 최대, 간격]. 기본 [-5, 5, 1]
 * - lock: true | ["dir", "p", "q", "mag"]
 * - ghost: y = √x를 흐린 점선으로(옮기거나 방향을 바꿨을 때). 기본 true
 * - bands: 정의역(초록)·치역(파랑) 띠를 축 위에. 기본 true
 * - probe: 곡선 위를 걷는 점. 기본 false. probeX: 처음 위치(시작점에서 떨어진 거리). 기본 1
 * - showEquation: 식·시작점을 읽어 줄지. 기본 true
 * - marks: [[x, y], …] 지나가야 할 점(초록 고리)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 *
 * onState: { dir, a, s, p, q, probeX: number|null, probeY: number|null, throughMarks }
 *   식 y = s√(a(x − p)) + q 에서 s = ±1, a = ±mag.
 */
type Params = {
  dir?: string;
  mag?: number;
  mags?: number[];
  p?: number;
  q?: number;
  pRange?: number[];
  qRange?: number[];
  lock?: boolean | string[];
  ghost?: boolean;
  bands?: boolean;
  probe?: boolean;
  probeX?: number;
  showEquation?: boolean;
  marks?: number[][];
  view?: number[];
};

export interface FuncRootCurveShifterState {
  dir: string;
  a: number;
  s: number;
  p: number;
  q: number;
  probeX: number | null;
  probeY: number | null;
  throughMarks: boolean;
}

const DIRS = ["ne", "nw", "se", "sw"] as const;
type Dir = (typeof DIRS)[number];
const DIR_LABEL: Record<Dir, string> = { ne: "↗", nw: "↖", se: "↘", sw: "↙" };
const DIR_NAME: Record<Dir, string> = { ne: "오른쪽 위로", nw: "왼쪽 위로", se: "오른쪽 아래로", sw: "왼쪽 아래로" };
const r3 = (v: number[], d: number[]) => (v.length === 3 && v[1] > v[0] && v[2] > 0 ? v : d);

/** y = s√(a(x − p)) + q 의 KaTeX (안을 펼친 꼴도) */
export function texRoot(s: number, a: number, p: number, q: number): { main: string; expanded: string | null } {
  const inner0 = p === 0 ? "x" : `x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))}`;
  const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
  const inner = p === 0 ? `${coef}x` : coef === "" ? inner0 : `${coef}(${inner0})`;
  const tail = q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}`;
  const lead = s < 0 ? "-" : "";
  const main = `y = ${lead}\\sqrt{${inner}}${tail}`;
  const flat = texPoly([-a * p, a], { frac: true });
  const expanded = flat !== inner ? `y = ${lead}\\sqrt{${flat}}${tail}` : null;
  return { main, expanded };
}

export default function FuncRootCurveShifter({ params, onState }: WidgetProps<Params, FuncRootCurveShifterState>) {
  const r = withDefaults(params, {
    dir: "ne" as string,
    mag: 1,
    mags: [1] as number[],
    p: 0,
    q: 0,
    pRange: [-5, 5, 1] as number[],
    qRange: [-5, 5, 1] as number[],
    lock: false as boolean | string[],
    ghost: true,
    bands: true,
    probe: false,
    probeX: 1,
    showEquation: true,
    marks: [] as number[][],
    view: [-6, 6, -6, 6] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-6, 6, -6, 6];
  const pR = r3(r.pRange, [-5, 5, 1]);
  const qR = r3(r.qRange, [-5, 5, 1]);
  const q3 = (v: number, rg: number[]) => clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]);
  const lk = (key: string) => isLocked(r.lock, key);
  const mags = r.mags.filter((m) => typeof m === "number" && m > 0);

  const [dir, setDir] = useState<Dir>(() => (DIRS.includes(r.dir as Dir) ? (r.dir as Dir) : "ne"));
  const [mag, setMag] = useState(() => (r.mag > 0 ? r.mag : 1));
  const [p, setP] = useState(() => q3(r.p, pR));
  const [q, setQ] = useState(() => q3(r.q, qR));
  const [dRaw, setD] = useState(() => Math.max(0, r.probeX));

  const a = (dir === "ne" || dir === "se" ? 1 : -1) * mag;
  const s = dir === "ne" || dir === "nw" ? 1 : -1;
  const f = (x: number) => {
    const u = a * (x - p);
    return u < -1e-12 ? NaN : s * Math.sqrt(Math.max(0, u)) + q;
  };
  const right = a > 0;
  const dLo = right ? p : xMin;
  const dHi = right ? xMax : p;

  // 걷는 점: 시작점에서 x 방향으로 d만큼(0.5 간격), 무대 안
  let probeX: number | null = null;
  if (r.probe) {
    const cands: number[] = [];
    for (let d = 0; d <= xMax - xMin; d += 0.5) {
      const x = cleanFloat(right ? p + d : p - d);
      const y = f(x);
      if (x >= xMin && x <= xMax && y >= yMin && y <= yMax) cands.push(x);
    }
    const want = right ? p + roundTo(dRaw, 0.5) : p - roundTo(dRaw, 0.5);
    if (cands.length) probeX = cands.reduce((best, x) => (Math.abs(x - want) < Math.abs(best - want) ? x : best), cands[0]);
  }
  const probeY = probeX == null ? null : cleanFloat(f(probeX));

  const marks = r.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { dir, a, s, p, q, probeX, probeY, throughMarks });

  const { main, expanded } = texRoot(s, a, p, q);
  const domTex = right ? `x \\ge ${texFrac(p)}` : `x \\le ${texFrac(p)}`;
  const ranTex = s > 0 ? `y \\ge ${texFrac(q)}` : `y \\le ${texFrac(q)}`;
  const changed = p !== 0 || q !== 0 || dir !== "ne" || mag !== 1;
  const canDrag = !(lk("p") && lk("q"));

  return (
    <WidgetFrame
      hint={canDrag ? (lk("dir") ? "시작점(●)을 끌어 옮겨 보세요" : "시작점(●)을 끌어 옮기고, 뻗는 방향을 골라 보세요") : r.probe ? "곡선 위의 점(●)을 끌어 보세요" : !lk("dir") ? "뻗는 방향을 골라 보세요" : undefined}
      readout={
        <>
          {r.showEquation && (
            <Readout tone="function">
              <Tex>{main}</Tex>
            </Readout>
          )}
          {r.showEquation && expanded && (
            <Readout label="안을 펼치면" tone="function">
              <Tex>{expanded}</Tex>
            </Readout>
          )}
          {r.showEquation && (
            <Readout label="시작점" tone="gold">
              <Tex>{`(${texFrac(p)}, ${texFrac(q)})`}</Tex>
            </Readout>
          )}
          {r.showEquation && r.bands && (
            <>
              <Readout label="정의역(초록 띠)" tone="geometry">
                <Tex>{domTex}</Tex>
              </Readout>
              <Readout label="치역(파란 띠)" tone="function">
                <Tex>{ranTex}</Tex>
              </Readout>
            </>
          )}
          {probeX != null && probeY != null && (
            <Readout label="걷는 점" tone="function" emphasis>
              <Tex>{`(${texFrac(probeX)}, ${fmtNum(probeY, { digits: 2 }).replace("−", "-")})`}</Tex>
            </Readout>
          )}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 모두 지나요!</Readout> : <Readout label="초록 점">아직 다 지나지 않아요</Readout>)}
        </>
      }
      controls={
        (!lk("dir") || (mags.length > 1 && !lk("mag"))) && (
          <>
            {!lk("dir") && (
              <Segmented
                label="뻗는 방향"
                value={dir}
                onChange={setDir}
                tone="function"
                options={DIRS.map((d) => ({ value: d, label: <span className="text-lg leading-none">{DIR_LABEL[d]}</span>, ariaLabel: DIR_NAME[d] }))}
              />
            )}
            {mags.length > 1 && !lk("mag") && (
              <Segmented
                label="근호 안의 수 a의 크기"
                value={mag}
                onChange={setMag}
                tone="function"
                options={mags.map((m) => ({ value: m, label: <Tex>{`|a| = ${texFrac(m)}`}</Tex>, ariaLabel: `a의 크기 ${fmtFrac(m)}` }))}
              />
            )}
          </>
        )
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 ${main}의 그래프`}>
        {r.bands && <Band from={dLo} to={dHi} axis="x" tone="geometry" />}
        {r.bands && <Band from={s > 0 ? q : yMin} to={s > 0 ? yMax : q} axis="y" tone="function" />}
        {r.ghost && changed && <FunctionPlot f={(x) => (x >= 0 ? Math.sqrt(x) : NaN)} domain={[0, xMax]} tone="faint" weight={2} dashed />}
        <FunctionPlot f={f} domain={[Math.max(dLo, xMin), Math.min(dHi, xMax)]} />
        {probeX != null && probeY != null && (
          <>
            <Segment from={[p, q]} to={[probeX, q]} tone="geometry" weight={2.5} />
            <Segment from={[probeX, q]} to={[probeX, probeY]} tone="function" weight={2.5} />
          </>
        )}
        {marks.map((m, i) => (
          <MarkRing key={i} x={m[0]} y={m[1]} hit={hit(m)} />
        ))}
        {canDrag ? (
          <DragPoint
            x={p}
            y={q}
            label="시작점 손잡이"
            tone="gold"
            snap={(pt) => [lk("p") ? p : q3(pt[0], pR), lk("q") ? q : q3(pt[1], qR)]}
            keyStep={Math.min(lk("p") ? Infinity : pR[2], lk("q") ? Infinity : qR[2])}
            valueText={() => `시작점 ${fmtFrac(p)}, ${fmtFrac(q)}`}
            bubble={() => `(${fmtFrac(p)}, ${fmtFrac(q)})`}
            onChange={(pt) => {
              setP(pt[0]);
              setQ(pt[1]);
            }}
          />
        ) : (
          <StartDot x={p} y={q} />
        )}
        {probeX != null && probeY != null && (
          <DragPoint
            x={probeX}
            y={probeY}
            label="곡선 위를 걷는 점"
            tone="function"
            constrain={onGraph(f, Math.max(dLo, xMin), Math.min(dHi, xMax))}
            snap={[0.5, 0]}
            keyStep={0.5}
            aria={{ now: probeX, min: Math.max(dLo, xMin), max: Math.min(dHi, xMax) }}
            valueText={() => `x ${fmtFrac(probeX)}, y ${fmtNum(probeY, { digits: 2 })}`}
            bubble={() => `(${fmtFrac(probeX)}, ${fmtNum(probeY, { digits: 2 })})`}
            onChange={([x]) => setD(Math.abs(x - p))}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

function StartDot({ x, y }: { x: number; y: number }) {
  const s = useStage();
  return <circle cx={s.sx(x)} cy={s.sy(y)} r={6} className="fill-gold stroke-surface" strokeWidth={1.5} pointerEvents="none" />;
}

function Band({ from, to, axis, tone }: { from: number; to: number; axis: "x" | "y"; tone: "geometry" | "function" }) {
  const s = useStage();
  const cls = tone === "geometry" ? "fill-strand-geometry" : "fill-strand-function";
  const w = 10;
  if (axis === "x") {
    const x0 = s.sx(Math.max(from, s.xMin)), x1 = s.sx(Math.min(to, s.xMax));
    if (x1 <= x0) return null;
    return <rect x={x0} y={s.sy(0) - w / 2} width={x1 - x0} height={w} rx={w / 2} className={cls} opacity={0.35} pointerEvents="none" />;
  }
  const y0 = s.sy(Math.min(to, s.yMax)), y1 = s.sy(Math.max(from, s.yMin));
  if (y1 <= y0) return null;
  return <rect x={s.sx(0) - w / 2} y={y0} width={w} height={y1 - y0} rx={w / 2} className={cls} opacity={0.35} pointerEvents="none" />;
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
