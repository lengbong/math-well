"use client";
/**
 * 수직선 위의 두 진리집합 막대.
 * 위 보라 막대 = 조건 p의 진리집합 P, 아래 파란 막대 = 조건 q의 진리집합 Q. 파란 막대는 수직선까지 옅은 그림자를 드리운다.
 * 보라 막대가 파란 그림자 안에 다 들어가면 P ⊂ Q, 곧 p → q가 참이다. 삐져나온 부분은 빨갛게(반례) 칠한다.
 * 끝점을 끌어 범위를 바꾼다. show="ns"면 필요조건·충분조건으로 읽어 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Readout,
  Stage,
  Tex,
  WidgetFrame,
  arrowHead,
  fmtNum,
  isLocked,
  onHorizontal,
  texNum,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "진리집합 막대",
  description: "두 조건을 만족하는 수를 수직선 위 막대로 그려요. 보라 막대가 파란 그림자 안에 다 들어가면 무엇을 알 수 있을까요?",
  strand: "algebra",
  lab: true,
};

/** gt: x>a, ge: x≥a, lt: x<a, le: x≤a, cc: a≤x≤b, oo: a<x<b, co: a≤x<b, oc: a<x≤b, eq: x=a, pts: 몇 개의 수 */
export type SetLogicCondKind = "gt" | "ge" | "lt" | "le" | "cc" | "oo" | "co" | "oc" | "eq" | "pts";
export interface SetLogicCond {
  kind: SetLogicCondKind;
  a?: number;
  b?: number;
  pts?: number[];
  /** 보일 식(없으면 자동). 예: "x^2 = 1" */
  tex?: string;
}

export type SetLogicIntervalNestParams = {
  p?: SetLogicCond;
  q?: SetLogicCond;
  /** 수직선 범위 */
  min?: number;
  max?: number;
  /** 끝점 한 걸음 */
  step?: number;
  /** "prop"(참·거짓과 반례) | "ns"(필요·충분조건) */
  show?: string;
  /** p와 q 맞바꾸기(역) 단추 */
  swap?: boolean;
  /** "p" | "q" | "pa" | "pb" | "qa" | "qb" */
  lock?: boolean | string[];
};

export interface SetLogicIntervalNestState {
  p: SetLogicCond;
  q: SetLogicCond;
  /** P ⊂ Q (p ⇒ q) */
  pSubQ: boolean;
  /** Q ⊂ P (q ⇒ p) */
  qSubP: boolean;
  /** p → q의 반례 하나(없으면 null) */
  counter: number | null;
}

/* ───────── 구간 계산 ───────── */

interface Iv {
  lo: number;
  loIn: boolean;
  hi: number;
  hiIn: boolean;
}
const nonEmpty = (I: Iv) => I.lo < I.hi || (I.lo === I.hi && I.loIn && I.hiIn);

export function condIntervals(c: SetLogicCond): Iv[] {
  const a = c.a ?? 0;
  const b = Math.max(c.b ?? a, a);
  const I = Infinity;
  switch (c.kind) {
    case "gt":
      return [{ lo: a, loIn: false, hi: I, hiIn: false }];
    case "ge":
      return [{ lo: a, loIn: true, hi: I, hiIn: false }];
    case "lt":
      return [{ lo: -I, loIn: false, hi: a, hiIn: false }];
    case "le":
      return [{ lo: -I, loIn: false, hi: a, hiIn: true }];
    case "cc":
      return [{ lo: a, loIn: true, hi: b, hiIn: true }];
    case "oo":
      return [{ lo: a, loIn: false, hi: b, hiIn: false }].filter(nonEmpty);
    case "co":
      return [{ lo: a, loIn: true, hi: b, hiIn: false }].filter(nonEmpty);
    case "oc":
      return [{ lo: a, loIn: false, hi: b, hiIn: true }].filter(nonEmpty);
    case "eq":
      return [{ lo: a, loIn: true, hi: a, hiIn: true }];
    case "pts":
      return [...new Set(c.pts ?? [])].sort((x, y) => x - y).map((v) => ({ lo: v, loIn: true, hi: v, hiIn: true }));
  }
}

function intersect(I: Iv, J: Iv): Iv | null {
  const lo = Math.max(I.lo, J.lo);
  const loIn = I.lo === J.lo ? I.loIn && J.loIn : lo === I.lo ? I.loIn : J.loIn;
  const hi = Math.min(I.hi, J.hi);
  const hiIn = I.hi === J.hi ? I.hiIn && J.hiIn : hi === I.hi ? I.hiIn : J.hiIn;
  const K = { lo, loIn, hi, hiIn };
  return nonEmpty(K) ? K : null;
}

