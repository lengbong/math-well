"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  isLocked,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "각 미끄러뜨리기",
  description: "직선 l을 방향은 그대로 둔 채 직선 n을 따라 아래로 미끄러뜨려요. 평행한 직선 m에 닿으면 각까지 그대로 포개어져요.",
  strand: "geometry",
  lab: true,
};

/**
 * 값 표시줄에는 ∠b와 ∠f만 둔다(옮긴 각은 늘 ∠b와 같아서 그림의 주황 각 표시로만 보여 준다).
 * 직선 n 위의 위 교점에서 직선 l과 n이 이루는 오른쪽 위 각 ∠b(주황).
 * 점선 직선 l′(l의 복사본)을 n을 따라 아래로 끌면 방향이 그대로라서 각도 그대로 따라 내려온다.
 * 아래 교점의 직선 m과 n이 이루는 오른쪽 위 각 ∠f(청록)에 닿았을 때, l ∥ m이면 l′이 m에 완전히 포개진다.
 *
 * params
 * - l: 직선 l의 기울어진 각(도, 가로선 = 0, 반시계 +). 기본 0
 * - m: 직선 m의 기울어진 각(도). 기본 0 (l과 같으면 평행)
 * - n: 직선 n의 방향(도). 기본 65
 * - t: 복사본의 처음 위치(0 = 위 교점, 1 = 아래 교점). 기본 0
 * - showValues: 각의 크기를 처음부터 보일지(끄면 토글로 켤 수 있다). 기본 true
 * - lock: true | ["m", "slide"] — m이 잠기면 m을 돌리는 슬라이더가 사라진다
 *
 * onState: { t, arrived, parallel, fits, l, m, b, f }
 *   b = ∠b(위), f = ∠f(아래), arrived = 복사본이 아래 교점에 닿았는지, fits = 닿았고 m과 포개졌는지
 */
type Params = { l?: number; m?: number; n?: number; t?: number; showValues?: boolean; lock?: boolean | string[] };
export type M1FigSlideAngleState = { t: number; arrived: boolean; parallel: boolean; fits: boolean; l: number; m: number; b: number; f: number };

const S = 1.7; // 원점에서 두 교점까지 n을 따라 잰 거리
const STEP = 0.05;
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (d: number): Vec2 => [Math.cos(rad(d)), Math.sin(rad(d))];
const add = (p: Vec2, v: Vec2, k = 1): Vec2 => [p[0] + v[0] * k, p[1] + v[1] * k];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const roundT = (v: number) => clamp01(Math.round(v / STEP) * STEP);

