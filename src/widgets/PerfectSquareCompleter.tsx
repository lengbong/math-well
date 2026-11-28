"use client";
/**
 * 완전제곱식 만들기: x² 타일 하나와 x 막대 b개를 x² 타일의 오른쪽과 아래쪽에 나눠 붙이고, 남은 모서리를 1 타일로 채운다.
 * - 오른쪽에 k개, 아래에 b − k개를 붙이면 모서리 빈칸은 k × (b − k)칸. 다 채우면 직사각형 (x + k)(x + b − k).
 * - k = b ÷ 2로 똑같이 나눌 때만 모서리가 정사각형이 되고, 전체가 정사각형 (x + b/2)²이 된다.
 *   이때 필요한 1 타일 수가 (b/2)²: 상수항 = (x의 계수의 절반)².
 * - 1 타일이 모자라거나 남으면 x² + bx + c = (x + b/2)² ± (차이)로 보여 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Stage, Stepper, Tex, WidgetFrame, clamp, isLocked, texPoly, tone, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "완전제곱식 만들기",
  description: "x² 타일에 x 막대를 두 변으로 나눠 붙이고 모서리를 1 타일로 채워, 정사각형(완전제곱식)을 만들어요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - b: x 막대 수(0~bMax). 기본 6
 * - k: 오른쪽에 붙인 막대 수(0~b). 기본 b(모두 오른쪽)
 * - c: 1 타일 수(0~cMax). 기본 0
 * - bMax: 기본 8 (2~10).  cMax: 기본 25 (1~36)
 * - lock: true | ["b", "k", "c"]
 */
type Params = { b?: number; k?: number; c?: number; bMax?: number; cMax?: number; lock?: boolean | string[] };

export interface PerfectSquareCompleterState {
  /** x 막대 수 */
  b: number;
  /** 오른쪽에 붙인 막대 수(나머지는 아래) */
  k: number;
  /** 1 타일 수 */
  c: number;
  /** 모서리 빈칸 수 k(b − k) */
  corner: number;
  /** 채우지 못한 빈칸, 남는 1 타일 */
  missing: number;
  extra: number;
  /** 빈칸도 남는 타일도 없이 직사각형이 되었는지 */
  rect: boolean;
  /** 직사각형이면서 정사각형인지(완전제곱식) */
  square: boolean;
}

/** x의 길이(1 타일의 몇 배). 정수가 아니게 */
const X = 4.6;