/** 겹치지 않게 정렬된 구간들의 여집합 */
function complement(list: Iv[]): Iv[] {
  const out: Iv[] = [];
  let lo = -Infinity;
  let loIn = false;
  for (const I of [...list].sort((x, y) => x.lo - y.lo)) {
    const g = { lo, loIn, hi: I.lo, hiIn: !I.loIn };
    if (nonEmpty(g)) out.push(g);
    lo = I.hi;
    loIn = !I.hiIn;
  }
  const last = { lo, loIn, hi: Infinity, hiIn: false };
  if (nonEmpty(last)) out.push(last);
  return out;
}

/** P − Q */
export function minus(P: Iv[], Q: Iv[]): Iv[] {
  const Qc = complement(Q);
  const out: Iv[] = [];
  for (const I of P) for (const J of Qc) {
    const K = intersect(I, J);
    if (K) out.push(K);
  }
  return out;
}

/** 반례로 보여 줄 '보기 좋은' 수 하나 */
function sampleOf(I: Iv): number {
  if (I.lo === I.hi) return I.lo;
  const inside = (v: number) => (v > I.lo || (v === I.lo && I.loIn)) && (v < I.hi || (v === I.hi && I.hiIn));
  // 경계 가까운 정수부터
  if (I.lo > -Infinity) {
    for (let k = Math.ceil(I.lo); k <= Math.min(I.hi, I.lo + 50); k++) if (inside(k)) return k;
  } else if (I.hi < Infinity) {
    for (let k = Math.floor(I.hi); k >= I.hi - 50; k--) if (inside(k)) return k;
  } else return 0;
  if (I.lo > -Infinity && I.hi < Infinity) return (I.lo + I.hi) / 2;
  return I.lo > -Infinity ? I.lo + 0.5 : I.hi - 0.5;
}

export function condTex(c: SetLogicCond): string {
  if (c.tex) return c.tex;
  const a = texNum(c.a ?? 0);
  const b = texNum(Math.max(c.b ?? c.a ?? 0, c.a ?? 0));
  switch (c.kind) {
    case "gt":
      return `x > ${a}`;
    case "ge":
      return `x \\ge ${a}`;
    case "lt":
      return `x < ${a}`;
    case "le":
      return `x \\le ${a}`;
    case "cc":
      return `${a} \\le x \\le ${b}`;
    case "oo":
      return `${a} < x < ${b}`;
    case "co":
      return `${a} \\le x < ${b}`;
    case "oc":
      return `${a} < x \\le ${b}`;
    case "eq":
      return `x = ${a}`;
    case "pts":
      return `x \\in \\{${(c.pts ?? []).map((v) => texNum(v)).join(", ")}\\}`;
  }
}

const twoEnds = (k: SetLogicCondKind) => k === "cc" || k === "oo" || k === "co" || k === "oc";

/* ───────── 그리기 ───────── */

const Y_P = 1.8;
const Y_Q = 0.9;
const BAND_TOP = 2.25;

