"use client";
/**
 * 이차부등식(고1). "x축 = 수면": 포물선이 x축 위로 떠 있는 곳은 초록(> 0), x축 아래로 잠긴 곳은 빨강(< 0).
 * - 그 색이 x축에 그림자처럼 칠해지고, 그림 아래 띠(해)에 부등식의 해가 그대로 옮겨진다.
 * - 부등호(>, ≥, <, ≤)를 고르면 고른 쪽 색만 진해진다. ≥·≤이면 x축과 만나는 점이 채운 점, >·<이면 빈 점.
 * - probe: x축 위 점을 끌면 그 x를 넣은 높이(막대)가 x축 위인지 아래인지 보인다.
 * - second: 둘째 부등식의 해(보라 띠)를 주면 두 띠가 겹치는 곳(금색, 연립부등식의 해)을 그린다.
 * 포물선은 y = a(x − p)² + q 꼴로 들고, 꼭짓점을 끌어 옮긴다. 식은 전개해서 보인다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FillBetween,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Segmented,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onHorizontal,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "포물선의 그림자로 부등식 풀기",
  description: "포물선이 x축 위(초록)와 아래(빨강)에 있는 구간을 x축에 그림자로 옮겨 이차부등식의 해를 읽어요.",
  strand: "algebra",
  lab: true,
};

export type IneqSign = ">" | ">=" | "<" | "<=";
/** 구간. lo/hi가 null이면 끝없이(−∞, +∞). lo === hi면 한 점 */
export type IneqInterval = { lo: number | null; hi: number | null; incLo: boolean; incHi: boolean };

/**
 * params
 * - a, p, q: y = a(x − p)² + q. 기본 1, 0, −1
 * - sign: ">" | ">=" | "<" | "<=". 기본 ">"
 * - lock: true | ["a", "vertex", "sign"]. 기본 ["a"]
 * - aOptions: a로 고를 수 있는 값(a를 잠그지 않았을 때). 기본 [-1, 1]
 * - pStep, qStep: 꼭짓점 끌기 간격. 기본 0.5, 1
 * - probe: x를 넣은 높이를 재는 점. 기본 false / probeX: 처음 위치 0
 * - second: { tex, intervals: [lo|null, hi|null, incLo, incHi][] } 둘째 부등식과 그 해
 * - showEquation: 부등식을 보인다. 기본 true / showSolution: 해를 글로 보인다. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -6, 6]
 *
 * onState: { a, p, q, b, c, sign, D, roots, sol, overlap, probeX, probeY }
 *   b, c: 전개한 식 ax² + bx + c의 계수, sol: 해(구간들), overlap: second와 겹친 해(second가 없으면 sol과 같다)
 */
type Params = {
  a?: number;
  p?: number;
  q?: number;
  sign?: string;
  lock?: boolean | string[];
  aOptions?: number[];
  pStep?: number;
  qStep?: number;
  probe?: boolean;
  probeX?: number;
  second?: { tex?: string; intervals?: unknown[] };
  showEquation?: boolean;
  showSolution?: boolean;
  view?: number[];
};

export interface QuadIneqShadowStripState {
  a: number;
  p: number;
  q: number;
  b: number;
  c: number;
  sign: IneqSign;
  D: number;
  roots: number[];
  sol: IneqInterval[];
  overlap: IneqInterval[];
  probeX: number | null;
  probeY: number | null;
}

const SIGNS: IneqSign[] = [">", ">=", "<", "<="];
const SIGN_TEX: Record<IneqSign, string> = { ">": ">", ">=": "\\ge", "<": "<", "<=": "\\le" };
const near = (u: number, v: number) => Math.abs(u - v) < 1e-9;

/** 내부 구간(±Infinity 사용) */
type Iv = { lo: number; hi: number; incLo: boolean; incHi: boolean };

/** √D 간단히(√D = coef·√rad) */
function simplifySqrt(D: number): { coef: number; rad: number } | null {
  for (const d of [1, 2, 4, 8, 16]) {
    const N = D * d * d;
    if (Math.abs(N - Math.round(N)) > 1e-9) continue;
    let rad = Math.round(N);
    let k = 1;
    for (let f = 2; f * f <= rad; f++) {
      while (rad % (f * f) === 0) {
        rad /= f * f;
        k *= f;
      }
    }
    return { coef: k / d, rad };
  }
  return null;
}

