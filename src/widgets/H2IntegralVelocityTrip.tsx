"use client";
/**
 * 정적분의 활용: 속도와 거리(고2 미적분Ⅰ). 그림 비유: "속도 그래프 아래 넓이 = 간 거리".
 * - 위 무대: 속도 그래프 v(t). 0초부터 지금 시각 t까지 넓이를 칠한다. v > 0(앞으로)은 파랑, v < 0(뒤로)은 빨강.
 * - 아래 무대: 수직선 위를 움직이는 점 P. 앞으로 간 구간은 파란 화살표, 뒤로 간 구간은 빨간 화살표로 층층이 쌓는다.
 *   화살표 길이의 합이 움직인 거리 ∫|v|dt, 출발점에서 지금 위치까지(주황)가 위치의 변화량 ∫v dt다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FillBetween,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  withDefaults,
} from "@/widgets/kit";
import { isPoly, pAbsIntegral, pEval, pIntegral, pRoots, type Poly } from "./H2IntegralPoly";

export const meta: WidgetMeta = {
  title: "속도 그래프로 거리 재기",
  description: "속도 그래프 아래 넓이를 쌓으며 수직선 위 점의 위치 변화와 실제로 움직인 거리를 비교해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - v: 속도 v(t)의 오름차순 계수. 기본 [4, -2] (= 4 − 2t)
 * - T: 마지막 시각(기본 5) / t: 처음 시각(기본 0) / tStep: 시각 한 걸음(기본 0.25)
 * - x0: 출발 위치(기본 0)
 * - vView: [vMin, vMax] 속도 무대. 기본 [-6, 6]
 * - track: [min, max] 수직선 범위. 기본 [-2, 8]
 * - unit: 거리 단위. 기본 "m"
 * - disp, dist: 위치의 변화량·움직인 거리 보이기. 기본 true, true
 *
 * onState: { t, v, pos, disp, dist }  disp = ∫_0^t v dt, dist = ∫_0^t |v| dt, pos = x0 + disp
 */
type Params = {
  v?: number[];
  T?: number;
  t?: number;
  tStep?: number;
  x0?: number;
  vView?: number[];
  track?: number[];
  unit?: string;
  disp?: boolean;
  dist?: boolean;
};

export interface H2IntegralVelocityTripState {
  t: number;
  v: number;
  pos: number;
  disp: number;
  dist: number;
}

