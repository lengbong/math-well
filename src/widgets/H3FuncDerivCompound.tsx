"use client";
/**
 * 이자 나눠 받기(고3 미적분Ⅱ, 지수함수와 로그함수의 미분).
 * 1년 이자율 100%를 n번으로 나눠 받으면 한 번에 (1 + 1/n)배씩 n번 불어난다.
 * 계단(금색)이 n을 키울수록 매끄러운 곡선에 붙고, 1년 뒤 금액 (1 + 1/n)ⁿ은 끝없이 커지지 않고 2.718…(e)에 다가간다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Slider, Stage, Tex, Toggle, WidgetFrame, clamp, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이자 나눠 받기",
  description: "1년 이자 100%를 n번에 나눠 받으면 1년 뒤 금액 (1 + 1/n)ⁿ이 어디까지 커지는지 계단 그래프로 봐요.",
  strand: "function",
  lab: true,
};

/** 고를 수 있는 n과 그 이름 */
const NS: { n: number; name: string }[] = [
  { n: 1, name: "1년에 한 번" },
  { n: 2, name: "반년마다" },
  { n: 4, name: "석 달마다" },
  { n: 12, name: "매달" },
  { n: 52, name: "매주" },
  { n: 365, name: "매일" },
  { n: 8760, name: "매시간" },
  { n: 525600, name: "매분" },
];

/**
 * params
 * - index: 처음 고른 n의 번호(0 = 1번, 1 = 2번, 2 = 4번, 3 = 12번, 4 = 52번, 5 = 365번, 6 = 8760번, 7 = 525600번). 기본 0
 * - ceiling: 'e 선 보기' 스위치를 처음부터 켤지. 기본 false
 *
 * onState: { n, index, value, ceiling }   value = (1 + 1/n)ⁿ
 */
type Params = { index?: number; ceiling?: boolean };
export interface H3FuncDerivCompoundState {
  n: number;
  index: number;
  value: number;
  ceiling: boolean;
}

const fmt = (v: number, d: number) => v.toFixed(d);

export default function H3FuncDerivCompound({ params, onState }: WidgetProps<Params, H3FuncDerivCompoundState>) {
  const p = withDefaults(params, { index: 0, ceiling: false });
  const [index, setIndex] = useState(() => clamp(Math.round(p.index), 0, NS.length - 1));
  const [ceiling, setCeiling] = useState(p.ceiling);
  const { n, name } = NS[index];
  const value = Math.pow(1 + 1 / n, n);
  useReportState(onState, { n, index, value: Math.round(value * 1e6) / 1e6, ceiling });

  return (
    <WidgetFrame
      hint="슬라이더로 이자를 받는 횟수를 늘려 보세요"
      readout={
        <>
          <Readout label="한 번에 불어나는 배수">
            <Tex>{n === 1 ? "1 + 1 = 2" : `1 + \\frac{1}{${n}}`}</Tex>
          </Readout>
          <Readout label="1년 뒤 금액(만 원)" tone="gold" emphasis>
            <Tex>{`\\left(1 + \\frac{1}{${n}}\\right)^{${n}} = ${fmt(value, 5)}`}</Tex>
          </Readout>
        </>
      }
      controls={
        <>
          <Slider
            label="이자를 받는 횟수 n"
            value={index}
            onChange={(v) => setIndex(Math.round(v))}
            min={0}
            max={NS.length - 1}
            step={1}
            format={(v) => `${NS[Math.round(v)].n.toLocaleString("ko-KR")}번 (${NS[Math.round(v)].name})`}
            valueText={(v) => `${NS[Math.round(v)].n}번, ${NS[Math.round(v)].name}`}
            tone="gold"
          />
          <Toggle label="2.718… 선 보기" checked={ceiling} onChange={setCeiling} tone="bad" />
        </>
      }
    >
      <Stage
        xMin={-0.06}
        xMax={1.08}
        yMin={-0.25}
        yMax={3.2}
        aspect={0.62}
        grid={{ step: [0.25, 0.5] }}
        axes={{ xLabel: "시간(년)", yLabel: "금액", step: [0.25, 0.5], format: (v, ax) => (ax === "x" ? (v === 1 ? "1년" : v === 0.5 ? "반년" : "") : String(v)) }}
        label={`1만 원을 이자율 100%로 1년 동안 ${n}번 나눠 받을 때의 금액 그래프. 1년 뒤 ${fmt(value, 4)}만 원`}
      >
        <Smooth />
        <Staircase n={n} />
        {ceiling && <CeilingLine />}
        <Label x={1} y={value} place="e" tone="gold" weight="bold">
          {fmt(value, 3)}
        </Label>
      </Stage>
      <p className="mt-1 text-sm text-ink-soft">
        {n === 1 ? "1년에 한 번 이자를 받으면, 그때 지금 금액만큼(100%)이 한꺼번에 더 붙어요." : `${name} 이자를 받으면, 받을 때마다 지금 금액의 1/${n}만큼이 더 붙어요.`}
      </p>
    </WidgetFrame>
  );
}

