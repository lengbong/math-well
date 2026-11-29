"use client";
/**
 * 바람개비 정사각형(산술평균과 기하평균).
 * 가로 a, 세로 b인 직사각형 타일 네 장을 바람개비 모양으로 붙이면 한 변이 a + b인 큰 정사각형이 되고,
 * 가운데에 한 변이 |a − b|인 구멍이 남는다:  (a + b)² = 4ab + (a − b)² ≥ 4ab.
 * 구멍은 a = b일 때만 사라진다. mode="sum"이면 a + b를 고정하고(울타리 길이) 넓이 ab가 가장 큰 때를 찾는다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Tex, WidgetFrame, fmtNum, isLocked, texNum, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "바람개비 정사각형",
  description: "같은 직사각형 네 장으로 큰 정사각형을 만들면 가운데에 구멍이 생겨요. 구멍이 사라지는 때는 언제일까요?",
  strand: "algebra",
  lab: true,
};

export type SetLogicPinwheelSquareParams = {
  a?: number;
  b?: number;
  /** 한 변 최댓값(free) */
  max?: number;
  step?: number;
  /** "free" | "sum" */
  mode?: string;
  /** sum 모드의 a + b */
  sum?: number;
  lock?: boolean | string[];
};

export interface SetLogicPinwheelSquareState {
  mode: string;
  a: number;
  b: number;
  sum: number;
  /** 직사각형 한 장의 넓이 */
  ab: number;
  /** 구멍 넓이 (a − b)² */
  hole: number;
  /** 큰 정사각형 넓이 (a + b)² */
  square: number;
}

const SIDE = 250;