export default function PerfectSquareCompleter({ params, onState }: WidgetProps<Params, PerfectSquareCompleterState>) {
  const P = withDefaults(params, { b: 6, k: -1, c: 0, bMax: 8, cMax: 25, lock: false as boolean | string[] });
  const bMax = clamp(Math.round(P.bMax), 2, 10);
  const cMax = clamp(Math.round(P.cMax), 1, 36);
  const [b, setB] = useState(() => clamp(Math.round(P.b), 0, bMax));
  const [k0, setK] = useState(() => (P.k < 0 ? clamp(Math.round(P.b), 0, bMax) : clamp(Math.round(P.k), 0, bMax)));
  const [c, setC] = useState(() => clamp(Math.round(P.c), 0, cMax));
  const k = Math.min(k0, b);
  const m = b - k;
  const corner = k * m;
  const filled = Math.min(c, corner);
  const missing = corner - filled;
  const extra = c - filled;
  const rect = missing === 0 && extra === 0;
  const square = rect && k === m;
  useReportState(onState, { b, k, c, corner, missing, extra, rect, square });

  const S = X + bMax; // 무대 한 변
  const top = S; // x² 타일 윗변
  const sq0 = S - X; // x² 타일 아랫변의 y

  const polyTex = texPoly([c, b, 1]);
  const fac = (n: number) => (n === 0 ? "x" : `(x + ${n})`);
  let shapeTex = "";
  if (rect) shapeTex = square ? `${polyTex} = ${k === 0 ? "x^{2}" : `(x + ${k})^{2}`}` : `${polyTex} = ${fac(k)}${fac(m)}`;
  const half = b / 2;
  const halfTex = Number.isInteger(half) ? `${half}` : `\\frac{${b}}{2}`;
  const evenSplit = k === m && b > 0;
  const diff = c - k * k;
  const completeTex = evenSplit && !rect ? `${polyTex} = (x + ${halfTex})^{2} ${diff > 0 ? "+" : "-"} ${Math.abs(diff)}` : "";

  return (
    <WidgetFrame
      hint="x 막대를 오른쪽과 아래로 나눠 붙이고, 모서리를 1 타일로 채워 보세요"
      readout={
        <>
          <Readout label="지금 식" tone="algebra">
            <Tex>{polyTex}</Tex>
          </Readout>
          {rect ? (
            <Readout label={square ? "정사각형!" : "직사각형"} tone={square ? "good" : "function"} emphasis>
              <Tex>{shapeTex}</Tex>
            </Readout>
          ) : missing > 0 ? (
            <Readout label="모서리 빈칸" tone="bad">{`${missing}칸`}</Readout>
          ) : (
            <Readout label="남는 1 타일" tone="bad">{`${extra}개`}</Readout>
          )}
          {completeTex && (
            <Readout label="정사각형으로 보면" tone="function">
              <Tex>{completeTex}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "b") && <Stepper label="x 막대 수" value={b} onChange={setB} min={0} max={bMax} tone="function" />}
          {!isLocked(P.lock, "k") && <Stepper label="오른쪽에 붙인 막대" value={k} onChange={setK} min={0} max={b} tone="function" />}
          {!isLocked(P.lock, "c") && <Stepper label="1 타일 수" value={c} onChange={setC} min={0} max={cMax} tone="gold" />}
        </>
      }
      footer={
        extra > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1">모서리에 들어가지 못한 1 타일:</span>
            {Array.from({ length: extra }, (_, i) => (
              <span key={i} aria-hidden className={`inline-block size-4 rounded-[3px] border ${tone("gold").border} ${tone("gold").bgSoft}`} />
            ))}
          </div>
        ) : undefined
      }
    >
      <Stage xMin={-0.9} xMax={S + 0.3} yMin={-0.3} yMax={S + 0.9} maxHeight={420} label={`x² 타일 1개, x 막대 ${b}개(오른쪽 ${k}개, 아래 ${m}개), 1 타일 ${c}개`}>
        <Rect x={0} y={sq0} width={X} height={X} tone="algebra" fillOpacity={0.2} weight={1.25} />
        <Label x={X / 2} y={sq0 + X / 2} place="c" gap={0} tone="algebra" size={16}>
          x²
        </Label>
        {Array.from({ length: k }, (_, j) => (
          <g key={`r${j}`}>
            <Rect x={X + j} y={sq0} width={1} height={X} tone="function" fillOpacity={0.2} weight={1.1} />
            <Label x={X + j + 0.5} y={sq0 + X / 2} place="c" gap={0} tone="function" size={11}>
              x
            </Label>
          </g>
        ))}
        {Array.from({ length: m }, (_, i) => (
          <g key={`d${i}`}>
            <Rect x={0} y={sq0 - i - 1} width={X} height={1} tone="function" fillOpacity={0.2} weight={1.1} />
            <Label x={X / 2} y={sq0 - i - 0.5} place="c" gap={0} tone="function" size={11}>
              x
            </Label>
          </g>
        ))}
        {Array.from({ length: m }, (_, i) =>
          Array.from({ length: k }, (_, j) => {
            const idx = i * k + j;
            const on = idx < filled;
            return on ? (
              <g key={`c${i}-${j}`}>
                <Rect x={X + j} y={sq0 - i - 1} width={1} height={1} tone="gold" fillOpacity={0.3} weight={1.1} />
                <Label x={X + j + 0.5} y={sq0 - i - 0.5} place="c" gap={0} tone="gold" size={10}>
                  1
                </Label>
              </g>
            ) : (
              <Rect key={`c${i}-${j}`} x={X + j} y={sq0 - i - 1} width={1} height={1} tone="bad" fillOpacity={0.05} weight={1} dashed />
            );
          }),
        )}
        {rect && <Rect x={0} y={sq0 - m} width={X + k} height={X + m} tone={square ? "good" : "ink"} fillOpacity={0} weight={2.5} />}
        {/* 변 이름 */}
        <Label x={X / 2} y={top} place="n" gap={5} tone="ink" weight="bold">
          x
        </Label>
        {k > 0 && (
          <Label x={X + k / 2} y={top} place="n" gap={5} tone="gold" weight="bold">
            {String(k)}
          </Label>
        )}
        <Label x={0} y={sq0 + X / 2} place="w" gap={5} tone="ink" weight="bold">
          x
        </Label>
        {m > 0 && (
          <Label x={0} y={sq0 - m / 2} place="w" gap={5} tone="gold" weight="bold">
            {String(m)}
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}
