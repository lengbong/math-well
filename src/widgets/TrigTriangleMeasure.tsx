"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Polygon,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Vec2,
  josa,
} from "@/widgets/kit";
import type { ReactNode } from "react";

export const meta: WidgetMeta = {
  title: "높이를 그어 삼각형 재기",
  description: "두 변 AB, BC의 길이는 그대로 두고 끼인각 ∠B만 바꿔 봐요. 꼭짓점 A에서 내린 높이가 AB × sin B라서 넓이와 나머지 한 변의 길이를 구할 수 있어요.",
  strand: "geometry",
  lab: true,
};

/**
 * B = 원점, C = (a, 0), A = (c cos B, c sin B). H = A에서 직선 BC에 내린 수선의 발.
 * params
 * - mode: "area"(기본. 높이 AH와 넓이) | "side"(BH, CH를 거쳐 변 AC의 길이까지)
 * - a: 변 BC의 길이(2~8). 기본 6
 * - c: 변 AB의 길이(2~6). 기본 4
 * - B: 처음 ∠B(도, 10~90). 기본 60
 * - lock: true | ["B"] — B: 각을 바꾸지 못하게(슬라이더 숨김, A 고정)
 *
 * onState: { mode, a, c, B, h, area, BH, CH, AC }  (값은 소수 넷째 자리까지 반올림하지 않은 실제 값을 1e-6 단위로)
 */
type Mode = "area" | "side";
type Params = { mode?: Mode; a?: number; c?: number; B?: number; lock?: boolean | string[] };
export type TrigTriangleMeasureState = { mode: Mode; a: number; c: number; B: number; h: number; area: number; BH: number; CH: number; AC: number };

