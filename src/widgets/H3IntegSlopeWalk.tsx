"use client";
/**
 * 기울기 지도 따라 걷기(고3 여러 가지 함수의 적분).
 * 그림 언어: 파란 짧은 선 = 그 자리의 기울기 f(x)(표지판), 초록 곡선 = 표지판을 따라 걸은 길 y = F(x) + C, 주황 = 적분상수 C.
 * 기울기가 x에만 달려 있어서 같은 세로줄의 표지판은 모두 같다. 그래서 길을 위아래로 옮겨도(C) 여전히 표지판을 따른다.
 * 후보 모드(cands)에서는 길의 후보를 바꿔 보며, 곡선 위 표지판이 곡선에 딱 붙는지(접하는지) 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  roundTo,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "기울기 지도 따라 걷기",
  description: "자리마다 기울기 표지판이 있어요. 표지판을 따라 걷는 길(부정적분)을 찾고, 위아래로 옮겨 적분상수 C를 느껴 봐요.",
  strand: "function",
  lab: true,
};

type FnKey = "exp" | "exp2" | "recip" | "cos" | "sin" | "sec2";

const LN2 = Math.log(2);

/** 기울기 함수(표지판) */
const FNS: Record<FnKey, { f: (x: number) => number; tex: string; view: number[]; anchor: number; curve: string }> = {
  exp: { f: (x) => Math.exp(x), tex: "e^{x}", view: [-3, 2.5, -1.5, 5], anchor: 0, curve: "ex" },
  exp2: { f: (x) => Math.pow(2, x), tex: "2^{x}", view: [-3, 2.5, -1.5, 5], anchor: 0, curve: "2xln" },
  recip: { f: (x) => (x === 0 ? NaN : 1 / x), tex: "\\frac{1}{x}", view: [-4, 4, -3, 3], anchor: 1, curve: "lnabs" },
  cos: { f: (x) => Math.cos(x), tex: "\\cos x", view: [-3.6, 3.6, -2.6, 2.6], anchor: 0, curve: "sin" },
  sin: { f: (x) => Math.sin(x), tex: "\\sin x", view: [-3.6, 3.6, -2.6, 2.6], anchor: 0, curve: "negcos" },
  sec2: { f: (x) => (Math.abs(Math.cos(x)) < 1e-9 ? NaN : 1 / (Math.cos(x) * Math.cos(x))), tex: "\\sec^{2} x", view: [-1.5, 1.5, -3, 3], anchor: 0, curve: "tan" },
};

/** 길의 후보 F */
const CURVES: Record<string, { F: (x: number) => number; tex: string; say: string }> = {
  ex: { F: (x) => Math.exp(x), tex: "e^{x}", say: "e^x" },
  xex: { F: (x) => x * Math.exp(x - 1), tex: "xe^{x-1}", say: "x e^(x-1)" },
  "2x": { F: (x) => Math.pow(2, x), tex: "2^{x}", say: "2^x" },
  "2xln": { F: (x) => Math.pow(2, x) / LN2, tex: "\\frac{2^{x}}{\\ln 2}", say: "2^x / ln 2" },
  "2xmul": { F: (x) => Math.pow(2, x) * LN2, tex: "2^{x}\\ln 2", say: "2^x ln 2" },
  lnabs: { F: (x) => (x === 0 ? NaN : Math.log(Math.abs(x))), tex: "\\ln|x|", say: "ln |x|" },
  lnx: { F: (x) => (x > 0 ? Math.log(x) : NaN), tex: "\\ln x", say: "ln x" },
  negrecip2: { F: (x) => (x === 0 ? NaN : -1 / (x * x)), tex: "-\\frac{1}{x^{2}}", say: "-1 / x^2" },
  sin: { F: (x) => Math.sin(x), tex: "\\sin x", say: "sin x" },
  cos: { F: (x) => Math.cos(x), tex: "\\cos x", say: "cos x" },
  negsin: { F: (x) => -Math.sin(x), tex: "-\\sin x", say: "-sin x" },
  negcos: { F: (x) => -Math.cos(x), tex: "-\\cos x", say: "-cos x" },
  tan: { F: (x) => (Math.abs(Math.cos(x)) < 1e-9 ? NaN : Math.tan(x)), tex: "\\tan x", say: "tan x" },
};

/**
 * params
 * - fn: 기울기 함수. "exp"(eˣ) | "exp2"(2ˣ) | "recip"(1/x) | "cos" | "sin" | "sec2". 기본 "exp"
 * - cands: 길 후보 키 목록(있으면 후보 고르기 모드). 예: ["cos", "negcos", "negsin"]
 * - cand: 처음 고른 후보(기본 cands[0], 후보 모드가 아니면 fn의 참 부정적분)
 * - c: 처음 C. 기본 0
 * - cRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5]
 * - target: [x, y] 지나야 할 점(주황 고리). 없으면 안 그림
 * - reveal: 길의 식 F(x)를 값 표시줄에 보일지. 기본 true (후보 모드는 늘 보임)
 * - view: [xMin, xMax, yMin, yMax]. 기본은 fn마다
 *
 * onState: { fn, cand, c, match, through, handleY }
 *   match = 고른 길이 화면 안의 모든 세로줄에서 표지판과 같은 기울기인지(미분하면 f인지)
 *   through = target이 있을 때 길 y = F(x) + C가 그 점을 지나는지(없으면 false)
 */
