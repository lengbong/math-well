"use client";
/**
 * 이차함수의 최대·최소(고1) — 울타리 문제. 길이가 정해진 울타리로 직사각형 밭을 만든다.
 * - 위: 밭(1 m 칸으로 나눈 초록 타일)과 금색 울타리. wall이면 한 변은 벽(울타리가 필요 없음).
 * - 아래: 가로축 x(울타리 한 변), 세로축 넓이. 슬라이더를 움직이면 지나온 (x, 넓이) 점이 남아 포물선 모양이 드러난다.
 * - 넓이 = x × (나머지 변)이 x의 이차식이라 꼭짓점에서 가장 넓다는 것을 그림으로 먼저 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  roundTo,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "울타리로 가장 넓은 밭",
  description: "길이가 정해진 울타리로 직사각형 밭을 만들며 넓이가 어떻게 변하는지 점을 찍어 포물선을 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - L: 울타리 전체 길이(m). 기본 12
 * - wall: 한 변을 벽에 붙인다(울타리는 세 변). 기본 false
 * - x: 처음 가로(벽이면 벽에 수직인 변) 길이. 기본 1
 * - step: x 간격. 기본 0.5
 * - curve: 넓이 곡선을 처음부터 보인다. 기본 false(토글)
 * - showFormula: 넓이 식을 값 표시줄에 보인다. 기본 false
 *
 * 네 변: 가로 x, 세로 L/2 − x. 벽: 벽에 수직인 두 변 x, 벽과 나란한 변 L − 2x.
 * onState: { L, wall, x, w, h, area }  (w = 가로(그림의 가로), h = 세로)
 */
type Params = { L?: number; wall?: boolean; x?: number; step?: number; curve?: boolean; showFormula?: boolean };

export interface FenceRectAreaGrowerState {
  L: number;
  wall: boolean;
  x: number;
  w: number;
  h: number;
  area: number;
}

