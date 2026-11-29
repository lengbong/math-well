"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { AngleMark, DragPoint, Label, Point, Readout, Segment, Stage, Tex, Toggle, WidgetFrame, clamp, fmtCoord, isLocked, onHorizontal, onVertical, useReportState, withDefaults, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "좌표로 재는 거리",
  description: "좌표평면 위의 두 점을 끌면 두 점을 잇는 선분을 빗변으로 하는 직각삼각형이 따라와요. 좌표의 차만으로 거리를 구해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - a, b: 두 점 A, B의 처음 자리(정수 격자). 기본 [-2, -1], [2, 2]
 * - triangle: 직각삼각형(가로·세로 변)을 처음부터 보일지. 기본 true (스위치로 끌 수 있다)
 * - third: "x" | "y" | "free" — 셋째 점 P를 둔다. "x"는 x축 위, "y"는 y축 위, "free"는 어디든.
 *          P가 있으면 선분 PA, PB의 길이를 견준다(같은 거리에 있는 점 찾기).
 * - p: P의 처음 자리. 기본 [0, 0]
 * - showLength: 거리 계산을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["a", "b", "p", "triangle"]
 *
 * onState: { a, b, dx, dy, d2, p: [x, y]|null, pa2: number|null, pb2: number|null }
 *   dx, dy = 좌표의 차(B − A), d2 = 선분 AB의 길이의 제곱
 */
type Params = {
  a?: Vec2;
  b?: Vec2;
  triangle?: boolean;
  third?: "x" | "y" | "free";
  p?: Vec2;
  showLength?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface CoordDistanceTriangleState {
  a: Vec2;
  b: Vec2;
  dx: number;
  dy: number;
  d2: number;
  p: Vec2 | null;
  pa2: number | null;
  pb2: number | null;
}

/** 변의 이름표 자리: 변이 좌표축을 가로지르면 축의 눈금 숫자를 피해 더 긴 쪽의 가운데로 */
const clearMid = (a: number, b: number) => (a * b < 0 ? (Math.abs(a) > Math.abs(b) ? a / 2 : b / 2) : (a + b) / 2);
const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);

/** √n을 가장 간단한 꼴로(n은 음이 아닌 정수) */
function texRoot(n: number): string {
  if (n === 0) return "0";
  let k = 1;
  for (let i = Math.floor(Math.sqrt(n)); i > 1; i--)
    if (n % (i * i) === 0) {
      k = i;
      break;
    }
  const r = n / (k * k);
  if (r === 1) return `${k}`;
  return k === 1 ? `\\sqrt{${r}}` : `${k}\\sqrt{${r}}`;
}
/** √(p² + q²) = √n = 간단한 꼴 */
function texDist(dx: number, dy: number): string {
  const p = Math.abs(dx);
  const q = Math.abs(dy);
  const n = p * p + q * q;
  const simple = texRoot(n);
  const mid = `\\sqrt{${n}}`;
  return `\\sqrt{${p}^2 + ${q}^2} = ${mid}${simple === mid ? "" : ` = ${simple}`}`;
}

