"use client";
/**
 * 넓이·부피·거리(고3, 미적분II) — 단면을 쌓아 만든 입체의 부피. "부피 = 얇은 판의 부피의 합".
 * - 위: 뿔(사각뿔·원뿔)이나 구를 n장의 얇은 판(초록)으로 쌓아 어림한다. 판 한 장의 부피 = 단면의 넓이 × 두께 Δx.
 *   판의 단면은 뿔은 판의 아래쪽 끝(오른쪽 끝, 바깥에서 감싸는 판), 구는 판의 가운데에서 잰다.
 *   칼(청록 평면)을 위아래로 움직이면 그 높이의 단면(주황)과 넓이 S(x)가 보인다.
 * - 아래: 단면의 넓이 그래프 y = S(x)와 그 아래 막대. 판 한 장 = 막대 하나(높이 S, 폭 Δx)라서
 *   입체의 부피 = S(x) 그래프 아래 넓이 = ∫ S(x) dx 가 된다(정적분과 급수 레슨의 막대와 같은 그림).
 * - 사각뿔·원뿔은 꼭짓점에서 내려온 거리 x(0 ≤ x ≤ h), 구는 중심에서 잰 높이 x(−r ≤ x ≤ r).
 * - 구에서는 중심·칼·단면 가장자리로 직각삼각형을 그려 단면의 반지름 √(r² − x²)을 보여 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Polygon,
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
  josa,
  roundTo,
  texFrac,
  useReportState,
  withDefaults,
} from "@/widgets/kit";
import type { Vec2 } from "@/widgets/kit";
import { BarPiece } from "./H3IntegUseStripSum";

export const meta: WidgetMeta = {
  title: "얇은 판을 쌓아 만든 입체",
  description: "뿔과 구를 얇은 판으로 잘라 쌓고, 판의 부피를 더한 값이 단면 넓이 그래프 아래 넓이(정적분)에 다가가는 것을 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - shape: "pyramid"(정사각뿔) | "cone"(원뿔) | "sphere"(구). 기본 "pyramid"
 * - s: 사각뿔 밑면 한 변(기본 6) / r: 원뿔 밑면·구의 반지름(기본 3) / h: 뿔의 높이(기본 6)
 * - n: 판의 개수(처음, 기본 4) / nMax: 기본 40
 * - knife: 칼의 위치 x(처음). 기본: 뿔은 h/3에 가까운 눈금, 구는 r/3에 가까운 눈금 / knifeStep: 기본 0.5
 * - showS: 단면 넓이 값을 보여 준다(기본 true) / showVolume: 판 부피의 합·실제 부피(기본 true)
 * - graph: 아래 S(x) 그래프(기본 true) / triangle: 구의 직각삼각형(기본 true)
 * - lock: true | ["n", "knife"]. 기본 []
 *
 * onState: { shape, n, knife, S, Vn, V, ratio }  (ratio = 판 부피 합 ÷ 기둥 부피)
 */
type Params = {
  shape?: string;
  s?: number;
  r?: number;
  h?: number;
  n?: number;
  nMax?: number;
  knife?: number;
  knifeStep?: number;
  showS?: boolean;
  showVolume?: boolean;
  graph?: boolean;
  triangle?: boolean;
  lock?: boolean | string[];
};

export interface H3IntegUseSliceStackState {
  shape: string;
  n: number;
  knife: number;
  S: number;
  Vn: number;
  V: number;
  ratio: number;
}

// 비스듬히 본 그림: 깊이 v는 오른쪽 위로
const KX = 0.32;
const KY = 0.34;
const proj = (u: number, v: number, H: number): Vec2 => [u + KX * v, H + KY * v];
const TH0 = Math.atan(KX); // 원기둥 옆면의 윤곽이 되는 각
const ring = (rho: number, H: number, t0: number, t1: number, steps = 28): Vec2[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / steps;
    return proj(rho * Math.cos(t), rho * Math.sin(t), H);
  });

