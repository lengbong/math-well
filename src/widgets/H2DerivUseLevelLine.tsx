"use client";
/**
 * 도함수의 활용(고2, 미적분Ⅰ). 그림 비유: "곡선 위에 가로선 자 대기"와 "범위 창문".
 * - level 모드: 파란 곡선 y = f(x)와 청록 가로선 y = k. 가로선 손잡이를 위아래로 끌면 만나는 점(●)의 수가 바뀐다.
 *   만나는 점의 수 = 방정식 f(x) = k의 서로 다른 실근의 수. 분홍 점선은 극댓값·극솟값 높이(개수가 바뀌는 문턱).
 *   from을 주면 x ≥ from인 부분만 보고, 곡선이 가로선 아래로 내려가는 곳이 있는지(부등식 f(x) ≥ k) 알려 준다.
 * - window 모드: x의 범위(청록 창문)를 두 손잡이로 정하면, 후보(양 끝 + 창문 안의 극값)의 막대를 비교해
 *   최댓값(주황 ▲)과 최솟값(분홍 ▼)을 보여 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";
import { polyDeriv, polyEval, polyRealRoots } from "@/widgets/H2DerivUseTangentRuler";

export const meta: WidgetMeta = {
  title: "가로선 자와 범위 창문",
  description: "가로선을 위아래로 옮기며 곡선과 만나는 점의 수(실근의 개수)를 세고, 범위 창문 안에서 최댓값·최솟값을 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - coeffs: f의 오름차순 계수. 기본 [0, -3, 0, 1] (y = x³ − 3x)
 * - mode: "level" | "window". 기본 "level"
 * - k: 처음 가로선 높이(level). 기본 0 / kStep: 가로선 간격. 기본 0.5
 * - from: x ≥ from인 부분만 본다(level, 부등식). 기본 없음
 * - lo, hi: 처음 범위(window). 기본 -2, 3 / step: 범위 손잡이 간격. 기본 0.5 / lock: ["lo", "hi"] 잠그기
 * - levels: 극댓값·극솟값 높이 점선(level). 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3, 3.5, -5, 5]
 *
 * onState
 * - level: { mode, k, count, roots, from, lowest, holds }  (from이 없으면 from·lowest·holds는 null)
 *     lowest: x ≥ from에서 f의 최솟값, holds: x ≥ from인 모든 x에서 f(x) ≥ k인가
 * - window: { mode, lo, hi, max, min, maxAt, minAt }
 */
type Params = {
  coeffs?: number[];
  mode?: string;
  k?: number;
  kStep?: number;
  from?: number;
  lo?: number;
  hi?: number;
  step?: number;
  lock?: boolean | string[];
  levels?: boolean;
  view?: number[];
};

export type H2DerivUseLevelLineState =
  | { mode: "level"; k: number; count: number; roots: number[]; from: number | null; lowest: number | null; holds: boolean | null }
  | { mode: "window"; lo: number; hi: number; max: number; min: number; maxAt: number[]; minAt: number[] };

const near = (u: number, v: number) => Math.abs(u - v) < 1e-9;

