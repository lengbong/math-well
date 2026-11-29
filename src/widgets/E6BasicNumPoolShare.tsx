"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Readout,
  Segmented,
  Stepper,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  josa,
  useReducedMotion,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "모아서 똑같이 나누기",
  description: "막대의 칸을 모두 한 줄로 모은 다음(합계), 막대 수만큼 한 칸씩 차례로 나누어 줘요(÷ 자료의 수). 평균을 구하는 식이 왜 그런지 봐요.",
  strand: "data",
  lab: true,
};

/**
 * ① 따로따로: 자료마다 막대(칸 = 자료 값 ÷ unitSize)
 * ② 한데 모으기: 모든 칸을 한 줄로 늘어놓는다 → 칸 수 = 합계
 * ③ 똑같이 나누기: 한 칸씩 차례로 막대마다 나누어 준다 → 모든 막대가 같은 높이 = 평균
 *    나누어떨어지지 않으면 남는 칸을 빨간 테두리로 보여 준다(잘게 쪼개 나누면 된다는 안내).
 *
 * params
 * - values: 칸 수(0 이상 정수) 배열, 2~8개. 기본 [4, 2, 6, 3, 5]
 * - names: 막대 이름. 기본 "가", "나", …
 * - unit: 단위(예: "분"). 기본 ""
 * - unitSize: 한 칸이 나타내는 값. 기본 1
 * - stage: 처음 단계 1 | 2 | 3. 기본 1
 * - lock: true | ["values", "stage"]  ("values"면 값 바꾸기 컨트롤을 숨긴다)
 *
 * onState: { values, total, count, mean, stage, even }  (values·total·mean은 unitSize를 곱한 값, even = 나누어떨어짐)
 */
type Params = { values?: number[]; names?: string[]; unit?: string; unitSize?: number; stage?: number; lock?: boolean | string[] };

export interface E6BasicNumPoolShareState {
  values: number[];
  total: number;
  count: number;
  mean: number;
  stage: 1 | 2 | 3;
  even: boolean;
}

const LETTERS = ["가", "나", "다", "라", "마", "바", "사", "아"];
const MAXV = 12;
const STAGES = [
  { value: 1 as const, label: "① 따로따로" },
  { value: 2 as const, label: "② 한데 모으기" },
  { value: 3 as const, label: "③ 똑같이 나누기" },
];

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(480);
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

