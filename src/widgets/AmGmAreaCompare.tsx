"use client";
/**
 * 산술평균과 기하평균을 그림으로 — 고1 절대부등식.
 *  - "square": 한 변이 a + b인 정사각형에 a × b 직사각형 넷을 바람개비처럼 놓으면 가운데에 한 변 |a − b|인
 *    정사각형이 남는다. (a + b)² − 4ab = (a − b)² ≥ 0
 *  - "semicircle": 지름이 a + b인 반원에서 반지름 = (a + b)/2, 나눈 점에서 세운 수선의 길이 = √(ab).
 *    수선은 반지름보다 길 수 없고, a = b일 때만 같다.
 *
 * params
 * - a, b: 처음 값. 기본 4, 1
 * - min, max, step: 범위. 기본 1, 9, 1
 * - view: "square" | "semicircle". 기본 "square"
 * - fixedSum: 주면 a + b가 이 값으로 고정된다(a만 바꿈). 기본 없음
 * - lock: true | ["a", "b", "view"]
 *
 * onState: { a, b, sum, product, hole, equal, view }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Arc, DragPoint, Label, Readout, Rect, Segment, Segmented, Slider, Stage, Tex, WidgetFrame, clamp, cleanFloat, fmtNum, isLocked, roundTo, texNum, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "산술평균과 기하평균",
  description: "직사각형 넷과 가운데 빈 정사각형, 반원 속 두 선분으로 (a + b)/2와 √(ab)의 크기를 비교해요.",
  strand: "algebra",
  lab: true,
};

export type AmGmAreaCompareParams = {
  a?: number;
  b?: number;
  min?: number;
  max?: number;
  step?: number;
  view?: "square" | "semicircle";
  fixedSum?: number;
  lock?: boolean | string[];
};

export interface AmGmAreaCompareState {
  a: number;
  b: number;
  sum: number;
  product: number;
  /** (a − b)² */
  hole: number;
  equal: boolean;
  view: "square" | "semicircle";
}

