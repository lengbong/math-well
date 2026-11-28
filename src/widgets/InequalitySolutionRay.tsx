"use client";
/**
 * 부등식의 해 수직선.
 * - test: x 자리에 수를 하나씩 넣어 참·거짓을 가리고, 넣어 본 수마다 수직선에 흔적을 남긴다.
 *         참인 수들이 한쪽으로 끝없이 이어진다는 것(해가 범위라는 것)을 스스로 보게 한다.
 * - mark: 경계의 수, 방향, 경계를 포함하는지(●/○)를 골라 해를 수직선 위에 나타낸다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  Readout,
  Segmented,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texParen,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "부등식의 해 수직선",
  description: "x에 수를 넣어 부등식이 참인지 가려 보고, 해를 수직선 위의 범위로 나타내요.",
  strand: "algebra",
  lab: true,
};

export type IneqRel = "<" | ">" | "<=" | ">=";
export interface Inequality {
  /** 좌변 ax + b, 우변 cx + d */
  a: number;
  b: number;
  c: number;
  d: number;
  rel: IneqRel;
}

/** "3x - 5 <= x + 7" 같은 글을 읽는다. 항은 (정수)x 또는 정수. 못 읽으면 null */
export function parseInequality(src: unknown): Inequality | null {
  if (typeof src !== "string") return null;
  const m = /^(.*?)(<=|>=|≤|≥|<|>)(.*)$/.exec(src.replace(/\s+/g, "").replace(/−/g, "-"));
  if (!m) return null;
  const side = (t: string): [number, number] | null => {
    let a = 0, b = 0;
    if (!t) return null;
    for (const part of t.split(/(?=[+-])/)) {
      if (!part) continue;
      const q = /^([+-]?)(\d*)(x?)$/.exec(part);
      if (!q || (!q[2] && !q[3])) return null;
      const v = (q[1] === "-" ? -1 : 1) * (q[2] ? Number(q[2]) : 1);
      if (q[3]) a += v;
      else b += v;
    }
    return [a, b];
  };
  const L = side(m[1]), R = side(m[3]);
  if (!L || !R) return null;
  const rel: IneqRel = m[2] === "≤" ? "<=" : m[2] === "≥" ? ">=" : (m[2] as IneqRel);
  return { a: L[0], b: L[1], c: R[0], d: R[1], rel };
}

export const REL_TEX: Record<IneqRel, string> = { "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge" };
export const holds = (l: number, r: number, rel: IneqRel) => {
  const d = cleanFloat(l - r);
  return rel === "<" ? d < 0 : rel === ">" ? d > 0 : rel === "<=" ? d <= 0 : d >= 0;
};
/** ax + b 를 KaTeX로. 둘 다 0이면 "0" */
export function linTex(a: number, b: number): string {
  const ax = a === 0 ? "" : a === 1 ? "x" : a === -1 ? "-x" : `${texFrac(a)}x`;
  if (!ax) return texFrac(b);
  if (b === 0) return ax;
  return `${ax} ${b < 0 ? "-" : "+"} ${texFrac(Math.abs(b))}`;
}
export const ineqTex = (q: Inequality) => `${linTex(q.a, q.b)} ${REL_TEX[q.rel]} ${linTex(q.c, q.d)}`;
/** 해: x (rel) boundary. x의 계수가 0이면 null */
export function solveInequality(q: Inequality): { boundary: number; dir: "left" | "right"; closed: boolean } | null {
  const A = q.a - q.c;
  if (A === 0) return null;
  const boundary = cleanFloat((q.d - q.b) / A);
  const less = q.rel === "<" || q.rel === "<=";
  return { boundary, dir: less === A > 0 ? "left" : "right", closed: q.rel === "<=" || q.rel === ">=" };
}

/**
 * params
 * - mode: "test"(수를 넣어 보기) | "mark"(해를 수직선에 나타내기). 기본 "test"
 * - inequality: "2x + 1 > 7" 같은 글. 기본 "2x + 1 > 7"
 * - min, max: 수직선 범위. 기본 −6, 6
 * - step: 점이 맞춰지는 간격. 기본 1
 * - x: test 모드 처음 수. 기본 0
 * - boundary, dir("left" | "right"), closed: mark 모드 처음 표시. 기본 0, "right", false
 * - showInequality: mark 모드에서 부등식을 보이고 맞았는지 알려 주기. 기본 true
 * - lock: true | ["x", "boundary", "dir", "closed"]
 *
 * onState
 * - test: { mode: "test", x, truth, tested: number[], trueCount, falseCount }
 * - mark: { mode: "mark", boundary, dir, closed, correct }
 */
