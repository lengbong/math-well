"use client";
/**
 * 양수·음수 바둑돌: (+) 돌은 +1, (−) 돌은 −1. (+)와 (−) 한 쌍은 0이다.
 * 판 위의 값 = (+ 돌 수) − (− 돌 수). 0쌍을 놓아도 값이 그대로라서,
 * "없는 (−) 돌을 빼야 할 때" 0쌍을 먼저 놓으면 뺄 수 있다 → 음수를 빼면 양수를 더한 것과 같다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "양수·음수 바둑돌",
  description: "(+) 돌과 (−) 돌을 놓고 치우며 정수의 덧셈과 뺄셈을 해 봐요. (+)와 (−) 한 쌍은 0이에요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - pos, neg: 처음 판 위의 (+) 돌, (−) 돌 수. 기본 2, 0
 * - max: 한 종류 돌의 최대 개수. 기본 12
 * - lock: true | ["add","remove","pair","cancel"] — 버튼 숨김
 */
export type SignedChipBoardParams = {
  pos?: number;
  neg?: number;
  max?: number;
  lock?: boolean | string[];
};

export interface SignedChipBoardState {
  pos: number;
  neg: number;
  /** 판 위의 값 = pos − neg */
  value: number;
  /** 처음부터 한 일(0쌍 놓기는 따로 센다) */
  addedPos: number;
  addedNeg: number;
  takenPos: number;
  takenNeg: number;
  pairsAdded: number;
  pairsRemoved: number;
}

type Ops = Omit<SignedChipBoardState, "pos" | "neg" | "value">;
const NO_OPS: Ops = { addedPos: 0, addedNeg: 0, takenPos: 0, takenNeg: 0, pairsAdded: 0, pairsRemoved: 0 };

const VW = 360;

