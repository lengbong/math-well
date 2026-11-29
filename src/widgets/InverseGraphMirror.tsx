"use client";
/**
 * 함수의 그래프 위의 점 P(a, b)를 끌면, x좌표와 y좌표를 맞바꾼 점 P′(b, a)가 따라 움직이며 자취를 남긴다.
 * 자취가 모이면 직선 y = x에 대하여 대칭인 그래프(역함수의 그래프)가 드러난다.
 *
 * params
 * - kind: "linear"(y = ax + b, 기본) | "square"(y = x², x ≥ 0) | "squareAll"(y = x², 모든 실수 — 거꾸로 돌리면 함수가 아니다)
 * - a, b: 일차함수의 처음 값. 기본 2, -2. aRange 기본 [-3, 3, 0.5](0은 건너뛴다), bRange 기본 [-4, 4, 1]
 * - px: 처음 P의 x좌표. 기본 1
 * - showInverse: 대칭인 그래프를 처음부터 보일지. 기본 false
 * - showEquation: 역함수의 식을 보일지(그래프를 켰을 때). 기본 true
 * - marks: [[x, y], …] 역함수의 그래프가 지나가야 할 점(퍼즐용, 초록 고리)
 * - lock: true | ["a", "b", "inverse"] — "inverse"를 잠그면 그래프 보기 스위치가 사라진다
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 *
 * onState: { kind, a, b, px, py, onLine, showInverse, invA, invB, trail, throughMarks }
 *   invA, invB: 일차함수일 때 역함수 y = invA·x + invB의 계수(아니면 null). onLine: P가 직선 y = x 위에 있다.
 *   trail: 지금까지 남긴 P′의 개수.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  ParametricPlot,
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
  fmtFrac,
  isLocked,
  onGraph,
  roundTo,
  texFrac,
  texLinear,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "y = x 거울과 역함수",
  description: "그래프 위의 점의 x좌표와 y좌표를 맞바꾼 점을 모아, 역함수의 그래프가 직선 y = x에 대하여 대칭임을 봐요.",
  strand: "function",
  lab: true,
};

type Kind = "linear" | "square" | "squareAll";
type Params = {
  kind?: Kind;
  a?: number;
  b?: number;
  aRange?: number[];
  bRange?: number[];
  px?: number;
  showInverse?: boolean;
  showEquation?: boolean;
  marks?: number[][];
  lock?: boolean | string[];
  view?: number[];
};

export interface InverseGraphMirrorState {
  kind: Kind;
  a: number;
  b: number;
  px: number;
  py: number;
  onLine: boolean;
  showInverse: boolean;
  invA: number | null;
  invB: number | null;
  trail: number;
  throughMarks: boolean;
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;
const STEP = 0.5;

export default function InverseGraphMirror({ params, onState }: WidgetProps<Params, InverseGraphMirrorState>) {
  const r = withDefaults(params, {
    kind: "linear" as string,
    a: 2,
    b: -2,
    aRange: [-3, 3, 0.5] as number[],
    bRange: [-4, 4, 1] as number[],
    px: 1,
    showInverse: false,
    showEquation: true,
    marks: [] as number[][],
    lock: false as boolean | string[],
    view: [-6, 6, -6, 6] as number[],
  });
  const kind: Kind = r.kind === "square" || r.kind === "squareAll" ? r.kind : "linear";
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-6, 6, -6, 6];
  const aR = range3(r.aRange, [-3, 3, 0.5]);
  const bR = range3(r.bRange, [-4, 4, 1]);
  const q3 = (v: number, rg: [number, number, number]) => cleanFloat(clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]));
  const lk = (k: string) => isLocked(r.lock, k);

  const [a, setA] = useState(() => {
    const v = q3(r.a, aR);
    return v === 0 ? 1 : v;
  });
  const setANonZero = (v: number) => setA((cur) => (v === 0 ? cleanFloat(cur > 0 ? -aR[2] : aR[2]) : v));
  const [b, setB] = useState(() => q3(r.b, bR));
  const [pxRaw, setPx] = useState(r.px);
  const [showInverse, setShowInverse] = useState(r.showInverse);
  const [trail, setTrail] = useState<number[]>([]);

  const f = (x: number): number => (kind === "linear" ? a * x + b : kind === "square" && x < 0 ? NaN : x * x);

  // P가 다닐 수 있는 x: P와 P′가 모두 무대 안에 있는 곳(0.5 간격)
  const inside = (x: number) => {
    const y = f(x);
    return Number.isFinite(y) && x >= xMin + 0.2 && x <= xMax - 0.2 && y >= yMin + 0.2 && y <= yMax - 0.2 && y >= xMin + 0.2 && y <= xMax - 0.2 && x >= yMin + 0.2 && x <= yMax - 0.2;
  };
  const cands: number[] = [];
  for (let x = Math.ceil(xMin / STEP) * STEP; x <= xMax + 1e-9; x += STEP) if (inside(cleanFloat(x))) cands.push(cleanFloat(x));
  const px = cands.length ? cands.reduce((best, x) => (Math.abs(x - pxRaw) < Math.abs(best - pxRaw) ? x : best), cands[0]) : 0;
  const py = cleanFloat(f(px));
  const pLo = cands.length ? cands[0] : 0;
  const pHi = cands.length ? cands[cands.length - 1] : 0;

  const invA = kind === "linear" ? cleanFloat(1 / a) : null;
  const invB = kind === "linear" ? cleanFloat(-b / a) : null;
  const marks = r.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  // 역함수의 그래프가 (mx, my)를 지난다 = 원래 그래프가 (my, mx)를 지난다
  const hit = (m: number[]) => Math.abs(f(m[1]) - m[0]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  const onLine = Math.abs(px - py) < 1e-9;
  const trailPts = trail.filter((x) => inside(x) && x !== px);

  useReportState(onState, { kind, a, b, px, py, onLine, showInverse, invA, invB, trail: trailPts.length + 1, throughMarks });

  const movePx = (x: number) => {
    setTrail((t) => (t.includes(px) ? t : [...t, px]));
    setPx(x);
  };
  const changeCoef = (set: (v: number) => void) => (v: number) => {
    setTrail([]);
    set(v);
  };

  const fTex = kind === "linear" ? texLinear(a, b, { frac: true }) : kind === "square" ? "y = x^{2}\\ (x \\ge 0)" : "y = x^{2}";
  const invTex = kind === "linear" ? texLinear(invA ?? 1, invB ?? 0, { frac: true }) : kind === "square" ? "y = \\sqrt{x}" : "x = y^{2}";
  const tMax = Math.max(Math.abs(xMin), Math.abs(xMax), Math.abs(yMin), Math.abs(yMax));

  return (
    <WidgetFrame
      hint="그래프 위의 점 P(●)를 끌어 보세요. 좌표를 맞바꾼 점 P′가 자취를 남겨요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{fTex}</Tex>
          </Readout>
          <Readout label="P" tone="function">
            <Tex>{`(${texFrac(px)},\\ ${texFrac(py)})`}</Tex>
          </Readout>
          <Readout label="P′" tone="gold" emphasis>
            <Tex>{`(${texFrac(py)},\\ ${texFrac(px)})`}</Tex>
          </Readout>
          {showInverse &&
            r.showEquation &&
            (kind === "squareAll" ? (
              <Readout label="대칭인 곡선" tone="bad">
                x 하나에 y가 둘이라 함수가 아니에요
              </Readout>
            ) : (
              <Readout label="역함수" tone="gold">
                <Tex>{invTex}</Tex>
              </Readout>
            ))}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>역함수의 그래프가 초록 점을 모두 지나요!</Readout> : <Readout label="초록 점">역함수의 그래프가 아직 다 지나지 않아요</Readout>)}
        </>
      }
      controls={
        <>
          {kind === "linear" && !lk("a") && (
            <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={changeCoef(setANonZero)} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {kind === "linear" && !lk("b") && (
            <Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={changeCoef(setB)} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone="function" />
          )}
          {!lk("inverse") && <Toggle label="대칭인 그래프 보기" checked={showInverse} onChange={setShowInverse} tone="gold" />}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 그래프 ${fTex}와 직선 y = x`}>
        <MirrorLine />
        {showInverse && <ParametricPlot xy={(t) => [f(t), t]} t={[kind === "square" ? 0 : -tMax, tMax]} tone="gold" weight={2.5} />}
        <FunctionPlot f={f} />
        {kind === "square" && <Point x={0} y={0} tone="function" radius={4} />}
        {trailPts.map((x) => (
          <Point key={x} x={f(x)} y={x} tone="gold" radius={3.5} opacity={0.75} />
        ))}
        {!onLine && <Segment from={[px, py]} to={[py, px]} tone="gold" weight={1.5} dashed opacity={0.8} />}
        <Point x={py} y={px} tone="gold" radius={6} />
        {marks.map((m, i) => (
          <MarkRing key={i} x={m[0]} y={m[1]} hit={hit(m)} />
        ))}
        {!onLine && (
          <Label x={py} y={px} place={px > py ? "nw" : "se"} tone="gold" size={13}>
            P′
          </Label>
        )}
        <DragPoint
          x={px}
          y={py}
          label="그래프 위의 점 P"
          tone="function"
          constrain={onGraph(f, pLo, pHi)}
          snap={[STEP, 0]}
          keyStep={STEP}
          aria={{ now: px, min: pLo, max: pHi }}
          valueText={() => `P의 x좌표 ${fmtFrac(px)}, y좌표 ${fmtFrac(py)}`}
          bubble={() => `P(${fmtFrac(px)}, ${fmtFrac(py)})`}
          onChange={(pt) => movePx(pt[0])}
        />
      </Stage>
    </WidgetFrame>
  );
}

/** 직선 y = x(점선)와 이름표. 이름표는 왼쪽 아래 끝, 선의 오른쪽 아래에 둔다. */
function MirrorLine() {
  const s = useStage();
  const lo = Math.max(s.xMin, s.yMin);
  const hi = Math.min(s.xMax, s.yMax);
  return (
    <>
      <Segment from={[lo, lo]} to={[hi, hi]} tone="soft" weight={1.5} dashed opacity={0.75} />
      <Label x={lo + 0.9} y={lo + 0.35} place="e" gap={4} tone="soft" size={13}>
        y = x
      </Label>
    </>
  );
}

function MarkRing({ x, y, hit }: { x: number; y: number; hit: boolean }) {
  const s = useStage();
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={9} className={hit ? "fill-good-soft stroke-good" : "fill-none stroke-good"} strokeWidth={2.5} />
      <circle cx={s.sx(x)} cy={s.sy(y)} r={2.5} className="fill-good" />
    </g>
  );
}
