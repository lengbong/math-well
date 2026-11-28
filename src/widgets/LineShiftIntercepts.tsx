"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtSigned,
  isLocked,
  onHorizontal,
  onVertical,
  roundTo,
  texFrac,
  texLinear,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선 평행이동과 절편",
  description: "y = ax의 그래프를 y축 방향으로 밀어 y = ax + b를 만들고, 두 축과 만나는 점(절편)을 찾아요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - mode: "shift"(기본) — y = ax(점선)를 y축 방향으로 b만큼 민 직선을 본다. y축 위 손잡이·슬라이더로 b를 바꾼다.
 *         "intercepts" — x축 위 점과 y축 위 점을 끌어 두 절편으로 직선을 그린다.
 * - a, b: 처음 기울기와 y절편(shift). 기본 1, 2
 * - aRange, bRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5], [-5, 5, 1]
 * - xi, yi: 처음 x절편, y절편(intercepts, 0이 아닌 정수). 기본 3, 3
 * - arrows: 평행이동 화살표를 그릴 x 값들(shift). 기본 [-2, 2]
 * - marks: [[x, y], …] 지나가야 할 점(퍼즐용, 초록 고리)
 * - showIntercepts: 절편을 그래프와 값 표시줄에 보일지. 기본 true
 * - showEquation: 식을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["a", "b"]
 *
 * onState: { mode, a, b, xIntercept: number|null, yIntercept, throughMarks }
 */
