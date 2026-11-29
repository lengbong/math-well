"use client";
/**
 * 연립부등식의 공통부분 수직선(고1).
 * - test:   x에 수를 넣어 두 부등식이 각각 참인지 가린다. 둘 다 참인 수가 어디에 모이는지 흔적으로 본다.
 * - rays:   부등식마다 해(경계·방향·●/○)를 층을 달리해 그리면, 두 층이 겹치는 곳이 바로 드러난다.
 *           경계를 끌다 보면 겹치는 곳이 구간이 되기도, 한 점이 되기도, 아예 사라지기도 한다.
 * - common: 이미 구해 둔 여러 범위(구간, 반직선, 바깥쪽 두 조각)를 보고 공통부분을 직접 표시한다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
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
  onHorizontal,
  roundTo,
  texFrac,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
} from "@/widgets/kit";
import { REL_TEX, holds, ineqTex, parseInequality, solveInequality, type Inequality } from "@/widgets/InequalitySolutionRay";

export const meta: WidgetMeta = {
  title: "겹치는 범위 찾기",
  description: "두 부등식의 해를 수직선에 층층이 그리고, 겹치는 곳(연립부등식의 해)을 찾아요.",
  strand: "algebra",
  lab: true,
};

/** 수직선 위의 한 조각. 끝이 없으면 ±Infinity */
interface Piece {
  from: number;
  to: number;
  incFrom: boolean;
  incTo: boolean;
}
type Dir = "left" | "right";
interface RayRow {
  boundary: number;
  dir: Dir;
  closed: boolean;
}
/** common 모드의 한 줄: from~to 구간(없는 끝은 null), outside면 그 바깥쪽 두 조각 */
export interface OverlapRowParam {
  /** 줄 이름으로 보일 식(KaTeX). 예: "x^2 - x - 6 < 0" */
  tex?: string;
  from?: number | null;
  to?: number | null;
  closed?: boolean;
  outside?: boolean;
}

/**
 * params
 * - mode: "rays"(기본) | "test" | "common"
 * - first, second: "2x + 1 > 7" 같은 일차부등식 글. test에서는 꼭 있어야 하고,
 *   rays에서는 주면 식을 보이고 줄마다 해와 맞는지 알려 준다(안 주면 자유 탐구).
 * - min, max, step: 수직선 범위와 점이 맞춰지는 간격. 기본 −6, 6, 1
 * - x: test 모드 처음 수. 기본 0
 * - b1, dir1, closed1, b2, dir2, closed2: rays 모드 처음 표시. 기본 −2·right·false, 3·left·false
 * - rows: common 모드의 줄들(1~3개). [{ tex, from, to, closed, outside }]
 * - lo, hi, includeLo, includeHi: common 모드에서 학생이 표시하는 구간의 처음 상태. 기본 −1, 1, false, false
 * - lock: true | ["x", "b1", "dir1", "closed1", "b2", "dir2", "closed2"]
 *
 * onState
 * - test:   { mode, x, t1, t2, both, tested, bothCount }
 * - rays:   { mode, rows: [{ boundary, dir, closed, correct }], overlap: { kind, from, to, includeFrom, includeTo }, correct }
 *           kind: "none" | "point" | "interval" | "ray". correct는 두 식이 주어졌고 두 줄이 모두 해와 맞을 때 true
 * - common: { mode, lo, hi, includeLo, includeHi, correct }
 */
