"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Line,
  PlaybackControls,
  Polygon,
  Readout,
  Segment,
  Stage,
  Stepper,
  Toggle,
  WidgetFrame,
  isLocked,
  tone as toneOf,
  useAnimation,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다각형의 내각과 외각",
  description: "볼록다각형의 꼭짓점을 끌어 모양을 바꿔도 내각의 합과 외각의 합이 변하지 않는 것을 보고, 둘레를 한 바퀴 걸으며 외각을 모아 봐요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "interior"(내각과 삼각형 나누기, 기본) | "exterior"(외각, 둘레 걷기, 외각 모으기) | "regular"(정다각형)
 * - n: 꼭짓점 수. interior·exterior는 3~8, regular는 3~12. 기본 5
 * - parallel: (interior, n=3) 꼭짓점 A를 지나고 BC에 평행한 직선 토글을 보일지. 기본 true
 * - both: (exterior) 내각도 함께 표시. 삼각형이면 "C의 외각 = ∠A + ∠B"를 값 표시줄에 보인다. 기본 false
 * - lock: true | ["n", "drag"] — n이 잠기면 꼭짓점 수를 못 바꾸고, drag가 잠기면 꼭짓점을 못 끈다
 *
 * onState: { mode, n, interiorSum, exteriorSum, interior: number[], exterior: number[], oneInterior, oneExterior }
 *   interior/exterior: 화면에 보이는 각(정수, 합이 정확히 맞게 반올림), oneInterior/oneExterior: 정다각형의 한 각(regular에서만, 아니면 null)
 */
type Mode = "interior" | "exterior" | "regular";
type Params = { mode?: Mode; n?: number; parallel?: boolean; both?: boolean; lock?: boolean | string[] };
export type PolygonAngleWalkState = {
  mode: Mode;
  n: number;
  interiorSum: number;
  exteriorSum: number;
  interior: number[];
  exterior: number[];
  oneInterior: number | null;
  oneExterior: number | null;
};

const NAMES = "ABCDEFGHIJKL";
const R = 2.4;
const PALETTE: Tone[] = ["geometry", "gold", "brand", "algebra", "function", "number", "data", "bad"];

/** 처음 모양: 조금 찌그러진 볼록다각형(반시계 방향) */
function startShape(n: number, regular = false): Vec2[] {
  const jitter = [0.15, -0.2, 0.25, -0.1, 0.2, -0.25, 0.1, -0.15];
  return Array.from({ length: n }, (_, i) => {
    const th = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n + (regular ? 0 : jitter[i % 8] * 0.5);
    const r = regular ? R : R * (1 + jitter[(i + 3) % 8] * 0.5);
    const p: Vec2 = [r * Math.cos(th), r * Math.sin(th)];
    return regular ? p : [Math.round(p[0] * 4) / 4, Math.round(p[1] * 4) / 4];
  });
}

/** 꼭짓점 i에서 도는 각(외각, 도). 반시계 다각형이면 양수 */
function turns(P: Vec2[]): number[] {
  const n = P.length;
  return P.map((_, i) => {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n];
    const u: Vec2 = [b[0] - a[0], b[1] - a[1]], w: Vec2 = [c[0] - b[0], c[1] - b[1]];
    return (Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI;
  });
}
/** 모든 외각이 3°~177°인 볼록다각형인지 */
const isConvex = (P: Vec2[]) => turns(P).every((t) => t > 3 && t < 177);

/** 합이 total이 되도록 정수로 반올림(큰 나머지 방식) */
function roundToSum(xs: number[], total: number): number[] {
  const fl = xs.map(Math.floor);
  let rest = total - fl.reduce((s, v) => s + v, 0);
  const order = xs.map((x, i) => [x - Math.floor(x), i] as const).sort((p, q) => q[0] - p[0]);
  const out = [...fl];
  for (const [, i] of order) {
    if (rest <= 0) break;
    out[i] += 1;
    rest -= 1;
  }
  return out;
}

