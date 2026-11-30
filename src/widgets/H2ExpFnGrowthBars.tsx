"use client";
/**
 * 한 칸마다 a배(고2 대수, 지수함수).
 * 정수 x마다 막대를 세우고, 오른쪽으로 한 칸 갈 때마다 막대가 a배가 되는 모습(보라 ×a 화살)을 보여 준다.
 * 막대 꼭대기를 매끄럽게 이으면 y = aˣ의 곡선(파랑). x 슬라이더로 칸 사이(2^0.5 같은 곳)도 짚어 볼 수 있다.
 * 대칭이동(y축·x축·원점)과 평행이동(m, n)을 켜면 y = ±a^{±(x − m)} + n으로 바뀌고, 막대는 점근선(주황 점선)에서 잰다.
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
  SvgLabelAt,
  Tex,
  Toggle,
  WidgetFrame,
  arrowHead,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  isLocked,
  roundTo,
  texFrac,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "한 칸마다 a배",
  description: "x가 한 칸 커질 때마다 막대가 a배가 돼요. 막대 꼭대기를 이으면 지수함수 y = aˣ의 그래프가 되고, 밑 a와 평행이동·대칭이동에 따라 모양이 바뀌어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a: 처음 밑. 기본 2
 * - bases: 고를 수 있는 밑 목록. 기본 [1/3, 1/2, 2, 3] (1을 넣으면 '지수함수가 아니에요'를 보여 준다)
 * - bars: 정수 x마다 막대. 기본 true
 * - jumps: 막대 사이 '×a' 화살. 기본 true
 * - curve: 곡선을 보일지(curveToggle이 있으면 처음 값). 기본 true
 * - curveToggle: '곡선 보기' 스위치. 기본 false
 * - probe: 칸 사이 x를 짚는 슬라이더. 기본 false. probeStep 기본 0.5, probeX 처음 값 기본 0.5
 * - reflect: 대칭이동 고르기. 기본 false
 * - shift: m, n 슬라이더(y = a^{x − m} + n). 기본 false. m, n 처음 값 기본 0. mRange·nRange 기본 [-3, 3, 1]
 * - asymptote: 점근선(주황 점선)을 보일지. 기본 false (shift가 켜지면 늘 보인다)
 * - ghost: 옮기거나 뒤집으면 처음 그래프 y = aˣ를 흐린 점선으로. 기본 true
 * - marks: [[x, y], …] 지나야 할 점(초록 고리)
 * - lock: ["a"] 등 — 잠긴 것은 컨트롤이 사라진다
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-3.5, 3.5, -1, 9]
 *
 * onState: { a, m, n, reflect, x, y, curve, throughMarks, isExp }
 *   reflect = "none" | "y" | "x" | "o", (x, y) = 짚은 점(probe가 없으면 x = null).
 */
type Params = {
  a?: number;
  bases?: number[];
  bars?: boolean;
  jumps?: boolean;
  curve?: boolean;
  curveToggle?: boolean;
  probe?: boolean;
  probeStep?: number;
  probeX?: number;
  reflect?: boolean;
  shift?: boolean;
  m?: number;
  n?: number;
  mRange?: number[];
  nRange?: number[];
  asymptote?: boolean;
  ghost?: boolean;
  marks?: number[][];
  lock?: boolean | string[];
  view?: number[];
};

export interface H2ExpFnGrowthBarsState {
  a: number;
  m: number;
  n: number;
  reflect: string;
  x: number | null;
  y: number | null;
  curve: boolean;
  throughMarks: boolean;
  isExp: boolean;
}

const r3 = (v: number[], d: number[]) => (v.length === 3 && v[1] > v[0] && v[2] > 0 ? v : d);
const close = (u: number, v: number) => Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v));

/** 밑의 KaTeX: 2 → "2", 1/2 → "\left(\frac{1}{2}\right)" */
export function texBase(a: number): string {
  const t = texFrac(a);
  return Number.isInteger(a) ? t : `\\left(${t}\\right)`;
}

/** x − m 의 KaTeX */
function texShift(m: number): string {
  if (m === 0) return "x";
  return `x ${m > 0 ? "-" : "+"} ${texFrac(Math.abs(m))}`;
}

