"use client";
/**
 * 접선의 방정식과 평균값 정리(고2, 미적분Ⅰ). 그림 비유: "곡선에 자 대기".
 * - tangent 모드: 파란 곡선 위의 주황 점(접점)을 끌면 그 점에 댄 보라 자(접선)가 따라온다.
 *   보라 계단(오른쪽 1, 위로 f'(a))이 기울기를 보여 주고, '확대'를 키우면 곡선이 자와 겹쳐 보인다.
 *   through: [x, y]를 주면 곡선 밖의 점 P를 찍고, 지금 자가 P를 지나는지 알려 준다.
 * - mvt 모드: 구간 [lo, hi]의 두 끝을 잇는 청록 점선(평균변화율)과, 곡선 위의 점 c에 댄 보라 자를 비교한다.
 *   두 기울기가 같아지면(평행) "평행해요!"가 뜬다. f(lo) = f(hi)이면 롤의 정리 장면이 된다.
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
  Segmented,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  onGraph,
  roundTo,
  texFrac,
  texLinear,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";
import type { Place, Vec2 } from "@/widgets/kit";
import { pickPlace } from "@/widgets/H2LimitLabelPlace";

export const meta: WidgetMeta = {
  title: "곡선에 자 대기",
  description: "곡선 위의 점에 자(접선)를 대어 기울기와 접선의 방정식을 보고, 두 끝을 잇는 직선과 평행한 자를 찾아 평균값 정리를 확인해요.",
  strand: "function",
  lab: true,
};

/* ───────── 다항식 도우미(이 묶음의 다른 위젯도 쓴다) ───────── */

/** 오름차순 계수 [c0, c1, c2, …]의 값 */
export const polyEval = (c: number[], x: number) => c.reduceRight((acc, k) => acc * x + k, 0);
/** 도함수의 계수 */
export const polyDeriv = (c: number[]) => c.slice(1).map((k, i) => k * (i + 1));
const trimPoly = (c: number[]) => {
  const out = [...c];
  while (out.length > 1 && Math.abs(out[out.length - 1]) < 1e-12) out.pop();
  return out;
};
const snapRoot = (x: number) => {
  const r = Math.round(x * 1e6) / 1e6;
  return Math.abs(r - x) < 1e-7 ? cleanFloat(r) : x;
};

/** [lo, hi] 안의 서로 다른 실근(중근 포함, 작은 것부터). 다항식이 0이면 빈 배열. */
export function polyRealRoots(coeffs: number[], lo: number, hi: number): number[] {
  const c = trimPoly(coeffs);
  const deg = c.length - 1;
  if (deg <= 0) return [];
  const f = (x: number) => polyEval(c, x);
  const scale = Math.max(1, ...c.map(Math.abs));
  const eps = 1e-9 * scale;
  const pts = [lo, ...polyRealRoots(polyDeriv(c), lo, hi).filter((x) => x > lo && x < hi), hi];
  const roots: number[] = [];
  const add = (x: number) => {
    const r = snapRoot(x);
    if (!roots.some((q) => Math.abs(q - r) < 1e-6)) roots.push(r);
  };
  for (let i = 0; i < pts.length; i++) {
    if (Math.abs(f(pts[i])) < eps) add(pts[i]);
    if (i === pts.length - 1) break;
    let u = pts[i];
    let v = pts[i + 1];
    let fu = f(u);
    const fv = f(v);
    if (Math.abs(fu) < eps || Math.abs(fv) < eps || fu * fv > 0) continue;
    for (let k = 0; k < 80; k++) {
      const m = (u + v) / 2;
      const fm = f(m);
      if (fm === 0) {
        u = v = m;
        break;
      }
      if (fu * fm < 0) v = m;
      else {
        u = m;
        fu = fm;
      }
    }
    add((u + v) / 2);
  }
  return roots.sort((p, q) => p - q);
}

/** 수 v를 빼는 꼴: "x - 2", "x + 1", "x" */
export const texMinus = (name: string, v: number) => (v === 0 ? name : `${name} ${v > 0 ? "-" : "+"} ${texFrac(Math.abs(v))}`);

/* ───────── 위젯 ───────── */

