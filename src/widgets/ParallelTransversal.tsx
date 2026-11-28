"use client";
import { useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Stage,
  Toggle,
  WidgetFrame,
  arrowHead,
  fmtCoord,
  isLocked,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "평행선과 동위각·엇각",
  description: "두 직선을 가로지르는 직선을 돌리며 동위각과 엇각을 비교하고, 언제 두 직선이 평행한지 찾아요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - transversal: 두 직선 l, m을 가로지르는 직선 n이 있는지. 기본 true
 *     true  → l, m, n이 모두 돌아간다(각 l·m −40°~40°, n 50°~130°). 여덟 각 a~h를 눌러 동위각·엇각을 본다.
 *     false → l, m 두 직선만. 손잡이로 돌리고 가운데 점으로 옮긴다(평면에서 두 직선의 위치 관계).
 * - l, m: 두 직선의 기울어진 각(도, 기본 0과 15). n: 직선 n의 방향(도, 기본 65)
 * - select: 처음에 골라 둘 각 "a"~"h". 기본 없음
 * - show: "both" | "corresponding" | "alternate" — 고른 각의 짝 중 무엇을 보일지. 기본 "both"
 * - showValues: 여덟 각의 크기를 모두 보일지(아이가 토글로 바꿀 수 있다). 기본 false
 * - lock: true | ["l", "m", "n", "move"]
 *
 * onState: { l, m, n, parallel, coincide, selected, values: {a..h}|null, corresponding, alternate, meet: [x,y]|null }
 *   corresponding/alternate: 고른 각의 동위각·엇각 크기(없으면 null)
 */
type Params = {
  transversal?: boolean;
  l?: number;
  m?: number;
  n?: number;
  select?: string;
  show?: "both" | "corresponding" | "alternate";
  showValues?: boolean;
  lock?: boolean | string[];
};

type AngleName = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
export type ParallelTransversalState = {
  l: number;
  m: number;
  n: number | null;
  parallel: boolean;
  coincide: boolean;
  selected: AngleName | null;
  values: Record<AngleName, number> | null;
  corresponding: number | null;
  alternate: number | null;
  meet: Vec2 | null;
};

const NAMES: AngleName[] = ["a", "b", "c", "d", "e", "f", "g", "h"];
const CORR: Record<AngleName, AngleName> = { a: "e", b: "f", c: "g", d: "h", e: "a", f: "b", g: "c", h: "d" };
const ALT: Partial<Record<AngleName, AngleName>> = { c: "f", f: "c", d: "e", e: "d" };

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number): Vec2 => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const add = (a: Vec2, b: Vec2, k = 1): Vec2 => [a[0] + b[0] * k, a[1] + b[1] * k];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const withAlong = (fn: (p: Vec2) => Vec2, along: NonNullable<Constraint["along"]>): Constraint => Object.assign(fn, { along });

/** 직선 (p, 방향 d1)과 (q, 방향 d2)의 교점 */
function meetOf(p: Vec2, d1: Vec2, q: Vec2, d2: Vec2): Vec2 | null {
  const den = d1[0] * d2[1] - d1[1] * d2[0];
  if (Math.abs(den) < 1e-12) return null;
  const s = ((q[0] - p[0]) * d2[1] - (q[1] - p[1]) * d2[0]) / den;
  return add(p, d1, s);
}

/** 중심 c에서 반지름 r인 원 위, 방향 각을 step 간격으로 맞추고 [lo, hi]로 자르는 제약. 방향은 handle 쪽 반직선의 각 */
function rotConstraint(c: Vec2, r: number, lo: number, hi: number, step = 5): Constraint {
  const toDeg = (p: Vec2) => degFrom(c, p, lo, hi, step);
  return withAlong(
    (p) => add(c, dir(toDeg(p)), r),
    (p, s) => add(c, dir(clamp(toDeg(p) + s * step, lo, hi)), r),
  );
}