export default function M1FigSlideAngle({ params, onState }: WidgetProps<Params, M1FigSlideAngleState>) {
  const p = withDefaults(params, { l: 0, m: 0, n: 65, t: 0, showValues: true, lock: false as boolean | string[] });
  const lDeg = Math.max(-40, Math.min(40, Math.round(p.l / 5) * 5));
  const nDeg = Math.max(50, Math.min(130, p.n));
  const [mDeg, setM] = useState(Math.max(-30, Math.min(30, Math.round(p.m / 5) * 5)));
  const [t, setT] = useState(roundT(p.t));
  const [show, setShow] = useState(p.showValues);

  const u = dir(nDeg);
  const T = add([0, 0], u, S); // 위 교점(l과 n)
  const M = add([0, 0], u, -S); // 아래 교점(m과 n)
  const at = (tt: number): Vec2 => [T[0] + (M[0] - T[0]) * tt, T[1] + (M[1] - T[1]) * tt];
  const C = at(t);
  const tOf = (q: Vec2) => {
    const vx = M[0] - T[0], vy = M[1] - T[1];
    return ((q[0] - T[0]) * vx + (q[1] - T[1]) * vy) / (vx * vx + vy * vy);
  };
  // ↓·← = 아래로(t 증가), ↑·→ = 위로
  const cons: Constraint = Object.assign((q: Vec2) => at(roundT(tOf(q))), {
    along: (q: Vec2, d: 1 | -1) => at(roundT(roundT(tOf(q)) - d * 0.1)),
  });

  const b = nDeg - lDeg;
  const f = nDeg - mDeg;
  const arrived = t >= 1 - 1e-9;
  const parallel = lDeg === mDeg;
  const fits = arrived && parallel;
  useReportState(onState, { t, arrived, parallel, fits, l: lDeg, m: mDeg, b, f });

  const v = (x: number) => (show ? `${x}°` : "?");
  const lockM = isLocked(p.lock, "m"), lockSlide = isLocked(p.lock, "slide");
  const rl = dir(lDeg), rm = dir(mDeg);
  const L = 6;

  return (
    <WidgetFrame
      hint={lockSlide ? undefined : "점선 직선의 손잡이를 직선 n을 따라 아래로 끌어 보세요"}
      readout={
        <>
          <Readout label="∠b (위)" tone="gold">{v(b)}</Readout>
          <Readout label="∠f (아래)" tone="brand">{v(f)}</Readout>
          {fits && (
            <Readout tone="good" emphasis>
              완전히 포개어졌어요 · ∠b = ∠f
            </Readout>
          )}
          {arrived && !parallel && (
            <Readout tone="bad" emphasis>
              포개어지지 않아요 · {`${Math.abs(lDeg - mDeg)}°`} 어긋나요
            </Readout>
          )}
          {!arrived && <Readout tone="soft">{t === 0 ? "아직 출발 전" : "내려가는 중"}</Readout>}
        </>
      }
      controls={
        (!lockM || !p.showValues) && (
        <>
          {!lockM && <Slider label="직선 m 돌리기" value={mDeg} onChange={setM} min={-30} max={30} step={5} unit="°" />}
          {!p.showValues && <Toggle label="각의 크기 보이기" checked={show} onChange={setShow} />}
        </>
        )
      }
    >
      <Stage
        xMin={-4.6}
        xMax={4.6}
        yMin={-3}
        yMax={3}
        maxHeight={380}
        label={`직선 l과 n이 이루는 각 b ${b}도, 직선 m과 n이 이루는 각 f ${f}도. 점선 복사본은 ${arrived ? "아래 교점에 닿았어요" : "n을 따라 내려가는 중이에요"}. ${fits ? "m에 완전히 포개어졌어요." : ""}`}
      >
        <Line from={add(M, u, -L)} to={add(T, u, L)} weight={2} tone="soft" />
        <Line from={add(T, rl, -L)} to={add(T, rl, L)} weight={2.5} />
        <Line from={add(M, rm, -L)} to={add(M, rm, L)} weight={2.5} tone={fits ? "good" : "ink"} />
        <Line from={add(C, rl, -L)} to={add(C, rl, L)} weight={2.5} tone="gold" dashed />
        <AngleMark vertex={T} a={add(T, rl)} b={add(T, u)} radius={34} tone="gold" label={`b ${v(b)}`} />
        <AngleMark vertex={M} a={add(M, rm)} b={add(M, u)} radius={fits ? 46 : 34} tone={fits ? "good" : "brand"} label={`f ${v(f)}`} />
        {/* 옮긴 각: 내려가는 동안, 그리고 닿았는데 어긋났을 때(∠f 바깥쪽에 그려 견준다) */}
        {t > 0 && !fits && <AngleMark vertex={C} a={add(C, rl)} b={add(C, u)} radius={arrived ? 50 : 28} tone="gold" />}
        <Point x={T[0]} y={T[1]} />
        <Point x={M[0]} y={M[1]} />
        <Label x={-4.3} y={T[1] + (-4.3 - T[0]) * Math.tan(rad(lDeg))} place="n" weight="bold">
          l
        </Label>
        <Label x={-4.3} y={M[1] + (-4.3 - M[0]) * Math.tan(rad(mDeg))} place="s" weight="bold">
          m
        </Label>
        <Label x={add(T, u, 1.15)[0]} y={add(T, u, 1.15)[1]} place="w" weight="bold" tone="soft">
          n
        </Label>
        <DragPoint
          x={C[0]}
          y={C[1]}
          onChange={(q) => setT(roundT(tOf(q)))}
          label="점선 직선 l′의 손잡이"
          disabled={lockSlide}
          constrain={cons}
          tone="gold"
          valueText={() => (arrived ? "아래 교점에 닿았어요" : `위 교점에서 ${Math.round(t * 100)}% 내려왔어요`)}
        />
      </Stage>
    </WidgetFrame>
  );
}
