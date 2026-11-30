"use client";
/**
 * 늘림 배율 막대(고3 미적분II 합성함수의 미분법).
 * 그림 언어: 미분계수 = "아주 작은 흔들림이 기계를 지나면 몇 배로 늘어나는가(늘림 배율)".
 * 주황 막대 = x의 작은 변화 h(Δx), 파랑 막대 = 속 기계 g를 지난 변화 Δu, 보라 막대 = 겉 기계 f를 지난 변화 Δy.
 * 파랑 막대에는 주황 막대 길이마다, 보라 막대에는 파랑 막대 길이마다 눈금이 있어서
 * "보라 = 파랑 몇 개, 파랑 = 주황 몇 개"를 눈으로 세면 배율이 곱해지는 것이 보인다.
 * mode "single"이면 기계 하나(주황 → 보라)만 보인다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stage, Tex, WidgetFrame, arrowHead, clamp, cleanFloat, fmtNum, roundTo, texFrac, tone as toneOf, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "늘림 배율 막대",
  description: "x를 조금(h) 움직이면 기계를 지날 때마다 그 흔들림이 몇 배로 늘어나는지 막대로 비교해요. 기계 두 대를 이으면 배율이 곱해져요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "chain"(기계 두 대: x → g → u → f → y) | "single"(기계 하나: x → f → y). 기본 "chain"
 * - inner: 속 기계 g의 이름(아래 FNS 키). 기본 "x2"
 * - outer: 겉 기계 f의 이름. 기본 "x3"  (single이면 이것만 쓴다)
 * - x: 처음 x. 기본 1
 * - xRange: [최소, 최대, 간격]. 기본 [-2, 2, 0.5]
 * - hIndex: 처음 h의 번호(H_LIST: 1, 0.5, 0.1, 0.01, 0.001). 기본 0
 * - lockH: h 슬라이더를 숨길지. 기본 false
 *
 * onState: { mode, x, h, u, y, du, dy, r1, r2, r, d1, d2, d }
 *   r1 = Δu/Δx, r2 = Δy/Δu, r = Δy/Δx (지금 h로 잰 배율). d1 = g′(x), d2 = f′(u), d = 전체 미분계수(h → 0).
 *   single 모드에서는 u = x, r1 = d1 = 1.
 */
type Params = { mode?: string; inner?: string; outer?: string; x?: number; xRange?: number[]; hIndex?: number; lockH?: boolean };

export interface H3DiffMethodStretchChainState {
  mode: string;
  x: number;
  h: number;
  u: number;
  y: number;
  du: number;
  dy: number;
  r1: number;
  r2: number;
  r: number;
  d1: number;
  d2: number;
  d: number;
}

type Fn = { f: (v: number) => number; d: (v: number) => number; tex: (v: string) => string; dtex: (v: string) => string };
const FNS: Record<string, Fn> = {
  x2: { f: (v) => v * v, d: (v) => 2 * v, tex: (v) => `${v}^{2}`, dtex: (v) => `2${v}` },
  x3: { f: (v) => v ** 3, d: (v) => 3 * v * v, tex: (v) => `${v}^{3}`, dtex: (v) => `3${v}^{2}` },
  x5: { f: (v) => v ** 5, d: (v) => 5 * v ** 4, tex: (v) => `${v}^{5}`, dtex: (v) => `5${v}^{4}` },
  "2x+1": { f: (v) => 2 * v + 1, d: () => 2, tex: (v) => `2${v}+1`, dtex: () => `2` },
  "2x": { f: (v) => 2 * v, d: () => 2, tex: (v) => `2${v}`, dtex: () => `2` },
  "3x": { f: (v) => 3 * v, d: () => 3, tex: (v) => `3${v}`, dtex: () => `3` },
  "x2+1": { f: (v) => v * v + 1, d: (v) => 2 * v, tex: (v) => `${v}^{2}+1`, dtex: (v) => `2${v}` },
  sin: { f: Math.sin, d: Math.cos, tex: (v) => `\\sin ${v}`, dtex: (v) => `\\cos ${v}` },
  exp: { f: Math.exp, d: Math.exp, tex: (v) => `e^{${v}}`, dtex: (v) => `e^{${v}}` },
};
const H_LIST = [1, 0.5, 0.1, 0.01, 0.001];

const ORANGE = "number";
const BLUE = "function";
const PURPLE = "algebra";

/** 배율 표시: 소수 둘째 자리까지, 정확한 값은 분수로 */
const fmtR = (v: number) => (Number.isFinite(v) ? fmtNum(v, { digits: Math.abs(v) < 10 ? 3 : 2 }) : "—");