type Params = {
  mode?: "rays" | "test" | "common";
  first?: string;
  second?: string;
  min?: number;
  max?: number;
  step?: number;
  x?: number;
  b1?: number;
  dir1?: Dir;
  closed1?: boolean;
  b2?: number;
  dir2?: Dir;
  closed2?: boolean;
  rows?: OverlapRowParam[];
  lo?: number;
  hi?: number;
  includeLo?: boolean;
  includeHi?: boolean;
  lock?: boolean | string[];
};
export interface OverlapSummary {
  kind: "none" | "point" | "interval" | "ray" | "all";
  from: number | null;
  to: number | null;
  includeFrom: boolean;
  includeTo: boolean;
}
export type InequalityOverlapState =
  | { mode: "test"; x: number; t1: boolean; t2: boolean; both: boolean; tested: number[]; bothCount: number }
  | { mode: "rays"; rows: (RayRow & { correct: boolean })[]; overlap: OverlapSummary; correct: boolean }
  | { mode: "common"; lo: number; hi: number; includeLo: boolean; includeHi: boolean; correct: boolean };

const ROW_TONES: Tone[] = ["algebra", "function", "geometry"];
const LIFTS = [42, 68, 94];
const MARK = ["①", "②", "③"];
const ANSWER_LIFT = 16;

const rayPiece = (r: RayRow): Piece =>
  r.dir === "left" ? { from: -Infinity, to: r.boundary, incFrom: false, incTo: r.closed } : { from: r.boundary, to: Infinity, incFrom: r.closed, incTo: false };

function meet(a: Piece, b: Piece): Piece | null {
  const from = Math.max(a.from, b.from);
  const to = Math.min(a.to, b.to);
  const incFrom = (a.from < from || a.incFrom) && (b.from < from || b.incFrom);
  const incTo = (a.to > to || a.incTo) && (b.to > to || b.incTo);
  if (from > to || (from === to && !(incFrom && incTo))) return null;
  return { from, to, incFrom, incTo };
}
const meetAll = (a: Piece[], b: Piece[]) => a.flatMap((p) => b.map((q) => meet(p, q))).filter((p): p is Piece => !!p);

function pieceTex(p: Piece): string {
  const lo = Number.isFinite(p.from), hi = Number.isFinite(p.to);
  if (!lo && !hi) return "\\text{모든 실수}";
  if (!lo) return `x ${p.incTo ? "\\le" : "<"} ${texFrac(p.to)}`;
  if (!hi) return `x ${p.incFrom ? "\\ge" : ">"} ${texFrac(p.from)}`;
  if (p.from === p.to) return `x = ${texFrac(p.from)}`;
  return `${texFrac(p.from)} ${p.incFrom ? "\\le" : "<"} x ${p.incTo ? "\\le" : "<"} ${texFrac(p.to)}`;
}
const piecesTex = (ps: Piece[]) => ps.map(pieceTex).join("\\ \\text{또는}\\ ");

function summarize(ps: Piece[]): OverlapSummary {
  const p = ps[0];
  if (!p) return { kind: "none", from: null, to: null, includeFrom: false, includeTo: false };
  const lo = Number.isFinite(p.from), hi = Number.isFinite(p.to);
  return {
    kind: !lo && !hi ? "all" : !lo || !hi ? "ray" : p.from === p.to ? "point" : "interval",
    from: lo ? p.from : null,
    to: hi ? p.to : null,
    includeFrom: p.incFrom,
    includeTo: p.incTo,
  };
}

function rowPieces(r: OverlapRowParam): Piece[] {
  const from = typeof r.from === "number" ? r.from : -Infinity;
  const to = typeof r.to === "number" ? r.to : Infinity;
  const c = !!r.closed;
  if (r.outside)
    return [
      { from: -Infinity, to: from, incFrom: false, incTo: c },
      { from: to, to: Infinity, incFrom: c, incTo: false },
    ];
  return [{ from, to, incFrom: c && Number.isFinite(from), incTo: c && Number.isFinite(to) }];
}

const DEFAULT_ROWS: OverlapRowParam[] = [
  { tex: "x > -2", from: -2, to: null },
  { tex: "x \\le 3", from: null, to: 3, closed: true },
];

