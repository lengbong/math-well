"use client";
/**
 * 연립부등식 겹치기 수직선(고1 연립일차부등식).
 * 부등식 하나 = 수직선 위 한 층(파랑·분홍·금색 띠). 띠가 모두 겹치는 기둥(초록)이 연립부등식의 해다.
 * 점 P를 끌면 층마다 불(✓/✗)이 켜지고, "모든 불이 켜지는 곳 = 공통 범위"를 손으로 확인한다.
 * abs 모드: |x − c| 와 r 을 비교한다. 가운데 c에서 P까지의 거리를 화살표로 보여 준다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  JumpArrow,
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  Readout,
  Segmented,
  Stepper,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  roundTo,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "연립부등식 겹치기",
  description: "부등식마다 수직선 위에 띠를 그리고, 모든 띠가 겹치는 곳을 점을 움직이며 찾아요. 절댓값 부등식은 거리로 봐요.",
  strand: "algebra",
  lab: true,
};

type Op = "<" | "<=" | ">" | ">=";
const OPS: Op[] = ["<", "<=", ">", ">="];
const isOp = (o: unknown): o is Op => typeof o === "string" && (OPS as string[]).includes(o);

export type IneqItem = {
  /** x op v (예: { op: ">", v: 2 } = x > 2) */
  op: string;
  v: number;
  /** 원래 부등식(KaTeX). 예: "2x - 1 > 3". 없으면 정리한 꼴만 */
  tex?: string;
  /** 경계가 문자일 때 이름(예: "k") */
  name?: string;
};

export type IneqSystemOverlapLineParams = {
  ineqs?: IneqItem[];
  /** 경계를 바꿀 수 있는 부등식 번호(0부터) */
  edit?: number[];
  /** 방향(부등호)을 바꿀 수 있는 부등식 번호 */
  editOp?: number[];
  /** 경계 범위와 간격 */
  vMin?: number;
  vMax?: number;
  vStep?: number;
  min?: number;
  max?: number;
  /** 점 P 보이기, 처음 자리, 간격 */
  probe?: boolean;
  p?: number;
  pStep?: number;
  /** 공통 범위 기둥 보이기. 기본 true */
  overlap?: boolean;
  /** 정수해 점 보이기 / 켜고 끄는 스위치 보이기 */
  showInts?: boolean;
  intToggle?: boolean;
  /** 절댓값 모드: |x − center| op r */
  abs?: { center: number; r: number; op: string };
  /** abs 모드에서 c, r, 부등호를 바꿀 수 있게 */
  absEdit?: boolean;
};

export interface IneqSystemOverlapLineState {
  mode: "system" | "abs";
  ineqs: { op: Op; v: number }[];
  p: number | null;
  /** 부등식마다 P가 만족하는지 */
  sat: boolean[];
  /** P가 모두 만족하는지 */
  all: boolean;
  /** 공통 범위(무한대는 null) */
  lo: number | null;
  loInc: boolean;
  hi: number | null;
  hiInc: boolean;
  empty: boolean;
  /** 해가 한 점뿐 */
  single: boolean;
  /** 정수해 개수(무한히 많으면 -1) */
  intCount: number;
  /** abs 모드 */
  center?: number;
  r?: number;
  absOp?: Op;
}

const LANE_TONES: Tone[] = ["function", "data", "gold"];
const CIRCLED = ["①", "②", "③"];
const texOp = (o: Op) => (o === "<" ? "<" : o === "<=" ? "\\le" : o === ">" ? ">" : "\\ge");
const test = (x: number, o: Op, v: number) => (o === "<" ? x < v : o === "<=" ? x <= v : o === ">" ? x > v : x >= v);
const tnum = (v: number) => (v < 0 ? `-${fmtNum(-v)}` : fmtNum(v));

