"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  fmtCoord,
  fmtNum,
  isLocked,
  onHorizontal,
  texNum,
  texParen,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "두 점 사이 거리 계단",
  description: "두 점을 끌면 가로(주황)·세로(보라) 계단과 초록 빗변이 생겨요. 계단의 두 변으로 피타고라스 정리를 써서 거리를 구해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "pair"(기본) — 두 점 A, B를 끌어 거리 보기
 *         "axisPoint" — A, B는 고정(기본), x축 위의 점 P를 옮겨 PA와 PB를 견주기
 * - A, B: 처음 위치. 기본 [1, 1], [5, 4]
 * - p: axisPoint 모드에서 P의 처음 x좌표. 기본 0
 * - squares: 세 변 위 정사각형을 처음부터 보일지. 기본 false
 * - squaresToggle: 정사각형 토글을 보일지. 기본 true
 * - formula: 좌표를 넣은 식을 값 표시줄에 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-2, 7, -2, 6]
 * - lock: true | ["A", "B", "P"]  (axisPoint에서는 A, B가 늘 잠긴다)
 *
 * onState
 * - pair: { mode, A, B, dx, dy, d2 }  dx = x₂ − x₁, dy = y₂ − y₁, d2 = 거리의 제곱
 * - axisPoint: { mode, A, B, P, pa2, pb2, equal }
 */
type Params = {
  mode?: "pair" | "axisPoint";
  A?: Vec2;
  B?: Vec2;
  p?: number;
  squares?: boolean;
  squaresToggle?: boolean;
  formula?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export type CoordLineDistanceState =
  | { mode: "pair"; A: Vec2; B: Vec2; dx: number; dy: number; d2: number }
  | { mode: "axisPoint"; A: Vec2; B: Vec2; P: Vec2; pa2: number; pb2: number; equal: boolean };

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);

/** √n 을 a√b 꼴로(정수 n ≥ 0) */
export function sqrtParts(n: number): { out: number; inn: number } {
  let out = 1;
  let inn = Math.round(n);
  for (let k = 2; k * k <= inn; k++) {
    while (inn % (k * k) === 0) {
      inn /= k * k;
      out *= k;
    }
  }
  return { out, inn };
}
export function texSqrt(n: number): string {
  const r = Math.round(n);
  if (r === 0) return "0";
  const { out, inn } = sqrtParts(r);
  if (inn === 1) return String(out);
  return `${out === 1 ? "" : out}\\sqrt{${inn}}`;
}

/** 그림 영역 밖을 잘라 내는 묶음 */
function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

const add = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]];

