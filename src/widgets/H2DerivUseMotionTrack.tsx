"use client";
/**
 * 속도와 가속도(고2, 미적분Ⅰ). 그림 비유: "위치 그래프에 댄 자의 기울기 = 속도".
 * - 위: 수직선 위를 달리는 점 P. 분홍 화살표가 지금 움직이는 방향과 빠르기(속도)를 보여 준다.
 * - 아래: 시각 t에 따른 위치 x(t)의 파란 그래프와 금색 점, 그 점에 댄 보라 자(접선). 자의 기울기가 속도 v(t)예요.
 * - 시각 슬라이더(또는 금색 점 끌기)로 t를 바꾼다. v = 0이 되는 순간 점이 멈췄다가 방향을 바꾼다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  NumberLine,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  arrowHead,
  clamp,
  cleanFloat,
  fmtFrac,
  onGraph,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import { polyDeriv, polyEval } from "@/widgets/H2DerivUseTangentRuler";

export const meta: WidgetMeta = {
  title: "수직선 위를 달리는 점",
  description: "시각을 바꾸며 수직선 위 점의 위치와, 위치 그래프에 댄 자의 기울기(속도)·속도의 변화(가속도)를 함께 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - coeffs: 위치 x(t)의 오름차순 계수. 기본 [0, 9, -6, 1] (x = t³ − 6t² + 9t)
 * - t: 처음 시각. 기본 0 / tMax: 마지막 시각. 기본 4 / step: 시각 간격. 기본 0.25
 * - line: [min, max] 수직선(=위치 그래프 세로) 범위. 기본 [-1, 5]
 * - accel: 가속도를 보인다. 기본 true
 *
 * onState: { t, x, v, a, dir: "right" | "left" | "stop" }
 */
type Params = { coeffs?: number[]; t?: number; tMax?: number; step?: number; line?: number[]; accel?: boolean };

export interface H2DerivUseMotionTrackState {
  t: number;
  x: number;
  v: number;
  a: number;
  dir: "right" | "left" | "stop";
}

