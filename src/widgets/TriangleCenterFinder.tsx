"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Line,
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
  useStage,
  withDefaults,
  type Place,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "삼각형의 외심과 내심 찾기",
  description: "점 P를 끌어 세 꼭짓점까지의 거리(외심) 또는 세 변까지의 거리(내심)가 모두 같아지는 자리를 찾고, 꼭짓점을 옮기며 그 점이 어디로 가는지 살펴봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "circum" | "in";
type Kind = "acute" | "right" | "obtuse";

/**
 * params
 * - mode: "circum"(외심: 세 꼭짓점까지의 거리) | "in"(내심: 세 변까지의 거리). 기본 "circum"
 * - A, B, C: 꼭짓점의 처음 자리 [x, y](0.5 단위). 기본 (−1, 3), (−3, −1), (3, −1)
 * - find: true면 아이가 점 P를 끌어 그 점을 찾는다(찾으면 원이 그려진다). false면 점과 원을 늘 보여 준다. 기본 true
 * - P: find일 때 P의 처음 자리. 기본 [1.5, 1.5]
 * - lines: 변의 수직이등분선(외심)·각의 이등분선(내심)을 처음부터 보일지. 기본 false
 * - angles: ∠A와 ∠BOC(또는 ∠BIC)의 크기를 값 표시줄에 보일지. 기본 false
 * - lock: true | ["A", "B", "C", "lines"] — 꼭짓점은 못 움직이게, lines는 토글이 사라지게
 *
 * onState: { mode, A, B, C, P, d, atCenter, kind, where, lines, angA }
 *   d = P에서 세 꼭짓점 A, B, C(외심) 또는 세 변 BC, CA, AB(내심)까지의 거리,
 *   kind = "acute" | "right" | "obtuse", where = 외심의 위치 "inside" | "on" | "outside"(내심은 늘 "inside")
 */
type Params = {
  mode?: Mode;
  A?: number[];
  B?: number[];
  C?: number[];
  P?: number[];
  find?: boolean;
  lines?: boolean;
  angles?: boolean;
  lock?: boolean | string[];
};

export type TriangleCenterFinderState = {
  mode: Mode;
  A: Vec2;
  B: Vec2;
  C: Vec2;
  P: Vec2;
  d: [number, number, number];
  atCenter: boolean;
  kind: Kind;
  where: "inside" | "on" | "outside";
  lines: boolean;
  angA: number;
};

const v2 = (a: number[], d: Vec2): Vec2 => (Array.isArray(a) && a.length === 2 && a.every((x) => typeof x === "number") ? [a[0], a[1]] : d);
const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0];
const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];
const mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;