export default function CoordDistanceTriangle({ params, onState }: WidgetProps<Params, CoordDistanceTriangleState>) {
  const pr = withDefaults(params, {
    a: [-2, -1] as number[],
    b: [2, 2] as number[],
    triangle: true,
    third: undefined as string | undefined,
    p: [0, 0] as number[],
    showLength: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const third = pr.third === "x" || pr.third === "y" || pr.third === "free" ? pr.third : null;
  const lk = (k: string) => isLocked(pr.lock, k);
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];

  const [A, setA] = useState<Vec2>(() => fit(vec(pr.a, [-2, -1])));
  const [B, setB] = useState<Vec2>(() => fit(vec(pr.b, [2, 2])));
  const [P, setP] = useState<Vec2>(() => {
    const v = fit(vec(pr.p, [0, 0]));
    return third === "x" ? [v[0], 0] : third === "y" ? [0, v[1]] : v;
  });
  const [tri, setTri] = useState(pr.triangle);

  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const d2 = dx * dx + dy * dy;
  const sq = (u: Vec2, v: Vec2) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2;
  const pa2 = third ? sq(P, A) : null;
  const pb2 = third ? sq(P, B) : null;

  useReportState(onState, { a: A, b: B, dx, dy, d2, p: third ? P : null, pa2, pb2 });

  const C: Vec2 = [B[0], A[1]];
  const showTri = tri && !third && dx !== 0 && dy !== 0;
  // 이름표는 선분과 삼각형이 없는 쪽에
  const up = dy >= 0 === dx >= 0;
  const placeA = dx >= 0 ? (up ? "nw" : "sw") : up ? "se" : "ne";
  const placeB = dx >= 0 ? (up ? "nw" : "sw") : up ? "se" : "ne";
  const equal = third && pa2 === pb2 && pa2 !== 0;

  return (
    <WidgetFrame
      hint={third ? "점 P(●)를 끌어 두 점 A, B까지의 거리를 견주어 보세요" : "두 점(●)을 끌어 보세요"}
      readout={
        third ? (
          <>
            <Readout label="P" tone="brand">
              {fmtCoord(P)}
            </Readout>
            <Readout label="선분 PA의 길이" tone="function">
              <Tex>{texDist(P[0] - A[0], P[1] - A[1])}</Tex>
            </Readout>
            <Readout label="선분 PB의 길이" tone="geometry">
              <Tex>{texDist(P[0] - B[0], P[1] - B[1])}</Tex>
            </Readout>
            {equal ? (
              <Readout tone="good" emphasis>
                두 점에서 같은 거리에 있어요!
              </Readout>
            ) : (
              <Readout label="더 가까운 점">{(pa2 as number) < (pb2 as number) ? "A" : "B"}</Readout>
            )}
          </>
        ) : (
          <>
            <Readout label="x좌표의 차" tone="gold">
              <Tex>{`|${B[0]} - ${A[0] < 0 ? `(${A[0]})` : A[0]}| = ${Math.abs(dx)}`}</Tex>
            </Readout>
            <Readout label="y좌표의 차" tone="geometry">
              <Tex>{`|${B[1]} - ${A[1] < 0 ? `(${A[1]})` : A[1]}| = ${Math.abs(dy)}`}</Tex>
            </Readout>
            {pr.showLength && (
              <Readout label="두 점 사이의 거리" tone="brand" emphasis>
                <Tex>{d2 === 0 ? "0" : texDist(dx, dy)}</Tex>
              </Readout>
            )}
          </>
        )
      }
      controls={!third && !lk("triangle") ? <Toggle label="직각삼각형 보기" checked={tri} onChange={setTri} /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={third ? "좌표평면 위의 두 점 A, B와 움직이는 점 P" : "좌표평면 위의 두 점 A, B와 선분 AB"}>
        {showTri && (
          <>
            <Segment from={A} to={C} tone="gold" weight={2.5} />
            <Segment from={C} to={B} tone="geometry" weight={2.5} />
            <AngleMark vertex={C} a={A} b={B} radius={14} tone="soft" />
            <Label x={clearMid(A[0], C[0])} y={A[1]} place={dy >= 0 ? "s" : "n"} gap={A[1] === 0 && dy >= 0 ? 24 : 7} tone="gold" size={13} weight="bold">
              {String(Math.abs(dx))}
            </Label>
            <Label x={C[0]} y={clearMid(A[1], B[1])} place={dx >= 0 ? "e" : "w"} gap={C[0] === 0 && dx < 0 ? 24 : 7} tone="geometry" size={13} weight="bold">
              {String(Math.abs(dy))}
            </Label>
          </>
        )}
        {third ? (
          <>
            <Segment from={P} to={A} tone="function" weight={2.5} />
            <Segment from={P} to={B} tone="geometry" weight={2.5} />
          </>
        ) : (
          d2 > 0 && <Segment from={A} to={B} tone="brand" weight={3} />
        )}
        {lk("a") ? <Point x={A[0]} y={A[1]} tone="function" radius={6} /> : <DragPoint x={A[0]} y={A[1]} label="점 A" tone="function" snap={1} bubble={(v) => `A${fmtCoord(v)}`} valueText={(v) => `A${fmtCoord(v)}`} onChange={(v) => setA(fit(v))} />}
        {lk("b") ? <Point x={B[0]} y={B[1]} tone={third ? "geometry" : "brand"} radius={6} /> : <DragPoint x={B[0]} y={B[1]} label="점 B" tone={third ? "geometry" : "brand"} snap={1} bubble={(v) => `B${fmtCoord(v)}`} valueText={(v) => `B${fmtCoord(v)}`} onChange={(v) => setB(fit(v))} />}
        <Label x={A[0]} y={A[1]} place={third ? "nw" : placeA} gap={12} tone="function" size={13} weight="bold">
          {third || lk("a") ? `A${fmtCoord(A)}` : "A"}
        </Label>
        <Label x={B[0]} y={B[1]} place={third ? "ne" : placeB} gap={12} tone={third ? "geometry" : "brand"} size={13} weight="bold">
          {third || lk("b") ? `B${fmtCoord(B)}` : "B"}
        </Label>
        {third &&
          (lk("p") ? (
            <Point x={P[0]} y={P[1]} tone="brand" radius={6} />
          ) : (
            <DragPoint
              x={P[0]}
              y={P[1]}
              label="점 P"
              tone="brand"
              snap={1}
              constrain={third === "x" ? onHorizontal(0, Math.ceil(xMin), Math.floor(xMax)) : third === "y" ? onVertical(0, Math.ceil(yMin), Math.floor(yMax)) : undefined}
              bubble={(v) => `P${fmtCoord(v)}`}
              valueText={(v) => `P${fmtCoord(v)}`}
              onChange={(v) => setP(fit(v))}
            />
          ))}
        {third && (
          <Label x={P[0]} y={P[1]} place="s" gap={14} tone="brand" size={13} weight="bold">
            P
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}