function Bars({ P, Q, bad, sample }: { P: Iv[]; Q: Iv[]; bad: Iv[]; sample: number | null }) {
  const s = useStage();
  const L = s.xMin;
  const R = s.xMax;
  const clampX = (v: number) => Math.max(L, Math.min(R, v));
  const bar = (list: Iv[], y: number, cls: string, w: number, key: string, arrows = true) =>
    list.map((I, i) => {
      const x1 = s.sx(clampX(I.lo));
      const x2 = s.sx(clampX(I.hi));
      const py = s.sy(y);
      const head = (toRight: boolean) => {
        const tip: [number, number] = [toRight ? s.sx(R) + 2 : s.sx(L) - 2, py];
        return <path d={arrowHead(tip, toRight ? 1 : -1, 0, 14)} className={cls.replace("stroke-", "fill-")} />;
      };
      return (
        <g key={`${key}${i}`} pointerEvents="none">
          {I.lo === I.hi ? null : <line x1={x1} y1={py} x2={x2} y2={py} className={cls} strokeWidth={w} strokeLinecap="butt" />}
          {arrows && I.hi === Infinity && head(true)}
          {arrows && I.lo === -Infinity && head(false)}
        </g>
      );
    });
  const ends = (list: Iv[], y: number, tone: Tone) =>
    list.flatMap((I, i) => {
      const out = [];
      const fill = tone === "algebra" ? "fill-strand-algebra stroke-strand-algebra" : "fill-strand-function stroke-strand-function";
      const hollow = tone === "algebra" ? "fill-surface stroke-strand-algebra" : "fill-surface stroke-strand-function";
      if (I.lo > -Infinity && I.lo >= L && I.lo <= R)
        out.push(<circle key={`l${i}`} cx={s.sx(I.lo)} cy={s.sy(y)} r={7} className={I.loIn ? fill : hollow} strokeWidth={3} pointerEvents="none" />);
      if (I.hi < Infinity && I.hi !== I.lo && I.hi >= L && I.hi <= R)
        out.push(<circle key={`h${i}`} cx={s.sx(I.hi)} cy={s.sy(y)} r={7} className={I.hiIn ? fill : hollow} strokeWidth={3} pointerEvents="none" />);
      return out;
    });
  return (
    <g>
      {/* 파란 그림자: Q가 수직선까지 드리운 띠 */}
      {Q.map((I, i) => {
        const x1 = s.sx(clampX(I.lo));
        const x2 = s.sx(clampX(I.hi));
        const w = Math.max(x2 - x1, 6);
        const cx = I.lo === I.hi ? x1 - 3 : x1;
        return <rect key={`band${i}`} x={cx} y={s.sy(BAND_TOP)} width={w} height={s.sy(0) - s.sy(BAND_TOP)} className="fill-strand-function-soft" fillOpacity={0.75} pointerEvents="none" />;
      })}
      {/* 경계의 점선(수직선까지) */}
      {[...P, ...Q].flatMap((I, i) =>
        [I.lo, I.hi]
          .filter((v) => Number.isFinite(v) && v >= L && v <= R)
          .map((v, j) => <line key={`g${i}-${j}`} x1={s.sx(v)} x2={s.sx(v)} y1={s.sy(BAND_TOP)} y2={s.sy(0)} className="stroke-ink-faint" strokeDasharray="3 4" strokeWidth={1} pointerEvents="none" />),
      )}
      {bar(Q, Y_Q, "stroke-strand-function", 9, "q")}
      {bar(P, Y_P, "stroke-strand-algebra", 9, "p")}
      {bar(bad, Y_P, "stroke-bad", 9, "x", false)}
      {ends(Q, Y_Q, "function")}
      {ends(P, Y_P, "algebra")}
      {bad.map((I, i) =>
        I.lo === I.hi ? <circle key={`bp${i}`} cx={s.sx(I.lo)} cy={s.sy(Y_P)} r={7} className="fill-bad stroke-bad" strokeWidth={3} pointerEvents="none" /> : null,
      )}
      <text x={6} y={s.sy(Y_P) - 12} fontSize={14} fontWeight={700} className="fill-strand-algebra">
        P
      </text>
      <text x={6} y={s.sy(Y_Q) - 12} fontSize={14} fontWeight={700} className="fill-strand-function">
        Q
      </text>
      {sample !== null && sample >= L && sample <= R && (
        <g pointerEvents="none">
          <text x={s.sx(sample)} y={s.sy(Y_P) - 14} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-bad">
            반례 {fmtNum(sample)}
          </text>
        </g>
      )}
    </g>
  );
}

