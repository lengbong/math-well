"use client";
/**
 * 그래프로 함수 가려내기(고1 함수).
 * - 세로선 검사: 세로선을 끌어 곡선과 몇 번 만나는지 센다. 어디서나 한 번이면 함수의 그래프.
 * - 가로선 검사: 가로선을 끌어 몇 번 만나는지 센다. 어디서나 한 번 이하면 일대일함수.
 * - 정의역(초록 띠)·공역(주황 띠)·치역(파란 그림자)을 축 위에 보여 주어, 치역 = 공역인지 눈으로 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  cleanFloat,
  fmtFrac,
  josa,
  onHorizontal,
  onVertical,
  texFrac,
  texLinear,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "세로선·가로선 검사",
  description: "세로선과 가로선을 끌어 곡선과 만나는 점을 세며 함수의 그래프인지, 일대일함수인지 가려내고 치역이 공역을 채우는지 봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - curves: 곡선 목록. 각 항목은
 *     { kind: "linear", a, b }        y = ax + b
 *     { kind: "quad", a, p, q }       y = a(x − p)² + q
 *     { kind: "cubic", a, b }         y = ax³ + bx
 *     { kind: "circle", r }           x² + y² = r²   (함수의 그래프가 아님)
 *     { kind: "sideways", a }         x = ay²        (함수의 그래프가 아님)
 *   기본 [{ kind: "quad", a: 1, p: 0, q: -2 }]
 * - domain: [최소, 최대] 정의역(그 구간에서만 그린다. 함수 곡선만). 없으면 무대 전체
 * - codomain: [최소, 최대] 공역(y축 위 주황 띠). 없으면 그리지 않는다
 * - tools: "vertical" | "horizontal" | "both" | "none". 기본 "vertical"
 * - shadow: 치역을 y축 위 파란 그림자로 보일지. 기본 false
 * - sliders: 곡선이 linear일 때 a, b 슬라이더를 둘지. 기본 false
 * - aRange, bRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5], [-4, 4, 0.5]
 * - vx, hy: 세로선·가로선의 처음 위치. 기본 -1, 1
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 5, -5, 5]
 *
 * onState: { curve, kind, a, b, vx, vCount, hy, hCount, isFunction, oneToOne, range: [lo, hi] | null, onto }
 */
type Curve = { kind: string; a?: number; b?: number; p?: number; q?: number; r?: number };
type Params = {
  curves?: Curve[];
  domain?: number[];
  codomain?: number[];
  tools?: string;
  shadow?: boolean;
  sliders?: boolean;
  aRange?: number[];
  bRange?: number[];
  vx?: number;
  hy?: number;
  view?: number[];
};

export interface FuncLineTestGraphState {
  curve: number;
  kind: string;
  a: number;
  b: number;
  vx: number;
  vCount: number;
  hy: number;
  hCount: number;
  isFunction: boolean;
  oneToOne: boolean;
  range: number[] | null;
  onto: boolean;
}

type Branch = { f: (x: number) => number; lo: number; hi: number };

const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const KINDS = ["linear", "quad", "cubic", "circle", "sideways"];
const isRelation = (k: string) => k === "circle" || k === "sideways";

function branchesOf(c: Curve, a: number, b: number, lo: number, hi: number): Branch[] {
  switch (c.kind) {
    case "linear":
      return [{ f: (x) => a * x + b, lo, hi }];
    case "quad": {
      const A = num(c.a, 1), P = num(c.p, 0), Q = num(c.q, 0);
      return [{ f: (x) => A * (x - P) ** 2 + Q, lo, hi }];
    }
    case "cubic": {
      const A = num(c.a, 0.25), B = num(c.b, 0);
      return [{ f: (x) => A * x ** 3 + B * x, lo, hi }];
    }
    case "circle": {
      const r = Math.abs(num(c.r, 3));
      const up = (x: number) => (Math.abs(x) <= r ? Math.sqrt(Math.max(0, r * r - x * x)) : NaN);
      return [
        { f: up, lo: -r, hi: r },
        { f: (x) => -up(x), lo: -r, hi: r },
      ];
    }
    case "sideways": {
      const A = num(c.a, 0.5) || 0.5;
      const up = (x: number) => (x / A >= 0 ? Math.sqrt(x / A) : NaN);
      const [l, h] = A > 0 ? [0, Infinity] : [-Infinity, 0];
      return [
        { f: up, lo: l, hi: h },
        { f: (x) => -up(x), lo: l, hi: h },
      ];
    }
    default:
      return [];
  }
}

