"use client";
/**
 * 음수의 곱셈 뒤집기: x × n 을 "x만큼 뛰기를 |n|번"으로 수직선에 그린다.
 * n이 음수이면 |n|번 뛴 뒤 0을 기준으로 방향을 뒤집는다(× (−1)).
 * 옆의 규칙 표에서 n을 1씩 줄이면 곱이 늘 x씩 줄어드는 것을 보고, 음수 칸의 답을 먼저 짐작해 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  JumpArrow,
  NumberLine,
  NumberLinePoint,
  Readout,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  fmtSigned,
  isLocked,
  texParen,
  useReportState,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "음수의 곱셈 뒤집기",
  description: "곱하는 수가 음수이면 방향이 뒤집혀요. 음수 × 음수가 왜 양수인지 수직선과 규칙 표로 확인해요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - x: 한 번에 뛰는 수(곱해지는 수). 기본 -2
 * - n: 몇 번(곱하는 수). 기본 3
 * - xMin, xMax, nMin, nMax: 범위. 기본 -3..3 (수직선 범위는 잠금을 고려해 가장 큰 곱에 맞춘다)
 * - target: 목표 위치 깃발(퍼즐용)
 * - table: 규칙 표 보이기. 기본 true
 * - hideUnvisited: 표에서 n이 음수인 줄의 곱을 가 보기 전에는 ?로 가리기. 기본 true
 * - lock: true | ["x","n"]
 */
export type SignedProductFlipParams = {
  x?: number;
  n?: number;
  xMin?: number;
  xMax?: number;
  nMin?: number;
  nMax?: number;
  target?: number;
  table?: boolean;
  hideUnvisited?: boolean;
  lock?: boolean | string[];
};

export interface SignedProductFlipState {
  x: number;
  n: number;
  product: number;
  /** 0이 아닌 음수 인수의 개수 */
  negatives: number;
}