/**
 * params
 * - coeffs: 오름차순 계수. 기본 [0, 0, 1] (y = x²)
 * - mode: "tangent" | "mvt". 기본 "tangent"
 * - a: 처음 접점의 x좌표(tangent). 기본 1
 * - lo, hi: 구간(mvt). 기본 0, 2 / c: 처음 점 c. 기본 lo와 hi 사이 첫 칸
 * - step: 점이 움직이는 x 간격. 기본 0.5
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3, 3, -2, 8]
 * - zoom: 확대 버튼을 보인다(tangent). 기본 true
 * - triangle: 보라 계단(기울기)을 그린다. 기본 true
 * - equation: "none" | "slope"(기울기만) | "point"(점-기울기 꼴까지) | "full"(y = mx + n까지). 기본 "full"
 * - through: [x, y] — 곡선 밖의 점 P(tangent)
 *
 * onState
 * - tangent: { mode, a, fa, slope, intercept, zoom, throughP }  (throughP: P가 없으면 null)
 * - mvt: { mode, lo, hi, c, fc, secant, slope, parallel }
 */
type Params = {
  coeffs?: number[];
  mode?: string;
  a?: number;
  lo?: number;
  hi?: number;
  c?: number;
  step?: number;
  view?: number[];
  zoom?: boolean;
  triangle?: boolean;
  equation?: string;
  through?: number[];
};

export interface H2DerivUseTangentRulerState {
  mode: "tangent" | "mvt";
  a?: number;
  fa?: number;
  slope: number;
  intercept?: number;
  zoom?: number;
  throughP?: boolean | null;
  lo?: number;
  hi?: number;
  c?: number;
  fc?: number;
  secant?: number;
  parallel?: boolean;
}

const near = (u: number, v: number) => Math.abs(u - v) < 1e-9;

