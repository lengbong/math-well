"use client";
/**
 * 넓이 바꿔 맞추기: 평행사변형·삼각형·사다리꼴을 1 cm 모눈 위에서 끌어 모양을 바꾸고,
 * "잘라 옮기기"(평행사변형 → 직사각형) 또는 "돌려 붙이기"(삼각형·사다리꼴 두 개 → 평행사변형)로
 * 이미 아는 도형으로 바꿔 넓이를 구한다.
 *
 * 꼭짓점(밑변 왼쪽 끝 = 원점):
 *  rect           (0,0) (a,0) (a,h) (0,h)
 *  parallelogram  (0,0) (a,0) (a+o,h) (o,h)        — o = 윗꼭짓점이 옆으로 밀린 거리(0..a)
 *  triangle       (0,0) (a,0) (o,h)
 *  trapezoid      (0,0) (a,0) (o+t,h) (o,h)       — a = 아랫변, t = 윗변
 *  rhombus        (0,h/2) (a/2,0) (a,h/2) (a/2,h)  — a, h = 두 대각선(짝수만). 둘러싼 직사각형의 바깥 네 조각을
 *                 마름모의 각 변 가운데를 중심으로 180° 돌리면 마름모 안쪽에 꼭 맞는다.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  KitButton,
  Polygon,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  isLocked,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "넓이 바꿔 맞추기",
  description: "평행사변형을 잘라 옮기고, 삼각형·사다리꼴을 두 개 붙여 넓이 공식이 어디서 오는지 봐요.",
  strand: "geometry",
  lab: true,
};

type Shape = "rect" | "parallelogram" | "triangle" | "trapezoid" | "rhombus";

export interface AreaRearrangerParams {
  shape?: Shape;
  /** 고를 수 있는 도형(둘 이상이면 고르기 버튼). 기본 [shape] */
  shapes?: Shape[];
  /** 밑변(사다리꼴은 아랫변) cm. 기본 6 */
  base?: number;
  /** 사다리꼴 윗변 cm. 기본 3 */
  top?: number;
  /** 높이 cm. 기본 4 */
  height?: number;
  /** 윗꼭짓점이 옆으로 밀린 거리. 기본 2 */
  offset?: number;
  /** 밑변 최댓값. 기본 7 */
  maxBase?: number;
  /** 잘라 옮기기/돌려 붙이기 진행 0..1. 기본 0 */
  cut?: number;
  /** 넓이 식 보이기. 기본 true */
  showFormula?: boolean;
  /** 직사각형 칸(1 cm²)마다 번호 쓰기. 기본 false */
  count?: boolean;
  /** 잠금: "base", "height", "offset", "top", "shape", "cut" */
  lock?: boolean | string[];
}

export interface AreaRearrangerState {
  shape: Shape;
  base: number;
  top: number;
  height: number;
  offset: number;
  /** 넓이(cm²) */
  area: number;
  /** 0..1 */
  cut: number;
}

const NAMES: Record<Shape, string> = { rect: "직사각형", parallelogram: "평행사변형", triangle: "삼각형", trapezoid: "사다리꼴", rhombus: "마름모" };
const ACTION: Record<Shape, string> = { rect: "", parallelogram: "잘라 옮기기", triangle: "하나 더 붙이기", trapezoid: "하나 더 붙이기", rhombus: "바깥 조각 접어 넣기" };

const rotAbout = (p: Vec2, c: Vec2, ang: number): Vec2 => {
  const co = Math.cos(ang), si = Math.sin(ang);
  const x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * co - y * si, c[1] + x * si + y * co];
};