function Bars({ rows }: { rows: { name: string; tex: string; len: number; sign: number; tone: string; ticks: { every: number; tone: string }[] }[] }) {
  const s = useStage();
  const left = s.plot.left + 46;
  const avail = Math.max(60, s.plot.right - left - 14);
  const longest = Math.max(1, ...rows.map((r) => r.len));
  const unit = Math.min(70, avail / longest);
  const rowH = s.plot.height / rows.length;
  return (
    <g>
      {rows.map((r, i) => {
        const t = toneOf(r.tone as never);
        const cy = s.plot.top + rowH * (i + 0.5);
        const w = Math.max(1.5, r.len * unit);
        const bh = 16;
        const tip = r.sign >= 0 ? left + w : left;
        return (
          <g key={r.name}>
            <text x={s.plot.left + 2} y={cy + 5} className={`${t.fill} text-[14px] font-semibold`}>
              {r.name}
            </text>
            <rect x={left} y={cy - bh / 2} width={w} height={bh} rx={3} className={`${t.fill}`} opacity={0.85} />
            {r.ticks.map((tk, k) => {
              const step = tk.every * unit;
              // 눈금이 촘촘해 셀 수 없으면 긋지 않는다(배율은 값 표시줄에 있다)
              if (!(step >= (k === 0 ? 9 : 6))) return null;
              const xs: number[] = [];
              for (let px = step; px < w - 0.5; px += step) xs.push(left + px);
              const tt = toneOf(tk.tone as never);
              return (
                <g key={k}>
                  {xs.map((px, j) => (
                    <line key={j} x1={px} x2={px} y1={cy - bh / 2 - (k === 0 ? 5 : 1)} y2={cy + bh / 2 + (k === 0 ? 5 : 1)} className={k === 0 ? tt.stroke : "stroke-surface"} strokeWidth={k === 0 ? 2.5 : 1.5} />
                  ))}
                </g>
              );
            })}
            {r.len * unit > 8 && (
              <path d={arrowHead([r.sign >= 0 ? tip + 9 : tip - 9, cy], r.sign >= 0 ? 1 : -1, 0, 9)} className={t.fill} />
            )}
          </g>
        );
      })}
    </g>
  );
}