export default function H2DerivUseTangentRuler({ params, onState }: WidgetProps<Params, H2DerivUseTangentRulerState>) {
  const r = withDefaults(params, {
    coeffs: [0, 0, 1] as number[],
    mode: "tangent" as string,
    a: 1,
    lo: 0,
    hi: 2,
    c: undefined as number | undefined,
    step: 0.5,
    view: [-3, 3, -2, 8] as number[],
    zoom: true,
    triangle: true,
    equation: "full" as string,
    through: undefined as number[] | undefined,
  });
  const coeffs = r.coeffs.length ? r.coeffs : [0, 0, 1];
  const d1 = polyDeriv(coeffs);
  const f = (x: number) => cleanFloat(polyEval(coeffs, x));
  const fp = (x: number) => cleanFloat(polyEval(d1, x));
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-3, 3, -2, 8];
  const st = r.step > 0 ? r.step : 0.5;
  const mvt = r.mode === "mvt";
  const lo = Math.min(r.lo, r.hi);
  const hi = Math.max(r.lo, r.hi) > lo ? Math.max(r.lo, r.hi) : lo + 2 * st;
  // tangent: x는 무대 안, mvt: c는 열린구간 (lo, hi) 안
  const xLo = mvt ? cleanFloat(lo + st) : xMin;
  const xHi = mvt ? cleanFloat(hi - st) : xMax;
  const snapX = (v: number) => cleanFloat(clamp(roundTo(v, st, mvt ? lo : 0), xLo, xHi));

  const [x0, setX0] = useState(() => snapX(mvt ? (r.c ?? lo + st) : r.a));
  const [zoom, setZoom] = useState(1);
  const z = mvt || !r.zoom ? 1 : zoom;

  const fx0 = f(x0);
  const m = fp(x0);
  const n = cleanFloat(fx0 - m * x0);
  const P = !mvt && r.through && r.through.length === 2 ? (r.through as [number, number]) : null;
  const throughP = P ? Math.abs(fx0 + m * (P[0] - x0) - P[1]) < 1e-9 : null;
  const flo = f(lo);
  const fhi = f(hi);
  const secant = cleanFloat((fhi - flo) / (hi - lo));
  const parallel = mvt && near(m, secant);

  useReportState(
    onState,
    mvt
      ? { mode: "mvt", lo, hi, c: x0, fc: fx0, secant, slope: m, parallel }
      : { mode: "tangent", a: x0, fa: fx0, slope: m, intercept: n, zoom: z, throughP },
  );

  // 확대: 접점을 가운데에 두고 가로·세로를 z배로 줄인 창
  const w = (xMax - xMin) / z;
  const h = (yMax - yMin) / z;
  const vx0 = z === 1 ? xMin : x0 - w / 2;
  const vx1 = z === 1 ? xMax : x0 + w / 2;
  const vy0 = z === 1 ? yMin : fx0 - h / 2;
  const vy1 = z === 1 ? yMax : fx0 + h / 2;

  const fTex = `y = ${texPoly(coeffs, { frac: true })}`;
  const name = mvt ? "c" : "a";
  const pointTex = `(${texFrac(x0)},\\ ${texFrac(fx0)})`;
  const slopeTex = `f'(${texFrac(x0)}) = ${texFrac(m)}`;
  const coefTex = m === 1 ? "" : m === -1 ? "-" : texFrac(m);
  const pointSlopeTex =
    m === 0 ? `y = ${texFrac(fx0)}` : `${texMinus("y", fx0)} = ${coefTex}${x0 === 0 ? "x" : `(${texMinus("x", x0)})`}`;
  const fullTex = texLinear(m, n, { frac: true });

  return (
    <WidgetFrame
      hint={
        mvt
          ? "보라 자를 댄 점 c를 곡선을 따라 옮겨, 청록 점선과 나란해지는 곳을 찾아보세요"
          : z > 1
            ? "확대한 상태예요. 점을 옮기려면 확대를 1배로 돌리세요"
            : "주황 점을 곡선을 따라 끌어 보세요"
      }
      readout={
        <>
          <Readout tone="function">
            <Tex>{fTex}</Tex>
          </Readout>
          {mvt ? (
            <>
              <Readout label="평균변화율(청록 점선의 기울기)" tone="brand">
                <Tex>{`\\frac{f(${texFrac(hi)}) - f(${texFrac(lo)})}{${texFrac(hi)} - ${lo < 0 ? `(${texFrac(lo)})` : texFrac(lo)}} = ${texFrac(secant)}`}</Tex>
              </Readout>
              <Readout label="보라 자의 기울기" tone="algebra" emphasis>
                <Tex>{`f'(${texFrac(x0)}) = ${texFrac(m)}`}</Tex>
              </Readout>
              <Readout label="두 직선" tone={parallel ? "good" : "soft"} emphasis={parallel}>
                {parallel ? "평행해요! 기울기가 같아요" : "아직 기울기가 달라요"}
              </Readout>
            </>
          ) : (
            <>
              <Readout label="접점(주황 점)" tone="gold">
                <Tex>{pointTex}</Tex>
              </Readout>
              {r.equation !== "none" && (
                <Readout label="접선의 기울기(보라 자)" tone="algebra" emphasis>
                  <Tex>{slopeTex}</Tex>
                </Readout>
              )}
              {(r.equation === "point" || r.equation === "full") && (
                <Readout label="접선" tone="algebra">
                  <Tex>{pointSlopeTex}</Tex>
                </Readout>
              )}
              {r.equation === "full" && m !== 0 && (
                <Readout label="정리하면" tone="algebra">
                  <Tex>{fullTex}</Tex>
                </Readout>
              )}
              {P && (
                <Readout label={`보라 자가 점 ${josa(`P${fmtPoint(P)}`, "을/를")}`} tone={throughP ? "good" : "soft"} emphasis={!!throughP}>
                  {throughP ? "지나요!" : "지나지 않아요"}
                </Readout>
              )}
            </>
          )}
        </>
      }
      controls={
        !mvt && r.zoom ? (
          <Segmented
            label="확대"
            value={String(zoom)}
            onChange={(v) => setZoom(Number(v))}
            options={[
              { value: "1", label: "1배" },
              { value: "4", label: "4배 확대" },
              { value: "16", label: "16배 확대" },
            ]}
          />
        ) : undefined
      }
    >
      <Stage
        xMin={vx0}
        xMax={vx1}
        yMin={vy0}
        yMax={vy1}
        aspect={0.75}
        grid
        axes
        label={`곡선 ${fTex}${mvt ? `, 구간 ${fmtFrac(lo)}부터 ${fmtFrac(hi)}까지` : ""}, 점 ${name} = ${fmtFrac(x0)}에 댄 접선`}
      >
        {mvt && (
          <>
            <Segment from={[lo, vy0]} to={[lo, vy1]} tone="brand" weight={1} dashed opacity={0.5} />
            <Segment from={[hi, vy0]} to={[hi, vy1]} tone="brand" weight={1} dashed opacity={0.5} />
          </>
        )}
        <FunctionPlot f={f} weight={z > 1 ? 4 : 2.75} />
        {mvt && <Line from={[lo, flo]} to={[hi, fhi]} tone="brand" weight={2.25} dashed />}
        <Line from={[x0, fx0]} to={[x0 + 1, fx0 + m]} tone="algebra" weight={z > 1 ? 2 : 2.75} opacity={0.9} />
        {r.triangle && z === 1 && !mvt && <SlopeSteps x={x0} y={fx0} m={m} f={f} />}
        {mvt && (
          <>
            <Point x={lo} y={flo} tone="brand" radius={5} />
            <Point x={hi} y={fhi} tone="brand" radius={5} />
            <Segment from={[x0, 0]} to={[x0, fx0]} tone="algebra" weight={1.25} dashed opacity={0.7} />
            <MvtNames f={f} lo={lo} hi={hi} c={x0} m={m} cText={`c = ${fmtFrac(x0)}`} />
          </>
        )}
        {P && (
          <>
            <Point x={P[0]} y={P[1]} tone={throughP ? "good" : "ink"} radius={5.5} />
            <Label x={P[0]} y={P[1]} place="se" tone={throughP ? "good" : "ink"} size={13} weight="bold">
              P
            </Label>
          </>
        )}
        <DragPoint
          x={x0}
          y={fx0}
          label={mvt ? "점 c" : "접점"}
          tone={mvt ? "algebra" : "gold"}
          disabled={z > 1}
          constrain={onGraph(f, xLo, xHi)}
          snap={(p) => [snapX(p[0]), f(snapX(p[0]))]}
          keyStep={st}
          clampToStage={false}
          aria={{ now: x0, min: xLo, max: xHi }}
          valueText={() => `${name} = ${fmtFrac(x0)}, 기울기 ${fmtFrac(m)}`}
          bubble={() => `${name} = ${fmtFrac(x0)}`}
          onChange={([x]) => setX0(snapX(x))}
        />
      </Stage>
    </WidgetFrame>
  );
}

