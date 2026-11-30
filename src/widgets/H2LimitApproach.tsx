"use client";
/**
 * 확대할수록 다가가는 점(고2 미적분I, 함수의 극한).
 * x = a 양쪽에서 두 점(왼쪽 초록, 오른쪽 보라)이 거리 h만큼 떨어져 그래프 위에 있다. h를 줄이면 두 점이 a로 다가가고,
 * 확대 배율을 올리면 그 근처를 크게 본다. 두 점의 높이(함숫값)가 다가가는 곳(주황)이 극한값이다.
 * plug를 켜면 x = a 자리에 '구멍 메우기 점'을 올리고 내려 극한값을 직접 찍어 볼 수 있다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "확대할수록 다가가는 점",
  description: "x = a의 양쪽에서 두 점을 a로 다가가게 하고, 확대해서 두 점의 높이가 어디로 모이는지 봐요.",
  strand: "function",
  lab: true,
};

/** 미리 정한 함수들. a = 다가갈 x, L = 극한값(없으면 null), fa = 함숫값(없으면 null) */
type Preset = {
  tex: string;
  a: number;
  left: (x: number) => number;
  right: (x: number) => number;
  L: number | null;
  /** 왼쪽·오른쪽에서 다가가는 값 */
  Lm: number;
  Lp: number;
  fa: number | null;
  /** 보는 창의 가운데 y */
  cy: number;
  /** 값이 한없이 커지는 함수 */
  blowUp?: boolean;
};

const PRESETS: Record<string, Preset> = {
  // (x² − 1)/(x − 1): x = 1에 구멍, 극한 2
  hole: { tex: "f(x) = \\frac{x^2 - 1}{x - 1}", a: 1, left: (x) => x + 1, right: (x) => x + 1, L: 2, Lm: 2, Lp: 2, fa: null, cy: 2 },
  // (x² + x − 6)/(x − 2): x = 2에 구멍, 극한 5
  hole5: { tex: "f(x) = \\frac{x^2 + x - 6}{x - 2}", a: 2, left: (x) => x + 3, right: (x) => x + 3, L: 5, Lm: 5, Lp: 5, fa: null, cy: 5 },
  // (x² − 4)/(x − 2): 극한 4
  hole4: { tex: "f(x) = \\frac{x^2 - 4}{x - 2}", a: 2, left: (x) => x + 2, right: (x) => x + 2, L: 4, Lm: 4, Lp: 4, fa: null, cy: 4 },
  // x + 1 (x ≠ 1), f(1) = 3: 극한 2, 함숫값 3
  moved: { tex: "f(x) = \\begin{cases} x + 1 & (x \\ne 1) \\\\ 3 & (x = 1) \\end{cases}", a: 1, left: (x) => x + 1, right: (x) => x + 1, L: 2, Lm: 2, Lp: 2, fa: 3, cy: 2 },
  // x + 1 (x < 1), x − 1 (x ≥ 1): 왼쪽 2, 오른쪽 0
  jump: { tex: "f(x) = \\begin{cases} x + 1 & (x < 1) \\\\ x - 1 & (x \\ge 1) \\end{cases}", a: 1, left: (x) => x + 1, right: (x) => x - 1, L: null, Lm: 2, Lp: 0, fa: 0, cy: 1 },
  // x² : 극한 4 = 함숫값
  square: { tex: "f(x) = x^2", a: 2, left: (x) => x * x, right: (x) => x * x, L: 4, Lm: 4, Lp: 4, fa: 4, cy: 4 },
  // 1/x² : x → 0에서 한없이 커진다
  blow: { tex: "f(x) = \\frac{1}{x^2}", a: 0, left: (x) => 1 / (x * x), right: (x) => 1 / (x * x), L: null, Lm: Infinity, Lp: Infinity, fa: null, cy: 2.5, blowUp: true },
};

/** 다가가기 단계: a까지의 거리 h */
const HS = [1, 0.5, 0.1, 0.01, 0.001];
const ZOOMS = [1, 10, 100, 1000];
/** 이 거리까지 다가가면 극한값(주황)을 보여 준다 */
const REVEAL_H = 0.01;

/**
 * params
 * - fn: "hole" | "hole5" | "hole4" | "moved" | "jump" | "square" | "blow". 기본 "hole"
 * - side: "both" | "left" | "right". 기본 "both"
 * - step: 처음 다가가기 단계(0~4, h = 1, 0.5, 0.1, 0.01, 0.001). 기본 0
 * - zoom: 확대 버튼을 보일지. 기본 true
 * - showLimit: 극한값(주황 점선과 값)을 알려 줄지. 기본 true.
 *   켜져 있어도 두 점이 거리 0.01까지 한 번 다가가기 전에는 가려 둔다(답을 미리 보여 주지 않게).
 * - plug: 구멍 메우기 점(슬라이더로 높이 조절). 기본 false
 * - plugY: 메우기 점의 처음 높이. plugRange: [최소, 최대, 간격]. 기본 [L − 3, L + 3, 0.5]
 * - showFormula: 식을 보일지. 기본 true
 *
 * onState: { fn, a, h, zoom, yl, yr, plugY, L }
 *   yl = f(a − h), yr = f(a + h)(소수 넷째 자리까지), plugY = 메우기 점 높이(plug가 꺼져 있으면 null)
 */