export default function InequalityOverlapLine({ params, onState }: WidgetProps<Params, InequalityOverlapState>) {
  const p = withDefaults(params, {
    mode: "rays" as string,
    first: "",
    second: "",
    min: -6,
    max: 6,
    step: 1,
    x: 0,
    b1: -2,
    dir1: "right" as string,
    closed1: false,
    b2: 3,
    dir2: "left" as string,
    closed2: false,
    rows: DEFAULT_ROWS as OverlapRowParam[],
    lo: -1,
    hi: 1,
    includeLo: false,
    includeHi: false,
    lock: false as boolean | string[],
  });
  const min = Math.min(p.min, p.max - 2);
  const max = Math.max(p.max, p.min + 2);
  const step = p.step > 0 ? p.step : 1;
  const snap = (v: number) => cleanFloat(clamp(roundTo(v, step), min, max));
  const locked = (k: string) => isLocked(p.lock, k);

  const [qs] = useState<(Inequality | null)[]>(() =>
    [p.first, p.second].map((src) => {
      const r = src ? parseInequality(src) : null;
      if (r && solveInequality(r)) return r;
      if (src && process.env.NODE_ENV !== "production") console.warn(`[InequalityOverlapLine] inequality "${src}"을(를) 쓸 수 없어요.`);
      return null;
    }),
  );
  const given = !!qs[0] && !!qs[1];
  const mode = p.mode === "common" ? "common" : p.mode === "test" && given ? "test" : "rays";

  const [x, setX] = useState(() => snap(p.x));
  const [tested, setTested] = useState<number[]>(() => [snap(p.x)]);
  const [rays, setRays] = useState<RayRow[]>(() => [
    { boundary: snap(p.b1), dir: p.dir1 === "left" ? "left" : "right", closed: p.closed1 },
    { boundary: snap(p.b2), dir: p.dir2 === "right" ? "right" : "left", closed: p.closed2 },
  ]);
  const [lo, setLo] = useState(() => Math.min(snap(p.lo), snap(p.hi) - step));
  const [hi, setHi] = useState(() => snap(p.hi));
  const [incLo, setIncLo] = useState(p.includeLo);
  const [incHi, setIncHi] = useState(p.includeHi);

  /* ── 계산 ── */
  const truthAt = (q: Inequality | null, v: number) => !!q && holds(q.a * v + q.b, q.c * v + q.d, q.rel);
  const bothAt = (v: number) => truthAt(qs[0], v) && truthAt(qs[1], v);
  const sols = qs.map((q) => (q ? solveInequality(q) : null));
  const rayRows = rays.map((r, i) => {
    const s = sols[i];
    return { ...r, correct: !!s && Math.abs(s.boundary - r.boundary) < 1e-9 && s.dir === r.dir && s.closed === r.closed };
  });
  const rayOverlap = meetAll([rayPiece(rays[0])], [rayPiece(rays[1])]);

  const rows = (Array.isArray(p.rows) && p.rows.length ? p.rows : DEFAULT_ROWS).slice(0, 3);
  const rowSets = rows.map(rowPieces);
  const common = rowSets.reduce((acc, s) => meetAll(acc, s), [{ from: -Infinity, to: Infinity, incFrom: false, incTo: false }] as Piece[]);
  const commonCorrect =
    common.length === 1 && Math.abs(common[0].from - lo) < 1e-9 && Math.abs(common[0].to - hi) < 1e-9 && common[0].incFrom === incLo && common[0].incTo === incHi;

  useReportState(
    onState,
    mode === "test"
      ? { mode, x, t1: truthAt(qs[0], x), t2: truthAt(qs[1], x), both: bothAt(x), tested, bothCount: tested.filter(bothAt).length }
      : mode === "rays"
        ? { mode, rows: rayRows, overlap: summarize(rayOverlap), correct: given && rayRows.every((r) => r.correct) }
        : { mode, lo, hi, includeLo: incLo, includeHi: incHi, correct: commonCorrect },
  );

  const span = max - min;
  const majorStep = span > 30 ? 5 : 1;
  const sub = step < 1 ? Math.round(1 / step) : 1;
  const system = given ? <Tex>{`\\begin{cases} ${ineqTex(qs[0]!)} & \\cdots\\ ① \\\\ ${ineqTex(qs[1]!)} & \\cdots\\ ② \\end{cases}`}</Tex> : undefined;
  const lineProps = { min, max, step: majorStep, subdivisions: majorStep === 1 ? sub : 5, label: `${min}부터 ${max}까지의 수직선` };

  /* ── test ── */
  if (mode === "test") {
    const moveX = (v: number) => {
      setX(v);
      setTested((t) => (t.includes(v) ? t : [...t, v].sort((m, n) => m - n)));
    };
    const both = bothAt(x);
    const bothCount = tested.filter(bothAt).length;
    return (
      <WidgetFrame
        title={system}
        hint="점을 끌어 x에 여러 수를 넣어 보세요"
        readout={
          <>
            {qs.map((q, i) => {
              const ok = truthAt(q, x);
              return (
                <Readout key={i} label={MARK[i]} tone={ok ? "good" : "bad"}>
                  <Tex>{`${texFrac(cleanFloat(q!.a * x + q!.b))} ${REL_TEX[q!.rel]} ${texFrac(cleanFloat(q!.c * x + q!.d))}`}</Tex> {ok ? "참" : "거짓"}
                </Readout>
              );
            })}
            <Readout tone={both ? "good" : "bad"} emphasis>
              {both ? "둘 다 참이에요" : "둘 다 참은 아니에요"}
            </Readout>
            <Readout label="넣어 본 수">
              둘 다 참 {bothCount}개 · 나머지 {tested.length - bothCount}개
            </Readout>
          </>
        }
      >
        <NumberLine {...lineProps} above={70} below={60}>
          <Trail values={tested} goodAt={bothAt} />
          <NumberLinePoint value={x} onChange={locked("x") ? undefined : moveX} label="x에 넣을 수" step={step} tone={both ? "good" : "bad"} showValue={(v) => `x = ${fmtFrac(v)}`} />
        </NumberLine>
      </WidgetFrame>
    );
  }

  /* ── rays ── */
  if (mode === "rays") {
    const patch = (i: number, d: Partial<RayRow>) => setRays((rs) => rs.map((r, k) => (k === i ? { ...r, ...d } : r)));
    const ov = rayOverlap[0];
    return (
      <WidgetFrame
        title={system}
        hint="경계의 점을 끌고, 방향과 ●/○를 골라 보세요"
        readout={
          <>
            {rayRows.map((r, i) => (
              <Readout key={i} label={MARK[i]} tone={ROW_TONES[i]}>
                <Tex>{pieceTex(rayPiece(r))}</Tex>
                {given && r.correct && <span className="ml-1 text-good">✓</span>}
              </Readout>
            ))}
            <Readout label="겹치는 곳" tone={ov ? "gold" : "bad"} emphasis>
              {ov ? <Tex>{pieceTex(ov)}</Tex> : "없어요"}
            </Readout>
          </>
        }
        controls={
          <>
            {rayRows.map((r, i) => {
              const n = i + 1;
              const showDir = !locked(`dir${n}`), showClosed = !locked(`closed${n}`);
              if (!showDir && !showClosed) return null;
              return (
                <div key={i} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={`text-sm font-semibold ${toneOf(ROW_TONES[i]).text}`}>{MARK[i]}</span>
                  {showDir && (
                    <Segmented
                      label={`${MARK[i]}의 방향`}
                      value={r.dir}
                      onChange={(v) => patch(i, { dir: v })}
                      tone={ROW_TONES[i]}
                      options={[
                        { value: "left", label: "← 작은 쪽", ariaLabel: "경계보다 작은 쪽" },
                        { value: "right", label: "큰 쪽 →", ariaLabel: "경계보다 큰 쪽" },
                      ]}
                    />
                  )}
                  {showClosed && <Toggle label={`${MARK[i]} ${r.closed ? "경계 포함(●)" : "경계 빼기(○)"}`} checked={r.closed} onChange={(v) => patch(i, { closed: v })} tone={ROW_TONES[i]} />}
                </div>
              );
            })}
          </>
        }
      >
        <NumberLine {...lineProps} above={LIFTS[1] + 22}>
          {ov && <Band from={ov.from} to={ov.to} top={LIFTS[1]} />}
          {rayRows.map((r, i) => {
            const pc = rayPiece(r);
            return (
              <g key={i}>
                <NumberLineInterval from={pc.from} to={pc.to} includeFrom={pc.incFrom} includeTo={pc.incTo} tone={ROW_TONES[i]} lift={LIFTS[i]} />
                <RowTag lift={LIFTS[i]} tone={ROW_TONES[i]} side={r.dir === "left" ? "right" : "left"} at={r.boundary}>
                  {MARK[i]}
                </RowTag>
              </g>
            );
          })}
          {ov && <NumberLineInterval from={ov.from} to={ov.to} includeFrom={ov.incFrom} includeTo={ov.incTo} tone="gold" lift={0} />}
          {rayRows.map((r, i) => (
            <LiftPoint
              key={i}
              value={r.boundary}
              lift={LIFTS[i]}
              tone={ROW_TONES[i]}
              hollow={!r.closed}
              label={`${MARK[i]}의 경계`}
              step={step}
              min={min}
              max={max}
              onChange={locked(`b${i + 1}`) ? undefined : (v) => patch(i, { boundary: snap(v) })}
            />
          ))}
        </NumberLine>
      </WidgetFrame>
    );
  }

  /* ── common ── */
  const top = LIFTS[rows.length - 1];
  return (
    <WidgetFrame
      hint="금색 두 점을 끌어 겹치는 곳을 표시해 보세요"
      readout={
        <>
          {rows.map((r, i) => (
            <Readout key={i} label={MARK[i]} tone={ROW_TONES[i]}>
              <Tex>{r.tex ? `${r.tex}\\ \\Rightarrow\\ ${piecesTex(rowSets[i])}` : piecesTex(rowSets[i])}</Tex>
            </Readout>
          ))}
          <Readout label="내가 표시한 범위" tone={commonCorrect ? "good" : "gold"} emphasis>
            <Tex>{pieceTex({ from: lo, to: hi, incFrom: incLo, incTo: incHi })}</Tex>
            {commonCorrect && " 공통부분과 꼭 맞아요"}
          </Readout>
        </>
      }
      controls={
        <>
          <Toggle label={incLo ? "왼쪽 끝 포함(●)" : "왼쪽 끝 빼기(○)"} checked={incLo} onChange={setIncLo} tone="gold" />
          <Toggle label={incHi ? "오른쪽 끝 포함(●)" : "오른쪽 끝 빼기(○)"} checked={incHi} onChange={setIncHi} tone="gold" />
        </>
      }
    >
      <NumberLine {...lineProps} above={top + 22}>
        {rowSets.map((set, i) => (
          <g key={i}>
            {set.map((pc, k) => (
              <NumberLineInterval key={k} from={pc.from} to={pc.to} includeFrom={pc.incFrom} includeTo={pc.incTo} tone={ROW_TONES[i]} lift={LIFTS[i]} />
            ))}
            <RowTag lift={LIFTS[i]} tone={ROW_TONES[i]} side={Number.isFinite(set[0].from) ? "left" : "right"} at={Number.isFinite(set[0].from) ? set[0].from : set[0].to}>
              {MARK[i]}
            </RowTag>
          </g>
        ))}
        <NumberLineInterval from={lo} to={hi} includeFrom={incLo} includeTo={incHi} tone="gold" lift={ANSWER_LIFT} />
        <LiftPoint value={lo} lift={ANSWER_LIFT} tone="gold" hollow={!incLo} label="왼쪽 끝" step={step} min={min} max={hi - step} onChange={(v) => setLo(Math.min(snap(v), hi - step))} />
        <LiftPoint value={hi} lift={ANSWER_LIFT} tone="gold" hollow={!incHi} label="오른쪽 끝" step={step} min={lo + step} max={max} onChange={(v) => setHi(Math.max(snap(v), lo + step))} />
      </NumberLine>
    </WidgetFrame>
  );
}

