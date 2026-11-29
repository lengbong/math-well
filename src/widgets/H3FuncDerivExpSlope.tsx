"use client";
/**
 * 기울기와 높이(고3 미적분Ⅱ, 지수함수와 로그함수의 미분).
 * mode "exp": y = aˣ 위의 점 P에서 접선을 긋는다. 접선이 x축과 만나는 점 T와 P의 발 H 사이의 밑변 TH(금색)는
 *   P를 어디로 옮겨도 같다(1/ln a). 그래서 기울기 = 높이 PH(초록) ÷ 밑변 TH, 곧 기울기는 늘 높이에 비례한다.
 *   a를 바꿔 밑변이 꼭 1칸이 되게 하면(a = e) 기울기 = 높이.
 * mode "log": y = ln x 위의 점 P에서 접선을 긋는다. P에서 y축까지 가로 길이(초록)는 x, 접선은 그동안 늘 1만큼(금색) 내려간다.
 *   그래서 기울기 = 1 ÷ x. 흐린 y = eˣ와 거울 y = x를 켜면 지수함수 그림을 뒤집은 것임이 보인다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  onGraph,
  roundTo,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "기울기와 높이",
  description: "y = aˣ의 접선 기울기가 늘 높이에 비례하는 것을 보고, 기울기와 높이가 같아지는 밑 e를 찾아요. y = ln x의 기울기 1/x도 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "exp" | "log". 기본 "exp"
 * - a: 처음 밑(exp). 기본 2. "e"를 주려면 aE: true
 * - aE: 밑을 e로 고정해 시작(exp). 기본 false
 * - aSlider: 밑 a 슬라이더를 둘지(exp). 기본 false
 * - aRange: [최소, 최대, 간격]. 기본 [1.5, 4, 0.01]
 * - px: 처음 P의 x좌표. 기본 exp 0.5, log 2
 * - showT: 접선이 x축(exp)·y축(log)과 만나는 점과 밑변을 보일지. 기본 true
 * - mirror: (log) 흐린 y = eˣ와 거울 y = x 스위치. 기본 false
 *
 * onState: { mode, a, lnA, px, py, slope, base, ratio, tx }
 *   exp: base = 밑변 TH, ratio = 기울기 ÷ 높이, tx = T의 x좌표.  log: base = P에서 y축까지 가로 길이(= px), ratio = px × 기울기, tx = 접선의 y절편
 */