export default function ParallelTransversal({ params, onState }: WidgetProps<Params, ParallelTransversalState>) {
  const p = withDefaults(params, {
    transversal: true,
    l: 0,
    m: 15,
    n: 65,
    select: undefined as string | undefined,
    show: "both" as string,
    showValues: false,
    lock: false as boolean | string[],
  });
  const T = p.transversal;
  const [lo, hi] = T ? [-40, 40] : [-85, 90];
  const r5 = (v: number, a: number, b: number) => clamp(Math.round(v / 5) * 5, a, b);
  const [al, setAl] = useState(() => r5(p.l, lo, hi));
  const [am, setAm] = useState(() => r5(p.m, lo, hi));
  const [an, setAn] = useState(() => r5(p.n, 50, 130));
  const [L0, setL0] = useState<Vec2>([0, 1.5]);
  const [M0, setM0] = useState<Vec2>([0, -1.5]);
  const [sel, setSel] = useState<AngleName | null>(NAMES.includes(p.select as AngleName) ? (p.select as AngleName) : null);
  const [all, setAll] = useState(p.showValues);

  const dl = dir(al), dm = dir(am), dn = dir(an);
  const N0: Vec2 = [0, 0];
  const parallel = al === am;
  const crossLM = (M0[0] - L0[0]) * dl[1] - (M0[1] - L0[1]) * dl[0];
  const coincide = parallel && Math.abs(crossLM) < 1e-9;
  const meet = parallel ? null : meetOf(L0, dl, M0, dm);

  const A = T ? meetOf(L0, dl, N0, dn) : null;
  const B = T ? meetOf(M0, dm, N0, dn) : null;
  const bA = an - al, bB = an - am; // 위-오른쪽 각
  const values: Record<AngleName, number> | null = T
    ? { a: 180 - bA, b: bA, c: bA, d: 180 - bA, e: 180 - bB, f: bB, g: bB, h: 180 - bB }
    : null;
  const show = p.show;
  const corrName = sel && (show === "both" || show === "corresponding") ? CORR[sel] : null;
  const altName = sel && (show === "both" || show === "alternate") ? (ALT[sel] ?? null) : null;
  useReportState(onState, {
    l: al,
    m: am,
    n: T ? an : null,
    parallel,
    coincide,
    selected: sel,
    values,
    corresponding: corrName && values ? values[corrName] : null,
    alternate: altName && values ? values[altName] : null,
    meet,
  });

  const lockL = isLocked(p.lock, "l"), lockM = isLocked(p.lock, "m"), lockN = isLocked(p.lock, "n"), lockMove = isLocked(p.lock, "move");
  const HR = T ? 3.6 : 3;
  const Hl = add(L0, dl, HR), Hm = add(M0, dm, HR), Hn = add(N0, dn, 3.2);

  const toneFor = (k: AngleName): Tone | null => (k === sel ? "gold" : k === corrName ? "geometry" : k === altName ? "brand" : null);
  const valText = (k: AngleName) => `${values?.[k]}°`;

  const readout = T ? (
    <>
      {sel ? (
        <>
          <Readout label={`고른 각 ∠${sel}`} tone="gold" emphasis>
            {valText(sel)}
          </Readout>
          {corrName && (
            <Readout label={`동위각 ∠${corrName}`} tone="geometry">
              {valText(corrName)}
            </Readout>
          )}
          {altName && (
            <Readout label={`엇각 ∠${altName}`} tone="brand">
              {valText(altName)}
            </Readout>
          )}
          {sel && !ALT[sel] && show !== "corresponding" && <Readout>∠{sel}에는 엇각이 없어요</Readout>}
        </>
      ) : (
        <Readout>각 하나를 눌러 고르세요</Readout>
      )}
      <Readout tone={parallel ? "good" : "soft"} emphasis={parallel}>
        {parallel ? "l ∥ m 평행해요" : "l과 m은 평행하지 않아요"}
      </Readout>
    </>
  ) : (
    <>
      <Readout tone={coincide ? "gold" : parallel ? "good" : "geometry"} emphasis>
        {coincide ? "두 직선이 일치해요" : parallel ? "평행해요 · l ∥ m · 만나지 않아요" : "한 점에서 만나요"}
      </Readout>
      {meet && (
        <Readout label="교점">
          {Math.abs(meet[0]) > 6 || Math.abs(meet[1]) > 4 ? `화면 밖 ${fmtCoord([Math.round(meet[0]), Math.round(meet[1])])} 근처` : fmtCoord([Math.round(meet[0] * 10) / 10, Math.round(meet[1] * 10) / 10])}
        </Readout>
      )}
    </>
  );

  return (
    <WidgetFrame
      hint={T ? "손잡이로 직선을 돌리고, 각을 눌러 골라 보세요" : "손잡이로 돌리고, 가운데 점으로 옮겨 보세요"}
      readout={readout}
      controls={T && <Toggle label="여덟 각의 크기 모두 보기" checked={all} onChange={setAll} />}
    >
      <Stage xMin={-5.5} xMax={5.5} yMin={-3.6} yMax={3.6} maxHeight={400} label={T ? `평행선 l, m과 가로지르는 직선 n. l ${al}도, m ${am}도, n ${an}도` : `두 직선 l, m`}>
        <Line from={L0} to={add(L0, dl)} weight={2.5} tone={parallel ? "good" : "ink"} />
        <Line from={M0} to={add(M0, dm)} weight={2.5} tone={parallel ? "good" : "ink"} />
        {parallel && !coincide && (
          <>
            <ParallelTick at={add(L0, dl, -2.6)} d={dl} />
            <ParallelTick at={add(M0, dm, -2.6)} d={dm} />
          </>
        )}
        {T && <Line from={N0} to={dn} weight={2} tone="soft" />}
        {!T && meet && Math.abs(meet[0]) <= 5.5 && Math.abs(meet[1]) <= 3.6 && <Point x={meet[0]} y={meet[1]} tone="geometry" radius={6} />}
        {T && A && B && values && (
          <>
            {(["a", "b", "c", "d"] as AngleName[]).map((k, i) => (
              <Sector key={k} name={k} vertex={A} d1={dl} d2={dn} q={[2, 1, 3, 4][i]} tone={toneFor(k)} value={all || toneFor(k) ? valText(k) : null} onPick={() => setSel(k)} />
            ))}
            {(["e", "f", "g", "h"] as AngleName[]).map((k, i) => (
              <Sector key={k} name={k} vertex={B} d1={dm} d2={dn} q={[2, 1, 3, 4][i]} tone={toneFor(k)} value={all || toneFor(k) ? valText(k) : null} onPick={() => setSel(k)} />
            ))}
            <Point x={A[0]} y={A[1]} radius={4} />
            <Point x={B[0]} y={B[1]} radius={4} />
          </>
        )}
        <Label x={add(L0, dl, -4.6)[0]} y={add(L0, dl, -4.6)[1]} place="n" weight="bold">l</Label>
        <Label x={add(M0, dm, -4.6)[0]} y={add(M0, dm, -4.6)[1]} place="n" weight="bold">m</Label>
        {T && <Label x={add(N0, dn, 3.3)[0]} y={add(N0, dn, 3.3)[1]} place="e" weight="bold" tone="soft">n</Label>}
        {!T && !lockMove && (
          <>
            <DragPoint x={L0[0]} y={L0[1]} snap={0.5} label="직선 l 옮기기" tone="ink" radius={5} onChange={setL0} />
            <DragPoint x={M0[0]} y={M0[1]} snap={0.5} label="직선 m 옮기기" tone="ink" radius={5} onChange={setM0} />
          </>
        )}
        <DragPoint x={Hl[0]} y={Hl[1]} label="직선 l 돌리기" tone="brand" disabled={lockL} constrain={rotConstraint(L0, HR, lo, hi)} onChange={(q) => setAl(degFrom(L0, q, lo, hi))} valueText={() => `직선 l ${al}도`} />
        <DragPoint x={Hm[0]} y={Hm[1]} label="직선 m 돌리기" tone="brand" disabled={lockM} constrain={rotConstraint(M0, HR, lo, hi)} onChange={(q) => setAm(degFrom(M0, q, lo, hi))} valueText={() => `직선 m ${am}도`} />
        {T && <DragPoint x={Hn[0]} y={Hn[1]} label="직선 n 돌리기" tone="soft" disabled={lockN} constrain={rotConstraint(N0, 3.2, 50, 130)} onChange={(q) => setAn(degFrom(N0, q, 50, 130))} valueText={() => `직선 n ${an}도`} />}
      </Stage>
    </WidgetFrame>
  );
}