/** 공통 범위 계산 */
function overlapOf(list: { op: Op; v: number }[]) {
  let lo = -Infinity,
    loInc = false,
    hi = Infinity,
    hiInc = false;
  for (const { op, v } of list) {
    if (op === ">" || op === ">=") {
      const inc = op === ">=";
      if (v > lo) {
        lo = v;
        loInc = inc;
      } else if (v === lo) loInc = loInc && inc;
    } else {
      const inc = op === "<=";
      if (v < hi) {
        hi = v;
        hiInc = inc;
      } else if (v === hi) hiInc = hiInc && inc;
    }
  }
  const empty = lo > hi || (lo === hi && !(loInc && hiInc));
  const single = !empty && lo === hi;
  let intCount = 0;
  if (!empty) {
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) intCount = -1;
    else {
      const a = loInc ? Math.ceil(lo) : Math.floor(lo) + 1;
      const b = hiInc ? Math.floor(hi) : Math.ceil(hi) - 1;
      intCount = Math.max(0, b - a + 1);
    }
  }
  return { lo, loInc, hi, hiInc, empty, single, intCount };
}

function rangeTex(o: ReturnType<typeof overlapOf>): string {
  if (o.empty) return "\\text{해가 없어요}";
  if (o.single) return `x = ${tnum(o.lo)}`;
  const L = Number.isFinite(o.lo) ? `${tnum(o.lo)} ${o.loInc ? "\\le" : "<"} ` : "";
  const R = Number.isFinite(o.hi) ? ` ${o.hiInc ? "\\le" : "<"} ${tnum(o.hi)}` : "";
  if (!L && !R) return "\\text{모든 실수}";
  return `${L}x${R}`;
}