/** 계단: k번째 이자를 받기 전까지는 (1 + 1/n)^k 로 평평하다. n이 크면 계단 대신 꺾은선으로 */
function Staircase({ n }: { n: number }) {
  const s = useStage();
  const m = Math.min(n, 2000); // 그림은 2000칸까지만(그 이상은 눈으로 같다)
  const r = Math.pow(1 + 1 / n, n / m);
  let d = "";
  let v = 1;
  for (let k = 0; k < m; k++) {
    const x0 = k / m, x1 = (k + 1) / m;
    const [a, b] = s.toSvg([x0, v]);
    const [c] = s.toSvg([x1, v]);
    d += k === 0 ? `M${a} ${b}` : `L${a} ${b}`;
    d += `L${c} ${b}`;
    v *= r;
    const [, e] = s.toSvg([x1, v]);
    d += `L${c} ${e}`;
  }
  // 막대(1년 동안 금액)는 n이 작을 때만 칸으로 칠한다
  const bars: string[] = [];
  if (n <= 52) {
    let w = 1;
    for (let k = 0; k < n; k++) {
      const [a, top] = s.toSvg([k / n, w]);
      const [c, bot] = s.toSvg([(k + 1) / n, 0]);
      bars.push(`M${a} ${bot}L${a} ${top}L${c} ${top}L${c} ${bot}Z`);
      w *= 1 + 1 / n;
    }
  }
  return (
    <g pointerEvents="none">
      {bars.map((b, i) => (
        <path key={i} d={b} className="fill-gold-soft stroke-gold" strokeWidth={0.75} opacity={0.75} />
      ))}
      <path d={d} className="stroke-gold" strokeWidth={3} fill="none" strokeLinejoin="round" />
    </g>
  );
}

/** 매 순간 이자가 붙는다면(연속복리) 그려질 곡선 y = eˣ (흐린 점선) */
function Smooth() {
  const s = useStage();
  let d = "";
  for (let i = 0; i <= 100; i++) {
    const x = i / 100;
    const [a, b] = s.toSvg([x, Math.exp(x)]);
    d += (i ? "L" : "M") + a + " " + b;
  }
  return <path d={d} className="stroke-ink-faint" strokeWidth={1.5} strokeDasharray="4 4" fill="none" pointerEvents="none" />;
}

function CeilingLine() {
  const s = useStage();
  const [a, y] = s.toSvg([0, Math.E]);
  const [b] = s.toSvg([1.08, Math.E]);
  return (
    <>
      <line x1={a} y1={y} x2={b} y2={y} className="stroke-bad" strokeWidth={1.5} strokeDasharray="6 4" pointerEvents="none" />
      <Label x={0.02} y={Math.E} place="ne" tone="bad">
        2.71828… (넘지 못하는 선)
      </Label>
    </>
  );
}