type Params = { mode?: string; a?: number; aE?: boolean; aSlider?: boolean; aRange?: number[]; px?: number; showT?: boolean; mirror?: boolean };
export interface H3FuncDerivExpSlopeState {
  mode: string;
  a: number;
  lnA: number;
  px: number;
  py: number;
  slope: number;
  base: number;
  ratio: number;
  tx: number;
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const f2 = (v: number) => fmtNum(v, { digits: 2, fixed: true });

export default function H3FuncDerivExpSlope({ params, onState }: WidgetProps<Params, H3FuncDerivExpSlopeState>) {
  const p = withDefaults(params, {
    mode: "exp" as string,
    a: 2,
    aE: false,
    aSlider: false,
    aRange: [1.5, 4, 0.01] as number[],
    px: undefined as number | undefined,
    showT: true,
    mirror: false,
  });
  const mode = p.mode === "log" ? "log" : "exp";
  return mode === "exp" ? <ExpMode p={p} onState={onState} /> : <LogMode p={p} onState={onState} />;
}

type P = {
  a: number;
  aE: boolean;
  aSlider: boolean;
  aRange: number[];
  px: number | undefined;
  showT: boolean;
  mirror: boolean;
};

function ExpMode({ p, onState }: { p: P; onState?: (s: H3FuncDerivExpSlopeState) => void }) {
  const aR = p.aRange.length === 3 && p.aRange[0] > 1 ? p.aRange : [1.5, 4, 0.01];
  const [aRaw, setA] = useState(() => (p.aE ? Math.E : clamp(p.a, aR[0], aR[1])));
  const a = aRaw;
  const lnA = Math.log(a);
  const X0 = -4, X1 = 2.5, Y0 = -0.6, Y1 = 4.6;
  // P가 다닐 수 있는 x: 높이가 무대 안
  const hiX = Math.min(2, Math.floor((Math.log(Y1 - 0.2) / lnA) * 10) / 10);
  const loX = -1.5;
  const [pxRaw, setPx] = useState(p.px ?? 0.5);
  const px = cleanFloat(clamp(roundTo(pxRaw, 0.1), loX, hiX));
  const f = (x: number) => Math.pow(a, x);
  const py = f(px);
  const slope = py * lnA;
  const base = 1 / lnA; // 밑변 TH
  const tx = px - base;
  const ratio = lnA;
  const isE = Math.abs(a - Math.E) < 1e-9;
  useReportState(onState, { mode: "exp", a: r4(a), lnA: r4(lnA), px, py: r4(py), slope: r4(slope), base: r4(base), ratio: r4(ratio), tx: r4(tx) });

  const aTex = isE ? "e" : fmtNum(a, { digits: 2 });
  return (
    <WidgetFrame
      hint="점 P(●)를 곡선을 따라 끌어 보세요. 금색 밑변의 길이가 바뀌나요?"
      readout={
        <>
          <Readout tone="function">
            <Tex>{`y = ${aTex}^{x}`}</Tex>
          </Readout>
          <Readout label="높이 PH" tone="geometry">
            {f2(py)}
          </Readout>
          {p.showT && (
            <Readout label="밑변 TH" tone="gold">
              {f2(base)}
            </Readout>
          )}
          <Readout label="접선의 기울기">
            <Tex>{p.showT ? `\\frac{${f2(py)}}{${f2(base)}} = ${f2(slope)}` : f2(slope)}</Tex>
          </Readout>
          <Readout label="기울기 ÷ 높이" tone={Math.abs(ratio - 1) <= 0.01 ? "good" : "ink"} emphasis={Math.abs(ratio - 1) <= 0.01}>
            {fmtNum(ratio, { digits: 3, fixed: true })}
            {Math.abs(ratio - 1) <= 0.01 ? " · 기울기 = 높이!" : ""}
          </Readout>
        </>
      }
      controls={
        p.aSlider && (
          <Slider
            label={<Tex>{"\\text{밑 } a"}</Tex>}
            ariaLabel="밑 a"
            value={a}
            onChange={(v) => setA(v)}
            min={aR[0]}
            max={aR[1]}
            step={aR[2]}
            format={(v) => fmtNum(v, { digits: 2, fixed: true })}
            tone="function"
          />
        )
      }
    >
      <Stage xMin={X0} xMax={X1} yMin={Y0} yMax={Y1} grid axes label={`y = ${aTex}의 x제곱 그래프와 점 P에서의 접선`}>
        <FunctionPlot f={f} />
        <Line from={[px, py]} to={[px + 1, py + slope]} tone="gold" weight={2} />
        {/* 높이 PH(초록) */}
        <Segment from={[px, 0]} to={[px, py]} tone="geometry" weight={5} />
        {p.showT && (
          <>
            <Segment from={[tx, 0]} to={[px, 0]} tone="gold" weight={6} />
            <Point x={tx} y={0} tone="gold" radius={5} />
            <Label x={tx} y={0} place="s" tone="gold" weight="bold">
              T
            </Label>
          </>
        )}
        <Label x={px} y={0} place="se" tone="geometry" weight="bold">
          H
        </Label>
        <Label x={px} y={py} place="nw" tone="function" weight="bold">
          P
        </Label>
        <DragPoint
          x={px}
          y={py}
          label="곡선 위의 점 P"
          tone="function"
          constrain={onGraph(f, loX, hiX)}
          snap={[0.1, 0]}
          keyStep={0.1}
          aria={{ now: px, min: loX, max: hiX }}
          valueText={() => `P의 x좌표 ${fmtNum(px)}, 높이 ${f2(py)}, 접선의 기울기 ${f2(slope)}`}
          bubble={() => `P(${fmtNum(px)}, ${f2(py)})`}
          onChange={([x]) => setPx(x)}
        />
      </Stage>
    </WidgetFrame>
  );
}

function LogMode({ p, onState }: { p: P; onState?: (s: H3FuncDerivExpSlopeState) => void }) {
  const X0 = -1.2, X1 = 6.5, Y0 = -3.6, Y1 = 3.2;
  const loX = 0.3, hiX = 6;
  const [pxRaw, setPx] = useState(p.px ?? 2);
  const [mirror, setMirror] = useState(p.mirror);
  const px = cleanFloat(clamp(roundTo(pxRaw, 0.1), loX, hiX));
  const py = Math.log(px);
  const slope = 1 / px;
  const yInt = py - 1; // 접선의 y절편: P에서 y축까지 x만큼 가는 동안 1만큼 내려간다
  useReportState(onState, { mode: "log", a: r4(Math.E), lnA: 1, px, py: r4(py), slope: r4(slope), base: px, ratio: r4(px * slope), tx: r4(yInt) });

  return (
    <WidgetFrame
      hint="점 P(●)를 곡선을 따라 끌어 보세요. 금색 세로 길이가 바뀌나요?"
      readout={
        <>
          <Readout tone="function">
            <Tex>{"y = \\ln x"}</Tex>
          </Readout>
          <Readout label="가로 길이(= x)" tone="geometry">
            {fmtNum(px)}
          </Readout>
          <Readout label="내려간 길이" tone="gold">
            1
          </Readout>
          <Readout label="접선의 기울기" emphasis>
            <Tex>{`\\frac{1}{${fmtNum(px)}} = ${fmtNum(slope, { digits: 3 })}`}</Tex>
          </Readout>
        </>
      }
      controls={<Toggle label="y = eˣ와 거울 y = x 보기" checked={mirror} onChange={setMirror} tone="gold" />}
    >
      <Stage xMin={X0} xMax={X1} yMin={Y0} yMax={Y1} grid axes label={`y = ln x 그래프와 점 P에서의 접선, 기울기 ${fmtNum(slope, { digits: 3 })}`}>
        {mirror && (
          <>
            <Line from={[0, 0]} to={[1, 1]} tone="soft" weight={1.5} dashed opacity={0.8} />
            <FunctionPlot f={Math.exp} tone="faint" weight={2} dashed />
            {/* 거울에 비친 삼각형: y = eˣ 위의 P′에서 밑변(금색)은 늘 1, 높이(초록)는 x */}
            <Line from={[py - 1, 0]} to={[py, px]} tone="gold" weight={1.5} opacity={0.6} />
            <Segment from={[py - 1, 0]} to={[py, 0]} tone="gold" weight={4} dashed opacity={0.7} />
            <Segment from={[py, 0]} to={[py, px]} tone="geometry" weight={3} dashed opacity={0.7} />
            <Point x={py} y={px} tone="faint" radius={4} />
            <Label x={py} y={px} place="nw" tone="soft">
              P′
            </Label>
          </>
        )}
        <FunctionPlot f={(x) => (x > 0 ? Math.log(x) : NaN)} domain={[0.02, X1]} />
        <Line from={[px, py]} to={[0, yInt]} tone="gold" weight={2} />
        {/* P에서 y축까지 가로(초록), 그동안 접선이 내려간 1(금색) */}
        <Segment from={[0, py]} to={[px, py]} tone="geometry" weight={4} dashed />
        <Segment from={[0, py]} to={[0, yInt]} tone="gold" weight={6} />
        <Point x={0} y={yInt} tone="gold" radius={5} />
        <Label x={0} y={py - 0.5} place="w" tone="gold" weight="bold">
          1
        </Label>
        <Label x={px / 2} y={py} place="n" tone="geometry" weight="bold">
          {`x = ${fmtNum(px)}`}
        </Label>
        <Label x={px} y={py} place="se" tone="function" weight="bold">
          P
        </Label>
        <DragPoint
          x={px}
          y={py}
          label="곡선 위의 점 P"
          tone="function"
          constrain={onGraph((x) => Math.log(x), loX, hiX)}
          snap={[0.1, 0]}
          keyStep={0.1}
          aria={{ now: px, min: loX, max: hiX }}
          valueText={() => `P의 x좌표 ${fmtNum(px)}, 접선의 기울기 ${fmtNum(slope, { digits: 3 })}`}
          bubble={() => `P(${fmtNum(px)}, ${f2(py)})`}
          onChange={([x]) => setPx(x)}
        />
      </Stage>
    </WidgetFrame>
  );
}