/** 선에서 lift(px)만큼 띄운 높이에서 좌우로 끄는 점. 속이 빈 점(○)도 그린다. */
function LiftPoint({
  value,
  lift,
  tone,
  hollow,
  label,
  step,
  min,
  max,
  onChange,
}: {
  value: number;
  lift: number;
  tone: Tone;
  hollow: boolean;
  label: string;
  step: number;
  min: number;
  max: number;
  onChange?: (v: number) => void;
}) {
  const s = useStage();
  const t = toneOf(tone);
  const dot = <circle r={7} className={hollow ? `fill-surface ${t.stroke}` : `${t.fill} stroke-surface`} strokeWidth={2.5} />;
  if (!onChange)
    return (
      <g transform={`translate(${s.sx(value)} ${s.sy(lift)})`} pointerEvents="none">
        {dot}
      </g>
    );
  return (
    <DragPoint
      x={value}
      y={lift}
      label={label}
      tone={tone}
      constrain={onHorizontal(lift, min, max)}
      snap={(q) => [roundTo(q[0], step), lift]}
      keyStep={step}
      aria={{ now: value, min, max }}
      valueText={(q) => fmtFrac(cleanFloat(q[0]))}
      onChange={(q) => onChange(cleanFloat(q[0]))}
    >
      {dot}
    </DragPoint>
  );
}