export default function SetLogicPinwheelSquare({ params, onState }: WidgetProps<SetLogicPinwheelSquareParams, SetLogicPinwheelSquareState>) {
  const P = withDefaults(params, { a: 3, b: 1, max: 6, step: 0.5, mode: "free", sum: 8, lock: false as boolean | string[] });
  const sumMode = P.mode === "sum";
  const st = P.step > 0 ? P.step : 0.5;
  const [a, setA] = useState(() => P.a);
  const [bFree, setB] = useState(() => P.b);
  const b = sumMode ? Math.round((P.sum - a) / st) * st : bFree;
  const S = a + b;
  const ab = a * b;
  const hole = (a - b) ** 2;
  useReportState(onState, { mode: sumMode ? "sum" : "free", a, b, sum: S, ab, hole, square: S * S });

  // 한 변이 최대 P.max(free)일 때 무대를 꽉 채우는 눈금. 너무 작게 보이지 않게 지금 크기 S도 넘지 않게 한다
  const maxS = sumMode ? P.sum : Math.max(S, P.max);
  const k = SIDE / maxS; // 1 단위의 px
  const side = S * k;
  const pad = 30;
  const W = SIDE + 2 * pad;
  const H = SIDE + 2 * pad;
  const ox = pad + (SIDE - side) / 2;
  const oy = pad + (SIDE - side) / 2;
  const X = (u: number) => ox + u * k;
  const Y = (u: number) => oy + u * k;
  // 바람개비 네 장: (x, y, 가로, 세로) — 단위
  const rects: [number, number, number, number][] = [
    [0, 0, a, b],
    [a, 0, b, a],
    [b, a, a, b],
    [0, b, b, a],
  ];
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const holeSide = (hi - lo) * k;
  const grid = [];
  for (let u = 1; u < S - 1e-9; u++) {
    grid.push(<line key={`gx${u}`} x1={X(u)} x2={X(u)} y1={Y(0)} y2={Y(S)} className="stroke-line" strokeWidth={1} />);
    grid.push(<line key={`gy${u}`} y1={Y(u)} y2={Y(u)} x1={X(0)} x2={X(S)} className="stroke-line" strokeWidth={1} />);
  }

  return (
    <WidgetFrame
      hint={sumMode ? "가로를 바꿔 보세요. 둘레(a + b)는 그대로예요" : "a와 b를 바꿔 가운데 구멍을 살펴보세요"}
      readout={
        sumMode ? (
          <>
            <Readout label="가로·세로">
              <Tex>{`a = ${texNum(a)},\\ b = ${texNum(b)}`}</Tex>
            </Readout>
            <Readout label="타일 한 장의 넓이" tone="algebra" emphasis>
              <Tex>{`ab = ${texNum(ab)}`}</Tex>
            </Readout>
            <Readout label="구멍" tone={hole === 0 ? "good" : "gold"} emphasis>
              {hole === 0 ? "없어요!" : <Tex>{`(a-b)^2 = ${texNum(hole)}`}</Tex>}
            </Readout>
          </>
        ) : (
          <>
            <Readout label="큰 정사각형">
              <Tex>{`(a+b)^2 = ${texNum(S * S)}`}</Tex>
            </Readout>
            <Readout label="타일 네 장" tone="algebra" emphasis>
              <Tex>{`4ab = ${texNum(4 * ab)}`}</Tex>
            </Readout>
            <Readout label="구멍" tone={hole === 0 ? "good" : "gold"} emphasis>
              {hole === 0 ? "없어요!" : <Tex>{`(a-b)^2 = ${texNum(hole)}`}</Tex>}
            </Readout>
          </>
        )
      }
      controls={
        sumMode ? (
          !isLocked(P.lock, "a") && (
            <Slider label="가로 a" value={a} onChange={setA} min={st} max={P.sum - st} step={st} tone="algebra" format={(v) => fmtNum(v)} />
          )
        ) : (
          <>
            {!isLocked(P.lock, "a") && <Slider label="a" value={a} onChange={setA} min={st} max={P.max} step={st} tone="algebra" format={(v) => fmtNum(v)} />}
            {!isLocked(P.lock, "b") && <Slider label="b" value={bFree} onChange={setB} min={st} max={P.max} step={st} tone="function" format={(v) => fmtNum(v)} />}
          </>
        )
      }
      footer={
        <span>
          <Tex>{"(a+b)^2 = 4ab + (a-b)^2"}</Tex> 이라서 <Tex>{"(a+b)^2 \\ge 4ab"}</Tex>. 같아지는 것은 구멍이 없을 때, 곧 <Tex>{"a = b"}</Tex>일 때뿐이에요.
        </span>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: 380 }} role="img" aria-label={`가로 ${fmtNum(a)}, 세로 ${fmtNum(b)}인 타일 네 장과 가운데 구멍(한 변 ${fmtNum(hi - lo)})`}>
        <rect x={X(0)} y={Y(0)} width={side} height={side} className="fill-surface stroke-ink" strokeWidth={2} />
        {grid}
        {rects.map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={X(x)} y={Y(y)} width={w * k} height={h * k} className={i === 0 && sumMode ? "fill-strand-algebra stroke-strand-algebra" : "fill-strand-algebra-soft stroke-strand-algebra"} fillOpacity={i === 0 && sumMode ? 0.45 : 0.85} strokeWidth={2} />
            {w * k > 34 && h * k > 22 && (
              <text x={X(x + w / 2)} y={Y(y + h / 2) + 5} textAnchor="middle" fontSize={14} fontWeight={700} className="fill-strand-algebra">
                ab
              </text>
            )}
          </g>
        ))}
        {holeSide > 0.5 && (
          <g>
            <rect x={X(lo)} y={Y(lo)} width={holeSide} height={holeSide} className="fill-gold-soft stroke-gold" strokeWidth={2} />
            {holeSide > 44 && (
              <text x={X((lo + hi) / 2)} y={Y((lo + hi) / 2) + 5} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-gold">
                (a−b)²
              </text>
            )}
          </g>
        )}
        {/* 위 변: a(보라) + b(파랑) */}
        <line x1={X(0)} x2={X(a)} y1={Y(0) - 10} y2={Y(0) - 10} className="stroke-strand-algebra" strokeWidth={3} />
        <line x1={X(a)} x2={X(S)} y1={Y(0) - 10} y2={Y(0) - 10} className="stroke-strand-function" strokeWidth={3} />
        <text x={X(a / 2)} y={Y(0) - 16} textAnchor="middle" fontSize={14} fontWeight={700} className="fill-strand-algebra">
          a
        </text>
        <text x={X(a + b / 2)} y={Y(0) - 16} textAnchor="middle" fontSize={14} fontWeight={700} className="fill-strand-function">
          b
        </text>
        {/* 왼쪽 변: b(파랑) + a(보라) */}
        <line y1={Y(0)} y2={Y(b)} x1={X(0) - 10} x2={X(0) - 10} className="stroke-strand-function" strokeWidth={3} />
        <line y1={Y(b)} y2={Y(S)} x1={X(0) - 10} x2={X(0) - 10} className="stroke-strand-algebra" strokeWidth={3} />
        <text x={X(0) - 18} y={Y(b / 2) + 5} textAnchor="middle" fontSize={14} fontWeight={700} className="fill-strand-function">
          b
        </text>
        <text x={X(0) - 18} y={Y(b + a / 2) + 5} textAnchor="middle" fontSize={14} fontWeight={700} className="fill-strand-algebra">
          a
        </text>
      </svg>
    </WidgetFrame>
  );
}
