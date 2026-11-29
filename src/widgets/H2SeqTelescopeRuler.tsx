"use client";
/**
 * 이어 붙는 자 조각 — 고2 대수 여러 가지 수열의 합(분수꼴).
 * 0부터 1까지의 자 위에, k번째 조각을 눈금 1/(k+1)부터 1/k까지 놓는다. 조각의 길이는
 * 1/k − 1/(k+1) = 1/(k(k+1)). 조각들은 빈틈없이 이어 붙으므로, n개를 더한 길이는
 * 양 끝 눈금의 차 1 − 1/(n+1)이다(가운데 눈금은 모두 '안쪽 이음매'가 되어 지워진다).
 *
 * params
 * - n(조각 수, 기본 1), nMax(기본 9), lock: true면 n 고정
 *
 * onState: { n, sumNum, sumDen, sum, gapDen }  (합 = sumNum/sumDen, 남은 틈 = 1/gapDen)
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Segment, Stage, Stepper, Tex, WidgetFrame, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이어 붙는 자 조각",
  description: "1/(k(k+1)) 조각을 자 위에 이어 붙여, 가운데 눈금이 지워지고 양 끝만 남는 것을 봐요.",
  strand: "algebra",
  lab: true,
};

export type H2SeqTelescopeParams = { n?: number; nMax?: number; lock?: boolean };

export interface H2SeqTelescopeState {
  n: number;
  sumNum: number;
  sumDen: number;
  sum: number;
  gapDen: number;
}

const TONES = ["function", "geometry", "algebra", "data", "gold"] as const;
const TX = ["text-strand-function", "text-strand-geometry", "text-strand-algebra", "text-strand-data", "text-gold"];

function Ticks({ n }: { n: number }) {
  const s = useStage();
  const out: ReactNode[] = [];
  let lastPx = Infinity;
  for (let k = 1; k <= n + 1; k++) {
    const x = 1 / k;
    const px = s.sx(x);
    const room = lastPx - px;
    out.push(<Segment key={`t${k}`} from={[x, 0.3]} to={[x, 0.7]} tone={k === 1 || k === n + 1 ? "ink" : "faint"} weight={k === 1 || k === n + 1 ? 2.5 : 1.25} />);
    if (k === 1 || k === n + 1 || room > 34)
      out.push(<Label key={`l${k}`} x={x} y={0.3} tex={k === 1 ? "1" : `\\tfrac{1}{${k}}`} place="s" gap={4} size={k === n + 1 ? 15 : 13} tone={k === 1 || k === n + 1 ? "ink" : "soft"} />);
    if (k === 1 || k === n + 1 || room > 34) lastPx = px;
  }
  return <>{out}</>;
}

export default function H2SeqTelescopeRuler({ params, onState }: WidgetProps<H2SeqTelescopeParams, H2SeqTelescopeState>) {
  const p = withDefaults(params, { n: 1, nMax: 9, lock: false });
  const [n, setN] = useState(() => Math.max(1, Math.min(p.nMax, Math.round(p.n))));
  useReportState(onState, { n, sumNum: n, sumDen: n + 1, sum: n / (n + 1), gapDen: n + 1 });

  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const shown = n <= 4 ? ks : [1, 2, 3, n];

  return (
    <WidgetFrame
      hint="조각을 하나씩 더 붙여 보세요. 조각 사이 눈금은 어떻게 되나요?"
      readout={
        <>
          <Readout label="조각의 합" tone="brand" emphasis>
            <Tex>{`\\displaystyle\\sum_{k=1}^{${n}} \\frac{1}{k(k+1)} = 1 - \\frac{1}{${n + 1}} = \\frac{${n}}{${n + 1}}`}</Tex>
          </Readout>
          <Readout label="0까지 남은 틈">
            <Tex>{`\\frac{1}{${n + 1}}`}</Tex>
          </Readout>
        </>
      }
      controls={<>{!p.lock && <Stepper label="붙인 조각 수 n" ariaLabel="붙인 조각 수" value={n} onChange={setN} min={1} max={p.nMax} unit="개" />}</>}
      footer={
        <div className="flex flex-col gap-1 text-sm">
          <span className="text-ink-soft">조각마다 두 눈금의 차로 쓰면</span>
          <div className="flex flex-wrap items-baseline gap-x-1 gap-y-1" style={{ fontVariantNumeric: "tabular-nums" }}>
            {shown.map((k, i) => (
              <span key={k} className="inline-flex items-baseline gap-x-1">
                {i > 0 && <span className="text-ink-soft">{n > 4 && i === 3 ? "+ … +" : "+"}</span>}
                <span className={TX[(k - 1) % 5]}>
                  (
                  <span className={k === 1 ? "font-bold text-ink" : "text-ink-faint line-through"}>{k === 1 ? "1" : `1/${k}`}</span>
                  {" − "}
                  <span className={k === n ? "font-bold text-ink" : "text-ink-faint line-through"}>{`1/${k + 1}`}</span>)
                </span>
              </span>
            ))}
          </div>
          <span className="text-xs text-ink-faint">줄 그은 것끼리는 하나는 빼고 하나는 더해서 지워져요. 맨 앞의 1과 맨 뒤의 1/{n + 1}만 남아요.</span>
        </div>
      }
    >
      <Stage xMin={-0.03} xMax={1.03} yMin={-0.25} yMax={1.25} height={150} padding={{ top: 6, bottom: 6, left: 14, right: 14 }} label={`0부터 1까지의 자에 조각 ${n}개를 이어 붙였어요`}>
        <Segment from={[0, 0.5]} to={[1, 0.5]} tone="faint" weight={1.5} />
        <Segment from={[0, 0.35]} to={[0, 0.65]} tone="faint" weight={1.5} />
        <Label x={0} y={0.3} tex="0" place="s" gap={4} size={13} tone="soft" />
        {ks.map((k) => (
          <Rect key={k} x={1 / (k + 1)} y={0.4} width={1 / k - 1 / (k + 1)} height={0.2} tone={TONES[(k - 1) % 5]} fillOpacity={0.45} weight={1.25} />
        ))}
        {ks
          .filter((k) => k <= 3)
          .map((k) => (
            <Label key={`f${k}`} x={(1 / k + 1 / (k + 1)) / 2} y={0.6} tex={`\\tfrac{1}{${k * (k + 1)}}`} place="n" gap={6} size={13} tone={TONES[(k - 1) % 5]} />
          ))}
        <Ticks n={n} />
        <Segment from={[0, 1.05]} to={[1 / (n + 1), 1.05]} tone="bad" weight={2} dashed />
        <Label x={1 / (n + 1) / 2} y={1.05} place="n" gap={3} size={12} tone="bad">
          틈
        </Label>
      </Stage>
    </WidgetFrame>
  );
}
