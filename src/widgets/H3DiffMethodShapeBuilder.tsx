"use client";
/**
 * 곡선 조각 맞추기(고3 미적분II 여러 가지 함수의 그래프).
 * 그림 언어: 그래프는 네 가지 조각으로 이어 붙인다.
 *   증가·아래로 볼록 ⤴, 증가·위로 볼록, 감소·위로 볼록, 감소·아래로 볼록 ⤵.
 * f′의 부호(파랑 행: + 증가, − 감소)와 f″의 부호(보라 행: + 아래로 볼록, − 위로 볼록)를 읽어 구간마다 조각을 고르면
 * 고른 조각이 차례로 이어져 그래프의 대강의 모양(개형)이 된다. 모두 맞으면 실제 그래프가 겹쳐 나온다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { FunctionPlot, Point, Readout, Segmented, Stage, Tex, Toggle, WidgetFrame, tone as toneOf, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "곡선 조각 맞추기",
  description: "f′과 f″의 부호를 읽어 구간마다 네 가지 곡선 조각 중 하나를 고르고, 이어 붙여 그래프의 개형을 만들어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - fn: "cubic"(x³ − 3x) | "xexp"(x·e^(−x)) | "x-2sin"(x − 2sin x, 0 < x < 2π) | "lnx"(ln x / x) | "gauss"(e^(−x²)). 기본 "cubic"
 * - signs: f′·f″ 부호 행을 보일지. 기본 true
 * - peek: 다 맞히기 전에도 '실제 그래프 보기' 스위치를 둘지. 기본 false
 *
 * onState: { fn, pieces: string[], correct, total, allCorrect }
 *   pieces[i] = i번째 구간에 고른 조각("up-cup" | "up-cap" | "down-cap" | "down-cup", 안 골랐으면 "")
 */
type Params = { fn?: string; signs?: boolean; peek?: boolean };

export interface H3DiffMethodShapeBuilderState {
  fn: string;
  pieces: string[];
  correct: number;
  total: number;
  allCorrect: boolean;
}

type Piece = "up-cup" | "up-cap" | "down-cap" | "down-cup";
type Fn = {
  f: (x: number) => number;
  tex: string;
  /** 구간 경계(왼쪽 끝 · 나누는 점들 · 오른쪽 끝). 끝이 없으면 null */
  lo: string | null;
  pts: string[];
  hi: string | null;
  ptsX: number[];
  answer: Piece[];
  view: [number, number, number, number];
};
const FNS: Record<string, Fn> = {
  cubic: { f: (x) => x ** 3 - 3 * x, tex: "f(x) = x^{3} - 3x", lo: null, pts: ["-1", "0", "1"], hi: null, ptsX: [-1, 0, 1], answer: ["up-cap", "down-cap", "down-cup", "up-cup"], view: [-2.4, 2.4, -3.2, 3.2] },
  xexp: { f: (x) => x * Math.exp(-x), tex: "f(x) = xe^{-x}", lo: null, pts: ["1", "2"], hi: null, ptsX: [1, 2], answer: ["up-cap", "down-cap", "down-cup"], view: [-0.6, 6, -1.2, 0.6] },
  "x-2sin": { f: (x) => x - 2 * Math.sin(x), tex: "f(x) = x - 2\\sin x", lo: "0", pts: ["\\frac{\\pi}{3}", "\\pi", "\\frac{5\\pi}{3}"], hi: "2\\pi", ptsX: [Math.PI / 3, Math.PI, (5 * Math.PI) / 3], answer: ["down-cup", "up-cup", "up-cap", "down-cap"], view: [0, 2 * Math.PI, -1.2, 7.4] },
  lnx: { f: (x) => Math.log(x) / x, tex: "f(x) = \\frac{\\ln x}{x}", lo: "0", pts: ["e", "e\\sqrt{e}"], hi: null, ptsX: [Math.E, Math.E ** 1.5], answer: ["up-cap", "down-cap", "down-cup"], view: [0, 12, -1.6, 0.6] },
  gauss: { f: (x) => Math.exp(-x * x), tex: "f(x) = e^{-x^{2}}", lo: null, pts: ["-\\frac{1}{\\sqrt{2}}", "0", "\\frac{1}{\\sqrt{2}}"], hi: null, ptsX: [-Math.SQRT1_2, 0, Math.SQRT1_2], answer: ["up-cup", "up-cap", "down-cap", "down-cup"], view: [-2.5, 2.5, -0.2, 1.2] },
};

