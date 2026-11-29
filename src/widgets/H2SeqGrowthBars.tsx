"use client";
/**
 * 배로 불어나는 막대 — 고2 대수 등비수열.
 * 막대 하나가 항 하나다. 다음 막대는 앞 막대를 공비 r개만큼 이어 붙인 것이다(r = 2면 앞 막대 두 개, r = 1/2이면 앞 막대의 절반).
 * 정수 공비면 막대 안에 앞 막대 크기의 칸 금이 보이고, 1보다 작은 공비면 앞 막대가 점선으로 남는다.
 * '합 구하기'를 켜면 S 줄과 그것에 r을 곱한 rS 줄을 한 칸 밀어 나란히 놓는다. 같은 칸끼리 지우면
 * 양 끝 두 개만 남아 rS − S = arⁿ − a, 곧 (r − 1)S = a(rⁿ − 1).
 *
 * params
 * - a(첫째항, 기본 1), aMin/aMax(1..5), r(공비, 기본 2), rOptions(기본 [2, 3]), n(항의 개수, 기본 5), nMax(8)
 * - lock: true 또는 ["a","r","n"] 중 일부
 * - sum: 합 구하기 칸(S·rS 두 줄)을 보일지(기본 false)
 * - showFormula: 일반항 식(거듭제곱)을 보일지(기본 true). 일반항을 배우기 전에는 false
 *
 * onState: { a, r, n, terms, last, sum, cancel }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Label, Readout, Rect, Segment, Segmented, Stage, Stepper, Tex, WidgetFrame, fmtFrac, isLocked, texFrac, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "배로 불어나는 막대",
  description: "앞 막대를 공비만큼 이어 붙여 등비수열을 만들고, 한 칸 밀어 빼는 방법으로 합을 구해요.",
  strand: "algebra",
  lab: true,
};

export type H2SeqGrowthParams = {
  a?: number;
  aMin?: number;
  aMax?: number;
  r?: number;
  rOptions?: number[];
  n?: number;
  nMax?: number;
  lock?: boolean | string[];
  sum?: boolean;
  showFormula?: boolean;
};

export interface H2SeqGrowthState {
  a: number;
  r: number;
  n: number;
  terms: number[];
  last: number;
  sum: number;
  cancel: boolean;
}

const A = "text-gold"; // 첫째항: 주황
const R = "text-strand-algebra"; // 공비: 보라
const RS = "text-strand-function"; // rS 줄: 파랑

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const clean = (v: number) => Math.round(v * 1e9) / 1e9;
const f = (v: number) => fmtFrac(clean(v), { maxDen: 1000 });
const tf = (v: number) => texFrac(clean(v), { maxDen: 1000 });
const fp = (v: number) => (v < 0 || !Number.isInteger(v) ? `(${f(v)})` : f(v));

export default function H2SeqGrowthBars({ params, onState }: WidgetProps<H2SeqGrowthParams, H2SeqGrowthState>) {
  const p = withDefaults(params, {
    a: 1,
    aMin: 1,
    aMax: 5,
    r: 2,
    rOptions: [2, 3] as number[],
    n: 5,
    nMax: 8,
    lock: false as boolean | string[],
    sum: false,
    showFormula: true,
  });
  const opts = p.rOptions.includes(p.r) ? p.rOptions : [p.r, ...p.rOptions];
  const aLo = Math.min(p.aMin, Math.round(p.a));
  const aHi = Math.max(p.aMax, Math.round(p.a));
  const [a, setA] = useState(() => clampInt(p.a, aLo, aHi));
  const [r, setR] = useState(p.r);
  const [n, setN] = useState(() => clampInt(p.n, 1, p.nMax));
  const [cancel, setCancel] = useState(false);

  const terms = Array.from({ length: n }, (_, i) => clean(a * r ** i));
  const last = terms[n - 1];
  const sum = clean(terms.reduce((s, v) => s + v, 0));
  const next = clean(a * r ** n); // arⁿ
  useReportState(onState, { a, r, n, terms, last, sum, cancel });

  const lo = Math.min(0, ...terms);
  const hi = Math.max(0, ...terms);
  const span = Math.max(hi - lo, 1e-6);
  const yMin = lo - span * (lo < 0 ? 0.16 : 0.06); // 음수 막대 아래 값 글자가 aₖ 이름표와 겹치지 않게
  const yMax = hi + span * 0.14;
  const cols = Math.max(n, 4);
  const w = 0.62;

  return (
    <WidgetFrame
      hint={p.sum ? "S 줄과 rS 줄에서 같은 수가 위아래로 놓였는지 보세요" : "다음 막대는 앞 막대를 공비만큼 이어 붙인 거예요"}
      readout={
        <>
          {p.showFormula && (
            <Readout label="일반항" tone="algebra">
              <span className="inline-flex flex-wrap items-baseline gap-x-1">
                <Tex>{"a_n ="}</Tex>
                <b className={A}>{f(a)}</b>
                <span className="text-ink-soft">×</span>
                <span className="inline-flex items-baseline">
                  <b className={R}>{fp(r)}</b>
                  <Tex>{"^{n-1}"}</Tex>
                </span>
              </span>
            </Readout>
          )}
          <Readout label={`제${n}항`} tone="brand" emphasis>
            {p.showFormula ? (
              <span className="inline-flex flex-wrap items-baseline gap-x-1">
                <Tex>{`a_{${n}} =`}</Tex>
                <b className={A}>{f(a)}</b>
                <span className="text-ink-soft">×</span>
                <span className="inline-flex items-baseline">
                  <b className={R}>{fp(r)}</b>
                  <Tex>{`^{${n - 1}}`}</Tex>
                </span>
                <span className="text-ink-soft">=</span>
                <b>{f(last)}</b>
              </span>
            ) : (
              <span className="inline-flex flex-wrap items-baseline gap-x-1">
                <Tex>{`a_{${n}} =`}</Tex>
                <b>{f(last)}</b>
              </span>
            )}
          </Readout>
          {p.sum && (
            <Readout label="합" tone="function">
              <Tex>{`S = ${tf(sum)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
            {!isLocked(p.lock, "a") && (
              <Stepper label={<span className={A}>첫째항 a</span>} ariaLabel="첫째항" value={a} onChange={setA} min={aLo} max={aHi} tone="gold" />
            )}
            {!isLocked(p.lock, "n") && <Stepper label="항의 개수 n" ariaLabel="항의 개수" value={n} onChange={setN} min={1} max={p.nMax} unit="개" />}
          </div>
          {!isLocked(p.lock, "r") && opts.length > 1 && (
            <div className="flex flex-col gap-1">
              <span className={`text-sm ${R}`}>공비 r</span>
              <Segmented label="공비" value={String(r)} onChange={(v) => setR(Number(v))} options={opts.map((o) => ({ value: String(o), label: f(o), ariaLabel: f(o) }))} tone="algebra" />
            </div>
          )}
        </div>
      }
      footer={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline gap-x-1 text-sm" aria-label="수열">
            <span className="text-ink-soft">수열:</span>
            {terms.map((v, i) => (
              <span key={i} className="inline-flex items-baseline gap-x-1">
                {i > 0 && <span className={`text-xs ${R}`}>×{fp(r)}→</span>}
                <b style={{ fontVariantNumeric: "tabular-nums" }}>{f(v)}</b>
              </span>
            ))}
          </div>
          {p.sum && (
            <div className="flex flex-col gap-2">
              <div className="overflow-x-auto">
                <table className="border-separate border-spacing-1 text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
                  <tbody>
                    <tr>
                      <th className="pr-1 text-right font-semibold text-ink">
                        <Tex>{"S"}</Tex>
                      </th>
                      {[...terms, null].map((v, i) => (
                        <td key={i} className={`min-w-9 rounded-md px-1 py-1 ${v == null ? "" : i > 0 && cancel ? "bg-sunken text-ink-faint line-through" : i === 0 ? "bg-gold-soft font-bold text-ink" : "border border-line bg-surface"}`}>
                          {v == null ? "" : f(v)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className={`pr-1 text-right font-semibold ${RS}`}>
                        <Tex>{"rS"}</Tex>
                      </th>
                      {[null, ...terms.slice(1), next].map((v, i) => (
                        <td key={i} className={`min-w-9 rounded-md px-1 py-1 ${v == null ? "" : i < n && cancel ? "bg-sunken text-ink-faint line-through" : i === n ? "bg-strand-function-soft font-bold text-ink" : "border border-line bg-surface"}`}>
                          {v == null ? "" : f(v)}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <KitButton onClick={() => setCancel(!cancel)} tone="function" variant={cancel ? "secondary" : "primary"}>
                  {cancel ? "다시 보이기" : "위아래 같은 수 지우기"}
                </KitButton>
                {cancel && (
                  <span className="inline-flex flex-wrap items-baseline gap-x-1 text-sm">
                    <Tex>{"rS - S ="}</Tex>
                    <b className={RS}>{f(next)}</b>
                    <span>−</span>
                    <b className={A}>{f(a)}</b>
                    <span>이니</span>
                    <Tex>{`(${tf(r)}-1)S = ${tf(next - a)}`}</Tex>
                    <span>→</span>
                    <Tex>{`S = ${tf(sum)}`}</Tex>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      }
    >
      <Stage xMin={0} xMax={cols} yMin={yMin} yMax={yMax} height={260} padding={{ top: 8, bottom: 26, left: 6, right: 6 }} label={`등비수열 ${terms.map(f).join(", ")}의 막대`}>
        {terms.map((v, i) => {
          const x = i + 0.5 - w / 2;
          const prev = i > 0 ? terms[i - 1] : null;
          const whole = prev != null && Number.isInteger(r) && r >= 2;
          return (
            <g key={i}>
              {prev != null && r > 0 && r < 1 && <Rect x={x} y={0} width={w} height={prev} tone="soft" fillOpacity={0} dashed weight={1.25} />}
              <Rect x={x} y={0} width={w} height={v} tone={i === 0 ? "gold" : "algebra"} fillOpacity={0.4} weight={1.5} />
              {whole &&
                Array.from({ length: r - 1 }, (_, j) => (
                  <Segment key={j} from={[x, (j + 1) * prev]} to={[x + w, (j + 1) * prev]} tone="algebra" weight={1.25} />
                ))}
              <Label x={i + 0.5} y={v} place={v >= 0 ? "n" : "s"} gap={4} size={13} weight="bold">
                {f(v)}
              </Label>
              <Label x={i + 0.5} y={yMin} tex={`a_{${i + 1}}`} place="s" gap={2} size={13} tone="soft" />
            </g>
          );
        })}
        <Segment from={[0, 0]} to={[cols, 0]} tone="soft" weight={1.5} />
      </Stage>
    </WidgetFrame>
  );
}