/** 중심 c에서 본 점 q의 방향(도). 직선이므로 반대쪽 방향도 같은 직선: 범위 가운데 ±90°로 옮긴 뒤 [lo, hi]로 자른다 */
function degFrom(c: Vec2, q: Vec2, lo: number, hi: number, step = 5) {
  const mid = (lo + hi) / 2;
  let d = (Math.atan2(q[1] - c[1], q[0] - c[0]) * 180) / Math.PI;
  while (d > mid + 90) d -= 180;
  while (d <= mid - 90) d += 180;
  return clamp(Math.round(d / step) * step, lo, hi);
}

/** 평행 표시(직선 위의 작은 화살촉) */
function ParallelTick({ at, d }: { at: Vec2; d: Vec2 }) {
  const s = useStage();
  const [x, y] = s.toSvg(at);
  // 화면 좌표는 y가 아래로
  return <path d={arrowHead([x, y], d[0], -d[1], 11)} className="fill-good" pointerEvents="none" />;
}

/**
 * 교점 vertex에서 네 각 중 하나(q: 1=위-오른쪽, 2=위-왼쪽, 3=아래-왼쪽, 4=아래-오른쪽)를 부채꼴로.
 * d1 = 오른쪽으로 가는 직선 방향, d2 = 위로 가는 n의 방향. 누르거나 Enter로 고른다.
 */