const rad = (d: number) => (d * Math.PI) / 180;
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function TrigTriangleMeasure({ params, onState }: WidgetProps<Params, TrigTriangleMeasureState>) {
  const p = withDefaults(params, { mode: "area" as string, a: 6, c: 4, B: 60, lock: false as boolean | string[] });
  const mode: Mode = p.mode === "side" ? "side" : "area";
  const a = clamp(p.a, 2, 8), c = clamp(p.c, 2, 6);
  const [B, setB] = useState(clamp(Math.round(p.B), 10, 90));
  const [showH, setShowH] = useState(true);
  const locked = isLocked(p.lock, "B");

  const sinB = B === 90 ? 1 : Math.sin(rad(B));
  const cosB = B === 90 ? 0 : Math.cos(rad(B));
  const h = c * sinB, BH = c * cosB, CH = Math.abs(a - BH);
  const AC = Math.hypot(h, CH);
  const area = (a * h) / 2;
  useReportState(onState, { mode, a, c, B, h: r6(h), area: r6(area), BH: r6(BH), CH: r6(CH), AC: r6(AC) });

  const Bp: Vec2 = [0, 0], C: Vec2 = [a, 0], A: Vec2 = [BH, h], Hf: Vec2 = [BH, 0];
  const n = (x: number) => fmtNum(x, { digits: 2 });
  const xMax = Math.max(a, c) + 1;
  const arc: Constraint = Object.assign(
    (q: Vec2): Vec2 => {
      const d = clamp(Math.round((Math.atan2(Math.max(q[1], 0.01), q[0]) * 180) / Math.PI), 10, 90);
      return [c * Math.cos(rad(d)), c * Math.sin(rad(d))];
    },
    {
      along: (q: Vec2, dir: 1 | -1, step: number): Vec2 => {
        const d = clamp(Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI) + dir * Math.max(1, Math.round(step)), 10, 90);
        return [c * Math.cos(rad(d)), c * Math.sin(rad(d))];
      },
    },
  );
  const beyond = BH > a + 1e-9;
  const hNear = (x: number) => Math.abs(BH - x) < 0.45;

  return (
    <WidgetFrame
      hint={locked ? undefined : "꼭짓점 A를 끌거나 슬라이더로 ∠B를 바꿔 보세요"}
      readout={
        <>
          <Readout label="∠B" tone="geometry">{`${B}°`}</Readout>
          <Readout label={`sin ${B}°`} tone="function">{(Math.round(sinB * 1e4) / 1e4).toFixed(4)}</Readout>
          {showH && <Readout label="높이 AH = AB × sin B" tone="function">{`${n(c)} × ${(Math.round(sinB * 1e4) / 1e4).toFixed(4)} ≈ ${n(h)}`}</Readout>}
          {mode === "area" ? (
            <Readout label="넓이 = ½ × BC × AH" tone="good" emphasis>{`½ × ${n(a)} × ${n(h)} ≈ ${n(area)}`}</Readout>
          ) : (
            <>
              <Readout label="BH = AB × cos B" tone="algebra">{`≈ ${n(BH)}`}</Readout>
              <Readout label={beyond ? "CH = BH − BC" : "CH = BC − BH"} tone="gold">{`≈ ${n(CH)}`}</Readout>
              <Readout label="AC = √(AH² + CH²)" tone="good" emphasis>{`≈ ${n(AC)}`}</Readout>
            </>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {!locked && <Slider label="∠B" value={B} onChange={setB} min={10} max={90} step={1} unit="°" tone="geometry" />}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {mode === "area" && <Toggle label="높이 AH 보기" checked={showH} onChange={setShowH} tone="function" />}
            <p className="text-sm text-ink-soft">
              AB = {n(c)}, BC = {josa(n(a), "은/는")} 그대로예요
            </p>
          </div>
        </div>
      }
    >
      <Stage xMin={-1.1} xMax={xMax} yMin={-1.1} yMax={c + 0.9} grid={{ step: 1 }} maxHeight={360} label={`삼각형 ABC. AB ${n(c)}, BC ${n(a)}, 각 B ${B}도. 높이 ${n(h)}, 넓이 ${n(area)}`}>
        {!locked && (
          <Clip>
            <Circle center={Bp} r={c} tone="faint" dashed weight={1} />
          </Clip>
        )}
        {beyond && (showH || mode === "side") && <Segment from={C} to={Hf} tone="soft" weight={1.5} dashed />}
        <Polygon points={[A, Bp, C]} tone="ink" weight={2.5} fillOpacity={mode === "area" ? 0.14 : 0.06} fillTone="good" />
        {mode === "side" && <Segment from={Hf} to={C} tone="gold" weight={4} />}
        {mode === "side" && <Segment from={Bp} to={Hf} tone="algebra" weight={4} />}
        {(showH || mode === "side") && B < 90 && <Segment from={A} to={Hf} tone="function" weight={3} dashed />}
        {(showH || mode === "side") && B === 90 && <Segment from={A} to={Bp} tone="function" weight={4} />}
        {(showH || mode === "side") && B < 90 && <AngleMark vertex={Hf} a={beyond ? Bp : C} b={A} radius={12} tone="function" right />}
        {mode === "side" && <Segment from={A} to={C} tone="good" weight={4} />}
        <AngleMark vertex={Bp} a={C} b={A} radius={26} tone="geometry" label={B >= 25 && B < 90 ? `${B}°` : undefined} right={B === 90 ? true : false} />
        <Label x={A[0]} y={A[1]} place="n" gap={14} weight="bold">A</Label>
        <Label x={0} y={0} place="sw" weight="bold">B</Label>
        <Label x={a} y={0} place="se" weight="bold">C</Label>
        {(showH || mode === "side") && B < 90 && !hNear(0) && !hNear(a) && (
          <Label x={BH} y={0} place="s" gap={6} weight="bold" tone="function">H</Label>
        )}
        <Label x={A[0] / 2} y={A[1] / 2} place="nw" tone="soft" size={12} weight="bold">{n(c)}</Label>
        <Label x={a / 2} y={0} place="s" gap={Math.abs(BH - a / 2) < 0.9 && (showH || mode === "side") ? 22 : 6} tone="soft" size={12} weight="bold">{n(a)}</Label>
        {(showH || mode === "side") && B < 90 && h > 0.9 && (
          <Label x={BH} y={h / 2} place={beyond ? "w" : "e"} tone="function" size={12} weight="bold">
            높이
          </Label>
        )}
        {!locked && <DragPoint x={A[0]} y={A[1]} label="꼭짓점 A" constrain={arc} keyStep={1} onChange={(q) => setB(clamp(Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI), 10, 90))} valueText={() => `각 B ${B}도`} />}
      </Stage>
    </WidgetFrame>
  );
}
