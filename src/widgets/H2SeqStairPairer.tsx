"use client";
/**
 * 등차수열 계단 — 고2 대수 수열.
 * 막대 하나가 항 하나다. 막대마다 아래에 주황 첫째항 a가 깔리고, 그 위에 보라 공차 블록 d가 (k−1)개 얹힌다.
 * 그래서 k번째 막대의 높이 a + (k−1)d가 일반항이 그림으로 보인다(d가 음수면 보라 블록이 점선으로 깎여 내려간다).
 * '거꾸로 하나 더 쌓기'를 켜면 같은 계단을 거꾸로 뒤집어 위에 얹어, 모든 기둥의 높이가 a₁ + aₙ으로 같아진다
 * (가우스의 방법). 그래서 2S = n(a₁ + aₙ).
 *
 * params
 * - a(첫째항, 기본 2), d(공차, 기본 3), n(항의 개수, 기본 5)
 * - aMin/aMax(−6..10), dMin/dMax(−4..6), nMax(10)
 * - lock: true 또는 ["a","d","n"] 중 일부 — 바꾸지 못하게
 * - pairControl: '거꾸로 하나 더 쌓기' 스위치를 보일지(기본 false), pair: 처음에 켤지(기본 false)
 * - showSum: 합 S를 보일지(기본 false), showFormula: 일반항 식을 보일지(기본 true)
 *
 * onState: { a, d, n, terms, last, sum, pair }
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Segment, Stage, Stepper, Tex, Toggle, WidgetFrame, fmtNum, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "등차수열 계단",
  description: "같은 블록을 하나씩 더 얹는 계단으로 등차수열의 일반항을 보고, 거꾸로 하나 더 쌓아 합을 구해요.",
  strand: "algebra",
  lab: true,
};

export type H2SeqStairParams = {
  a?: number;
  d?: number;
  n?: number;
  aMin?: number;
  aMax?: number;
  dMin?: number;
  dMax?: number;
  nMax?: number;
  lock?: boolean | string[];
  pairControl?: boolean;
  pair?: boolean;
  showSum?: boolean;
  showFormula?: boolean;
};

export interface H2SeqStairState {
  a: number;
  d: number;
  n: number;
  terms: number[];
  last: number;
  sum: number;
  pair: boolean;
}

const A = "text-gold"; // 첫째항: 주황
const D = "text-strand-algebra"; // 공차: 보라
const P = "text-ink-soft"; // 거꾸로 쌓은 계단: 회색 점선(Σ 레슨의 H2SeqSigmaStack과 같은 색)

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const neg = (v: number) => (v < 0 ? `(${fmtNum(v)})` : fmtNum(v));

export default function H2SeqStairPairer({ params, onState }: WidgetProps<H2SeqStairParams, H2SeqStairState>) {
  const p = withDefaults(params, {
    a: 2,
    d: 3,
    n: 5,
    aMin: -6,
    aMax: 10,
    dMin: -4,
    dMax: 6,
    nMax: 10,
    lock: false as boolean | string[],
    pairControl: false,
    pair: false,
    showSum: false,
    showFormula: true,
  });
  const [a, setA] = useState(() => clampInt(p.a, p.aMin, p.aMax));
  const [d, setD] = useState(() => clampInt(p.d, p.dMin, p.dMax));
  const [n, setN] = useState(() => clampInt(p.n, 1, p.nMax));
  const [pair, setPair] = useState(p.pair && p.pairControl);

  const terms = Array.from({ length: n }, (_, i) => a + i * d);
  const last = terms[n - 1];
  const sum = terms.reduce((s, v) => s + v, 0);
  const top = a + last; // 짝지은 기둥 하나의 높이
  useReportState(onState, { a, d, n, terms, last, sum, pair });

  // 무대 범위
  const lows = [0, ...terms, a, ...(pair ? terms.map((v, i) => v + terms[n - 1 - i]) : [])];
  const yLo = Math.min(...lows);
  const yHi = Math.max(...lows, 1);
  const span = Math.max(yHi - yLo, 4);
  const yMin = yLo - span * 0.08;
  const yMax = yHi + span * 0.14;
  const cols = Math.max(n, 4);
  const w = 0.62;
  // 바꿀 수 있는 것만 안내한다
  const free = [
    !isLocked(p.lock, "a") && "첫째항",
    !isLocked(p.lock, "d") && "공차",
    !isLocked(p.lock, "n") && "항의 개수",
  ].filter((v): v is string => !!v);
  const hint = pair
    ? "회색 점선 계단은 같은 계단을 거꾸로 뒤집어 얹은 거예요"
    : free.length
      ? `${free.slice(0, -1).map((v) => `${v}, `).join("")}${josa(free[free.length - 1], "을/를")} 바꿔 계단이 어떻게 변하는지 보세요`
      : "막대마다 주황 블록과 보라 블록을 세어 보세요";
  // 뒤집어 얹은 계단 안의 블록이 보이도록(첫째항·공차가 음수가 아닐 때): 위에 주황, 그 아래 보라
  const showFlipBlocks = a > 0 && d >= 0;

  const formula: ReactNode = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{"a_n ="}</Tex>
      <b className={A}>{fmtNum(a)}</b>
      <span className="text-ink-soft">+</span>
      <Tex>{"(n-1)"}</Tex>
      <span className="text-ink-soft">×</span>
      <b className={D}>{neg(d)}</b>
    </span>
  );

  const sumNode: ReactNode = pair ? (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{"2S ="}</Tex>
      <span>{n}</span>
      <span className="text-ink-soft">×</span>
      <span>
        (<b className={A}>{fmtNum(a)}</b> + <b className={P}>{fmtNum(last)}</b>)
      </span>
      <span className="text-ink-soft">=</span>
      <b>{fmtNum(2 * sum)}</b>
      <span className="text-ink-soft">→</span>
      <Tex>{`S = ${sum}`}</Tex>
    </span>
  ) : (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <Tex>{"S ="}</Tex>
      <span>{terms.length <= 6 ? terms.map(neg).join(" + ") : `${neg(terms[0])} + ${neg(terms[1])} + … + ${neg(last)}`}</span>
      <span className="text-ink-soft">=</span>
      <b>{fmtNum(sum)}</b>
    </span>
  );

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          {p.showFormula && (
            <Readout label="일반항" tone="algebra">
              {formula}
            </Readout>
          )}
          <Readout label={`제${n}항`} tone="brand" emphasis>
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <Tex>{`a_{${n}} =`}</Tex>
              <b className={A}>{fmtNum(a)}</b>
              <span className="text-ink-soft">+</span>
              <span>{n - 1}</span>
              <span className="text-ink-soft">×</span>
              <b className={D}>{neg(d)}</b>
              <span className="text-ink-soft">=</span>
              <b>{fmtNum(last)}</b>
            </span>
          </Readout>
          {p.showSum && (
            <Readout label="합" tone={pair ? "brand" : undefined}>
              {sumNode}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {!isLocked(p.lock, "a") && (
              <Stepper label={<span className={A}>첫째항 a</span>} ariaLabel="첫째항" value={a} onChange={setA} min={p.aMin} max={p.aMax} tone="gold" />
            )}
            {!isLocked(p.lock, "d") && (
              <Stepper label={<span className={D}>공차 d</span>} ariaLabel="공차" value={d} onChange={setD} min={p.dMin} max={p.dMax} tone="algebra" />
            )}
            {!isLocked(p.lock, "n") && <Stepper label="항의 개수 n" ariaLabel="항의 개수" value={n} onChange={setN} min={1} max={p.nMax} unit="개" />}
          </div>
          {p.pairControl && <Toggle label="거꾸로 하나 더 쌓기" checked={pair} onChange={setPair} tone="brand" />}
        </div>
      }
      footer={
        <div className="flex flex-wrap items-baseline gap-x-1 text-sm">
          <span className="text-ink-soft">수열:</span>
          {terms.map((v, i) => (
            <span key={i} className="font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {fmtNum(v)}
              {i < n - 1 ? "," : ""}
            </span>
          ))}
          {d !== 0 && n > 1 && (
            <span className="ml-1 text-xs text-ink-faint">
              (이웃한 두 항의 차가 늘 <b className={D}>{fmtNum(d)}</b>)
            </span>
          )}
        </div>
      }
    >
      <Stage xMin={0} xMax={cols} yMin={yMin} yMax={yMax} height={270} padding={{ top: 8, bottom: 26, left: 6, right: 6 }} label={`등차수열 ${terms.join(", ")}의 막대 계단`}>
        {terms.map((v, i) => {
          const x = i + 0.5 - w / 2;
          return (
            <g key={i}>
              {/* 첫째항(주황) */}
              <Rect x={x} y={0} width={w} height={a} tone="gold" fillOpacity={d < 0 ? 0.18 : 0.45} weight={1.5} />
              {/* 공차 블록(보라) */}
              {Array.from({ length: i }, (_, j) => (
                <Rect
                  key={j}
                  x={x}
                  y={a + j * d}
                  width={w}
                  height={d}
                  tone={d < 0 ? "bad" : "algebra"}
                  fillOpacity={d < 0 ? 0.06 : 0.42}
                  dashed={d < 0}
                  weight={1.25}
                />
              ))}
              {/* 지금 높이 */}
              <Segment from={[x - 0.04, v]} to={[x + w + 0.04, v]} tone="ink" weight={2.5} />
              {pair && showFlipBlocks && (
                <>
                  {Array.from({ length: n - 1 - i }, (_, j) => (
                    <Rect key={`f${j}`} x={x} y={v + j * d} width={w} height={d} tone="algebra" fillOpacity={0.14} dashed weight={1} />
                  ))}
                  <Rect x={x} y={v + (n - 1 - i) * d} width={w} height={a} tone="gold" fillOpacity={0.2} dashed weight={1} />
                </>
              )}
              {pair && (
                <Rect x={x} y={v} width={w} height={terms[n - 1 - i]} tone="soft" fillOpacity={showFlipBlocks ? 0.06 : 0.14} dashed weight={1.75} />
              )}
              {pair ? (
                <>
                  <Label x={i + 0.5} y={v / 2} place="c" gap={0} size={13} weight="bold">
                    {fmtNum(v)}
                  </Label>
                  <Label x={i + 0.5} y={v + terms[n - 1 - i] / 2} place="c" gap={0} size={13} weight="bold" tone="soft">
                    {fmtNum(terms[n - 1 - i])}
                  </Label>
                </>
              ) : (
                <Label x={i + 0.5} y={v} place={v >= 0 ? "n" : "s"} gap={4} size={13} weight="bold">
                  {fmtNum(v)}
                </Label>
              )}
              <Label x={i + 0.5} y={yMin} tex={`a_{${i + 1}}`} place="s" gap={2} size={13} tone="soft" />
            </g>
          );
        })}
        {pair && <Segment from={[0.1, top]} to={[n - 0.1, top]} tone="brand" weight={2.5} />}
        {pair && (
          <Label x={n - 0.1} y={top} place="nw" gap={4} size={13} weight="bold" tone="brand">
            {`모든 기둥 = ${fmtNum(a)} + ${fmtNum(last)} = ${fmtNum(top)}`}
          </Label>
        )}
        <Segment from={[0, 0]} to={[cols, 0]} tone="soft" weight={1.5} />
      </Stage>
    </WidgetFrame>
  );
}
