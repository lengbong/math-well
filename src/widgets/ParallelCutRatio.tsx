"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  WidgetFrame,
  clamp,
  dist,
  fmtNum,
  gcd,
  inBox,
  isLocked,
  onHorizontal,
  onVertical,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "평행선이 나누는 비",
  description: "삼각형의 한 변에 평행한 선을 위아래로 움직여 봐요. 두 변이 나뉘는 길이는 달라도 그 비는 어떻게 될까요?",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "parallel"(기본. D를 끌면 E가 DE∥BC가 되게 따라온다) | "free"(D와 E를 따로 끈다. 평행인지 알려 준다)
 *         | "lines"(평행한 세 직선 l, m, n과 두 직선. 가운데 직선 m을 끈다)
 * - t: AD ÷ AB(0~1, 1/12 단위로 맞춘다). 기본 1/2. lines에서는 위쪽 부분의 비율
 * - s: AE ÷ AC(free에서만). 기본 1/4
 * - A: 꼭짓점 A의 처음 자리 [x, y]. 기본 [3.5, 6.6]
 * - lock: true | ["A", "D", "E", "lines"] — lines: 두 직선의 끝점 고정
 *
 * onState: { mode, nt, ns, parallel, ratio }
 *   nt, ns = AD, AE가 AB, AC의 12분의 몇인지, parallel = DE∥BC인지, ratio = AD : DB(lines에서는 위 : 아래)를 가장 간단한 자연수의 비로
 */
type Mode = "parallel" | "free" | "lines";
type Params = { mode?: Mode; t?: number; s?: number; A?: number[]; lock?: boolean | string[] };
export type ParallelCutRatioState = { mode: Mode; nt: number; ns: number; parallel: boolean; ratio: [number, number] };

const N = 12;
const B: Vec2 = [1, 0.6];
const C: Vec2 = [9, 0.6];
const TOP = 6.5, BOT = 0.5;

const at = (P: Vec2, Q: Vec2, t: number): Vec2 => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
const simple = (m: number, n: number): [number, number] => {
  const g = gcd(m, n) || 1;
  return [m / g, n / g];
};

/** 선분 PQ를 12등분한 점에만 놓이는 제약. 화살표 →·↑는 P 쪽으로 한 칸 */
function onTwelfths(P: Vec2, Q: Vec2): Constraint {
  const tOf = (q: Vec2) => {
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    return ((q[0] - P[0]) * dx + (q[1] - P[1]) * dy) / (dx * dx + dy * dy);
  };
  const fix = (t: number) => at(P, Q, clamp(Math.round(t * N), 1, N - 1) / N);
  const c: Constraint = (q) => fix(tOf(q));
  c.along = (q, dir) => fix(tOf(q) - dir / N);
  return c;
}

