"use client";
/**
 * 비례식 저울: a : b = c : d에서 한 항을 움직이며 두 비의 비율, 외항의 곱, 내항의 곱을 함께 본다.
 * 비율이 같아지는 바로 그 순간 외항의 곱과 내항의 곱 막대의 길이도 같아진다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Tex, WidgetFrame, clamp, fmtNum, gcd, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "비례식 저울",
  description: "비례식의 한 항을 바꾸며 두 비의 비율과 외항의 곱·내항의 곱이 언제 같아지는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - terms: [a, b, c, d] (a : b = c : d). 기본 [2, 3, 6, 9]
 * - unknown: 슬라이더로 바꿀 항의 번호 0~3. 기본 3
 * - start: 바꿀 항의 처음 값(없으면 terms 값). 기본 없음
 * - min, max, step: 슬라이더 범위. 기본 1, 20, 1
 * - showRates: 두 비의 비율 보이기. 기본 true
 * - showProducts: 외항의 곱·내항의 곱 보이기. 기본 true
 * - labels: 네 항 아래 작은 이름(예: ["지도", "실제", "지도", "실제"]). 기본 없음
 */
type Params = {
  terms?: number[];
  unknown?: number;
  start?: number;
  min?: number;
  max?: number;
  step?: number;
  showRates?: boolean;
  showProducts?: boolean;
  labels?: string[];
};

export interface ProportionCrossCheckState {
  terms: [number, number, number, number];
  /** 외항의 곱 a × d */
  outer: number;
  /** 내항의 곱 b × c */
  inner: number;
  /** 두 비의 비율이 같은지(= 비례식인지) */
  isProportion: boolean;
}

const k3 = (v: number) => Math.round(v * 1000);
const show = (v: number) => fmtNum(v, { digits: 3 });

function texRate(x: number, y: number) {
  const X = k3(x);
  const Y = k3(y);
  const g = gcd(X, Y) || 1;
  const n = X / g;
  const d = Y / g;
  return d === 1 ? String(n) : `\\frac{${n}}{${d}}`;
}