/** a(x − p)² + q = 0의 근: x = p ± √(−q/a) */
function rootsOf(a: number, p: number, q: number): { xs: number[]; tex: string[] } {
  const k = cleanFloat(-q / a);
  if (near(k, 0)) return { xs: [p], tex: [texFrac(p)] };
  if (k < 0) return { xs: [], tex: [] };
  const sq = Math.sqrt(k);
  const xs = [cleanFloat(p - sq), cleanFloat(p + sq)];
  const s = simplifySqrt(k);
  if (!s || s.rad === 1) return { xs, tex: xs.map((x) => texFrac(x)) };
  const term = `${s.coef === 1 ? "" : texFrac(s.coef)}\\sqrt{${s.rad}}`;
  if (p === 0) return { xs, tex: [`-${term}`, term] };
  return { xs, tex: [`${texFrac(p)} - ${term}`, `${texFrac(p)} + ${term}`] };
}

/** f의 부호가 sign을 만족하는 구간들 */
function solve(f: (x: number) => number, roots: number[], sign: IneqSign): Iv[] {
  const want = sign === ">" || sign === ">=" ? 1 : -1;
  const inc = sign === ">=" || sign === "<=";
  const cuts = [-Infinity, ...roots, Infinity];
  // 조각: 열린 구간, 근(점), 열린 구간, …
  const pieces: Iv[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const lo = cuts[i];
    const hi = cuts[i + 1];
    const t = lo === -Infinity ? (hi === Infinity ? 0 : hi - 1) : hi === Infinity ? lo + 1 : (lo + hi) / 2;
    if (Math.sign(f(t)) === want) pieces.push({ lo, hi, incLo: false, incHi: false });
    if (i < roots.length && inc) pieces.push({ lo: roots[i], hi: roots[i], incLo: true, incHi: true });
  }
  return mergeIv(pieces);
}

function mergeIv(list: Iv[]): Iv[] {
  const sorted = [...list].sort((u, v) => u.lo - v.lo || Number(v.incLo) - Number(u.incLo));
  const out: Iv[] = [];
  for (const iv of sorted) {
    const last = out[out.length - 1];
    const touches = last && (near(iv.lo, last.hi) ? iv.incLo || last.incHi : iv.lo < last.hi);
    if (last && touches) {
      if (near(iv.hi, last.hi)) last.incHi = last.incHi || iv.incHi;
      else if (iv.hi > last.hi) {
        last.hi = iv.hi;
        last.incHi = iv.incHi;
      }
    } else out.push({ ...iv });
  }
  return out;
}

function intersect(A: Iv[], B: Iv[]): Iv[] {
  const out: Iv[] = [];
  for (const u of A)
    for (const v of B) {
      let lo: number, incLo: boolean, hi: number, incHi: boolean;
      if (u.lo > v.lo) [lo, incLo] = [u.lo, u.incLo];
      else if (v.lo > u.lo) [lo, incLo] = [v.lo, v.incLo];
      else [lo, incLo] = [u.lo, u.incLo && v.incLo];
      if (u.hi < v.hi) [hi, incHi] = [u.hi, u.incHi];
      else if (v.hi < u.hi) [hi, incHi] = [v.hi, v.incHi];
      else [hi, incHi] = [u.hi, u.incHi && v.incHi];
      if (lo < hi || (near(lo, hi) && incLo && incHi)) out.push({ lo, hi, incLo, incHi });
    }
  return mergeIv(out);
}

const toOut = (l: Iv[]): IneqInterval[] =>
  l.map((v) => ({ lo: v.lo === -Infinity ? null : v.lo, hi: v.hi === Infinity ? null : v.hi, incLo: v.incLo, incHi: v.incHi }));

function parseSecond(raw: unknown[] | undefined): Iv[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Iv[] = [];
  for (const it of raw) {
    if (!Array.isArray(it) || it.length < 4) continue;
    const [lo, hi, a, b] = it as [number | null, number | null, boolean, boolean];
    out.push({ lo: lo == null ? -Infinity : lo, hi: hi == null ? Infinity : hi, incLo: !!a && lo != null, incHi: !!b && hi != null });
  }
  return mergeIv(out);
}