/** 가로선 y = k와 만나는 점(x 좌표들) */
function solveHorizontal(brs: Branch[], k: number, lo: number, hi: number): [number, number][] {
  const pts: [number, number][] = [];
  const add = (x: number, y: number) => {
    if (!pts.some(([px, py]) => Math.abs(px - x) < 1e-3 && Math.abs(py - y) < 1e-3)) pts.push([x, y]);
  };
  for (const br of brs) {
    const L = Math.max(br.lo, lo), H = Math.min(br.hi, hi);
    if (!(H >= L)) continue;
    const g = (x: number) => br.f(x) - k;
    const xs: number[] = [L];
    for (let i = Math.ceil(L * 120); i / 120 < H; i++) if (i / 120 > L) xs.push(i / 120);
    xs.push(H);
    let prevX = NaN, prevG = NaN;
    for (const x of xs) {
      const v = g(x);
      if (!Number.isFinite(v)) {
        prevX = NaN;
        prevG = NaN;
        continue;
      }
      if (Math.abs(v) < 1e-9) add(x, k);
      else if (Number.isFinite(prevG) && Math.abs(prevG) >= 1e-9 && Math.sign(v) !== Math.sign(prevG)) {
        let a = prevX, b = x;
        for (let it = 0; it < 50; it++) {
          const m = (a + b) / 2;
          if (Math.sign(g(m)) === Math.sign(g(a))) a = m;
          else b = m;
        }
        add((a + b) / 2, k);
      }
      prevX = x;
      prevG = v;
    }
  }
  return pts;
}

