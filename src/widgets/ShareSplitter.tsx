"use client";
/**
 * 비례배분 띠: 전체를 한 줄 띠로 놓고 칸막이를 끌어 두 사람 몫으로 나눈다.
 * 나눈 두 몫의 비가 목표 비와 같아지는 곳을 찾다 보면, 띠를 (비의 두 수의 합)칸으로 나눈 눈금에 닿는다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { DragPoint, Readout, Stage, Toggle, WidgetFrame, clamp, gcd, onHorizontal, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "비례배분 띠",
  description: "전체를 나타내는 띠에서 칸막이를 끌어 두 몫으로 나누고, 몫의 비가 주어진 비와 같아지는 곳을 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - total: 전체 양. 기본 20
 * - step: 한 칸의 양(칸막이가 멈추는 간격). 기본 1. 예: total 12000, step 500
 * - unit: 단위. 기본 "개"
 * - names: 두 사람 이름. 기본 ["가", "나"]
 * - target: 목표 비 [p, q]. 없으면 판정 안 함. 기본 [2, 3]
 * - split: 처음 첫째 몫. 기본 전체의 절반쯤
 * - parts: "비의 두 수의 합만큼 나누기" 눈금 처음에 켜기. 기본 false
 * - allowParts: 그 눈금 켜고 끄는 단추 보이기. 기본 true
 */
type Params = {
  total?: number;
  step?: number;
  unit?: string;
  names?: string[];
  target?: number[] | null;
  split?: number;
  parts?: boolean;
  allowParts?: boolean;
};

export interface ShareSplitterState {
  total: number;
  /** 첫째 몫 */
  first: number;
  /** 둘째 몫 */
  second: number;
  /** 두 몫의 가장 간단한 자연수의 비(어느 한쪽이 0이면 [first, second] 그대로) */
  simplest: [number, number];
  /** 목표 비와 같은지(목표가 없으면 null) */
  matches: boolean | null;
}

/** 숫자 끝소리에 맞춘 "으로/로" (일·칠·팔은 "로", 영·삼·육·십은 "으로") */
const euro = (n: number) => `${n}${"036".includes(String(n).slice(-1)) ? "으로" : "로"}`;
const fmtAmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString("ko-KR") : String(Math.round(v * 100) / 100));

