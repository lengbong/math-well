"use client";
/**
 * 단항식 넓이 모형: 가로가 (계수)×(문자)인 직사각형의 세로를 한 항 또는 여러 항으로 놓는다.
 * - 세로가 한 항이면 2a × 3b = 6ab: ab 칸이 2 × 3 = 6개. 계수는 계수끼리 곱해지고 문자는 문자끼리 곱해진다.
 * - 세로가 여러 항이면 2x(x + 3) = 2x² + 6x: 띠마다 넓이를 따로 구해 더한다(분배법칙).
 * - 넓이와 가로를 알고 세로를 찾으면 나눗셈.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Stage, Stepper, Tex, WidgetFrame, clamp, isLocked, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "단항식 넓이 모형",
  description: "직사각형의 가로와 세로를 단항식·다항식으로 놓고 칸을 세어 곱을 구해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - w: 가로의 계수. 기본 2.  wv: 가로의 문자. 기본 "a"
 * - terms: 세로의 항들 [[계수, 문자], …]. 문자가 ""이면 상수항. 기본 [[3, "b"]]. 항은 3개까지
 * - maxCoef: 계수의 최댓값. 기본 4
 * - lock: true | ["w", "t0", "t1", "t2"]
 */
type Params = { w?: number; wv?: string; terms?: [number, string][]; maxCoef?: number; lock?: boolean | string[] };

export interface MonomialAreaModelState {
  /** 가로의 계수 */
  w: number;
  /** 세로 각 항의 계수 */
  coefs: number[];
  /** 띠마다의 넓이 계수(= w × 세로 계수) */
  areas: number[];
}

const TONES_BY_TERM: Tone[] = ["algebra", "function", "gold"];
const LEN_SAME = 1.6;
const LEN_OTHER = 1.15;
const LEN_ONE = 0.7;

const co = (c: number, rest: string) => (rest ? `${c === 1 ? "" : c}${rest}` : `${c}`);

export default function MonomialAreaModel({ params, onState }: WidgetProps<Params, MonomialAreaModelState>) {
  const P = withDefaults(params, { w: 2, wv: "a", terms: [[3, "b"]] as [number, string][], maxCoef: 4, lock: false as boolean | string[] });
  const maxCoef = clamp(Math.round(P.maxCoef), 1, 6);
  const wv = P.wv || "a";
  const termDefs = (Array.isArray(P.terms) ? P.terms : [])
    .filter((t) => Array.isArray(t) && typeof t[0] === "number")
    .slice(0, 3)
    .map((t) => ({ coef: clamp(Math.round(t[0]), 1, maxCoef), letter: typeof t[1] === "string" ? t[1] : "" }));
  const letters = termDefs.length ? termDefs.map((t) => t.letter) : ["b"];
  const [w, setW] = useState(() => clamp(Math.round(P.w), 1, maxCoef));
  const [coefs, setCoefs] = useState<number[]>(() => (termDefs.length ? termDefs.map((t) => t.coef) : [3]));
  const areas = coefs.map((c) => c * w);
  useReportState(onState, { w, coefs, areas });

  const len = (l: string) => (l === "" ? LEN_ONE : l === wv ? LEN_SAME : LEN_OTHER);
  const prodTex = (l: string) => (l === "" ? wv : l === wv ? `${wv}^{2}` : [wv, l].sort().join(""));
  const prodText = (l: string) => (l === "" ? wv : l === wv ? `${wv}²` : [wv, l].sort().join(""));
  const H = coefs.reduce((s, c, i) => s + c * len(letters[i]), 0);
  const W = w * LEN_SAME;

  // 띠를 위에서부터 쌓는다
  const bands: { top: number; i: number }[] = [];
  let y = H;
  coefs.forEach((_, i) => {
    bands.push({ top: y, i });
    y -= coefs[i] * len(letters[i]);
  });

  const heightTex = coefs.map((c, i) => co(c, letters[i])).join(" + ");
  const areaTex = coefs.map((c, i) => co(c * w, prodTex(letters[i]))).join(" + ");
  const single = coefs.length === 1;
  const tex = single ? `${co(w, wv)} \\times ${heightTex} = ${areaTex}` : `${co(w, wv)}(${heightTex}) = ${areaTex}`;

  return (
    <WidgetFrame
      hint="계수를 바꾸면 칸이 늘었다 줄었다 해요"
      readout={
        <>
          <Readout tone="algebra" emphasis>
            <Tex>{tex}</Tex>
          </Readout>
          {coefs.map((c, i) => (
            <Readout key={i} label={`${prodText(letters[i])} 칸`} tone={TONES_BY_TERM[i]}>
              <Tex>{`${w} \\times ${c} = ${w * c}\\text{개}`}</Tex>
            </Readout>
          ))}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "w") && <Stepper label={<Tex>{`\\text{가로: }${wv}\\text{의 계수}`}</Tex>} ariaLabel={`가로 ${wv}의 계수`} value={w} onChange={setW} min={1} max={maxCoef} />}
          {coefs.map(
            (c, i) =>
              !isLocked(P.lock, `t${i}`) && (
                <Stepper
                  key={i}
                  label={<Tex>{letters[i] ? `\\text{세로: }${letters[i]}\\text{의 계수}` : "\\text{세로: 상수항}"}</Tex>}
                  ariaLabel={letters[i] ? `세로 ${letters[i]}의 계수` : "세로 상수항"}
                  value={c}
                  onChange={(v) => setCoefs(coefs.map((old, j) => (j === i ? v : old)))}
                  min={1}
                  max={maxCoef}
                  tone={TONES_BY_TERM[i]}
                />
              ),
          )}
        </>
      }
    >
      <Stage
        xMin={-0.9}
        xMax={maxCoef * LEN_SAME + 0.3}
        yMin={-0.25}
        yMax={Math.max(H, 2.4) + 0.75}
        maxHeight={440}
        label={`가로 ${co(w, wv)}, 세로 ${heightTex.replace(/\+/g, "더하기")}인 직사각형`}
      >
        {bands.map(({ top, i }) => {
          const L = len(letters[i]);
          return Array.from({ length: coefs[i] }, (_, r) =>
            Array.from({ length: w }, (_, c) => (
              <g key={`${i}-${r}-${c}`}>
                <Rect x={c * LEN_SAME} y={top - (r + 1) * L} width={LEN_SAME} height={L} tone={TONES_BY_TERM[i]} fillOpacity={0.18} weight={1.25} />
                <Label x={(c + 0.5) * LEN_SAME} y={top - (r + 0.5) * L} place="c" tone={TONES_BY_TERM[i]} size={letters[i] === "" ? 12 : 14}>
                  {prodText(letters[i])}
                </Label>
              </g>
            )),
          );
        })}
        <Rect x={0} y={0} width={W} height={H} tone="ink" fillOpacity={0} weight={2} />
        {Array.from({ length: w }, (_, c) => (
          <Label key={`top${c}`} x={(c + 0.5) * LEN_SAME} y={H} place="n" gap={5} tone="ink" weight="bold">
            {wv}
          </Label>
        ))}
        {bands.map(({ top, i }) =>
          Array.from({ length: coefs[i] }, (_, r) => (
            <Label key={`left${i}-${r}`} x={0} y={top - (r + 0.5) * len(letters[i])} place="w" gap={6} tone={TONES_BY_TERM[i]} weight="bold">
              {letters[i] || "1"}
            </Label>
          )),
        )}
      </Stage>
    </WidgetFrame>
  );
}