export default function FuncLineTestGraph({ params, onState }: WidgetProps<Params, FuncLineTestGraphState>) {
  const P = withDefaults(params, {
    curves: [{ kind: "quad", a: 1, p: 0, q: -2 }] as Curve[],
    domain: undefined as number[] | undefined,
    codomain: undefined as number[] | undefined,
    tools: "vertical" as string,
    shadow: false,
    sliders: false,
    aRange: [-3, 3, 0.5] as number[],
    bRange: [-4, 4, 0.5] as number[],
    vx: -1,
    hy: 1,
    view: [-5, 5, -5, 5] as number[],
  });
  const [xMin, xMax, yMin, yMax] = P.view.length === 4 && P.view[1] > P.view[0] && P.view[3] > P.view[2] ? P.view : [-5, 5, -5, 5];
  const curves = P.curves.filter((c) => c && KINDS.includes(c.kind));
  const list = curves.length ? curves : [{ kind: "quad", a: 1, p: 0, q: -2 }];
  const dom = Array.isArray(P.domain) && P.domain.length === 2 && P.domain[1] > P.domain[0] ? P.domain : null;
  const cod = Array.isArray(P.codomain) && P.codomain.length === 2 && P.codomain[1] > P.codomain[0] ? P.codomain : null;
  const aR = P.aRange.length === 3 && P.aRange[1] > P.aRange[0] ? P.aRange : [-3, 3, 0.5];
  const bR = P.bRange.length === 3 && P.bRange[1] > P.bRange[0] ? P.bRange : [-4, 4, 0.5];
  const showV = P.tools === "vertical" || P.tools === "both";
  const showH = P.tools === "horizontal" || P.tools === "both";

  const [ci, setCi] = useState(0);
  const cur = list[Math.min(ci, list.length - 1)];
  const [a, setA] = useState(() => num(list[0].a, 1));
  const [b, setB] = useState(() => num(list[0].b, 0));
  const [vx, setVx] = useState(() => num(P.vx, -1));
  const [hy, setHy] = useState(() => num(P.hy, 1));

  const A = cur.kind === "linear" && P.sliders ? a : num(cur.a, 1);
  const B = cur.kind === "linear" && P.sliders ? b : num(cur.b, 0);
  const rel = isRelation(cur.kind);
  const lo = !rel && dom ? dom[0] : xMin;
  const hi = !rel && dom ? dom[1] : xMax;
  const brs = branchesOf(cur, A, B, lo, hi);

  // 세로선과 만나는 점
  const vPts: [number, number][] = [];
  for (const br of brs) {
    if (vx < br.lo - 1e-9 || vx > br.hi + 1e-9 || vx < lo - 1e-9 || vx > hi + 1e-9) continue;
    const y = br.f(vx);
    if (Number.isFinite(y) && !vPts.some(([, py]) => Math.abs(py - y) < 1e-6)) vPts.push([vx, y]);
  }
  const hPts = solveHorizontal(brs, hy, Math.max(lo, xMin), Math.min(hi, xMax));

  // 함수 곡선의 성질: 표본으로 단조·치역
  let oneToOne = false;
  let range: number[] | null = null;
  if (!rel && brs.length === 1) {
    const f = brs[0].f;
    const N = 600;
    let mn = Infinity, mx = -Infinity, up = 0, down = 0, flat = 0;
    let prev = f(lo);
    for (let i = 0; i <= N; i++) {
      const v = f(lo + ((hi - lo) * i) / N);
      mn = Math.min(mn, v);
      mx = Math.max(mx, v);
      if (i > 0) {
        if (v > prev + 1e-12) up++;
        else if (v < prev - 1e-12) down++;
        else flat++;
      }
      prev = v;
    }
    // 꼭짓점 값도 넣는다(표본 사이에 숨지 않게)
    if (cur.kind === "quad") {
      const p0 = num(cur.p, 0);
      if (p0 >= lo && p0 <= hi) {
        mn = Math.min(mn, f(p0));
        mx = Math.max(mx, f(p0));
      }
    }
    oneToOne = flat === 0 && (up === 0 || down === 0);
    range = [cleanFloat(Math.round(mn * 1e6) / 1e6), cleanFloat(Math.round(mx * 1e6) / 1e6)];
  }
  const onto = !!cod && !!range && Math.abs(range[0] - cod[0]) < 1e-6 && Math.abs(range[1] - cod[1]) < 1e-6;
  const isFunction = !rel;

  useReportState(onState, {
    curve: ci,
    kind: cur.kind,
    a: A,
    b: B,
    vx,
    vCount: vPts.length,
    hy,
    hCount: hPts.length,
    isFunction,
    oneToOne,
    range,
    onto,
  });

  const texCurve = (c: Curve): string => {
    switch (c.kind) {
      case "linear":
        return texLinear(c === cur && P.sliders ? A : num(c.a, 1), c === cur && P.sliders ? B : num(c.b, 0), { frac: true });
      case "quad": {
        const a0 = num(c.a, 1), p0 = num(c.p, 0), q0 = num(c.q, 0);
        return `y = ${texPoly([a0 * p0 * p0 + q0, -2 * a0 * p0, a0], { frac: true })}`;
      }
      case "cubic":
        return `y = ${texPoly([0, num(c.b, 0), 0, num(c.a, 0.25)], { frac: true })}`;
      case "circle":
        return `x^{2} + y^{2} = ${texFrac(num(c.r, 3) ** 2)}`;
      default:
        return `x = ${texPoly([0, 0, num(c.a, 0.5)], { variable: "y", frac: true })}`;
    }
  };

  const vLabel = vPts.length === 1 ? "한 번" : vPts.length === 0 ? "안 만나요" : `${vPts.length}번`;

  return (
    <WidgetFrame
      hint={showV && showH ? "세로선과 가로선의 손잡이(●)를 끌어 보세요" : showV ? "세로선 손잡이(●)를 좌우로 끌어 보세요" : showH ? "가로선 손잡이(●)를 위아래로 끌어 보세요" : undefined}
      readout={
        <>
          <Readout tone="function">
            <Tex>{texCurve(cur)}</Tex>
          </Readout>
          {showV && (
            <Readout label={`세로선 x = ${josa(fmtFrac(vx), "과/와")} 만남`} tone={vPts.length === 1 ? "good" : "bad"} emphasis>
              {vLabel}
            </Readout>
          )}
          {showH && (
            <Readout label={`가로선 y = ${josa(fmtFrac(hy), "과/와")} 만남`} tone={hPts.length <= 1 ? "good" : "bad"} emphasis>
              {hPts.length === 0 ? "안 만나요" : hPts.length === 1 ? "한 번" : `${hPts.length}번`}
            </Readout>
          )}
          {P.shadow && range && (
            <Readout label="치역(파란 그림자)" tone="function">
              <Tex>{`${texFrac(range[0])} \\le y \\le ${texFrac(range[1])}`}</Tex>
            </Readout>
          )}
          {cod && range && (
            <Readout label="치역 = 공역?" tone={onto ? "good" : "soft"} emphasis={onto}>
              {onto ? "꽉 채웠어요" : "아직이에요"}
            </Readout>
          )}
        </>
      }
      controls={
        (list.length > 1 || (P.sliders && cur.kind === "linear")) && (
          <>
            {list.length > 1 && (
              <Segmented
                label="곡선 고르기"
                value={ci}
                onChange={setCi}
                tone="function"
                options={list.map((c, i) => ({ value: i, label: <Tex>{texCurve(c)}</Tex>, ariaLabel: `곡선 ${i + 1}` }))}
              />
            )}
            {P.sliders && cur.kind === "linear" && (
              <>
                <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setA} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} tone="function" />
                <Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone="function" />
              </>
            )}
          </>
        )
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 곡선 ${texCurve(cur)}`}>
        {dom && !rel && <AxisBand from={dom[0]} to={dom[1]} axis="x" tone="geometry" />}
        {cod && <AxisBand from={cod[0]} to={cod[1]} axis="y" tone="gold" />}
        {P.shadow && range && <AxisBand from={range[0]} to={range[1]} axis="y" tone="function" thin />}
        {P.shadow &&
          range &&
          brs.length === 1 &&
          [range[0], range[1]].map((yv, i) => {
            const xs = solveHorizontal(brs, yv, lo, hi);
            if (!xs.length) return null;
            return <Segment key={i} from={[0, yv]} to={[xs[0][0], yv]} tone="function" weight={1.25} dashed opacity={0.6} />;
          })}
        {brs.map((br, i) => (
          <FunctionPlot key={i} f={br.f} domain={[Math.max(br.lo, xMin), Math.min(br.hi, xMax)]} />
        ))}
        {dom && !rel && brs.length === 1 && (
          <>
            <Point x={dom[0]} y={brs[0].f(dom[0])} tone="function" radius={4.5} />
            <Point x={dom[1]} y={brs[0].f(dom[1])} tone="function" radius={4.5} />
          </>
        )}
        {showV && <Segment from={[vx, yMin]} to={[vx, yMax]} tone={vPts.length === 1 ? "good" : "bad"} weight={2} dashed />}
        {showH && <Segment from={[xMin, hy]} to={[xMax, hy]} tone={hPts.length <= 1 ? "good" : "bad"} weight={2} dashed />}
        {showV && vPts.map(([x, y], i) => <Point key={`v${i}`} x={x} y={y} tone={vPts.length === 1 ? "good" : "bad"} radius={6} />)}
        {showH && hPts.map(([x, y], i) => <Point key={`h${i}`} x={x} y={y} tone={hPts.length <= 1 ? "good" : "bad"} radius={6} />)}
        {showV && (
          <DragPoint
            x={vx}
            y={0}
            label="세로선 손잡이"
            tone={vPts.length === 1 ? "good" : "bad"}
            constrain={onHorizontal(0, xMin + 0.5, xMax - 0.5)}
            snap={[0.5, 0]}
            keyStep={0.5}
            aria={{ now: vx, min: xMin + 0.5, max: xMax - 0.5 }}
            valueText={() => `세로선 x = ${fmtFrac(vx)}, 곡선과 ${vLabel}`}
            bubble={() => `x = ${fmtFrac(vx)}`}
            onChange={([x]) => setVx(x)}
          />
        )}
        {showH && (
          <DragPoint
            x={0}
            y={hy}
            label="가로선 손잡이"
            tone={hPts.length <= 1 ? "good" : "bad"}
            constrain={onVertical(0, yMin + 0.5, yMax - 0.5)}
            snap={[0, 0.5]}
            keyStep={0.5}
            aria={{ now: hy, min: yMin + 0.5, max: yMax - 0.5 }}
            valueText={() => `가로선 y = ${fmtFrac(hy)}, 곡선과 ${hPts.length}번 만남`}
            bubble={() => `y = ${fmtFrac(hy)}`}
            onChange={([, y]) => setHy(y)}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 축 위의 띠(정의역·공역·치역) */
function AxisBand({ from, to, axis, tone, thin }: { from: number; to: number; axis: "x" | "y"; tone: "geometry" | "gold" | "function"; thin?: boolean }) {
  const s = useStage();
  const cls = tone === "geometry" ? "fill-strand-geometry" : tone === "gold" ? "fill-gold" : "fill-strand-function";
  const w = thin ? 6 : 14;
  if (axis === "x") {
    const x0 = s.sx(Math.max(from, s.xMin)), x1 = s.sx(Math.min(to, s.xMax));
    return <rect x={x0} y={s.sy(0) - w / 2} width={Math.max(0, x1 - x0)} height={w} rx={w / 2} className={cls} opacity={thin ? 0.9 : 0.35} pointerEvents="none" />;
  }
  const y0 = s.sy(Math.min(to, s.yMax)), y1 = s.sy(Math.max(from, s.yMin));
  return <rect x={s.sx(0) - w / 2} y={y0} width={w} height={Math.max(0, y1 - y0)} rx={w / 2} className={cls} opacity={thin ? 0.9 : 0.35} pointerEvents="none" />;
}