export default function H2DerivUseMotionTrack({ params, onState }: WidgetProps<Params, H2DerivUseMotionTrackState>) {
  const r = withDefaults(params, {
    coeffs: [0, 9, -6, 1] as number[],
    t: 0,
    tMax: 4,
    step: 0.25,
    line: [-1, 5] as number[],
    accel: true,
  });
  const coeffs = r.coeffs.length ? r.coeffs : [0, 9, -6, 1];
  const d1 = polyDeriv(coeffs);
  const d2 = polyDeriv(d1);
  const X = (t: number) => cleanFloat(polyEval(coeffs, t));
  const V = (t: number) => cleanFloat(polyEval(d1, t));
  const A = (t: number) => cleanFloat(polyEval(d2, t));
  const tMax = r.tMax > 0 ? r.tMax : 4;
  const st = r.step > 0 ? r.step : 0.25;
  const [lMin, lMax] = r.line.length === 2 && r.line[1] > r.line[0] ? r.line : [-1, 5];
  const snapT = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), 0, tMax));

  const [t, setT] = useState(() => snapT(r.t));
  const x = X(t);
  const v = V(t);
  const a = A(t);
  const dir: H2DerivUseMotionTrackState["dir"] = Math.abs(v) < 1e-9 ? "stop" : v > 0 ? "right" : "left";
  useReportState(onState, { t, x, v, a, dir });

  const xTex = `x(t) = ${texPoly(coeffs, { variable: "t", frac: true })}`;
  const vTex = `v(t) = ${texPoly(d1.length ? d1 : [0], { variable: "t", frac: true })}`;
  const aTex = `a(t) = ${texPoly(d2.length ? d2 : [0], { variable: "t", frac: true })}`;
  const dirWord = dir === "right" ? "오른쪽(+ 방향)으로 가는 중" : dir === "left" ? "왼쪽(− 방향)으로 가는 중" : "멈춤: 이 순간 속도가 0이에요";
  const feel =
    dir === "stop" || Math.abs(a) < 1e-9 ? null : v * a > 0 ? "빨라지는 중(속도와 가속도의 부호가 같아요)" : "느려지는 중(속도와 가속도의 부호가 달라요)";

  // 지나온 자취: 0부터 t까지 일정 간격 위치
  const trail: number[] = [];
  for (let s = 0; s < t - 1e-9; s += st) trail.push(X(s));

  return (
    <WidgetFrame
      hint="시각 슬라이더를 움직이거나 아래 그래프의 금색 점을 끌어 보세요"
      readout={
        <>
          <Readout label={`시각 t = ${fmtFrac(t)}`} tone="gold">
            <Tex>{`x(${texFrac(t)}) = ${texFrac(x)}`}</Tex>
          </Readout>
          <Readout label="속도(보라 자의 기울기)" tone="algebra" emphasis>
            <Tex>{`v(${texFrac(t)}) = ${texFrac(v)}`}</Tex>
          </Readout>
          {r.accel && (
            <Readout label="가속도" tone="data">
              <Tex>{`a(${texFrac(t)}) = ${texFrac(a)}`}</Tex>
            </Readout>
          )}
          <Readout tone={dir === "stop" ? "good" : "soft"} emphasis={dir === "stop"}>
            {dirWord}
            {r.accel && feel ? ` · ${feel}` : ""}
          </Readout>
        </>
      }
      controls={
        <Slider label="시각 t" value={t} onChange={(nt) => setT(snapT(nt))} min={0} max={tMax} step={st} format={(n) => fmtFrac(n)} valueText={(n) => `t = ${fmtFrac(n)}`} tone="gold" />
      }
      footer={
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className={tone("function").text}>
            <Tex>{xTex}</Tex>
          </span>
          <span className={tone("algebra").text}>
            <Tex>{vTex}</Tex>
          </span>
          {r.accel && (
            <span className={tone("data").text}>
              <Tex>{aTex}</Tex>
            </span>
          )}
        </div>
      }
    >
      <p className="mb-1 text-xs text-ink-soft">수직선 위를 달리는 점 P (분홍 화살표 = 지금 가는 방향과 빠르기)</p>
      <NumberLine min={lMin} max={lMax} above={46} label={`수직선 위의 점 P, 위치 ${fmtFrac(x)}`}>
        {trail.map((p, i) => (
          <Point key={i} x={p} y={10} tone="faint" radius={2.5} />
        ))}
        <SpeedArrow x={x} v={v} />
        <Point x={x} y={0} tone="gold" radius={7} />
      </NumberLine>
      <p className="mb-1 mt-2 text-xs text-ink-soft">시각 t(가로)에 따른 위치 x(세로)의 그래프</p>
      <Stage xMin={-0.3} xMax={tMax + 0.2} yMin={lMin} yMax={lMax} aspect={0.6} grid axes={{ xLabel: "t", yLabel: "x" }} label={`위치 그래프 ${xTex}`}>
        <FunctionPlot f={X} domain={[0, tMax]} weight={2.75} />
        <Segment from={[t, lMin]} to={[t, lMax]} tone="gold" weight={1.25} dashed opacity={0.6} />
        <Ruler t={t} x={x} m={v} />
        <DragPoint
          x={t}
          y={x}
          label="위치 그래프 위의 점"
          tone="gold"
          constrain={onGraph(X, 0, tMax)}
          snap={(p) => [snapT(p[0]), X(snapT(p[0]))]}
          keyStep={st}
          clampToStage={false}
          aria={{ now: t, min: 0, max: tMax }}
          valueText={() => `t = ${fmtFrac(t)}, 위치 ${fmtFrac(x)}, 속도 ${fmtFrac(v)}`}
          bubble={() => `t = ${fmtFrac(t)}`}
          onChange={([nt]) => setT(snapT(nt))}
        />
      </Stage>
    </WidgetFrame>
  );
}

/** 수직선 위 분홍 화살표: 길이 ∝ |v| (화면 px로 제한) */
function SpeedArrow({ x, v }: { x: number; v: number }) {
  const s = useStage();
  if (Math.abs(v) < 1e-9) return null;
  const px = s.sx(x);
  const py = s.sy(26);
  const len = clamp(Math.abs(v) * 10, 14, 120) * Math.sign(v);
  const tip = px + len;
  return (
    <g pointerEvents="none" className={tone("data").stroke}>
      <line x1={px} y1={py} x2={tip} y2={py} strokeWidth={3} strokeLinecap="round" />
      <path d={arrowHead([tip, py], Math.sign(v), 0, 9)} className={tone("data").fill} stroke="none" />
    </g>
  );
}

/** 위치 그래프의 점에 댄 보라 자(화면에서 길이 일정) */
function Ruler({ t, x, m }: { t: number; x: number; m: number }) {
  const s = useStage();
  const dx = s.unitX;
  const dy = -m * s.unitY;
  const len = Math.hypot(dx, dy) || 1;
  const half = 58;
  const ux = (dx / len) * half;
  const uy = (dy / len) * half;
  const px = s.sx(t);
  const py = s.sy(x);
  return (
    <line x1={px - ux} y1={py - uy} x2={px + ux} y2={py + uy} className={tone("algebra").stroke} strokeWidth={5} strokeLinecap="round" opacity={0.75} pointerEvents="none" clipPath={`url(#${s.clipId})`} />
  );
}
