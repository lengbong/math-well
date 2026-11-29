"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtCoord,
  fmtFrac,
  gcd,
  isLocked,
  roundTo,
  texFrac,
  texLinear,
  texNum,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선 식 만들기 계단",
  description: "한 점과 기울기, 또는 두 점으로 직선을 만들어요. 직선 위 어디로 가든 '세로 칸 ÷ 가로 칸'이 기울기로 같다는 것을 계단(주황 가로, 보라 세로)으로 봐요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "pointSlope"(기본) — 점 A를 끌고 기울기 m을 슬라이더로
 *         "twoPoints" — 두 점 A, B를 끌어 직선 만들기(세로선 x = k도 된다)
 * - A, B: 처음 위치. 기본 [1, 2], [4, 3]
 * - m: 처음 기울기(pointSlope). 기본 1.  mRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5]
 * - follower: 직선 위를 따라가는 점 Q와 그 계단을 보일지(pointSlope). 기본 true
 * - general: 일반형 ax + by + c = 0도 보일지. 기본 false
 * - equation: pointSlope에서 직선의 방정식 줄을 보일지. 기본 true.
 *             false면 식 대신 "오른쪽 1칸 → 위로 m칸"만 보인다(식을 배우기 전 단계용)
 * - targets: 별(★)로 그릴 점들. 직선이 지나가면 초록으로 바뀐다
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -4, 6]
 * - lock: true | ["A", "B", "m"]
 *
 * onState: { mode, A, B, m, n, k, hits }
 *   m = 기울기(세로선이면 null), n = y절편(세로선이면 null), k = 세로선 x = k의 k(아니면 null)
 *   B는 twoPoints에서만 점, pointSlope에서는 null. hits = 직선이 지나는 별의 수
 */
type Params = {
  mode?: "pointSlope" | "twoPoints";
  A?: Vec2;
  B?: Vec2;
  m?: number;
  mRange?: [number, number, number];
  follower?: boolean;
  general?: boolean;
  equation?: boolean;
  targets?: Vec2[];
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface CoordLineBuilderState {
  mode: "pointSlope" | "twoPoints";
  A: Vec2;
  B: Vec2 | null;
  m: number | null;
  n: number | null;
  k: number | null;
  hits: number;
}

const withAlong = (fn: (p: Vec2) => Vec2, along: NonNullable<Constraint["along"]>): Constraint => Object.assign(fn, { along });
const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);

/** "x - 2", "x + 3", "x" */
export function texShift(v: number, name: string): string {
  if (Math.abs(v) < 1e-12) return name;
  return v > 0 ? `${name} - ${texFrac(v)}` : `${name} + ${texFrac(-v)}`;
}

/** 두 점을 지나는 직선의 일반형 ax + by + c = 0 (정수, a > 0 또는 a = 0이면 b > 0) */
export function texGeneral(a: number, b: number, c: number): string {
  let g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1;
  if (a < 0 || (a === 0 && b < 0)) g = -g;
  const [A, B, C] = [a / g, b / g, c / g].map((v) => cleanFloat(v) || 0);
  const term = (co: number, v: string, first: boolean) => {
    if (co === 0) return "";
    const mag = Math.abs(co) === 1 && v ? "" : String(Math.abs(co));
    const sign = co < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
    return `${sign}${mag}${v}`;
  };
  let s = term(A, "x", true);
  s += term(B, "y", s === "");
  s += term(C, "", s === "");
  return `${s} = 0`;
}

