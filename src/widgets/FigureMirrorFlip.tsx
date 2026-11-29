"use client";
/**
 * 점과 도형의 대칭이동(고1 공통수학2).
 * 점, 직선, 원, 포물선을 x축, y축, 원점, 직선 y = x에 대칭이동하고
 * 좌표와 식에서 무엇이 바뀌는지 본다.
 *
 * params
 * - figure: "point" | "line" | "circle" | "parabola". 기본 "point"
 * - point: [x, y]. 기본 [3, 1]
 * - line: [A, B, C] 직선 Ax + By + C = 0(정수). 기본 [1, -2, 2]
 * - circle: [중심 x, 중심 y, 반지름]. 기본 [3, 1, 2]
 * - parabola: [k, p, q] 포물선 y = k(x − p)² + q. 기본 [1, 1, 1]
 * - mirror: "x" | "y" | "o" | "yx"(x축, y축, 원점, 직선 y = x). 기본 "x"
 * - showEquation: 식·좌표를 보일지. 기본 true
 * - view: 무대 반 폭. 기본 6
 * - lock: true | ["mirror", "figure"]  ("figure" = 점·중심·꼭짓점 끌기)
 *
 * onState: { figure, mirror, A, image, line }
 *   A = 점(또는 원의 중심, 포물선의 꼭짓점, 직선 위의 한 점), image = A가 옮겨진 점,
 *   line = 대칭이동한 직선의 계수 [A′, B′, C′]("line"만, 아니면 [])
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  FunctionPlot,
  Label,
  Line,
  ParametricPlot,
  Point,
  Readout,
  Segment,
  Segmented,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  inBox,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Place,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "도형의 대칭이동",
  description: "점과 도형을 x축, y축, 원점, 직선 y = x에 대칭이동하며 좌표와 식이 어떻게 바뀌는지 봐요.",
  strand: "geometry",
  lab: true,
};

type Figure = "point" | "line" | "circle" | "parabola";
type Mirror = "x" | "y" | "o" | "yx";
type Params = {
  figure?: Figure;
  point?: number[];
  line?: number[];
  circle?: number[];
  parabola?: number[];
  mirror?: Mirror;
  showEquation?: boolean;
  view?: number;
  lock?: boolean | string[];
};

export interface FigureMirrorFlipState {
  figure: Figure;
  mirror: Mirror;
  A: Vec2;
  image: Vec2;
  line: number[];
}

const MAP: Record<Mirror, (q: Vec2) => Vec2> = {
  x: ([x, y]) => [x, -y || 0],
  y: ([x, y]) => [-x || 0, y],
  o: ([x, y]) => [-x || 0, -y || 0],
  yx: ([x, y]) => [y, x],
};
const NAME: Record<Mirror, string> = { x: "x축", y: "y축", o: "원점", yx: "직선 y = x" };
const RULE: Record<Mirror, string> = {
  x: "(x, y) \\to (x, -y)",
  y: "(x, y) \\to (-x, y)",
  o: "(x, y) \\to (-x, -y)",
  yx: "(x, y) \\to (y, x)",
};
const SWAP: Record<Mirror, string> = {
  x: "y 대신 −y",
  y: "x 대신 −x",
  o: "x 대신 −x, y 대신 −y",
  yx: "x와 y를 서로 바꿔요",
};

const par = (v: string, a: number) => (a === 0 ? v : `(${v} ${a > 0 ? "-" : "+"} ${Math.abs(a)})`);
function terms(parts: [number, string][]): string {
  let out = "";
  for (const [c, v] of parts) {
    if (c === 0) continue;
    const mag = Math.abs(c) === 1 && v ? "" : `${Math.abs(c)}`;
    out += out ? ` ${c > 0 ? "+" : "-"} ${mag}${v}` : `${c < 0 ? "-" : ""}${mag}${v}`;
  }
  return out || "0";
}
const coef = (k: number) => (k === 1 ? "" : k === -1 ? "-" : `${k}`);
const tail = (q: number) => (q === 0 ? "" : ` ${q > 0 ? "+" : "-"} ${Math.abs(q)}`);
const paraTex = (lhs: string, v: string, k: number, p: number, q: number) => `${lhs} = ${coef(k)}${par(v, p)}^2${tail(q)}`;
const pt = (q: Vec2) => `(${q[0]}, ${q[1]})`;

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function FigureMirrorFlip({ params, onState }: WidgetProps<Params, FigureMirrorFlipState>) {
  const p = withDefaults(params, {
    figure: "point" as string,
    point: [3, 1] as number[],
    line: [1, -2, 2] as number[],
    circle: [3, 1, 2] as number[],
    parabola: [1, 1, 1] as number[],
    mirror: "x" as string,
    showEquation: true,
    view: 6,
    lock: false as boolean | string[],
  });
  const figure: Figure = p.figure === "line" || p.figure === "circle" || p.figure === "parabola" ? p.figure : "point";
  const V = clamp(Math.round(p.view), 5, 10);
  const lim = V - 1;
  const [LA, LB, LC] = p.line.length === 3 && (p.line[0] !== 0 || p.line[1] !== 0) ? p.line : [1, -2, 2];
  const r = p.circle.length === 3 && p.circle[2] > 0 ? p.circle[2] : 2;
  const k = p.parabola.length === 3 && p.parabola[0] !== 0 ? p.parabola[0] : 1;

  const [mirror, setMirror] = useState<Mirror>(p.mirror === "y" || p.mirror === "o" || p.mirror === "yx" ? p.mirror : "x");
  const [A, setA] = useState<Vec2>(() => {
    if (figure === "point") return p.point.length === 2 ? [p.point[0], p.point[1]] : [3, 1];
    if (figure === "circle") return [p.circle[0] ?? 3, p.circle[1] ?? 1];
    if (figure === "parabola") return [p.parabola[1] ?? 1, p.parabola[2] ?? 1];
    // 직선 위의 격자점 가운데, 네 가지 대칭에서 모두 눈에 띄게 움직이는 점
    let best: Vec2 = LB !== 0 ? [0, -LC / LB] : [-LC / LA, 0];
    let score = -1;
    for (let x = -lim; x <= lim; x++)
      for (let y = -lim; y <= lim; y++)
        if (LA * x + LB * y + LC === 0) {
          const sc = (x !== 0 ? 1 : 0) + (y !== 0 ? 1 : 0) + (x !== y ? 1 : 0) - Math.hypot(x, y) / 100;
          if (sc > score) {
            score = sc;
            best = [x, y];
          }
        }
    return best;
  });
  const map = MAP[mirror];
  const image = map(A);

  // 대칭이동한 직선의 계수
  let L2 = mirror === "x" ? [LA, -LB, LC] : mirror === "y" ? [-LA, LB, LC] : mirror === "o" ? [-LA, -LB, LC] : [LB, LA, LC];
  if (L2[0] < 0 || (L2[0] === 0 && L2[1] < 0)) L2 = L2.map((v) => -v || 0);
  useReportState(onState, { figure, mirror, A, image, line: figure === "line" ? L2 : [] });

  let beforeTex = "", afterTex = "";
  if (figure === "point") {
    beforeTex = `\\mathrm{P}${pt(A)}`;
    afterTex = `\\mathrm{P'}${pt(image)}`;
  } else if (figure === "line") {
    beforeTex = `${terms([[LA, "x"], [LB, "y"], [LC, ""]])} = 0`;
    afterTex = `${terms([[L2[0], "x"], [L2[1], "y"], [L2[2], ""]])} = 0`;
  } else if (figure === "circle") {
    beforeTex = `${par("x", A[0])}^2 + ${par("y", A[1])}^2 = ${r * r}`;
    afterTex = `${par("x", image[0])}^2 + ${par("y", image[1])}^2 = ${r * r}`;
  } else {
    beforeTex = paraTex("y", "x", k, A[0], A[1]);
    afterTex = mirror === "yx" ? paraTex("x", "y", k, A[0], A[1]) : mirror === "x" ? paraTex("y", "x", -k, A[0], -A[1]) : mirror === "y" ? paraTex("y", "x", k, -A[0], A[1]) : paraTex("y", "x", -k, -A[0], -A[1]);
  }

  const f = (x: number) => k * (x - A[0]) ** 2 + A[1];
  const drawFig = (img: boolean) => {
    const tone: Tone = img ? "brand" : "geometry";
    const c = img ? image : A;
    if (figure === "point") return null;
    if (figure === "circle")
      return (
        <Clip>
          <Circle center={c} r={r} tone={tone} weight={2.5} fill fillOpacity={0.06} />
        </Clip>
      );
    if (figure === "line") {
      const d: Vec2 = [LB, -LA];
      const q1 = img ? map(A) : A;
      const q2 = img ? map([A[0] + d[0], A[1] + d[1]]) : ([A[0] + d[0], A[1] + d[1]] as Vec2);
      return <Line from={q1} to={q2} tone={tone} weight={2.5} />;
    }
    if (!img) return <FunctionPlot f={f} tone={tone} weight={2.5} />;
    const T = Math.sqrt((2 * V + 2) / Math.abs(k));
    return (
      <ParametricPlot
        xy={(t) => {
          const q = map([t, f(t)]);
          return Math.abs(q[0]) > V + 0.3 || Math.abs(q[1]) > V + 0.3 ? [NaN, NaN] : q;
        }}
        t={[A[0] - T, A[0] + T]}
        samples={480}
        tone={tone}
        weight={2.5}
      />
    );
  };

  const same = A[0] === image[0] && A[1] === image[1];
  const mid: Vec2 = [(A[0] + image[0]) / 2, (A[1] + image[1]) / 2];
  const axisDir: Vec2 = mirror === "x" ? [1, 0] : mirror === "y" ? [0, 1] : [1, 1];
  const aName = figure === "point" ? "P" : figure === "circle" ? "C" : figure === "parabola" ? "V" : "A";
  // 이름표는 짝 점에서 멀어지는 쪽에
  const away = (from: Vec2, other: Vec2): Place => {
    const dx = from[0] - other[0], dy = from[1] - other[1];
    if (dx === 0 && dy === 0) return "ne";
    return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "e" : "w") : dy > 0 ? "n" : "s";
  };
  const canDrag = figure !== "line" && !isLocked(p.lock, "figure");
  const dragName = figure === "point" ? "점 P" : figure === "circle" ? "원의 중심" : "포물선의 꼭짓점";

  return (
    <WidgetFrame
      hint={canDrag ? `${dragName}(●)을 끌고, 대칭의 기준을 바꿔 보세요` : "대칭의 기준을 바꿔 보세요"}
      readout={
        <>
          <Readout label={`${NAME[mirror]}에 대칭`} tone="gold" emphasis>
            <Tex>{RULE[mirror]}</Tex>
          </Readout>
          {p.showEquation && (
            <>
              <Readout label="처음" tone="geometry">
                <Tex>{beforeTex}</Tex>
              </Readout>
              <Readout label="대칭이동하면" tone="brand" emphasis>
                <Tex>{afterTex}</Tex>
              </Readout>
              {figure !== "point" && <Readout label="식에서는">{SWAP[mirror]}</Readout>}
            </>
          )}
        </>
      }
      controls={
        !isLocked(p.lock, "mirror") && (
          <Segmented
            label="대칭의 기준"
            value={mirror}
            onChange={setMirror}
            tone="gold"
            options={[
              { value: "x", label: "x축" },
              { value: "y", label: "y축" },
              { value: "o", label: "원점" },
              { value: "yx", label: "직선 y = x" },
            ]}
          />
        )
      }
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} grid={{ step: 1 }} axes maxHeight={440} label={`${NAME[mirror]}에 대칭이동. 처음 ${aName} (${A[0]}, ${A[1]}), 옮겨진 점 (${image[0]}, ${image[1]})`}>
        {mirror === "x" && <Segment from={[-V, 0]} to={[V, 0]} tone="gold" weight={5} opacity={0.45} />}
        {mirror === "y" && <Segment from={[0, -V]} to={[0, V]} tone="gold" weight={5} opacity={0.45} />}
        {mirror === "yx" && (
          <>
            <Segment from={[-V, -V]} to={[V, V]} tone="gold" weight={2.5} dashed />
            <Label x={V - 1.2} y={V - 1.2} place="nw" gap={8} tone="gold" tex="y = x" />
          </>
        )}
        {drawFig(false)}
        {drawFig(true)}
        {!same && (
          <>
            <Segment from={A} to={image} tone="soft" weight={1.5} dashed />
            {mirror !== "o" && <AngleMark vertex={mid} a={A} b={[mid[0] + axisDir[0], mid[1] + axisDir[1]]} radius={8} tone="soft" right />}
          </>
        )}
        {mirror === "o" && <Point x={0} y={0} tone="gold" radius={6} />}
        <Point x={image[0]} y={image[1]} tone="brand" radius={5} />
        {!same && (
          <Label x={image[0]} y={image[1]} place={away(image, A)} gap={11} tone="brand" weight="bold">
            {`${aName}′`}
          </Label>
        )}
        <Label x={A[0]} y={A[1]} place={away(A, image)} gap={12} tone="geometry" weight="bold">
          {aName}
        </Label>
        {canDrag ? (
          <DragPoint x={A[0]} y={A[1]} label={dragName} tone="geometry" radius={7} snap={1} constrain={inBox(-lim, lim, -lim, lim)} onChange={setA} bubble />
        ) : (
          <Point x={A[0]} y={A[1]} tone="geometry" radius={5} />
        )}
      </Stage>
    </WidgetFrame>
  );
}
