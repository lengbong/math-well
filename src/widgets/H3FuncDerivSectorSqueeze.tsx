"use client";
/**
 * 부채꼴 끼워 넣기(고3 미적분Ⅱ, 삼각함수의 극한).
 * 반지름 1인 원에서 중심각 x(라디안)를 정하면
 *   mode "length": 파란 높이 sin x < 금색 호 x < 초록 접선 조각 tan x
 *   mode "area":   파란 삼각형 ½sin x < 금색 부채꼴 ½x < 초록 삼각형 ½tan x
 * '자동 확대'를 켜면 x가 작아질수록 점 A 둘레를 크게 확대해 늘 같은 크기로 보여 준다.
 * 확대해 보면 세 길이(넓이)가 거의 같아진다: sin x / x → 1.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Slider, Stage, Tex, Toggle, WidgetFrame, clamp, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "부채꼴 끼워 넣기",
  description: "중심각 x를 줄이면서 sin x, 호의 길이 x, tan x를 비교하고, 확대해 보면 셋이 같아지는 것을 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - x: 처음 중심각(라디안). 기본 0.8
 * - mode: "length" | "area". 기본 "length"
 * - modes: 길이/넓이 바꾸기 버튼을 둘지. 기본 false
 * - zoom: '자동 확대'를 처음부터 켤지. 기본 false
 *
 * onState: { x, deg, mode, zoom, sin, tan, ratio, ratioTan }   ratio = sin x / x, ratioTan = x / tan x
 */
type Params = { x?: number; mode?: string; modes?: boolean; zoom?: boolean };
export interface H3FuncDerivSectorSqueezeState {
  x: number;
  deg: number;
  mode: string;
  zoom: boolean;
  sin: number;
  tan: number;
  ratio: number;
  ratioTan: number;
}

type Mode = "length" | "area";
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const f4 = (v: number) => fmtNum(v, { digits: 4, fixed: true });
const XMIN = 0.02, XMAX = 0.9;

export default function H3FuncDerivSectorSqueeze({ params, onState }: WidgetProps<Params, H3FuncDerivSectorSqueezeState>) {
  const p = withDefaults(params, { x: 0.8, mode: "length" as string, modes: false, zoom: false });
  const [x, setX] = useState(() => clamp(Math.round(p.x * 100) / 100, XMIN, XMAX));
  const [mode, setMode] = useState<Mode>(() => (p.mode === "area" ? "area" : "length"));
  const [zoom, setZoom] = useState(p.zoom);
  const s = Math.sin(x), t = Math.tan(x);
  const z = zoom ? Math.max(1, 0.95 / t) : 1;
  const deg = (x * 180) / Math.PI;
  useReportState(onState, { x, deg: Math.round(deg * 10) / 10, mode, zoom, sin: r4(s), tan: r4(t), ratio: r4(s / x), ratioTan: r4(x / t) });

  const half = mode === "area" ? "\\tfrac{1}{2}" : "";
  return (
    <WidgetFrame
      hint="중심각 x를 줄여 보세요. '자동 확대'를 켜면 작은 그림을 크게 볼 수 있어요"
      readout={
        <>
          <Readout label={mode === "area" ? "파란 삼각형" : "파란 높이"} tone="function">
            <Tex>{`${half}\\sin x = ${f4(mode === "area" ? s / 2 : s)}`}</Tex>
          </Readout>
          <Readout label={mode === "area" ? "금색 부채꼴" : "금색 호"} tone="gold">
            <Tex>{`${half}x = ${f4(mode === "area" ? x / 2 : x)}`}</Tex>
          </Readout>
          <Readout label={mode === "area" ? "초록 삼각형" : "초록 접선 조각"} tone="geometry">
            <Tex>{`${half}\\tan x = ${f4(mode === "area" ? t / 2 : t)}`}</Tex>
          </Readout>
          <Readout label="비율" emphasis tone={s / x > 0.999 ? "good" : "ink"}>
            <Tex>{`\\frac{\\sin x}{x} = ${f4(s / x)}`}</Tex>
          </Readout>
        </>
      }
      controls={
        <>
          <Slider
            label="중심각 x"
            value={x}
            onChange={(v) => setX(Math.round(v * 100) / 100)}
            min={XMIN}
            max={XMAX}
            step={0.01}
            format={(v) => `${v.toFixed(2)} (약 ${fmtNum((v * 180) / Math.PI, { digits: 1 })}°)`}
            valueText={(v) => `${v.toFixed(2)} 라디안, 약 ${fmtNum((v * 180) / Math.PI, { digits: 1 })}도`}
            tone="gold"
          />
          <Toggle label="자동 확대" checked={zoom} onChange={setZoom} tone="brand" />
          {p.modes && (
            <Segmented
              label="비교할 것"
              value={mode}
              onChange={setMode}
              options={[
                { value: "length", label: "길이로" },
                { value: "area", label: "넓이로" },
              ]}
            />
          )}
        </>
      }
    >
      <Stage xMin={-0.2} xMax={1.32} yMin={-0.16} yMax={1.32} grid={false} axes={false} maxHeight={440} label={`반지름 1인 원, 중심각 ${x.toFixed(2)} 라디안의 부채꼴${zoom && z > 1 ? `, ${Math.round(z)}배 확대` : ""}`}>
        <Figure x={x} z={z} mode={mode} />
      </Stage>
    </WidgetFrame>
  );
}