type Params = {
  fn?: string;
  cands?: string[];
  cand?: string;
  c?: number;
  cRange?: number[];
  target?: number[];
  reveal?: boolean;
  view?: number[];
};

export interface H3IntegSlopeWalkState {
  fn: string;
  cand: string;
  c: number;
  match: boolean;
  through: boolean;
  handleY: number;
}

const deriv = (F: (x: number) => number, x: number) => {
  const h = 1e-5;
  return (F(x + h) - F(x - h)) / (2 * h);
};

/** 세로줄 x에서 후보 F가 표지판 f와 같은 기울기인지. f가 있는데 F가 없으면(길이 끊김) 아님 */
const agreesAt = (F: (x: number) => number, f: (x: number) => number, x: number) => {
  const fx = f(x);
  if (!Number.isFinite(fx)) return true; // 표지판이 없는 줄은 따지지 않는다
  const Fx = F(x);
  if (!Number.isFinite(Fx)) return false;
  const d = deriv(F, x);
  return Math.abs(d - fx) < 1e-3 * (1 + Math.abs(fx));
};

/** 배경 기울기 표지판(옅게) */
function SlopeField({ f, step }: { f: (x: number) => number; step: number }) {
  const s = useStage();
  const segs: string[] = [];
  const L = 7; // 반길이 px
  for (let x = Math.ceil(s.xMin / step) * step; x <= s.xMax + 1e-9; x += step) {
    const fx = f(cleanFloat(x));
    if (!Number.isFinite(fx)) continue;
    const dx = s.unitX, dy = -fx * s.unitY;
    const n = Math.hypot(dx, dy);
    const ux = (dx / n) * L, uy = (dy / n) * L;
    for (let y = Math.ceil(s.yMin / step) * step; y <= s.yMax + 1e-9; y += step) {
      const [px, py] = s.toSvg([x, y]);
      segs.push(`M${(px - ux).toFixed(1)},${(py - uy).toFixed(1)}L${(px + ux).toFixed(1)},${(py + uy).toFixed(1)}`);
    }
  }
  return <path d={segs.join("")} className={tone("function").stroke} strokeWidth={1.6} strokeLinecap="round" opacity={0.38} fill="none" clipPath={`url(#${s.clipId})`} pointerEvents="none" />;
}

/** 길 위 표지판(진하게): 곡선에 딱 붙으면 길이 표지판을 따르는 것 */
function OnPathSigns({ f, y, step }: { f: (x: number) => number; y: (x: number) => number; step: number }) {
  const s = useStage();
  const segs: string[] = [];
  const L = 13;
  for (let x = Math.ceil(s.xMin / step) * step; x <= s.xMax + 1e-9; x += step) {
    const cx = cleanFloat(x);
    const fx = f(cx), yx = y(cx);
    if (!Number.isFinite(fx) || !Number.isFinite(yx) || yx < s.yMin || yx > s.yMax) continue;
    const dx = s.unitX, dy = -fx * s.unitY;
    const n = Math.hypot(dx, dy);
    const ux = (dx / n) * L, uy = (dy / n) * L;
    const [px, py] = s.toSvg([cx, yx]);
    segs.push(`M${(px - ux).toFixed(1)},${(py - uy).toFixed(1)}L${(px + ux).toFixed(1)},${(py + uy).toFixed(1)}`);
  }
  return <path d={segs.join("")} className={tone("function").stroke} strokeWidth={3.2} strokeLinecap="round" fill="none" clipPath={`url(#${s.clipId})`} pointerEvents="none" />;
}

