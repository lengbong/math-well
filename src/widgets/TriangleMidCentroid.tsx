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
  Stepper,
  Toggle,
  Vector,
  WidgetFrame,
  dist,
  fmtNum,
  inBox,
  isLocked,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "삼각형의 중점과 무게중심",
  description: "두 변의 중점을 이은 선분을 살펴보고, 삼각형 판을 손가락 하나로 받칠 수 있는 균형점을 찾아봐요. 그 점은 세 중선이 만나는 무게중심이에요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "midsegment"(기본. 두 변의 중점 M, N을 이은 선분) | "balance"(받침점 P를 끌어 균형 잡기) | "centroid"(중선과 무게중심 G)
 * - A, B, C: 꼭짓점의 처음 자리 [x, y](0.5 간격). 기본 [3, 6], [1, 1], [9, 1]
 * - medial: midsegment에서 세 중점을 모두 이을지. 기본 false
 * - medians: balance에서는 중선을 보일지(0 또는 3), centroid에서는 그린 중선의 수(1~3). 기본 balance 0, centroid 2
 * - areas: centroid에서 여섯 조각의 넓이를 보일지. 기본 false
 * - lock: true | ["shape", "medial", "medians", "areas"] — shape: 꼭짓점 고정, 나머지는 그 스위치를 숨김
 *
 * onState: { mode, mn, bc, balanced, medians, area, A, B, C }
 *   mn, bc = 선분 MN, 변 BC의 길이, balanced = 받침점이 무게중심에 있는지
 */
type Mode = "midsegment" | "balance" | "centroid";
type Params = { mode?: Mode; A?: number[]; B?: number[]; C?: number[]; medial?: boolean; medians?: number; areas?: boolean; lock?: boolean | string[] };
export type TriangleMidCentroidState = { mode: Mode; mn: number; bc: number; balanced: boolean; medians: number; area: number; A: Vec2; B: Vec2; C: Vec2 };

const mid = (P: Vec2, Q: Vec2): Vec2 => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
const areaOf = (P: Vec2, Q: Vec2, R: Vec2) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
const v2 = (a: number[], d: Vec2): Vec2 => [typeof a[0] === "number" ? a[0] : d[0], typeof a[1] === "number" ? a[1] : d[1]];