export default function H2ExpFnGrowthBars({ params, onState }: WidgetProps<Params, H2ExpFnGrowthBarsState>) {
  const p = withDefaults(params, {
    a: 2,
    bases: [1 / 3, 1 / 2, 2, 3] as number[],
    bars: true,
    jumps: true,
    curve: true,
    curveToggle: false,
    probe: false,
    probeStep: 0.5,
    probeX: 0.5,
    reflect: false,
    shift: false,
    m: 0,
    n: 0,
    mRange: [-3, 3, 1] as number[],
    nRange: [-3, 3, 1] as number[],
    asymptote: false,
    ghost: true,
    marks: [] as number[][],
    lock: false as boolean | string[],
    view: [-3.5, 3.5, -1, 9] as number[],
  });
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-3.5, 3.5, -1, 9];
  const bases = p.bases.filter((b) => b > 0);
  const mR = r3(p.mRange, [-3, 3, 1]);
  const nR = r3(p.nRange, [-3, 3, 1]);
  const lk = (key: string) => isLocked(p.lock, key);

  const [a, setA] = useState(() => (p.a > 0 ? p.a : 2));
  const [m, setM] = useState(() => clamp(roundTo(p.m, mR[2], mR[0]), mR[0], mR[1]));
  const [n, setN] = useState(() => clamp(roundTo(p.n, nR[2], nR[0]), nR[0], nR[1]));
  const [reflect, setReflect] = useState<"none" | "y" | "x" | "o">("none");
  const [curve, setCurve] = useState(p.curve);
  const [xRaw, setX] = useState(p.probeX);

  const sx = reflect === "y" || reflect === "o" ? -1 : 1;
  const sy = reflect === "x" || reflect === "o" ? -1 : 1;
  const f = (x: number) => sy * Math.pow(a, sx * (x - m)) + n;
  const base = (x: number) => Math.pow(a, x);
  const isExp = !close(a, 1);
  const moved = m !== 0 || n !== 0 || reflect !== "none";

  const px = p.probe ? cleanFloat(clamp(roundTo(xRaw, p.probeStep, 0), xMin, xMax)) : null;
  const py = px == null ? null : cleanFloat(f(px));

  const marks = p.marks.filter((mk) => Array.isArray(mk) && mk.length === 2 && mk.every((v) => typeof v === "number"));
  const hit = (mk: number[]) => close(f(mk[0]), mk[1]);
  const throughMarks = marks.length > 0 && marks.every(hit);

  // 곡선 스위치가 있으면 그 값, 없으면 params.curve 그대로(1단계처럼 막대만 보일 때)
  const showCurve = p.curveToggle ? curve : p.curve;
  useReportState(onState, { a, m, n, reflect, x: px, y: py, curve: showCurve, throughMarks, isExp });

  // 식
  const expo = sx === 1 ? texShift(m) : m === 0 ? "-x" : `-(${texShift(m)})`;
  const tail = n === 0 ? "" : ` ${n > 0 ? "+" : "-"} ${texFrac(Math.abs(n))}`;
  const eq = `y = ${sy < 0 ? "-" : ""}${texBase(a)}^{${expo}}${tail}`;
  const showAsym = p.asymptote || p.shift;
  const ratio = Math.pow(a, sx); // 오른쪽으로 한 칸 갈 때 막대가 몇 배

  // 정수 x 막대(무대 안)
  const ks: number[] = [];
  for (let k = Math.ceil(xMin); k <= Math.floor(xMax); k++) ks.push(k);

  const hint = p.probe
    ? "x 슬라이더로 칸 사이를 짚어 보세요"
    : p.shift
      ? "m, n 슬라이더로 그래프를 옮겨 보세요"
      : p.reflect
        ? "대칭이동을 골라 보세요"
        : bases.length > 1 && !lk("a")
          ? "밑 a를 바꿔 보세요"
          : "막대가 한 칸마다 몇 배가 되는지 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout tone="function">
            <Tex>{eq}</Tex>
          </Readout>
          {p.jumps && isExp && (
            <Readout label="오른쪽으로 한 칸" tone="algebra">
              {fmtFrac(ratio)}배{ratio > 1 ? " · 커져요" : " · 작아져요"}
            </Readout>
          )}
          {!isExp && (
            <Readout tone="bad" emphasis>
              a = 1이면 몇 번 곱해도 1 · 지수함수가 아니에요
            </Readout>
          )}
          {reflect === "y" && m === 0 && n === 0 && (
            <Readout label="같은 식" tone="geometry">
              <Tex>{`y = ${texBase(1 / a)}^{x}`}</Tex>
            </Readout>
          )}
          {showAsym && (
            <Readout label="점근선(주황 점선)" tone="gold">
              <Tex>{`y = ${texFrac(n)}`}</Tex>
            </Readout>
          )}
          {px != null && py != null && (
            <Readout label={`x = ${fmtNum(px)}일 때`} tone="function" emphasis>
              y {Number.isInteger(py * 64) && Math.abs(py) < 1000 ? "=" : "≈"} {Number.isInteger(py * 64) ? fmtFrac(py) : fmtNum(py, { digits: 3 })}
            </Readout>
          )}
          {marks.length > 0 &&
            (throughMarks ? (
              <Readout tone="good" emphasis>
                초록 점을 모두 지나요!
              </Readout>
            ) : (
              <Readout label="초록 점">아직 다 지나지 않아요</Readout>
            ))}
        </>
      }
      controls={
        <>
          {bases.length > 1 && !lk("a") && (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="text-sm text-ink-soft">
                밑 <Tex>a</Tex>
              </span>
              <Segmented
                label="밑 a"
                value={a}
                onChange={setA}
                tone="function"
                options={bases.map((b) => ({ value: b, label: fmtFrac(b), ariaLabel: `밑 ${fmtFrac(b)}` }))}
              />
            </div>
          )}
          {p.reflect && (
            <Segmented
              label="대칭이동"
              value={reflect}
              onChange={setReflect}
              tone="geometry"
              options={[
                { value: "none", label: "그대로" },
                { value: "y", label: "y축 대칭" },
                { value: "x", label: "x축 대칭" },
                { value: "o", label: "원점 대칭" },
              ]}
            />
          )}
          {p.shift && !lk("m") && (
            <Slider label={<Tex>m</Tex>} ariaLabel="m" value={m} onChange={setM} min={mR[0]} max={mR[1]} step={mR[2]} format={(v) => fmtFrac(v)} tone="gold" />
          )}
          {p.shift && !lk("n") && (
            <Slider label={<Tex>n</Tex>} ariaLabel="n" value={n} onChange={setN} min={nR[0]} max={nR[1]} step={nR[2]} format={(v) => fmtFrac(v)} tone="gold" />
          )}
          {p.probe && px != null && (
            <Slider label={<Tex>x</Tex>} ariaLabel="x" value={px} onChange={setX} min={xMin} max={xMax} step={p.probeStep} format={(v) => fmtNum(v)} tone="function" />
          )}
          {p.curveToggle && <Toggle label="막대 꼭대기 잇기(곡선)" checked={curve} onChange={setCurve} tone="function" />}
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.68}
        grid
        axes
        label={`좌표평면 위의 ${eq}의 그래프와 정수 x마다 세운 막대`}
      >
        {p.ghost && moved && <FunctionPlot f={base} tone="faint" weight={2} dashed />}
        {showAsym && <Segment from={[xMin, n]} to={[xMax, n]} tone="gold" weight={2} dashed />}
        {p.bars && <Bars ks={ks} f={f} n={n} />}
        {p.bars && p.jumps && isExp && <Jumps ks={ks} f={f} ratio={ratio} />}
        {showCurve && <FunctionPlot f={f} />}
        {/* (m, 1 + n): y = aˣ의 (0, 1)이 옮겨 간 자리 */}
        {inView(m, sy + n, xMin, xMax, yMin, yMax) && <Point x={m} y={sy + n} tone="function" radius={5} />}
        {inView(m, sy + n, xMin, xMax, yMin, yMax) && (!p.bars || moved) && (
          <Label x={m} y={sy + n} place={sy > 0 ? "nw" : "sw"} tone="function" size={13}>
            {`(${fmtFrac(m)}, ${fmtFrac(sy + n)})`}
          </Label>
        )}
        {marks.map((mk, i) => (
          <MarkRing key={i} x={mk[0]} y={mk[1]} hit={hit(mk)} />
        ))}
        {px != null && py != null && inView(px, py, xMin, xMax, yMin, yMax) && (
          <>
            <Segment from={[px, 0]} to={[px, py]} tone="function" weight={1.5} dashed />
            <Segment from={[0, py]} to={[px, py]} tone="function" weight={1.5} dashed />
            <Point x={px} y={py} tone="function" radius={7} />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

const inView = (x: number, y: number, x0: number, x1: number, y0: number, y1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** 정수 x마다 점근선 y = n에서 곡선까지 세운 막대(파랑)와 높이 글자 */
function Bars({ ks, f, n }: { ks: number[]; f: (x: number) => number; n: number }) {
  const s = useStage();
  const w = Math.min(s.unitX * 0.42, 34);
  const showText = s.unitX >= 38;
  return (
    <g pointerEvents="none">
      {ks.map((k) => {
        const top = f(k);
        const h = top - n;
        const yA = s.sy(Math.max(top, n));
        const yB = s.sy(Math.min(top, n));
        const y1 = clamp(yA, s.plot.top, s.plot.bottom);
        const y2 = clamp(yB, s.plot.top, s.plot.bottom);
        if (y2 - y1 < 0.5) return null;
        const cx = s.sx(k);
        const over = yA < s.plot.top; // 위로 넘침
        // 높이 글자: 막대가 충분히 크면 막대 안쪽 끝에 쓴다(꼭대기의 점·곡선·옆 눈금 숫자와 붙지 않게).
        // 작은 막대는 안에 못 쓰니 바깥(끝 너머)에 쓴다.
        const text = fmtFrac(Math.abs(h), { maxDen: 1000 });
        const inside = y2 - y1 >= 20 && text.length * 7.5 <= w + 2;
        // y축 위에 선 막대: 안에 쓸 때는 축 선을 피해 오른쪽 반에, 작아서 못 쓸 때는 꼭대기의 점·y축 눈금 숫자를 피해 막대 오른쪽 옆에
        const onAxis = Math.abs(cx - s.sx(0)) < 1;
        const beside = !inside && onAxis && y2 - y1 >= 10;
        const txtY = inside ? (h > 0 ? y1 + 12 : y2 - 12) : beside ? (y1 + y2) / 2 + 1 : h > 0 ? y1 - 9 : y2 + 10;
        const txtX = inside && onAxis && w >= 24 ? cx + w / 4 : beside ? cx + w / 2 + 4 + text.length * 3.5 : cx;
        return (
          <g key={k}>
            <rect x={cx - w / 2} y={y1} width={w} height={y2 - y1} rx={3} className="fill-strand-function-soft stroke-strand-function" strokeWidth={1.5} />
            {showText && !over && (
              <SvgLabelAt px={txtX} py={txtY} place="c" text={text} tone="function" size={12} weight="bold" />
            )}
            {over && (
              <text x={cx} y={s.plot.top + 14} textAnchor="middle" fontSize={12} className="fill-ink-soft">
                ↑
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** 이웃한 막대 꼭대기 사이의 '×a' 화살(보라) */
function Jumps({ ks, f, ratio }: { ks: number[]; f: (x: number) => number; ratio: number }) {
  const s = useStage();
  if (s.unitX < 30) return null;
  const lab = `×${fmtFrac(ratio)}`;
  return (
    <g pointerEvents="none">
      {ks.slice(0, -1).map((k) => {
        const y1 = s.sy(f(k));
        const y2 = s.sy(f(k + 1));
        if (Math.min(y1, y2) < s.plot.top + 4 || Math.max(y1, y2) > s.plot.bottom) return null;
        const x1 = s.sx(k) + 4;
        const x2 = s.sx(k + 1) - 4;
        const off = s.unitX >= 38 ? 20 : 8;
        const top = Math.min(y1, y2) - off - 16;
        const d = `M${x1} ${y1 - off}Q${(x1 + x2) / 2} ${top} ${x2} ${y2 - off}`;
        // 화살촉 방향: 끝점에서 조절점 반대쪽
        const ux = x2 - (x1 + x2) / 2, uy = y2 - off - top;
        const L = Math.hypot(ux, uy) || 1;
        return (
          <g key={k}>
            <path d={d} fill="none" className="stroke-strand-algebra" strokeWidth={1.8} />
            <path d={arrowHead([x2, y2 - off], ux / L, uy / L, 7)} className="fill-strand-algebra" />
            {s.unitX >= 44 && (
              <SvgLabelAt px={(x1 + x2) / 2} py={(y1 + y2 - 2 * off + 2 * top) / 4 - 2} place="n" text={lab} tone="algebra" size={12} weight="bold" />
            )}
          </g>
        );
      })}
    </g>
  );
}

function MarkRing({ x, y, hit }: { x: number; y: number; hit: boolean }) {
  const s = useStage();
  if (!inView(x, y, s.xMin, s.xMax, s.yMin, s.yMax)) return null;
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={9} className={hit ? "fill-good-soft stroke-good" : "fill-none stroke-good"} strokeWidth={2.5} />
      <circle cx={s.sx(x)} cy={s.sy(y)} r={2.5} className="fill-good" />
    </g>
  );
}
