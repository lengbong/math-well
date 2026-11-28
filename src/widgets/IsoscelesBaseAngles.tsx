"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  angleDeg,
  dist,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이등변삼각형의 밑각",
  description: "꼭짓점을 끌거나 각을 바꾸며 두 변의 길이와 두 밑각의 크기가 언제 같아지는지, 꼭지각의 이등분선이 밑변을 어떻게 나누는지 살펴봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "free" | "apex" | "angles";

/**
 * params
 * - mode: "free"(밑변 BC 고정, 꼭짓점 A를 0.5칸씩 끈다) | "apex"(AB = AC인 삼각형의 꼭지각을 슬라이더로)
 *         | "angles"(밑변 고정, ∠B와 ∠C를 슬라이더로 — 두 각이 같으면 두 변이 같아진다). 기본 "free"
 * - A: free 모드에서 A의 처음 자리 [x, y]. B = (−3, 0), C = (3, 0). 기본 [1.5, 3]
 * - apex: apex 모드의 처음 꼭지각(도, 20~140, 짝수). 기본 40
 * - B, C: angles 모드의 처음 ∠B, ∠C(도, 20~70, 5 단위). 기본 50, 35
 * - bisector: 꼭지각의 이등분선을 처음부터 그릴지. 기본 false
 * - lock: true | ["A", "apex", "B", "C", "bisector"] — bisector가 잠기면 토글이 사라진다
 *
 * onState: { mode, A, AB, AC, angA, angB, angC, isosceles, bisector, BD, DC, angD }
 *   D = ∠A의 이등분선이 변 BC와 만나는 점, angD = ∠ADB
 */
type Params = {
  mode?: Mode;
  A?: number[];
  apex?: number;
  B?: number;
  C?: number;
  bisector?: boolean;
  lock?: boolean | string[];
};

export type IsoscelesBaseAnglesState = {
  mode: Mode;
  A: Vec2;
  AB: number;
  AC: number;
  angA: number;
  angB: number;
  angC: number;
  isosceles: boolean;
  bisector: boolean;
  BD: number;
  DC: number;
  angD: number;
};

const rad = (d: number) => (d * Math.PI) / 180;
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const LEG = 4.2;
const TOP = 4.8;