export default function TriangleMidCentroid({ params, onState }: WidgetProps<Params, TriangleMidCentroidState>) {
  const p = withDefaults(params, {
    mode: "midsegment" as string,
    A: [3, 6] as number[],
    B: [1, 1] as number[],
    C: [9, 1] as number[],
    medial: false,
    medians: undefined as number | undefined,
    areas: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = (["midsegment", "balance", "centroid"] as const).includes(p.mode as Mode) ? (p.mode as Mode) : "midsegment";
  const [T, setT] = useState<[Vec2, Vec2, Vec2]>([v2(p.A, [3, 6]), v2(p.B, [1, 1]), v2(p.C, [9, 1])]);
  const [medial, setMedial] = useState(p.medial);
  const [medians, setMedians] = useState(typeof p.medians === "number" ? p.medians : mode === "centroid" ? 2 : 0);
  const [areas, setAreas] = useState(p.areas);
  const [P, setP] = useState<Vec2>([6.5, 1.8]);

  const [A, B, C] = T;
  const M = mid(A, B), N = mid(A, C), L = mid(B, C);
  const G: Vec2 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const mn = dist(M, N), bc = dist(B, C);
  const area = areaOf(A, B, C);
  const balanced = mode === "balance" && dist(P, G) < 1e-9;
  useReportState(onState, { mode, mn, bc, balanced, medians, area, A, B, C });

  const lockShape = isLocked(p.lock, "shape");
  const move = (i: number) => (v: Vec2) =>
    setT((old) => {
      const next = old.map((o, j) => (j === i ? v : o)) as [Vec2, Vec2, Vec2];
      return areaOf(next[0], next[1], next[2]) < 3 ? old : next; // 납작한 삼각형은 막는다
    });
  const len = (x: number) => fmtNum(x, { digits: 2 });
  const names = ["A", "B", "C"];
  const placeOf = (q: Vec2) => (q[1] >= G[1] ? (q[0] >= G[0] ? "ne" : "nw") : q[0] >= G[0] ? "se" : "sw");
  const vertexDots = !lockShape &&
    T.map((q, i) => (
      <DragPoint key={i} x={q[0]} y={q[1]} label={`꼭짓점 ${names[i]}`} snap={0.5} constrain={inBox(0.5, 9.5, 0.5, 6.5)} tone="ink" radius={6} onChange={move(i)} />
    ));
  const vertexLabels = T.map((q, i) => (
    <Label key={i} x={q[0]} y={q[1]} place={placeOf(q)} weight="bold" gap={lockShape ? 6 : 11}>
      {names[i]}
    </Label>
  ));

  if (mode === "midsegment") {
    return (
      <WidgetFrame
        hint={lockShape ? undefined : "꼭짓점 A, B, C를 끌어 삼각형 모양을 바꿔 보세요"}
        readout={
          <>
            <Readout label="MN" tone="gold" emphasis>
              {len(mn)}
            </Readout>
            <Readout label="BC" tone="geometry" emphasis>
              {len(bc)}
            </Readout>
            <Readout label="MN ÷ BC" tone="good" emphasis>
              {fmtNum(mn / bc)}
            </Readout>
            <Readout tone="good">MN ∥ BC</Readout>
          </>
        }
        controls={!isLocked(p.lock, "medial") && <Toggle label="세 변의 중점을 모두 잇기" checked={medial} onChange={setMedial} tone="geometry" />}
      >
        <Stage xMin={0} xMax={10} yMin={0} yMax={7} grid={{ step: 1 }} maxHeight={380} label={`삼각형 ABC와 두 변의 중점을 이은 선분 MN. MN ${len(mn)}, BC ${len(bc)}`}>
          <Polygon points={[A, B, C]} tone="ink" weight={2.5} fillOpacity={0.04} />
          {medial && (
            <>
              <Polygon points={[A, M, N]} tone="gold" weight={1} fillOpacity={0.2} />
              <Polygon points={[M, B, L]} tone="geometry" weight={1} fillOpacity={0.2} />
              <Polygon points={[N, L, C]} tone="algebra" weight={1} fillOpacity={0.2} />
              <Polygon points={[M, N, L]} tone="data" weight={1.5} fillOpacity={0.2} />
              <Point x={L[0]} y={L[1]} tone="ink" radius={4} />
              <Label x={L[0]} y={L[1]} place={placeOf(L)} tone="soft">L</Label>
            </>
          )}
          <Segment from={B} to={C} tone="geometry" weight={4} />
          <Segment from={M} to={N} tone="gold" weight={4} />
          <Point x={M[0]} y={M[1]} tone="gold" radius={4.5} />
          <Point x={N[0]} y={N[1]} tone="gold" radius={4.5} />
          <Label x={M[0]} y={M[1]} place={placeOf(M)} tone="gold" weight="bold">M</Label>
          <Label x={N[0]} y={N[1]} place={placeOf(N)} tone="gold" weight="bold">N</Label>
          {vertexLabels}
          {vertexDots}
        </Stage>
      </WidgetFrame>
    );
  }

  const feet: Vec2[] = [L, N, M]; // A, B, C에서 그은 중선의 끝
  const footNames = ["D", "E", "F"];
  const showMed = mode === "centroid" ? medians : medians >= 3 ? 3 : 0;
  const AG = dist(A, G), GD = dist(G, L);
  const tilt = dist(P, G);
  const tip: Vec2 = tilt > 0 ? [P[0] + ((G[0] - P[0]) / tilt) * Math.min(1.4, Math.max(0.6, tilt * 0.7)), P[1] + ((G[1] - P[1]) / tilt) * Math.min(1.4, Math.max(0.6, tilt * 0.7))] : P;
  const six: [Vec2, Vec2][] = [[A, M], [M, B], [B, L], [L, C], [C, N], [N, A]];
  const SIX = ["gold", "geometry", "algebra", "data", "function", "number"] as const;

  return (
    <WidgetFrame
      hint={mode === "balance" ? "받침점 P를 끌어 삼각형 판이 기울지 않는 자리를 찾아보세요" : lockShape ? undefined : "꼭짓점을 끌어 삼각형 모양을 바꿔 보세요"}
      readout={
        mode === "balance" ? (
          <>
            <Readout tone={balanced ? "good" : "bad"} emphasis>
              {balanced ? "균형을 잡았어요! 여기가 무게중심 G예요" : tilt < 1 ? "조금 기울어요. 거의 다 왔어요" : "판이 화살표 쪽으로 기울어요"}
            </Readout>
            {showMed === 3 && (
              <Readout label="AG : GD" tone="gold" emphasis>
                {len(AG)} : {len(GD)} = 2 : 1
              </Readout>
            )}
          </>
        ) : (
          <>
            {showMed >= 2 ? (
              <>
                <Readout label="AG" tone="gold" emphasis>
                  {len(AG)}
                </Readout>
                <Readout label="GD" tone="gold" emphasis>
                  {len(GD)}
                </Readout>
                <Readout label="AG : GD" tone="good" emphasis>
                  2 : 1
                </Readout>
              </>
            ) : (
              <Readout tone="soft">중선을 하나 더 그어 보세요</Readout>
            )}
            {showMed === 3 && <Readout tone="good">세 중선이 한 점 G에서 만나요</Readout>}
            {areas && (
              <Readout label="여섯 조각의 넓이는 모두" tone="geometry">
                {fmtNum(area / 6)}
              </Readout>
            )}
          </>
        )
      }
      controls={
        mode === "balance" ? (
          !isLocked(p.lock, "medians") && <Toggle label="세 중선 그어 보기" checked={medians >= 3} onChange={(v) => setMedians(v ? 3 : 0)} tone="geometry" />
        ) : (
          <>
            {!isLocked(p.lock, "medians") && <Stepper label="중선의 수" value={medians} onChange={setMedians} min={1} max={3} unit="개" tone="geometry" />}
            {!isLocked(p.lock, "areas") && <Toggle label="여섯 조각의 넓이 보기" checked={areas} onChange={setAreas} tone="geometry" />}
          </>
        )
      }
    >
      <Stage
        xMin={0}
        xMax={10}
        yMin={0}
        yMax={7}
        grid={{ step: 1 }}
        maxHeight={380}
        label={mode === "balance" ? `삼각형 판 ABC와 받침점 P. ${balanced ? "균형을 잡았어요" : "기울어 있어요"}` : `삼각형 ABC와 중선 ${showMed}개`}
      >
        <Polygon points={[A, B, C]} tone={balanced ? "good" : "ink"} weight={2.5} fillOpacity={mode === "balance" ? 0.12 : 0.04} />
        {mode === "centroid" && areas && six.map(([Q, R], i) => <Polygon key={i} points={[G, Q, R]} tone={SIX[i]} weight={1} fillOpacity={0.22} />)}
        {feet.slice(0, showMed).map((F, i) => (
          <g key={i}>
            <Segment from={T[i]} to={F} tone="geometry" weight={2.5} />
            <Point x={F[0]} y={F[1]} tone="geometry" radius={4} />
            <Label x={F[0]} y={F[1]} place={placeOf(F)} tone="geometry">{footNames[i]}</Label>
          </g>
        ))}
        {(showMed >= 2 || balanced) && (
          <>
            <Point x={G[0]} y={G[1]} tone="gold" radius={5.5} />
            {mode === "centroid" && <Label x={G[0]} y={G[1]} place="e" tone="gold" weight="bold" gap={10}>G</Label>}
          </>
        )}
        {vertexLabels}
        {vertexDots}
        {mode === "balance" && (
          <>
            {!balanced && <Vector from={P} to={tip} tone="bad" weight={3} />}
            <DragPoint
              x={P[0]}
              y={P[1]}
              label="받침점 P"
              snap={(q) => (dist(q, G) < 0.25 ? G : [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10])}
              constrain={inBox(0.5, 9.5, 0.5, 6.5)}
              keyStep={0.3}
              tone={balanced ? "good" : "brand"}
              radius={9}
              onChange={setP}
              valueText={() => (balanced ? "균형을 잡았어요" : "기울어 있어요")}
            />
            <Label x={P[0]} y={P[1]} place="s" gap={14} tone={balanced ? "good" : "brand"} weight="bold">{balanced ? "G" : "P"}</Label>
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