export default function PolygonAngleWalk({ params, onState }: WidgetProps<Params, PolygonAngleWalkState>) {
  const p = withDefaults(params, { mode: "interior" as string, n: 5, parallel: true, both: false, lock: false as boolean | string[] });
  const mode: Mode = p.mode === "exterior" || p.mode === "regular" ? p.mode : "interior";
  const [nMin, nMax] = mode === "regular" ? [3, 12] : [3, 8];
  const n0 = Math.max(nMin, Math.min(nMax, Math.round(p.n)));
  const [n, setN] = useState(n0);
  const [P, setP] = useState<Vec2[]>(() => startShape(n0, mode === "regular"));
  const [tri, setTri] = useState(false);
  const [par, setPar] = useState(false);
  const lockN = isLocked(p.lock, "n"), lockDrag = isLocked(p.lock, "drag") || mode === "regular";

  const changeN = (k: number) => {
    setN(k);
    setP(startShape(k, mode === "regular"));
    setTri(false);
    setPar(false);
  };

  const ext = turns(P);
  const extShown = roundToSum(ext, 360);
  const intShown = extShown.map((e) => 180 - e);
  const interiorSum = 180 * (n - 2);
  const regular = mode === "regular";
  const oneExt = regular ? 360 / n : null;
  const oneInt = regular ? 180 - 360 / n : null;
  useReportState(onState, { mode, n, interiorSum, exteriorSum: 360, interior: intShown, exterior: extShown, oneInterior: oneInt, oneExterior: oneExt });

  // 둘레 걷기: 변마다 걷기 1초, 돌기 0.8초
  const MOVE = 1, TURN = 0.8;
  const anim = useAnimation({ duration: n * (MOVE + TURN), loop: false });

  const fmt = (x: number) => (Number.isInteger(x) ? `${x}` : x.toFixed(1).replace(/\.0$/, ""));

  let readout;
  if (mode === "interior") {
    readout = (
      <>
        <Readout label="내각의 합" tone="geometry" emphasis>
          {intShown.join(" + ")} = {interiorSum}°
        </Readout>
        {tri && (
          <Readout label="삼각형으로 나누면" tone="gold">
            180° × {n - 2} = {interiorSum}°
          </Readout>
        )}
      </>
    );
  } else if (mode === "exterior") {
    let walked = 0;
    const k = Math.min(n, Math.floor(anim.t / (MOVE + TURN)));
    const ph = anim.t - k * (MOVE + TURN);
    for (let i = 0; i < k; i++) walked += ext[(i + 1) % n];
    if (k < n && ph > MOVE) walked += ext[(k + 1) % n] * Math.min(1, (ph - MOVE) / TURN);
    readout = (
      <>
        {p.both && n === 3 ? (
          <Readout label="C의 외각" tone="geometry" emphasis>
            {extShown[0]}° = ∠A {intShown[1]}° + ∠B {intShown[2]}°
          </Readout>
        ) : (
          <Readout label="외각의 합" tone="geometry" emphasis>
            {extShown.join(" + ")} = 360°
          </Readout>
        )}
        <Readout label="걸으며 돈 각" tone="brand" emphasis={anim.done}>
          {anim.done ? "360° · 한 바퀴!" : `${Math.round(walked)}°`}
        </Readout>
      </>
    );
  } else {
    readout = (
      <>
        <Readout label="내각의 합">{interiorSum}°</Readout>
        <Readout label="한 내각" tone="geometry" emphasis>
          {fmt(oneInt!)}°
        </Readout>
        <Readout label="한 외각" tone="brand" emphasis>
          {fmt(oneExt!)}°
        </Readout>
      </>
    );
  }

  return (
    <WidgetFrame
      hint={lockDrag ? undefined : "꼭짓점을 끌어 모양을 바꿔 보세요"}
      readout={readout}
      controls={
        <>
          {!lockN && <Stepper label={regular ? "정다각형의 변의 수" : "꼭짓점의 수"} value={n} onChange={changeN} min={nMin} max={nMax} />}
          {mode === "interior" && <Toggle label="한 꼭짓점에서 대각선 긋기" checked={tri} onChange={setTri} tone="gold" />}
          {mode === "interior" && n === 3 && p.parallel && <Toggle label="A를 지나고 BC에 평행한 직선" checked={par} onChange={setPar} tone="brand" />}
          {mode === "exterior" && <PlaybackControls anim={anim} />}
        </>
      }
    >
      <Stage
        xMin={mode === "exterior" ? -3.6 : -3.4}
        xMax={mode === "exterior" ? 6.2 : 3.4}
        yMin={-3.1}
        yMax={3.1}
        maxHeight={380}
        label={`${n}각형. 내각의 합 ${interiorSum}도, 외각의 합 360도`}
      >
        {tri &&
          Array.from({ length: n - 2 }, (_, i) => (
            <Polygon key={i} points={[P[0], P[i + 1], P[i + 2]]} tone={i % 2 ? "gold" : "geometry"} weight={0} fillOpacity={0.16} />
          ))}
        <Polygon points={P} tone="ink" weight={2.5} fillOpacity={tri ? 0 : 0.05} />
        {tri && P.slice(2, n - 1).map((q, i) => <Segment key={i} from={P[0]} to={q} tone="gold" dashed weight={2} />)}
        {mode === "exterior" &&
          P.map((q, i) => {
            const prev = P[(i - 1 + n) % n];
            const d: Vec2 = [q[0] - prev[0], q[1] - prev[1]];
            const L = Math.hypot(d[0], d[1]) || 1;
            const ext1: Vec2 = [q[0] + (d[0] / L) * 1.3, q[1] + (d[1] / L) * 1.3];
            return <Segment key={`x${i}`} from={q} to={ext1} tone="soft" dashed weight={1.75} />;
          })}
        {P.map((q, i) => {
          const prev = P[(i - 1 + n) % n], next = P[(i + 1) % n];
          if (mode === "exterior") {
            const d: Vec2 = [q[0] - prev[0], q[1] - prev[1]];
            const far: Vec2 = [q[0] + d[0], q[1] + d[1]];
            return (
              <g key={`m${i}`}>
                {p.both && <AngleMark vertex={q} a={next} b={prev} radius={18} tone="soft" label={`${intShown[i]}°`} right={false} />}
                <AngleMark vertex={q} a={far} b={next} radius={26} tone={PALETTE[i % 8]} label={`${extShown[i]}°`} right={false} />
              </g>
            );
          }
          if (regular && i > 0) return <AngleMark key={`m${i}`} vertex={q} a={next} b={prev} radius={18} tone="geometry" />;
          return <AngleMark key={`m${i}`} vertex={q} a={next} b={prev} radius={regular ? 22 : 24} tone={tri ? "gold" : "geometry"} label={regular ? `${fmt(oneInt!)}°` : `${intShown[i]}°`} right={false} />;
        })}
        {par && n === 3 && <ParallelHelper A={P[1]} B={P[2]} C={P[0]} />}
        {P.map((q, i) => {
          const c: Vec2 = [P.reduce((s, v) => s + v[0], 0) / n, P.reduce((s, v) => s + v[1], 0) / n];
          const d: Vec2 = [q[0] - c[0], q[1] - c[1]];
          const L = Math.hypot(d[0], d[1]) || 1;
          const name = n === 3 ? "CAB"[i] : NAMES[i];
          return (
            <Label key={`l${i}`} x={q[0] + (d[0] / L) * 0.45} y={q[1] + (d[1] / L) * 0.45} place="c" weight="bold">
              {name}
            </Label>
          );
        })}
        {mode === "exterior" && <Walker P={P} ext={ext} t={anim.t} move={MOVE} turn={TURN} />}
        {mode === "exterior" && <GatherDisc ext={ext} center={[5.05, 1.75]} r={1.05} />}
        {!lockDrag &&
          P.map((q, i) => (
            <DragPoint
              key={`d${i}`}
              x={q[0]}
              y={q[1]}
              snap={0.25}
              label={`꼭짓점 ${n === 3 ? "CAB"[i] : NAMES[i]}`}
              tone="brand"
              radius={6}
              onChange={(np) => {
                const next = P.map((v, j) => (j === i ? np : v));
                if (isConvex(next)) setP(next);
              }}
              valueText={() => `내각 ${intShown[i]}도`}
            />
          ))}
      </Stage>
    </WidgetFrame>
  );
}

