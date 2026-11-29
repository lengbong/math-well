"use client";
/**
 * O·X 기록 줄 모으기 — 고2 이항분포.
 * n번 시도한 결과를 O(성공)·X(실패) 줄로 만든다. 줄 하나의 확률은 pᵏqⁿ⁻ᵏ(파랑)로, O의 개수 k만 같으면 순서와 상관없이 같다.
 * '이 줄 모으기'를 누르면 그 줄이 k번 칸에 확률만큼의 높이로 쌓인다. 같은 k인 줄을 모두 모으면
 * 칸의 높이가 P(X = k) = (줄의 개수, 보라 ₙCₖ) × (줄 하나의 확률, 파랑)이 된다(분홍 막대).
 *
 * params
 * - n: 시도 횟수(2~6, 기본 3), pNum/pDen: 성공 확률 p = pNum/pDen(기본 1/3)
 * - targetK: 정하면 O가 이 개수인 줄만 모을 수 있다(기본 없음)
 * - showFull: 각 칸이 다 차면 될 높이(점선)를 보여 줄지(기본 false)
 * - win, lose: O·X의 뜻(기본 "이김", "못 이김")
 *
 * onState: { kind: "strings", n, p, line, k, found, foundCount, foundByK, colProb, lineProb }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stage, Tex, WidgetFrame, gcd, useReportState, useStage, withDefaults } from "@/widgets/kit";
import { choose, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "O·X 기록 줄 모으기",
  description: "성공·실패 기록 줄을 만들어 확률만큼 쌓아, 이항분포의 확률이 (줄의 개수) × (줄 하나의 확률)임을 봐요.",
  strand: "data",
  lab: true,
};

export interface H2StatsStringsState {
  kind: "strings";
  n: number;
  p: number;
  line: string;
  k: number;
  found: string[];
  foundCount: number;
  foundByK: number[];
  colProb: number[];
  lineProb: number;
}

type Params = { n?: number; pNum?: number; pDen?: number; targetK?: number; showFull?: boolean; win?: string; lose?: string };

const reduce = (a: number, b: number) => {
  const g = gcd(a, b) || 1;
  return [a / g, b / g] as const;
};
const texFr = (a: number, b: number) => {
  const [x, y] = reduce(a, b);
  return y === 1 ? String(x) : `\\frac{${x}}{${y}}`;
};

export default function H2StatsShotStrings({ params, onState }: WidgetProps<Params, H2StatsStringsState>) {
  const p = withDefaults(params, {
    n: 3,
    pNum: 1,
    pDen: 3,
    targetK: undefined as number | undefined,
    showFull: false,
    win: "이김",
    lose: "못 이김",
  });
  const n = Math.max(2, Math.min(6, Math.round(p.n)));
  const pn = p.pNum;
  const pd = p.pDen;
  const qn = pd - pn;
  const prob = pn / pd;
  const [slots, setSlots] = useState<boolean[]>(() => Array.from({ length: n }, () => false));
  const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const line = slots.map((v) => (v ? "O" : "X")).join("");
  const k = slots.filter(Boolean).length;
  const lineNum = pn ** k * qn ** (n - k);
  const lineDen = pd ** n;
  const lineProb = lineNum / lineDen;
  const foundByK = Array.from({ length: n + 1 }, (_, j) => found.filter((f) => [...f].filter((c) => c === "O").length === j).length);
  const one = (j: number) => (pn ** j * qn ** (n - j)) / lineDen;
  const colProb = foundByK.map((c, j) => tidy(c * one(j)));
  const full = Array.from({ length: n + 1 }, (_, j) => choose(n, j) * one(j));
  const yTop = Math.max(...full) * 1.25;

  useReportState(onState, { kind: "strings", n, p: prob, line, k, found, foundCount: found.length, foundByK, colProb, lineProb: tidy(lineProb) });

  const collect = () => {
    if (p.targetK != null && k !== p.targetK) {
      setMsg(`O가 ${p.targetK}개인 줄만 모아요. 지금 줄은 O가 ${k}개예요.`);
      return;
    }
    if (found.includes(line)) {
      setMsg(`${line} 줄은 이미 모았어요. 다른 줄을 만들어 보세요.`);
      return;
    }
    setFound((f) => [...f, line]);
    setMsg(`${line} 줄을 ${k}번 칸에 쌓았어요.`);
  };

  const pTex = texFr(pn, pd);
  const qTex = texFr(qn, pd);
  const powTex = (b: string, e: number) => (e === 0 ? "" : e === 1 ? `\\left(${b}\\right)` : `\\left(${b}\\right)^{${e}}`);
  const probTex = `${powTex(pTex, k)}${powTex(qTex, n - k)} = ${texFr(lineNum, lineDen)}`;

  return (
    <WidgetFrame
      hint="칸을 눌러 O·X를 바꾸고, 줄을 모아 보세요"
      readout={
        <>
          <Readout label="O의 개수 k" tone="geometry">
            {k}개
          </Readout>
          <Readout label="이 줄의 확률" tone="function" emphasis>
            <Tex>{probTex}</Tex>
          </Readout>
          <Readout label={`k=${k}인 줄을 모은 개수`} tone="algebra">
            {foundByK[k]}개
          </Readout>
        </>
      }
      controls={
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="기록 줄">
            {slots.map((v, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={v}
                aria-label={`${i + 1}번째: ${v ? p.win : p.lose}`}
                onClick={() => {
                  setSlots((s) => s.map((x, j) => (j === i ? !x : x)));
                  setMsg(null);
                }}
                className={`grid size-12 place-items-center rounded-xl border-2 text-xl font-bold outline-none transition focus-visible:ring-4 ring-strand-geometry/30 ${
                  v ? "border-strand-geometry bg-strand-geometry-soft text-strand-geometry" : "border-line bg-surface text-ink-faint"
                }`}
              >
                {v ? "O" : "X"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <KitButton variant="primary" tone="data" onClick={collect}>
              이 줄 모으기
            </KitButton>
            <KitButton
              variant="ghost"
              onClick={() => {
                setFound([]);
                setMsg(null);
              }}
            >
              모두 비우기
            </KitButton>
          </div>
          <p className="min-h-5 text-sm text-ink-soft" aria-live="polite">
            {msg ?? `O = ${p.win}(확률 ${pn}/${pd}), X = ${p.lose}(확률 ${qn}/${pd})`}
          </p>
        </div>
      }
    >
      <Stage
        xMin={-0.6}
        xMax={n + 0.6}
        yMin={0}
        yMax={yTop}
        height={250}
        padding={{ top: 26, right: 10, bottom: 40, left: 10 }}
        label={`O의 개수별로 모은 줄: ${foundByK.map((c, j) => `${j}개 칸에 ${c}줄`).join(", ")}`}
      >
        <Columns n={n} found={found} one={one} full={full} showFull={p.showFull} current={k} />
      </Stage>
    </WidgetFrame>
  );
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Columns({ n, found, one, full, showFull, current }: { n: number; found: string[]; one: (j: number) => number; full: number[]; showFull: boolean; current: number }) {
  const s = useStage();
  const w = Math.min(70, s.unitX * 0.78);
  const y0 = s.sy(0);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${s.plot.left} ${y0}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {Array.from({ length: n + 1 }, (_, j) => {
        const cx = s.sx(j);
        const mine = found.filter((f) => [...f].filter((c) => c === "O").length === j);
        const h = one(j) * s.unitY;
        return (
          <g key={j}>
            {j === current && <rect x={cx - w / 2 - 4} y={s.plot.top} width={w + 8} height={y0 - s.plot.top} rx={6} className="fill-sunken" />}
            {showFull && (
              <rect x={cx - w / 2} y={y0 - full[j] * s.unitY} width={w} height={full[j] * s.unitY} className="fill-none stroke-strand-data" strokeWidth={1.2} strokeDasharray="4 3" />
            )}
            {mine.map((f, t) => (
              <g key={f}>
                <rect x={cx - w / 2} y={y0 - (t + 1) * h} width={w} height={h} className="fill-strand-data-soft stroke-strand-data" strokeWidth={1.2} />
                {h >= 12 && w >= 8 * n && (
                  <text x={cx} y={y0 - (t + 0.5) * h + 4} textAnchor="middle" fontSize={Math.min(11, h - 2)} className="fill-ink" style={{ letterSpacing: 0.5 }}>
                    {f}
                  </text>
                )}
              </g>
            ))}
            {mine.length > 0 && (
              <text x={cx} y={y0 - mine.length * h - 6} textAnchor="middle" fontSize={11} fontWeight={700} className="fill-strand-algebra" style={halo}>
                {mine.length}줄
              </text>
            )}
            <text x={cx} y={y0 + 17} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-strand-geometry" style={halo}>
              {j}
            </text>
          </g>
        );
      })}
      <text x={s.plot.right} y={y0 + 34} textAnchor="end" fontSize={11} className="fill-ink-faint">
        O의 개수(k)
      </text>
    </g>
  );
}
