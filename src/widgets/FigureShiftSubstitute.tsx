"use client";
/**
 * 점과 도형의 평행이동(고1 공통수학2).
 * 처음 도형(점선)을 x축 방향으로 a, y축 방향으로 b만큼 옮긴다.
 * 새 도형 위의 점 Q를 고르면, Q가 처음 도형의 어느 점에서 왔는지(a, b만큼 되돌린 점)를 보여 준다.
 * "되돌린 점이 처음 식을 만족한다"가 곧 새 도형의 식 f(x − a, y − b) = 0 이다.
 *
 * params
 * - figure: "point" | "line" | "circle" | "parabola". 기본 "circle"
 * - point: [x, y] 처음 점. 기본 [1, 2]
 * - line: [A, B, C] 처음 직선 Ax + By + C = 0(정수). 기본 [2, -1, 1]
 * - circle: [반지름의 제곱] 처음 원 x² + y² = r²(중심은 원점). 기본 5
 * - k: 처음 포물선 y = kx². 기본 1
 * - a, b: 처음 옮긴 양(정수). 기본 0, 0
 * - range: a, b의 범위(−range ~ range). 기본 5
 * - probe: 새 도형 위의 점 Q와 되돌린 점을 보일지. 기본 true("point"에서는 쓰지 않는다)
 * - showEquation: 식을 보일지. 기본 true(퍼즐에서는 false)
 * - target: [a, b] 이만큼 옮긴 자리를 초록 점선으로 보인다(퍼즐용)
 * - view: 무대 반 폭. 기본 7
 * - lock: true | ["a", "b"]
 *
 * onState: { figure, a, b, Q, pre, C, onTarget }
 *   Q = 새 도형 위의 점(없으면 null), pre = Q를 되돌린 점, C = 옮긴 직선 Ax + By + C′ = 0 의 C′("line"만, 아니면 0)
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  FunctionPlot,
  Label,
  Line,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  Vector,
  WidgetFrame,
  clamp,
  fmtNum,
  fmtSigned,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Place,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "도형의 평행이동",
  description: "점, 직선, 원, 포물선을 옮기며 새 도형 위의 점이 어디에서 왔는지 되짚어, 식에서 x 대신 x − a가 들어가는 까닭을 봐요.",
  strand: "geometry",
  lab: true,
};

type Figure = "point" | "line" | "circle" | "parabola";
type Params = {
  figure?: Figure;
  point?: number[];
  line?: number[];
  circle?: number;
  k?: number;
  a?: number;
  b?: number;
  range?: number;
  probe?: boolean;
  showEquation?: boolean;
  target?: number[];
  view?: number;
  lock?: boolean | string[];
};

export interface FigureShiftSubstituteState {
  figure: Figure;
  a: number;
  b: number;
  Q: Vec2 | null;
  pre: Vec2 | null;
  C: number;
  onTarget: boolean;
}

const sh = (v: string, a: number) => (a === 0 ? v : `${v} ${a > 0 ? "-" : "+"} ${Math.abs(a)}`);
const par = (v: string, a: number) => (a === 0 ? v : `(${sh(v, a)})`);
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
const COMPASS: [Place, number][] = [["e", 0], ["ne", 45], ["n", 90], ["nw", 135], ["w", 180], ["sw", 225], ["s", 270], ["se", 315]];
function placeToward(dx: number, dy: number): Place {
  const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
  const gap = (x: number) => Math.min(Math.abs(x - deg), 360 - Math.abs(x - deg));
  return COMPASS.reduce((best, cur) => (gap(cur[1]) < gap(best[1]) ? cur : best))[0];
}

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function FigureShiftSubstitute({ params, onState }: WidgetProps<Params, FigureShiftSubstituteState>) {
  const p = withDefaults(params, {
    figure: "circle" as string,
    point: [1, 2] as number[],
    line: [2, -1, 1] as number[],
    circle: 5,
    k: 1,
    a: 0,
    b: 0,
    range: 5,
    probe: true,
    showEquation: true,
    target: undefined as number[] | undefined,
    view: 7,
    lock: false as boolean | string[],
  });
  const figure: Figure = p.figure === "point" || p.figure === "line" || p.figure === "parabola" ? p.figure : "circle";
  const V = clamp(Math.round(p.view), 5, 10);
  const R = clamp(Math.round(p.range), 1, V - 1);
  const [a, setA] = useState(() => clamp(Math.round(p.a), -R, R));
  const [b, setB] = useState(() => clamp(Math.round(p.b), -R, R));
  const [qSel, setQSel] = useState<number | null>(null);

  const P0: Vec2 = p.point.length === 2 ? [p.point[0], p.point[1]] : [1, 2];
  const [A, B, C] = p.line.length === 3 && (p.line[0] !== 0 || p.line[1] !== 0) ? p.line : [2, -1, 1];
  const r2 = p.circle > 0 ? p.circle : 5;
  const k = p.k !== 0 ? p.k : 1;

  // 처음 도형 위의 격자점들(점 Q가 다닐 자리)
  const base: Vec2[] = [];
  if (figure !== "point") {
    for (let x = -V; x <= V; x++)
      for (let y = -V; y <= V; y++) {
        const on = figure === "line" ? A * x + B * y + C === 0 : figure === "circle" ? x * x + y * y === r2 : Math.abs(k * x * x - y) < 1e-9;
        if (on) base.push([x, y]);
      }
    if (figure === "circle") base.sort((s, t) => Math.atan2(s[1], s[0]) - Math.atan2(t[1], t[0]));
  }
  // 손잡이가 놓이는 처음 자리
  let anchorIdx = -1;
  let anchor: Vec2 = [0, 0];
  if (figure === "point") anchor = P0;
  else if (figure !== "circle" && base.length) {
    anchorIdx = base.reduce((best, q, i) => (Math.hypot(q[0], q[1]) < Math.hypot(base[best][0], base[best][1]) ? i : best), 0);
    anchor = base[anchorIdx];
  }
  const inView = (q: Vec2) => Math.abs(q[0]) <= V - 0.5 && Math.abs(q[1]) <= V - 0.5;
  const cands = base.map((_, i) => i).filter((i) => i !== anchorIdx && inView(base[i]) && inView([base[i][0] + a, base[i][1] + b]));
  const want = qSel ?? (figure === "circle" ? Math.floor(base.length * 0.6) : anchorIdx + 1);
  const qi = p.probe && cands.length ? cands.reduce((best, i) => (Math.abs(i - want) < Math.abs(best - want) ? i : best), cands[0]) : -1;
  const pre: Vec2 | null = qi >= 0 ? base[qi] : null;
  const Q: Vec2 | null = pre ? [pre[0] + a, pre[1] + b] : null;

  const tgt: Vec2 | null = Array.isArray(p.target) && p.target.length === 2 ? [p.target[0], p.target[1]] : null;
  const C2 = C - A * a - B * b;
  const onTarget = !!tgt && (figure === "line" ? C - A * tgt[0] - B * tgt[1] === C2 : tgt[0] === a && tgt[1] === b);
  useReportState(onState, { figure, a, b, Q, pre, C: figure === "line" ? C2 : 0, onTarget });

  const lkA = isLocked(p.lock, "a"), lkB = isLocked(p.lock, "b");
  const moved = a !== 0 || b !== 0;
  const H: Vec2 = [anchor[0] + a, anchor[1] + b];

  let baseTex = "", newTex = "", simpTex = "";
  if (figure === "line") {
    baseTex = `${terms([[A, "x"], [B, "y"], [C, ""]])} = 0`;
    const tx = A === 0 ? "" : `${coef(A)}${par("x", a)}`;
    const ty = B === 0 ? "" : `${tx ? (B > 0 ? " + " : " - ") : B < 0 ? "-" : ""}${Math.abs(B) === 1 ? "" : Math.abs(B)}${par("y", b)}`;
    newTex = `${tx}${ty}${C === 0 ? "" : ` ${C > 0 ? "+" : "-"} ${Math.abs(C)}`} = 0`;
    simpTex = `${terms([[A, "x"], [B, "y"], [C2, ""]])} = 0`;
  } else if (figure === "circle") {
    baseTex = `x^2 + y^2 = ${r2}`;
    newTex = `${par("x", a)}^2 + ${par("y", b)}^2 = ${r2}`;
  } else if (figure === "parabola") {
    baseTex = `y = ${coef(k)}x^2`;
    newTex = `${sh("y", b)} = ${coef(k)}${par("x", a)}^2`;
  }
  const moveText = moved ? [a !== 0 ? `x축 방향으로 ${fmtNum(a)}` : "", b !== 0 ? `y축 방향으로 ${fmtNum(b)}` : ""].filter(Boolean).join(", ") : "아직 옮기지 않았어요";

  const draw = (dx: number, dy: number, tone: Tone, dashed: boolean, weight: number) => {
    if (figure === "point") return <Point x={P0[0] + dx} y={P0[1] + dy} tone={tone} radius={5} hollow={dashed} />;
    if (figure === "line") {
      const q: Vec2 = B !== 0 ? [dx, -C / B + dy] : [-C / A + dx, dy];
      return <Line from={q} to={[q[0] + B, q[1] - A]} tone={tone} dashed={dashed} weight={weight} />;
    }
    if (figure === "circle")
      return (
        <Clip>
          <Circle center={[dx, dy]} r={Math.sqrt(r2)} tone={tone} dashed={dashed} weight={weight} />
        </Clip>
      );
    return <FunctionPlot f={(x) => k * (x - dx) ** 2 + dy} tone={tone} dashed={dashed} weight={weight} />;
  };

  const nearestCand = (q: Vec2) => cands.reduce((best, i) => (Math.hypot(base[i][0] + a - q[0], base[i][1] + b - q[1]) < Math.hypot(base[best][0] + a - q[0], base[best][1] + b - q[1]) ? i : best), cands[0] ?? 0);
  const at = (i: number): Vec2 => [base[i][0] + a, base[i][1] + b];
  const qSnap: Constraint = Object.assign((q: Vec2) => at(nearestCand(q)), {
    along: (q: Vec2, dir: 1 | -1) => {
      const pos = cands.indexOf(nearestCand(q));
      return at(cands[(pos + dir + cands.length) % cands.length]);
    },
  });
  const qPlace: Place = !Q ? "ne" : figure === "circle" ? placeToward(Q[0] - a, Q[1] - b) : figure === "line" ? placeToward(A, B) : Q[0] >= a ? (k > 0 ? "se" : "ne") : k > 0 ? "sw" : "nw";

  return (
    <WidgetFrame
      hint={lkA && lkB ? (Q ? "새 도형 위의 점 Q(●)를 끌어 보세요" : undefined) : figure === "point" ? "점(●)을 끌어 옮겨 보세요" : "손잡이(●)를 끌어 도형을 옮겨 보세요"}
      readout={
        <>
          <Readout label="옮긴 양" tone="gold">{moveText}</Readout>
          {figure === "point" ? (
            <>
              <Readout label="처음 점 P">{`(${fmtNum(P0[0])}, ${fmtNum(P0[1])})`}</Readout>
              <Readout label="옮긴 점 P′" tone="geometry" emphasis>
                <Tex>{`(${P0[0]} ${a >= 0 ? "+" : "-"} ${Math.abs(a)},\\ ${P0[1]} ${b >= 0 ? "+" : "-"} ${Math.abs(b)}) = (${H[0]}, ${H[1]})`}</Tex>
              </Readout>
            </>
          ) : (
            p.showEquation && (
              <>
                <Readout label="처음 식">
                  <Tex>{baseTex}</Tex>
                </Readout>
                <Readout label="새 식" tone="geometry" emphasis>
                  <Tex>{newTex}</Tex>
                </Readout>
                {figure === "line" && moved && (
                  <Readout label="정리하면" tone="geometry">
                    <Tex>{simpTex}</Tex>
                  </Readout>
                )}
              </>
            )
          )}
          {Q && pre && (
            <Readout label={`Q(${fmtNum(Q[0])}, ${fmtNum(Q[1])})를 되돌리면`} tone="brand">
              <Tex>{`(${Q[0]} ${a >= 0 ? "-" : "+"} ${Math.abs(a)},\\ ${Q[1]} ${b >= 0 ? "-" : "+"} ${Math.abs(b)}) = (${pre[0]}, ${pre[1]})`}</Tex>
            </Readout>
          )}
          {tgt && (onTarget ? <Readout tone="good" emphasis>초록 점선과 꼭 겹쳤어요!</Readout> : <Readout label="초록 점선">아직 겹치지 않았어요</Readout>)}
        </>
      }
      controls={
        (!lkA || !lkB) && (
          <>
            {!lkA && <Slider label="x축 방향으로" value={a} onChange={setA} min={-R} max={R} step={1} format={(v) => fmtSigned(v)} tone="gold" />}
            {!lkB && <Slider label="y축 방향으로" value={b} onChange={setB} min={-R} max={R} step={1} format={(v) => fmtSigned(v)} tone="gold" />}
          </>
        )
      }
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} grid={{ step: 1 }} axes maxHeight={440} label={`처음 도형(점선)과 ${moveText} 옮긴 도형`}>
        {draw(0, 0, "soft", true, 2)}
        {tgt && !onTarget && draw(tgt[0], tgt[1], "good", true, 2)}
        {draw(a, b, onTarget ? "good" : "geometry", false, 2.5)}
        {moved && <Vector from={anchor} to={H} tone="gold" weight={2} />}
        {figure !== "point" && <Point x={anchor[0]} y={anchor[1]} tone="soft" radius={4} />}
        {Q && pre && (
          <>
            {moved && <Vector from={pre} to={Q} tone="brand" weight={1.75} opacity={0.75} />}
            <Point x={pre[0]} y={pre[1]} tone="brand" radius={5} hollow />
            <Label x={Q[0]} y={Q[1]} place={qPlace} gap={12} tone="brand" weight="bold">
              Q
            </Label>
          </>
        )}
        {figure === "point" && (
          <>
            <Label x={P0[0]} y={P0[1]} place={a > 0 || (a === 0 && b > 0) ? "sw" : "ne"} gap={9} tone="soft" weight="bold">
              P
            </Label>
            {moved && (
              <Label x={H[0]} y={H[1]} place={a > 0 || (a === 0 && b > 0) ? "ne" : "sw"} gap={11} tone="geometry" weight="bold">
                P′
              </Label>
            )}
          </>
        )}
        {lkA && lkB ? (
          <Point x={H[0]} y={H[1]} tone="geometry" radius={5} />
        ) : (
          <DragPoint
            x={H[0]}
            y={H[1]}
            label={figure === "point" ? "옮긴 점" : "도형을 옮기는 손잡이"}
            tone="geometry"
            radius={7}
            snap={1}
            constrain={(q) => [lkA ? H[0] : clamp(q[0], anchor[0] - R, anchor[0] + R), lkB ? H[1] : clamp(q[1], anchor[1] - R, anchor[1] + R)]}
            clampToStage={false}
            onChange={(q) => {
              setA(Math.round(q[0] - anchor[0]));
              setB(Math.round(q[1] - anchor[1]));
            }}
            valueText={() => moveText}
          />
        )}
        {Q && cands.length > 1 && <DragPoint x={Q[0]} y={Q[1]} label="새 도형 위의 점 Q" tone="brand" radius={6} constrain={qSnap} onChange={(q) => setQSel(nearestCand(q))} />}
        {Q && cands.length <= 1 && <Point x={Q[0]} y={Q[1]} tone="brand" radius={5} />}
      </Stage>
    </WidgetFrame>
  );
}