/** 겹치는 곳을 옅게 칠한 세로 띠 */
function Band({ from, to, top }: { from: number; to: number; top: number }) {
  const s = useStage();
  const a = Number.isFinite(from) ? s.sx(from) : s.plot.left - 14;
  const b = Number.isFinite(to) ? s.sx(to) : s.plot.right + 14;
  if (b - a < 1) return <path d={`M${a} ${s.sy(top + 10)}V${s.sy(0)}`} className="stroke-gold" strokeWidth={2} opacity={0.5} pointerEvents="none" aria-hidden="true" />;
  return <rect x={a} y={s.sy(top + 10)} width={b - a} height={s.sy(0) - s.sy(top + 10)} className="fill-gold-soft" opacity={0.7} pointerEvents="none" aria-hidden="true" />;
}

/** 줄 이름(①, ②): 경계점 옆, 막대가 없는 쪽에 쓴다 */
function RowTag({ lift, tone, side, at, children }: { lift: number; tone: Tone; side: "left" | "right"; at: number; children: ReactNode }) {
  const s = useStage();
  const x = clamp(s.sx(at) + (side === "left" ? -18 : 18), s.plot.left - 14, s.plot.right + 14);
  return (
    <text x={x} y={s.sy(lift) + 5} textAnchor="middle" fontSize={14} fontWeight={600} className={`${toneOf(tone).fill} stroke-surface`} strokeWidth={3} paintOrder="stroke" pointerEvents="none" aria-hidden="true">
      {children}
    </text>
  );
}

/** 넣어 본 수의 흔적: 둘 다 참이면 채운 초록 점, 아니면 ×  */
function Trail({ values, goodAt }: { values: number[]; goodAt: (v: number) => boolean }) {
  const s = useStage();
  const y = s.sy(0) + 46;
  return (
    <g aria-hidden="true" pointerEvents="none">
      {values.map((v) =>
        goodAt(v) ? (
          <circle key={v} cx={s.sx(v)} cy={y} r={5.5} className="fill-good" />
        ) : (
          <path key={v} d={`M${s.sx(v) - 4} ${y - 4}l8 8m0 -8l-8 8`} className="stroke-bad" strokeWidth={2} strokeLinecap="round" />
        ),
      )}
    </g>
  );
}