export default function H2DerivUseLevelLine({ params, onState }: WidgetProps<Params, H2DerivUseLevelLineState>) {
  const r = withDefaults(params, {
    coeffs: [0, -3, 0, 1] as number[],
    mode: "level" as string,
    k: 0,
    kStep: 0.5,
    from: undefined as number | undefined,
    lo: -2,
    hi: 3,
    step: 0.5,
    lock: false as boolean | string[],
    levels: true,
    view: [-3, 3.5, -5, 5] as number[],
  });
  const coeffs = r.coeffs.length ? r.coeffs : [0, -3, 0, 1];
  const d1 = polyDeriv(coeffs);
  const f = (x: number) => cleanFloat(polyEval(coeffs, x));
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-3, 3.5, -5, 5];
  const win = r.mode === "window";
  const ks = r.kStep > 0 ? r.kStep : 0.5;
  const st = r.step > 0 ? r.step : 0.5;
  const sx = (v: number) => cleanFloat(clamp(roundTo(v, st, 0), xMin, xMax));
  const from = !win && typeof r.from === "number" ? r.from : null;

  const [k, setK] = useState(() => cleanFloat(clamp(roundTo(r.k, ks, 0), yMin, yMax)));
  const [lo, setLo] = useState(() => sx(Math.min(r.lo, r.hi)));
  const [hi, setHi] = useState(() => {
    const h = sx(Math.max(r.lo, r.hi));
    return h > sx(Math.min(r.lo, r.hi)) ? h : cleanFloat(sx(Math.min(r.lo, r.hi)) + st);
  });

  // 극값(부호가 바뀌는 f′ = 0인 점)
  const sgn = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v > 0 ? 1 : -1);
  const allCrit = polyRealRoots(d1, -1000, 1000);
  const extrema = allCrit
    .map((c) => {
      const L = sgn(polyEval(d1, c - 1e-4));
      const R = sgn(polyEval(d1, c + 1e-4));
      return { x: c, y: f(c), kind: L > 0 && R < 0 ? ("max" as const) : L < 0 && R > 0 ? ("min" as const) : null };
    })
    .filter((e) => e.kind !== null);

  // level
  const shifted = [...coeffs];
  shifted[0] = cleanFloat((shifted[0] ?? 0) - k);
  const roots = polyRealRoots(shifted, from ?? -1000, 1000);
  const count = roots.length;
  const lowest =
    from == null ? null : cleanFloat(Math.min(f(from), ...allCrit.filter((c) => c > from).map(f)));
  const holds = from == null || lowest == null ? null : lowest >= k - 1e-9;

  // window
  const cands = win ? [lo, hi, ...allCrit.filter((c) => c > lo + 1e-9 && c < hi - 1e-9)] : [];
  const vals = cands.map(f);
  const max = win ? Math.max(...vals) : 0;
  const min = win ? Math.min(...vals) : 0;
  const maxAt = cands.filter((c) => near(f(c), max)).sort((p, q) => p - q);
  const minAt = cands.filter((c) => near(f(c), min)).sort((p, q) => p - q);

  useReportState(
    onState,
    win ? { mode: "window", lo, hi, max, min, maxAt, minAt } : { mode: "level", k, count, roots, from, lowest, holds },
  );

  const fTex = `y = ${texPoly(coeffs, { frac: true })}`;
  const fxTex = texPoly(coeffs, { frac: true });
  const lk = (name: string) => isLocked(r.lock, name);
  const yHandle = yMin + (yMax - yMin) * 0.06;
  const xHandle = xMax - (xMax - xMin) * 0.05;

  return (
    <WidgetFrame
      hint={
        win
          ? lk("lo") && lk("hi")
            ? "창문 안의 후보 막대 중 가장 긴 것과 가장 짧은 것을 비교해 보세요"
            : "아래 청록 손잡이를 끌어 범위(창문)를 옮겨 보세요"
          : "오른쪽 청록 손잡이를 위아래로 끌어 가로선을 옮겨 보세요"
      }
      readout={
        win ? (
          <>
            <Readout tone="function">
              <Tex>{fTex}</Tex>
            </Readout>
            <Readout label="범위" tone="brand">
              <Tex>{`${texFrac(lo)} \\le x \\le ${texFrac(hi)}`}</Tex>
            </Readout>
            <Readout label="최댓값" tone="gold" emphasis>
              <Tex>{`${texFrac(max)}\\ (${maxAt.map((x) => `x = ${texFrac(x)}`).join(",\\ ")})`}</Tex>
            </Readout>
            <Readout label="최솟값" tone="data" emphasis>
              <Tex>{`${texFrac(min)}\\ (${minAt.map((x) => `x = ${texFrac(x)}`).join(",\\ ")})`}</Tex>
            </Readout>
          </>
        ) : (
          <>
            <Readout tone="function">
              <Tex>{fTex}</Tex>
            </Readout>
            <Readout label="가로선" tone="brand">
              <Tex>{`y = ${texFrac(k)}`}</Tex>
            </Readout>
            {from == null ? (
              <Readout label="만나는 점" tone="brand" emphasis>
                {`${count}개 → 방정식의 실근 ${count}개`}
              </Readout>
            ) : (
              <>
                <Readout label={`x ≥ ${fmtFrac(from)}에서 가장 낮은 높이`} tone="data">
                  <Tex>{texFrac(lowest ?? 0)}</Tex>
                </Readout>
                <Readout label="가로선 아래로 내려가는 곳" tone={holds ? "good" : "bad"} emphasis>
                  {holds ? "없어요 → 부등식이 늘 성립해요" : "있어요 → 성립하지 않는 x가 있어요"}
                </Readout>
              </>
            )}
          </>
        )
      }
      footer={
        !win && from == null ? (
          <p className="text-sm text-ink-soft">
            <Tex>{`${fxTex} = ${texFrac(k)}`}</Tex>
            <span>의 서로 다른 실근은 {count}개예요.</span>
          </p>
        ) : undefined
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.75}
        grid
        axes
        label={win ? `곡선 ${fTex}, 범위 ${fmtFrac(lo)}부터 ${fmtFrac(hi)}까지` : `곡선 ${josa(fTex, "과/와")} 가로선 y = ${fmtFrac(k)}`}
      >
        {win && <WindowBand lo={lo} hi={hi} />}
        {!win && r.levels && from == null &&
          extrema.map((e) => (
            <g key={e.x}>
              <Segment from={[xMin, e.y]} to={[xMax, e.y]} tone="data" weight={1.25} dashed opacity={0.8} />
              <Label x={xMin} y={e.y} place={e.kind === "max" ? "ne" : "se"} tone="data" size={12} weight="bold">
                {`${e.kind === "max" ? "극댓값" : "극솟값"} ${fmtFrac(e.y)}`}
              </Label>
            </g>
          ))}
        {win || from != null ? (
          <>
            <FunctionPlot f={f} tone="faint" weight={1.75} dashed />
            <FunctionPlot f={f} domain={win ? [lo, hi] : [from as number, xMax]} weight={3} />
          </>
        ) : (
          <FunctionPlot f={f} weight={2.75} />
        )}
        {!win && from != null && <BelowShade f={f} k={k} from={from} />}
        {!win && <Segment from={[from ?? xMin, k]} to={[xMax, k]} tone="brand" weight={2.5} />}
        {!win &&
          from == null &&
          roots.filter((x) => x >= xMin && x <= xMax).map((x) => <Point key={x} x={x} y={k} tone="brand" radius={6} />)}
        {win &&
          cands.map((c) => {
            const isMax = maxAt.some((m) => near(m, c));
            const isMin = minAt.some((m) => near(m, c));
            const t = isMax ? "gold" : isMin ? "data" : "faint";
            return (
              <g key={c}>
                <Segment from={[c, 0]} to={[c, clamp(f(c), yMin, yMax)]} tone={t} weight={isMax || isMin ? 5 : 3.5} opacity={0.8} />
                {f(c) >= yMin && f(c) <= yMax && <Point x={c} y={f(c)} tone={t === "faint" ? "soft" : t} radius={5} />}
                {f(c) >= yMin && f(c) <= yMax && (
                  <Label x={c} y={f(c)} place={f(c) < 0 || (isMin && f(c) === 0) ? "s" : "n"} tone={t === "faint" ? "soft" : t} size={12} weight={isMax || isMin ? "bold" : "normal"}>
                    {`${isMax ? "최대 " : isMin ? "최소 " : ""}${fmtFrac(f(c))}`}
                  </Label>
                )}
                {(f(c) > yMax || f(c) < yMin) && (
                  // 무대 밖으로 나간 후보: 막대 끝(무대 가장자리)에 값과 화살표를 적는다
                  <Label
                    x={c}
                    y={f(c) > yMax ? yMax : yMin}
                    place={f(c) > yMax ? (c > (xMin + xMax) / 2 ? "sw" : "se") : c > (xMin + xMax) / 2 ? "nw" : "ne"}
                    tone={t === "faint" ? "soft" : t}
                    size={12}
                    weight={isMax || isMin ? "bold" : "normal"}
                    // 아래로 나간 값은 범위 손잡이(무대 맨 아래)에 가리지 않게 손잡이 위로 띄운다
                    gap={f(c) > yMax ? 8 : 44}
                  >
                    {`${isMax ? "최대 " : isMin ? "최소 " : ""}${fmtFrac(f(c))} ${f(c) > yMax ? "↑" : "↓"}`}
                  </Label>
                )}
              </g>
            );
          })}
        {!win && (
          <DragPoint
            x={xHandle}
            y={k}
            label="가로선의 높이"
            tone="brand"
            snap={[0, ks]}
            constrain={(p) => [xHandle, clamp(p[1], yMin, yMax)]}
            keyStep={ks}
            aria={{ now: k, min: yMin, max: yMax }}
            valueText={() => `가로선 y = ${fmtFrac(k)}, 만나는 점 ${count}개`}
            onChange={([, y]) => setK(cleanFloat(clamp(roundTo(y, ks, 0), yMin, yMax)))}
          >
            <HandleShape vertical />
          </DragPoint>
        )}
        {win && !lk("lo") && (
          <DragPoint
            x={lo}
            y={yHandle}
            label="범위의 왼쪽 끝"
            tone="brand"
            snap={[st, 0]}
            constrain={(p) => [clamp(p[0], xMin, hi - st), yHandle]}
            aria={{ now: lo, min: xMin, max: hi - st }}
            valueText={() => `왼쪽 끝 x = ${fmtFrac(lo)}`}
            onChange={([x]) => setLo(sx(Math.min(x, hi - st)))}
          >
            <HandleShape />
          </DragPoint>
        )}
        {win && !lk("hi") && (
          <DragPoint
            x={hi}
            y={yHandle}
            label="범위의 오른쪽 끝"
            tone="brand"
            snap={[st, 0]}
            constrain={(p) => [clamp(p[0], lo + st, xMax), yHandle]}
            aria={{ now: hi, min: lo + st, max: xMax }}
            valueText={() => `오른쪽 끝 x = ${fmtFrac(hi)}`}
            onChange={([x]) => setHi(sx(Math.max(x, lo + st)))}
          >
            <HandleShape />
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 범위 창문: 청록 띠 + 양쪽 세로 점선 */
function WindowBand({ lo, hi }: { lo: number; hi: number }) {
  const s = useStage();
  const x1 = s.sx(lo);
  const x2 = s.sx(hi);
  return (
    <g pointerEvents="none">
      <rect x={x1} y={s.plot.top} width={Math.max(x2 - x1, 0)} height={s.plot.height} className={tone("brand").fill} opacity={0.08} />
      <Segment from={[lo, s.yMin]} to={[lo, s.yMax]} tone="brand" weight={1.5} dashed />
      <Segment from={[hi, s.yMin]} to={[hi, s.yMax]} tone="brand" weight={1.5} dashed />
    </g>
  );
}

/** 곡선이 가로선보다 아래로 내려간 부분을 빨강으로 */
function BelowShade({ f, k, from }: { f: (x: number) => number; k: number; from: number }) {
  const s = useStage();
  const n = 240;
  const x0 = Math.max(from, s.xMin);
  const x1 = s.xMax;
  const segs: string[] = [];
  let cur = "";
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    if (y < k - 1e-9) {
      const px = s.sx(x).toFixed(1);
      cur += `${cur ? "L" : "M"}${px} ${s.sy(clamp(y, s.yMin, s.yMax)).toFixed(1)}`;
    } else if (cur) {
      segs.push(cur);
      cur = "";
    }
  }
  if (cur) segs.push(cur);
  return (
    <>
      {segs.map((d, i) => (
        <path key={i} d={d} fill="none" className={tone("bad").stroke} strokeWidth={5} strokeLinecap="round" opacity={0.85} pointerEvents="none" />
      ))}
    </>
  );
}

/** 손잡이 모양: 둥근 탭(vertical이면 가로로 긴 탭) */
function HandleShape({ vertical = false }: { vertical?: boolean }) {
  const t = tone("brand");
  return vertical ? (
    <g>
      <rect x={-13} y={-7} width={26} height={14} rx={7} className={`${t.fill} stroke-surface`} strokeWidth={2} />
      <path d="M-5 -2H5M-5 2H5" className="stroke-surface" strokeWidth={1.5} strokeLinecap="round" />
    </g>
  ) : (
    <g>
      <rect x={-7} y={-13} width={14} height={26} rx={7} className={`${t.fill} stroke-surface`} strokeWidth={2} />
      <path d="M-2 -5V5M2 -5V5" className="stroke-surface" strokeWidth={1.5} strokeLinecap="round" />
    </g>
  );
}