export default function FenceRectAreaGrower({ params, onState }: WidgetProps<Params, FenceRectAreaGrowerState>) {
  const r = withDefaults(params, { L: 12, wall: false, x: 1, step: 0.5, curve: false, showFormula: false });
  const L = r.L > 0 ? r.L : 12;
  const st = r.step > 0 ? r.step : 0.5;
  const xMaxV = L / 2; // 두 경우 모두 0 < x < L/2
  const qx = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), st, xMaxV - st));
  const [x, setXRaw] = useState(() => qx(r.x));
  const [trace, setTrace] = useState<number[]>(() => [qx(r.x)]);
  const [curve, setCurve] = useState(r.curve);
  const setX = (v: number) => {
    const nv = qx(v);
    setXRaw(nv);
    setTrace((t) => (t.includes(nv) ? t : [...t, nv].slice(-60)));
  };

  // 그림의 가로 w, 세로 h
  const w = r.wall ? cleanFloat(L - 2 * x) : x;
  const h = r.wall ? x : cleanFloat(L / 2 - x);
  const area = cleanFloat(w * h);
  const areaOf = (t: number) => (r.wall ? t * (L - 2 * t) : t * (L / 2 - t));
  useReportState(onState, { L, wall: r.wall, x, w, h, area });

  const peak = r.wall ? (L / 4) * (L / 2) : (L / 4) * (L / 4);
  const fieldW = r.wall ? L : L / 2;
  const fieldH = L / 2;
  const yTop = Math.ceil((peak * 1.15) / 5) * 5;
  const formula = r.wall ? `x(${fmtNum(L)} - 2x)` : `x(${fmtNum(L / 2)} - x)`;

  return (
    <WidgetFrame
      hint="슬라이더로 x를 바꿔 보세요. 아래 그래프에 점이 남아요"
      readout={
        <>
          <Readout label="울타리" tone="gold">
            {r.wall ? `${fmtNum(x)} + ${fmtNum(x)} + ${fmtNum(w)} = ${fmtNum(L)} m` : `${fmtNum(x)} × 2 + ${fmtNum(h)} × 2 = ${fmtNum(L)} m`}
          </Readout>
          <Readout label="밭의 넓이" tone="geometry" emphasis>
            {`${fmtNum(w)} × ${fmtNum(h)} = ${fmtNum(area)} m²`}
          </Readout>
          {r.showFormula && (
            <Readout label="넓이 식" tone="function">
              <Tex>{`y = ${formula}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label={r.wall ? "벽에 수직인 변 x" : "가로 x"} value={x} onChange={setX} min={st} max={xMaxV - st} step={st} unit="m" tone="gold" />
          <Toggle label="넓이 곡선 보기" checked={curve} onChange={setCurve} tone="function" />
        </>
      }
    >
      <Stage xMin={r.wall ? -1.6 : -0.8} xMax={fieldW + 0.8} yMin={-1.2} yMax={fieldH + (r.wall ? 1.6 : 0.8)} maxHeight={260} label={`울타리로 만든 직사각형 밭, 가로 ${fmtNum(w)} m, 세로 ${fmtNum(h)} m`}>
        <Field w={w} h={h} wall={r.wall} top={fieldH} />
      </Stage>
      <div className="mt-2">
        <Stage
          xMin={0}
          xMax={xMaxV}
          yMin={0}
          yMax={yTop}
          aspect={0.5}
          grid
          axes={{ xLabel: "x", yLabel: "넓이", zero: true, origin: false }}
          padding={{ left: 30, bottom: 22, top: 12, right: 14 }}
          label="x에 따른 밭의 넓이 그래프"
        >
          {curve && <FunctionPlot f={areaOf} domain={[0, xMaxV]} tone="function" weight={2} dashed opacity={0.7} />}
          {trace.map((t) => (
            <Point key={t} x={t} y={areaOf(t)} tone="soft" radius={3.5} />
          ))}
          <Segment from={[x, 0]} to={[x, area]} tone="geometry" weight={2} dashed />
          <Point x={x} y={area} tone="geometry" radius={6.5} />
          <Label x={x} y={area} place={x > xMaxV * 0.7 ? "nw" : "ne"} tone="geometry" size={13} weight="bold">
            {`${fmtNum(area)} m²`}
          </Label>
        </Stage>
      </div>
    </WidgetFrame>
  );
}

/** 밭: 1 m 칸 타일 + 울타리(금색). 벽이면 위쪽 변이 벽에 붙고(벽은 제자리), 밭은 벽에서 아래로 자란다. */
function Field({ w, h, wall, top }: { w: number; h: number; wall: boolean; top: number }) {
  const s = useStage();
  const base = wall ? top - h : 0;
  const x0 = s.sx(0);
  const y0 = s.sy(base + h);
  const W = s.sx(w) - x0;
  const H = s.sy(base) - y0;
  let grid = "";
  for (let i = 1; i < w - 1e-9; i++) grid += `M${s.sx(i)} ${y0}V${y0 + H}`;
  for (let j = 1; j < h - 1e-9; j++) grid += `M${x0} ${s.sy(base + j)}H${x0 + W}`;
  const fence = tone("gold");
  const field = tone("geometry");
  return (
    <g pointerEvents="none">
      {wall && (
        <>
          <rect x={s.sx(-0.5)} y={y0 - 10} width={s.sx(s.xMax - 0.3) - s.sx(-0.5)} height={10} className="fill-ink-soft" opacity={0.85} rx={2} />
          <Label x={(s.xMax - 0.8) / 2} y={top} place="n" gap={14} tone="soft" size={12}>
            벽
          </Label>
        </>
      )}
      <rect x={x0} y={y0} width={W} height={H} className={field.fill} opacity={0.16} />
      <path d={grid} className={field.stroke} strokeWidth={1} opacity={0.45} fill="none" />
      <path
        d={wall ? `M${x0} ${y0}V${y0 + H}H${x0 + W}V${y0}` : `M${x0} ${y0}H${x0 + W}V${y0 + H}H${x0}Z`}
        className={fence.stroke}
        strokeWidth={4}
        strokeLinejoin="round"
        fill="none"
      />
      <Label x={w / 2} y={base} place="s" tone="ink" size={13}>
        {`${fmtNum(w)} m`}
      </Label>
      <Label x={0} y={base + h / 2} place="w" tone="ink" size={13}>
        {`${fmtNum(h)} m`}
      </Label>
      <Label x={w / 2} y={base + h / 2} place="c" tone="geometry" size={14} weight="bold">
        {`${fmtNum(w * h)} m²`}
      </Label>
    </g>
  );
}