export default function H2IntegralVelocityTrip({ params, onState }: WidgetProps<Params, H2IntegralVelocityTripState>) {
  const r = withDefaults(params, {
    v: [4, -2] as number[],
    T: 5,
    t: 0,
    tStep: 0.25,
    x0: 0,
    vView: [-6, 6] as number[],
    track: [-2, 8] as number[],
    unit: "m",
    disp: true,
    dist: true,
  });
  const v: Poly = isPoly(r.v) ? r.v : [4, -2];
  const T = r.T > 0 ? r.T : 5;
  const step = r.tStep > 0 ? r.tStep : 0.25;
  const [vMin, vMax] = r.vView.length === 2 && r.vView[1] > r.vView[0] ? r.vView : [-6, 6];
  const [trackMin, trackMax] = r.track.length === 2 && r.track[1] > r.track[0] ? r.track : [-2, 8];
  // 0초~T초 사이에 점 P가 가는 가장 먼 곳까지 수직선에 담는다(track보다 멀리 가면 수직선을 늘린다).
  // 오른쪽은 P 이름표가 축 끝의 단위 글자와 붙지 않게 조금 더 둔다.
  const reach = [0, ...pRoots(v, 0, T), T].map((s) => r.x0 + pIntegral(v, 0, s));
  const kMin = Math.min(trackMin, Math.floor(Math.min(...reach) - 1));
  const kMax = Math.max(trackMax, Math.ceil(Math.max(...reach) + Math.max(1, 0.15 * (trackMax - trackMin))));
  const qt = (x: number) => cleanFloat(clamp(roundTo(x, step), 0, T));
  const [t, setT] = useState(() => qt(r.t));

  const vt = cleanFloat(pEval(v, t));
  const disp = pIntegral(v, 0, t);
  const dist = pAbsIntegral(v, 0, t);
  const pos = cleanFloat(r.x0 + disp);
  useReportState(onState, { t, v: vt, pos, disp, dist });

  // 방향이 바뀌는 시각으로 나눈 조각: [시작 위치, 끝 위치]
  const turns = [0, ...pRoots(v, 0, t), t];
  const pieces: [number, number][] = [];
  for (let i = 0; i + 1 < turns.length; i++) {
    const p0 = r.x0 + pIntegral(v, 0, turns[i]);
    const p1 = r.x0 + pIntegral(v, 0, turns[i + 1]);
    if (Math.abs(p1 - p0) > 1e-9) pieces.push([p0, p1]);
  }
  const rows = Math.max(1, pieces.length);
  const u = r.unit;
  const vTex = texPoly(v, { frac: true, variable: "t" });
  const dir = vt > 0 ? "앞으로" : vt < 0 ? "뒤로" : "멈춤";

  return (
    <WidgetFrame
      hint="시각 t 슬라이더를 움직여 보세요"
      readout={
        <>
          <Readout label="속도" tone="function">
            <Tex>{`v(t) = ${vTex}`}</Tex>
          </Readout>
          <Readout label={`t = ${fmtFrac(t)}초의 속도`} tone={vt < 0 ? "bad" : "function"}>
            {`${fmtFrac(vt)} ${u}/초 (${dir})`}
          </Readout>
          {r.disp && (
            <Readout label="위치의 변화량" tone="gold" emphasis>
              <Tex>{`\\int_0^{${texFrac(t)}} v(t)\\,dt = ${texFrac(disp)}`}</Tex>
            </Readout>
          )}
          {r.dist && (
            <Readout label="움직인 거리" tone="algebra" emphasis>
              <Tex>{`\\int_0^{${texFrac(t)}} |v(t)|\\,dt = ${texFrac(dist)}`}</Tex>
            </Readout>
          )}
          <Readout label="지금 위치" tone="ink">
            {`${fmtFrac(pos)} ${u}`}
          </Readout>
        </>
      }
      controls={<Slider label="시각 t" value={t} onChange={(x) => setT(qt(x))} min={0} max={T} step={step} unit="초" tone="brand" />}
    >
      <div className="flex flex-col gap-2">
        <p className="text-xs text-ink-soft">
          위: 속도 그래프. <span className={tone("function").text}>파랑</span>은 앞으로, <span className={tone("bad").text}>빨강</span>은 뒤로 간 만큼
        </p>
        <Stage xMin={-0.3} xMax={T + 0.3} yMin={vMin} yMax={vMax} aspect={0.5} grid axes={{ xLabel: "t", yLabel: "v" }} label={`속도 그래프 v(t) = ${vTex}, 0초부터 ${fmtFrac(t)}초까지 칠함`}>
          <FillBetween f={(x) => Math.max(pEval(v, x), 0)} from={0} to={t} tone="function" opacity={0.3} />
          <FillBetween f={(x) => Math.min(pEval(v, x), 0)} from={0} to={t} tone="bad" opacity={0.3} />
          <FunctionPlot f={(x) => pEval(v, x)} domain={[0, T]} />
          <Segment from={[t, 0]} to={[t, vt]} tone="soft" dashed weight={1.5} />
          <Point x={t} y={vt} tone={vt < 0 ? "bad" : "function"} radius={6} />
        </Stage>
        <p className="text-xs text-ink-soft">
          아래: 수직선 위의 점 P. 화살표 길이의 합 = <span className={tone("algebra").text}>움직인 거리</span>, 출발점→P = <span className={tone("gold").text}>위치의 변화량</span>
        </p>
        <Stage xMin={kMin} xMax={kMax} yMin={-0.9} yMax={rows + 1.2} height={70 + rows * 26} axes={{ show: "x", xLabel: u }} label={`수직선 위의 점 P, 지금 위치 ${fmtFrac(pos)}`}>
          {pieces.map(([p0, p1], i) => (
            <Vector key={i} from={[p0, 0.9 + i]} to={[p1, 0.9 + i]} tone={p1 > p0 ? "function" : "bad"} weight={3} />
          ))}
          {pieces.slice(1).map(([p0], i) => (
            <Segment key={i} from={[p0, 0.9 + i]} to={[p0, 1.9 + i]} tone="soft" dashed weight={1.25} />
          ))}
          {Math.abs(disp) > 1e-9 && <Vector from={[r.x0, 0.35]} to={[pos, 0.35]} tone="gold" weight={3} />}
          <Point x={r.x0} y={0} tone="ink" radius={5} hollow />
          <Label x={r.x0} y={0} place="s" gap={8} size={12} tone="soft">출발</Label>
          <Point x={pos} y={0} tone="brand" radius={8} />
          <Label x={pos} y={0} place={pos < r.x0 ? "nw" : "ne"} size={13} tone="brand" weight="bold">P</Label>
        </Stage>
      </div>
    </WidgetFrame>
  );
}
