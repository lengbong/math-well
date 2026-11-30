"use client";
/**
 * 증감표 채우기(고2, 미적분Ⅰ). 그림 비유: "산길 지도".
 * - 위: 보라 기울기 그래프 y = f′(x). x축 위(초록)·아래(빨강)가 바로 보인다.
 * - 아래: 증감표. f′(x) 줄의 칸을 눌러 +/−를, f(x) 줄의 칸을 눌러 ↗/↘를 고르고,
 *   f′(x) = 0인 열에서는 극대/극소/극값 아님을 고른다. 모두 맞으면 파란 산길(f의 그래프)이 나타난다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FillBetween,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Stage,
  Tex,
  WidgetFrame,
  cleanFloat,
  fmtFrac,
  texFrac,
  texPoly,
  tone,
  useReportState,
  withDefaults,
} from "@/widgets/kit";
import { polyDeriv, polyEval, polyRealRoots } from "@/widgets/H2DerivUseTangentRuler";

export const meta: WidgetMeta = {
  title: "증감표 채우기",
  description: "도함수 그래프의 부호를 읽어 증감표의 칸을 채우고, 다 맞히면 함수의 그래프 모양이 나타나요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - coeffs: f의 오름차순 계수. 기본 [0, -12, -3, 2] (f(x) = 2x³ − 3x² − 12x)
 * - view: [xMin, xMax] 두 그래프의 가로 범위. 기본 [-3, 4]
 * - derivView: [yMin, yMax] 기울기 그래프의 세로 범위. 기본 [-16, 30]
 * - graphView: [yMin, yMax] 다 맞혔을 때 보일 f 그래프의 세로 범위. 기본 [-25, 12]
 * - deriv: 기울기 그래프를 보인다. 기본 true
 *
 * onState: { crit, signs, arrows, kinds, filled, correct }
 *   signs[i]: "+" | "-" | "?" (i번째 구간), arrows[i]: "up" | "down" | "?", kinds[j]: "max" | "min" | "none" | "?"
 */
type Params = { coeffs?: number[]; view?: number[]; derivView?: number[]; graphView?: number[]; deriv?: boolean };

type Sign = "+" | "-" | "?";
type Arrow = "up" | "down" | "?";
type KindPick = "max" | "min" | "none" | "?";

export interface H2DerivUseSignTableState {
  crit: number[];
  signs: Sign[];
  arrows: Arrow[];
  kinds: KindPick[];
  filled: boolean;
  correct: boolean;
}

const SIGN_NEXT: Record<Sign, Sign> = { "?": "+", "+": "-", "-": "+" };
const ARROW_NEXT: Record<Arrow, Arrow> = { "?": "up", up: "down", down: "up" };
const KIND_NEXT: Record<KindPick, KindPick> = { "?": "max", max: "min", min: "none", none: "max" };