export default function CoordLineDistance({ params, onState }: WidgetProps<Params, CoordLineDistanceState>) {
  const pr = withDefaults(params, {
    mode: "pair" as string,
    A: [1, 1] as number[],
    B: [5, 4] as number[],
    p: 0,
    squares: false,
    squaresToggle: true,
    formula: true,
    view: [-2, 7, -2, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode = pr.mode === "axisPoint" ? "axisPoint" : "pair";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-2, 7, -2, 6];
  const inX = (v: number) => clamp(Math.round(v), Math.ceil(xMin), Math.floor(xMax));
  const inY = (v: number) => clamp(Math.round(v), Math.ceil(yMin), Math.floor(yMax));
  const fit = (v: Vec2): Vec2 => [inX(v[0]), inY(v[1])];

  const [A, setA] = useState<Vec2>(() => fit(vec(pr.A, [1, 1])));
  const [B, setB] = useState<Vec2>(() => fit(vec(pr.B, [5, 4])));
  const [px, setPx] = useState(() => inX(pr.p));
  const [sq, setSq] = useState(pr.squares);

  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const d2 = dx * dx + dy * dy;
  const P: Vec2 = [px, 0];
  const pa2 = (A[0] - px) ** 2 + A[1] ** 2;
  const pb2 = (B[0] - px) ** 2 + B[1] ** 2;
  const equal = pa2 === pb2;

  useReportState(onState, mode === "pair" ? { mode, A, B, dx, dy, d2 } : { mode, A, B, P, pa2, pb2, equal });

  const lockA = mode === "axisPoint" || isLocked(pr.lock, "A");
  const lockB = mode === "axisPoint" || isLocked(pr.lock, "B");

  /* ── 한 쌍의 점에 대한 계단(가로 주황, 세로 보라, 빗변 초록) ── */
  const stairs = (from: Vec2, to: Vec2, hyp: "geometry" | "brand" | "data", showLabels: boolean, faint: boolean, inside = false) => {
    const ddx = to[0] - from[0];
    const ddy = to[1] - from[1];
    const C: Vec2 = [to[0], from[1]];
    const op = faint ? 0.55 : 1;
    return (
      <>
        {ddx !== 0 && <Segment from={from} to={C} tone="gold" weight={faint ? 2 : 3.5} opacity={op} dashed={faint} />}
        {ddy !== 0 && <Segment from={C} to={to} tone="algebra" weight={faint ? 2 : 3.5} opacity={op} dashed={faint} />}
        {(ddx !== 0 || ddy !== 0) && <Segment from={from} to={to} tone={hyp} weight={faint ? 3 : 4} />}
        {showLabels && ddx !== 0 && (
          <Label x={(from[0] + C[0]) / 2} y={from[1]} place={(ddy > 0) !== inside ? "s" : "n"} gap={8} tone="gold" size={14} weight="bold">
            {`가로 ${Math.abs(ddx)}칸`}
          </Label>
        )}
        {showLabels && ddy !== 0 && (
          <Label x={C[0]} y={(C[1] + to[1]) / 2} place={(ddx >= 0) !== inside ? "e" : "w"} gap={8} tone="algebra" size={14} weight="bold">
            {`세로 ${Math.abs(ddy)}칸`}
          </Label>
        )}
      </>
    );
  };

  /* ── 세 변 위의 정사각형(피타고라스) ── */
  const squares = () => {
    if (dx === 0 || dy === 0) return null;
    const C: Vec2 = [B[0], A[1]];
    const offH: Vec2 = [0, -Math.sign(dy) * Math.abs(dx)];
    const offV: Vec2 = [Math.sign(dx) * Math.abs(dy), 0];
    const nHyp: Vec2 = dx * dy > 0 ? [-dy, dx] : [dy, -dx];
    const sqH = [A, C, add(C, offH), add(A, offH)];
    const sqV = [C, B, add(B, offV), add(C, offV)];
    const sqD = [A, B, add(B, nHyp), add(A, nHyp)];
    const mid = (pts: Vec2[]): Vec2 => [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2];
    const mH = mid(sqH);
    const mV = mid(sqV);
    const mD = mid(sqD);
    return (
      <Clip>
        <Polygon points={sqH} tone="gold" fillOpacity={0.22} weight={1.5} />
        <Polygon points={sqV} tone="algebra" fillOpacity={0.22} weight={1.5} />
        <Polygon points={sqD} tone="geometry" fillOpacity={0.16} weight={1.5} />
        <Label x={mH[0]} y={mH[1]} place="c" tone="gold" size={15} weight="bold">{String(dx * dx)}</Label>
        <Label x={mV[0]} y={mV[1]} place="c" tone="algebra" size={15} weight="bold">{String(dy * dy)}</Label>
        <Label x={mD[0]} y={mD[1]} place="c" tone="geometry" size={15} weight="bold">{String(d2)}</Label>
      </Clip>
    );
  };

  const distTex = (sum: number) => (Number.isInteger(Math.sqrt(sum)) ? texSqrt(sum) : `${texSqrt(sum)} \\approx ${texNum(Math.sqrt(sum), { digits: 2 })}`);

  let readout: ReactNode;
  if (mode === "pair") {
    readout =
      d2 === 0 ? (
        <Readout tone="bad">두 점이 겹쳤어요. 거리는 0이에요</Readout>
      ) : (
        <>
          <Readout label="가로" tone="gold">
            {pr.formula ? <Tex>{`|${texNum(B[0])} - ${texParen(A[0])}| = ${Math.abs(dx)}`}</Tex> : `${Math.abs(dx)}칸`}
          </Readout>
          <Readout label="세로" tone="algebra">
            {pr.formula ? <Tex>{`|${texNum(B[1])} - ${texParen(A[1])}| = ${Math.abs(dy)}`}</Tex> : `${Math.abs(dy)}칸`}
          </Readout>
          <Readout label="거리 AB" tone="geometry" emphasis>
            <Tex>{`\\sqrt{${Math.abs(dx)}^2 + ${Math.abs(dy)}^2} = \\sqrt{${d2}}${Number.isInteger(Math.sqrt(d2)) || sqrtParts(d2).out > 1 ? ` = ${distTex(d2)}` : ` \\approx ${texNum(Math.sqrt(d2), { digits: 2 })}`}`}</Tex>
          </Readout>
        </>
      );
  } else {
    readout = (
      <>
        <Readout label="PA²" tone="brand">
          <Tex>{`${texParen(A[0] - px)}^2 + ${texParen(A[1])}^2 = ${pa2}`}</Tex>
        </Readout>
        <Readout label="PB²" tone="data">
          <Tex>{`${texParen(B[0] - px)}^2 + ${texParen(B[1])}^2 = ${pb2}`}</Tex>
        </Readout>
        {equal ? (
          <Readout tone="good" emphasis>
            PA = PB! 두 거리가 같아요
          </Readout>
        ) : (
          <Readout label="더 먼 쪽">{pa2 > pb2 ? "A가 더 멀어요" : "B가 더 멀어요"}</Readout>
        )}
      </>
    );
  }

  const showSqToggle = mode === "pair" && pr.squaresToggle;
  const aName = `A${fmtCoord(A)}`;
  const bName = `B${fmtCoord(B)}`;

  return (
    <WidgetFrame
      hint={mode === "pair" ? "두 점 A, B를 끌어 보세요. 거리는 초록 선이에요" : "x축 위의 점 P를 좌우로 옮겨 보세요"}
      readout={readout}
      controls={showSqToggle ? <Toggle label="세 변 위에 정사각형 그리기" checked={sq} onChange={setSq} tone="geometry" /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={420} label={mode === "pair" ? `두 점 ${aName}, ${josa(bName, "과/와")} 그 사이의 거리` : `x축 위의 점 P와 두 점 A, B`}>
        {mode === "pair" && sq && squares()}
        {mode === "pair" && stairs(A, B, "geometry", true, false, sq && dx !== 0 && dy !== 0)}
        {mode === "axisPoint" && (
          <>
            {stairs(P, A, "brand", false, true)}
            {stairs(P, B, "data", false, true)}
            <Label x={(P[0] + A[0]) / 2} y={(P[1] + A[1]) / 2} place="nw" tone="brand" size={14} weight="bold">PA</Label>
            <Label x={(P[0] + B[0]) / 2} y={(P[1] + B[1]) / 2} place="ne" tone="data" size={14} weight="bold">PB</Label>
          </>
        )}
        {lockA && <Point x={A[0]} y={A[1]} tone="ink" />}
        {lockB && <Point x={B[0]} y={B[1]} tone="ink" />}
        <Label x={A[0]} y={A[1]} place={dx >= 0 ? "w" : "e"} gap={18} weight="bold">{aName}</Label>
        {/* B의 이름표는 세로 선(B에서 A의 높이로 내려가거나 올라가는 보라 선)과 겹치지 않는 쪽에 */}
        <Label x={B[0]} y={B[1]} place={mode === "pair" && dy < 0 ? (dx >= 0 ? "se" : "sw") : dx >= 0 ? "ne" : "nw"} gap={14} weight="bold">{bName}</Label>
        {mode === "axisPoint" && (
          <>
            <Label x={P[0]} y={0} place="s" gap={16} weight="bold" tone="geometry">{`P(${fmtNum(px)}, 0)`}</Label>
            <DragPoint
              x={P[0]}
              y={0}
              snap={1}
              constrain={onHorizontal(0, Math.ceil(xMin), Math.floor(xMax))}
              label="x축 위의 점 P"
              tone="geometry"
              disabled={isLocked(pr.lock, "P")}
              valueText={() => `P(${px}, 0)`}
              onChange={([x]) => setPx(inX(x))}
            />
          </>
        )}
        {!lockA && <DragPoint x={A[0]} y={A[1]} snap={1} label="점 A" tone="ink" valueText={() => `A(${A[0]}, ${A[1]})`} onChange={(v) => setA(fit(v))} />}
        {!lockB && <DragPoint x={B[0]} y={B[1]} snap={1} label="점 B" tone="ink" valueText={() => `B(${B[0]}, ${B[1]})`} onChange={(v) => setB(fit(v))} />}
      </Stage>
    </WidgetFrame>
  );
}
