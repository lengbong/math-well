"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  Toggle,
  WidgetFrame,
  angleDeg,
  dist,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Place,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "평행사변형과 사각형 가족",
  description: "꼭짓점을 끌어 사각형의 모양을 바꾸며 변·각·대각선의 성질이 언제 성립하는지, 어떤 조건을 더하면 직사각형·마름모·정사각형이 되는지 살펴봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "para" | "free";
export type QuadType = "정사각형" | "직사각형" | "마름모" | "평행사변형" | "등변사다리꼴" | "사다리꼴" | "사각형";

/**
 * 사각형 ABCD(A 왼쪽 위 → B 왼쪽 아래 → C 오른쪽 아래 → D 오른쪽 위, 시계 반대 방향). 꼭짓점은 0.5칸 격자에 붙는다.
 * params
 * - mode: "para"(A, B, C를 끌면 D = A + C − B로 따라와 늘 평행사변형) | "free"(네 꼭짓점을 따로 끈다). 기본 "para"
 * - A, B, C, D: 처음 자리 [x, y]. 기본 (−2, 2), (−4, −2), (2, −2), (4, 2). para 모드에서는 D를 무시한다
 * - show: 보여 줄 것의 목록. "sides"(변의 길이) | "angles"(네 내각) | "diagonals"(대각선과 교점 O에서 꼭짓점까지의 길이)
 *         | "conditions"(평행사변형이 되는 다섯 조건 점검표) | "family"(직각·같은 변·대각선 조건과 사각형의 이름). 기본 ["sides", "angles"]
 * - lock: true | ["A", "B", "C", "D", "diagonals"] — 꼭짓점은 못 움직이게, diagonals는 토글이 사라지게
 *
 * onState: { mode, A, B, C, D, par, eq, angEq, bisect, onePair, isPara, right, allEq, diagEq, diagPerp, type, angles, sides }
 *   par = [AB∥DC, AD∥BC], eq = [AB=DC, AD=BC], angEq = [∠A=∠C, ∠B=∠D], bisect = 두 대각선이 서로를 이등분,
 *   onePair = 한 쌍의 대변이 평행하고 길이가 같음, right = 네 각이 모두 직각, allEq = 네 변의 길이가 모두 같음,
 *   angles = [∠A, ∠B, ∠C, ∠D], sides = [AB, BC, CD, DA]
 */
type Params = {
  mode?: Mode;
  A?: number[];
  B?: number[];
  C?: number[];
  D?: number[];
  show?: string[];
  lock?: boolean | string[];
};

export type ParallelogramQuadExplorerState = {
  mode: Mode;
  A: Vec2;
  B: Vec2;
  C: Vec2;
  D: Vec2;
  par: [boolean, boolean];
  eq: [boolean, boolean];
  angEq: [boolean, boolean];
  bisect: boolean;
  onePair: boolean;
  isPara: boolean;
  right: boolean;
  allEq: boolean;
  diagEq: boolean;
  diagPerp: boolean;
  type: QuadType;
  angles: [number, number, number, number];
  sides: [number, number, number, number];
};

type Quad = [Vec2, Vec2, Vec2, Vec2];
const v2 = (a: number[], d: Vec2): Vec2 => (Array.isArray(a) && a.length === 2 && a.every((x) => typeof x === "number") ? [a[0], a[1]] : d);
const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0];
const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];
const mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const z = (v: number) => Math.abs(v) < 1e-9;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const inStage = (q: Vec2) => Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 3.5;
/** 시계 반대 방향으로 볼록하고 너무 납작하지 않은지 */
const convex = (q: Quad) => [0, 1, 2, 3].every((i) => cross(sub(q[(i + 1) % 4], q[i]), sub(q[(i + 2) % 4], q[(i + 1) % 4])) >= 1);
const outward = (g: Vec2, q: Vec2): Place => {
  const dx = q[0] - g[0], dy = q[1] - g[1];
  if (Math.abs(dx) < 0.35 * Math.abs(dy)) return dy > 0 ? "n" : "s";
  if (Math.abs(dy) < 0.35 * Math.abs(dx)) return dx > 0 ? "e" : "w";
  return dy > 0 ? (dx > 0 ? "ne" : "nw") : dx > 0 ? "se" : "sw";
};

