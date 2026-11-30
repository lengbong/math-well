"use client";
/**
 * 뚜껑 없는 상자의 부피 최대(고2, 미적분Ⅰ, 도함수의 활용).
 * - 위: 한 변이 L인 정사각형 종이. 네 귀퉁이에서 한 변이 x인 정사각형(빨강)을 잘라 내고 점선을 따라 접으면
 *   밑면이 (L − 2x) × (L − 2x), 높이가 x인 상자가 된다.
 * - 아래: 부피 V(x) = x(L − 2x)²의 파란 그래프와 주황 점, 그 점에 댄 보라 자(접선). 자가 평평해지는 곳이 꼭대기다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Readout,
  Rect,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  roundTo,
  texFrac,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "종이 상자 접기",
  description: "정사각형 종이의 네 귀퉁이를 잘라 접은 상자의 부피를 그래프로 보며, 기울기가 0이 되는 곳에서 부피가 가장 커지는 것을 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - L: 종이 한 변. 기본 12
 * - x: 처음 자르는 길이. 기본 1 / step: 간격. 기본 0.5
 * - slope: 보라 자와 V′(x) 값을 보인다. 기본 true
 *
 * onState: { L, x, V, slope }
 */
type Params = { L?: number; x?: number; step?: number; slope?: boolean };

export interface H2DerivUseBoxFoldState {
  L: number;
  x: number;
  V: number;
  slope: number;
}

export default function H2DerivUseBoxFold({ params, onState }: WidgetProps<Params, H2DerivUseBoxFoldState>) {
  const r = withDefaults(params, { L: 12, x: 1, step: 0.5, slope: true });
  const L = r.L > 0 ? r.L : 12;
  const st = r.step > 0 ? r.step : 0.5;
  const xMax = cleanFloat(L / 2 - st);
  const snap = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), st, xMax));
  const [x, setX] = useState(() => snap(r.x));
  const Vf = (t: number) => cleanFloat(t * (L - 2 * t) * (L - 2 * t));
  const Vp = (t: number) => cleanFloat((L - 2 * t) * (L - 6 * t));
  const V = Vf(x);
  const m = Vp(x);
  useReportState(onState, { L, x, V, slope: m });

  const base = cleanFloat(L - 2 * x);
  const vMax = Vf(L / 6);
  const yTop = Math.ceil((vMax * 1.2) / 10) * 10;

  return (
    <WidgetFrame
      hint="슬라이더로 잘라 내는 길이 x를 바꿔 보세요"
      readout={
        <>
          <Readout label="상자" tone="soft">
            <Tex>{`\\text{밑면 } ${texFrac(base)} \\times ${texFrac(base)},\\ \\text{높이 } ${texFrac(x)}`}</Tex>
          </Readout>
          <Readout label="부피" tone="function" emphasis>
            <Tex>{`V(${texFrac(x)}) = ${texFrac(x)} \\times ${texFrac(base)}^{2} = ${texFrac(V)}`}</Tex>
          </Readout>
          {r.slope && (
            <Readout label="보라 자의 기울기" tone="algebra">
              <Tex>{`V'(${texFrac(x)}) = ${texFrac(m)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <Slider label="잘라 내는 길이 x" value={x} onChange={(v) => setX(snap(v))} min={st} max={xMax} step={st} unit="cm" format={(v) => fmtFrac(v)} valueText={(v) => `x = ${fmtFrac(v)} cm`} tone="bad" />
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-1 text-xs text-ink-soft">{`한 변이 ${fmtFrac(L)} cm인 종이(빨강: 잘라 내는 부분)`}</p>
          <Stage xMin={-1.2} xMax={L + 1.2} yMin={-1.2} yMax={L + 1.2} maxHeight={300} label={`한 변 ${fmtFrac(L)}인 종이에서 귀퉁이 ${fmtFrac(x)}씩 잘라 내기`}>
            <Rect x={0} y={0} width={L} height={L} tone="soft" fillTone="function" fillOpacity={0.08} weight={1.5} />
            {[
              [0, 0],
              [L - x, 0],
              [0, L - x],
              [L - x, L - x],
            ].map(([cx, cy]) => (
              <Rect key={`${cx},${cy}`} x={cx} y={cy} width={x} height={x} tone="bad" fillTone="bad" fillOpacity={0.35} weight={1.5} />
            ))}
            <Rect x={x} y={x} width={base} height={base} tone="function" fillTone="function" fillOpacity={0.12} weight={1.5} dashed />
            <Label x={x / 2} y={L} place="n" tone="bad" size={12} weight="bold">
              {`x = ${fmtFrac(x)}`}
            </Label>
            <Label x={L / 2} y={0} place="s" tone="function" size={12} weight="bold">
              {`${fmtFrac(L)} − 2x = ${fmtFrac(base)}`}
            </Label>
          </Stage>
        </div>
        <div className="min-w-0">
          <p className="mb-1 text-xs text-ink-soft">x에 따른 부피 V(x)</p>
          <Stage xMin={-0.3} xMax={L / 2 + 0.3} yMin={-yTop * 0.08} yMax={yTop} aspect={0.8} grid axes={{ xLabel: "x", yLabel: "V" }} label="부피 그래프">
            <FunctionPlot f={Vf} domain={[0, L / 2]} weight={2.75} />
            <Segment from={[x, 0]} to={[x, V]} tone="gold" weight={1.25} dashed />
            {r.slope && <Ruler x={x} y={V} m={m} />}
            <Point x={x} y={V} tone="gold" radius={6} />
          </Stage>
        </div>
      </div>
    </WidgetFrame>
  );
}

function Ruler({ x, y, m }: { x: number; y: number; m: number }) {
  const s = useStage();
  const dx = s.unitX;
  const dy = -m * s.unitY;
  const len = Math.hypot(dx, dy) || 1;
  const half = 48;
  const ux = (dx / len) * half;
  const uy = (dy / len) * half;
  const px = s.sx(x);
  const py = s.sy(y);
  return (
    <line x1={px - ux} y1={py - uy} x2={px + ux} y2={py + uy} className={tone("algebra").stroke} strokeWidth={5} strokeLinecap="round" opacity={0.75} pointerEvents="none" clipPath={`url(#${s.clipId})`} />
  );
}