export default function H2DerivUseSignTable({ params, onState }: WidgetProps<Params, H2DerivUseSignTableState>) {
  const r = withDefaults(params, {
    coeffs: [0, -12, -3, 2] as number[],
    view: [-3, 4] as number[],
    derivView: [-16, 30] as number[],
    graphView: [-25, 12] as number[],
    deriv: true,
  });
  const coeffs = r.coeffs.length ? r.coeffs : [0, -12, -3, 2];
  const d1 = polyDeriv(coeffs);
  const f = (x: number) => cleanFloat(polyEval(coeffs, x));
  const fp = (x: number) => cleanFloat(polyEval(d1, x));
  const [xMin, xMax] = r.view.length === 2 && r.view[1] > r.view[0] ? r.view : [-3, 4];
  const [dMin, dMax] = r.derivView.length === 2 && r.derivView[1] > r.derivView[0] ? r.derivView : [-16, 30];
  const [gMin, gMax] = r.graphView.length === 2 && r.graphView[1] > r.graphView[0] ? r.graphView : [-25, 12];

  // 증감표의 열: f′ = 0인 점(넓게 찾는다)
  const crit = polyRealRoots(d1, -1000, 1000);
  const sgn = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v > 0 ? 1 : -1);
  const cuts = [-Infinity, ...crit, Infinity];
  const mid = (i: number) => {
    const u = cuts[i];
    const v = cuts[i + 1];
    if (u === -Infinity && v === Infinity) return 0;
    if (u === -Infinity) return v - 1;
    if (v === Infinity) return u + 1;
    return (u + v) / 2;
  };
  const nI = crit.length + 1;
  const trueSigns: Sign[] = Array.from({ length: nI }, (_, i) => (sgn(polyEval(d1, mid(i))) >= 0 ? "+" : "-"));
  const trueArrows: Arrow[] = trueSigns.map((s) => (s === "+" ? "up" : "down"));
  const trueKinds: KindPick[] = crit.map((_, j) =>
    trueSigns[j] === "+" && trueSigns[j + 1] === "-" ? "max" : trueSigns[j] === "-" && trueSigns[j + 1] === "+" ? "min" : "none",
  );

  const [signs, setSigns] = useState<Sign[]>(() => Array(nI).fill("?"));
  const [arrows, setArrows] = useState<Arrow[]>(() => Array(nI).fill("?"));
  const [kinds, setKinds] = useState<KindPick[]>(() => Array(crit.length).fill("?"));
  const filled = !signs.includes("?") && !arrows.includes("?") && !kinds.includes("?");
  const correct =
    filled && signs.every((s, i) => s === trueSigns[i]) && arrows.every((a, i) => a === trueArrows[i]) && kinds.every((k, j) => k === trueKinds[j]);
  const left = signs.filter((s) => s === "?").length + arrows.filter((a) => a === "?").length + kinds.filter((k) => k === "?").length;
  useReportState(onState, { crit, signs, arrows, kinds, filled, correct });

  const intervalName = (i: number) => {
    const u = cuts[i];
    const v = cuts[i + 1];
    if (u === -Infinity && v === Infinity) return "모든 x";
    if (u === -Infinity) return `x < ${fmtFrac(v)}`;
    if (v === Infinity) return `x > ${fmtFrac(u)}`;
    return `${fmtFrac(u)} < x < ${fmtFrac(v)}`;
  };
  const cycle = <T,>(arr: T[], set: (v: T[]) => void, i: number, next: Record<string, T>) => {
    const copy = [...arr];
    copy[i] = next[String(arr[i])];
    set(copy);
  };

  const fTex = `f(x) = ${texPoly(coeffs, { frac: true })}`;
  const dTex = `f'(x) = ${texPoly(d1.length ? d1 : [0], { frac: true })}`;
  const good = tone("good");
  const bad = tone("bad");
  const data = tone("data");
  const cellBtn =
    "min-h-11 w-full min-w-10 rounded-lg border px-1 text-base font-semibold outline-none transition focus-visible:ring-4 ring-brand/30 active:scale-[0.97]";

  return (
    <WidgetFrame
      hint="보라 그래프가 x축 위인지 아래인지 보고, 표의 칸을 눌러 채워 보세요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{fTex}</Tex>
          </Readout>
          <Readout tone="algebra">
            <Tex>{dTex}</Tex>
          </Readout>
          <Readout label="증감표" tone={correct ? "good" : filled ? "bad" : "soft"} emphasis={correct || filled}>
            {correct ? "다 맞았어요! 아래에 산길이 나타났어요" : filled ? "틀린 칸이 있어요. 보라 그래프를 다시 보세요" : `빈칸 ${left}개 남았어요`}
          </Readout>
        </>
      }
      footer={
        correct ? (
          <div className="mt-1">
            <p className="mb-1 text-xs text-ink-soft">증감표대로 그린 산길 y = f(x)</p>
            <Stage xMin={xMin} xMax={xMax} yMin={gMin} yMax={gMax} aspect={0.5} grid axes label={`${fTex}의 그래프`}>
              {Array.from({ length: nI }, (_, i) => (
                <FunctionPlot
                  key={i}
                  f={f}
                  domain={[Math.max(cuts[i], xMin), Math.min(cuts[i + 1], xMax)]}
                  tone={trueSigns[i] === "+" ? "good" : "bad"}
                  weight={3.25}
                />
              ))}
              {crit.map((c, j) => (
                <g key={c}>
                  <Point x={c} y={f(c)} tone={trueKinds[j] === "none" ? "soft" : "data"} radius={5} />
                  <Label x={c} y={f(c)} place={trueKinds[j] === "max" ? "n" : "s"} tone="data" size={12} weight="bold">
                    {trueKinds[j] === "max" ? `극대 ${fmtFrac(f(c))}` : trueKinds[j] === "min" ? `극소 ${fmtFrac(f(c))}` : ""}
                  </Label>
                </g>
              ))}
            </Stage>
          </div>
        ) : undefined
      }
    >
      {r.deriv && (
        <div className="mb-2">
          <p className="mb-1 text-xs text-ink-soft">
            보라 기울기 그래프 <span className={tone("algebra").text}>y = f′(x)</span> · x축 위는 <span className={good.text}>초록</span>, 아래는{" "}
            <span className={bad.text}>빨강</span>
          </p>
          <Stage xMin={xMin} xMax={xMax} yMin={dMin} yMax={dMax} aspect={0.4} grid axes label={`기울기 그래프 ${dTex}`}>
            <FillBetween f={(t) => Math.max(fp(t), 0)} tone="good" opacity={0.25} />
            <FillBetween f={(t) => Math.min(fp(t), 0)} tone="bad" opacity={0.25} />
            <FunctionPlot f={fp} tone="algebra" weight={2.5} />
            {crit.map((c) => (
              <g key={c}>
                <Point x={c} y={0} tone="ink" radius={4} hollow />
                {/* c = 0이면 원점 O 자리와 겹치므로 x축 위쪽(곡선이 없는 쪽)으로 올려 쓴다 */}
                <Label x={c} y={0} place={Math.abs(c) < 1e-9 ? (fp(c - 0.05) > 0 ? "ne" : "nw") : "s"} size={12} weight="bold">
                  {fmtFrac(c)}
                </Label>
              </g>
            ))}
          </Stage>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-center text-sm">
          <thead>
            <tr>
              <th scope="col" className="border border-line bg-sunken px-1 py-1.5">
                <Tex>x</Tex>
              </th>
              {cuts.slice(0, -1).map((_, i) => (
                <IntervalHead key={i} i={i} crit={crit} />
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="border border-line bg-sunken px-1 py-1.5">
                <span className={tone("algebra").text}>
                  <Tex>{"f'(x)"}</Tex>
                </span>
              </th>
              {Array.from({ length: nI }, (_, i) => {
                const s = signs[i];
                const look = s === "+" ? `${good.border} ${good.bgSoft} ${good.text}` : s === "-" ? `${bad.border} ${bad.bgSoft} ${bad.text}` : "border-line bg-surface text-ink-faint";
                return [
                  <td key={`s${i}`} className="border border-line p-0.5">
                    <button
                      type="button"
                      className={`${cellBtn} ${look}`}
                      aria-label={`${intervalName(i)}에서 f′(x)의 부호: ${s === "?" ? "빈칸" : s === "+" ? "양수(+)" : "음수(−)"}`}
                      onClick={() => cycle(signs, setSigns, i, SIGN_NEXT)}
                    >
                      {s === "?" ? "?" : s === "+" ? "+" : "−"}
                    </button>
                  </td>,
                  i < crit.length ? (
                    <td key={`z${i}`} className="border border-line bg-sunken px-1 font-semibold">
                      0
                    </td>
                  ) : null,
                ];
              })}
            </tr>
            <tr>
              <th scope="row" className="border border-line bg-sunken px-1 py-1.5">
                <span className={tone("function").text}>
                  <Tex>{"f(x)"}</Tex>
                </span>
              </th>
              {Array.from({ length: nI }, (_, i) => {
                const a = arrows[i];
                const look = a === "up" ? `${good.border} ${good.bgSoft} ${good.text}` : a === "down" ? `${bad.border} ${bad.bgSoft} ${bad.text}` : "border-line bg-surface text-ink-faint";
                const k = i < crit.length ? kinds[i] : null;
                const kLook = k === "max" || k === "min" ? `${data.border} ${data.bgSoft} ${data.text}` : k === "none" ? "border-ink-soft bg-sunken text-ink-soft" : "border-line bg-surface text-ink-faint";
                return [
                  <td key={`a${i}`} className="border border-line p-0.5">
                    <button
                      type="button"
                      className={`${cellBtn} ${look}`}
                      aria-label={`${intervalName(i)}에서 f(x): ${a === "?" ? "빈칸" : a === "up" ? "증가 ↗" : "감소 ↘"}`}
                      onClick={() => cycle(arrows, setArrows, i, ARROW_NEXT)}
                    >
                      {a === "?" ? "?" : a === "up" ? "↗" : "↘"}
                    </button>
                  </td>,
                  i < crit.length ? (
                    <td key={`k${i}`} className="border border-line p-0.5">
                      <div className="text-xs text-ink-soft">
                        <Tex>{texFrac(f(crit[i]))}</Tex>
                      </div>
                      <button
                        type="button"
                        className={`${cellBtn} text-sm ${kLook}`}
                        aria-label={`x = ${fmtFrac(crit[i])}에서: ${k === "?" ? "빈칸" : k === "max" ? "극대" : k === "min" ? "극소" : "극값 아님"}`}
                        onClick={() => cycle(kinds, setKinds, i, KIND_NEXT)}
                      >
                        {k === "?" ? "?" : k === "max" ? "극대" : k === "min" ? "극소" : "아님"}
                      </button>
                    </td>
                  ) : null,
                ];
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </WidgetFrame>
  );
}

function IntervalHead({ i, crit }: { i: number; crit: number[] }) {
  return (
    <>
      <th scope="col" className="border border-line bg-sunken px-1 py-1.5 font-normal text-ink-soft">
        ⋯
      </th>
      {i < crit.length && (
        <th scope="col" className="border border-line bg-sunken px-1 py-1.5">
          <Tex>{texFrac(crit[i])}</Tex>
        </th>
      )}
    </>
  );
}