export default function ParallelogramQuadExplorer({ params, onState }: WidgetProps<Params, ParallelogramQuadExplorerState>) {
  const p = withDefaults(params, {
    mode: "para" as string,
    A: [-2, 2] as number[],
    B: [-4, -2] as number[],
    C: [2, -2] as number[],
    D: [4, 2] as number[],
    show: ["sides", "angles"] as string[],
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "free" ? "free" : "para";
  const [Q, setQ] = useState<Quad>(() => {
    const a = v2(p.A, [-2, 2]), b = v2(p.B, [-4, -2]), c = v2(p.C, [2, -2]);
    const d: Vec2 = mode === "para" ? [a[0] + c[0] - b[0], a[1] + c[1] - b[1]] : v2(p.D, [4, 2]);
    return [a, b, c, d];
  });
  const has = (k: string) => p.show.includes(k);
  const [diag, setDiag] = useState(has("diagonals"));
  const [A, B, C, D] = Q;

  const AB = sub(B, A), DC = sub(C, D), AD = sub(D, A), BC = sub(C, B);
  const par: [boolean, boolean] = [z(cross(AB, DC)), z(cross(AD, BC))];
  const eq: [boolean, boolean] = [z(dot(AB, AB) - dot(DC, DC)), z(dot(AD, AD) - dot(BC, BC))];
  const angles: [number, number, number, number] = [r4(angleDeg(A, B, D)), r4(angleDeg(B, A, C)), r4(angleDeg(C, B, D)), r4(angleDeg(D, C, A))];
  const angEq: [boolean, boolean] = [Math.abs(angles[0] - angles[2]) < 1e-3, Math.abs(angles[1] - angles[3]) < 1e-3];
  const O = mid(A, C);
  const bisect = z(A[0] + C[0] - B[0] - D[0]) && z(A[1] + C[1] - B[1] - D[1]);
  const onePair = (par[0] && eq[0]) || (par[1] && eq[1]);
  const isPara = par[0] && par[1];
  const right = z(dot(AB, AD)) && z(dot(AB, BC)) && z(dot(BC, DC)) && z(dot(DC, AD));
  const allEq = eq[0] && eq[1] && z(dot(AB, AB) - dot(AD, AD));
  const dAC = sub(C, A), dBD = sub(D, B);
  const diagEq = z(dot(dAC, dAC) - dot(dBD, dBD));
  const diagPerp = z(dot(dAC, dBD));
  const type: QuadType = isPara
    ? right && allEq
      ? "정사각형"
      : right
        ? "직사각형"
        : allEq
          ? "마름모"
          : "평행사변형"
    : par[0] !== par[1]
      ? diagEq
        ? "등변사다리꼴"
        : "사다리꼴"
      : "사각형";
  const sides: [number, number, number, number] = [r4(dist(A, B)), r4(dist(B, C)), r4(dist(C, D)), r4(dist(D, A))];
  useReportState(onState, { mode, A, B, C, D, par, eq, angEq, bisect, onePair, isPara, right, allEq, diagEq, diagPerp, type, angles, sides });

  const move = (i: 0 | 1 | 2 | 3) => (q: Vec2) => {
    const n: Quad = [Q[0], Q[1], Q[2], Q[3]];
    n[i] = q;
    if (mode === "para") n[3] = [n[0][0] + n[2][0] - n[1][0], n[0][1] + n[2][1] - n[1][1]];
    if (!inStage(n[3]) || !convex(n)) return;
    setQ(n);
  };

  const G: Vec2 = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4];
  const len = (x: number) => fmtNum(x, { digits: 2 });
  const deg = (x: number) => `${fmtNum(x, { digits: 1 })}°`;
  const t1: Tone = par[0] ? "geometry" : "ink";
  const t2: Tone = par[1] ? "brand" : "ink";
  const names = ["A", "B", "C", "D"] as const;
  // 두 대각선의 교점(볼록 사각형이라 늘 있다)
  const tX = cross(sub(B, A), dBD) / cross(dAC, dBD);
  const X: Vec2 = bisect ? O : [A[0] + dAC[0] * tX, A[1] + dAC[1] * tX];
  const chip = (ok: boolean, text: string) => (
    <Readout key={text} tone={ok ? "good" : "soft"} emphasis={ok}>
      {ok ? "✓" : "✗"} {text}
    </Readout>
  );
  const sideMid: { m: Vec2; v: number; t: Tone }[] = [
    { m: mid(A, B), v: sides[0], t: t1 },
    { m: mid(B, C), v: sides[1], t: t2 },
    { m: mid(C, D), v: sides[2], t: t1 },
    { m: mid(D, A), v: sides[3], t: t2 },
  ];

  return (
    <WidgetFrame
      hint={mode === "para" ? "꼭짓점 A, B, C를 끌어 보세요. D는 평행사변형이 되도록 따라와요" : "꼭짓점을 끌어 사각형의 모양을 바꿔 보세요"}
      readout={
        <>
          {has("family") && (
            <Readout label="이 사각형은" tone={type === "사각형" ? "soft" : "gold"} emphasis>
              {type}
            </Readout>
          )}
          {has("sides") && (
            <>
              <Readout label="AB" tone={eq[0] ? "good" : "soft"}>{len(sides[0])}</Readout>
              <Readout label="DC" tone={eq[0] ? "good" : "soft"}>{len(sides[2])}</Readout>
              <Readout label="AD" tone={eq[1] ? "good" : "soft"}>{len(sides[3])}</Readout>
              <Readout label="BC" tone={eq[1] ? "good" : "soft"}>{len(sides[1])}</Readout>
            </>
          )}
          {diag && (
            <>
              <Readout label="OA" tone={bisect ? "good" : "soft"}>{len(dist(X, A))}</Readout>
              <Readout label="OC" tone={bisect ? "good" : "soft"}>{len(dist(X, C))}</Readout>
              <Readout label="OB" tone={bisect ? "good" : "soft"}>{len(dist(X, B))}</Readout>
              <Readout label="OD" tone={bisect ? "good" : "soft"}>{len(dist(X, D))}</Readout>
            </>
          )}
          {has("conditions") && (
            <>
              {chip(par[0] && par[1], "두 쌍의 대변이 각각 평행")}
              {chip(eq[0] && eq[1], "두 쌍의 대변의 길이가 각각 같음")}
              {chip(angEq[0] && angEq[1], "두 쌍의 대각의 크기가 각각 같음")}
              {chip(bisect, "두 대각선이 서로를 이등분")}
              {chip(onePair, "한 쌍의 대변이 평행하고 길이가 같음")}
            </>
          )}
          {has("family") && (
            <>
              {chip(right, mode === "para" ? "한 내각이 직각" : "네 내각이 모두 직각")}
              {chip(allEq, mode === "para" ? "이웃하는 두 변의 길이가 같음" : "네 변의 길이가 모두 같음")}
              {chip(diagEq, "두 대각선의 길이가 같음")}
              {chip(diagPerp, "두 대각선이 서로 수직")}
            </>
          )}
          {has("conditions") && (
            <Readout tone={isPara ? "good" : "soft"} emphasis={isPara}>
              {isPara ? "평행사변형이에요" : "평행사변형이 아니에요"}
            </Readout>
          )}
        </>
      }
      controls={!isLocked(p.lock, "diagonals") && <Toggle label="대각선 긋기" checked={diag} onChange={setDiag} tone="algebra" />}
    >
      <Stage xMin={-5.6} xMax={5.6} yMin={-4.1} yMax={4.1} grid={{ step: 1 }} maxHeight={420} label={`사각형 ABCD. ${type}. 변 AB ${len(sides[0])}, BC ${len(sides[1])}, CD ${len(sides[2])}, DA ${len(sides[3])}`}>
        <Polygon points={[A, B, C, D]} tone="ink" weight={1} fillTone={isPara ? "geometry" : "soft"} fillOpacity={0.1} />
        {diag && (
          <>
            <Segment from={A} to={C} tone="algebra" weight={2} dashed />
            <Segment from={B} to={D} tone="algebra" weight={2} dashed />
            {has("family") && <AngleMark vertex={X} a={A} b={B} radius={13} tone="algebra" />}
            <Point x={X[0]} y={X[1]} tone="algebra" radius={4} />
            <Label x={X[0]} y={X[1]} place="s" gap={10} tone="algebra" weight="bold">O</Label>
          </>
        )}
        <Segment from={A} to={B} tone={t1} weight={3} />
        <Segment from={D} to={C} tone={t1} weight={3} />
        <Segment from={A} to={D} tone={t2} weight={3} />
        <Segment from={B} to={C} tone={t2} weight={3} />
        {has("angles") &&
          Q.map((q, i) => (
            <AngleMark key={i} vertex={q} a={Q[(i + 1) % 4]} b={Q[(i + 3) % 4]} radius={20} tone={angEq[i % 2] ? "good" : "gold"} label={deg(angles[i])} />
          ))}
        {has("sides") && !has("angles") && sideMid.map((s, i) => <Label key={i} x={s.m[0]} y={s.m[1]} place={outward(G, s.m)} tone={s.t === "ink" ? "soft" : s.t}>{len(s.v)}</Label>)}
        {Q.map((q, i) => (
          <Label key={i} x={q[0]} y={q[1]} place={outward(G, q)} gap={13} weight="bold">
            {names[i]}
          </Label>
        ))}
        {Q.map((q, i) =>
          isLocked(p.lock, names[i]) || (mode === "para" && i === 3) ? (
            <Point key={i} x={q[0]} y={q[1]} radius={5} tone={mode === "para" && i === 3 ? "soft" : "ink"} />
          ) : (
            <DragPoint key={i} x={q[0]} y={q[1]} label={`꼭짓점 ${names[i]}`} snap={0.5} constrain={(c) => [Math.max(-5, Math.min(5, c[0])), Math.max(-3.5, Math.min(3.5, c[1]))]} onChange={move(i as 0 | 1 | 2 | 3)} />
          ),
        )}
      </Stage>
    </WidgetFrame>
  );
}