export default function SignedProductFlip({ params, onState }: WidgetProps<SignedProductFlipParams, SignedProductFlipState>) {
  const p = withDefaults(params, {
    x: -2,
    n: 3,
    xMin: -3,
    xMax: 3,
    nMin: -3,
    nMax: 3,
    target: undefined as number | undefined,
    table: true,
    hideUnvisited: true,
    lock: false as boolean | string[],
  });
  const [x, setX] = useState(() => clamp(Math.round(p.x), p.xMin, p.xMax));
  const [n, setN] = useState(() => clamp(Math.round(p.n), p.nMin, p.nMax));
  const [visited, setVisited] = useState<string[]>([]);
  const product = x * n + 0; // -0 방지
  const negatives = (x < 0 ? 1 : 0) + (n < 0 ? 1 : 0);
  useReportState(onState, { x, n, product, negatives });

  const vkey = `${x},${n}`;
  if (!visited.includes(vkey)) setVisited([...visited, vkey]);

  const maxX = isLocked(p.lock, "x") ? Math.abs(x) : Math.max(Math.abs(p.xMin), Math.abs(p.xMax));
  const maxN = isLocked(p.lock, "n") ? Math.abs(n) : Math.max(Math.abs(p.nMin), Math.abs(p.nMax));
  const reach = Math.max(6, maxX * maxN, Math.abs(p.target ?? 0));
  const k = Math.abs(n);
  const flipped = n < 0;
  const ghost = k * x; // |n|번 뛴 곳
  const majorStep = 1;

  const eq = `${texParen(x)} \\times ${texParen(n)} = ${product}`;
  const sign = (v: number) => (v > 0 ? "(+)" : v < 0 ? "(−)" : "0");
  const rule = x !== 0 && n !== 0 ? `${sign(x)} × ${sign(n)} → ${sign(product)}` : "0을 곱하면 0";
  const onTarget = p.target != null && product === p.target;

  const rows: number[] = [];
  for (let m = p.nMax; m >= p.nMin; m--) rows.push(m);

  return (
    <WidgetFrame
      hint="곱하는 수를 음수로 바꿔 보세요"
      readout={
        <>
          <Readout tone="number">
            <Tex>{eq}</Tex>
          </Readout>
          <Readout label="부호">{rule}</Readout>
          {x !== 0 && n !== 0 && (
            <Readout label="그림으로">
              {x < 0 ? "왼쪽" : "오른쪽"}으로 {Math.abs(x)}씩 {k}번{flipped ? " → 뒤집기" : ""}
            </Readout>
          )}
          {onTarget && (
            <Readout tone="good" emphasis>
              목표에 닿았어요!
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "x") && (
            <Stepper label="곱해지는 수(한 번에 뛰는 크기)" value={x} onChange={setX} min={p.xMin} max={p.xMax} format={(v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0")} tone="number" />
          )}
          {!isLocked(p.lock, "n") && (
            <Stepper label="곱하는 수(몇 번, 음수면 뒤집기)" value={n} onChange={setN} min={p.nMin} max={p.nMax} format={(v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0")} tone="algebra" />
          )}
        </>
      }
      footer={
        p.table ? (
          <div>
            <p className="mb-2 text-xs text-ink-faint">곱해지는 수를 {josa(fmtSigned(x), "으로/로")} 두고 곱하는 수를 1씩 줄여 가면?</p>
            <ol className="flex flex-col gap-1" aria-label="규칙 표">
              {rows.map((m, i) => {
                const hidden = p.hideUnvisited && m < 0 && !visited.includes(`${x},${m}`);
                const cur = m === n;
                return (
                  <li
                    key={m}
                    className={`flex items-center justify-between gap-3 rounded-lg px-3 py-1 ${cur ? "bg-strand-number-soft font-semibold text-ink" : m < 0 ? "bg-sunken/60" : ""}`}
                  >
                    <Tex>{`${texParen(x)} \\times ${texParen(m)} = ${hidden ? "\\,?" : x * m + 0}`}</Tex>
                    {i > 0 && x !== 0 && <span className="text-xs text-ink-faint">{hidden ? "" : `위보다 ${fmtSigned(-x)}`}</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        ) : undefined
      }
    >
      <NumberLine
        min={-reach}
        max={reach}
        step={majorStep}
        above={flipped ? 110 : 76}
        label={`${-reach}부터 ${reach}까지의 수직선`}
      >
        {p.target != null && <Flag value={p.target} />}
        <Jumps x={x} k={k} ghost={flipped} />
        {flipped && ghost !== 0 && <JumpArrow from={ghost} to={product} tone="algebra" label="뒤집기" />}
        {flipped && ghost !== 0 && <NumberLinePoint value={ghost} label="뒤집기 전" tone="faint" hollow showValue={false} />}
        <NumberLinePoint value={product} label="곱" tone={flipped ? "algebra" : "number"} />
      </NumberLine>
    </WidgetFrame>
  );
}

/** |n|번의 점프. 한 번 뛰는 길이가 화면에서 짧으면 글자를 생략한다(겹침 방지). */
function Jumps({ x, k, ghost }: { x: number; k: number; ghost: boolean }) {
  const s = useStage();
  const showLabel = x !== 0 && Math.abs(x) * s.unitX >= 28;
  return (
    <>
      {Array.from({ length: k }, (_, i) => (
        <JumpArrow key={i} from={i * x} to={(i + 1) * x} tone={ghost ? "faint" : "number"} label={showLabel ? fmtSigned(x) : undefined} />
      ))}
    </>
  );
}

function Flag({ value }: { value: number }) {
  const s = useStage();
  const x = s.sx(value);
  const y = s.sy(0);
  return (
    <g pointerEvents="none" aria-hidden="true">
      <path d={`M${x} ${y}V${y - 30}`} className="stroke-good" strokeWidth={2} />
      <path d={`M${x} ${y - 30}l12 5l-12 5z`} className="fill-good" />
    </g>
  );
}
