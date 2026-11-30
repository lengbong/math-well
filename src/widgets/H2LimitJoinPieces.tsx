"use client";
/**
 * 펜을 떼지 않고 그리기(고2 미적분I, 함수의 연속).
 * x = a에서 두 조각으로 정의된 함수. k를 바꿔 오른쪽 조각(또는 x = a의 점)을 움직이고, '펜으로 그리기'로 왼쪽부터 따라 그린다.
 * 이음매에서 펜을 떼야 하면 끊어진 것, 떼지 않아도 되면 연속이다. 연속의 세 조건을 체크리스트로 보여 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "펜을 떼지 않고 그리기",
  description: "두 조각으로 된 함수의 이음매를 k로 맞추고, 펜으로 따라 그려 끊기는지 확인해요. 연속의 세 조건을 체크해요.",
  strand: "function",
  lab: true,
};

type Preset = {
  a: number;
  /** x < a 조각 */
  left: (x: number, k: number) => number;
  /** x > a 조각 */
  right: (x: number, k: number) => number;
  /** x = a의 함숫값 */
  at: (k: number) => number;
  tex: (k: string) => string;
  view: [number, number, number, number];
  kRange: [number, number, number];
};

const PRESETS: Record<string, Preset> = {
  // x + 1 (x < 1), x² + k (x ≥ 1): k = 1이면 연속
  shift: {
    a: 1,
    left: (x) => x + 1,
    right: (x, k) => x * x + k,
    at: (k) => 1 + k,
    tex: (k) => `f(x) = \\begin{cases} x + 1 & (x < 1) \\\\ x^2 ${k} & (x \\ge 1) \\end{cases}`,
    view: [-2, 3, -2, 6],
    kRange: [-2, 3, 0.5],
  },
  // x² (x < 2), kx − 2 (x ≥ 2): k = 3이면 연속
  slope: {
    a: 2,
    left: (x) => x * x,
    right: (x, k) => k * x - 2,
    at: (k) => 2 * k - 2,
    tex: (k) => `f(x) = \\begin{cases} x^2 & (x < 2) \\\\ ${k ? `${k} - 2` : "-2"} & (x \\ge 2) \\end{cases}`,
    // k = 0이면 f(2) = −2라서 아래로 −3까지 보여 준다(점이 무대 밖으로 나가지 않게)
    view: [-1, 4, -3, 9],
    kRange: [0, 5, 0.5],
  },
  // (x² − 1)/(x − 1) (x ≠ 1), k (x = 1): k = 2이면 연속
  hole: {
    a: 1,
    left: (x) => x + 1,
    right: (x) => x + 1,
    at: (k) => k,
    tex: (k) => `f(x) = \\begin{cases} \\frac{x^2 - 1}{x - 1} & (x \\ne 1) \\\\ ${k} & (x = 1) \\end{cases}`,
    view: [-2, 3, -1, 5],
    kRange: [0, 4, 0.5],
  },
};

/**
 * params
 * - pieces: "shift" | "slope" | "hole". 기본 "shift"
 * - k: 처음 k. 기본: 범위의 최솟값
 * - lock: true면 k 슬라이더를 숨긴다
 * - pen: 펜으로 그리기 슬라이더. 기본 true
 * - checklist: 연속의 세 조건. 기본 true
 * - showFormula: 식(k 자리 포함). 기본 true
 *
 * onState: { pieces, k, leftLim, rightLim, fa, continuous, pen }
 */
type Params = { pieces?: string; k?: number; lock?: boolean | string[]; pen?: boolean; checklist?: boolean; showFormula?: boolean };

export interface H2LimitJoinPiecesState {
  pieces: string;
  k: number;
  leftLim: number;
  rightLim: number;
  fa: number;
  continuous: boolean;
  pen: number;
}

const near = (u: number, v: number) => Math.abs(u - v) < 1e-9;