type Params = {
  mode?: "shift" | "intercepts";
  a?: number;
  b?: number;
  aRange?: [number, number, number];
  bRange?: [number, number, number];
  xi?: number;
  yi?: number;
  arrows?: number[];
  marks?: number[][];
  showIntercepts?: boolean;
  showEquation?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface LineShiftInterceptsState {
  mode: "shift" | "intercepts";
  a: number;
  b: number;
  xIntercept: number | null;
  yIntercept: number;
  throughMarks: boolean;
}

const range3 = (v: number[], d: [number, number, number]): [number, number, number] =>
  v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

export default function LineShiftIntercepts({ params, onState }: WidgetProps<Params, LineShiftInterceptsState>) {
  const p = withDefaults(params, {
    mode: "shift" as string,
    a: 1,
    b: 2,
    aRange: [-3, 3, 0.5] as number[],
    bRange: [-5, 5, 1] as number[],
    xi: 3,
    yi: 3,
    arrows: [-2, 2] as number[],
    marks: [] as number[][],
    showIntercepts: true,
    showEquation: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const mode = p.mode === "intercepts" ? "intercepts" : "shift";
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-6, 6, -6, 6];
  const aR = range3(p.aRange, [-3, 3, 0.5]);
  const bR = range3(p.bRange, [-5, 5, 1]);
  const q3 = (v: number, r: [number, number, number]) => clamp(roundTo(v, r[2], r[0]), r[0], r[1]);
  const nz = (v: number, d: number) => (Math.round(v) === 0 ? d : Math.round(v));

  const [sa, setSa] = useState(() => q3(p.a, aR));
  const [sb, setSb] = useState(() => q3(p.b, bR));
  const [xi, setXi] = useState(() => clamp(nz(p.xi, 3), Math.ceil(xMin), Math.floor(xMax)));
  const [yi, setYi] = useState(() => clamp(nz(p.yi, 3), Math.ceil(yMin), Math.floor(yMax)));

  const a = mode === "shift" ? sa : cleanFloat(-yi / xi);
  const b = mode === "shift" ? sb : yi;
  const xIntercept = mode === "intercepts" ? xi : a === 0 ? null : cleanFloat(-b / a);
  const f = (x: number) => a * x + b;
  const marks = p.marks.filter((m) => Array.isArray(m) && m.length === 2 && m.every((n) => typeof n === "number"));
  const hit = (m: number[]) => Math.abs(f(m[0]) - m[1]) < 1e-9;
  const throughMarks = marks.length > 0 && marks.every(hit);
  useReportState(onState, { mode, a, b, xIntercept, yIntercept: b, throughMarks });

  const arrows = p.arrows.filter((x) => typeof x === "number" && x > xMin && x < xMax);
  const lk = (k: string) => isLocked(p.lock, k);
  const xiVisible = xIntercept != null && xIntercept >= xMin && xIntercept <= xMax;
  // 0은 건너뛴다(절편이 0이면 두 점이 겹쳐 직선이 정해지지 않는다)
  const skip0 = (v: number, cur: number) => (Math.round(v) === 0 ? (cur > 0 ? -1 : 1) : Math.round(v));

  return (
    <WidgetFrame
      hint={mode === "shift" ? "y축 위의 점(●)을 위아래로 끌어 직선을 밀어 보세요" : "두 축 위의 점(●)을 끌어 직선을 그려 보세요"}
      readout={
        <>
          {p.showEquation && (
            <Readout tone="function">
              <Tex>{texLinear(a, b, { frac: true })}</Tex>
            </Readout>
          )}
          {mode === "shift" && (
            <Readout label="y = ax를 y축 방향으로" tone="gold" emphasis>
              {b === 0 ? "옮기지 않았어요" : `${fmtFrac(b)}만큼 평행이동`}
            </Readout>
          )}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>초록 점을 지나요!</Readout> : <Readout label="초록 점">아직 지나지 않아요</Readout>)}
          {p.showIntercepts && (
            <>
              <Readout label="x절편">{xIntercept == null ? "없어요" : <Tex>{texFrac(xIntercept)}</Tex>}</Readout>
              <Readout label="y절편">
                <Tex>{texFrac(b)}</Tex>
              </Readout>
            </>
          )}
        </>
      }
      controls={
        mode === "shift" && !(lk("a") && lk("b")) ? (
          <>
            {!lk("a") && <Slider label={<Tex>a</Tex>} ariaLabel="a" value={sa} onChange={setSa} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} tone="function" />}
            {!lk("b") && <Slider label={<Tex>b</Tex>} ariaLabel="b" value={sb} onChange={setSb} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone="gold" />}
          </>
        ) : undefined
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 직선 ${texLinear(a, b)}`}>
        {mode === "shift" && (
          <>
            <Line from={[0, 0]} to={[1, a]} tone="faint" weight={2} dashed />
            {b !== 0 &&
              arrows.map((x) => {
                const y0 = a * x;
                const y1 = f(x);
                if (Math.min(y0, y1) < yMin || Math.max(y0, y1) > yMax) return null;
                return (
                  <g key={x}>
                    <Point x={x} y={y0} tone="faint" radius={3.5} />
                    <Vector from={[x, y0]} to={[x, y1]} tone="gold" weight={2} />
                    <Label x={x} y={(y0 + y1) / 2} place="e" gap={6} tone="gold" size={13} weight="bold">
                      {fmtSigned(b)}
                    </Label>
                  </g>
                );
              })}
          </>
        )}
        <Line from={[0, b]} to={[1, a + b]} tone="function" weight={2.5} />
        {marks.map((m, i) => (
          <g key={i}>
            <Circle center={[m[0], m[1]]} r={0.28} tone="good" weight={2.5} fill={hit(m)} fillTone="good" fillOpacity={0.25} />
            <Point x={m[0]} y={m[1]} tone="good" radius={2.5} />
          </g>
        ))}
        {p.showIntercepts && xiVisible && mode === "shift" && (
          <>
            <Point x={xIntercept} y={0} tone="good" radius={5} />
            <Label x={xIntercept} y={0} place={a > 0 ? "nw" : "ne"} gap={7} tone="good" size={13} weight="bold">
              {`(${fmtFrac(xIntercept)}, 0)`}
            </Label>
          </>
        )}
        {p.showIntercepts && mode === "intercepts" && (
          <>
            <Label x={xi} y={0} place={yi > 0 === xi > 0 ? "ne" : "nw"} gap={12} tone="good" size={13} weight="bold">
              {`(${fmtFrac(xi)}, 0)`}
            </Label>
            <Label x={0} y={yi} place={xi > 0 ? "ne" : "nw"} gap={12} tone="function" size={13} weight="bold">
              {`(0, ${fmtFrac(yi)})`}
            </Label>
          </>
        )}
        {mode === "shift" && p.showIntercepts && lk("b") && <Point x={0} y={b} tone="function" radius={5} />}
        {mode === "shift" && !lk("b") && (
          <DragPoint
            x={0}
            y={b}
            label="y절편 손잡이"
            tone="function"
            constrain={onVertical(0, bR[0], bR[1])}
            snap={(pt) => [0, q3(pt[1], bR)]}
            keyStep={bR[2]}
            valueText={() => `y절편 ${fmtFrac(b)}`}
            bubble={() => `(0, ${fmtFrac(b)})`}
            onChange={(pt) => setSb(q3(pt[1], bR))}
          />
        )}
        {mode === "intercepts" && (
          <>
            <DragPoint
              x={xi}
              y={0}
              label="x축 위의 점"
              tone="good"
              constrain={onHorizontal(0, Math.ceil(xMin), Math.floor(xMax))}
              snap={(pt) => [skip0(pt[0], xi), 0]}
              keyStep={1}
              valueText={() => `x절편 ${xi}`}
              bubble={() => `(${fmtFrac(xi)}, 0)`}
              onChange={(pt) => setXi(skip0(pt[0], xi))}
            />
            <DragPoint
              x={0}
              y={yi}
              label="y축 위의 점"
              tone="function"
              constrain={onVertical(0, Math.ceil(yMin), Math.floor(yMax))}
              snap={(pt) => [0, skip0(pt[1], yi)]}
              keyStep={1}
              valueText={() => `y절편 ${yi}`}
              bubble={() => `(0, ${fmtFrac(yi)})`}
              onChange={(pt) => setYi(skip0(pt[1], yi))}
            />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