export default function SetLogicIntervalNest({ params, onState }: WidgetProps<SetLogicIntervalNestParams, SetLogicIntervalNestState>) {
  const Pm = withDefaults(params, {
    p: { kind: "gt", a: 3 } as SetLogicCond,
    q: { kind: "gt", a: 1 } as SetLogicCond,
    min: -5,
    max: 5,
    step: 1,
    show: "prop",
    swap: false,
    lock: false as boolean | string[],
  });
  const [p, setP] = useState<SetLogicCond>(() => ({ ...Pm.p }));
  const [q, setQ] = useState<SetLogicCond>(() => ({ ...Pm.q }));

  const P = condIntervals(p);
  const Q = condIntervals(q);
  const bad = minus(P, Q);
  const pSubQ = bad.length === 0;
  const qSubP = minus(Q, P).length === 0;
  const counter = bad.length ? sampleOf(bad[0]) : null;
  useReportState(onState, { p, q, pSubQ, qSubP, counter });

  const lockedP = isLocked(Pm.lock, "p");
  const lockedQ = isLocked(Pm.lock, "q");
  const handles = (c: SetLogicCond, set: (c: SetLogicCond) => void, y: number, nm: "p" | "q", tone: Tone, locked: boolean) => {
    if (locked || c.kind === "pts") return null;
    const a = c.a ?? 0;
    const b = Math.max(c.b ?? a, a);
    const out = [];
    const shape = (incl: boolean) => (
      <circle r={8} className={incl ? (tone === "algebra" ? "fill-strand-algebra stroke-strand-algebra" : "fill-strand-function stroke-strand-function") : tone === "algebra" ? "fill-surface stroke-strand-algebra" : "fill-surface stroke-strand-function"} strokeWidth={3} />
    );
    const iv = condIntervals(c)[0];
    if (!isLocked(Pm.lock, `${nm}a`))
      out.push(
        <DragPoint
          key={`${nm}a`}
          x={a}
          y={y}
          label={twoEnds(c.kind) ? `${nm}의 왼쪽 끝` : `${nm}의 경계`}
          snap={[Pm.step, 0]}
          constrain={onHorizontal(y, Pm.min, twoEnds(c.kind) ? b : Pm.max)}
          aria={{ now: a, min: Pm.min, max: twoEnds(c.kind) ? b : Pm.max }}
          valueText={([x]) => fmtNum(x)}
          tone={tone}
          bubble={([x]) => fmtNum(x)}
          onChange={([x]) => set({ ...c, a: x })}
        >
          {shape(iv ? iv.lo === a ? iv.loIn : iv.hiIn : true)}
        </DragPoint>,
      );
    if (twoEnds(c.kind) && !isLocked(Pm.lock, `${nm}b`))
      out.push(
        <DragPoint
          key={`${nm}b`}
          x={b}
          y={y}
          label={`${nm}의 오른쪽 끝`}
          snap={[Pm.step, 0]}
          constrain={onHorizontal(y, a, Pm.max)}
          aria={{ now: b, min: a, max: Pm.max }}
          valueText={([x]) => fmtNum(x)}
          tone={tone}
          bubble={([x]) => fmtNum(x)}
          onChange={([x]) => set({ ...c, b: x })}
        >
          {shape(iv ? iv.hiIn : true)}
        </DragPoint>,
      );
    return out;
  };

  const verdict = (() => {
    if (Pm.show === "ns") {
      if (pSubQ && qSubP) return { tone: "good" as Tone, text: "p는 q이기 위한 필요충분조건 (P = Q)" };
      if (pSubQ) return { tone: "good" as Tone, text: "p는 q이기 위한 충분조건, q는 p이기 위한 필요조건" };
      if (qSubP) return { tone: "good" as Tone, text: "p는 q이기 위한 필요조건, q는 p이기 위한 충분조건" };
      return { tone: "soft" as Tone, text: "어느 쪽으로도 포함되지 않아요" };
    }
    return null;
  })();

  return (
    <WidgetFrame
      hint={lockedP && lockedQ ? "막대를 살펴보세요" : "끝점을 끌거나, 누른 뒤 ←/→ 키로 옮겨 보세요"}
      readout={
        <>
          <Readout label={<span className="text-strand-algebra">p</span>}>
            <Tex>{condTex(p)}</Tex>
          </Readout>
          <Readout label={<span className="text-strand-function">q</span>}>
            <Tex>{condTex(q)}</Tex>
          </Readout>
          {Pm.show === "ns" ? (
            <>
              <Readout label={<Tex>{"p \\Rightarrow q"}</Tex>} tone={pSubQ ? "good" : "bad"} emphasis>
                {pSubQ ? "○" : "×"}
              </Readout>
              <Readout label={<Tex>{"q \\Rightarrow p"}</Tex>} tone={qSubP ? "good" : "bad"} emphasis>
                {qSubP ? "○" : "×"}
              </Readout>
              {verdict && (
                <Readout tone={verdict.tone} emphasis>
                  {verdict.text}
                </Readout>
              )}
            </>
          ) : pSubQ ? (
            <Readout label={<Tex>{"p \\to q"}</Tex>} tone="good" emphasis>
              참 <Tex>{"(P \\subset Q)"}</Tex>
            </Readout>
          ) : (
            <Readout label={<Tex>{"p \\to q"}</Tex>} tone="bad" emphasis>
              거짓 · 반례 <Tex>{`x = ${texNum(counter ?? 0)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        Pm.swap ? (
          <KitButton
            onClick={() => {
              setP(q);
              setQ(p);
            }}
          >
            ⇄ p와 q 맞바꾸기
          </KitButton>
        ) : undefined
      }
    >
      <Stage
        xMin={Pm.min - 0.6}
        xMax={Pm.max + 0.6}
        yMin={-0.75}
        yMax={2.75}
        height={210}
        axes={{ show: "x", step: 1, zero: "x", origin: false, xLabel: "" }}
        label={`p: ${condTex(p)}, q: ${condTex(q)}의 진리집합 막대`}
      >
        <Bars P={P} Q={Q} bad={bad} sample={Pm.show === "ns" ? null : counter} />
        {handles(q, setQ, Y_Q, "q", "function", lockedQ)}
        {handles(p, setP, Y_P, "p", "algebra", lockedP)}
      </Stage>
      <p className="px-2 pb-1 text-center text-xs text-ink-soft">
        <span className="font-semibold text-strand-algebra">보라 막대 P</span>가 <span className="font-semibold text-strand-function">파란 그림자 Q</span> 안에 다 들어가면 <Tex>{"P \\subset Q"}</Tex>
        {bad.length > 0 && <span className="ml-1 text-bad">· 빨간 부분 = 반례</span>}
      </p>
    </WidgetFrame>
  );
}