export default function H3DiffMethodStretchChain({ params, onState }: WidgetProps<Params, H3DiffMethodStretchChainState>) {
  const p = withDefaults(params, {
    mode: "chain" as string,
    inner: "x2" as string,
    outer: "x3" as string,
    x: 1,
    xRange: [-2, 2, 0.5] as number[],
    hIndex: 0,
    lockH: false,
  });
  const single = p.mode === "single";
  const G = single ? null : FNS[p.inner] ?? FNS.x2;
  const F = FNS[p.outer] ?? FNS.x3;
  const [lo, hi, st] = p.xRange.length === 3 && p.xRange[1] > p.xRange[0] && p.xRange[2] > 0 ? p.xRange : [-2, 2, 0.5];

  const [x, setX] = useState(() => clamp(roundTo(p.x, st, lo), lo, hi));
  const [hi_, setHi] = useState(() => clamp(Math.round(p.hIndex), 0, H_LIST.length - 1));
  const h = H_LIST[hi_];

  const g = G ? G.f : (v: number) => v;
  const u = cleanFloat(g(x));
  const u2 = g(x + h);
  const du = u2 - u;
  const y = cleanFloat(F.f(u));
  const dy = F.f(u2) - F.f(u);
  const r1 = du / h;
  const r2 = du === 0 ? F.d(u) : dy / du;
  const r = dy / h;
  const d1 = cleanFloat(G ? G.d(x) : 1);
  const d2 = cleanFloat(F.d(u));
  const d = cleanFloat(d1 * d2);

  const rr = (v: number) => cleanFloat(Math.round(v * 1e9) / 1e9);
  useReportState(onState, { mode: single ? "single" : "chain", x, h, u: rr(u), y: rr(y), du: rr(du), dy: rr(dy), r1: rr(r1), r2: rr(r2), r: rr(r), d1, d2, d });

  const xTex = texFrac(x);
  const chip = "inline-flex min-h-9 items-center justify-center rounded-full px-3 text-sm font-semibold";
  const box = "flex min-h-12 flex-col items-center justify-center rounded-card border-2 px-3 py-1 text-center";
  const tB = toneOf(BLUE), tP = toneOf(PURPLE), tO = toneOf(ORANGE);
  const smallest = hi_ === H_LIST.length - 1;

  const rows = single
    ? [
        { name: "Δx", tex: "\\Delta x", len: 1, sign: 1, tone: ORANGE, ticks: [] },
        { name: "Δy", tex: "\\Delta y", len: Math.abs(r), sign: Math.sign(r), tone: PURPLE, ticks: [{ every: 1, tone: ORANGE }] },
      ]
    : [
        { name: "Δx", tex: "\\Delta x", len: 1, sign: 1, tone: ORANGE, ticks: [] },
        { name: "Δu", tex: "\\Delta u", len: Math.abs(r1), sign: Math.sign(r1), tone: BLUE, ticks: [{ every: 1, tone: ORANGE }] },
        { name: "Δy", tex: "\\Delta y", len: Math.abs(r), sign: Math.sign(r), tone: PURPLE, ticks: [{ every: Math.abs(r1), tone: BLUE }, { every: 1, tone: ORANGE }] },
      ];

  return (
    <WidgetFrame
      hint={p.lockH ? "보라 막대에 파란 막대가 몇 개, 주황 막대가 몇 개 들어가나요?" : single ? "x를 옮기고, h를 점점 작게 해 보세요" : "h를 점점 작게 해 보세요. 보라 막대에 파란 막대가 몇 개 들어가나요?"}
      readout={
        <>
          {!single && (
            <Readout label="파랑 ÷ 주황" tone={BLUE}>
              <Tex>{`\\frac{\\Delta u}{\\Delta x} \\approx ${fmtR(r1).replace("−", "-")}`}</Tex>
            </Readout>
          )}
          {!single && (
            <Readout label="보라 ÷ 파랑" tone={PURPLE}>
              <Tex>{`\\frac{\\Delta y}{\\Delta u} \\approx ${fmtR(r2).replace("−", "-")}`}</Tex>
            </Readout>
          )}
          <Readout label={single ? "보라 ÷ 주황" : "보라 ÷ 주황 (전체)"} tone="ink">
            <Tex>{`\\frac{\\Delta y}{\\Delta x} \\approx ${fmtR(r).replace("−", "-")}`}</Tex>
          </Readout>
          {smallest && (
            <Readout label="h → 0" tone="gold" emphasis>
              <Tex>{single ? `f'(${xTex}) = ${texFrac(d)}` : `${texFrac(d2)} \\times ${texFrac(d1)} = ${texFrac(d)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label={<Tex>x</Tex>} ariaLabel="x" value={x} onChange={setX} min={lo} max={hi} step={st} format={(v) => fmtNum(v)} tone={ORANGE} />
          {!p.lockH && (
            <Slider
              label={<span>작은 변화 <Tex>h</Tex></span>}
              ariaLabel="작은 변화 h"
              value={hi_}
              onChange={(v) => setHi(Math.round(v))}
              min={0}
              max={H_LIST.length - 1}
              step={1}
              format={(v) => fmtNum(H_LIST[Math.round(v)], { digits: 3 })}
              valueText={(v) => `h = ${H_LIST[Math.round(v)]}`}
              tone={ORANGE}
            />
          )}
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-ink" aria-label="수가 기계를 지나는 길">
          <span className={`${chip} ${tO.bgSoft} ${tO.text}`}>
            <Tex>{`x = ${xTex}`}</Tex>
          </span>
          <span aria-hidden="true" className="text-ink-faint">→</span>
          {G && (
            <>
              <span className={`${box} ${tB.border} ${tB.bgSoft}`}>
                <span className={`text-xs font-semibold ${tB.text}`}>속 기계 g</span>
                <Tex>{`u = ${G.tex("x")}`}</Tex>
              </span>
              <span aria-hidden="true" className="text-ink-faint">→</span>
              <span className={`${chip} ${tB.bgSoft} ${tB.text}`}>
                <Tex>{`u = ${fmtNum(u, { digits: 3 }).replace("−", "-")}`}</Tex>
              </span>
              <span aria-hidden="true" className="text-ink-faint">→</span>
            </>
          )}
          <span className={`${box} ${tP.border} ${tP.bgSoft}`}>
            <span className={`text-xs font-semibold ${tP.text}`}>{G ? "겉 기계 f" : "기계 f"}</span>
            <Tex>{G ? `y = ${F.tex("u")}` : `y = ${F.tex("x")}`}</Tex>
          </span>
          <span aria-hidden="true" className="text-ink-faint">→</span>
          <span className={`${chip} ${tP.bgSoft} ${tP.text}`}>
            <Tex>{`y = ${fmtNum(y, { digits: 3 }).replace("−", "-")}`}</Tex>
          </span>
        </div>
        <Stage xMin={0} xMax={10} yMin={0} yMax={rows.length} height={single ? 104 : 150} label={`변화의 크기 막대: 주황 Δx = ${h}${G ? `, 파랑 Δu ≈ ${fmtR(du)}` : ""}, 보라 Δy ≈ ${fmtR(dy)}`}>
          <Bars rows={rows} />
        </Stage>
        {(r1 < 0 || r < 0) && <p className="text-center text-xs text-ink-soft">화살촉이 왼쪽이면 x가 늘 때 그 값은 줄어든다는 뜻(배율이 음수)이에요.</p>}
      </div>
    </WidgetFrame>
  );
}