/** 평균값 정리 장면의 이름표 A, B, c: 곡선·두 직선·눈금 숫자와 겹치지 않는 쪽에 둔다 */
function MvtNames({ f, lo, hi, c, m, cText }: { f: (t: number) => number; lo: number; hi: number; c: number; m: number; cText: string }) {
  const s = useStage();
  const flo = f(lo);
  const fhi = f(hi);
  const fc = f(c);
  const chord = (t: number) => flo + ((fhi - flo) / (hi - lo)) * (t - lo);
  const tangent = (t: number) => fc + m * (t - c);
  const ob = { curves: [f, chord, tangent], axes: true, points: [[lo, flo], [hi, fhi], [c, fc]] as Vec2[] };
  const around: Place[] = ["nw", "ne", "sw", "se", "n", "s", "w", "e"];
  const pa = pickPlace(s, [lo, flo], "A", { size: 13, bold: true, candidates: around }, ob);
  const pb = pickPlace(s, [hi, fhi], "B", { size: 13, bold: true, candidates: ["ne", ...around] }, { ...ob, boxes: pa ? [pa.box] : [] });
  const taken = [pa?.box, pb?.box].filter((b) => !!b) as { x0: number; x1: number; y0: number; y1: number }[];
  const cSides: Place[] = fc >= 0 ? ["s", "se", "sw", "n", "ne", "nw"] : ["n", "ne", "nw", "s", "se", "sw"];
  // x축 아래에 쓸 때는 눈금 숫자 줄보다 아래로 내린다(c가 정수이면 눈금 숫자와 같은 자리라 겹친다)
  const cOb = { ...ob, segments: [[[c, 0], [c, fc]]] as [Vec2, Vec2][], boxes: taken };
  const cTry = (side: "s" | "n") =>
    pickPlace(s, [c, 0], cText, { size: 13, bold: true, gap: side === "s" ? 22 : 8, candidates: cSides.filter((v) => v.startsWith(side)) }, cOb);
  const cFirst = cTry(fc >= 0 ? "s" : "n");
  const cSecond = cFirst && cFirst.score > 0 ? cTry(fc >= 0 ? "n" : "s") : null;
  const pc = cSecond && cFirst && cSecond.score < cFirst.score ? cSecond : cFirst;
  const cGap = pc?.place.startsWith("s") ? 22 : 8;
  return (
    <>
      <Label x={lo} y={flo} place={pa?.place ?? "nw"} tone="brand" size={13} weight="bold">
        A
      </Label>
      <Label x={hi} y={fhi} place={pb?.place ?? "ne"} tone="brand" size={13} weight="bold">
        B
      </Label>
      <Label x={c} y={0} place={pc?.place ?? cSides[0]} gap={cGap} tone="algebra" size={13} weight="bold">
        {cText}
      </Label>
    </>
  );
}

