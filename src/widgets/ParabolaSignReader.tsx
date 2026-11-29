"use client";
/**
 * 포물선으로 읽는 이차부등식(고1).
 * - read: x축 위의 점을 끌면 그 x에서 포물선이 x축보다 위인지 아래인지 보인다. 부등식이 참인 x들이
 *         x축 위에 굵게 칠해진다. 꼭짓점을 끌어 포물선을 올리고 내리면 해가 '두 수 사이', '바깥쪽',
 *         '모든 실수', '없다'로 바뀌는 것을 본다.
 * - mark: 포물선은 그대로 두고, 학생이 x축 위에 해를 직접 표시한다(두 점, 사이/바깥, ●/○).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FillBetween,
  FunctionPlot,
  Point,
  Readout,
  Segment,
  Segmented,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  arrowHead,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  onHorizontal,
  roundTo,
  texFrac,
  texNum,
  texPoly,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포물선으로 읽는 이차부등식",
  description: "포물선이 x축보다 위에 있는 곳과 아래에 있는 곳을 찾아 이차부등식의 해를 읽어요.",
  strand: "algebra",
  lab: true,
};

type Rel = "<" | "<=" | ">" | ">=";
type Region = "inside" | "outside";
export type QuadSolutionKind = "between" | "outside" | "all" | "none" | "point" | "allBut";

/**
 * params
 * - a, p, q: 포물선 y = a(x − p)² + q. 기본 1, 1, −4 (y = x² − 2x − 3)
 * - rel: 부등식 (이차식) rel 0 의 부등호. 기본 ">"
 * - mode: "read"(기본) | "mark"
 * - x: read 모드에서 x축 위 점의 처음 자리. 기본 0. step: 그 점의 간격. 기본 0.5
 * - showSolution: read 모드에서 해를 칠하고 값 표시줄에 쓸지. 기본 true
 * - lo, hi, region("inside" | "outside"), closed: mark 모드 처음 표시. 기본 −1, 1, "inside", false
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 7, -6, 8]
 * - lock: true | ["vertex", "rel", "x", "a"]  ("a"가 안 잠기면 위·아래로 볼록을 뒤집는 스위치가 보인다)
 *
 * onState
 * - read: { mode, a, p, q, rel, x, value, holds, kind, alpha, beta, closed }
 *         kind: "between"(α<x<β) | "outside"(x<α 또는 x>β) | "all" | "none" | "point"(x=α) | "allBut"(x≠α)
 * - mark: { mode, lo, hi, region, closed, correct }
 */
type Params = {
  a?: number;
  p?: number;
  q?: number;
  rel?: Rel;
  mode?: "read" | "mark";
  x?: number;
  step?: number;
  showSolution?: boolean;
  lo?: number;
  hi?: number;
  region?: Region;
  closed?: boolean;
  view?: number[];
  lock?: boolean | string[];
};
export type ParabolaSignState =
  | { mode: "read"; a: number; p: number; q: number; rel: Rel; x: number; value: number; holds: boolean; kind: QuadSolutionKind; alpha: number | null; beta: number | null; closed: boolean }
  | { mode: "mark"; lo: number; hi: number; region: Region; closed: boolean; correct: boolean };

const RELS: Rel[] = [">", ">=", "<", "<="];
const REL_TEX: Record<Rel, string> = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
const REL_TEXT: Record<Rel, string> = { "<": "< 0", "<=": "≤ 0", ">": "> 0", ">=": "≥ 0" };
const REL_NAME: Record<Rel, string> = { "<": "0보다 작다", "<=": "0보다 작거나 같다", ">": "0보다 크다", ">=": "0보다 크거나 같다" };

interface Solution {
  kind: QuadSolutionKind;
  alpha: number | null;
  beta: number | null;
  closed: boolean;
}
/** a(x − p)² + q (rel) 0 의 해 */
export function solveQuadIneq(a: number, p: number, q: number, rel: Rel): Solution {
  const closed = rel === "<=" || rel === ">=";
  const wantPos = rel === ">" || rel === ">=";
  const same = wantPos === a > 0; // 포물선이 벌어진 쪽의 부호를 찾는가
  const k = cleanFloat(-q / a);
  if (k > 0) {
    const r = Math.sqrt(k);
    return { kind: same ? "outside" : "between", alpha: cleanFloat(p - r), beta: cleanFloat(p + r), closed };
  }
  if (k === 0) return { kind: same ? (closed ? "all" : "allBut") : closed ? "point" : "none", alpha: p, beta: p, closed };
  return { kind: same ? "all" : "none", alpha: null, beta: null, closed };
}

