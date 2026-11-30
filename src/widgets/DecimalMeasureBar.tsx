"use client";
/**
 * 소수 재기 막대: 나누어지는 수만큼의 띠를 나누는 수 길이의 조각으로 재어 "몇 번 들어가는지"를 본다.
 * 재는 단위를 1 → 0.1 → 0.01로 바꾸면(×10, ×100) 그림은 그대로인데 두 수가 함께 10배, 100배가 된다.
 * 그래서 몫이 같다. leftover 모드에서는 자연수 몫과 남는 양을 보여 준다.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Slider, Tex, WidgetFrame, clamp, fmtNum, gcd, isLocked, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "소수 재기 막대",
  description: "띠를 조각으로 재어 (소수)÷(소수)의 몫을 보고, 두 수를 똑같이 10배·100배 해도 몫이 같은 까닭을 찾아요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - a: 나누어지는 수(띠 길이, 소수 둘째 자리까지). 기본 1.5
 * - b: 나누는 수(조각 길이). 기본 0.3
 * - min, max: 두 슬라이더 범위. 기본 0.1, 6
 * - step: 슬라이더 간격. 기본 0.1
 * - bStep: 나누는 수 슬라이더 간격(없으면 step). 기본 없음
 * - bMin, bMax: 나누는 수 범위(없으면 min, max)
 * - unit: 단위. 기본 "m"
 * - smallUnit: ×100일 때 쓸 단위 이름(예: "cm"). 기본 ""
 * - mode: "exact"(몫을 끝까지) | "leftover"(자연수 몫과 남는 양). 기본 "exact"
 * - scale: 재는 단위 바꾸기(×1, ×10, ×100) 보이기. 기본 true
 * - factor: 처음 배율 1 | 10 | 100. 기본 1
 * - lock: true 또는 ["a", "b", "factor"]
 */
type Params = {
  a?: number;
  b?: number;
  min?: number;
  max?: number;
  step?: number;
  bStep?: number;
  bMin?: number;
  bMax?: number;
  unit?: string;
  smallUnit?: string;
  mode?: string;
  scale?: boolean;
  factor?: number;
  lock?: boolean | string[];
};

export interface DecimalMeasureBarState {
  a: number;
  b: number;
  /** 지금 배율(1, 10, 100). 화면의 두 수는 a×factor, b×factor */
  factor: number;
  /** 정확한 몫 a ÷ b */
  quotient: number;
  /** 몫이 나누어떨어지는지(유한소수 3자리 안에서) */
  exact: boolean;
  /** 자연수 몫 */
  whole: number;
  /** 자연수 몫만큼 덜어 내고 남는 양 */
  remainder: number;
}

const toH = (v: number) => Math.round(v * 100); // 0.01 단위 정수

/** A/B를 소수로: 셋째 자리 안에서 끝나면 정확히, 아니면 둘째 자리 반올림 + "약" */
function quotientText(A: number, B: number): { text: string; exact: boolean } {
  const g = gcd(A, B);
  let d = B / g;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  const q = A / B;
  if (d === 1) {
    const r3 = Math.round(q * 1000) / 1000;
    if (Math.abs(r3 - q) < 1e-9) return { text: fmtNum(r3, { digits: 3 }), exact: true };
  }
  return { text: `약 ${fmtNum(Math.round(q * 100) / 100, { digits: 2 })}`, exact: false };
}

