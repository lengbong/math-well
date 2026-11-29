"use client";
/**
 * 넓이가 일정한 직사각형: 왼쪽 아래 꼭짓점을 원점에 두고 오른쪽 위 꼭짓점을 끌면
 * 넓이(가로 × 세로)를 지키면서 모양이 바뀐다. 가로가 2배가 되면 세로는 ½배가 되고,
 * 가로(아래 변)는 주황, 세로(오른쪽 변)는 파랑으로 칠한다. 지나간 꼭짓점들이 매끄러운 곡선을 이룬다(반비례). 견주기용으로 "가로 + 세로가 일정"(둘레가 일정)도 있다.
 */
import { useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  KitButton,
  Label,
  Point,
  Readout,
  Rect,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  roundTo,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "넓이가 일정한 직사각형",
  description: "넓이를 지키며 직사각형의 꼭짓점을 끌면 가로와 세로가 어떻게 함께 변하는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - keep: "area"(가로 × 세로 일정, 기본) | "sum"(가로 + 세로 일정 = 둘레 일정)
 * - total: 일정한 값(넓이 또는 가로+세로). 기본 12
 * - x: 처음 가로. 기본 4
 * - step: 가로가 움직이는 간격. 기본 0.5
 * - view: 무대 크기(0부터). 기본 13
 * - trail: 지나간 꼭짓점 남기기 처음 값. 기본 true
 * - curve: 곡선(전체 모양) 보기 처음 값. 기본 false
 * - unit: 길이 단위. 기본 "cm"
 *
 * onState: { keep, total, x, y, product, sum, trail: [x, y][], lastFactor: { x, y } | null }
 *   lastFactor: 이번 끌기(또는 슬라이더 조작)에서 가로와 세로가 각각 몇 배가 되었는지
 */
type Params = {
  keep?: "area" | "sum";
  total?: number;
  x?: number;
  step?: number;
  view?: number;
  trail?: boolean;
  curve?: boolean;
  unit?: string;
};

export interface ConstantAreaRectState {
  keep: "area" | "sum";
  total: number;
  x: number;
  y: number;
  product: number;
  sum: number;
  trail: Vec2[];
  lastFactor: { x: number; y: number } | null;
}

const approx = (v: number) => (Math.abs(roundTo(v, 0.01) - v) < 1e-9 ? fmtNum(v) : `약 ${fmtNum(v, { digits: 2 })}`);

export default function ConstantAreaRect({ params, onState }: WidgetProps<Params, ConstantAreaRectState>) {
  const p = withDefaults(params, { keep: "area" as string, total: 12, x: 4, step: 0.5, view: 13, trail: true, curve: false, unit: "cm" });
  const keep: "area" | "sum" = p.keep === "sum" ? "sum" : "area";
  const total = p.total > 0 ? p.total : 12;
  const V = clamp(p.view, 4, 30);
  const step = p.step > 0 ? p.step : 0.5;
  const f = (x: number) => cleanFloat(keep === "area" ? total / x : total - x);
  // 꼭짓점이 무대 안에 있도록 가로 범위를 정한다
  const xLo = keep === "area" ? Math.ceil(total / V / step - 1e-9) * step : step;
  const xHi = keep === "area" ? Math.floor(V / step + 1e-9) * step : Math.floor((total - step) / step + 1e-9) * step;
  const qx = (v: number) => cleanFloat(clamp(roundTo(v, step), xLo, xHi));
  const cands: number[] = [];
  for (let v = xLo; v <= xHi + 1e-9; v += step) cands.push(cleanFloat(v));

  const [x, setX] = useState(() => qx(p.x));
  const [trail, setTrail] = useState<Vec2[]>(() => [[qx(p.x), f(qx(p.x))]]);
  const [showTrail, setShowTrail] = useState(p.trail);
  const [showCurve, setShowCurve] = useState(p.curve);
  const [from, setFrom] = useState<number | null>(null);
  const dragStart = useRef<number | null>(null);

  const y = f(x);
  const setXRec = (nx: number) => {
    const v = qx(nx);
    if (v === x) return;
    setX(v);
    setTrail((t) => (t.some(([tx]) => tx === v) ? t : [...t, [v, f(v)]]));
  };
  const nearest = (pt: Vec2) => {
    let best = cands[0];
    let bd = Infinity;
    for (const c of cands) {
      const d = Math.hypot(c - pt[0], f(c) - pt[1]);
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  };

  const lastFactor = from != null && from !== x ? { x: cleanFloat(x / from), y: cleanFloat(y / f(from)) } : null;
  const sortedTrail = [...trail].sort((a, b) => a[0] - b[0]);
  useReportState(onState, { keep, total, x, y, product: cleanFloat(x * y), sum: cleanFloat(x + y), trail: sortedTrail, lastFactor });

  const u = p.unit;
  const keepLabel = keep === "area" ? "넓이 (가로 × 세로)" : "가로 + 세로";
  const keepVal = keep === "area" ? `${fmtNum(cleanFloat(x * y), { digits: 2 })} ${u}²` : `${fmtNum(cleanFloat(x + y))} ${u}`;

  return (
    <WidgetFrame
      hint="오른쪽 위 꼭짓점(●)을 끌어 보세요"
      readout={
        <>
          <Readout label="가로" tone="gold">{`${fmtNum(x)} ${u}`}</Readout>
          <Readout label="세로" tone="function">{`${approx(y)} ${u}`}</Readout>
          <Readout label={keepLabel} tone="good">
            {keepVal}
          </Readout>
          {lastFactor && (
            <Readout emphasis tone="gold">
              {`가로 ${fmtFrac(lastFactor.x, { maxDen: 24 })}배 → 세로 ${fmtFrac(lastFactor.y, { maxDen: 24 })}배`}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider
            label="가로"
            value={x}
            onChange={(v) => {
              if (dragStart.current == null) setFrom((f0) => f0 ?? x);
              setXRec(v);
            }}
            min={xLo}
            max={xHi}
            step={step}
            unit={u}
            className="min-w-48 flex-1"
          />
          <Toggle label="지나간 꼭짓점" checked={showTrail} onChange={setShowTrail} />
          <Toggle label="곡선 보기" checked={showCurve} onChange={setShowCurve} tone="function" />
          <KitButton
            variant="ghost"
            onClick={() => {
              setTrail([[x, y]]);
              setFrom(null);
            }}
          >
            다시 시작
          </KitButton>
        </>
      }
    >
      <Stage xMin={0} xMax={V + 1} yMin={0} yMax={V + 1} padding={{ top: 10, right: 10, bottom: 26, left: 30 }} grid={{ step: V > 15 ? 2 : 1 }} axes={{ xLabel: "가로", yLabel: "세로", step: V > 15 ? 2 : 1 }} maxHeight={440} label={`가로 ${fmtNum(x)}, 세로 ${approx(y)}인 직사각형`}>
        <Rect x={0} y={0} width={x} height={y} tone="brand" fillTone="brand" fillOpacity={0.22} weight={2} />
        {showCurve && <FunctionPlot f={(t) => (keep === "area" ? total / t : total - t)} domain={keep === "area" ? [total / V, V] : [0, total]} tone="function" weight={2} dashed />}
        {showTrail && sortedTrail.map(([tx, ty]) => <Point key={tx} x={tx} y={ty} tone="function" radius={3.5} />)}
        <Segment from={[0, 0]} to={[x, 0]} tone="gold" weight={4} />
        <Segment from={[x, 0]} to={[x, y]} tone="function" weight={4} />
        <Label x={x / 2} y={0} place="n" gap={6} tone="gold" weight="bold" size={13}>
          {`가로 ${fmtNum(x)}`}
        </Label>
        <Label x={x} y={y / 2} place="e" gap={6} tone="function" weight="bold" size={13}>
          {`세로 ${approx(y)}`}
        </Label>
        <DragPoint
          x={x}
          y={y}
          label="직사각형의 오른쪽 위 꼭짓점"
          snap={(pt) => {
            const c = nearest(pt);
            return [c, f(c)];
          }}
          keyStep={step}
          valueText={() => `가로 ${fmtNum(x)}, 세로 ${approx(y)}`}
          onDragStart={() => {
            dragStart.current = x;
            setFrom(x);
          }}
          onDragEnd={() => {
            dragStart.current = null;
          }}
          onChange={(pt) => setXRec(pt[0])}
          tone="brand"
        />
      </Stage>
    </WidgetFrame>
  );
}