/** 근 p ± √k 를 KaTeX로 */
function rootTex(p: number, k: number, sign: 1 | -1): string {
  const r = Math.sqrt(k);
  if (Math.abs(r * 2 - Math.round(r * 2)) < 1e-9) return texFrac(cleanFloat(p + sign * r));
  if (!Number.isInteger(k)) return texNum(p + sign * r);
  const s = `\\sqrt{${k}}`;
  return p === 0 ? (sign < 0 ? `-${s}` : s) : `${texFrac(p)} ${sign < 0 ? "-" : "+"} ${s}`;
}
function solutionTex(s: Solution, a: number, p: number, q: number): string {
  const lt = s.closed ? "\\le" : "<", gt = s.closed ? "\\ge" : ">";
  const k = cleanFloat(-q / a);
  if (s.kind === "all") return "\\text{모든 실수}";
  if (s.kind === "none") return "\\text{해는 없다}";
  if (s.kind === "point") return `x = ${texFrac(p)}`;
  if (s.kind === "allBut") return `x \\ne ${texFrac(p)}\\text{인 모든 실수}`;
  const A = rootTex(p, k, -1), B = rootTex(p, k, 1);
  return s.kind === "between" ? `${A} ${lt} x ${lt} ${B}` : `x ${lt} ${A}\\ \\text{또는}\\ x ${gt} ${B}`;
}