export default function E6BasicNumPoolShare({ params, onState }: WidgetProps<Params, E6BasicNumPoolShareState>) {
  const p = withDefaults(params, {
    values: [4, 2, 6, 3, 5] as number[],
    names: [] as string[],
    unit: "",
    unitSize: 1,
    stage: 1,
    lock: false as boolean | string[],
  });
  const init = p.values.slice(0, 8).map((v) => clamp(Math.round(v), 0, MAXV));
  while (init.length < 2) init.push(1);
  const n = init.length;
  const names = Array.from({ length: n }, (_, i) => p.names[i] ?? LETTERS[i] ?? `${i + 1}`);
  const [vals, setVals] = useState<number[]>(init);
  const [stage, setStage] = useState<1 | 2 | 3>(() => clamp(Math.round(p.stage), 1, 3) as 1 | 2 | 3);
  const [pick, setPick] = useState(0);
  const locked = (k: string) => isLocked(p.lock, k);

  const us = p.unitSize;
  const u = p.unit;
  const total = vals.reduce((s, v) => s + v, 0);
  const q = Math.floor(total / n);
  const r = total % n;
  const show = (blocks: number) => `${fmtNum(cleanFloat(blocks * us))}${u}`;
  const meanVal = cleanFloat((total * us) / n);
  const meanRound = Math.round(meanVal * 100) / 100;
  const meanStr = `${Math.abs(meanRound - meanVal) < 1e-9 ? "" : "약 "}${fmtNum(meanRound)}${u}`;

  useReportState(onState, {
    values: vals.map((v) => cleanFloat(v * us)),
    total: cleanFloat(total * us),
    count: n,
    mean: meanVal,
    stage,
    even: r === 0,
  });

  const [ref, W] = useWidth<HTMLDivElement>();

  const sumText = vals.map((v) => fmtNum(cleanFloat(v * us))).join(" + ");
  const readout =
    stage === 1 ? (
      <Readout label="자료" tone="data">
        {n}개
      </Readout>
    ) : stage === 2 ? (
      <Readout label="모두 모으면(합계)" tone="data" emphasis>
        {total}칸{us !== 1 || u ? ` = ${show(total)}` : ""}
      </Readout>
    ) : (
      <>
        <Readout label="합계" tone="data">
          {show(total)}
        </Readout>
        <Readout label="평균" tone="gold" emphasis>
          {show(total)} ÷ {n} = {meanStr}
        </Readout>
      </>
    );

  const status =
    stage === 1
      ? "칸이 들쭉날쭉해요. ②를 눌러 모든 칸을 한데 모아 보세요."
      : stage === 2
        ? `${sumText} = ${josa(show(total), "이에요/예요")}. 이제 ③을 눌러 ${n}개 막대에 한 칸씩 차례로 나누어 주세요.`
        : r === 0
          ? `모든 막대가 ${josa(`${q}칸`, "으로/로")} 같아졌어요. 한 막대에 ${josa(show(q), "이에요/예요")}. 이것이 평균이에요.`
          : `${q}칸씩 주고 ${r}칸이 남았어요(빨간 테두리). 남은 칸을 잘게 쪼개 ${n}개 막대에 나누면 평균 ${josa(meanStr, "이에요/예요")}.`;

  return (
    <WidgetFrame
      hint="①→②→③ 차례로 눌러 보세요"
      readout={readout}
      controls={
        <>
          {!locked("stage") && <Segmented label="단계" options={STAGES} value={stage} onChange={setStage} />}
          {!locked("values") && (
            <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
              <Segmented label="바꿀 막대" options={names.map((nm, i) => ({ value: i, label: nm }))} value={pick} onChange={setPick} tone="data" />
              <Stepper
                label={`${names[pick]}의 칸 수`}
                value={vals[pick]}
                onChange={(v) => setVals((a) => a.map((x, k) => (k === pick ? v : x)))}
                min={0}
                max={MAXV}
                unit="칸"
                tone="data"
              />
            </div>
          )}
        </>
      }
      footer={<p className="text-sm text-ink-soft">{status}</p>}
    >
      <div ref={ref} className="w-full min-w-0">
        <Board W={W} vals={vals} names={names} stage={stage} us={us} unit={u} />
      </div>
    </WidgetFrame>
  );
}