export default function H3IntegSlopeWalk({ params, onState }: WidgetProps<Params, H3IntegSlopeWalkState>) {
  const p = withDefaults(params, {
    fn: "exp" as string,
    cands: undefined as string[] | undefined,
    cand: undefined as string | undefined,
    c: 0,
    cRange: [-3, 3, 0.5] as number[],
    target: undefined as number[] | undefined,
    reveal: true,
    view: undefined as number[] | undefined,
  });
  const fnKey: FnKey = (p.fn in FNS ? p.fn : "exp") as FnKey;
  const fn = FNS[fnKey];
  const cands = (p.cands ?? []).filter((k) => k in CURVES);
  const guessMode = cands.length > 0;
  const [cMin, cMax, cStep] = p.cRange.length === 3 ? p.cRange : [-3, 3, 0.5];
  const v = p.view && p.view.length === 4 ? p.view : fn.view;
  const [xMin, xMax, yMin, yMax] = v;

  const [cand, setCand] = useState<string>(() => (guessMode ? (p.cand && cands.includes(p.cand) ? p.cand : cands[0]) : fn.curve));
  const [c, setC] = useState(() => clamp(roundTo(p.c, cStep), cMin, cMax));

  const curve = CURVES[cand] ?? CURVES[fn.curve];
  const F = curve.F;
  const y = (x: number) => F(x) + c;

  // 화면 안의 세로줄마다 기울기 비교(0.25 간격)
  let match = true;
  for (let x = Math.ceil(xMin * 4) / 4; x <= xMax + 1e-9; x += 0.25) {
    if (!agreesAt(F, fn.f, cleanFloat(x))) {
      match = false;
      break;
    }
  }
  const tgt = p.target && p.target.length === 2 ? p.target : null;
  const through = !!tgt && Math.abs(y(tgt[0]) - tgt[1]) < 1e-6;

  // 손잡이: x = anchor 세로줄 위
  const ax = Number.isFinite(F(fn.anchor)) ? fn.anchor : 1;
  const Fa = F(ax);
  const handleY = cleanFloat(Fa + c);
  const setFromHandle = (yy: number) => setC(clamp(cleanFloat(roundTo(yy - Fa, cStep)), cMin, cMax));

  useReportState(onState, { fn: fnKey, cand, c, match, through, handleY });

  const cTex = c === 0 ? "" : c > 0 ? ` + ${fmtNum(c)}` : ` - ${fmtNum(-c)}`;
  const pathTone = guessMode && !match ? "bad" : "geometry";
  const showF = guessMode || p.reveal;

  return (
    <WidgetFrame
      hint={guessMode ? "길 후보를 바꿔 보고, 주황 손잡이를 위아래로 끌어 보세요" : "주황 손잡이(●)를 위아래로 끌어 길을 옮겨 보세요"}
      readout={
        <>
          <Readout label="기울기 표지판" tone="function">
            <Tex>{`f(x) = ${fn.tex}`}</Tex>
          </Readout>
          <Readout label="초록 길" tone={pathTone}>
            {showF ? <Tex>{`y = ${curve.tex}${cTex}`}</Tex> : <span>C = {fmtNum(c)}</span>}
          </Readout>
          {guessMode && (
            <Readout tone={match ? "good" : "bad"} emphasis>
              {match ? "길 위 표지판이 모두 곡선에 딱 붙어요" : "표지판과 길의 기울기가 어긋나요"}
            </Readout>
          )}
          {tgt && through && (
            <Readout tone="gold" emphasis>
              주황 고리를 지나요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {guessMode && (
            <Segmented
              label="길 후보"
              value={cand}
              onChange={setCand}
              tone="geometry"
              options={cands.map((k) => ({ value: k, label: <Tex>{`y = ${CURVES[k].tex}`}</Tex>, ariaLabel: CURVES[k].say }))}
            />
          )}
          <Slider
            label={<Tex>C</Tex>}
            ariaLabel="C"
            value={c}
            onChange={(val) => setC(clamp(cleanFloat(roundTo(val, cStep)), cMin, cMax))}
            min={cMin}
            max={cMax}
            step={cStep}
            format={(val) => fmtNum(val)}
            tone="gold"
          />
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`기울기가 f(x) = ${fn.tex}인 표지판 지도와 그 위의 길`}>
        <SlopeField f={fn.f} step={0.5} />
        <FunctionPlot f={y} tone={pathTone} weight={3} />
        <OnPathSigns f={fn.f} y={y} step={0.5} />
        {tgt && <TargetRing x={tgt[0]} y={tgt[1]} />}
        {Number.isFinite(handleY) && handleY >= yMin && handleY <= yMax && (
          <Label x={ax} y={handleY} place="nw" gap={16}>
            {`C = ${fmtNum(c)}`}
          </Label>
        )}
        <DragPoint
          x={ax}
          y={Number.isFinite(handleY) ? clamp(handleY, yMin, yMax) : 0}
          onChange={([, yy]) => setFromHandle(yy)}
          snap={(q) => [ax, cleanFloat(Fa + clamp(roundTo(q[1] - Fa, cStep), cMin, cMax))]}
          keyStep={cStep}
          tone="gold"
          label="길을 옮기는 손잡이"
          valueText={() => `C = ${fmtNum(c)}`}
        />
      </Stage>
    </WidgetFrame>
  );
}

function TargetRing({ x, y }: { x: number; y: number }) {
  const s = useStage();
  const [px, py] = s.toSvg([x, y]);
  return (
    <g pointerEvents="none">
      <circle cx={px} cy={py} r={11} fill="none" className={tone("gold").stroke} strokeWidth={3} />
      <Point x={x} y={y} tone="gold" radius={3} />
      <Label x={x} y={y} place="se">
        {`(${fmtNum(x)}, ${fmtNum(y)})`}
      </Label>
    </g>
  );
}