export default function IsoscelesBaseAngles({ params, onState }: WidgetProps<Params, IsoscelesBaseAnglesState>) {
  const p = withDefaults(params, {
    mode: "free" as string,
    A: [1.5, 3] as number[],
    apex: 40,
    B: 50,
    C: 35,
    bisector: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "apex" || p.mode === "angles" ? p.mode : "free";
  const [Af, setAf] = useState<Vec2>([Number(p.A[0]) || 0, Number(p.A[1]) || 3]);
  const [apex, setApex] = useState(p.apex);
  const [bB, setBB] = useState(p.B);
  const [bC, setBC] = useState(p.C);
  const [bis, setBis] = useState(p.bisector);

  let A: Vec2, B: Vec2, C: Vec2, angA: number, angB: number, angC: number, isosceles: boolean;
  if (mode === "apex") {
    const h = rad(apex / 2);
    A = [0, TOP];
    B = [-LEG * Math.sin(h), TOP - LEG * Math.cos(h)];
    C = [LEG * Math.sin(h), TOP - LEG * Math.cos(h)];
    angA = apex;
    angB = angC = (180 - apex) / 2;
    isosceles = true;
  } else if (mode === "angles") {
    B = [-2, 0];
    C = [2, 0];
    const t = (4 * Math.sin(rad(bC))) / Math.sin(rad(bB + bC));
    A = [B[0] + t * Math.cos(rad(bB)), t * Math.sin(rad(bB))];
    angB = bB;
    angC = bC;
    angA = 180 - bB - bC;
    isosceles = bB === bC;
  } else {
    B = [-3, 0];
    C = [3, 0];
    A = Af;
    angB = r6(angleDeg(B, A, C));
    angC = r6(angleDeg(C, A, B));
    angA = r6(180 - angB - angC);
    isosceles = A[0] === 0;
    if (isosceles) angC = angB;
  }
  const AB = r6(dist(A, B));
  const AC = isosceles ? AB : r6(dist(A, C));
  const BCl = dist(B, C);
  const k = AB / (AB + AC);
  const D: Vec2 = isosceles ? [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2] : [B[0] + (C[0] - B[0]) * k, B[1] + (C[1] - B[1]) * k];
  const BD = isosceles ? r6(BCl / 2) : r6(BCl * k);
  const DC = isosceles ? BD : r6(BCl - BCl * k);
  const angD = isosceles ? 90 : r6(angleDeg(D, A, B));

  useReportState(onState, { mode, A: [r6(A[0]), r6(A[1])] as Vec2, AB, AC, angA, angB, angC, isosceles, bisector: bis, BD, DC, angD });

  const len = (x: number) => `${fmtNum(x, { digits: 2 })}`;
  const deg = (x: number) => `${fmtNum(x, { digits: 1 })}°`;
  const legTone = isosceles ? "good" : "ink";

  return (
    <WidgetFrame
      hint={mode === "free" ? "꼭짓점 A를 끌어 보세요" : mode === "apex" ? "꼭지각을 바꿔 보세요" : "두 각의 크기를 바꿔 보세요"}
      readout={
        <>
          <Readout label="AB" tone={legTone}>{len(AB)}</Readout>
          <Readout label="AC" tone={legTone}>{len(AC)}</Readout>
          <Readout label="∠B" tone={angB === angC ? "good" : "geometry"}>{deg(angB)}</Readout>
          <Readout label="∠C" tone={angB === angC ? "good" : "geometry"}>{deg(angC)}</Readout>
          {bis && (
            <>
              <Readout label="BD" tone="gold">{len(BD)}</Readout>
              <Readout label="DC" tone="gold">{len(DC)}</Readout>
              <Readout label="∠ADB" tone="gold">{deg(angD)}</Readout>
            </>
          )}
          <Readout tone={isosceles ? "good" : "soft"} emphasis={isosceles}>
            {isosceles ? "AB = AC · 이등변삼각형" : "이등변삼각형이 아니에요"}
          </Readout>
        </>
      }
      controls={
        <div className="flex w-full flex-wrap items-end gap-x-6 gap-y-2">
          {mode === "apex" && <Slider label="꼭지각 ∠A" value={apex} onChange={setApex} min={20} max={140} step={2} unit="°" disabled={isLocked(p.lock, "apex")} />}
          {mode === "angles" && (
            <>
              <Slider label="∠B" value={bB} onChange={setBB} min={20} max={70} step={5} unit="°" disabled={isLocked(p.lock, "B")} />
              <Slider label="∠C" value={bC} onChange={setBC} min={20} max={70} step={5} unit="°" disabled={isLocked(p.lock, "C")} />
            </>
          )}
          {!isLocked(p.lock, "bisector") && <Toggle label="꼭지각 ∠A의 이등분선 긋기" checked={bis} onChange={setBis} tone="gold" />}
        </div>
      }
    >
      <Stage
        xMin={-5}
        xMax={5}
        yMin={-0.9}
        yMax={5.8}
        grid={mode === "free" ? { step: 1 } : false}
        maxHeight={380}
        label={`삼각형 ABC. AB ${len(AB)}, AC ${len(AC)}, 각 B ${deg(angB)}, 각 C ${deg(angC)}`}
      >
        <Polygon points={[A, B, C]} tone="ink" weight={1} fillTone={isosceles ? "good" : "geometry"} fillOpacity={0.1} />
        <Segment from={B} to={C} weight={2.5} tone="ink" />
        <Segment from={A} to={B} weight={3} tone={legTone} />
        <Segment from={A} to={C} weight={3} tone={legTone} />
        <AngleMark vertex={B} a={C} b={A} radius={24} tone={angB === angC ? "good" : "geometry"} label={deg(angB)} right={false} />
        <AngleMark vertex={C} a={A} b={B} radius={24} tone={angB === angC ? "good" : "geometry"} label={deg(angC)} right={false} />
        {bis && (
          <>
            <Segment from={A} to={D} tone="gold" weight={2} dashed />
            <AngleMark vertex={A} a={B} b={D} radius={30} tone="gold" right={false} />
            <AngleMark vertex={A} a={D} b={C} radius={36} tone="gold" right={false} />
            <AngleMark vertex={D} a={A} b={B} radius={16} tone="gold" />
            <Point x={D[0]} y={D[1]} tone="gold" radius={4.5} />
            <Label x={D[0]} y={D[1]} place="s" tone="gold" weight="bold">D</Label>
          </>
        )}
        <Label x={B[0]} y={B[1]} place="sw" weight="bold">B</Label>
        <Label x={C[0]} y={C[1]} place="se" weight="bold">C</Label>
        <Label x={A[0]} y={A[1]} place="n" gap={mode === "free" ? 14 : 8} weight="bold">A</Label>
        {mode === "free" ? (
          <DragPoint
            x={A[0]}
            y={A[1]}
            label="꼭짓점 A"
            snap={0.5}
            disabled={isLocked(p.lock, "A")}
            constrain={(q) => [Math.max(-4.5, Math.min(4.5, q[0])), Math.max(1, Math.min(5, q[1]))]}
            onChange={setAf}
            valueText={() => `AB ${len(AB)}, AC ${len(AC)}, 각 B ${deg(angB)}, 각 C ${deg(angC)}`}
          />
        ) : (
          <Point x={A[0]} y={A[1]} radius={4} />
        )}
      </Stage>
    </WidgetFrame>
  );
}
