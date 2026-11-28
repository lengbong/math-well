"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtSigned,
  isLocked,
  roundTo,
  texFrac,
  texLinear,
  texNum,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "기울기 계단",
  description: "직선 위의 두 점을 옮기며 x의 값의 증가량과 y의 값의 증가량을 재어, 그 비율이 늘 같은지 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "onLine"(기본) — 직선 y = ax + b는 그대로 두고, 그 위의 두 점 P, Q를 직선을 따라 옮긴다.
 *         "free" — 격자 위의 두 점 P, Q를 자유롭게 옮겨 직선을 만든다.
 * - a, b: 직선(onLine). 기본 2, 1.  aRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5]
 * - px, qx: 두 점의 x좌표(onLine). 기본 0, 1
 * - p, q: 두 점(free). 기본 [-2, -1], [1, 1]
 * - ref: [a, b] — 견주어 볼 직선 y = ax + b를 옅게 그린다(평행 확인용)
 * - showEquation: 직선의 식을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["a", "p", "q"] — onLine의 a는 기본으로 잠겨 있지 않다
 *
 * onState: { mode, p: [x, y], q: [x, y], dx, dy, slope: number|null, b: number|null, parallel: boolean }
 *   slope·b는 두 점의 x좌표가 같으면 null. parallel은 ref와 기울기가 같고 겹치지 않을 때 true.
 */
type Params = {
  mode?: "onLine" | "free";
  a?: number;
  b?: number;
  aRange?: [number, number, number];
  px?: number;
  qx?: number;
  p?: Vec2;
  q?: Vec2;
  ref?: Vec2;
  showEquation?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface SlopeRiseRunState {
  mode: "onLine" | "free";
  p: Vec2;
  q: Vec2;
  dx: number;
  dy: number;
  slope: number | null;
  b: number | null;
  parallel: boolean;
}

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0], v[1]] : d);