export default function CoordLineBuilder({ params, onState }: WidgetProps<Params, CoordLineBuilderState>) {
  const pr = withDefaults(params, {
    mode: "pointSlope" as string,
    A: [1, 2] as number[],
    B: [4, 3] as number[],
    m: 1,
    mRange: [-3, 3, 0.5] as number[],
    follower: true,
    general: false,
    equation: true,
    targets: [] as number[][],
    view: [-5, 6, -4, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode = pr.mode === "twoPoints" ? "twoPoints" : "pointSlope";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-5, 6, -4, 6];
  const mR: [number, number, number] = pr.mRange.length === 3 && pr.mRange[1] > pr.mRange[0] && pr.mRange[2] > 0 ? [pr.mRange[0], pr.mRange[1], pr.mRange[2]] : [-3, 3, 0.5];
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const lk = (k: string) => isLocked(pr.lock, k);
  const targets = (Array.isArray(pr.targets) ? pr.targets : []).map((t) => vec(t, [0, 0]));

  const [A, setA] = useState<Vec2>(() => fit(vec(pr.A, [1, 2])));
  const [B, setB] = useState<Vec2>(() => fit(vec(pr.B, [4, 3])));
  const [mS, setM] = useState(() => clamp(roundTo(pr.m, mR[2], mR[0]), mR[0], mR[1]));
  const [qx, setQx] = useState(() => clamp(Math.round(vec(pr.A, [1, 2])[0]) + 3, Math.ceil(xMin), Math.floor(xMax)));
  const [follow, setFollow] = useState(pr.follower);

  // 직선: pointSlope → (A, mS), twoPoints → A, B
  let m: number | null;
  let k: number | null = null;
  const same = mode === "twoPoints" && A[0] === B[0] && A[1] === B[1];
  if (mode === "pointSlope") m = mS;
  else if (A[0] === B[0]) {
    m = null;
    k = same ? null : A[0];
  } else m = cleanFloat((B[1] - A[1]) / (B[0] - A[0]));
  const n = m == null ? null : cleanFloat(A[1] - m * A[0]);
  const onLineP = (p: Vec2) => {
    if (same) return false;
    if (m == null) return Math.abs(p[0] - A[0]) < 1e-9;
    return Math.abs(p[1] - (m * p[0] + (n as number))) < 1e-9;
  };
  const hits = targets.filter(onLineP).length;

  useReportState(onState, { mode, A, B: mode === "twoPoints" ? B : null, m, n, k, hits });

  const yAt = (x: number) => (m == null ? 0 : cleanFloat(m * x + (n as number)));
  // Q가 갈 수 있는 x: 화면 안의 정수 중 직선의 높이도 화면 안인 곳
  const qxs: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) if (yAt(x) >= yMin && yAt(x) <= yMax) qxs.push(x);
  const nearQ = (x: number) => (qxs.length ? qxs.reduce((b, v) => (Math.abs(v - x) < Math.abs(b - x) ? v : b), qxs[0]) : A[0]);
  const qxOk = nearQ(qx);
  const Q: Vec2 = [qxOk, yAt(qxOk)];
  const qConstraint = withAlong(
    (p) => {
      const x = nearQ(p[0]);
      return [x, yAt(x)];
    },
    (p, dir) => {
      const i = qxs.indexOf(nearQ(p[0]));
      const x = qxs[clamp(i + dir, 0, qxs.length - 1)] ?? A[0];
      return [x, yAt(x)];
    },
  );

  /* ── 계단: from에서 가로(주황) → 세로(보라) ── */
  const stairs = (from: Vec2, to: Vec2, labels: [string, string] | null, weight = 3.5, dashed = false) => {
    const C: Vec2 = [to[0], from[1]];
    const up = to[1] > from[1];
    return (
      <>
        {to[0] !== from[0] && <Segment from={from} to={C} tone="gold" weight={weight} dashed={dashed} />}
        {to[1] !== from[1] && <Segment from={C} to={to} tone="algebra" weight={weight} dashed={dashed} />}
        {labels && to[0] !== from[0] && (
          <Label x={(from[0] + C[0]) / 2} y={from[1]} place={up ? "s" : "n"} gap={7} tone="gold" size={13} weight="bold">
            {labels[0]}
          </Label>
        )}
        {labels && to[1] !== from[1] && (
          <Label x={C[0]} y={(C[1] + to[1]) / 2} place={to[0] >= from[0] ? "e" : "w"} gap={7} tone="algebra" size={13} weight="bold">
            {labels[1]}
          </Label>
        )}
      </>
    );
  };

  const lineEl = same ? null : m == null ? <Line from={A} to={[A[0], A[1] + 1]} tone="function" weight={3} /> : <Line from={[0, n as number]} to={[1, cleanFloat((n as number) + m)]} tone="function" weight={3} />;

  let readout: ReactNode;
  let controls: ReactNode;
  let marks: ReactNode;

  if (mode === "pointSlope") {
    const unitTip: Vec2 = [A[0] + 1, cleanFloat(A[1] + mS)];
    const showQ = follow && Q[0] !== A[0];
    marks = (
      <>
        {!follow && stairs(A, unitTip, ["1", fmtFrac(mS)])}
        {follow && Q[0] !== A[0] && stairs(A, Q, [`${fmtFrac(Q[0] - A[0])}칸`, `${fmtFrac(cleanFloat(Q[1] - A[1]))}칸`])}
      </>
    );
    readout = (
      <>
        {showQ && (
          <Readout label="세로 ÷ 가로" tone="algebra">
            <Tex>{`\\frac{${texFrac(cleanFloat(Q[1] - A[1]))}}{${texFrac(Q[0] - A[0])}} = ${texFrac(mS)}`}</Tex>
          </Readout>
        )}
        {pr.equation ? (
          <>
            <Readout label="한 점과 기울기로" tone="function" emphasis>
              <Tex>{`${texShift(A[1], "y")} = ${mS === 1 ? "" : mS === -1 ? "-" : texFrac(mS)}${A[0] === 0 ? "x" : `(${texShift(A[0], "x")})`}`}</Tex>
            </Readout>
            <Readout label="정리하면" tone="function">
              <Tex>{texLinear(mS, n as number, { frac: true })}</Tex>
            </Readout>
          </>
        ) : (
          <Readout label={`기울기 ${fmtFrac(mS)}`} tone="algebra" emphasis>
            {mS === 0 ? "오른쪽 1칸 → 높이 그대로" : `오른쪽 1칸 → ${mS > 0 ? "위로" : "아래로"} ${fmtFrac(Math.abs(mS))}칸`}
          </Readout>
        )}
        {targets.length > 0 && <Readout label="지나는 별" tone={hits === targets.length ? "good" : "gold"} emphasis={hits === targets.length}>{`${hits} / ${targets.length}`}</Readout>}
      </>
    );
    controls = (
      <>
        {!lk("m") && <Slider label="기울기 m" value={mS} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} format={(v) => fmtFrac(v)} tone="algebra" />}
        <Toggle label="직선 위를 따라가는 점 Q 보기" checked={follow} onChange={setFollow} tone="gold" />
      </>
    );
  } else {
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    marks = !same && dx !== 0 && dy !== 0 ? stairs(A, B, [`가로 ${fmtFrac(dx)}`, `세로 ${fmtFrac(dy)}`]) : null;
    readout = same ? (
      <Readout tone="bad">두 점이 겹쳤어요. 직선이 하나로 정해지지 않아요</Readout>
    ) : (
      <>
        <Readout label="기울기" tone="algebra">
          {m == null ? "정할 수 없어요(가로가 0칸)" : <Tex>{`\\frac{${texNum(B[1])} - ${A[1] < 0 ? `(${texNum(A[1])})` : texNum(A[1])}}{${texNum(B[0])} - ${A[0] < 0 ? `(${texNum(A[0])})` : texNum(A[0])}} = ${texFrac(m)}`}</Tex>}
        </Readout>
        <Readout label="직선의 방정식" tone="function" emphasis>
          <Tex>{m == null ? `x = ${texNum(k as number)}` : texLinear(m, n as number, { frac: true })}</Tex>
        </Readout>
        {pr.general && (
          <Readout label="일반형" tone="function">
            <Tex>{texGeneral(dy, -dx, dx * A[1] - dy * A[0])}</Tex>
          </Readout>
        )}
        {targets.length > 0 && <Readout label="지나는 별" tone={hits === targets.length ? "good" : "gold"} emphasis={hits === targets.length}>{`${hits} / ${targets.length}`}</Readout>}
      </>
    );
    controls = undefined;
  }

  return (
    <WidgetFrame hint={mode === "twoPoints" ? "두 점 A, B를 끌어 직선을 만들어 보세요" : lk("m") ? (follow ? "직선 위의 점 Q나 점 A를 끌어 보세요" : "점 A를 끌어 보세요") : follow ? "점 A·Q를 끌고 기울기 m을 바꿔 보세요" : "점 A를 끌고 기울기 m을 바꿔 보세요"} readout={readout} controls={controls}>
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={420} label="좌표평면 위의 직선">
        {lineEl}
        {marks}
        {targets.map((t, i) => {
          const on = onLineP(t);
          return (
            <g key={i}>
              <Point x={t[0]} y={t[1]} tone={on ? "good" : "gold"} radius={9} hollow />
              <Label x={t[0]} y={t[1]} place="c" tone={on ? "good" : "gold"} size={15} weight="bold">★</Label>
            </g>
          );
        })}
        <Label x={A[0]} y={A[1]} place="nw" gap={14} weight="bold">{`A${fmtCoord(A)}`}</Label>
        {mode === "twoPoints" && <Label x={B[0]} y={B[1]} place="se" gap={14} weight="bold">{`B${fmtCoord(B)}`}</Label>}
        {mode === "pointSlope" && follow && m != null && (
          <>
            <Label x={Q[0]} y={Q[1]} place="se" gap={14} tone="brand" weight="bold">{`Q(${fmtFrac(Q[0])}, ${fmtFrac(Q[1])})`}</Label>
            <DragPoint x={Q[0]} y={Q[1]} constrain={qConstraint} label="직선 위의 점 Q" tone="brand" valueText={() => `Q(${fmtFrac(Q[0])}, ${fmtFrac(Q[1])})`} onChange={(p) => setQx(Math.round(p[0]))} />
          </>
        )}
        {lk("A") ? <Point x={A[0]} y={A[1]} /> : <DragPoint x={A[0]} y={A[1]} snap={1} label="점 A" valueText={() => `A(${A[0]}, ${A[1]})`} onChange={(v) => setA(fit(v))} />}
        {mode === "twoPoints" && (lk("B") ? <Point x={B[0]} y={B[1]} /> : <DragPoint x={B[0]} y={B[1]} snap={1} label="점 B" valueText={() => `B(${B[0]}, ${B[1]})`} onChange={(v) => setB(fit(v))} />)}
      </Stage>
    </WidgetFrame>
  );
}