export default function ParabolaSignReader({ params, onState }: WidgetProps<Params, ParabolaSignState>) {
  const r = withDefaults(params, {
    a: 1,
    p: 1,
    q: -4,
    rel: ">" as string,
    mode: "read" as string,
    x: 0,
    step: 0.5,
    showSolution: true,
    lo: -1,
    hi: 1,
    region: "inside" as string,
    closed: false,
    view: [-5, 7, -6, 8] as number[],
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > 0 && r.view[2] < 0 ? r.view : [-5, 7, -6, 8];
  const mode = r.mode === "mark" ? "mark" : "read";
  const lk = (k: string) => isLocked(r.lock, k);
  const step = r.step > 0 ? r.step : 0.5;

  const [a, setA] = useState(r.a === 0 ? 1 : r.a);
  const [V, setV] = useState<Vec2>([r.p, r.q]);
  const [rel, setRel] = useState<Rel>(RELS.includes(r.rel as Rel) ? (r.rel as Rel) : ">");
  const [x, setX] = useState(() => clamp(roundTo(r.x, step), xMin, xMax));
  const [lo, setLo] = useState(() => Math.min(r.lo, r.hi - 1));
  const [hi, setHi] = useState(r.hi);
  const [region, setRegion] = useState<Region>(r.region === "outside" ? "outside" : "inside");
  const [closed, setClosed] = useState(r.closed);

  const [p, q] = V;
  const f = (t: number) => a * (t - p) * (t - p) + q;
  const sol = solveQuadIneq(a, p, q, rel);
  const value = cleanFloat(f(x));
  const holdsAt = (v: number) => (rel === ">" ? v > 0 : rel === ">=" ? v >= 0 : rel === "<" ? v < 0 : v <= 0);
  const holds = holdsAt(value);
  const near = (u: number | null, v: number) => u !== null && Math.abs(u - v) < 1e-9;
  const correct = (sol.kind === "between" || sol.kind === "outside") && near(sol.alpha, lo) && near(sol.beta, hi) && (sol.kind === "between") === (region === "inside") && sol.closed === closed;

  useReportState(
    onState,
    mode === "read" ? { mode, a, p, q, rel, x, value, holds, kind: sol.kind, alpha: sol.alpha, beta: sol.beta, closed: sol.closed } : { mode, lo, hi, region, closed, correct },
  );

  const expr = texPoly([cleanFloat(a * p * p + q), cleanFloat(-2 * a * p), a], { frac: true });
  const title = <Tex>{`${expr} ${REL_TEX[rel]} 0`}</Tex>;
  const stageLabel = `좌표평면 위의 포물선 y = ${expr}`;

  /** 해를 x축 위의 조각들로 */
  const pieces = (s: { kind: QuadSolutionKind; alpha: number | null; beta: number | null }): [number, number][] =>
    s.kind === "between" ? [[s.alpha!, s.beta!]] : s.kind === "outside" ? [[-Infinity, s.alpha!], [s.beta!, Infinity]] : s.kind === "all" || s.kind === "allBut" ? [[-Infinity, Infinity]] : [];

  if (mode === "mark") {
    const marked = region === "inside" ? { kind: "between" as const, alpha: lo, beta: hi } : { kind: "outside" as const, alpha: lo, beta: hi };
    const lt = closed ? "\\le" : "<", gt = closed ? "\\ge" : ">";
    return (
      <WidgetFrame
        title={title}
        hint="x축 위의 두 점을 끌고, 사이·바깥과 ●/○를 골라 보세요"
        readout={
          <>
            <Readout label="내가 표시한 범위" tone={correct ? "good" : "gold"} emphasis>
              <Tex>{region === "inside" ? `${texFrac(lo)} ${lt} x ${lt} ${texFrac(hi)}` : `x ${lt} ${texFrac(lo)}\\ \\text{또는}\\ x ${gt} ${texFrac(hi)}`}</Tex>
              {correct && " 부등식의 해와 꼭 맞아요"}
            </Readout>
          </>
        }
        controls={
          <>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">칠할 곳</span>
              <Segmented
                label="칠할 곳"
                value={region}
                onChange={setRegion}
                tone="gold"
                options={[
                  { value: "inside", label: "두 점 사이" },
                  { value: "outside", label: "두 점 바깥" },
                ]}
              />
            </div>
            <Toggle label={closed ? "경계의 수 포함(●)" : "경계의 수 빼기(○)"} checked={closed} onChange={setClosed} tone="gold" />
          </>
        }
      >
        <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.8} grid axes label={stageLabel}>
          <FunctionPlot f={f} />
          {pieces(marked).map(([u, v]) => (
            <AxisBar key={u} from={u} to={v} tone="gold" />
          ))}
          <AxisHandle value={lo} hollow={!closed} label="왼쪽 경계" min={xMin} max={hi - 1} onChange={(v) => setLo(Math.min(v, hi - 1))} />
          <AxisHandle value={hi} hollow={!closed} label="오른쪽 경계" min={lo + 1} max={xMax} onChange={(v) => setHi(Math.max(v, lo + 1))} />
        </Stage>
      </WidgetFrame>
    );
  }

  const where = value > 0 ? "x축보다 위" : value < 0 ? "x축보다 아래" : "x축 위";
  const inView = (pt: number | null): pt is number => pt !== null && pt >= xMin && pt <= xMax;
  const ends = sol.kind === "between" || sol.kind === "outside" ? [sol.alpha, sol.beta] : sol.kind === "point" || sol.kind === "allBut" ? [sol.alpha] : [];
  return (
    <WidgetFrame
      title={title}
      hint={lk("vertex") ? "x축 위의 점을 끌어 보세요" : "x축 위의 점과 꼭짓점을 끌어 보세요"}
      readout={
        <>
          {!lk("x") && (
            <Readout label={`x = ${fmtNum(x)}일 때`} tone={holds ? "good" : "bad"}>
              <Tex>{`y = ${texFrac(value)}`}</Tex> · {where} · 부등식은 {holds ? "참" : "거짓"}
            </Readout>
          )}
          {r.showSolution && (
            <Readout label="해" tone="algebra" emphasis>
              <Tex>{solutionTex(sol, a, p, q)}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        (!lk("rel") || !lk("a")) && (
          <>
            {!lk("rel") && (
              <div className="flex flex-col gap-1">
                <span className="text-sm text-ink-soft">부등호</span>
                <Segmented label="부등호" value={rel} onChange={setRel} tone="algebra" options={RELS.map((v) => ({ value: v, label: REL_TEXT[v], ariaLabel: REL_NAME[v] }))} />
              </div>
            )}
            {!lk("a") && <Toggle label="위로 볼록하게 뒤집기" checked={a < 0} onChange={(on) => setA((cur) => (on ? -Math.abs(cur) : Math.abs(cur)))} tone="function" />}
          </>
        )
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.8} grid axes label={stageLabel}>
        {r.showSolution && pieces(sol).map(([u, v]) => <FillBetween key={u} f={f} from={Math.max(u, xMin)} to={Math.min(v, xMax)} tone="algebra" opacity={0.1} />)}
        <FunctionPlot f={f} />
        {r.showSolution && pieces(sol).map(([u, v]) => <AxisBar key={u} from={u} to={v} tone="algebra" />)}
        {r.showSolution && ends.filter(inView).map((e, i) => <Point key={i} x={e} y={0} tone="algebra" radius={6} hollow={sol.kind === "allBut" || (sol.kind !== "point" && !sol.closed)} />)}
        {!lk("x") && (
          <>
            {value !== 0 && <Segment from={[x, 0]} to={[x, clamp(value, yMin, yMax)]} tone={holds ? "good" : "bad"} weight={3} />}
            {value >= yMin && value <= yMax && <Point x={x} y={value} tone={holds ? "good" : "bad"} radius={5} />}
            <DragPoint
              x={x}
              y={0}
              label="x축 위의 점"
              tone={holds ? "good" : "bad"}
              constrain={onHorizontal(0, xMin, xMax)}
              snap={(pt) => [roundTo(pt[0], step), 0]}
              keyStep={step}
              aria={{ now: x, min: xMin, max: xMax }}
              valueText={(pt) => `x = ${fmtNum(pt[0])}`}
              onChange={(pt) => setX(cleanFloat(pt[0]))}
            />
          </>
        )}
        {!lk("vertex") && (
          <DragPoint
            x={p}
            y={q}
            label="꼭짓점"
            tone="function"
            snap={1}
            bubble
            onChange={(pt) => setV([clamp(pt[0], xMin + 1, xMax - 1), clamp(pt[1], yMin + 1, yMax - 1)])}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** x축 위의 굵은 막대(해). 끝이 없으면 그림 끝까지 화살표로 */
function AxisBar({ from, to, tone }: { from: number; to: number; tone: Tone }) {
  const s = useStage();
  const t = toneOf(tone);
  const y = s.sy(0);
  const a = Number.isFinite(from) ? clamp(s.sx(from), s.plot.left, s.plot.right) : s.plot.left;
  const b = Number.isFinite(to) ? clamp(s.sx(to), s.plot.left, s.plot.right) : s.plot.right;
  if (b <= a) return null;
  return (
    <g pointerEvents="none" aria-hidden="true">
      <path d={`M${a} ${y}H${b}`} className={t.stroke} strokeWidth={6} opacity={0.85} />
      {!Number.isFinite(from) && <path d={arrowHead([a - 1, y], -1, 0, 12)} className={t.fill} />}
      {!Number.isFinite(to) && <path d={arrowHead([b + 1, y], 1, 0, 12)} className={t.fill} />}
    </g>
  );
}

/** mark 모드: x축 위에서 정수 칸으로 끄는 경계점(●/○) */
function AxisHandle({ value, hollow, label, min, max, onChange }: { value: number; hollow: boolean; label: string; min: number; max: number; onChange: (v: number) => void }) {
  const t = toneOf("gold");
  return (
    <DragPoint
      x={value}
      y={0}
      label={label}
      tone="gold"
      constrain={onHorizontal(0, min, max)}
      snap={(pt) => [roundTo(pt[0], 1), 0]}
      keyStep={1}
      aria={{ now: value, min, max }}
      valueText={(pt) => `x = ${fmtNum(pt[0])}`}
      onChange={(pt) => onChange(cleanFloat(pt[0]))}
    >
      <circle r={7.5} className={hollow ? `fill-surface ${t.stroke}` : `${t.fill} stroke-surface`} strokeWidth={2.5} />
    </DragPoint>
  );
}