type Params = {
  mode?: "test" | "mark";
  inequality?: string;
  min?: number;
  max?: number;
  step?: number;
  x?: number;
  boundary?: number;
  dir?: "left" | "right";
  closed?: boolean;
  showInequality?: boolean;
  lock?: boolean | string[];
};
export type InequalityRayState =
  | { mode: "test"; x: number; truth: boolean; tested: number[]; trueCount: number; falseCount: number }
  | { mode: "mark"; boundary: number; dir: "left" | "right"; closed: boolean; correct: boolean };

const DEFAULT: Inequality = { a: 2, b: 1, c: 0, d: 7, rel: ">" };

function subTex(a: number, b: number, x: number): string {
  if (a === 0) return texFrac(b);
  const ax = a === 1 ? texFrac(x) : a === -1 ? `-${texParen(x, { frac: true })}` : `${texFrac(a)} \\times ${texParen(x, { frac: true })}`;
  const expr = b === 0 ? ax : `${ax} ${b < 0 ? "-" : "+"} ${texFrac(Math.abs(b))}`;
  return a === 1 && b === 0 ? expr : `${expr} = ${texFrac(cleanFloat(a * x + b))}`;
}

export default function InequalitySolutionRay({ params, onState }: WidgetProps<Params, InequalityRayState>) {
  const p = withDefaults(params, {
    mode: "test" as string,
    inequality: "2x + 1 > 7",
    min: -6,
    max: 6,
    step: 1,
    x: 0,
    boundary: 0,
    dir: "right" as string,
    closed: false,
    showInequality: true,
    lock: false as boolean | string[],
  });
  const [q] = useState<Inequality>(() => {
    const r = parseInequality(p.inequality);
    if (r && solveInequality(r)) return r;
    if (process.env.NODE_ENV !== "production") console.warn(`[InequalitySolutionRay] inequality "${p.inequality}"을(를) 쓸 수 없어요. 기본값을 써요.`);
    return DEFAULT;
  });
  const min = Math.min(p.min, p.max - 1);
  const max = Math.max(p.max, p.min + 1);
  const step = p.step > 0 ? p.step : 1;
  const snap = (v: number) => cleanFloat(clamp(roundTo(v, step), min, max));
  const mode = p.mode === "mark" ? "mark" : "test";
  const locked = (k: string) => isLocked(p.lock, k);

  const [x, setX] = useState(() => snap(p.x));
  const [tested, setTested] = useState<number[]>(() => [snap(p.x)]);
  const [boundary, setBoundary] = useState(() => snap(p.boundary));
  const [dir, setDir] = useState<"left" | "right">(p.dir === "left" ? "left" : "right");
  const [closed, setClosed] = useState(p.closed);

  const truthAt = (v: number) => holds(q.a * v + q.b, q.c * v + q.d, q.rel);
  const truth = truthAt(x);
  const sol = solveInequality(q)!;
  const correct = Math.abs(boundary - sol.boundary) < 1e-9 && dir === sol.dir && closed === sol.closed;
  const trueCount = tested.filter(truthAt).length;

  useReportState(
    onState,
    mode === "test"
      ? { mode, x, truth, tested, trueCount, falseCount: tested.length - trueCount }
      : { mode, boundary, dir, closed, correct },
  );

  const moveX = (v: number) => {
    setX(v);
    setTested((t) => (t.includes(v) ? t : [...t, v].sort((m, n) => m - n)));
  };
  const span = max - min;
  const majorStep = span > 30 ? 5 : 1;
  const sub = step < 1 ? Math.round(1 / step) : 1;
  const title = <Tex>{ineqTex(q)}</Tex>;

  if (mode === "test") {
    const lv = cleanFloat(q.a * x + q.b), rv = cleanFloat(q.c * x + q.d);
    return (
      <WidgetFrame
        title={title}
        hint="점을 끌어 x에 여러 수를 넣어 보세요"
        readout={
          <>
            <Readout label="좌변">
              <Tex>{subTex(q.a, q.b, x)}</Tex>
            </Readout>
            <Readout label="우변">
              <Tex>{subTex(q.c, q.d, x)}</Tex>
            </Readout>
            <Readout tone={truth ? "good" : "bad"} emphasis>
              <Tex>{`${texFrac(lv)} ${REL_TEX[q.rel]} ${texFrac(rv)}`}</Tex> {truth ? "참" : "거짓"}
            </Readout>
            <Readout label="넣어 본 수">
              참 {trueCount}개 · 거짓 {tested.length - trueCount}개
            </Readout>
          </>
        }
      >
        <NumberLine min={min} max={max} step={majorStep} subdivisions={majorStep === 1 ? sub : 5} above={70} below={60} label={`${min}부터 ${max}까지의 수직선`}>
          <Trail values={tested} truthAt={truthAt} />
          <NumberLinePoint
            value={x}
            onChange={locked("x") ? undefined : moveX}
            label="x에 넣을 수"
            step={step}
            tone={truth ? "good" : "bad"}
            showValue={(v) => `x = ${fmtFrac(v)}`}
          />
        </NumberLine>
      </WidgetFrame>
    );
  }

  const markTex = `x ${REL_TEX[(dir === "left" ? (closed ? "<=" : "<") : closed ? ">=" : ">") as IneqRel]} ${texFrac(boundary)}`;
  return (
    <WidgetFrame
      title={p.showInequality ? title : undefined}
      hint="경계의 점을 끌고, 방향과 ●/○를 골라 보세요"
      readout={
        <>
          <Readout label="수직선이 나타내는 범위" tone="algebra">
            <Tex>{markTex}</Tex>
          </Readout>
          {p.showInequality && correct && (
            <Readout tone="good" emphasis>
              부등식의 해와 꼭 맞아요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!locked("dir") && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">색칠할 쪽</span>
              <Segmented
                label="색칠할 방향"
                value={dir}
                onChange={setDir}
                tone="algebra"
                options={[
                  { value: "left", label: "← 작은 쪽", ariaLabel: "경계보다 작은 쪽" },
                  { value: "right", label: "큰 쪽 →", ariaLabel: "경계보다 큰 쪽" },
                ]}
              />
            </div>
          )}
          {!locked("closed") && <Toggle label={closed ? "경계의 수 포함(●)" : "경계의 수 빼기(○)"} checked={closed} onChange={setClosed} tone="algebra" />}
        </>
      }
    >
      <NumberLine min={min} max={max} step={majorStep} subdivisions={majorStep === 1 ? sub : 5} above={62} label={`${min}부터 ${max}까지의 수직선`}>
        <NumberLineInterval
          from={dir === "left" ? -Infinity : boundary}
          to={dir === "left" ? boundary : Infinity}
          includeFrom={closed}
          includeTo={closed}
          tone="algebra"
          lift={24}
        />
        <Stem at={boundary} />
        <NumberLinePoint
          value={boundary}
          onChange={locked("boundary") ? undefined : (v) => setBoundary(snap(v))}
          label="경계의 수"
          step={step}
          tone="algebra"
          showValue={false}
        />
      </NumberLine>
    </WidgetFrame>
  );
}

/** 넣어 본 수의 흔적: 참은 채운 초록 점, 거짓은 빈 점 */
function Trail({ values, truthAt }: { values: number[]; truthAt: (v: number) => boolean }) {
  const s = useStage();
  const y = s.sy(0) + 46;
  return (
    <g aria-hidden="true" pointerEvents="none">
      {values.map((v) =>
        truthAt(v) ? (
          <circle key={v} cx={s.sx(v)} cy={y} r={5.5} className="fill-good" />
        ) : (
          <path key={v} d={`M${s.sx(v) - 4} ${y - 4}l8 8m0 -8l-8 8`} className="stroke-bad" strokeWidth={2} strokeLinecap="round" />
        ),
      )}
    </g>
  );
}

/** 경계의 점과 위로 띄운 범위 막대를 잇는 가는 선 */
function Stem({ at }: { at: number }) {
  const s = useStage();
  return <path d={`M${s.sx(at)} ${s.sy(0)}V${s.sy(24)}`} className="stroke-strand-algebra" strokeWidth={1.5} pointerEvents="none" aria-hidden="true" />;
}