export default function DecimalMeasureBar({ params, onState }: WidgetProps<Params, DecimalMeasureBarState>) {
  const p = withDefaults(params, {
    a: 1.5,
    b: 0.3,
    min: 0.1,
    max: 6,
    step: 0.1,
    bStep: undefined as number | undefined,
    bMin: undefined as number | undefined,
    bMax: undefined as number | undefined,
    unit: "m",
    smallUnit: "",
    mode: "exact",
    scale: true,
    factor: 1,
    lock: false as boolean | string[],
  });
  const leftover = p.mode === "leftover";
  const bStep = p.bStep ?? p.step;
  const bMin = p.bMin ?? p.min;
  const bMax = p.bMax ?? p.max;
  const [a, setA] = useState(() => clamp(toH(p.a), toH(p.min), toH(p.max)) / 100);
  const [b, setB] = useState(() => clamp(toH(p.b), toH(bMin), toH(bMax)) / 100);
  const [factor, setFactor] = useState(() => ([1, 10, 100].includes(p.factor) ? p.factor : 1));

  const A = toH(a);
  const B = toH(b);
  const whole = Math.floor(A / B);
  const R = A - whole * B;
  const q = quotientText(A, B);
  const quotient = A / B;

  useReportState(onState, { a, b, factor, quotient, exact: q.exact, whole, remainder: R / 100 });

  const u = p.unit;
  const showA = fmtNum((A * factor) / 100, { digits: 2 });
  const showB = fmtNum((B * factor) / 100, { digits: 2 });
  const unitAt = factor === 1 ? u : factor === 10 ? `0.1 ${u}` : p.smallUnit || `0.01 ${u}`;
  // 배율(×10, ×100)은 바로 옆 "×10 한 나눗셈"에 이미 보이니 여기서는 무엇을 1로 보는지만 한 문장으로 쓴다.
  const scaleNote =
    factor === 1 ? `${josa(`1 ${u}`, "을/를")} 1로 봐요` : factor === 10 ? `${josa(`0.1 ${u}`, "을/를")} 1로 봐요` : `${p.smallUnit ? josa(`1 ${p.smallUnit}(0.01 ${u})`, "을/를") : josa(`0.01 ${u}`, "을/를")} 1로 봐요`;

  const lockA = isLocked(p.lock, "a");
  const lockB = isLocked(p.lock, "b");
  const lockF = isLocked(p.lock, "factor");

  return (
    <WidgetFrame
      hint={leftover ? "조각이 몇 개 나오고 얼마가 남는지 보세요" : p.scale ? "재는 단위를 바꿔도 그림은 그대로예요" : "조각이 몇 번 들어가는지 보세요"}
      readout={
        leftover ? (
          <>
            <Readout label="나눗셈">
              {fmtNum(a)} ÷ {fmtNum(b)}
            </Readout>
            <Readout label="몫(자연수)" tone="number" emphasis>
              {whole}
            </Readout>
            <Readout label="남는 양" tone={R === 0 ? "good" : "bad"}>
              {fmtNum(R / 100)}
              {u ? ` ${u}` : ""}
            </Readout>
            <Readout label="확인">
              <Tex>{`${fmtNum(b)} \\times ${whole} + ${fmtNum(R / 100)} = ${fmtNum(a)}`}</Tex>
            </Readout>
          </>
        ) : (
          <>
            <Readout label={factor === 1 ? "나눗셈" : `×${factor} 한 나눗셈`}>
              {showA} ÷ {showB}
            </Readout>
            <Readout label="몫" tone="number" emphasis>
              {q.text}
            </Readout>
            {p.scale && <Readout label="재는 단위">{scaleNote}</Readout>}
          </>
        )
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {p.scale && !leftover && !lockF && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">재는 단위 바꾸기</span>
              <Segmented
                label="재는 단위"
                value={factor}
                onChange={setFactor}
                options={[
                  { value: 1, label: `1 ${u} (×1)` },
                  { value: 10, label: `0.1 ${u} (×10)` },
                  { value: 100, label: `${p.smallUnit ? `1 ${p.smallUnit}` : `0.01 ${u}`} (×100)` },
                ]}
              />
            </div>
          )}
          <div className="flex w-full flex-wrap items-end gap-x-6 gap-y-3">
            {!lockA && (
              <Slider
                label="나누어지는 수"
                value={a}
                onChange={setA}
                min={p.min}
                max={p.max}
                step={p.step}
                unit={u}
                tone="number"
              />
            )}
            {!lockB && <Slider label="나누는 수" value={b} onChange={setB} min={bMin} max={bMax} step={bStep} unit={u} tone="function" />}
          </div>
        </div>
      }
    >
      <BarDrawing A={A} B={B} factor={leftover ? 1 : factor} unitAt={leftover ? u : unitAt} leftover={leftover} />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const L = 14;
const R_PAD = 14;

/** 그림 폭을 틀의 실제 폭에 맞춘다(글자가 좁은 화면에서 줄어들지 않게). */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(360);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((e) => {
      const x = Math.round(e[0].contentRect.width);
      if (x > 0) setW(x);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function BarDrawing({ A, B, factor, unitAt, leftover }: { A: number; B: number; factor: number; unitAt: string; leftover: boolean }) {
  const [ref, boxW] = useWidth<HTMLDivElement>();
  const W = clamp(boxW, 260, 544);
  // 글자 크기(px 그대로): 넓으면 조금 키운다
  const fs = W >= 460 ? 13 : 11;
  const len = Math.max(A, B);
  const px = (W - L - R_PAD) / len; // 0.01 단위당 px
  const whole = Math.floor(A / B);
  const rem = A - whole * B;
  const full = Math.min(whole, 400);
  const pieceW = B * px;
  const tapeY = 30;
  const tapeH = 26;
  const pieceY = tapeY + tapeH + 50;
  const pieceH = 26;
  const H = pieceY + pieceH + 34;

  // 자 눈금: 큰 눈금 = 원래 단위 1, 작은 눈금 = 1/factor (너무 촘촘하면 생략)
  const unitPx = 100 * px; // 원래 단위 1의 px
  let major = 1;
  while (unitPx * major < 34) major *= 2;
  const minorStep = 100 / factor; // 0.01 단위 정수로
  const minorPx = minorStep * px;
  const minors: number[] = [];
  if (factor > 1) {
    const st = minorPx >= 3.5 ? minorStep : minorStep * 10 * px >= 3.5 && factor === 100 ? minorStep * 10 : 0;
    if (st) for (let v = 0; v <= A + 1e-9; v += st) minors.push(v);
  }
  const majors: number[] = [];
  for (let v = 0; v <= A + 1e-9; v += 100 * major) majors.push(v);

  const label = (v: number) => fmtNum((v * factor) / 100, { digits: 2 });
  // 남는 부분 글자의 가운데. 띠 끝에 가까우면 글자가 잘리지 않게 끝을 맞춘다.
  const remCx = L + whole * pieceW + (rem * px) / 2;

  return (
    <div ref={ref} className="mx-auto w-full max-w-[34rem] min-w-0">
    <svg viewBox={`0 0 ${W} ${H}`} fontSize={fs} className="block h-auto w-full" role="img" aria-label={`길이 ${A / 100}인 띠를 길이 ${B / 100}인 조각으로 재면 ${whole}개${rem ? `와 조금 남아요` : ""}`}>
      <text x={L} y={tapeY - 10} className="fill-ink-soft">
        나누어지는 수 {label(A)}
        {factor === 1 ? ` ${unitAt}` : unitAt.startsWith("0.") ? ` (${josa(unitAt, "이/가")} ${label(A)}개)` : ` ${unitAt}`}
      </text>
      <rect x={L} y={tapeY} width={A * px} height={tapeH} rx={4} className="fill-strand-number/80" />
      {minors.map((v) => (
        <path key={`n${v}`} d={`M${L + v * px} ${tapeY + tapeH}v5`} className="stroke-ink-faint" strokeWidth={0.7} />
      ))}
      {majors.map((v) => (
        <g key={`M${v}`}>
          <path d={`M${L + v * px} ${tapeY + tapeH}v9`} className="stroke-ink-soft" strokeWidth={1.2} />
          <text x={L + v * px} y={tapeY + tapeH + 21} textAnchor="middle" className="fill-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
            {label(v)}
          </text>
        </g>
      ))}

      <text x={L} y={pieceY - 8} className="fill-ink-soft">
        나누는 수 {label(B)}
        {factor === 1 || !unitAt.startsWith("0.") ? ` ${unitAt}` : ""}짜리 조각으로 재기
      </text>
      {Array.from({ length: full }, (_, i) => (
        <g key={i}>
          <rect
            x={L + i * pieceW + 0.5}
            y={pieceY}
            width={Math.max(pieceW - 1, 0.6)}
            height={pieceH}
            rx={Math.min(3, pieceW / 4)}
            className={i % 2 ? "fill-strand-function/60" : "fill-strand-function"}
          />
          {pieceW >= 16 && (
            <text x={L + (i + 0.5) * pieceW} y={pieceY + pieceH / 2 + 4} textAnchor="middle" className="fill-surface font-semibold">
              {i + 1}
            </text>
          )}
        </g>
      ))}
      {rem > 0 && (
        <g>
          <rect
            x={L + whole * pieceW + 0.5}
            y={pieceY}
            width={Math.max(Math.min(pieceW - 1, W - 3 - (L + whole * pieceW)), 1)}
            height={pieceH}
            rx={3}
            className="fill-none stroke-strand-function"
            strokeDasharray="3 2"
            strokeWidth={1.2}
          />
          <rect x={L + whole * pieceW + 0.5} y={pieceY} width={Math.max(rem * px - 1, 1)} height={pieceH} rx={3} className={leftover ? "fill-bad/40" : "fill-strand-function/35"} />
          <text
            x={remCx > W - 40 ? W - 4 : remCx < 40 ? 4 : remCx}
            y={pieceY + pieceH + 16}
            textAnchor={remCx > W - 40 ? "end" : remCx < 40 ? "start" : "middle"}
            className={`${leftover ? "fill-bad" : "fill-strand-function"}`}>
            {leftover ? `남는 양 ${fmtNum(rem / 100)}` : `조각의 ${fmtNum(rem / B, { digits: 2 })}${Math.abs(Math.round((rem / B) * 100) - (rem / B) * 100) > 1e-9 ? "…" : ""}`}
          </text>
        </g>
      )}
      <text x={W - R_PAD} y={pieceY - 8} textAnchor="end" fontSize={fs + 1} className="fill-ink font-semibold">
        {whole}개{rem > 0 ? (leftover ? "와 남는 양" : "와 조금 더") : ", 딱 맞아요"}
      </text>
    </svg>
    </div>
  );
}