type Params = {
  fn?: string;
  side?: string;
  step?: number;
  zoom?: boolean;
  showLimit?: boolean;
  plug?: boolean;
  plugY?: number;
  plugRange?: number[];
  showFormula?: boolean;
};

export interface H2LimitApproachState {
  fn: string;
  a: number;
  h: number;
  zoom: number;
  yl: number | null;
  yr: number | null;
  plugY: number | null;
  L: number | null;
}

const r4 = (v: number) => (Number.isFinite(v) ? cleanFloat(Math.round(v * 1e4) / 1e4) : v);

export default function H2LimitApproach({ params, onState }: WidgetProps<Params, H2LimitApproachState>) {
  const r = withDefaults(params, {
    fn: "hole" as string,
    side: "both" as string,
    step: 0,
    zoom: true,
    showLimit: true,
    plug: false,
    plugY: undefined as number | undefined,
    plugRange: undefined as number[] | undefined,
    showFormula: true,
  });
  const fnKey = PRESETS[r.fn] ? r.fn : "hole";
  const P = PRESETS[fnKey];
  const left = r.side !== "right";
  const right = r.side !== "left";

  const [si, setSi] = useState(() => clamp(Math.round(r.step), 0, HS.length - 1));
  const [zi, setZi] = useState(0);
  // 극한값은 충분히 다가간 적이 있어야(거리 0.01 이하) 보여 준다
  const [seen, setSeen] = useState(() => HS[clamp(Math.round(r.step), 0, HS.length - 1)] <= REVEAL_H);
  const moveTo = (v: number) => {
    const i = clamp(Math.round(v), 0, HS.length - 1);
    setSi(i);
    if (HS[i] <= REVEAL_H) setSeen(true);
  };
  const limitOn = r.showLimit && seen;
  const base = P.L ?? P.cy;
  const pr = r.plugRange && r.plugRange.length === 3 && r.plugRange[1] > r.plugRange[0] && r.plugRange[2] > 0 ? r.plugRange : [base - 3, base + 3, 0.5];
  const [plugY, setPlugY] = useState(() => clamp(roundTo(r.plugY ?? pr[0], pr[2], pr[0]), pr[0], pr[1]));

  const h = HS[si];
  const Z = ZOOMS[zi];
  const a = P.a;
  const xl = cleanFloat(a - h);
  const xr = cleanFloat(a + h);
  const yl = P.left(xl);
  const yr = P.right(xr);

  useReportState(onState, {
    fn: fnKey,
    a,
    h,
    zoom: Z,
    yl: left ? r4(yl) : null,
    yr: right ? r4(yr) : null,
    plugY: r.plug ? cleanFloat(plugY) : null,
    L: P.L,
  });

  // 보는 창: (a, cy)를 가운데로, 확대 배율만큼 좁힌다
  const hw = 2.5 / Z;
  const hy = 2.5 / Z;
  const cy = r.plug && Z === 1 ? base : P.cy;
  const view = { xMin: a - hw, xMax: a + hw, yMin: cy - hy, yMax: cy + hy };

  const showAxes = Z === 1 && a - hw < 0 && a + hw > 0;

  const f = (x: number) => {
    if (Math.abs(x - a) < 1e-12) return NaN;
    return x < a ? P.left(x) : P.right(x);
  };
  const fmtY = (v: number) => (Number.isFinite(v) ? fmtNum(v, { digits: v > 1000 ? 0 : 4 }) : "끝없이 커짐");
  const fmtX = (v: number) => fmtNum(v, { digits: 4 });

  return (
    <WidgetFrame
      hint={`'다가가기'를 오른쪽으로 옮겨 두 점을 세로 점선 x = ${fmtNum(a)}에 가까이 보내 보세요. 확대 버튼으로 크게 볼 수 있어요`}
      readout={
        <>
          {r.showFormula && (
            <Readout tone="function">
              <Tex>{P.tex}</Tex>
            </Readout>
          )}
          {left && (
            <Readout label={<>왼쪽 점(초록) <Tex>{`x = ${fmtX(xl).replace("−", "-")}`}</Tex></>} tone="geometry" emphasis>
              높이 {fmtY(yl)}
            </Readout>
          )}
          {right && (
            <Readout label={<>오른쪽 점(보라) <Tex>{`x = ${fmtX(xr).replace("−", "-")}`}</Tex></>} tone="algebra" emphasis>
              높이 {fmtY(yr)}
            </Readout>
          )}
          {r.showLimit && (
            <Readout label="두 점의 높이가 모이는 곳(주황)" tone="gold">
              {!limitOn ? (
                <span className="font-normal text-ink-soft">더 다가가면 보여요</span>
              ) : P.L != null ? (
                fmtNum(P.L)
              ) : P.blowUp ? (
                "없어요: 한없이 커져요"
              ) : (
                `없어요: 왼쪽 ${fmtNum(P.Lm)}, 오른쪽 ${fmtNum(P.Lp)}`
              )}
            </Readout>
          )}
          {r.plug && (
            <Readout label="메우기 점(주황 ●)의 높이" tone="gold">
              {fmtNum(plugY)}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider
            label="다가가기"
            value={si}
            onChange={moveTo}
            min={0}
            max={HS.length - 1}
            step={1}
            format={(v) => `x = ${fmtNum(a)}까지 거리 ${fmtNum(HS[Math.round(v)] ?? 1, { digits: 3 })}`}
            valueText={(v) => `x = ${fmtNum(a)}까지 거리 ${fmtNum(HS[Math.round(v)] ?? 1, { digits: 3 })}`}
            tone="function"
          />
          {r.zoom && (
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-sm text-ink-soft">확대</span>
              <Segmented
                label="확대 배율"
                value={String(Z)}
                onChange={(v) => setZi(Math.max(0, ZOOMS.indexOf(Number(v))))}
                options={ZOOMS.map((z) => ({ value: String(z), label: `×${z}` }))}
              />
            </div>
          )}
          {r.plug && (
            <Slider
              label="메우기 점의 높이"
              value={plugY}
              onChange={setPlugY}
              min={pr[0]}
              max={pr[1]}
              step={pr[2]}
              tone="gold"
            />
          )}
        </>
      }
    >
      <Stage
        {...view}
        aspect={0.62}
        grid
        axes={showAxes}
        label={`${P.tex.replace(/\\/g, "")}의 그래프와 x = ${a}의 양쪽에서 다가가는 두 점`}
      >
        <Guides a={a} L={limitOn ? P.L : null} onAxis={showAxes && a === 0} />
        <FunctionPlot f={f} domain={[view.xMin, a]} />
        <FunctionPlot f={f} domain={[a, view.xMax]} />
        {/* x = a 자리: 구멍과 함숫값 */}
        {Number.isFinite(P.Lm) && <Point x={a} y={P.Lm} hollow tone="function" />}
        {Number.isFinite(P.Lp) && P.Lp !== P.Lm && <Point x={a} y={P.Lp} hollow tone="function" />}
        {P.fa != null && P.fa !== P.L && <Point x={a} y={P.fa} tone="ink" />}
        {left && <Walker x={xl} y={yl} tone="geometry" name="왼쪽" />}
        {right && <Walker x={xr} y={yr} tone="algebra" name="오른쪽" />}
        {r.plug && <PlugPoint x={a} y={plugY} />}
      </Stage>
    </WidgetFrame>
  );
}

/** x = a 세로 점선과 y = L 가로 점선(주황) */
function Guides({ a, L, onAxis }: { a: number; L: number | null; onAxis: boolean }) {
  const s = useStage();
  return (
    <>
      <Segment from={[a, s.yMin]} to={[a, s.yMax]} tone="faint" weight={1.5} dashed />
      {/* x = a가 y축과 겹치면 축 이름 y와 글자가 겹치므로 쓰지 않는다(y축이 곧 x = 0) */}
      {!onAxis && <Label x={a} y={s.yMax} place="se" tone="soft" size={12}>{`x = ${fmtNum(a)}`}</Label>}
      {L != null && L >= s.yMin && L <= s.yMax && (
        <>
          <Segment from={[s.xMin, L]} to={[s.xMax, L]} tone="gold" weight={1.5} dashed />
          <Label x={s.xMin} y={L} place="ne" tone="gold" size={12}>{`y = ${fmtNum(L)}`}</Label>
        </>
      )}
    </>
  );
}

/** 구멍 메우기 점(주황). 창 밖이면 위·아래 가장자리에 ▲·▼로 방향만 알린다 */
function PlugPoint({ x, y }: { x: number; y: number }) {
  const s = useStage();
  if (y > s.yMax || y < s.yMin) {
    const up = y > s.yMax;
    return (
      <Label x={x} y={up ? s.yMax : s.yMin} place={up ? "s" : "n"} tone="gold" size={16} weight="bold">
        {up ? "▲" : "▼"}
      </Label>
    );
  }
  return <Point x={x} y={y} tone="gold" />;
}

/** 그래프 위의 점. 창 밖(위)으로 나가면 위쪽 가장자리에 ▲ 표시 */
function Walker({ x, y, tone, name }: { x: number; y: number; tone: "geometry" | "algebra"; name: string }) {
  const s = useStage();
  if (x < s.xMin || x > s.xMax) return null;
  if (y > s.yMax) {
    return (
      <Label x={x} y={s.yMax} place="s" tone={tone} size={16} weight="bold">
        ▲
      </Label>
    );
  }
  if (y < s.yMin) return null;
  return (
    <>
      <Segment from={[x, s.yMin]} to={[x, y]} tone={tone} weight={2} dashed opacity={0.7} />
      <Point x={x} y={y} tone={tone} />
      <Label x={x} y={y} place={name === "왼쪽" ? "nw" : "se"} tone={tone} size={12}>
        {name}
      </Label>
    </>
  );
}
