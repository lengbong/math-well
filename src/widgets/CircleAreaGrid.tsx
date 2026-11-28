"use client";
/**
 * 모눈으로 원의 넓이 어림하기: 1 cm 모눈 위의 원에서 원 안에 꽉 찬 칸과 원에 걸친 칸을 센다.
 * 원 안의 마름모(넓이 = 대각선 × 대각선 ÷ 2)와 원 밖의 정사각형으로도 넓이를 가둔다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stage, Toggle, WidgetFrame, isLocked, tone, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "모눈으로 원의 넓이 어림하기",
  description: "1 cm 모눈 칸을 세고, 원 안의 마름모와 원 밖의 정사각형으로 원의 넓이를 어림해요.",
  strand: "geometry",
  lab: true,
};

export interface CircleAreaGridParams {
  /** 반지름(cm, 자연수). 기본 5 */
  radius?: number;
  /** 반지름 범위. 기본 2..6 */
  minRadius?: number;
  maxRadius?: number;
  /** 칸 세기 보이기. 기본 true */
  cells?: boolean;
  /** 마름모·정사각형 처음부터 보이기. 기본 false */
  shapes?: boolean;
  /** 잠금: "radius" */
  lock?: boolean | string[];
}

export interface CircleAreaGridState {
  radius: number;
  /** 원 안에 꽉 찬 칸 수 */
  inside: number;
  /** 원에 걸친 칸 수 */
  partial: number;
  /** 원 안 마름모 넓이 */
  rhombus: number;
  /** 원 밖 정사각형 넓이 */
  square: number;
}

function classify(r: number) {
  const cells: { x: number; y: number; kind: "in" | "part" }[] = [];
  for (let x = -r; x < r; x++)
    for (let y = -r; y < r; y++) {
      const far = Math.max(Math.hypot(x, y), Math.hypot(x + 1, y), Math.hypot(x, y + 1), Math.hypot(x + 1, y + 1));
      const nx = Math.min(Math.max(0, x), x + 1), ny = Math.min(Math.max(0, y), y + 1);
      const near = Math.hypot(nx, ny);
      if (far <= r + 1e-9) cells.push({ x, y, kind: "in" });
      else if (near < r - 1e-9) cells.push({ x, y, kind: "part" });
    }
  return cells;
}

export default function CircleAreaGrid({ params, onState }: WidgetProps<CircleAreaGridParams, CircleAreaGridState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    radius: 5,
    minRadius: 2,
    maxRadius: 6,
    cells: true,
    shapes: false,
    lock: false as boolean | string[],
  });
  const [r, setR] = useState(Math.round(Math.min(p.maxRadius, Math.max(p.minRadius, p.radius))));
  const [showCells, setShowCells] = useState(p.cells);
  const [showShapes, setShowShapes] = useState(p.shapes);
  const cells = classify(r);
  const inside = cells.filter((c) => c.kind === "in").length;
  const partial = cells.length - inside;
  const rhombus = 2 * r * r;
  const square = 4 * r * r;

  useReportState(onState, { radius: r, inside, partial, rhombus, square });

  return (
    <WidgetFrame
      hint="반지름을 바꾸며 칸을 세어 보세요"
      readout={
        <>
          {showCells && (
            <>
              <Readout label="꽉 찬 칸" tone="geometry">
                {inside}칸
              </Readout>
              <Readout label="걸친 칸" tone="gold">
                {partial}칸
              </Readout>
              <Readout label="원의 넓이" emphasis tone="geometry">
                {inside} cm²보다 크고 {inside + partial} cm²보다 작아요
              </Readout>
            </>
          )}
          {showShapes && (
            <>
              <Readout label="마름모" tone="function">
                {2 * r} × {2 * r} ÷ 2 = {rhombus} cm²
              </Readout>
              <Readout label="정사각형" tone="data">
                {2 * r} × {2 * r} = {square} cm²
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "radius") && <Slider label="반지름" value={r} onChange={setR} min={p.minRadius} max={p.maxRadius} step={1} unit="cm" tone="geometry" />}
          <div className="flex flex-wrap gap-x-4">
            <Toggle label="칸 세기" checked={showCells} onChange={setShowCells} tone="geometry" />
            <Toggle label="마름모와 정사각형" checked={showShapes} onChange={setShowShapes} tone="function" />
          </div>
        </>
      }
    >
      <Stage
        xMin={-p.maxRadius - 0.3}
        xMax={p.maxRadius + 0.3}
        yMin={-p.maxRadius - 0.3}
        yMax={p.maxRadius + 0.3}
        grid={{ step: 1 }}
        maxHeight={380}
        padding={4}
        label={`반지름 ${r}센티미터 원과 1센티미터 모눈`}
      >
        <Drawing r={r} cells={showCells ? cells : []} shapes={showShapes} />
      </Stage>
    </WidgetFrame>
  );
}

function Drawing({ r, cells, shapes }: { r: number; cells: ReturnType<typeof classify>; shapes: boolean }) {
  const s = useStage();
  const u = s.unitX;
  const [cx, cy] = s.toSvg([0, 0]);
  const geo = tone("geometry"), gold = tone("gold"), fn = tone("function"), da = tone("data");
  const P = (x: number, y: number) => s.toSvg([x, y]).join(",");
  return (
    <g pointerEvents="none">
      {cells.map((c) => (
        <rect
          key={`${c.x},${c.y}`}
          x={s.sx(c.x) + 0.5}
          y={s.sy(c.y + 1) + 0.5}
          width={u - 1}
          height={u - 1}
          className={c.kind === "in" ? geo.fill : gold.fill}
          opacity={c.kind === "in" ? 0.28 : 0.3}
        />
      ))}
      {shapes && (
        <>
          <rect x={s.sx(-r)} y={s.sy(r)} width={2 * r * u} height={2 * r * u} fill="none" className={da.stroke} strokeWidth={2} strokeDasharray="7 4" />
          <polygon points={`${P(r, 0)} ${P(0, r)} ${P(-r, 0)} ${P(0, -r)}`} className={`${fn.stroke} ${fn.fill}`} fillOpacity={0.08} strokeWidth={2} strokeDasharray="7 4" />
        </>
      )}
      <circle cx={cx} cy={cy} r={r * u} fill="none" className={geo.stroke} strokeWidth={2.5} />
      <line x1={cx} y1={cy} x2={cx + r * u} y2={cy} className="stroke-ink" strokeWidth={1.75} />
      <circle cx={cx} cy={cy} r={3} className="fill-ink" />
      <text x={cx + (r * u) / 2} y={cy - 6} textAnchor="middle" fontSize={12} className="fill-ink stroke-surface" strokeWidth={3} paintOrder="stroke">
        {r} cm
      </text>
    </g>
  );
}