export default function AreaRearranger({ params, onState }: WidgetProps<AreaRearrangerParams, AreaRearrangerState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    shape: "parallelogram" as string,
    shapes: undefined as Shape[] | undefined,
    base: 6,
    top: 3,
    height: 4,
    offset: 2,
    maxBase: 7,
    cut: 0,
    showFormula: true,
    count: false,
    lock: false as boolean | string[],
  });
  const valid = (s: unknown): s is Shape => s === "rect" || s === "parallelogram" || s === "triangle" || s === "trapezoid" || s === "rhombus";
  const shapeList: Shape[] = (p.shapes ?? [p.shape as Shape]).filter(valid);
  const maxA = Math.max(3, Math.round(p.maxBase));
  const maxH = 6;
  const [shape, setShapeRaw] = useState<Shape>(valid(p.shape) ? p.shape : "parallelogram");
  const [a, setA] = useState(clamp(Math.round(p.base), 1, maxA));
  const [t, setT] = useState(clamp(Math.round(p.top), 1, maxA));
  const [h, setH] = useState(clamp(Math.round(p.height), 1, maxH));
  const [o, setO] = useState(Math.round(p.offset));
  const [cut, setCut] = useState(clamp(p.cut, 0, 1));
  const reduced = useReducedMotion();
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // 모양마다 o의 범위
  const oMin = shape === "parallelogram" ? 0 : shape === "rect" ? 0 : -2;
  const oMax = shape === "parallelogram" ? a : shape === "rect" ? 0 : shape === "triangle" ? a + 2 : Math.max(0, maxA - t);
  const oo = clamp(o, oMin, oMax);
  const tt = shape === "trapezoid" ? Math.min(t, maxA) : t;

  const even = (v: number, lo: number, hi: number) => clamp(Math.round(v / 2) * 2, lo, hi);
  const area =
    shape === "triangle" || shape === "rhombus" ? (a * h) / 2 : shape === "trapezoid" ? ((a + tt) * h) / 2 : a * h;

  useReportState(onState, { shape, base: a, top: tt, height: h, offset: oo, area, cut: Math.round(cut * 1000) / 1000 });

  const stopAnim = () => cancelAnimationFrame(raf.current);
  const animateTo = (target: number) => {
    stopAnim();
    if (reduced) return setCut(target);
    const from = cut;
    const t0 = performance.now();
    const dur = 1000 * Math.abs(target - from) + 1;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      setCut(from + (target - from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const reshape = () => {
    stopAnim();
    setCut(0);
  };
  const setShape = (s: Shape) => {
    reshape();
    setShapeRaw(s);
  };

  const L = (k: string) => isLocked(p.lock, k);
  const compact = shape === "rect" || shape === "rhombus";
  const xMax = compact ? maxA + 0.6 : 2 * maxA + 0.6;
  const xMin = shape === "triangle" || shape === "trapezoid" ? -2.6 : -0.6;

  return (
    <WidgetFrame
      hint={shape === "rect" ? "꼭짓점을 끌어 보세요" : "꼭짓점을 끌어 모양을 바꾸고, 아래 버튼으로 바꿔 맞춰 보세요"}
      readout={
        <>
          <Readout label={shape === "trapezoid" ? "아랫변" : shape === "rect" ? "가로" : shape === "rhombus" ? "한 대각선" : "밑변"} tone="function">
            {a} cm
          </Readout>
          {shape === "trapezoid" && (
            <Readout label="윗변" tone="algebra">
              {tt} cm
            </Readout>
          )}
          <Readout label={shape === "rect" ? "세로" : shape === "rhombus" ? "다른 대각선" : "높이"} tone="bad">
            {h} cm
          </Readout>
          {p.showFormula && (
            <Readout label="넓이" tone="geometry" emphasis>
              <Tex>{formula(shape, a, tt, h)}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {shapeList.length > 1 && !L("shape") && (
            <Segmented label="도형" value={shape} onChange={setShape} tone="geometry" options={shapeList.map((s) => ({ value: s, label: NAMES[s] }))} />
          )}
          {shape !== "rect" && !L("cut") && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider
                label={ACTION[shape]}
                value={cut}
                onChange={(v) => (stopAnim(), setCut(v))}
                min={0}
                max={1}
                step={0.01}
                tone="gold"
                format={(v) => `${Math.round(v * 100)}%`}
              />
              <KitButton onClick={() => animateTo(cut > 0.5 ? 0 : 1)}>{cut > 0.5 ? "처음으로" : ACTION[shape]}</KitButton>
            </div>
          )}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={-1.2} yMax={maxH + 0.8} grid={{ step: 1 }} maxHeight={360} label={`${NAMES[shape]} 넓이 ${area}제곱센티미터`}>
        <Shapes shape={shape} a={a} t={tt} h={h} o={oo} cut={cut} count={p.count} />
        {/* 끌 수 있는 꼭짓점 */}
        {shape === "rhombus" ? (
          <>
            {!L("base") && (
              <DragPoint
                x={a}
                y={h / 2}
                label="한 대각선의 끝"
                constrain={(q) => [even(q[0], 2, maxA), h / 2]}
                keyStep={2}
                bubble={(q) => `${q[0]} cm`}
                tone="geometry"
                onDragStart={reshape}
                onChange={([x]) => setA(x)}
              />
            )}
            {!L("height") && (
              <DragPoint
                x={a / 2}
                y={h}
                label="다른 대각선의 끝"
                constrain={(q) => [a / 2, even(q[1], 2, maxH)]}
                keyStep={2}
                bubble={(q) => `${q[1]} cm`}
                tone="geometry"
                onDragStart={reshape}
                onChange={([, y]) => setH(y)}
              />
            )}
          </>
        ) : shape === "rect" ? (
          !(L("base") && L("height")) && (
            <DragPoint
              x={a}
              y={h}
              label="직사각형 오른쪽 위 꼭짓점"
              snap={1}
              bubble={(q) => `${q[0]} cm × ${q[1]} cm`}
              tone="geometry"
              onDragStart={reshape}
              onChange={([x, y]) => {
                if (!L("base")) setA(clamp(x, 1, maxA));
                if (!L("height")) setH(clamp(y, 1, maxH));
              }}
            />
          )
        ) : (
          <>
            {!L("base") && (
              <DragPoint
                x={a}
                y={0}
                label={shape === "trapezoid" ? "아랫변 오른쪽 끝" : "밑변 오른쪽 끝"}
                snap={1}
                constrain={(q) => [clamp(q[0], Math.max(1, shape === "parallelogram" ? oo : 1), maxA), 0]}
                bubble={(q) => `${q[0]} cm`}
                tone="geometry"
                onDragStart={reshape}
                onChange={([x]) => setA(x)}
              />
            )}
            {!(L("offset") && L("height")) && (
              <DragPoint
                x={oo}
                y={h}
                label={shape === "triangle" ? "꼭짓점" : "윗변 왼쪽 끝"}
                snap={1}
                constrain={(q) => [L("offset") ? oo : clamp(q[0], oMin, oMax), L("height") ? h : clamp(q[1], 1, maxH)]}
                bubble={(q) => `높이 ${q[1]} cm`}
                tone="geometry"
                onDragStart={reshape}
                onChange={([x, y]) => {
                  setO(x);
                  setH(y);
                }}
              />
            )}
            {shape === "trapezoid" && !L("top") && (
              <DragPoint
                x={oo + tt}
                y={h}
                label="윗변 오른쪽 끝"
                snap={1}
                constrain={(q) => [clamp(q[0], oo + 1, Math.min(oo + maxA, xMax)), h]}
                bubble={(q) => `윗변 ${q[0] - oo} cm`}
                tone="geometry"
                onDragStart={reshape}
                onChange={([x]) => setT(x - oo)}
              />
            )}
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

function formula(shape: Shape, a: number, t: number, h: number): string {
  const unit = "\\,\\text{cm}^2";
  if (shape === "rect") return `${a} \\times ${h} = ${a * h}${unit}`;
  if (shape === "parallelogram") return `${a} \\times ${h} = ${a * h}${unit}`;
  if (shape === "triangle" || shape === "rhombus") return `${a} \\times ${h} \\div 2 = ${(a * h) / 2}${unit}`;
  return `(${t} + ${a}) \\times ${h} \\div 2 = ${((a + t) * h) / 2}${unit}`;
}

/* ───────── 그림 ───────── */

function Shapes({ shape, a, t, h, o, cut, count }: { shape: Shape; a: number; t: number; h: number; o: number; cut: number; count?: boolean }) {
  const heightFoot: Vec2 = [o, 0];
  const top: Vec2 = [o, h];
  const heightLine = (
    <>
      {(o < 0 || o > a) && <Segment from={[Math.min(0, o), 0]} to={[Math.max(a, o), 0]} tone="faint" dashed weight={1.5} />}
      <Segment from={top} to={heightFoot} tone="bad" dashed weight={2.5} />
      <AngleMark vertex={heightFoot} a={top} b={[o + (o < a ? 1 : -1), 0]} radius={9} tone="bad" />
    </>
  );

  if (shape === "rhombus") {
    const pts: Vec2[] = [[0, h / 2], [a / 2, 0], [a, h / 2], [a / 2, h]];
    // 바깥 네 조각: 직사각형의 꼭짓점, 그리고 마름모의 이웃 두 꼭짓점
    const corners: Vec2[] = [[0, 0], [a, 0], [a, h], [0, h]];
    const pieces = corners.map((c, i) => {
      const P = pts[i], Q = pts[(i + 1) % 4];
      const M: Vec2 = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      return [c, P, Q].map((q) => rotAbout(q, M, cut * Math.PI));
    });
    return (
      <>
        <Polygon points={corners} tone="faint" dashed fill={false} weight={1.5} />
        <Polygon points={pts} tone="geometry" fillTone="geometry" fillOpacity={0.25} weight={2.5} />
        {pieces.map((pc, i) => (
          <Polygon key={i} points={pc} tone="gold" fillTone="gold" fillOpacity={0.3} weight={1.5} dashed={cut > 0 && cut < 0.999} />
        ))}
        <Segment from={[0, h / 2]} to={[a, h / 2]} tone="function" dashed weight={2.25} />
        <Segment from={[a / 2, 0]} to={[a / 2, h]} tone="bad" dashed weight={2.25} />
      </>
    );
  }

  if (shape === "rect") {
    return (
      <>
        <Polygon points={[[0, 0], [a, 0], [a, h], [0, h]]} tone="geometry" fillTone="geometry" fillOpacity={0.22} weight={2.5} />
        {count && <SquareNumbers a={a} h={h} />}
        <Segment from={[0, 0]} to={[a, 0]} tone="function" weight={4} />
        <Segment from={[0, 0]} to={[0, h]} tone="bad" weight={4} />
      </>
    );
  }

  if (shape === "parallelogram") {
    // 왼쪽 삼각형(0,0)(o,0)(o,h)을 밑변만큼 오른쪽으로 옮긴다
    const dx = cut * a;
    const piece: Vec2[] = [[dx, 0], [o + dx, 0], [o + dx, h]];
    const rest: Vec2[] = [[o, 0], [a, 0], [a + o, h], [o, h]];
    return (
      <>
        {cut > 0 && <Polygon points={[[0, 0], [a, 0], [a + o, h], [o, h]]} tone="faint" dashed fill={false} weight={1.25} />}
        {/* 높이 점선이 지나는 변(x = o)에는 초록 테두리를 긋지 않는다. 겹치면 빨강·초록이 번갈아 보인다 */}
        <Polygon points={rest} tone="geometry" fillTone="geometry" fillOpacity={0.22} weight={0} />
        <Polygon points={[[o, h], [a + o, h], [a, 0], [o, 0]]} closed={false} tone="geometry" weight={2.5} />
        {o > 0 && cut > 0 && <Polygon points={piece} tone="gold" fillTone="gold" fillOpacity={0.35} weight={2.5} />}
        {o > 0 && cut <= 0 && (
          <>
            <Polygon points={piece} tone="geometry" fillTone="geometry" fillOpacity={0.22} weight={0} />
            <Polygon points={[[o, 0], [0, 0], [o, h]]} closed={false} tone="geometry" weight={2.5} />
          </>
        )}
        <Segment from={[0, 0]} to={[a, 0]} tone="function" weight={4} />
        {heightLine}
      </>
    );
  }

  // 삼각형·사다리꼴: 똑같은 도형 하나를 오른쪽 변의 가운데를 중심으로 180° 돌려 붙인다
  const pts: Vec2[] = shape === "triangle" ? [[0, 0], [a, 0], [o, h]] : [[0, 0], [a, 0], [o + t, h], [o, h]];
  const pivotA: Vec2 = [a, 0];
  const pivotB: Vec2 = shape === "triangle" ? [o, h] : [o + t, h];
  const M: Vec2 = [(pivotA[0] + pivotB[0]) / 2, (pivotA[1] + pivotB[1]) / 2];
  const copy = pts.map((q) => rotAbout(q, M, cut * Math.PI));
  return (
    <>
      {cut > 0 && <Polygon points={copy} tone="gold" fillTone="gold" fillOpacity={0.3} weight={2.25} dashed={cut < 0.999} />}
      <Polygon points={pts} tone="geometry" fillTone="geometry" fillOpacity={0.25} weight={2.5} />
      <Segment from={[0, 0]} to={[a, 0]} tone="function" weight={4} />
      {shape === "trapezoid" && <Segment from={[o, h]} to={[o + t, h]} tone="algebra" weight={4} />}
      {heightLine}
    </>
  );
}

/** 직사각형 안 1 cm² 칸마다 번호(한 줄씩 왼쪽부터). 칸이 너무 많으면 쓰지 않는다 */
function SquareNumbers({ a, h }: { a: number; h: number }) {
  const s = useStage();
  if (a * h > 42) return null;
  const fs = Math.max(9, Math.min(14, s.unitX * 0.36));
  const items = [];
  for (let r = 0; r < h; r++)
    for (let c = 0; c < a; c++) {
      const [x, y] = s.toSvg([c + 0.5, h - r - 0.5]);
      items.push(
        <text key={`${r}-${c}`} x={x} y={y + fs * 0.35} textAnchor="middle" fontSize={fs} className="fill-strand-geometry font-semibold tabular-nums">
          {r * a + c + 1}
        </text>,
      );
    }
  return <g aria-hidden="true">{items}</g>;
}