const fmtPoint = (p: [number, number]) => `(${fmtFrac(p[0])}, ${fmtFrac(p[1])})`;

/**
 * 보라 계단: 오른쪽으로 1 갈 때 위로 m. 접점의 오른쪽·왼쪽, 가로선이 아래·위인 네 자리 가운데
 * 가로선이 x축과, 세로선이 y축과 겹치지 않고 숫자가 곡선·눈금 숫자에 붙지 않는 자리를 고른다.
 */
function SlopeSteps({ x, y, m, f }: { x: number; y: number; m: number; f: (t: number) => number }) {
  const s = useStage();
  const tangent = (t: number) => y + m * (t - x);
  // 평평한 자(기울기 0)는 계단을 그리지 않는다: 올라가는 높이가 없어 가로선이 자와 겹치고, 숫자 1만 눈금 숫자 옆에 떠 보인다
  if (Math.abs(m) < 1e-9) return null;
  const mText = fmtFrac(m);
  // 가로선 [xr, xr + 1] (높이 yr), 세로선 x = xv (yr에서 other까지). 접선 위 어디에 그려도 기울기는 같다.
  // 앞쪽일수록 먼저 고른다: 접점 오른쪽 → 왼쪽 → 한 칸 떨어진 곳 → 세로선이 먼저인 모양
  const runFirst = (xb: number) => ({ xr: xb, yr: tangent(xb), xv: xb + 1, other: tangent(xb + 1) });
  const riseFirst = (xb: number) => ({ xr: xb, yr: tangent(xb + 1), xv: xb, other: tangent(xb) });
  const shapes = [runFirst(x), runFirst(x - 1), runFirst(x + 1), runFirst(x - 2), riseFirst(x), riseFirst(x - 1), riseFirst(x + 1), riseFirst(x - 2)];
  let best: { xr: number; yr: number; xv: number; other: number; runPlace: Place; risePlace: Place; score: number } | null = null;
  for (let order = 0; order < shapes.length; order++) {
    const sh = shapes[order];
    const yLo = Math.min(sh.yr, sh.other);
    const yHi = Math.max(sh.yr, sh.other);
    let score = order * 0.1;
    if (sh.xr < s.xMin || sh.xr + 1 > s.xMax || yLo < s.yMin || yHi > s.yMax) score += 20;
    if (s.yMin <= 0 && s.yMax >= 0 && Math.abs(s.sy(sh.yr) - s.sy(0)) < 12) score += 6; // 가로선이 x축 위에
    if (s.xMin <= 0 && s.xMax >= 0 && Math.abs(s.sx(sh.xv) - s.sx(0)) < 6) score += 6; // 세로선이 y축 위에
    // 숫자는 접선의 반대쪽(삼각형 바깥)에
    const runSides: Place[] = tangent(sh.xr + 0.5) > sh.yr ? ["s"] : ["n"];
    const risePlace: Place = sh.xv > sh.xr ? "e" : "w";
    const ob = { curves: [f], axes: true, points: [[x, y] as Vec2], pointRadius: 12 };
    const one = pickPlace(s, [sh.xr + 0.5, sh.yr], "1", { size: 12, gap: 6, candidates: runSides }, ob);
    const runPlace = one?.place ?? runSides[0];
    const rise = pickPlace(s, [sh.xv, (sh.yr + sh.other) / 2], mText, { size: 12, bold: true, gap: 6, candidates: [risePlace] }, { ...ob, boxes: one ? [one.box] : [] });
    score += (one?.score ?? 0) + (rise?.score ?? 0);
    if (!best || score < best.score) best = { ...sh, runPlace, risePlace, score };
  }
  if (!best) return null;
  const b = best;
  const yEnd = b.other;
  return (
    <>
      <Segment from={[b.xr, b.yr]} to={[b.xr + 1, b.yr]} tone="soft" weight={1.75} />
      <Segment from={[b.xv, b.yr]} to={[b.xv, yEnd]} tone="algebra" weight={3} />
      <Label x={b.xr + 0.5} y={b.yr} place={b.runPlace} gap={6} tone="soft" size={12}>
        1
      </Label>
      <Label x={b.xv} y={(b.yr + yEnd) / 2} place={b.risePlace} gap={6} tone="algebra" size={12} weight="bold">
        {mText}
      </Label>
    </>
  );
}