/** 해를 KaTeX 글로. texOf: 근의 글(정확한 꼴)을 찾는다 */
function solTex(l: Iv[], texOf: (v: number) => string): string {
  if (!l.length) return "\\text{해가 없어요}";
  if (l.length === 1 && l[0].lo === -Infinity && l[0].hi === Infinity) return "\\text{모든 실수}";
  if (l.length === 2 && l[0].lo === -Infinity && l[1].hi === Infinity && near(l[0].hi, l[1].lo) && !l[0].incHi && !l[1].incLo)
    return `x \\ne ${texOf(l[0].hi)}\\text{인 모든 실수}`;
  const one = (v: Iv) => {
    if (near(v.lo, v.hi)) return `x = ${texOf(v.lo)}`;
    const L = v.lo === -Infinity ? "" : `${texOf(v.lo)} ${v.incLo ? "\\le" : "<"} `;
    const R = v.hi === Infinity ? "" : ` ${v.incHi ? "\\le" : "<"} ${texOf(v.hi)}`;
    if (v.lo === -Infinity) return `x${R}`;
    if (v.hi === Infinity) return `x ${v.incLo ? "\\ge" : ">"} ${texOf(v.lo)}`;
    return `${L}x${R}`;
  };
  return l.map(one).join("\\ \\text{또는}\\ ");
}