function circumcenter(a: Vec2, b: Vec2, c: Vec2): Vec2 {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const a2 = dot(a, a), b2 = dot(b, b), c2 = dot(c, c);
  return [(a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d, (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d];
}
function incenter(a: Vec2, b: Vec2, c: Vec2): Vec2 {
  const la = dist(b, c), lb = dist(c, a), lc = dist(a, b), s = la + lb + lc;
  return [(la * a[0] + lb * b[0] + lc * c[0]) / s, (la * a[1] + lb * b[1] + lc * c[1]) / s];
}
/** 점 q에서 직선 ab에 내린 수선의 발 */
function foot(q: Vec2, a: Vec2, b: Vec2): Vec2 {
  const ab = sub(b, a);
  const t = dot(sub(q, a), ab) / dot(ab, ab);
  return [a[0] + ab[0] * t, a[1] + ab[1] * t];
}
/** 반직선 a→(a+dir)가 선분 bc와 만나는 점 */
function hit(a: Vec2, dir: Vec2, b: Vec2, c: Vec2): Vec2 {
  const bc = sub(c, b);
  const t = cross(sub(b, a), bc) / cross(dir, bc);
  return [a[0] + dir[0] * t, a[1] + dir[1] * t];
}
const inside = (q: Vec2, a: Vec2, b: Vec2, c: Vec2) => {
  const s1 = cross(sub(b, a), sub(q, a)), s2 = cross(sub(c, b), sub(q, b)), s3 = cross(sub(a, c), sub(q, c));
  return (s1 > 1e-9 && s2 > 1e-9 && s3 > 1e-9) || (s1 < -1e-9 && s2 < -1e-9 && s3 < -1e-9);
};
const placeFrom = (g: Vec2, q: Vec2): Place => (q[1] >= g[1] ? (Math.abs(q[0] - g[0]) < 0.6 ? "n" : q[0] < g[0] ? "nw" : "ne") : q[0] < g[0] ? "sw" : "se");

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function TriangleCenterFinder({ params, onState }: WidgetProps<Params, TriangleCenterFinderState>) {
  const p = withDefaults(params, {
    mode: "circum" as string,
    A: [-1, 3] as number[],
    B: [-3, -1] as number[],
    C: [3, -1] as number[],
    P: [1.5, 1.5] as number[],
    find: true,
    lines: false,
    angles: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "in" ? "in" : "circum";
  const [T, setT] = useState<[Vec2, Vec2, Vec2]>(() => [v2(p.A, [-1, 3]), v2(p.B, [-3, -1]), v2(p.C, [3, -1])]);
  const [Pf, setPf] = useState<Vec2>(() => v2(p.P, [1.5, 1.5]));
  const [lines, setLines] = useState(p.lines);
  const [A, B, C] = T;
  const center = mode === "circum" ? circumcenter(A, B, C) : incenter(A, B, C);
  const G: Vec2 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const atCenter = !p.find || dist(Pf, center) < 1e-9;
  const P: Vec2 = p.find ? Pf : center;

  const dA = dot(sub(B, A), sub(C, A)), dB = dot(sub(A, B), sub(C, B)), dC = dot(sub(A, C), sub(B, C));
  const kind: Kind = Math.min(dA, dB, dC) < -1e-9 ? "obtuse" : Math.abs(dA) < 1e-9 || Math.abs(dB) < 1e-9 || Math.abs(dC) < 1e-9 ? "right" : "acute";
  const where = mode === "in" || kind === "acute" ? "inside" : kind === "right" ? "on" : "outside";
  const feet: [Vec2, Vec2, Vec2] = [foot(P, B, C), foot(P, C, A), foot(P, A, B)];
  const d: [number, number, number] = mode === "circum" ? [r4(dist(P, A)), r4(dist(P, B)), r4(dist(P, C))] : [r4(dist(P, feet[0])), r4(dist(P, feet[1])), r4(dist(P, feet[2]))];
  const equal = atCenter;
  const angA = r4(angleDeg(A, B, C));
  useReportState(onState, { mode, A, B, C, P: [r4(P[0]), r4(P[1])] as Vec2, d, atCenter, kind, where, lines, angA });

  const move = (i: 0 | 1 | 2) => (q: Vec2) => {
    const n: [Vec2, Vec2, Vec2] = [T[0], T[1], T[2]];
    n[i] = q;
    if (Math.abs(cross(sub(n[1], n[0]), sub(n[2], n[0]))) < 4) return; // 너무 납작한 삼각형은 받지 않는다
    setT(n);
    if (mode === "in" && p.find && !inside(Pf, n[0], n[1], n[2])) setPf([Math.round(((n[0][0] + n[1][0] + n[2][0]) / 3) * 10) / 10, Math.round(((n[0][1] + n[1][1] + n[2][1]) / 3) * 10) / 10]);
  };

  const names = mode === "circum" ? ["PA", "PB", "PC"] : ["변 BC까지", "변 CA까지", "변 AB까지"];
  const cName = mode === "circum" ? "O" : "I";
  const len = (x: number) => fmtNum(x, { digits: 2 });
  const radius = mode === "circum" ? dist(center, A) : dist(center, foot(center, B, C));
  const show = atCenter;
  const centerOnStage = Math.abs(center[0]) <= 5 && center[1] >= -3.8 && center[1] <= 4.4;
  const kindText = kind === "acute" ? "예각삼각형 · 외심은 삼각형의 안쪽" : kind === "right" ? "직각삼각형 · 외심은 빗변의 중점" : "둔각삼각형 · 외심은 삼각형의 바깥쪽";
  const verts: { q: Vec2; n: string; i: 0 | 1 | 2 }[] = [
    { q: A, n: "A", i: 0 },
    { q: B, n: "B", i: 1 },
    { q: C, n: "C", i: 2 },
  ];
  const sides: [Vec2, Vec2][] = [[B, C], [C, A], [A, B]];
  const big = angleDeg(center, B, C);

  return (
    <WidgetFrame
      hint={p.find ? (mode === "circum" ? "점 P를 끌어 세 꼭짓점까지의 거리가 같은 곳을 찾아보세요" : "점 P를 끌어 세 변까지의 거리가 같은 곳을 찾아보세요") : "꼭짓점을 끌어 삼각형의 모양을 바꿔 보세요"}
      readout={
        <>
          {p.find ? (
            names.map((n, i) => (
              <Readout key={n} label={n} tone={equal ? "good" : "geometry"} emphasis={equal}>
                {len(d[i])}
              </Readout>
            ))
          ) : (
            <Readout label={mode === "circum" ? "OA = OB = OC" : "세 변까지의 거리"} tone="good">
              {len(d[0])}
            </Readout>
          )}
          {p.find && (
            <Readout tone={equal ? "good" : "soft"} emphasis={equal}>
              {equal ? (mode === "circum" ? "찾았어요! 세 꼭짓점을 지나는 원이 그려져요" : "찾았어요! 세 변에 닿는 원이 그려져요") : "아직 거리가 달라요"}
            </Readout>
          )}
          {mode === "circum" && !p.find && <Readout tone={kind === "acute" ? "geometry" : kind === "right" ? "gold" : "algebra"}>{kindText}</Readout>}
          {p.angles && show && (
            <>
              <Readout label="∠A" tone="gold">{fmtNum(angA, { digits: 1 })}°</Readout>
              {mode === "circum" && angA > 90 + 1e-6 ? (
                <Readout tone="soft">∠A가 둔각일 때는 비교하지 않아요</Readout>
              ) : (
                <Readout label={`∠B${cName}C`} tone="gold">{fmtNum(mode === "circum" && Math.abs(angA - 90) < 1e-6 ? 180 : big, { digits: 1 })}°</Readout>
              )}
            </>
          )}
        </>
      }
      controls={
        !isLocked(p.lock, "lines") && (
          <Toggle label={mode === "circum" ? "세 변의 수직이등분선 보기" : "세 내각의 이등분선 보기"} checked={lines} onChange={setLines} tone="algebra" />
        )
      }
    >
      <Stage
        xMin={-5}
        xMax={5}
        yMin={-3.8}
        yMax={4.4}
        grid={{ step: 1 }}
        maxHeight={420}
        label={`삼각형 ABC와 점 ${p.find ? "P" : cName}. ${names.map((n, i) => `${n} ${len(d[i])}`).join(", ")}`}
      >
        <Clip>
          {show && <Circle center={center} r={radius} tone="good" weight={2} fill fillOpacity={0.06} />}
          {lines &&
            mode === "circum" &&
            sides.map(([a, b], i) => {
              const m = mid(a, b), n: Vec2 = [-(b[1] - a[1]), b[0] - a[0]];
              return (
                <g key={i}>
                  <Line from={m} to={[m[0] + n[0], m[1] + n[1]]} tone="algebra" weight={1.5} dashed />
                  <AngleMark vertex={m} a={b} b={[m[0] + n[0], m[1] + n[1]]} radius={12} tone="algebra" right />
                  <Point x={m[0]} y={m[1]} tone="algebra" radius={3.5} />
                </g>
              );
            })}
          {lines &&
            mode === "in" &&
            verts.map(({ q, i }) => {
              const I = incenter(A, B, C);
              const [a, b] = sides[i];
              return <Segment key={i} from={q} to={hit(q, sub(I, q), a, b)} tone="algebra" weight={1.5} dashed />;
            })}
        </Clip>
        <Polygon points={[A, B, C]} tone="ink" weight={2.5} fillTone="geometry" fillOpacity={0.08} />
        {mode === "circum"
          ? verts.map(({ q, i }) => <Segment key={i} from={P} to={q} tone={equal ? "good" : "geometry"} weight={equal ? 2 : 1.5} dashed={!equal} />)
          : feet.map((f, i) => (
              <g key={i}>
                <Segment from={P} to={f} tone={equal ? "good" : "geometry"} weight={2} dashed={!equal} />
                <AngleMark vertex={f} a={P} b={sides[i][0]} radius={11} tone="ink" right />
              </g>
            ))}
        {p.angles && show && <AngleMark vertex={A} a={B} b={C} radius={22} tone="gold" right={false} />}
        {p.angles && show && !(mode === "circum" && angA > 90 - 1e-6) && <AngleMark vertex={center} a={B} b={C} radius={18} tone="gold" right={false} />}
        {verts.map(({ q, n }) => (
          <Label key={n} x={q[0]} y={q[1]} place={placeFrom(G, q)} gap={12} weight="bold">
            {n}
          </Label>
        ))}
        {show && centerOnStage && <Label x={center[0]} y={center[1]} place="se" gap={10} tone="good" weight="bold">{cName}</Label>}
        {verts.map(({ q, n, i }) =>
          isLocked(p.lock, n) ? (
            <Point key={n} x={q[0]} y={q[1]} radius={5} />
          ) : (
            <DragPoint key={n} x={q[0]} y={q[1]} label={`꼭짓점 ${n}`} snap={0.5} tone="ink" radius={6} constrain={(c) => [Math.max(-4.5, Math.min(4.5, c[0])), Math.max(-3.5, Math.min(4, c[1]))]} onChange={move(i)} />
          ),
        )}
        {p.find ? (
          <DragPoint
            x={P[0]}
            y={P[1]}
            label="점 P"
            tone={equal ? "good" : "brand"}
            snap={(q) => (dist(q, center) < 0.3 ? [center[0], center[1]] : [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10])}
            constrain={mode === "in" ? (q) => (inside(q, A, B, C) ? q : Pf) : undefined}
            keyStep={0.2}
            onChange={setPf}
            valueText={() => names.map((n, i) => `${n} ${len(d[i])}`).join(", ")}
          />
        ) : (
          centerOnStage && <Point x={center[0]} y={center[1]} tone="good" radius={5.5} />
        )}
        {p.find && !show && <Label x={P[0]} y={P[1]} place="ne" gap={12} tone="brand" weight="bold">P</Label>}
      </Stage>
    </WidgetFrame>
  );
}