const PIECES: { value: Piece; name: string; up: boolean; cup: boolean }[] = [
  { value: "up-cup", name: "증가하며 아래로 볼록", up: true, cup: true },
  { value: "up-cap", name: "증가하며 위로 볼록", up: true, cup: false },
  { value: "down-cap", name: "감소하며 위로 볼록", up: false, cup: false },
  { value: "down-cup", name: "감소하며 아래로 볼록", up: false, cup: true },
];
const info = (v: string) => PIECES.find((q) => q.value === v);

/** 조각 모양: s ∈ [0, 1]에서 0 → 1(증가) 또는 0 → −1(감소) */
const shape = (pc: { up: boolean; cup: boolean }, s: number) => {
  const flatFirst = pc.up === pc.cup; // 증가·아래로 볼록, 감소·위로 볼록: 처음엔 완만, 나중에 가파름
  const v = flatFirst ? s * s : 2 * s - s * s;
  return pc.up ? v : -v;
};

function PieceIcon({ v }: { v: Piece }) {
  const pc = info(v)!;
  const pts = Array.from({ length: 13 }, (_, i) => {
    const s = i / 12;
    const y = shape(pc, s);
    return `${4 + s * 28},${pc.up ? 22 - y * 18 : 4 - y * 18}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 36 26" className="h-6 w-9" aria-hidden="true">
      <polyline points={pts} fill="none" strokeWidth={3} strokeLinecap="round" className={pc.cup ? toneOf("geometry").stroke : toneOf("number").stroke} />
    </svg>
  );
}

export default function H3DiffMethodShapeBuilder({ params, onState }: WidgetProps<Params, H3DiffMethodShapeBuilderState>) {
  const p = withDefaults(params, { fn: "cubic" as string, signs: true, peek: false });
  const name = FNS[p.fn] ? p.fn : "cubic";
  const F = FNS[name];
  const n = F.answer.length;
  const [pieces, setPieces] = useState<string[]>(() => Array.from({ length: n }, () => ""));
  const [peek, setPeek] = useState(false);
  const correct = pieces.filter((v, i) => v === F.answer[i]).length;
  const allCorrect = correct === n;
  useReportState(onState, { fn: name, pieces, correct, total: n, allCorrect });

  const bounds = [F.lo, ...F.pts, F.hi];
  const intervalTex = (i: number) => {
    const a = bounds[i], b = bounds[i + 1];
    if (a === null) return `x < ${b}`;
    if (b === null) return `x > ${a}`;
    return `${a} < x < ${b}`;
  };
  const sign = (i: number, which: 1 | 2) => {
    const pc = info(F.answer[i])!;
    return which === 1 ? (pc.up ? "+" : "−") : pc.cup ? "+" : "−";
  };

  // 고른 조각을 이어 그린 개형: 구간마다 가로 1칸, 세로 ±1
  let level = 0;
  const segs: { x0: number; y0: number; pc: { up: boolean; cup: boolean } | null; ok: boolean }[] = [];
  pieces.forEach((v, i) => {
    const pc = info(v) ?? null;
    segs.push({ x0: i, y0: level, pc, ok: v === F.answer[i] });
    if (pc) level += pc.up ? 1 : -1;
  });
  const ys = segs.flatMap((s) => [s.y0, s.y0 + (s.pc ? (s.pc.up ? 1 : -1) : 0)]);
  const yLo = Math.min(...ys) - 0.4, yHi = Math.max(...ys) + 0.4;
  const showTrue = allCorrect || peek;

  const th = "border border-line px-2 py-1 text-center font-normal";
  return (
    <WidgetFrame
      hint="표의 부호를 보고 구간마다 조각을 골라 보세요 · 초록 조각 = 아래로 볼록(컵), 주황 조각 = 위로 볼록(뚜껑)"
      readout={
        <>
          <Readout label="맞은 조각" tone={allCorrect ? "good" : "ink"} emphasis={allCorrect}>
            {correct} / {n}
          </Readout>
          {allCorrect && (
            <Readout tone="good" emphasis>
              개형 완성! 아래에 실제 그래프가 나왔어요
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex flex-col gap-2">
          {pieces.map((v, i) => (
            <div key={i} className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="min-w-0 text-sm text-ink">
                {i + 1}번째 구간 <Tex>{intervalTex(i)}</Tex>
              </span>
              <Segmented
                label={`${i + 1}번째 구간`}
                value={v}
                onChange={(nv) => setPieces((cur) => cur.map((c, j) => (j === i ? nv : c)))}
                options={PIECES.map((q) => ({ value: q.value as string, label: <PieceIcon v={q.value} />, ariaLabel: q.name }))}
              />
            </div>
          ))}
          {p.peek && !allCorrect && <Toggle label="실제 그래프 보기" checked={peek} onChange={setPeek} />}
        </div>
      }
    >
      <div className="mb-1 text-center text-sm text-ink">
        <Tex>{F.tex}</Tex>
      </div>
      <div className="overflow-x-auto">
        <table className="mx-auto border-collapse text-sm text-ink">
          <tbody>
            <tr>
              <th scope="row" className={`${th} bg-sunken`}>
                <Tex>x</Tex>
              </th>
              {Array.from({ length: n }, (_, i) => (
                <td key={i} className={th}>
                  <Tex>{intervalTex(i)}</Tex>
                </td>
              ))}
            </tr>
            {p.signs && (
              <tr>
                <th scope="row" className={`${th} bg-sunken text-strand-function`}>
                  <Tex>{"f'(x)"}</Tex>
                </th>
                {Array.from({ length: n }, (_, i) => (
                  <td key={i} className={`${th} font-semibold text-strand-function`}>
                    {sign(i, 1)}
                  </td>
                ))}
              </tr>
            )}
            {p.signs && (
              <tr>
                <th scope="row" className={`${th} bg-sunken text-strand-algebra`}>
                  <Tex>{"f''(x)"}</Tex>
                </th>
                {Array.from({ length: n }, (_, i) => (
                  <td key={i} className={`${th} font-semibold text-strand-algebra`}>
                    {sign(i, 2)}
                  </td>
                ))}
              </tr>
            )}
            <tr>
              <th scope="row" className={`${th} bg-sunken`}>모양</th>
              {pieces.map((v, i) => (
                <td key={i} className={th}>
                  {v ? <PieceIcon v={v as Piece} /> : <span className="text-ink-faint">?</span>}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 mb-0.5 text-center text-xs text-ink-soft">고른 조각을 이어 붙인 모양</p>
      <Stage xMin={-0.15} xMax={n + 0.15} yMin={yLo} yMax={yHi} aspect={0.32} label="고른 조각을 이어 붙인 그래프의 대강의 모양">
        {segs.map((s, i) =>
          s.pc ? (
            <FunctionPlot key={i} f={(x) => s.y0 + shape(s.pc!, x - s.x0)} domain={[s.x0, s.x0 + 1]} tone={s.pc.cup ? "geometry" : "number"} weight={3.5} />
          ) : (
            <FunctionPlot key={i} f={() => s.y0} domain={[s.x0, s.x0 + 1]} tone="faint" weight={2} dashed />
          ),
        )}
        {segs.slice(1).map((s, i) => (
          <Point key={i} x={s.x0} y={s.y0} tone="ink" radius={3.5} />
        ))}
      </Stage>
      {showTrue && (
        <>
          <p className="mt-2 mb-0.5 text-center text-xs text-ink-soft">실제 그래프</p>
          <Stage xMin={F.view[0]} xMax={F.view[1]} yMin={F.view[2]} yMax={F.view[3]} aspect={0.45} grid axes label="실제 그래프">
            <FunctionPlot f={F.f} tone="function" weight={3} />
            {F.ptsX.map((q) => (
              <Point key={q} x={q} y={F.f(q)} tone="gold" radius={4.5} />
            ))}
          </Stage>
        </>
      )}
    </WidgetFrame>
  );
}