export default function ShareSplitter({ params, onState }: WidgetProps<Params, ShareSplitterState>) {
  const p = withDefaults(params, {
    total: 20,
    step: 1,
    unit: "개",
    names: ["가", "나"] as string[],
    target: [2, 3] as number[] | null,
    split: undefined as number | undefined,
    parts: false,
    allowParts: true,
  });
  const step = p.step > 0 ? p.step : 1;
  const N = Math.max(2, Math.round(p.total / step)); // 칸 수
  const total = N * step;
  const tgt = Array.isArray(p.target) && p.target.length === 2 && p.target.every((v) => Number.isInteger(v) && v > 0) ? (p.target as [number, number]) : null;
  const [x, setX] = useState(() => clamp(Math.round((p.split ?? total / 2) / step), 0, N));
  const [showParts, setShowParts] = useState(p.parts);
  const n1 = p.names[0] ?? "가";
  const n2 = p.names[1] ?? "나";

  const first = x * step;
  const second = total - first;
  const g = gcd(x, N - x) || 1;
  const simplest: [number, number] = x === 0 || x === N ? [x, N - x] : [x / g, (N - x) / g];
  const matches = tgt ? x * tgt[1] === (N - x) * tgt[0] : null;

  useReportState(onState, { total, first, second, simplest, matches });

  return (
    <WidgetFrame
      hint="칸막이(동그라미)를 끌어 보세요"
      readout={
        <>
          <Readout label={n1} tone="number">
            {fmtAmt(first)}
            {p.unit}
          </Readout>
          <Readout label={n2} tone="function">
            {fmtAmt(second)}
            {p.unit}
          </Readout>
          <Readout label="두 몫의 비">
            {fmtAmt(first)} : {fmtAmt(second)}
            {x > 0 && x < N && g * step !== 1 && (
              <span className="ml-1 font-normal text-ink-soft">
                = {simplest[0]} : {simplest[1]}
              </span>
            )}
          </Readout>
          {tgt && (
            <Readout tone={matches ? "good" : "bad"} emphasis>
              {matches ? `${tgt[0]} : ${euro(tgt[1])} 나눴어요` : `목표 ${tgt[0]} : ${tgt[1]}`}
            </Readout>
          )}
        </>
      }
      controls={
        tgt && p.allowParts ? (
          <Toggle label={`띠를 ${tgt[0]} + ${tgt[1]} = ${tgt[0] + tgt[1]}묶음으로 똑같이 나눠 보기`} checked={showParts} onChange={setShowParts} />
        ) : undefined
      }
    >
      <Stage xMin={0} xMax={N} yMin={-1} yMax={1.6} height={140} padding={{ left: 18, right: 18, top: 8, bottom: 8 }} label={`전체 ${fmtAmt(total)}${p.unit}인 띠. ${n1} 몫 ${fmtAmt(first)}${p.unit}, ${n2} 몫 ${fmtAmt(second)}${p.unit}`}>
        <Tape
          N={N}
          x={x}
          parts={showParts && tgt ? tgt[0] + tgt[1] : 0}
          totalText={`전체 ${fmtAmt(total)}${p.unit}`}
          partText={tgt && (total / (tgt[0] + tgt[1])) % step === 0 ? `한 묶음 = ${fmtAmt(total / (tgt[0] + tgt[1]))}${p.unit}` : ""}
        />
        <DragPoint
          x={x}
          y={0.4}
          onChange={([nx]) => setX(clamp(Math.round(nx), 0, N))}
          constrain={onHorizontal(0.4, 0, N)}
          snap={[1, 0]}
          keyStep={1}
          label="칸막이"
          tone="ink"
          aria={{ now: first, min: 0, max: total }}
          valueText={() => `${n1} ${fmtAmt(first)}${p.unit}, ${n2} ${fmtAmt(second)}${p.unit}`}
        />
      </Stage>
    </WidgetFrame>
  );
}

function Tape({ N, x, parts, totalText, partText }: { N: number; x: number; parts: number; totalText: string; partText: string }) {
  const s = useStage();
  const top = s.sy(1);
  const bot = s.sy(-0.2);
  const h = bot - top;
  const x0 = s.sx(0);
  const xm = s.sx(x);
  const x1 = s.sx(N);
  const cellPx = s.unitX;
  return (
    <g>
      <text x={(x0 + x1) / 2} y={top - 8} textAnchor="middle" className="fill-ink-soft text-[12px]">
        {totalText}
      </text>
      <rect x={x0} y={top} width={Math.max(xm - x0, 0)} height={h} className="fill-strand-number" opacity={0.85} />
      <rect x={xm} y={top} width={Math.max(x1 - xm, 0)} height={h} className="fill-strand-function" opacity={0.75} />
      {cellPx >= 5 &&
        Array.from({ length: N - 1 }, (_, i) => (
          <path key={i} d={`M${s.sx(i + 1)} ${top}V${bot}`} className="stroke-surface" strokeWidth={cellPx >= 12 ? 1.2 : 0.7} />
        ))}
      <rect x={x0} y={top} width={x1 - x0} height={h} rx={3} className="fill-none stroke-ink-soft" strokeWidth={1.2} />
      <path d={`M${xm} ${top - 6}V${bot + 6}`} className="stroke-ink" strokeWidth={3} strokeLinecap="round" />
      {parts > 0 &&
        Array.from({ length: parts + 1 }, (_, i) => {
          const px = s.sx((N * i) / parts);
          return <path key={`p${i}`} d={`M${px} ${top - 4}V${bot + 16}`} className="stroke-ink" strokeWidth={1.6} strokeDasharray="4 3" />;
        })}
      {parts > 0 &&
        Array.from({ length: parts }, (_, i) => (
          <text key={`t${i}`} x={s.sx((N * (i + 0.5)) / parts)} y={bot + 15} textAnchor="middle" className="fill-ink-soft text-[10px]">
            {i + 1}
          </text>
        ))}
      {parts > 0 && partText && (
        <text x={x1} y={bot + 30} textAnchor="end" className="fill-ink text-[11px] font-semibold">
          {partText}
        </text>
      )}
    </g>
  );
}