function Sector({
  name,
  vertex,
  d1,
  d2,
  q,
  tone,
  value,
  onPick,
}: {
  name: AngleName;
  vertex: Vec2;
  d1: Vec2;
  d2: Vec2;
  q: 1 | 2 | 3 | 4 | number;
  tone: Tone | null;
  value: string | null;
  onPick: () => void;
}) {
  const s = useStage();
  const neg = (v: Vec2): Vec2 => [-v[0], -v[1]];
  const [u, w] = q === 1 ? [d1, d2] : q === 2 ? [d2, neg(d1)] : q === 3 ? [neg(d1), neg(d2)] : [neg(d2), d1];
  const [cx, cy] = s.toSvg(vertex);
  const R = 30, HIT = 46;
  // 화면 좌표(y 아래)로
  const su: Vec2 = [u[0], -u[1]], sw: Vec2 = [w[0], -w[1]];
  const arc = (r: number) => `M${cx + su[0] * r} ${cy + su[1] * r}A${r} ${r} 0 0 0 ${cx + sw[0] * r} ${cy + sw[1] * r}`;
  const mid: Vec2 = [su[0] + sw[0], su[1] + sw[1]];
  const ml = Math.hypot(mid[0], mid[1]) || 1;
  const lx = cx + (mid[0] / ml) * (R + 13), ly = cy + (mid[1] / ml) * (R + 13);
  const vx = cx + (mid[0] / ml) * (R + 32), vy = cy + (mid[1] / ml) * (R + 32);
  const t = tone ? toneOf(tone) : null;
  const key = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick();
    }
  };
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`각 ${name}${value ? ` ${value}` : ""} 고르기`}
      aria-pressed={tone === "gold"}
      onClick={onPick}
      onKeyDown={key}
      className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
      style={{ touchAction: "manipulation", outline: "none" }}
    >
      <path d={`M${cx} ${cy}L${arc(HIT).slice(1)}Z`} fill="transparent" />
      <path d={`M${cx} ${cy}L${arc(R).slice(1)}Z`} className={t ? t.fill : "fill-ink-faint"} opacity={t ? 0.3 : 0.08} />
      <path d={arc(R)} className={t ? t.stroke : "stroke-ink-faint"} strokeWidth={t ? 2.25 : 1.25} fill="none" />
      <path d={`M${cx} ${cy}L${arc(R + 6).slice(1)}Z`} className="ring stroke-brand opacity-0" strokeWidth={2} fill="none" />
      <text x={lx} y={ly + 5} textAnchor="middle" fontSize={14} fontStyle="italic" fontFamily="KaTeX_Math, 'Times New Roman', serif" className={`${t ? t.fill : "fill-ink-soft"} stroke-surface`} strokeWidth={3} paintOrder="stroke" pointerEvents="none">
        {name}
      </text>
      {value && (
        <text x={vx} y={vy + 4} textAnchor="middle" fontSize={12} fontWeight={600} className={`${t ? t.fill : "fill-ink-soft"} stroke-surface`} strokeWidth={3} paintOrder="stroke" pointerEvents="none">
          {value}
        </text>
      )}
    </g>
  );
}