export default function SlopeRiseRun({ params, onState }: WidgetProps<Params, SlopeRiseRunState>) {
  const pr = withDefaults(params, {
    mode: "onLine" as string,
    a: 2,
    b: 1,
    aRange: [-3, 3, 0.5] as number[],
    px: 0,
    qx: 1,
    p: [-2, -1] as number[],
    q: [1, 1] as number[],
    ref: undefined as number[] | undefined,
    showEquation: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode = pr.mode === "free" ? "free" : "onLine";
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const aR: [number, number, number] = pr.aRange.length === 3 && pr.aRange[1] > pr.aRange[0] && pr.aRange[2] > 0 ? [pr.aRange[0], pr.aRange[1], pr.aRange[2]] : [-3, 3, 0.5];
  const ref = pr.ref ? vec(pr.ref, [1, 0]) : null;
  const lk = (k: string) => isLocked(pr.lock, k);
  const inX = (v: number) => clamp(Math.round(v), Math.ceil(xMin), Math.floor(xMax));
  const inY = (v: number) => clamp(Math.round(v), Math.ceil(yMin), Math.floor(yMax));

  const [a, setA] = useState(() => clamp(roundTo(pr.a, aR[2], aR[0]), aR[0], aR[1]));
  const [pxS, setPx] = useState(() => inX(pr.px));
  const [qxS, setQx] = useState(() => inX(pr.qx));
  const [pF, setPF] = useState<Vec2>(() => {
    const v = vec(pr.p, [-2, -1]);
    return [inX(v[0]), inY(v[1])];
  });
  const [qF, setQF] = useState<Vec2>(() => {
    const v = vec(pr.q, [1, 1]);
    return [inX(v[0]), inY(v[1])];
  });

  /* onLine: 화면 안에 보이는 정수 x만 허용 */
  const lineB = pr.b;
  const fx = (x: number) => cleanFloat(a * x + lineB);
  const visible = (x: number) => fx(x) >= yMin && fx(x) <= yMax;
  const xs: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) if (visible(x)) xs.push(x);
  const nearest = (x: number, avoid?: number) => {
    const c = xs.filter((v) => v !== avoid);
    if (!c.length) return x;
    return c.reduce((best, v) => (Math.abs(v - x) < Math.abs(best - x) ? v : best), c[0]);
  };

  /** 끌려온 x를 직선 위 정수 점으로. 다른 점과 겹치면 가던 쪽으로 한 칸 건너뛴다. */
  const land = (x: number, cur: number, other: number) => {
    const v = nearest(x);
    if (v !== other) return v;
    // 키보드(정확히 겹침)는 가던 방향으로, 끌기는 손가락이 있는 쪽으로
    const over = (x === other ? x > cur : x > other) ? other + 1 : other - 1;
    return xs.includes(over) ? over : cur;
  };

  let P: Vec2, Q: Vec2;
  if (mode === "onLine") {
    const px = nearest(pxS);
    const qx = nearest(qxS, px);
    P = [px, fx(px)];
    Q = [qx, fx(qx)];
  } else {
    P = pF;
    Q = qF;
  }
  const dx = cleanFloat(Q[0] - P[0]);
  const dy = cleanFloat(Q[1] - P[1]);
  const slope = dx === 0 ? null : cleanFloat(dy / dx);
  const b = slope == null ? null : cleanFloat(P[1] - slope * P[0]);
  const parallel = !!ref && slope != null && Math.abs(slope - ref[0]) < 1e-9 && Math.abs((b as number) - ref[1]) > 1e-9;
  const same = dx === 0 && dy === 0;

  useReportState(onState, { mode, p: P, q: Q, dx, dy, slope, b, parallel });

  const corner: Vec2 = [Q[0], P[1]];
  const rising = dy >= 0;
  // 점 이름표는 직선과 계단이 없는 쪽에 둔다(오른쪽 위로 향하면 왼쪽 위, 아래로 향하면 왼쪽 아래; 점이 거꾸로 놓이면 반대)
  const upward = rising === dx >= 0;
  const namePlace = dx >= 0 ? (upward ? "nw" : "sw") : upward ? "se" : "ne";

  return (
    <WidgetFrame
      hint={mode === "onLine" ? "직선 위의 두 점(●)을 끌어 계단의 크기를 바꿔 보세요" : "두 점(●)을 끌어 직선을 만들어 보세요"}
      readout={
        <>
          {pr.showEquation && slope != null && b != null && (
            <Readout tone="function">
              <Tex>{texLinear(slope, b, { frac: true })}</Tex>
            </Readout>
          )}
          <Readout label="x의 값의 증가량" tone="gold">
            {fmtSigned(dx)}
          </Readout>
          <Readout label="y의 값의 증가량" tone="geometry">
            {fmtSigned(dy)}
          </Readout>
          {slope != null ? (
            <Readout label="기울기" tone="function" emphasis>
              <Tex>{`\\frac{${texNum(dy)}}{${texNum(dx)}} = ${texFrac(slope)}`}</Tex>
            </Readout>
          ) : (
            <Readout label="기울기" tone="bad">
              {same ? "두 점이 겹쳤어요" : "x의 값이 변하지 않아 정할 수 없어요"}
            </Readout>
          )}
          {ref && (parallel ? <Readout tone="good" emphasis>두 직선이 평행해요!</Readout> : <Readout label="점선과">{slope != null && Math.abs(slope - ref[0]) < 1e-9 ? "겹쳤어요(일치)" : "한 점에서 만나요"}</Readout>)}
        </>
      }
      controls={
        mode === "onLine" && !lk("a") ? (
          <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setA} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} tone="function" />
        ) : undefined
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label="좌표평면 위의 직선과 그 위의 두 점 P, Q">
        {ref && <Line from={[0, ref[1]]} to={[1, ref[0] + ref[1]]} tone="faint" weight={2} dashed />}
        {!same && <Line from={P} to={Q} tone="function" weight={2.5} />}
        {dx !== 0 && (
          <>
            <Segment from={P} to={corner} tone="gold" weight={2.5} />
            <Label x={(P[0] + Q[0]) / 2} y={P[1]} place={rising ? "s" : "n"} gap={7} tone="gold" size={13} weight="bold">
              {fmtSigned(dx)}
            </Label>
          </>
        )}
        {dy !== 0 && (
          <>
            <Segment from={corner} to={Q} tone="geometry" weight={2.5} />
            <Label x={Q[0]} y={(P[1] + Q[1]) / 2} place={dx >= 0 ? "e" : "w"} gap={7} tone="geometry" size={13} weight="bold">
              {fmtSigned(dy)}
            </Label>
          </>
        )}
        {mode === "onLine" ? (
          <>
            <DragPoint
              x={P[0]}
              y={P[1]}
              label="점 P"
              tone="function"
              clampToStage={false}
              snap={(pt) => {
                const x = land(pt[0], P[0], Q[0]);
                return [x, fx(x)];
              }}
              keyStep={1}
              valueText={() => `P(${fmtFrac(P[0])}, ${fmtFrac(P[1])})`}
              bubble={() => `P(${fmtFrac(P[0])}, ${fmtFrac(P[1])})`}
              onChange={(pt) => setPx(Math.round(pt[0]))}
            />
            <DragPoint
              x={Q[0]}
              y={Q[1]}
              label="점 Q"
              tone="brand"
              clampToStage={false}
              snap={(pt) => {
                const x = land(pt[0], Q[0], P[0]);
                return [x, fx(x)];
              }}
              keyStep={1}
              valueText={() => `Q(${fmtFrac(Q[0])}, ${fmtFrac(Q[1])})`}
              bubble={() => `Q(${fmtFrac(Q[0])}, ${fmtFrac(Q[1])})`}
              onChange={(pt) => setQx(Math.round(pt[0]))}
            />
          </>
        ) : (
          <>
            {lk("p") ? (
              <Point x={P[0]} y={P[1]} tone="function" radius={6} />
            ) : (
              <DragPoint x={P[0]} y={P[1]} label="점 P" tone="function" snap={1} bubble={(v) => `P(${fmtFrac(v[0])}, ${fmtFrac(v[1])})`} onChange={(v) => setPF([inX(v[0]), inY(v[1])])} />
            )}
            {lk("q") ? (
              <Point x={Q[0]} y={Q[1]} tone="brand" radius={6} />
            ) : (
              <DragPoint x={Q[0]} y={Q[1]} label="점 Q" tone="brand" snap={1} bubble={(v) => `Q(${fmtFrac(v[0])}, ${fmtFrac(v[1])})`} onChange={(v) => setQF([inX(v[0]), inY(v[1])])} />
            )}
          </>
        )}
        <Label x={P[0]} y={P[1]} place={namePlace} gap={12} tone="function" size={13} weight="bold">
          P
        </Label>
        <Label x={Q[0]} y={Q[1]} place={namePlace} gap={12} tone="brand" size={13} weight="bold">
          Q
        </Label>
      </Stage>
    </WidgetFrame>
  );
}