/** 삼각형: A를 지나고 BC에 평행한 직선과 엇각 */
function ParallelHelper({ A, B, C }: { A: Vec2; B: Vec2; C: Vec2 }) {
  const d: Vec2 = [C[0] - B[0], C[1] - B[1]];
  const L = Math.hypot(d[0], d[1]) || 1;
  const u: Vec2 = [d[0] / L, d[1] / L];
  const left: Vec2 = [A[0] - u[0] * 1.6, A[1] - u[1] * 1.6], right: Vec2 = [A[0] + u[0] * 1.6, A[1] + u[1] * 1.6];
  return (
    <>
      <Line from={A} to={[A[0] + u[0], A[1] + u[1]]} tone="brand" weight={2} />
      <AngleMark vertex={A} a={left} b={B} radius={30} tone="brand" label="∠B" right={false} />
      <AngleMark vertex={A} a={C} b={right} radius={30} tone="function" label="∠C" right={false} />
      <AngleMark vertex={B} a={C} b={A} radius={30} tone="brand" right={false} />
      <AngleMark vertex={C} a={A} b={B} radius={30} tone="function" right={false} />
    </>
  );
}

/** 둘레를 걷는 화살표 */
function Walker({ P, ext, t, move, turn }: { P: Vec2[]; ext: number[]; t: number; move: number; turn: number }) {
  const s = useStage();
  const n = P.length;
  const k = Math.min(n - 1, Math.floor(t / (move + turn)));
  const ph = Math.min(t - k * (move + turn), move + turn);
  const a = P[k], b = P[(k + 1) % n];
  const f = Math.min(1, ph / move);
  const pos: Vec2 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  let head = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  if (ph > move) head += ext[(k + 1) % n] * Math.min(1, (ph - move) / turn);
  const [x, y] = s.toSvg(pos);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-head})`} pointerEvents="none">
      <path d="M14 0L-8 -9L-4 0L-8 9Z" className="fill-brand stroke-surface" strokeWidth={1.5} />
    </g>
  );
}

/** 외각을 한 점에 모은 원판: 다 모으면 빈틈없이 한 바퀴 */
function GatherDisc({ ext, center, r }: { ext: number[]; center: Vec2; r: number }) {
  const s = useStage();
  const [cx, cy] = s.toSvg(center);
  const R = r * s.unitX;
  const starts = ext.map((_, i) => ext.slice(0, i).reduce((s2, v) => s2 + v, 0));
  return (
    <g pointerEvents="none">
      {ext.map((e, i) => {
        const a0 = (starts[i] * Math.PI) / 180, a1 = ((starts[i] + e) * Math.PI) / 180;
        const p0: Vec2 = [cx + R * Math.cos(a0), cy - R * Math.sin(a0)];
        const p1: Vec2 = [cx + R * Math.cos(a1), cy - R * Math.sin(a1)];
        const t = toneOf(PALETTE[i % 8]);
        return (
          <path
            key={i}
            d={`M${cx} ${cy}L${p0[0]} ${p0[1]}A${R} ${R} 0 ${e > 180 ? 1 : 0} 0 ${p1[0]} ${p1[1]}Z`}
            className={`${t.fill} stroke-surface`}
            strokeWidth={1.5}
            opacity={0.75}
          />
        );
      })}
      <text x={cx} y={cy + R + 18} textAnchor="middle" fontSize={12} className="fill-ink-soft">
        외각 모음
      </text>
    </g>
  );
}