export default function SignedChipBoard({ params, onState }: WidgetProps<SignedChipBoardParams, SignedChipBoardState>) {
  const p = withDefaults(params, { pos: 2, neg: 0, max: 12, lock: false as boolean | string[] });
  const max = Math.max(4, Math.min(12, Math.round(p.max)));
  const init = { pos: Math.min(max, Math.max(0, Math.round(p.pos))), neg: Math.min(max, Math.max(0, Math.round(p.neg))) };
  const [pos, setPos] = useState(init.pos);
  const [neg, setNeg] = useState(init.neg);
  const [ops, setOps] = useState<Ops>(NO_OPS);
  const [msg, setMsg] = useState<string | null>(null);
  const value = pos - neg;
  useReportState(onState, { pos, neg, value, ...ops });

  const bump = (k: keyof Ops) => setOps((o) => ({ ...o, [k]: o[k] + 1 }));
  const full = () => setMsg("판이 가득 찼어요.");
  const act = {
    addPos: () => {
      if (pos >= max) return full();
      setPos(pos + 1);
      bump("addedPos");
      setMsg(null);
    },
    addNeg: () => {
      if (neg >= max) return full();
      setNeg(neg + 1);
      bump("addedNeg");
      setMsg(null);
    },
    takePos: () => {
      if (pos <= 0) return setMsg("치울 (+) 돌이 없어요. 값을 바꾸지 않고 (+) 돌을 만들려면 0쌍을 먼저 놓아 보세요.");
      setPos(pos - 1);
      bump("takenPos");
      setMsg(null);
    },
    takeNeg: () => {
      if (neg <= 0) return setMsg("치울 (−) 돌이 없어요. 값을 바꾸지 않고 (−) 돌을 만들려면 0쌍을 먼저 놓아 보세요.");
      setNeg(neg - 1);
      bump("takenNeg");
      setMsg(null);
    },
    addPair: () => {
      if (pos >= max || neg >= max) return full();
      setPos(pos + 1);
      setNeg(neg + 1);
      bump("pairsAdded");
      setMsg("0쌍을 놓았어요. 값은 그대로예요.");
    },
    removePairs: () => {
      const k = Math.min(pos, neg);
      if (!k) return setMsg("(+)와 (−)가 짝을 이룬 0쌍이 없어요.");
      setPos(pos - k);
      setNeg(neg - k);
      setOps((o) => ({ ...o, pairsRemoved: o.pairsRemoved + k }));
      setMsg(`0쌍 ${k}개를 치웠어요. 값은 그대로예요.`);
    },
  };
  const reset = () => {
    setPos(init.pos);
    setNeg(init.neg);
    setOps(NO_OPS);
    setMsg(null);
  };
  const changed = pos !== init.pos || neg !== init.neg || Object.values(ops).some((v) => v > 0);

  const pairs = Math.min(pos, neg);
  const cols = Math.max(pos, neg, 1);
  // 돌이 적으면 크게, 많으면(최대 12개) 폭에 맞게
  const R = cols <= 8 ? 17 : 13.5;
  const GAPX = cols <= 8 ? 40 : 28;
  const x0 = VW / 2 - ((cols - 1) * GAPX) / 2;
  const YP = 40;
  const YN = 90;
  const lk = (k: string) => isLocked(p.lock, k);

  return (
    <WidgetFrame
      hint="(+)와 (−) 한 쌍은 0이에요"
      readout={
        <>
          <Readout label="(+) 돌" tone="number">
            {pos}개
          </Readout>
          <Readout label="(−) 돌" tone="function">
            {neg}개
          </Readout>
          <Readout label="판 위의 값" tone={value > 0 ? "number" : value < 0 ? "function" : "ink"} emphasis>
            {value > 0 ? `+${value}` : value < 0 ? `−${-value}` : "0"}
          </Readout>
          {pairs > 0 && <Readout label="0쌍">{pairs}개</Readout>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {msg && (
            <p role="status" className="rounded-xl bg-sunken px-3 py-2 text-sm text-ink">
              {msg}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {!lk("add") && (
              <>
                <KitButton onClick={act.addPos} tone="number" aria-label="(+) 돌 하나 놓기">
                  (+) 놓기
                </KitButton>
                <KitButton onClick={act.addNeg} tone="function" aria-label="(−) 돌 하나 놓기">
                  (−) 놓기
                </KitButton>
              </>
            )}
            {!lk("remove") && (
              <>
                <KitButton onClick={act.takePos} tone="number" aria-label="(+) 돌 하나 치우기">
                  (+) 치우기
                </KitButton>
                <KitButton onClick={act.takeNeg} tone="function" aria-label="(−) 돌 하나 치우기">
                  (−) 치우기
                </KitButton>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {!lk("pair") && (
              <KitButton variant="primary" onClick={act.addPair} aria-label="(+)와 (−) 한 쌍, 곧 0쌍 놓기">
                0쌍 놓기
              </KitButton>
            )}
            {!lk("cancel") && (
              <KitButton onClick={act.removePairs} disabled={!pairs} aria-label="0쌍 모두 치우기">
                0쌍 모두 치우기
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={reset} disabled={!changed}>
              처음부터
            </KitButton>
          </div>
        </div>
      }
    >
      <svg viewBox={`0 0 ${VW} 130`} className="mx-auto block h-auto w-full" style={{ maxWidth: 560 }} role="img" aria-label={`(+) 돌 ${pos}개, (−) 돌 ${neg}개, 값 ${value}`}>
        <rect x={4} y={4} width={VW - 8} height={122} rx={14} className="fill-sunken" />
        {Array.from({ length: pairs }, (_, i) => (
          <rect key={`z${i}`} x={x0 + i * GAPX - R - 2} y={YP - R - 3} width={2 * R + 4} height={YN - YP + 2 * R + 6} rx={R + 2} className="fill-surface stroke-line" strokeWidth={1.2} />
        ))}
        {Array.from({ length: pos }, (_, i) => (
          <Chip key={`p${i}`} x={x0 + i * GAPX} y={YP} r={R} sign="+" />
        ))}
        {Array.from({ length: neg }, (_, i) => (
          <Chip key={`n${i}`} x={x0 + i * GAPX} y={YN} r={R} sign="-" />
        ))}
        {pos === 0 && neg === 0 && (
          <text x={VW / 2} y={70} textAnchor="middle" fontSize={13} className="fill-ink-faint">
            판이 비었어요 (값 0)
          </text>
        )}
      </svg>
    </WidgetFrame>
  );
}

function Chip({ x, y, r: R, sign }: { x: number; y: number; r: number; sign: "+" | "-" }) {
  const plus = sign === "+";
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={y} r={R} className={plus ? "fill-strand-number stroke-surface" : "fill-strand-function stroke-surface"} strokeWidth={1.5} />
      <path d={plus ? `M${x - R * 0.48} ${y}H${x + R * 0.48}M${x} ${y - R * 0.48}V${y + R * 0.48}` : `M${x - R * 0.48} ${y}H${x + R * 0.48}`} className="stroke-surface" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}