export default function ParallelCutRatio({ params, onState }: WidgetProps<Params, ParallelCutRatioState>) {
  const p = withDefaults(params, { mode: "parallel" as string, t: 0.5, s: 0.25, A: [3.5, 6.6] as number[], lock: false as boolean | string[] });
  const mode: Mode = (["parallel", "free", "lines"] as const).includes(p.mode as Mode) ? (p.mode as Mode) : "parallel";
  const toN = (x: number) => clamp(Math.round(x * N), 1, N - 1);
  const [A, setA] = useState<Vec2>([p.A[0] ?? 3.5, p.A[1] ?? 6.6]);
  const [nt, setNt] = useState(toN(p.t));
  const [nsFree, setNs] = useState(toN(p.s));
  // lines: 두 직선의 위·아래 끝점 x
  const [xs, setXs] = useState<[number, number, number, number]>([2.5, 1.5, 6, 9]);

  const ns = mode === "free" ? nsFree : nt;
  const parallel = nt === ns;
  const ratio = simple(nt, N - nt);
  const ratioE = simple(ns, N - ns);
  useReportState(onState, { mode, nt, ns, parallel, ratio });

  const len = (x: number) => fmtNum(x, { digits: 1 });
  const lockA = isLocked(p.lock, "A");

  if (mode === "lines") {
    const ym = TOP - (nt / N) * (TOP - BOT);
    const P1: Vec2 = [xs[0], TOP], Q1: Vec2 = [xs[1], BOT], P2: Vec2 = [xs[2], TOP], Q2: Vec2 = [xs[3], BOT];
    const M1 = at(P1, Q1, nt / N), M2 = at(P2, Q2, nt / N);
    const a1 = dist(P1, M1), b1 = dist(M1, Q1), a2 = dist(P2, M2), b2 = dist(M2, Q2);
    const lockLines = isLocked(p.lock, "lines");
    const setX = (i: number) => (v: Vec2) => setXs((o) => o.map((x, j) => (j === i ? v[0] : x)) as [number, number, number, number]);
    return (
      <WidgetFrame
        hint="가운데 직선 m을 위아래로 끌어 보세요. 두 직선의 끝점도 끌 수 있어요"
        readout={
          <>
            <Readout label="a : b" tone="geometry" emphasis>
              {ratio[0]} : {ratio[1]}
            </Readout>
            <Readout label="a′ : b′" tone="algebra" emphasis>
              {ratio[0]} : {ratio[1]}
            </Readout>
          </>
        }
        footer={
          <p style={{ fontVariantNumeric: "tabular-nums" }}>
            <span className="mr-3 inline-block">
              <span className="whitespace-nowrap">
                a = {len(a1)}, b = {len(b1)}
              </span>{" "}
              <span className="whitespace-nowrap">
                → a ÷ b = <b>{fmtNum(a1 / b1)}</b>
              </span>
            </span>
            <span className="inline-block">
              <span className="whitespace-nowrap">
                a′ = {len(a2)}, b′ = {len(b2)}
              </span>{" "}
              <span className="whitespace-nowrap">
                → a′ ÷ b′ = <b>{fmtNum(a2 / b2)}</b>
              </span>
            </span>
          </p>
        }
      >
        <Stage xMin={0} xMax={10} yMin={0} yMax={7.2} maxHeight={380} label={`평행한 세 직선 l, m, n과 만나는 두 직선. 위와 아래 선분의 길이의 비 ${ratio[0]} : ${ratio[1]}`}>
          <Segment from={[0.3, TOP]} to={[9.7, TOP]} tone="ink" weight={2} />
          <Segment from={[0.3, BOT]} to={[9.7, BOT]} tone="ink" weight={2} />
          <Segment from={[0.3, ym]} to={[9.7, ym]} tone="gold" weight={2.5} />
          <Label x={9.7} y={TOP} place="nw" tone="soft">l</Label>
          <Label x={9.7} y={ym} place="nw" tone="gold">m</Label>
          <Label x={9.7} y={BOT} place="nw" tone="soft">n</Label>
          <Segment from={P1} to={M1} tone="geometry" weight={3} />
          <Segment from={M1} to={Q1} tone="geometry" weight={3} opacity={0.5} />
          <Segment from={P2} to={M2} tone="algebra" weight={3} />
          <Segment from={M2} to={Q2} tone="algebra" weight={3} opacity={0.5} />
          <Label x={(P1[0] + M1[0]) / 2} y={(P1[1] + M1[1]) / 2} place="w" tone="geometry">{`a = ${len(a1)}`}</Label>
          <Label x={(Q1[0] + M1[0]) / 2} y={(Q1[1] + M1[1]) / 2} place="w" tone="geometry">{`b = ${len(b1)}`}</Label>
          <Label x={(P2[0] + M2[0]) / 2} y={(P2[1] + M2[1]) / 2} place="e" tone="algebra">{`a′ = ${len(a2)}`}</Label>
          <Label x={(Q2[0] + M2[0]) / 2} y={(Q2[1] + M2[1]) / 2} place="e" tone="algebra">{`b′ = ${len(b2)}`}</Label>
          <Point x={M1[0]} y={M1[1]} tone="geometry" radius={4} />
          <Point x={M2[0]} y={M2[1]} tone="algebra" radius={4} />
          {!lockLines && (
            <>
              <DragPoint x={P1[0]} y={TOP} label="첫째 직선의 위 끝점" snap={0.5} constrain={onHorizontal(TOP, 1, 9)} tone="geometry" radius={6} onChange={setX(0)} />
              <DragPoint x={Q1[0]} y={BOT} label="첫째 직선의 아래 끝점" snap={0.5} constrain={onHorizontal(BOT, 1, 9)} tone="geometry" radius={6} onChange={setX(1)} />
              <DragPoint x={P2[0]} y={TOP} label="둘째 직선의 위 끝점" snap={0.5} constrain={onHorizontal(TOP, 1, 9)} tone="algebra" radius={6} onChange={setX(2)} />
              <DragPoint x={Q2[0]} y={BOT} label="둘째 직선의 아래 끝점" snap={0.5} constrain={onHorizontal(BOT, 1, 9)} tone="algebra" radius={6} onChange={setX(3)} />
            </>
          )}
          {!isLocked(p.lock, "D") && (
            <DragPoint
              x={0.5}
              y={ym}
              label="가운데 직선 m"
              snap={[0, 0.5]}
              constrain={onVertical(0.5, BOT + 0.5, TOP - 0.5)}
              tone="gold"
              onChange={(v) => setNt(clamp(Math.round(((TOP - v[1]) / (TOP - BOT)) * N), 1, N - 1))}
              valueText={() => `위 대 아래 ${ratio[0]} 대 ${ratio[1]}`}
            />
          )}
        </Stage>
      </WidgetFrame>
    );
  }

  const D = at(A, B, nt / N), E = at(A, C, ns / N);
  const AD = dist(A, D), DB = dist(D, B), AE = dist(A, E), EC = dist(E, C), DE = dist(D, E), BC = dist(B, C);
  const whole = simple(nt, N);
  const tone = parallel ? "good" : "bad";

  return (
    <WidgetFrame
      hint={mode === "free" ? (isLocked(p.lock, "D") ? "점 E를 변 AC 위에서 끌어 보세요" : isLocked(p.lock, "E") ? "점 D를 변 AB 위에서 끌어 보세요" : "점 D와 E를 따로 끌어 보세요") : lockA ? "점 D를 변 AB 위에서 끌어 보세요" : "점 D를 변 AB 위에서 끌고, 꼭짓점 A도 옮겨 보세요"}
      readout={
        <>
          <Readout label="AD : DB" tone="geometry" emphasis>
            {ratio[0]} : {ratio[1]}
          </Readout>
          <Readout label="AE : EC" tone="algebra" emphasis>
            {ratioE[0]} : {ratioE[1]}
          </Readout>
          {mode === "free" ? (
            <Readout tone={tone} emphasis>
              {parallel ? "DE ∥ BC 평행해요" : "DE와 BC는 평행하지 않아요"}
            </Readout>
          ) : (
            <Readout label="AD : AB = DE : BC" tone="gold" emphasis>
              {whole[0]} : {whole[1]}
            </Readout>
          )}
        </>
      }
      footer={
        <p style={{ fontVariantNumeric: "tabular-nums" }}>
          <span className="mr-3 inline-block">
            <span className="whitespace-nowrap">
              AD = {len(AD)}, DB = {len(DB)}
            </span>{" "}
            <span className="whitespace-nowrap">
              → AD ÷ DB = <b>{fmtNum(AD / DB)}</b>
            </span>
          </span>
          <span className="mr-3 inline-block">
            <span className="whitespace-nowrap">
              AE = {len(AE)}, EC = {len(EC)}
            </span>{" "}
            <span className="whitespace-nowrap">
              → AE ÷ EC = <b>{fmtNum(AE / EC)}</b>
            </span>
          </span>
          <span className="inline-block whitespace-nowrap">
            DE = {len(DE)}, BC = {len(BC)}
          </span>
        </p>
      }
    >
      <Stage xMin={0} xMax={10} yMin={0} yMax={7.3} maxHeight={380} label={`삼각형 ABC. AD 대 DB는 ${ratio[0]} 대 ${ratio[1]}, AE 대 EC는 ${ratioE[0]} 대 ${ratioE[1]}`}>
        <Polygon points={[A, B, C]} tone="ink" weight={2.5} fillOpacity={0.05} />
        <Polygon points={[A, D, E]} tone={mode === "free" ? tone : "gold"} weight={0.01} fillOpacity={0.16} />
        <Segment from={A} to={D} tone="geometry" weight={4} />
        <Segment from={D} to={B} tone="geometry" weight={4} opacity={0.45} />
        <Segment from={A} to={E} tone="algebra" weight={4} />
        <Segment from={E} to={C} tone="algebra" weight={4} opacity={0.45} />
        <Segment from={D} to={E} tone={mode === "free" ? tone : "gold"} weight={3} />
        <Label x={B[0]} y={B[1]} place="sw" weight="bold">B</Label>
        <Label x={C[0]} y={C[1]} place="se" weight="bold">C</Label>
        <Label x={A[0]} y={A[1]} place="n" weight="bold" gap={lockA ? 6 : 12}>A</Label>
        <Label x={D[0]} y={D[1]} place="w" weight="bold" gap={12}>D</Label>
        <Label x={E[0]} y={E[1]} place="e" weight="bold" gap={12}>E</Label>
        <Label x={(D[0] + E[0]) / 2} y={(D[1] + E[1]) / 2} place="n" tone="soft" size={12}>{len(DE)}</Label>
        <Label x={5} y={B[1]} place="s" tone="soft" size={12}>{len(BC)}</Label>
        {mode !== "free" && <Point x={E[0]} y={E[1]} tone="algebra" radius={5} />}
        {!lockA && <DragPoint x={A[0]} y={A[1]} label="꼭짓점 A" snap={0.5} constrain={inBox(1, 9, 4, 6.6)} tone="ink" radius={6} onChange={setA} />}
        {mode === "free" && !isLocked(p.lock, "E") && (
          <DragPoint
            x={E[0]}
            y={E[1]}
            label="변 AC 위의 점 E"
            constrain={onTwelfths(A, C)}
            tone="algebra"
            onChange={(v) => setNs(clamp(Math.round((dist(A, v) / dist(A, C)) * N), 1, N - 1))}
            valueText={() => `AE 대 EC ${ratioE[0]} 대 ${ratioE[1]}`}
          />
        )}
        {mode === "free" && isLocked(p.lock, "E") && <Point x={E[0]} y={E[1]} tone="algebra" radius={5} />}
        {isLocked(p.lock, "D") ? (
          <Point x={D[0]} y={D[1]} tone="geometry" radius={5} />
        ) : (
          <DragPoint
            x={D[0]}
            y={D[1]}
            label="변 AB 위의 점 D"
            constrain={onTwelfths(A, B)}
            tone="geometry"
            onChange={(v) => setNt(clamp(Math.round((dist(A, v) / dist(A, B)) * N), 1, N - 1))}
            valueText={() => `AD 대 DB ${ratio[0]} 대 ${ratio[1]}`}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}