export default function QuadIneqShadowStrip({ params, onState }: WidgetProps<Params, QuadIneqShadowStripState>) {
  const r = withDefaults(params, {
    a: 1,
    p: 0,
    q: -1,
    sign: ">" as string,
    lock: ["a"] as boolean | string[],
    aOptions: [-1, 1] as number[],
    pStep: 0.5,
    qStep: 1,
    probe: false,
    probeX: 0,
    second: undefined as { tex?: string; intervals?: unknown[] } | undefined,
    showEquation: true,
    showSolution: true,
    view: [-5, 6, -6, 6] as number[],
  });
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-5, 6, -6, 6];
  const lk = (k: string) => isLocked(r.lock, k);
  const ps = r.pStep > 0 ? r.pStep : 0.5;
  const qs = r.qStep > 0 ? r.qStep : 1;
  const aOpts = r.aOptions.filter((v) => typeof v === "number" && v !== 0);

  const [a, setA] = useState(() => (r.a === 0 ? 1 : r.a));
  const [p, setP] = useState(() => cleanFloat(clamp(r.p, xMin, xMax)));
  const [q, setQ] = useState(() => cleanFloat(clamp(r.q, yMin, yMax)));
  const [sign, setSign] = useState<IneqSign>(() => (SIGNS.includes(r.sign as IneqSign) ? (r.sign as IneqSign) : ">"));
  const [px, setPx] = useState(() => cleanFloat(clamp(r.probeX, xMin, xMax)));

  const f = (x: number) => a * (x - p) * (x - p) + q;
  const b = cleanFloat(-2 * a * p);
  const c = cleanFloat(a * p * p + q);
  const D = cleanFloat(b * b - 4 * a * c);
  const rt = rootsOf(a, p, q);
  const sol = solve(f, rt.xs, sign);
  const second = parseSecond(r.second?.intervals);
  const overlap = second ? intersect(sol, second) : sol;
  const probeY = r.probe ? cleanFloat(f(px)) : null;
  useReportState(onState, { a, p, q, b, c, sign, D, roots: rt.xs, sol: toOut(sol), overlap: toOut(overlap), probeX: r.probe ? px : null, probeY });

  const texOf = (v: number) => {
    const i = rt.xs.findIndex((x) => near(x, v));
    return i >= 0 ? rt.tex[i] : texFrac(v);
  };
  const up = sign === ">" || sign === ">=";
  const inc = sign === ">=" || sign === "<=";
  const ineqTex = `${texPoly([c, b, a], { frac: true })} ${SIGN_TEX[sign]} 0`;
  const solTone: Tone = up ? "good" : "bad";
  const stripCount = second ? 3 : 1;
  const stripHeight = 10 + stripCount * 40;

  return (
    <WidgetFrame
      hint={lk("vertex") ? (r.probe ? "x축 위의 점을 끌어 높이를 재어 보세요" : "부등호를 바꿔 색칠된 구간을 비교해 보세요") : "꼭짓점을 끌어 포물선을 옮겨 보세요"}
      readout={
        <>
          {r.showEquation && (
            <Readout label="부등식" tone="function">
              <Tex>{ineqTex}</Tex>
            </Readout>
          )}
          {r.probe && probeY != null && (
            <Readout label="넣은 높이" tone={probeY > 0 ? "good" : probeY < 0 ? "bad" : "gold"}>
              <Tex>{`x = ${texFrac(px)}\\ \\Rightarrow\\ y = ${texFrac(probeY)}`}</Tex>
              <span className="ml-1">{probeY > 0 ? "(x축 위)" : probeY < 0 ? "(x축 아래)" : "(x축 위의 점)"}</span>
            </Readout>
          )}
          {r.showSolution && (
            <Readout label="해" tone={solTone} emphasis>
              <Tex>{solTex(sol, texOf)}</Tex>
            </Readout>
          )}
          {second && r.showSolution && (
            <>
              {r.second?.tex && (
                <Readout label="둘째 부등식" tone="algebra">
                  <Tex>{r.second.tex}</Tex>
                </Readout>
              )}
              <Readout label="둘 다 만족" tone="gold" emphasis>
                <Tex>{solTex(overlap, texOf)}</Tex>
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!lk("sign") && (
            <Segmented
              label="부등호"
              value={sign}
              onChange={setSign}
              tone={solTone}
              options={SIGNS.map((sg) => ({ value: sg, label: <Tex>{`y ${SIGN_TEX[sg]} 0`}</Tex>, ariaLabel: `y ${sg} 0` }))}
            />
          )}
          {!lk("a") && aOpts.length > 1 && (
            <Segmented
              label="볼록한 방향"
              value={a}
              onChange={setA}
              tone="function"
              options={aOpts.map((v) => ({ value: v, label: <Tex>{`a = ${texFrac(v)}`}</Tex>, ariaLabel: `a = ${v}` }))}
            />
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.75} grid axes label={`포물선 y = ${josa(texPoly([c, b, a]), "과/와")} x축`}>
        <FillBetween f={(x) => Math.max(f(x), 0)} g={0} tone="good" opacity={up ? 0.28 : 0.1} />
        <FillBetween f={(x) => Math.min(f(x), 0)} g={0} tone="bad" opacity={up ? 0.1 : 0.28} />
        <AxisShadow f={f} roots={rt.xs} up={up} />
        <FunctionPlot f={f} />
        {rt.xs.map((x) => (
          <Point key={x} x={x} y={0} tone={solTone} radius={6} hollow={!inc} />
        ))}
        {r.probe && probeY != null && <ProbeBar x={px} y={probeY} />}
        {!lk("vertex") && (
          <DragPoint
            x={p}
            y={q}
            label="꼭짓점"
            tone="function"
            snap={[ps, qs]}
            valueText={([x, y]) => `꼭짓점 (${fmtFrac(x)}, ${fmtFrac(y)})`}
            onChange={([x, y]) => {
              setP(cleanFloat(roundTo(x, ps, 0)));
              setQ(cleanFloat(roundTo(y, qs, 0)));
            }}
          />
        )}
        {r.probe && (
          <DragPoint
            x={px}
            y={0}
            label="넣어 볼 x"
            tone="ink"
            radius={6}
            snap={[0.5, 0]}
            constrain={onHorizontal(0, xMin, xMax)}
            aria={{ now: px, min: xMin, max: xMax }}
            valueText={([x]) => `x = ${fmtFrac(x)}`}
            onChange={([x]) => setPx(cleanFloat(roundTo(x, 0.5, 0)))}
          />
        )}
      </Stage>
      {/* 해의 띠: 위 무대와 x 범위·좌우 여백이 같아 눈금이 정확히 맞는다 */}
      <Stage xMin={xMin} xMax={xMax} yMin={0} yMax={1} height={stripHeight} padding={{ top: 0, bottom: 0, left: 10, right: 10 }} label="수직선 위에 나타낸 해">
        <Strip row={0} label={second ? "첫째 부등식의 해" : "해"} list={sol} toneName={solTone} />
        {second && <Strip row={1} label="둘째 부등식의 해" list={second} toneName="algebra" />}
        {second && <Strip row={2} label="둘 다 만족" list={overlap} toneName="gold" />}
      </Stage>
    </WidgetFrame>
  );
}

/** x축 위에 칠한 그림자: 위(초록)·아래(빨강) 구간. 고른 쪽은 굵게 */
function AxisShadow({ f, roots, up }: { f: (x: number) => number; roots: number[]; up: boolean }) {
  const s = useStage();
  const cuts = [s.xMin, ...roots.filter((x) => x > s.xMin && x < s.xMax), s.xMax];
  const segs: { lo: number; hi: number; pos: boolean }[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const mid = (cuts[i] + cuts[i + 1]) / 2;
    const v = f(mid);
    if (Math.abs(v) < 1e-12) continue;
    segs.push({ lo: cuts[i], hi: cuts[i + 1], pos: v > 0 });
  }
  return (
    <>
      {segs.map((g) => {
        const strong = g.pos === up;
        return <Segment key={g.lo} from={[g.lo, 0]} to={[g.hi, 0]} tone={g.pos ? "good" : "bad"} weight={strong ? 6 : 3} opacity={strong ? 0.9 : 0.4} />;
      })}
    </>
  );
}

/** 넣은 x의 높이 막대 */
function ProbeBar({ x, y }: { x: number; y: number }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax) return null;
  const yc = clamp(y, s.yMin, s.yMax);
  const t: Tone = y > 0 ? "good" : y < 0 ? "bad" : "gold";
  return (
    <>
      <Segment from={[x, 0]} to={[x, yc]} tone={t} weight={4} />
      {y >= s.yMin && y <= s.yMax && <Point x={x} y={y} tone={t} radius={5} />}
      {y >= s.yMin && y <= s.yMax && (
        <Label x={x} y={y} place={y >= 0 ? "n" : "s"} tone={t} size={13} weight="bold">
          {fmtFrac(y)}
        </Label>
      )}
    </>
  );
}

/** 해의 띠 한 줄(수직선). 띠 무대 안에서 row번째 줄. */
function Strip({ row, label, list, toneName }: { row: number; label: string; list: Iv[]; toneName: Tone }) {
  const s = useStage();
  const y = s.plot.top + 24 + row * 40;
  const t = tone(toneName);
  const L = s.plot.left;
  const R = s.plot.right;
  const X = (v: number) => clamp(v === -Infinity ? L : v === Infinity ? R : s.sx(v), L, R);
  return (
    <g pointerEvents="none" aria-hidden="true">
      <line x1={L} x2={R} y1={y} y2={y} className="stroke-line" strokeWidth={2} />
      <text x={L} y={y - 9} className={`${t.fill} text-[11px]`} fontWeight={600}>
        {label}
      </text>
      {list.map((v, i) => {
        const x1 = X(v.lo);
        const x2 = X(v.hi);
        const dot = (xx: number, filled: boolean, k: string) => (
          <circle key={k} cx={xx} cy={y} r={5} className={filled ? `${t.fill} stroke-surface` : `fill-surface ${t.stroke}`} strokeWidth={2} />
        );
        return (
          <g key={i}>
            {x2 > x1 && <line x1={x1} x2={x2} y1={y} y2={y} className={t.stroke} strokeWidth={6} strokeLinecap="butt" />}
            {v.lo === -Infinity && <path d={`M${L - 2} ${y}l9 -6v12z`} className={t.fill} />}
            {v.hi === Infinity && <path d={`M${R + 2} ${y}l-9 -6v12z`} className={t.fill} />}
            {v.lo !== -Infinity && v.lo >= s.xMin && v.lo <= s.xMax && dot(x1, v.incLo, "l")}
            {v.hi !== Infinity && !near(v.hi, v.lo) && v.hi >= s.xMin && v.hi <= s.xMax && dot(x2, v.incHi, "h")}
            {v.lo !== -Infinity && v.lo >= s.xMin && v.lo <= s.xMax && (
              <text x={x1} y={y + 18} textAnchor="middle" className={`${t.fill} text-[11px]`}>
                {fmtFrac(v.lo)}
              </text>
            )}
            {v.hi !== Infinity && !near(v.hi, v.lo) && v.hi >= s.xMin && v.hi <= s.xMax && (
              <text x={x2} y={y + 18} textAnchor="middle" className={`${t.fill} text-[11px]`}>
                {fmtFrac(v.hi)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