export default function ProportionCrossCheck({ params, onState }: WidgetProps<Params, ProportionCrossCheckState>) {
  const p = withDefaults(params, {
    terms: [2, 3, 6, 9] as number[],
    unknown: 3,
    start: undefined as number | undefined,
    min: 1,
    max: 20,
    step: 1,
    showRates: true,
    showProducts: true,
    labels: undefined as string[] | undefined,
  });
  const base = (p.terms.length === 4 && p.terms.every((t) => typeof t === "number" && t > 0) ? p.terms : [2, 3, 6, 9]) as [number, number, number, number];
  const u = clamp(Math.round(p.unknown), 0, 3);
  const [x, setX] = useState(() => clamp(p.start ?? base[u], p.min, p.max));
  const terms = base.map((t, i) => (i === u ? x : t)) as [number, number, number, number];
  const [a, b, c, d] = terms;
  const outer = a * d;
  const inner = b * c;
  const isProportion = k3(a) * k3(d) === k3(b) * k3(c);

  useReportState(onState, { terms, outer, inner, isProportion });

  const cmp = isProportion ? "=" : a * d > b * c ? ">" : "<";
  const r1 = a / b;
  const r2 = c / d;

  return (
    <WidgetFrame
      hint="슬라이더로 색칠된 항을 바꿔 보세요"
      readout={
        <>
          {p.showRates && (
            <Readout label="두 비율">
              <Tex>{`${texRate(a, b)} ${r1 === r2 || isProportion ? "=" : r1 > r2 ? ">" : "<"} ${texRate(c, d)}`}</Tex>
            </Readout>
          )}
          {p.showProducts && (
            <Readout label="외항의 곱과 내항의 곱">
              <Tex>{`${show(outer)} ${cmp} ${show(inner)}`}</Tex>
            </Readout>
          )}
          <Readout tone={isProportion ? "good" : "bad"} emphasis>
            {isProportion ? "비례식이 맞아요" : "아직 비례식이 아니에요"}
          </Readout>
        </>
      }
      controls={
        <Slider label={`${["첫째", "둘째", "셋째", "넷째"][u]} 항`} value={x} onChange={setX} min={p.min} max={p.max} step={p.step} tone="algebra" />
      }
    >
      <Drawing terms={terms} u={u} showProducts={p.showProducts} labels={p.labels} ok={isProportion} />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const W = 360;
const XS = [52, 128, 232, 308];

function Drawing({ terms, u, showProducts, labels, ok }: { terms: number[]; u: number; showProducts: boolean; labels?: string[]; ok: boolean }) {
  const [a, b, c, d] = terms;
  const outer = a * d;
  const inner = b * c;
  const y = 92;
  const H = showProducts ? 250 : labels ? 176 : 150;
  const maxP = Math.max(outer, inner, 1);
  const barW = (v: number) => (v / maxP) * 140;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[32rem]" role="img" aria-label={`${show(a)} 대 ${show(b)} 는 ${show(c)} 대 ${show(d)}`}>
      {/* 외항 호(위) */}
      <path d={`M${XS[0]} ${y - 26} C ${XS[0] + 30} ${y - 82}, ${XS[3] - 30} ${y - 82}, ${XS[3]} ${y - 26}`} className="fill-none stroke-strand-algebra" strokeWidth={2} />
      <text x={W / 2} y={y - 70} textAnchor="middle" className="fill-strand-algebra text-[13px] font-semibold">
        외항
      </text>
      {/* 내항 호(아래) */}
      <path d={`M${XS[1]} ${y + 16} C ${XS[1] + 20} ${y + 52}, ${XS[2] - 20} ${y + 52}, ${XS[2]} ${y + 16}`} className="fill-none stroke-strand-function" strokeWidth={2} />
      <text x={W / 2} y={y + 56} textAnchor="middle" className="fill-strand-function text-[13px] font-semibold">
        내항
      </text>
      {terms.map((t, i) => (
        <g key={i}>
          {i === u && <rect x={XS[i] - 32} y={y - 26} width={64} height={38} rx={10} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={1.5} />}
          <text x={XS[i]} y={y} textAnchor="middle" className="fill-ink text-[24px] font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
            {show(t)}
          </text>
          {labels?.[i] && (
            <text x={XS[i]} y={y + (i === 1 || i === 2 ? 70 : 34)} textAnchor="middle" className="fill-ink-faint text-[13px]">
              {labels[i]}
            </text>
          )}
        </g>
      ))}
      <text x={(XS[0] + XS[1]) / 2} y={y - 2} textAnchor="middle" className="fill-ink-soft text-[22px]">
        :
      </text>
      <text x={(XS[2] + XS[3]) / 2} y={y - 2} textAnchor="middle" className="fill-ink-soft text-[22px]">
        :
      </text>
      <text x={(XS[1] + XS[2]) / 2} y={y - 2} textAnchor="middle" className={`${ok ? "fill-good" : "fill-bad"} text-[24px] font-semibold`}>
        {ok ? "=" : "≠"}
      </text>

      {showProducts && (
        <g>
          <text x={10} y={186} className="fill-strand-algebra text-[13px]">
            외항의 곱
          </text>
          <rect x={110} y={174} width={Math.max(barW(outer), 2)} height={18} rx={4} className="fill-strand-algebra transition-[width] duration-200" />
          <text x={110 + barW(outer) + 6} y={187} className="fill-ink text-[13px] font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
            {show(a)}×{show(d)}={show(outer)}
          </text>
          <text x={10} y={222} className="fill-strand-function text-[13px]">
            내항의 곱
          </text>
          <rect x={110} y={210} width={Math.max(barW(inner), 2)} height={18} rx={4} className="fill-strand-function transition-[width] duration-200" />
          <text x={110 + barW(inner) + 6} y={223} className="fill-ink text-[13px] font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
            {show(b)}×{show(c)}={show(inner)}
          </text>
        </g>
      )}
    </svg>
  );
}