/** 확대: 점 A(1, 0)를 고정하고 z배 */
function Figure({ x, z, mode }: { x: number; z: number; mode: Mode }) {
  const st = useStage();
  const m = (X: number, Y: number): [number, number] => st.toSvg([1 + (X - 1) * z, Y * z]);
  const c = Math.cos(x), s = Math.sin(x), t = Math.tan(x);
  const O = m(0, 0), A = m(1, 0), P = m(c, s), T = m(1, t), H = m(c, 0);
  const arc = (r: number, n = 60) => {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (x * i) / n;
      const q = m(r * Math.cos(a), r * Math.sin(a));
      d += (i ? "L" : "M") + q[0] + " " + q[1];
    }
    return d;
  };
  // 확대하면 O가 무대 왼쪽 밖으로 멀리 나간다. 아주 긴 도형은 가로 스크롤을 만들 수 있어 왼쪽 끝에서 직접 자른다.
  const L = st.plot.left - 4;
  const clipPoly = (q: [number, number][]): [number, number][] => {
    const out: [number, number][] = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      const ina = a[0] >= L, inb = b[0] >= L;
      if (ina) out.push(a);
      if (ina !== inb) {
        const k = (L - a[0]) / (b[0] - a[0]);
        out.push([L, a[1] + (b[1] - a[1]) * k]);
      }
    }
    return out;
  };
  const pts = (...q: [number, number][]) => clipPoly(q).map((v) => v.join(",")).join(" ");
  const arcPts = (n = 60): [number, number][] => Array.from({ length: n + 1 }, (_, i) => m(Math.cos((x * i) / n), Math.sin((x * i) / n)));
  const seg = (a: [number, number], b: [number, number]) => {
    const c = clipPoly([a, b]);
    return c.length >= 2 ? { x1: c[0][0], y1: c[0][1], x2: c[1][0], y2: c[1][1] } : { x1: 0, y1: 0, x2: 0, y2: 0 };
  };
  const clip = `url(#${st.clipId})`;
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const lab = (q: [number, number], text: string, cls: string, dx = 0, dy = 0, anchor: "start" | "middle" | "end" = "middle") => (
    <text x={q[0] + dx} y={q[1] + dy} textAnchor={anchor} className={cls} fontSize={14} fontWeight={700} style={{ paintOrder: "stroke", stroke: "var(--color-surface)", strokeWidth: 4 }}>
      {text}
    </text>
  );
  // 화면에 보이는 크기(px)로 글자를 숨길지 정한다
  const tall = Math.abs(T[1] - A[1]);
  return (
    <g pointerEvents="none">
      {/* 바탕: 원의 일부와 x축 */}
      <line x1={st.plot.left} y1={A[1]} x2={st.plot.right} y2={A[1]} className="stroke-ink-faint" strokeWidth={1} />
      <path d={(() => {
        let d = "";
        const lo = -0.05, hi = Math.min(Math.PI / 2, x * 1.8 + 0.05);
        for (let i = 0; i <= 80; i++) {
          const a = lo + ((hi - lo) * i) / 80;
          const q = m(Math.cos(a), Math.sin(a));
          d += (i ? "L" : "M") + q[0] + " " + q[1];
        }
        return d;
      })()} className="stroke-ink-faint" strokeWidth={1.5} fill="none" clipPath={clip} />
      {mode === "area" ? (
        <>
          <polygon points={pts(O, A, T)} className="fill-strand-geometry" opacity={0.25} clipPath={clip} />
          <polygon points={pts(O, ...arcPts())} className="fill-gold" opacity={0.35} clipPath={clip} />
          <polygon points={pts(O, A, P)} className="fill-strand-function" opacity={0.45} clipPath={clip} />
          <polygon points={pts(O, A, T)} className="stroke-strand-geometry" strokeWidth={2} fill="none" clipPath={clip} />
          <polygon points={pts(O, A, P)} className="stroke-strand-function" strokeWidth={2} fill="none" clipPath={clip} />
          <path d={arc(1)} className="stroke-gold" strokeWidth={3} fill="none" clipPath={clip} />
        </>
      ) : (
        <>
          <line {...seg(O, T)} className="stroke-ink-faint" strokeWidth={1.5} clipPath={clip} />
          <line {...seg(O, A)} className="stroke-ink-faint" strokeWidth={1.5} clipPath={clip} />
          <line x1={A[0]} y1={A[1]} x2={T[0]} y2={T[1]} className="stroke-strand-geometry" strokeWidth={5} strokeLinecap="round" clipPath={clip} />
          <path d={arc(1)} className="stroke-gold" strokeWidth={5} fill="none" strokeLinecap="round" clipPath={clip} />
          <line x1={H[0]} y1={H[1]} x2={P[0]} y2={P[1]} className="stroke-strand-function" strokeWidth={5} strokeLinecap="round" clipPath={clip} />
        </>
      )}
      {/* 점과 이름 */}
      {O[0] > st.plot.left && (
        <>
          <circle cx={O[0]} cy={O[1]} r={4} className="fill-ink" />
          {lab(O, "O", "fill-ink", 0, 18)}
          {mode === "length" && tall > 40 && lab(mid(O, A), "1", "fill-ink-soft", 0, 18)}
        </>
      )}
      <circle cx={A[0]} cy={A[1]} r={4} className="fill-ink" />
      {lab(A, "A", "fill-ink", 10, 18)}
      <circle cx={P[0]} cy={P[1]} r={4.5} className="fill-ink" />
      {lab(P, "P", "fill-ink", -10, -8, "end")}
      <circle cx={T[0]} cy={T[1]} r={4} className="fill-strand-geometry" />
      {lab(T, "T", "fill-strand-geometry", 10, 0, "start")}
      {mode === "length" && tall > 40 && (
        <>
          {lab(mid(H, P), "sin x", "fill-strand-function", -8, 4, "end")}
          {lab(mid(A, T), "tan x", "fill-strand-geometry", 10, 4, "start")}
        </>
      )}
      {z > 1.05 && lab([st.plot.left + 6, st.plot.top + 16], `${fmtNum(z, { digits: 0 })}배 확대`, "fill-brand", 0, 0, "start")}
    </g>
  );
}