export default function AmGmAreaCompare({ params, onState }: WidgetProps<AmGmAreaCompareParams, AmGmAreaCompareState>) {
  const p = withDefaults(params, {
    a: 4,
    b: 1,
    min: 1,
    max: 9,
    step: 1,
    view: "square" as string,
    fixedSum: undefined as number | undefined,
    lock: false as boolean | string[],
  });
  const step = p.step > 0 ? p.step : 1;
  const lo = Math.max(step, p.min);
  const S = typeof p.fixedSum === "number" && p.fixedSum >= 2 * lo ? p.fixedSum : null;
  const hi = S ? S - lo : Math.max(lo + step, p.max);
  const fit = (v: number) => clamp(roundTo(v, step, 0), lo, hi);
  const [a, setA] = useState(() => fit(p.a));
  const [bFree, setB] = useState(() => fit(p.b));
  const [view, setView] = useState<"square" | "semicircle">(p.view === "semicircle" ? "semicircle" : "square");
  const b = S ? cleanFloat(S - a) : bFree;
  const s = cleanFloat(a + b);
  const prod = cleanFloat(a * b);
  const hole = cleanFloat((a - b) ** 2);
  const equal = a === b;
  const gm = Math.sqrt(prod);
  const am = s / 2;

  useReportState(onState, { a, b, sum: s, product: prod, hole, equal, view });

  const A = a / s;
  const B = b / s;
  const n = (v: number) => fmtNum(v, { digits: 2 });
  const gmTex = Number.isInteger(gm) ? `\\sqrt{${texNum(prod)}} = ${gm}` : `\\sqrt{${texNum(prod)}} \\approx ${texNum(gm, { digits: 2 })}`;
  /** 반원 위 끌기: 합을 지키며 a를 바꾼다 */
  const dragTo = (x: number) => {
    const na = clamp(roundTo(x * s, step, 0), Math.max(lo, s - hi), Math.min(hi, s - lo));
    setA(na);
    if (!S) setB(cleanFloat(s - na));
  };
  const canDrag = !isLocked(p.lock, "a") && (S !== null || !isLocked(p.lock, "b"));

  return (
    <WidgetFrame
      hint={view === "square" ? "a와 b를 바꾸며 가운데 빈 곳을 보세요" : "지름 위의 점을 끌어 보세요"}
      readout={
        view === "square" ? (
          <>
            <Readout label="큰 정사각형" tone="ink">
              <Tex>{`(a+b)^{2} = ${texNum(s * s)}`}</Tex>
            </Readout>
            <Readout label="직사각형 넷" tone="function">
              <Tex>{`4ab = ${texNum(4 * prod)}`}</Tex>
            </Readout>
            <Readout label="가운데 빈 곳" tone={equal ? "good" : "gold"} emphasis>
              <Tex>{`(a-b)^{2} = ${texNum(hole)}`}</Tex>
            </Readout>
          </>
        ) : (
          <>
            <Readout label="반지름(산술평균)" tone="function">
              <Tex>{`\\dfrac{a+b}{2} = ${texNum(am)}`}</Tex>
            </Readout>
            <Readout label="수선(기하평균)" tone="gold">
              <Tex>{gmTex}</Tex>
            </Readout>
            <Readout tone={equal ? "good" : "soft"} emphasis={equal}>
              {equal ? "두 길이가 같아요" : `차 ${n(am - gm)}`}
            </Readout>
          </>
        )
      }
      controls={
        <>
          {!isLocked(p.lock, "view") && (
            <Segmented
              label="그림 고르기"
              value={view}
              onChange={setView}
              options={[
                { value: "square", label: "직사각형 넷" },
                { value: "semicircle", label: "반원" },
              ]}
            />
          )}
          {!isLocked(p.lock, "a") && <Slider label="a" value={a} onChange={setA} min={lo} max={hi} step={step} tone="algebra" />}
          {!S && !isLocked(p.lock, "b") && <Slider label="b" value={b} onChange={setB} min={lo} max={hi} step={step} tone="geometry" />}
          {S && (
            <span className="pb-2.5 text-sm text-ink-soft">
              <Tex>{`a + b = ${texNum(S)}`}</Tex> 고정 · <Tex>{`b = ${texNum(b)}`}</Tex>
            </span>
          )}
        </>
      }
    >
      {view === "square" ? (
        <Stage xMin={-0.02} xMax={1.02} yMin={-0.16} yMax={1.02} maxHeight={380} label={`한 변이 ${n(s)}인 정사각형 안에 가로 ${n(a)}, 세로 ${n(b)}인 직사각형 넷`}>
          {!equal && <Rect x={Math.min(A, B)} y={Math.min(A, B)} width={Math.abs(A - B)} height={Math.abs(A - B)} tone="gold" fillTone="gold" fillOpacity={0.4} weight={1} />}
          <Rect x={0} y={0} width={A} height={B} tone="function" fillTone="function" fillOpacity={0.3} />
          <Rect x={A} y={0} width={B} height={A} tone="function" fillTone="function" fillOpacity={0.18} />
          <Rect x={B} y={A} width={A} height={B} tone="function" fillTone="function" fillOpacity={0.3} />
          <Rect x={0} y={B} width={B} height={A} tone="function" fillTone="function" fillOpacity={0.18} />
          <Label x={A / 2} y={-0.02} place="s" tex={`a = ${texNum(a)}`} />
          <Label x={A + B / 2} y={-0.02} place="s" tex={`b = ${texNum(b)}`} />
          <Rect x={0} y={0} width={1} height={1} tone="ink" fillOpacity={0} weight={2} />
          <Label x={A / 2} y={B / 2} place="c" tex="ab" />
          {!equal && Math.abs(A - B) > 0.16 && <Label x={0.5} y={0.5} place="c" tex={`${texNum(Math.abs(a - b))}^{2}`} />}
        </Stage>
      ) : (
        <Stage xMin={-0.04} xMax={1.04} yMin={-0.16} yMax={0.56} maxHeight={320} label={`지름이 ${n(s)}인 반원. 지름을 ${n(a)}와 ${n(b)}로 나눈 점에서 세운 수선`}>
          <Arc center={[0.5, 0]} r={0.5} from={0} to={Math.PI} tone="ink" />
          <Segment from={[0, 0]} to={[A, 0]} tone="algebra" weight={4} />
          <Segment from={[A, 0]} to={[1, 0]} tone="geometry" weight={4} />
          <Segment from={[0.5, 0]} to={[0.5, 0.5]} tone="function" weight={3} dashed />
          <Segment from={[A, 0]} to={[A, Math.sqrt(A * B)]} tone="gold" weight={3.5} />
          <Label x={A / 2} y={-0.03} place="s" tex={`a = ${texNum(a)}`} />
          <Label x={A + B / 2} y={-0.03} place="s" tex={`b = ${texNum(b)}`} />
          {canDrag ? (
            <DragPoint x={A} y={0} onChange={([x]) => dragTo(x)} label="지름을 나누는 점" snap={(q) => [q[0], 0]} keyStep={step / s} tone="gold" valueText={() => `a = ${n(a)}, b = ${n(b)}`} />
          ) : null}
        </Stage>
      )}
    </WidgetFrame>
  );
}
