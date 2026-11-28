"use client";
/**
 * 제곱의 차 자르고 옮기기: 한 변이 a인 정사각형에서 한 변이 b인 정사각형을 잘라 내면 넓이 a² − b²인 ㄱ자 모양이 남는다.
 * 위쪽 조각(가로 a − b, 세로 b)을 돌려 오른쪽에 붙이면 가로 a + b, 세로 a − b인 직사각형이 된다.
 * 넓이는 그대로이므로 a² − b² = (a + b)(a − b).
 * '조각 옮기기' 슬라이더로 조각이 돌아가며 옮겨 가는 것을 직접 움직인다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Polygon, Readout, Rect, Slider, Stage, Tex, WidgetFrame, clamp, isLocked, useReportState, withDefaults, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "제곱의 차 자르고 옮기기",
  description: "정사각형에서 작은 정사각형을 잘라 내고 남은 조각을 옮겨 붙여, a² − b² = (a + b)(a − b)를 넓이로 확인해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - a: 큰 정사각형의 한 변(3~7, 정수). 기본 6
 * - b: 잘라 낼 정사각형의 한 변(1 ~ a − 1, 정수). 기본 2
 * - t: 조각을 옮긴 정도(0~1). 기본 0
 * - lock: true | ["a", "b", "t"]
 */
type Params = { a?: number; b?: number; t?: number; lock?: boolean | string[] };

export interface SquareDiffCutterState {
  a: number;
  b: number;
  /** 조각을 옮긴 정도 0~1 */
  t: number;
  /** 조각을 끝까지 옮겨 직사각형이 되었는지 */
  moved: boolean;
  /** 남은 넓이 a² − b² */
  area: number;
}

const A_MAX = 7;

export default function SquareDiffCutter({ params, onState }: WidgetProps<Params, SquareDiffCutterState>) {
  const P = withDefaults(params, { a: 6, b: 2, t: 0, lock: false as boolean | string[] });
  const [a, setA] = useState(() => clamp(Math.round(P.a), 3, A_MAX));
  const [b0, setB] = useState(() => clamp(Math.round(P.b), 1, A_MAX - 1));
  const [t, setT] = useState(() => clamp(P.t, 0, 1));
  const b = Math.min(b0, a - 1);
  const moved = t >= 1;
  const area = a * a - b * b;
  useReportState(onState, { a, b, t, moved, area });

  const d = a - b;
  // 움직이는 조각: 처음엔 [0, d] × [d, a] (가로 d, 세로 b). 끝에는 [a, a + b] × [0, d] (가로 b, 세로 d)
  const ease = t * t * (3 - 2 * t);
  const c0: Vec2 = [d / 2, d + b / 2];
  const c1: Vec2 = [a + b / 2, d / 2];
  const lift = Math.sin(Math.PI * ease) * 1.2;
  const cx = c0[0] + (c1[0] - c0[0]) * ease;
  const cy = c0[1] + (c1[1] - c0[1]) * ease + lift;
  const th = (-Math.PI / 2) * ease;
  const rot = ([x, y]: Vec2): Vec2 => [cx + x * Math.cos(th) - y * Math.sin(th), cy + x * Math.sin(th) + y * Math.cos(th)];
  const piece: Vec2[] = [
    [-d / 2, -b / 2],
    [d / 2, -b / 2],
    [d / 2, b / 2],
    [-d / 2, b / 2],
  ].map((v) => rot(v as Vec2));

  const xMax = 2 * A_MAX - 0.4;

  return (
    <WidgetFrame
      hint="잘라 낸 뒤 남은 위쪽 조각을 오른쪽으로 옮겨 보세요"
      readout={
        <>
          <Readout label="남은 넓이" tone="algebra" emphasis={!moved}>
            <Tex>{`a^{2} - b^{2} = ${a * a} - ${b * b} = ${area}`}</Tex>
          </Readout>
          {moved && (
            <Readout label="직사각형" tone="good" emphasis>
              <Tex>{`(a + b)(a - b) = ${a + b} \\times ${d} = ${(a + b) * d}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "a") && <Slider label={<Tex>{"a"}</Tex>} ariaLabel="큰 정사각형의 한 변 a" value={a} onChange={setA} min={3} max={A_MAX} step={1} marks />}
          {!isLocked(P.lock, "b") && <Slider label={<Tex>{"b"}</Tex>} ariaLabel="잘라 낼 정사각형의 한 변 b" value={b} onChange={setB} min={1} max={a - 1} step={1} marks />}
          {!isLocked(P.lock, "t") && (
            <Slider label="조각 옮기기" value={t} onChange={setT} min={0} max={1} step={0.05} tone="function" format={(v) => `${Math.round(v * 100)}%`} />
          )}
        </>
      }
    >
      <Stage xMin={-2.3} xMax={xMax} yMin={-1.3} yMax={A_MAX + 0.8} maxHeight={400} label={`한 변이 ${a}인 정사각형에서 한 변이 ${b}인 정사각형을 잘라 내고 남은 조각을 옮기는 그림`}>
        {/* 잘라 낸 자리 */}
        <Rect x={d} y={d} width={b} height={b} tone="faint" fillOpacity={0.06} weight={1.25} dashed />
        <Label x={d + b / 2} y={d + b / 2} place="c" gap={0} tone="faint" size={12}>
          b²
        </Label>
        {/* 아래 띠: 가로 a, 세로 a − b (움직이지 않음) */}
        <Rect x={0} y={0} width={a} height={d} tone="algebra" fillOpacity={0.22} weight={2} />
        {/* 옮기는 조각 */}
        <Polygon points={piece} tone="function" fillOpacity={0.28} weight={2} />
        {/* 길이 이름 */}
        {!moved ? (
          <>
            <Label x={a / 2} y={0} place="s" gap={6} tone="ink" tex="a" />
            <Label x={0} y={a / 2} place="w" gap={6} tone="ink" tex="a" />
            <Label x={a} y={d + b / 2} place="e" gap={6} tone="soft" tex="b" />
            <Label x={a} y={d / 2} place="e" gap={6} tone="algebra" tex="a-b" />
          </>
        ) : (
          <>
            <Rect x={0} y={0} width={a + b} height={d} tone="good" fillOpacity={0} weight={2.5} />
            <Label x={(a + b) / 2} y={0} place="s" gap={6} tone="good" tex="a+b" />
            <Label x={0} y={d / 2} place="w" gap={6} tone="good" tex="a-b" />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