function Board({ W, vals, names, stage, us, unit }: { W: number; vals: number[]; names: string[]; stage: 1 | 2 | 3; us: number; unit: string }) {
  const reduced = useReducedMotion();
  const n = vals.length;
  const total = vals.reduce((s, v) => s + v, 0);
  const q = Math.floor(total / n);
  const r = total % n;
  const levels = Math.max(4, Math.max(...vals), q + (r > 0 ? 1 : 0)) + 1;
  const padL = 34;
  const padR = 8;
  const padT = 12;
  const padB = 24;
  const plotW = Math.max(120, W - padL - padR);
  const cellH = Math.max(12, Math.min(26, 260 / levels));
  const plotH = levels * cellH;
  const H = padT + plotH + padB;
  const colW = plotW / n;
  const barW = Math.min(colW * 0.7, 64);
  const bottom = padT + plotH;
  const colX = (i: number) => padL + i * colW + (colW - barW) / 2;

  // ② 한 줄로 모으기: 칸 너비를 줄여 한 줄(넘치면 여러 줄)에 늘어놓는다
  const perRow = Math.max(1, Math.min(total, Math.floor(plotW / 10)));
  const rowW = Math.min(barW, plotW / Math.max(perRow, 1));
  const rows = Math.ceil(total / perRow);
  const rowStart = padL + (plotW - rowW * Math.min(perRow, total)) / 2;

  // 칸 k의 주인(①)과 높이
  const owner: [number, number][] = [];
  vals.forEach((v, i) => {
    for (let j = 0; j < v; j++) owner.push([i, j]);
  });

  const pos = (k: number) => {
    if (stage === 1) {
      const [i, j] = owner[k];
      return { x: colX(i), y: bottom - (j + 1) * cellH, w: barW, extra: false };
    }
    if (stage === 2) {
      const row = Math.floor(k / perRow);
      const col = k % perRow;
      return { x: rowStart + col * rowW, y: bottom - (rows - row) * cellH, w: rowW, extra: false };
    }
    const i = k % n;
    const j = Math.floor(k / n);
    return { x: colX(i), y: bottom - (j + 1) * cellH, w: barW, extra: j >= q };
  };

  const gridStep = levels > 10 ? 2 : 1;
  const meanY = bottom - (total / n) * cellH;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full select-none"
      role="img"
      aria-label={
        stage === 1
          ? `막대 ${n}개: ${vals.join(", ")}칸`
          : stage === 2
            ? `모든 칸 ${total}개를 한 줄로 모음`
            : `${total}칸을 ${n}개 막대에 ${q}칸씩 나누고 ${r}칸 남음`
      }
    >
      {/* 눈금 */}
      {Array.from({ length: Math.floor(levels / gridStep) + 1 }, (_, t) => {
        const lv = t * gridStep;
        const y = bottom - lv * cellH;
        return (
          <g key={lv}>
            <line x1={padL} x2={padL + plotW} y1={y} y2={y} className="stroke-line" strokeWidth={lv === 0 ? 1.5 : 0.75} />
            {/* ②에서는 칸이 막대가 아니라 한 줄로 늘어서므로 높이 눈금 숫자를 숨긴다 */}
            {stage !== 2 && (
              <text x={padL - 6} y={y + 4} textAnchor="end" className="fill-ink-faint text-[11px]">
                {fmtNum(cleanFloat(lv * us))}
              </text>
            )}
          </g>
        );
      })}
      {/* 칸 */}
      {Array.from({ length: total }, (_, k) => {
        const b = pos(k);
        return (
          <rect
            key={k}
            x={0}
            y={0}
            width={Math.max(2, b.w - 1)}
            height={cellH - 2}
            rx={3}
            className={`fill-strand-data ${b.extra ? "stroke-bad" : "stroke-surface"}`}
            strokeWidth={b.extra ? 2.5 : 1}
            fillOpacity={b.extra ? 0.45 : 1}
            style={{
              transform: `translate(${b.x + 0.5}px, ${b.y + 1}px)`,
              transition: reduced ? undefined : `transform 0.6s ease ${stage === 3 ? Math.min(k * 25, 900) : Math.min(k * 12, 500)}ms`,
            }}
          />
        );
      })}
      {/* 막대 이름(①·③) / 한 줄 이름(②) */}
      {stage !== 2 &&
        names.map((nm, i) => (
          <text key={nm + i} x={colX(i) + barW / 2} y={bottom + 17} textAnchor="middle" className="fill-ink-soft text-[12px]">
            {nm}
          </text>
        ))}
      {stage === 2 && (
        <text x={padL + plotW / 2} y={bottom + 17} textAnchor="middle" className="fill-strand-data text-[12px] font-semibold">
          모두 모은 칸 {total}개
        </text>
      )}
      {/* ③ 평균 선 */}
      {stage === 3 && total > 0 && (
        <g>
          <line x1={padL} x2={padL + plotW} y1={meanY} y2={meanY} className="stroke-gold" strokeWidth={2} strokeDasharray="6 4" />
          <text x={padL + plotW} y={meanY - 6} textAnchor="end" className="fill-gold stroke-surface text-[12px] font-semibold" style={{ paintOrder: "stroke" }} strokeWidth={3}>
            평균 {fmtNum(cleanFloat((total * us) / n), { digits: 2 })}
            {unit}
          </text>
        </g>
      )}
    </svg>
  );
}