export default function IneqSystemOverlapLine({ params, onState }: WidgetProps<IneqSystemOverlapLineParams, IneqSystemOverlapLineState>) {
  const p = withDefaults(params, {
    ineqs: [
      { op: ">", v: 2 },
      { op: "<=", v: 5 },
    ] as IneqItem[],
    edit: [] as number[],
    editOp: [] as number[],
    vMin: -3,
    vMax: 8,
    vStep: 1,
    min: -3,
    max: 8,
    probe: true,
    p: 0,
    pStep: 0.5,
    overlap: true,
    showInts: false,
    intToggle: false,
    abs: undefined as { center: number; r: number; op: string } | undefined,
    absEdit: false,
  });
  const absMode = !!p.abs && typeof p.abs.center === "number" && typeof p.abs.r === "number";
  const base = (Array.isArray(p.ineqs) ? p.ineqs : []).slice(0, 3).map((q) => ({ op: (isOp(q.op) ? q.op : "<") as Op, v: Number(q.v) || 0 }));
  const [list, setList] = useState(base);
  const [P, setP] = useState(() => clamp(p.p, p.min, p.max));
  const [ints, setInts] = useState(p.showInts);
  const [ac, setAc] = useState(absMode ? p.abs!.center : 0);
  const [ar, setAr] = useState(absMode ? Math.max(0, p.abs!.r) : 1);
  const [aop, setAop] = useState<Op>(absMode && isOp(p.abs!.op) ? (p.abs!.op as Op) : "<");

  // abs 모드는 |x − c| < r ⇔ c − r < x < c + r, |x − c| > r ⇔ x < c − r 또는 x > c + r
  const absInside = aop === "<" || aop === "<=";
  const absInc = aop === "<=" || aop === ">=";

  const ov = overlapOf(list);
  const sat = absMode ? [test(Math.abs(P - ac), aop, ar)] : list.map((q) => test(P, q.op, q.v));
  const all = p.probe && sat.every(Boolean);

  let absInts = 0;
  if (absMode) {
    if (absInside) {
      const o = overlapOf([
        { op: absInc ? ">=" : ">", v: ac - ar },
        { op: absInc ? "<=" : "<", v: ac + ar },
      ]);
      absInts = o.intCount;
    } else absInts = -1;
  }

  const state: IneqSystemOverlapLineState = absMode
    ? {
        mode: "abs",
        ineqs: [],
        p: p.probe ? P : null,
        sat,
        all,
        lo: absInside ? ac - ar : null,
        loInc: absInc,
        hi: absInside ? ac + ar : null,
        hiInc: absInc,
        empty: absInside && (ar < 0 || (ar === 0 && !absInc)),
        single: absInside && ar === 0 && absInc,
        intCount: absInts,
        center: ac,
        r: ar,
        absOp: aop,
      }
    : {
        mode: "system",
        ineqs: list,
        p: p.probe ? P : null,
        sat,
        all,
        lo: Number.isFinite(ov.lo) ? ov.lo : null,
        loInc: ov.loInc,
        hi: Number.isFinite(ov.hi) ? ov.hi : null,
        hiInc: ov.hiInc,
        empty: ov.empty,
        single: ov.single,
        intCount: ov.intCount,
      };
  useReportState(onState, state);

  const lanes = absMode ? 1 : list.length;
  const LANE = 26;
  const above = 34 + lanes * LANE + (p.probe ? 22 : 0) + (absMode ? 26 : 0);

  /* ───────── 값 표시줄 ───────── */
  const items: ReactNode[] = absMode
    ? [
        <Readout key="abs" label="조건" tone="function">
          <Tex>{`|x - ${tnum(ac)}| ${texOp(aop)} ${tnum(ar)}`}</Tex>
        </Readout>,
        ...(p.probe
          ? [
              <Readout key="dist" label="가운데에서 P까지 거리">
                <span className={`font-semibold ${sat[0] ? "text-good" : "text-bad"}`}>
                  {`|${fmtNum(P)} − ${fmtNum(ac)}| = ${fmtNum(Math.abs(P - ac))} ${sat[0] ? "✓" : "✗"}`}
                </span>
              </Readout>,
            ]
          : []),
      ]
    : list.map((q, i) => {
        const src = p.ineqs[i];
        const t = toneOf(LANE_TONES[i]);
        const named = src?.name ? `x ${texOp(q.op)} ${src.name}` : null;
        return (
          <Readout key={i}>
            <span className={`mr-1 font-bold ${t.text}`}>{CIRCLED[i]}</span>
            {src?.tex && (
              <>
                <Tex>{src.tex}</Tex>
                <span className="mx-1 text-ink-faint">→</span>
              </>
            )}
            <span className={`font-semibold ${t.text}`}>
              <Tex>{named ? `${named}\\ (${src!.name} = ${tnum(q.v)})` : `x ${texOp(q.op)} ${tnum(q.v)}`}</Tex>
            </span>
            {p.probe && <span className={`ml-2 font-bold ${sat[i] ? "text-good" : "text-bad"}`}>{sat[i] ? "✓" : "✗"}</span>}
          </Readout>
        );
      });

  const solTex = absMode
    ? absInside
      ? state.empty
        ? "\\text{해가 없어요}"
        : state.single
          ? `x = ${tnum(ac)}`
          : `${tnum(ac - ar)} ${absInc ? "\\le" : "<"} x ${absInc ? "\\le" : "<"} ${tnum(ac + ar)}`
      : `x ${absInc ? "\\le" : "<"} ${tnum(ac - ar)}\\ \\text{또는}\\ x ${absInc ? "\\ge" : ">"} ${tnum(ac + ar)}`
    : rangeTex(ov);

  const intText = state.intCount < 0 ? "끝없이 많아요" : `${state.intCount}개`;

  const readout = (
    <>
      {items}
      <Readout label={absMode ? "해" : "공통 범위"} tone="good" emphasis>
        <Tex>{solTex}</Tex>
      </Readout>
      {p.probe && (
        <Readout tone={all ? "good" : "bad"}>
          {all ? "P는 모든 조건을 만족해요" : absMode ? "P는 조건을 만족하지 않아요" : "P에서 꺼진 불이 있어요"}
        </Readout>
      )}
      {ints && <Readout label="정수해">{intText}</Readout>}
    </>
  );

  /* ───────── 컨트롤 ───────── */
  const setAt = (i: number, patch: Partial<{ op: Op; v: number }>) => setList(list.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  const opOptions = [
    { value: "<" as Op, label: "<" },
    { value: "<=" as Op, label: "≤" },
    { value: ">" as Op, label: ">" },
    { value: ">=" as Op, label: "≥" },
  ];
  const controls: ReactNode[] = [];
  if (!absMode) {
    list.forEach((q, i) => {
      const src = p.ineqs[i];
      if (p.edit.includes(i))
        controls.push(
          <Stepper
            key={`v${i}`}
            label={src?.name ? `${CIRCLED[i]}의 ${src.name}` : `${CIRCLED[i]}의 경계`}
            value={q.v}
            onChange={(v) => setAt(i, { v: cleanFloat(roundTo(v, p.vStep)) })}
            min={p.vMin}
            max={p.vMax}
            step={p.vStep}
            tone={LANE_TONES[i]}
            format={(v) => (v < 0 ? `−${fmtNum(-v)}` : fmtNum(v))}
          />,
        );
      if (p.editOp.includes(i))
        controls.push(<Segmented key={`o${i}`} label={`${CIRCLED[i]}의 부등호`} value={q.op} onChange={(v) => setAt(i, { op: v })} options={opOptions} tone={LANE_TONES[i]} />);
    });
  } else if (p.absEdit) {
    controls.push(<Stepper key="c" label="가운데 c" value={ac} onChange={setAc} min={p.vMin} max={p.vMax} step={p.vStep} tone="brand" />);
    controls.push(<Stepper key="r" label="거리 r" value={ar} onChange={setAr} min={0} max={p.vMax - p.vMin} step={p.vStep} tone="function" />);
    controls.push(<Segmented key="o" label="부등호" value={aop} onChange={setAop} options={opOptions} tone="function" />);
  }
  if (p.intToggle) controls.push(<Toggle key="ints" label="정수해 보이기" checked={ints} onChange={setInts} tone="gold" />);

  return (
    <WidgetFrame
      hint={absMode ? "점 P를 끌어 가운데에서의 거리를 재 보세요" : p.probe ? "점 P를 끌어 불이 모두 켜지는 곳을 찾아보세요" : "띠가 모두 겹치는 곳을 찾아보세요"}
      readout={readout}
      controls={controls.length ? controls : undefined}
    >
      <NumberLine min={p.min} max={p.max} step={1} above={above} below={absMode && p.probe ? 72 : undefined} label={`${p.min}부터 ${p.max}까지의 수직선`}>
        {absMode ? (
          <AbsLayer c={ac} r={ar} inside={absInside} inc={absInc} lift={30} min={p.min} max={p.max} />
        ) : (
          <>
            {p.overlap && !ov.empty && <OverlapColumn lo={ov.lo} hi={ov.hi} top={30 + (lanes - 1) * LANE + 10} />}
            {list.map((q, i) => (
              <Lane key={i} i={i} op={q.op} v={q.v} lift={30 + i * LANE} />
            ))}
            {p.overlap && !ov.empty && !ov.single && (
              <NumberLineInterval from={ov.lo} to={ov.hi} includeFrom={ov.loInc} includeTo={ov.hiInc} tone="good" lift={0} />
            )}
            {p.overlap && ov.single && <NumberLinePoint value={ov.lo} label="공통 범위의 한 점" tone="good" showValue={false} />}
          </>
        )}
        {ints && <IntDots state={state} min={p.min} max={p.max} />}
        {absMode && p.probe && Math.abs(P - ac) > 0 && <JumpArrow from={ac} to={P} tone={sat[0] ? "good" : "bad"} side="below" label={`거리 ${fmtNum(Math.abs(P - ac))}`} />}
        {p.probe && <NumberLinePoint value={P} onChange={setP} label="점 P" step={p.pStep} tone="ink" name="P" />}
      </NumberLine>
    </WidgetFrame>
  );
}

/** 한 층: 경계에서 올라온 세로선 + 띠 + 번호 */
function Lane({ i, op, v, lift }: { i: number; op: Op; v: number; lift: number }) {
  const s = useStage();
  const t = toneOf(LANE_TONES[i]);
  const right = op === ">" || op === ">=";
  const inc = op === ">=" || op === "<=";
  const x = s.sx(v);
  const inView = v >= s.xMin && v <= s.xMax;
  const labelX = right ? Math.min(s.plot.right - 4, Math.max(x, s.plot.left) + 18) : Math.max(s.plot.left + 4, Math.min(x, s.plot.right) - 18);
  return (
    <>
      {inView && <line x1={x} y1={s.sy(0)} x2={x} y2={s.sy(lift)} className={t.stroke} strokeWidth={1.5} strokeDasharray="3 3" pointerEvents="none" />}
      <NumberLineInterval from={right ? v : -Infinity} to={right ? Infinity : v} includeFrom={inc} includeTo={inc} tone={LANE_TONES[i]} lift={lift} />
      <text x={labelX} y={s.sy(lift) - 8} textAnchor={right ? "start" : "end"} fontSize={13} fontWeight={700} className={t.fill} pointerEvents="none">
        {CIRCLED[i]}
      </text>
    </>
  );
}

/** 모든 띠가 겹치는 기둥(옅은 초록) */
function OverlapColumn({ lo, hi, top }: { lo: number; hi: number; top: number }) {
  const s = useStage();
  const L = s.plot.left - 14,
    R = s.plot.right + 14;
  const a = Number.isFinite(lo) ? s.sx(lo) : L;
  const b = Number.isFinite(hi) ? s.sx(hi) : R;
  const y1 = s.sy(top);
  const y0 = s.sy(0);
  const w = Math.max(b - a, 0);
  return <rect x={a} y={y1} width={w === 0 ? 3 : w} height={y0 - y1} className="fill-good-soft" opacity={0.8} pointerEvents="none" />;
}

function AbsLayer({ c, r, inside, inc, lift, min, max }: { c: number; r: number; inside: boolean; inc: boolean; lift: number; min: number; max: number }) {
  const s = useStage();
  const xc = s.sx(c);
  const xl = s.sx(c - r);
  const xr = s.sx(c + r);
  const y = s.sy(lift);
  return (
    <>
      {inside ? (
        r > 0 || inc ? (
          <>
            <rect x={xl} y={y} width={Math.max(xr - xl, 3)} height={s.sy(0) - y} className="fill-good-soft" opacity={0.8} pointerEvents="none" />
            <NumberLineInterval from={c - r} to={c + r} includeFrom={inc} includeTo={inc} tone="function" lift={lift} />
            <NumberLineInterval from={c - r} to={c + r} includeFrom={inc} includeTo={inc} tone="good" lift={0} />
          </>
        ) : null
      ) : (
        <>
          <NumberLineInterval from={-Infinity} to={c - r} includeFrom={inc} includeTo={inc} tone="function" lift={lift} />
          <NumberLineInterval from={c + r} to={Infinity} includeFrom={inc} includeTo={inc} tone="function" lift={lift} />
          <NumberLineInterval from={-Infinity} to={c - r} includeFrom={inc} includeTo={inc} tone="good" lift={0} />
          <NumberLineInterval from={c + r} to={Infinity} includeFrom={inc} includeTo={inc} tone="good" lift={0} />
        </>
      )}
      {/* 양쪽 거리 r: 띠 위에 치수선과 숫자 */}
      {r > 0 && (
        <g pointerEvents="none">
          {[c - r, c + r].map((e, i) => {
            const xe = s.sx(e);
            const yy = y - 12;
            return (
              <g key={i}>
                <line x1={xc} y1={yy} x2={xe} y2={yy} className="stroke-strand-function" strokeWidth={1.5} />
                <line x1={xe} y1={yy - 5} x2={xe} y2={yy + 5} className="stroke-strand-function" strokeWidth={1.5} />
                <text x={(xc + xe) / 2} y={yy - 5} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-strand-function">
                  {fmtNum(r)}
                </text>
              </g>
            );
          })}
        </g>
      )}
      {/* 가운데 c */}
      {c >= min && c <= max && (
        <g pointerEvents="none">
          <line x1={xc} y1={s.sy(0)} x2={xc} y2={y - 18} className="stroke-brand" strokeWidth={1.5} strokeDasharray="3 3" />
          <circle cx={xc} cy={s.sy(0)} r={5} className="fill-brand stroke-surface" strokeWidth={1.5} />
          <text x={xc} y={y - 22} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-brand">
            가운데 {fmtNum(c)}
          </text>
        </g>
      )}
    </>
  );
}

/** 정수해 점(금색) */
function IntDots({ state, min, max }: { state: IneqSystemOverlapLineState; min: number; max: number }) {
  const s = useStage();
  const ok = (n: number) => {
    if (state.mode === "abs") {
      const d = Math.abs(n - (state.center ?? 0));
      return test(d, state.absOp ?? "<", state.r ?? 0);
    }
    return state.ineqs.every((q) => test(n, q.op, q.v));
  };
  const out: ReactNode[] = [];
  for (let n = Math.ceil(min); n <= Math.floor(max); n++) {
    if (!ok(n)) continue;
    out.push(<circle key={n} cx={s.sx(n)} cy={s.sy(0)} r={5.5} className="fill-gold stroke-surface" strokeWidth={1.5} pointerEvents="none" />);
  }
  return <>{out}</>;
}