export default function H3IntegUseSliceStack({ params, onState }: WidgetProps<Params, H3IntegUseSliceStackState>) {
  const p = withDefaults(params, {
    shape: "pyramid",
    s: 6,
    r: 3,
    h: 6,
    n: 4,
    nMax: 40,
    knife: undefined as number | undefined,
    knifeStep: 0.5,
    showS: true,
    showVolume: true,
    graph: true,
    triangle: true,
    lock: [] as boolean | string[],
  });
  const shape = p.shape === "cone" || p.shape === "sphere" ? p.shape : "pyramid";
  const lk = (k: string) => isLocked(p.lock, k);
  const sq = shape === "pyramid";
  const S0 = p.s > 0 ? p.s : 6;
  const R = p.r > 0 ? p.r : 3;
  const h = p.h > 0 ? p.h : 6;
  const lo = shape === "sphere" ? -R : 0;
  const hi = shape === "sphere" ? R : h;
  const kStep = p.knifeStep > 0 ? p.knifeStep : 0.5;
  const nMax = Math.max(1, Math.round(p.nMax));

  /** 위치 x에서 단면의 크기: 사각뿔은 한 변의 절반, 원은 반지름 */
  const half = (x: number) => (shape === "pyramid" ? (S0 / 2) * (x / h) : shape === "cone" ? R * (x / h) : Math.sqrt(Math.max(R * R - x * x, 0)));
  const area = (x: number) => (sq ? (2 * half(x)) ** 2 : Math.PI * half(x) ** 2);
  const Hof = (x: number) => (shape === "sphere" ? x : h - x); // 그림 속 높이
  const V = shape === "pyramid" ? (S0 * S0 * h) / 3 : shape === "cone" ? (Math.PI * R * R * h) / 3 : (4 / 3) * Math.PI * R ** 3;
  const cyl = shape === "pyramid" ? S0 * S0 * h : shape === "cone" ? Math.PI * R * R * h : Math.PI * R * R * 2 * R;

  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, nMax));
  const [knife, setKnife] = useState(() => cleanFloat(clamp(roundTo(p.knife ?? (shape === "sphere" ? R / 3 : h / 3), kStep, 0), lo, hi)));

  const dx = (hi - lo) / n;
  const xs = Array.from({ length: n }, (_, i) => lo + (i + 1) * dx); // 판의 오른쪽 끝
  // 판마다 단면을 재는 곳: 뿔은 오른쪽 끝(바깥에서 감싸는 판), 구는 가운데(위아래가 대칭으로 보이게)
  const sampleAt = (x: number) => (shape === "sphere" ? x - dx / 2 : x);
  const Vn = xs.reduce((acc, x) => acc + area(sampleAt(x)) * dx, 0);
  const Sk = area(knife);
  const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
  useReportState(onState, { shape, n, knife, S: r6(Sk), Vn: r6(Vn), V: r6(V), ratio: r6(Vn / cyl) });

  const pi = !sq;
  const fmtV = (v: number) => (pi ? `${fmtNum(v / Math.PI, { digits: 2 })}π` : fmtNum(v, { digits: 2 }));
  const texV = (v: number) => (pi ? `${texFrac(cleanFloat(v / Math.PI))}\\pi` : texFrac(cleanFloat(v)));

  // 3D 무대 범위
  const D = sq ? S0 : 2 * R;
  const Lh = D * 0.62; // 칼 평면 한 변의 절반
  const Hmin = shape === "sphere" ? -R : 0;
  const Hmax = shape === "sphere" ? R : h;
  const pad = D * 0.08;
  const vx0 = -Lh - KX * Lh - pad;
  const vx1 = Lh + KX * Lh + pad;
  const vy0 = Hmin - KY * Lh - pad;
  const vy1 = Hmax + KY * Lh + pad;

  // 판(아래에서 위로 그린다)
  const order = shape === "sphere" ? xs.map((_, i) => i) : xs.map((_, i) => n - 1 - i);
  const slabs = order.map((i) => {
    const x = xs[i];
    const xa = x - dx;
    const Ha = Math.min(Hof(xa), Hof(x));
    const Hb = Math.max(Hof(xa), Hof(x));
    return { key: i, w: half(sampleAt(x)), Ha, Hb };
  });
  const thin = n > 16;
  const Hk = Hof(knife);
  const wk = half(knife);

  const outline = () => {
    if (shape === "pyramid") {
      const c = S0 / 2;
      const apex = proj(0, 0, h);
      const base: Vec2[] = [proj(-c, -c, 0), proj(c, -c, 0), proj(c, c, 0), proj(-c, c, 0)];
      return (
        <>
          <Polygon points={base} fill={false} tone="faint" weight={1.25} dashed />
          {base.map((b, i) => (
            <Segment key={i} from={apex} to={b} tone="faint" weight={1.25} dashed />
          ))}
        </>
      );
    }
    if (shape === "cone") {
      const apex = proj(0, 0, h);
      return (
        <>
          <Polygon points={ring(R, 0, 0, 2 * Math.PI, 48)} fill={false} tone="faint" weight={1.25} dashed />
          <Segment from={apex} to={proj(R * Math.cos(TH0), R * Math.sin(TH0), 0)} tone="faint" weight={1.25} dashed />
          <Segment from={apex} to={proj(R * Math.cos(TH0 + Math.PI), R * Math.sin(TH0 + Math.PI), 0)} tone="faint" weight={1.25} dashed />
        </>
      );
    }
    const front: Vec2[] = Array.from({ length: 61 }, (_, i) => {
      const t = (2 * Math.PI * i) / 60;
      return proj(R * Math.cos(t), 0, R * Math.sin(t));
    });
    return (
      <>
        <Polygon points={front} fill={false} tone="faint" weight={1.25} dashed />
        <Polygon points={ring(R, 0, 0, 2 * Math.PI, 48)} fill={false} tone="faint" weight={1} dashed />
      </>
    );
  };

  const slab = (w: number, Ha: number, Hb: number, key: number) => {
    if (w <= 1e-9) return null;
    const wt = thin ? 0.6 : 1;
    if (sq) {
      const front: Vec2[] = [proj(-w, -w, Ha), proj(w, -w, Ha), proj(w, -w, Hb), proj(-w, -w, Hb)];
      const top: Vec2[] = [proj(-w, -w, Hb), proj(w, -w, Hb), proj(w, w, Hb), proj(-w, w, Hb)];
      const side: Vec2[] = [proj(w, -w, Ha), proj(w, w, Ha), proj(w, w, Hb), proj(w, -w, Hb)];
      return (
        <g key={key}>
          <Polygon points={front} tone="geometry" fillOpacity={0.42} weight={wt} />
          <Polygon points={side} tone="geometry" fillOpacity={0.62} weight={wt} />
          <Polygon points={top} tone="geometry" fillOpacity={0.2} weight={wt} />
        </g>
      );
    }
    const sideL = ring(w, Ha, TH0 + Math.PI, TH0 + 2 * Math.PI);
    const sideU = ring(w, Hb, TH0 + Math.PI, TH0 + 2 * Math.PI).reverse();
    return (
      <g key={key}>
        <Polygon points={[...sideL, ...sideU]} tone="geometry" fillOpacity={0.45} weight={wt} />
        <Polygon points={ring(w, Hb, 0, 2 * Math.PI, 40)} tone="geometry" fillOpacity={0.2} weight={wt} />
      </g>
    );
  };

  const knifeLabel = shape === "sphere" ? "칼의 높이 x" : "칼의 위치 x";
  // 정수가 아닌 수의 제곱은 괄호로 감싼다: (3/2)²
  const sqTex = (v: number) => (Number.isInteger(cleanFloat(v)) ? `${texFrac(cleanFloat(v))}^{2}` : `\\left(${texFrac(cleanFloat(v))}\\right)^{2}`);
  const sTex = sq
    ? `S(${texFrac(knife)}) = ${sqTex(2 * wk)} = ${texFrac(cleanFloat(Sk))}`
    : shape === "cone"
      ? `S(${texFrac(knife)}) = \\pi \\times ${sqTex(wk)} = ${texV(Sk)}`
      : `S(${texFrac(knife)}) = \\pi(${texFrac(R * R)} - ${texFrac(knife * knife)}) = ${texV(Sk)}`;
  // 단면 한 변(반지름) = (비율) × x. 비율이 1이면 x²로 줄여 쓴다.
  const kx = (ratio: number) => (Math.abs(ratio - 1) < 1e-9 ? "x^{2}" : `\\left(${texFrac(cleanFloat(ratio))}x\\right)^{2}`);
  const Sfn = sq ? `S(x) = ${kx(S0 / h)}` : shape === "cone" ? `S(x) = \\pi${kx(R / h)}` : `S(x) = \\pi(${texFrac(R * R)} - x^{2})`;
  let Smax = 0;
  for (let i = 0; i <= 60; i++) Smax = Math.max(Smax, area(lo + ((hi - lo) * i) / 60));

  return (
    <WidgetFrame
      hint={lk("n") ? "칼을 위아래로 움직여 보세요" : lk("knife") ? "판의 개수를 늘려 보세요" : "칼을 위아래로 움직이고, 판의 개수를 늘려 보세요"}
      readout={
        <>
          <Readout label={knifeLabel} tone="brand">
            <Tex>{`x = ${texFrac(knife)}`}</Tex>
          </Readout>
          {p.showS && (
            <Readout label="단면의 넓이" tone="gold" emphasis>
              <Tex>{sTex}</Tex>
            </Readout>
          )}
          {p.showVolume && (
            <>
              <Readout label={`판 ${n}장의 부피 합`} tone="geometry" emphasis>
                {fmtV(Vn)}
              </Readout>
              <Readout label="실제 부피" tone="function">
                <Tex>{`\\int_{${texFrac(lo)}}^{${texFrac(hi)}} S(x)\\,dx = ${texV(V)}`}</Tex>
              </Readout>
              <Readout label={sq ? "같은 밑면·높이의 각기둥과 비교" : "같은 밑면·높이의 원기둥과 비교"}>
                {`판 합 ÷ 기둥 = ${fmtNum(Vn / cyl, { digits: 3 })}`}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <>
          {!lk("knife") && (
            <Slider label={knifeLabel} value={knife} onChange={(v) => setKnife(cleanFloat(v))} min={lo} max={hi} step={kStep} tone="brand" format={(v) => fmtNum(v)} />
          )}
          {!lk("n") && <Slider label="판의 개수 n" value={n} onChange={(v) => setN(Math.round(v))} min={1} max={nMax} step={1} tone="geometry" />}
        </>
      }
    >
      <Stage xMin={vx0} xMax={vx1} yMin={vy0} yMax={vy1} maxHeight={340} label={`${josa(shape === "pyramid" ? "정사각뿔" : shape === "cone" ? "원뿔" : "구", "을/를")} ${n}장의 얇은 판으로 쌓은 그림, 칼의 위치 ${fmtNum(knife)}`}>
        {outline()}
        {slabs.map((sl) => slab(sl.w, sl.Ha, sl.Hb, sl.key))}
        {/* 칼 평면과 단면 */}
        <Polygon points={[proj(-Lh, -Lh, Hk), proj(Lh, -Lh, Hk), proj(Lh, Lh, Hk), proj(-Lh, Lh, Hk)]} tone="brand" fillOpacity={0.12} weight={1.5} />
        {wk > 1e-9 &&
          (sq ? (
            <Polygon points={[proj(-wk, -wk, Hk), proj(wk, -wk, Hk), proj(wk, wk, Hk), proj(-wk, wk, Hk)]} tone="gold" fillOpacity={0.55} weight={2.5} />
          ) : (
            <Polygon points={ring(wk, Hk, 0, 2 * Math.PI, 48)} tone="gold" fillOpacity={0.55} weight={2.5} />
          ))}
        {shape === "sphere" && p.triangle && (
          <>
            <Segment from={proj(0, 0, 0)} to={proj(0, 0, knife)} tone="brand" weight={3} />
            <Segment from={proj(0, 0, knife)} to={proj(wk, 0, knife)} tone="gold" weight={3} />
            <Segment from={proj(0, 0, 0)} to={proj(wk, 0, knife)} tone="ink" weight={2.5} />
            <Point x={proj(0, 0, 0)[0]} y={proj(0, 0, 0)[1]} tone="ink" radius={3.5} />
            {/* 세로 변 옆에 쓰면 단면(주황 원)의 테두리와 겹친다. 중심 O에서 단면 반대쪽에 쓴다. 칼이 중심에 가까우면 테두리가 O 둘레를 지나므로 쓰지 않는다(값 표시줄에 x가 있다) */}
            {Math.abs(knife) >= 1 && (
              <Label x={proj(0, 0, 0)[0]} y={proj(0, 0, 0)[1]} place={knife > 0 ? "s" : "n"} gap={12} tone="brand" size={13} weight="bold">
                {`|x| = ${fmtNum(Math.abs(knife))}`}
              </Label>
            )}
            <Label x={proj(wk / 2, 0, knife / 2)[0]} y={proj(wk / 2, 0, knife / 2)[1]} place={knife >= 0 ? "se" : "ne"} tone="ink" size={13} weight="bold">
              {`r = ${fmtNum(R)}`}
            </Label>
          </>
        )}
      </Stage>
      {p.graph && (
        <div className="mt-1 border-t border-line pt-1">
          <p className="px-1 text-xs text-ink-faint">
            단면의 넓이 그래프 <Tex>{Sfn}</Tex>: 판 한 장 = 막대 하나(높이 <span className="text-gold">S</span>, 폭 <span className="text-brand">Δx</span>)
          </p>
          <Stage
            xMin={lo - (hi - lo) * 0.06}
            xMax={hi + (hi - lo) * 0.1}
            yMin={-Smax * 0.1}
            yMax={Smax * 1.15}
            aspect={0.42}
            grid
            axes={pi ? { show: "x", yLabel: "" } : { yLabel: "S" }}
            label={`단면의 넓이 S(x) 그래프와 ${n}개의 막대`}
          >
            {xs.map((x, i) => (
              <BarPiece key={i} f={area} xl={x - dx} xr={x} h={area(sampleAt(x))} thin={thin} />
            ))}
            <FunctionPlot f={(x) => (x >= lo - 1e-9 && x <= hi + 1e-9 ? area(x) : NaN)} weight={2.5} />
            <Segment from={[knife, 0]} to={[knife, Sk]} tone="gold" weight={3.5} />
            <Point x={knife} y={Sk} tone="gold" radius={4.5} />
            {pi && (
              <Label x={lo + (hi - lo) * 0.01} y={Smax * 1.12} place="se" tone="function" size={12}>
                S(x)
              </Label>
            )}
          </Stage>
        </div>
      )}
    </WidgetFrame>
  );
}