export default function H2LimitJoinPieces({ params, onState }: WidgetProps<Params, H2LimitJoinPiecesState>) {
  const r = withDefaults(params, {
    pieces: "shift" as string,
    k: undefined as number | undefined,
    lock: false as boolean | string[],
    pen: true,
    checklist: true,
    showFormula: true,
  });
  const key = PRESETS[r.pieces] ? r.pieces : "shift";
  const P = PRESETS[key];
  const [k0, k1, ks] = P.kRange;
  const [k, setK] = useState(() => clamp(roundTo(r.k ?? k0, ks, k0), k0, k1));
  const [pen, setPen] = useState(r.pen ? 0 : 100);

  const a = P.a;
  const leftLim = cleanFloat(P.left(a, k));
  const rightLim = cleanFloat(P.right(a, k));
  const fa = cleanFloat(P.at(k));
  const c2 = near(leftLim, rightLim);
  const c3 = c2 && near(leftLim, fa);
  const continuous = c3;
  useReportState(onState, { pieces: key, k, leftLim, rightLim, fa, continuous, pen });

  const [xMin, xMax, yMin, yMax] = P.view;
  const xPen = xMin + ((xMax - xMin) * pen) / 100;
  const fL = (x: number) => (x < a ? P.left(x, k) : NaN);
  const fR = (x: number) => (x > a ? P.right(x, k) : NaN);
  const passed = xPen > a;
  const lifted = passed && !continuous;

  // shift: "x^2 + k"의 "+ k" 자리, slope: "kx - 2"의 "kx" 자리(0x, 1x처럼 쓰지 않는다)
  const kTex =
    key === "shift"
      ? k === 0 ? "" : k > 0 ? `+ ${fmtNum(k)}` : `- ${fmtNum(-k)}`
      : key === "slope"
        ? k === 0 ? "" : k === 1 ? "x" : `${fmtNum(k)}x`
        : fmtNum(k).replace("−", "-");
  const yes = (b: boolean) => (b ? "✔" : "✘");

  return (
    <WidgetFrame
      hint={r.lock === true ? "펜으로 그리기를 오른쪽 끝까지 옮겨 보세요" : "k를 바꿔 이음매를 맞추고, 펜으로 그리기를 끝까지 옮겨 보세요"}
      readout={
        <>
          {r.showFormula && (
            <Readout tone="function">
              <Tex>{P.tex(kTex)}</Tex>
            </Readout>
          )}
          <Readout label={<>왼쪽에서 다가가는 높이(초록)</>} tone="geometry">
            {fmtNum(leftLim)}
          </Readout>
          <Readout label={<>오른쪽에서 다가가는 높이(보라)</>} tone="algebra">
            {fmtNum(rightLim)}
          </Readout>
          <Readout label={<>x = {fmtNum(a)}의 함숫값(●)</>} tone="ink">
            {fmtNum(fa)}
          </Readout>
          {r.pen && pen > 0 && (
            <Readout tone={lifted ? "bad" : passed ? "good" : "soft"} emphasis={passed}>
              {lifted ? "이음매에서 펜을 떼야 해요: 끊어졌어요" : passed ? (continuous ? "펜을 떼지 않고 지나갔어요: 이어졌어요" : "") : "펜이 이음매로 가는 중…"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {r.lock !== true && !isLocked(r.lock, "k") && (
            <Slider label={<Tex>k</Tex>} ariaLabel="k" value={k} onChange={setK} min={k0} max={k1} step={ks} tone="algebra" />
          )}
          {r.pen && <Slider label="펜으로 그리기" value={pen} onChange={setPen} min={0} max={100} step={5} unit="%" tone="ink" />}
        </>
      }
      footer={
        r.checklist && (
          <ul className="grid gap-1 text-sm text-ink-soft">
            <li>
              {yes(true)} ① <Tex>{`f(${fmtNum(a)})`}</Tex>의 값이 있어요 (●)
            </li>
            <li className={c2 ? "text-good" : "text-bad"}>
              {yes(c2)} ② 왼쪽·오른쪽에서 다가가는 높이가 같아요: 극한값이 있어요
            </li>
            <li className={c3 ? "text-good" : "text-bad"}>
              {yes(c3)} ③ 극한값과 함숫값이 같아요
            </li>
          </ul>
        )
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.7} grid axes label={`두 조각으로 된 함수의 그래프, x = ${a}에서 이어지는지`}>
        <Segment from={[a, yMin]} to={[a, yMax]} tone="faint" weight={1.5} dashed />
        {/* 펜이 아직 안 간 곳은 흐리게 */}
        <FunctionPlot f={fL} tone="faint" weight={2} />
        <FunctionPlot f={fR} tone="faint" weight={2} />
        {pen > 0 && <FunctionPlot f={fL} domain={[xMin, Math.min(xPen, a)]} tone="geometry" weight={3} />}
        {passed && <FunctionPlot f={fR} domain={[a, xPen]} tone="algebra" weight={3} />}
        {!near(leftLim, fa) && <Point x={a} y={leftLim} hollow tone="geometry" />}
        {!near(rightLim, fa) && !near(rightLim, leftLim) && <Point x={a} y={rightLim} hollow tone="algebra" />}
        <Point x={a} y={fa} tone="ink" />
        {lifted && <PenJump a={a} from={leftLim} to={fa} />}
        {pen > 0 && <PenTip x={Math.min(xPen, xMax)} y={xPen < a ? P.left(xPen, k) : xPen > a ? P.right(xPen, k) : fa} />}
      </Stage>
    </WidgetFrame>
  );
}

/** 펜을 떼고 건너뛴 자리(빨간 점선) */
function PenJump({ a, from, to }: { a: number; from: number; to: number }) {
  if (near(from, to)) return null;
  return (
    <>
      <Segment from={[a, from]} to={[a, to]} tone="bad" weight={2.5} dashed />
      <Label x={a} y={(from + to) / 2} place="e" tone="bad" size={12}>
        펜을 뗌
      </Label>
    </>
  );
}

function PenTip({ x, y }: { x: number; y: number }) {
  const s = useStage();
  if (!Number.isFinite(y) || y < s.yMin || y > s.yMax) return null;
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={7} className="fill-surface stroke-ink" strokeWidth={2} />
      <text x={s.sx(x) + 8} y={s.sy(y) - 10} className="fill-ink text-[13px]">
        ✎
      </text>
    </g>
  );
}
