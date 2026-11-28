"use client";
/**
 * 원의 접선(중3 원의 성질).
 * - "slide": 가로 직선을 위아래로 옮기며 원과 만나는 점이 2개 → 1개 → 0개로 바뀌는 순간(접할 때)을 찾는다
 * - "pivot": 원 위의 점 T를 지나는 직선을 돌리며, 다른 교점 S가 T와 겹치는(접하는) 순간 OT와 직선이 이루는 각을 본다
 * - "external": 원 밖의 점 P를 끌며 두 접선의 길이 PA, PB가 늘 같은지 본다
 * - "polygon": 세 변(네 변)이 모두 원에 접하는 삼각형(사각형)에서 한 꼭짓점에서 그은 두 접선의 길이를 비교한다
 *
 * params
 * - mode: "slide" | "pivot" | "external" | "polygon". 기본 "external"
 * - r: 반지름. 기본 3("polygon"은 2)
 * - h: "slide" 직선의 처음 높이(중심과의 거리, 0.25 단위). 기본 1.5
 * - angle: "pivot" 직선의 처음 방향(도, +x축에서). 기본 25
 * - P: "external" 점 P의 처음 자리 [x, y](0.5 단위). 기본 [6, 1]
 * - radii: "external"에서 반지름 OA, OB와 선분 OP를 처음부터 보일지. 기본 false
 * - angles: "external"에서 ∠APB, ∠AOB를 보일지. 기본 false
 * - sides: "polygon"의 변의 개수 3 | 4. 기본 3
 * - touch: "polygon" 접점의 처음 각(도, 시계 반대 방향 순서). 기본 삼각형 [270, 30, 140], 사각형 [260, 340, 70, 170]
 * - lock: true | ["P", "radii", "line", "touch"]
 *
 * onState: { mode, r, h, count, tangent, angle, TS, P, OP, PA, PB, angAPB, angAOB, radii, sides, pieces, sumAC, sumBD }
 *   count = 원과 직선이 만나는 점의 개수("slide", "pivot"), tangent = 접하는지,
 *   angle = "pivot"에서 직선과 반지름 OT가 이루는 각(0~90°), TS = T와 다른 교점 S 사이의 거리,
 *   pieces = "polygon"에서 꼭짓점마다 [두 접선의 길이] (A, B, C(, D) 순서), sides = 변의 길이 [AB, BC, CA] 또는 [AB, BC, CD, DA],
 *   sumAC = AB + CD, sumBD = BC + DA (사각형일 때)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Stage,
  Toggle,
  WidgetFrame,
  dist,
  fmtNum,
  isLocked,
  onCircle,
  onVertical,
  useReportState,
  withDefaults,
  type Place,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원의 접선",
  description: "직선을 옮기고 돌리며 원에 접하는 순간을 찾고, 원 밖의 한 점에서 그은 두 접선의 길이를 비교해요.",
  strand: "geometry",
  lab: true,
};

type Mode = "slide" | "pivot" | "external" | "polygon";

type Params = {
  mode?: Mode;
  r?: number;
  h?: number;
  angle?: number;
  P?: number[];
  radii?: boolean;
  angles?: boolean;
  sides?: number;
  touch?: number[];
  lock?: boolean | string[];
};

export type CircleTangentTouchState = {
  mode: Mode;
  r: number;
  h: number;
  count: number;
  tangent: boolean;
  angle: number;
  TS: number;
  P: Vec2;
  OP: number;
  PA: number;
  PB: number;
  angAPB: number;
  angAOB: number;
  radii: boolean;
  sides: number[];
  pieces: number[][];
  sumAC: number;
  sumBD: number;
};

const RAD = Math.PI / 180;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const norm = (deg: number) => ((deg % 360) + 360) % 360;
const angGap = (x: number, y: number) => {
  const g = Math.abs(norm(x) - norm(y));
  return Math.min(g, 360 - g);
};
const ptAt = (c: Vec2, r: number, deg: number): Vec2 => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
const angOf = (c: Vec2, p: Vec2) => norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
const COMPASS: [Place, number][] = [
  ["e", 0],
  ["ne", 45],
  ["n", 90],
  ["nw", 135],
  ["w", 180],
  ["sw", 225],
  ["s", 270],
  ["se", 315],
];
const placeToward = (deg: number): Place => COMPASS.reduce((best, cur) => (angGap(cur[1], deg) < angGap(best[1], deg) ? cur : best))[0];
function freePlace(avoid: number[]): Place {
  let best: Place = "sw";
  let bestGap = -1;
  for (const [pl, d] of COMPASS) {
    const g = avoid.length ? Math.min(...avoid.map((a) => angGap(a, d))) : 180;
    if (g > bestGap + 1e-9) {
      bestGap = g;
      best = pl;
    }
  }
  return best;
}

const O: Vec2 = [0, 0];
const len = (x: number) => fmtNum(x, { digits: 2 });
const deg1 = (x: number) => `${fmtNum(x, { digits: 1 })}°`;

const EMPTY = { h: 0, count: 0, tangent: false, angle: 0, TS: 0, P: [0, 0] as Vec2, OP: 0, PA: 0, PB: 0, angAPB: 0, angAOB: 0, sides: [] as number[], pieces: [] as number[][], sumAC: 0, sumBD: 0 };

export default function CircleTangentTouch({ params, onState }: WidgetProps<Params, CircleTangentTouchState>) {
  const p = withDefaults(params, {
    mode: "external" as string,
    r: undefined as number | undefined,
    h: 1.5,
    angle: 25,
    P: [6, 1] as number[],
    radii: false,
    angles: false,
    sides: 3,
    touch: undefined as number[] | undefined,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "slide" || p.mode === "pivot" || p.mode === "polygon" ? p.mode : "external";
  if (mode === "slide") return <Slide r={typeof p.r === "number" && p.r > 0 ? p.r : 3} h0={p.h} lock={p.lock} onState={onState} />;
  if (mode === "pivot") return <Pivot r={typeof p.r === "number" && p.r > 0 ? p.r : 3} angle0={p.angle} lock={p.lock} onState={onState} />;
  if (mode === "polygon") {
    const n = p.sides === 4 ? 4 : 3;
    const def = n === 3 ? [270, 30, 140] : [260, 340, 70, 170];
    const touch = Array.isArray(p.touch) && p.touch.length === n && p.touch.every((x) => typeof x === "number") ? p.touch : def;
    return <PolygonMode r={typeof p.r === "number" && p.r > 0 ? p.r : 2} n={n} touch0={touch} lock={p.lock} onState={onState} />;
  }
  const P0: Vec2 = Array.isArray(p.P) && p.P.length === 2 ? [p.P[0], p.P[1]] : [6, 1];
  return <External r={typeof p.r === "number" && p.r > 0 ? p.r : 3} P0={P0} radii0={p.radii} angles={p.angles} lock={p.lock} onState={onState} />;
}

type Report = WidgetProps<Params, CircleTangentTouchState>["onState"];

/* ───────── slide: 원과 직선의 위치 관계 ───────── */
function Slide({ r, h0, lock, onState }: { r: number; h0: number; lock: boolean | string[]; onState: Report }) {
  const [h, setH] = useState(h0);
  const d = Math.abs(h);
  const count = d < r - 1e-9 ? 2 : Math.abs(d - r) < 1e-9 ? 1 : 0;
  const half = count === 2 ? Math.sqrt(r * r - h * h) : 0;
  useReportState(onState, { ...EMPTY, mode: "slide", r, radii: false, h: r4(h), count, tangent: count === 1 });
  const H: Vec2 = [0, h];
  const text = count === 2 ? "서로 다른 두 점에서 만나요" : count === 1 ? "한 점에서 만나요 · 접해요" : "만나지 않아요";
  const lim = r + 1.5;
  return (
    <WidgetFrame
      hint="점 H를 위아래로 끌어 직선을 옮겨 보세요"
      readout={
        <>
          <Readout label="중심과 직선 사이의 거리 OH" tone="algebra">{len(d)}</Readout>
          <Readout label="반지름" tone="soft">{len(r)}</Readout>
          <Readout label="만나는 점" tone={count === 1 ? "good" : "geometry"} emphasis={count === 1}>{`${count}개`}</Readout>
          <Readout tone={count === 1 ? "good" : "soft"}>{text}</Readout>
        </>
      }
    >
      <Stage xMin={-lim - 0.5} xMax={lim + 0.5} yMin={-lim} yMax={lim} grid={{ step: 1 }} maxHeight={400} label={`반지름 ${r}인 원과 가로 직선. 중심과 직선 사이의 거리 ${len(d)}, 만나는 점 ${count}개`}>
        <Circle center={O} r={r} tone="ink" weight={2.5} fill fillTone="geometry" fillOpacity={0.06} />
        <Line from={[-1, h]} to={[1, h]} tone={count === 1 ? "good" : "brand"} weight={2.5} />
        {d > 0.05 && (
          <>
            <Segment from={O} to={H} tone="algebra" weight={2} dashed />
            <AngleMark vertex={H} a={O} b={[1, h]} radius={12} tone="algebra" right />
          </>
        )}
        {count === 2 && (
          <>
            <Point x={-half} y={h} tone="geometry" radius={5} />
            <Point x={half} y={h} tone="geometry" radius={5} />
          </>
        )}
        <Point x={0} y={0} radius={4} />
        <Label x={0} y={0} place={h >= 0 ? "sw" : "nw"} gap={9} weight="bold">
          O
        </Label>
        <Label x={0} y={h} place={h >= 0 ? "ne" : "se"} gap={12} tone={count === 1 ? "good" : "brand"} weight="bold">
          {count === 1 ? "H (접점)" : "H"}
        </Label>
        {isLocked(lock, "line") ? (
          <Point x={0} y={h} radius={5} tone="brand" />
        ) : (
          <DragPoint
            x={0}
            y={h}
            label="직선 위의 점 H"
            tone={count === 1 ? "good" : "brand"}
            radius={6}
            snap={[0, 0.25]}
            keyStep={0.25}
            constrain={onVertical(0, -lim + 0.3, lim - 0.3)}
            onChange={(q) => setH(q[1])}
            valueText={() => `거리 ${len(d)}, ${text}`}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── pivot: 원 위의 점을 지나는 직선 돌리기 ───────── */
function Pivot({ r, angle0, lock, onState }: { r: number; angle0: number; lock: boolean | string[]; onState: Report }) {
  const T: Vec2 = [0, -r];
  const arm = 3.5;
  const [th, setTh] = useState(norm(Math.round(angle0)));
  const u: Vec2 = [Math.cos(th * RAD), Math.sin(th * RAD)];
  const TO: Vec2 = [O[0] - T[0], O[1] - T[1]];
  const dotUT = u[0] * TO[0] + u[1] * TO[1];
  const TS = Math.abs(2 * dotUT);
  const tangent = TS < 1e-6;
  const S: Vec2 = [T[0] + u[0] * 2 * dotUT, T[1] + u[1] * 2 * dotUT];
  const phiRaw = Math.acos(Math.max(-1, Math.min(1, dotUT / r))) / RAD; // u와 TO 사이
  const angle = Math.min(phiRaw, 180 - phiRaw);
  const handle: Vec2 = [T[0] + u[0] * arm, T[1] + u[1] * arm];
  // 각 표시: OT와 이루는 각이 90° 이하인 쪽
  const side: Vec2 = dotUT >= 0 ? [T[0] + u[0], T[1] + u[1]] : [T[0] - u[0], T[1] - u[1]];
  useReportState(onState, { ...EMPTY, mode: "pivot", r, radii: false, count: tangent ? 1 : 2, tangent, angle: Math.round(angle * 100) / 100, TS: r4(TS) });

  return (
    <WidgetFrame
      hint="끝의 손잡이를 끌어 점 T를 지나는 직선을 돌려 보세요"
      readout={
        <>
          <Readout label="직선과 OT가 이루는 각" tone={tangent ? "good" : "gold"} emphasis={tangent}>{deg1(angle)}</Readout>
          <Readout label="다른 교점 S까지 TS" tone="geometry">{len(TS)}</Readout>
          <Readout tone={tangent ? "good" : "soft"}>{tangent ? "원과 한 점 T에서만 만나요 · 접선이에요" : "원과 두 점 T, S에서 만나요"}</Readout>
        </>
      }
    >
      <Stage xMin={-5} xMax={5} yMin={-r - arm - 0.5} yMax={r + 1} maxHeight={420} label={`원 O와 원 위의 점 T를 지나는 직선. 직선과 OT가 이루는 각 ${deg1(angle)}, TS ${len(TS)}`}>
        <Circle center={O} r={r} tone="ink" weight={2.5} fill fillTone="geometry" fillOpacity={0.06} />
        <Line from={T} to={handle} tone={tangent ? "good" : "brand"} weight={2.5} />
        <Segment from={O} to={T} tone="algebra" weight={2} />
        <AngleMark vertex={T} a={O} b={side} radius={tangent ? 14 : 20} tone={tangent ? "good" : "gold"} right={tangent} />
        {!tangent && (
          <>
            <Point x={S[0]} y={S[1]} tone="geometry" radius={5} />
            {TS > 0.8 && (
              <Label x={S[0]} y={S[1]} place={placeToward(angOf(O, S))} gap={12} tone="geometry" weight="bold">
                S
              </Label>
            )}
          </>
        )}
        <Point x={0} y={0} radius={4} />
        <Label x={0} y={0} place={freePlace([270, ...(!tangent && TS > 1 ? [angOf(O, S)] : [])])} gap={9} weight="bold">
          O
        </Label>
        <Point x={T[0]} y={T[1]} radius={5} />
        <Label x={T[0]} y={T[1]} place={placeToward((th % 180) + 270)} gap={12} weight="bold">
          T
        </Label>
        {isLocked(lock, "line") ? null : (
          <DragPoint
            x={handle[0]}
            y={handle[1]}
            label="직선을 돌리는 손잡이"
            tone={tangent ? "good" : "brand"}
            radius={7}
            constrain={onCircle(T, arm)}
            keyStep={arm * RAD}
            onChange={(q) => {
              const t = norm(Math.round(angOf(T, q)));
              if (t !== th) setTh(t);
            }}
            valueText={() => `직선과 OT가 이루는 각 ${deg1(angle)}`}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── external: 원 밖의 한 점에서 그은 두 접선 ───────── */
function External({ r, P0, radii0, angles, lock, onState }: { r: number; P0: Vec2; radii0: boolean; angles: boolean; lock: boolean | string[]; onState: Report }) {
  const [P, setP] = useState<Vec2>(P0);
  const [radii, setRadii] = useState(radii0);
  const OP = dist(O, P);
  const phi = angOf(O, P);
  const alpha = Math.acos(r / OP) / RAD;
  const A = ptAt(O, r, phi + alpha);
  const B = ptAt(O, r, phi - alpha);
  const PA = dist(P, A), PB = dist(P, B);
  const angAOB = 2 * alpha;
  const angAPB = 180 - angAOB;
  useReportState(onState, { ...EMPTY, mode: "external", r, radii, P: [r4(P[0]), r4(P[1])] as Vec2, OP: r4(OP), PA: r4(PA), PB: r4(PB), angAPB: r4(angAPB), angAOB: r4(angAOB) });
  const box = { xMin: -r - 1.5, xMax: r + 6, yMin: -r - 2.5, yMax: r + 2.5 };

  return (
    <WidgetFrame
      hint="원 밖의 점 P를 끌어 보세요"
      readout={
        <>
          <Readout label="PA" tone="good" emphasis>{len(PA)}</Readout>
          <Readout label="PB" tone="good" emphasis>{len(PB)}</Readout>
          {radii && <Readout label="OP" tone="algebra">{len(OP)}</Readout>}
          {angles && (
            <>
              <Readout label="∠APB" tone="gold">{deg1(angAPB)}</Readout>
              <Readout label="∠AOB" tone="gold">{deg1(angAOB)}</Readout>
            </>
          )}
        </>
      }
      controls={!isLocked(lock, "radii") && <Toggle label="반지름 OA, OB와 선분 OP 긋기" checked={radii} onChange={setRadii} tone="algebra" />}
    >
      <Stage {...box} grid={{ step: 1 }} maxHeight={400} label={`반지름 ${r}인 원 O와 원 밖의 점 P에서 그은 두 접선. PA ${len(PA)}, PB ${len(PB)}`}>
        <Circle center={O} r={r} tone="ink" weight={2.5} fill fillTone="geometry" fillOpacity={0.06} />
        <Segment from={P} to={A} tone="good" weight={3} />
        <Segment from={P} to={B} tone="good" weight={3} />
        {radii && (
          <>
            <Segment from={O} to={A} tone="algebra" weight={2} />
            <Segment from={O} to={B} tone="algebra" weight={2} />
            <Segment from={O} to={P} tone="algebra" weight={1.5} dashed />
            <AngleMark vertex={A} a={O} b={P} radius={12} tone="algebra" right />
            <AngleMark vertex={B} a={O} b={P} radius={12} tone="algebra" right />
          </>
        )}
        {angles && (
          <>
            <AngleMark vertex={P} a={A} b={B} radius={26} tone="gold" right={false} />
            {radii && <AngleMark vertex={O} a={A} b={B} radius={18} tone="gold" right={false} />}
          </>
        )}
        <Point x={A[0]} y={A[1]} tone="good" radius={4.5} />
        <Point x={B[0]} y={B[1]} tone="good" radius={4.5} />
        <Label x={A[0]} y={A[1]} place={placeToward(phi + alpha)} gap={11} weight="bold">
          A
        </Label>
        <Label x={B[0]} y={B[1]} place={placeToward(phi - alpha)} gap={11} weight="bold">
          B
        </Label>
        <Point x={0} y={0} radius={4} />
        <Label x={0} y={0} place={placeToward(phi + 180)} gap={9} weight="bold">
          O
        </Label>
        <Label x={P[0]} y={P[1]} place={placeToward(phi)} gap={13} tone="brand" weight="bold">
          P
        </Label>
        {isLocked(lock, "P") ? (
          <Point x={P[0]} y={P[1]} radius={5} tone="brand" />
        ) : (
          <DragPoint
            x={P[0]}
            y={P[1]}
            label="원 밖의 점 P"
            tone="brand"
            radius={6}
            snap={0.5}
            constrain={(q) => {
              const c: Vec2 = [Math.max(box.xMin + 0.5, Math.min(box.xMax - 0.5, q[0])), Math.max(box.yMin + 0.5, Math.min(box.yMax - 0.5, q[1]))];
              return dist(O, c) >= r + 0.9 ? c : P;
            }}
            onChange={setP}
            valueText={() => `PA ${len(PA)}, PB ${len(PB)}`}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── polygon: 원에 외접하는 삼각형·사각형 ───────── */
const VTONES: Tone[] = ["gold", "algebra", "function", "data"];

function PolygonMode({ r, n, touch0, lock, onState }: { r: number; n: 3 | 4; touch0: number[]; lock: boolean | string[]; onState: Report }) {
  const [t, setT] = useState<number[]>(() => touch0.map(norm));
  const minGap = n === 3 ? 80 : 60;
  const maxGap = n === 3 ? 136 : 110;
  const gap = (i: number, arr = t) => norm(arr[(i + 1) % n] - arr[i]);
  // 꼭짓점 k(0=A)는 접점 k-1과 k 사이(A는 마지막 접점과 첫 접점 사이)
  const vName = n === 3 ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  const tName = n === 3 ? ["P", "Q", "R"] : ["P", "Q", "R", "S"];
  const verts = vName.map((_, k) => {
    const i = (k - 1 + n) % n; // 앞 접점
    const g = gap(i);
    const dir = t[i] + g / 2;
    return { dir, g, q: ptAt(O, r / Math.cos((g / 2) * RAD), dir), piece: r * Math.tan((g / 2) * RAD), before: i, after: (i + 1) % n };
  });
  const T = t.map((a) => ptAt(O, r, a));
  const sides = vName.map((_, k) => dist(verts[k].q, verts[(k + 1) % n].q));
  const pieces = verts.map((v) => [r4(dist(v.q, T[v.before])), r4(dist(v.q, T[v.after]))]);
  const sumAC = n === 4 ? sides[0] + sides[2] : 0;
  const sumBD = n === 4 ? sides[1] + sides[3] : 0;
  useReportState(onState, { ...EMPTY, mode: "polygon", r, radii: true, sides: sides.map(r4), pieces, sumAC: r4(sumAC), sumBD: r4(sumBD) });

  const move = (i: number) => (q: Vec2) => {
    const a = norm(Math.round(angOf(O, q)));
    if (angGap(a, t[i]) < 1e-9) return;
    const nt = [...t];
    nt[i] = a;
    const g1 = gap((i - 1 + n) % n, nt), g2 = gap(i, nt);
    if (g1 < minGap || g1 > maxGap || g2 < minGap || g2 > maxGap) return;
    setT(nt);
  };

  const sideName = (k: number) => vName[k] + vName[(k + 1) % n];
  const lim = r / Math.cos((maxGap / 2) * RAD) + 0.8;

  return (
    <WidgetFrame
      hint="원 위의 접점을 끌어 도형의 모양을 바꿔 보세요"
      readout={
        n === 3 ? (
          <>
            {verts.map((v, k) => (
              <Readout key={k} label={`${vName[k]}${tName[v.before]} · ${vName[k]}${tName[v.after]}`} tone={VTONES[k]}>
                {`${len(pieces[k][0])} · ${len(pieces[k][1])}`}
              </Readout>
            ))}
          </>
        ) : (
          <>
            {sides.map((sd, k) => (
              <Readout key={k} label={sideName(k)} tone="geometry">{len(sd)}</Readout>
            ))}
            <Readout label="AB + CD" tone="good" emphasis>{len(sumAC)}</Readout>
            <Readout label="BC + DA" tone="good" emphasis>{len(sumBD)}</Readout>
          </>
        )
      }
    >
      <Stage xMin={-lim} xMax={lim} yMin={-lim} yMax={lim} maxHeight={420} label={`세 변이 모두 원에 접하는 ${n === 3 ? "삼각형" : "사각형"}. ${verts.map((v, k) => `${vName[k]}에서 그은 두 접선 ${len(pieces[k][0])}, ${len(pieces[k][1])}`).join(", ")}`}>
        <Circle center={O} r={r} tone="ink" weight={2} fill fillTone="geometry" fillOpacity={0.06} />
        {T.map((q, i) => (
          <g key={i}>
            <Segment from={O} to={q} tone="soft" weight={1.25} dashed />
            <AngleMark vertex={q} a={O} b={verts[(i + 1) % n].q} radius={10} tone="soft" right />
          </g>
        ))}
        {verts.map((v, k) => (
          <g key={k}>
            <Segment from={v.q} to={T[v.before]} tone={VTONES[k]} weight={3.5} />
            <Segment from={v.q} to={T[v.after]} tone={VTONES[k]} weight={3.5} />
          </g>
        ))}
        <Point x={0} y={0} radius={3.5} />
        <Label x={0} y={0} place={freePlace(t)} gap={8} weight="bold">
          O
        </Label>
        {verts.map((v, k) => (
          <g key={k}>
            <Point x={v.q[0]} y={v.q[1]} radius={4} />
            <Label x={v.q[0]} y={v.q[1]} place={placeToward(v.dir)} gap={10} tone={VTONES[k]} weight="bold">
              {vName[k]}
            </Label>
          </g>
        ))}
        {T.map((q, i) => (
          <Label key={i} x={q[0]} y={q[1]} place={placeToward(t[i])} gap={12} weight="bold">
            {tName[i]}
          </Label>
        ))}
        {T.map((q, i) =>
          isLocked(lock, "touch") ? (
            <Point key={i} x={q[0]} y={q[1]} radius={5} />
          ) : (
            <DragPoint key={i} x={q[0]} y={q[1]} label={`접점 ${tName[i]}`} tone="ink" radius={6} constrain={onCircle(O, r)} keyStep={r * RAD * 2} onChange={move(i)} />
          ),
        )}
      </Stage>
    </WidgetFrame>
  );
}
