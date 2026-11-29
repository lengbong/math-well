"use client";
/**
 * 정비례 계단: y = ax 위의 점들을 x = …, −1, 0, 1, 2, … 에 찍고, 이웃한 점 사이를
 * "가로로 1칸(주황) → 세로로 a칸(파랑)" 계단으로 잇는다. 계단 높이가 늘 똑같아서 점들이
 * 한 줄로 늘어서고, x = 0에서 계단이 원점을 밟는다는 것을 손으로 확인한다.
 * a를 바꾸면(슬라이더, 또는 x = 1 위의 점을 위아래로 끌기) 모든 계단 높이가 한꺼번에 바뀐다.
 */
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
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  roundTo,
  texLinear,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "정비례 계단",
  description: "y = ax 위의 점들을 '가로 1칸, 세로 a칸' 계단으로 이어 봐요. 계단이 늘 같아서 점들이 원점을 지나는 한 줄에 서요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - a: 처음 계단 높이(y = ax의 a). 기본 2. 0은 쓰지 않는다
 * - aRange: [최소, 최대, 간격]. 기본 [-3, 3, 0.5]
 * - xFrom, xTo: 점을 찍을 정수 x의 범위. 기본 −4, 4
 * - yLim: 세로축 범위 ±yLim. 기본 12
 * - stairs: 계단 보이기 처음 값. 기본 true
 * - line: 직선(점 잇기) 보이기 처음 값. 기본 false
 * - table: 아래 표 보이기. 기본 true
 * - marks: [[x, y], …] 지나가야 할 점(초록 고리, 퍼즐용)
 * - lock: true | ["a"] — a를 바꿀 수 없다
 *
 * onState: { a, throughMarks }
 */
type Params = {
  a?: number;
  aRange?: [number, number, number];
  xFrom?: number;
  xTo?: number;
  yLim?: number;
  stairs?: boolean;
  line?: boolean;
  table?: boolean;
  marks?: Vec2[];
  lock?: boolean | string[];
};

export interface M1GraphStairsState {
  a: number;
  throughMarks: boolean;
}

const isVec = (v: unknown): v is Vec2 => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n));

export default function M1GraphStairs({ params, onState }: WidgetProps<Params, M1GraphStairsState>) {
  const p = withDefaults(params, {
    a: 2,
    aRange: [-3, 3, 0.5] as number[],
    xFrom: -4,
    xTo: 4,
    yLim: 12,
    stairs: true,
    line: false,
    table: true,
    marks: [] as Vec2[],
    lock: false as boolean | string[],
  });
  const [aMin, aMax, aStep] =
    p.aRange.length === 3 && p.aRange[1] > p.aRange[0] && p.aRange[2] > 0 ? p.aRange : [-3, 3, 0.5];
  const xFrom = Math.round(Math.min(p.xFrom, p.xTo));
  const xTo = Math.round(Math.max(p.xFrom, p.xTo));
  const yLim = p.yLim > 0 ? p.yLim : 12;
  const marks = p.marks.filter(isVec);
  const lockedA = isLocked(p.lock, "a");

  /** 0을 건너뛰며 a를 범위 안 간격에 맞춘다 */
  const norm = (v: number, prev: number) => {
    let n = cleanFloat(clamp(roundTo(v, aStep), aMin, aMax));
    if (n === 0) n = prev > 0 ? -aStep : aStep;
    return cleanFloat(clamp(n, aMin, aMax));
  };
  const [a, setA] = useState(() => norm(p.a || 1, 1));
  const [stairs, setStairs] = useState(p.stairs);
  const [line, setLine] = useState(p.line);

  const xs: number[] = [];
  for (let x = xFrom; x <= xTo; x++) xs.push(x);
  const y = (x: number) => cleanFloat(a * x);
  const throughMarks = marks.length > 0 && marks.every(([mx, my]) => Math.abs(a * mx - my) < 1e-9);
  useReportState(onState, { a, throughMarks });

  const A = fmtNum(a);
  /** 계단 이름표를 붙일 계단: 원점 둘레의 글자(원점, 눈금)와 겹치지 않게 x = 2 → 3 계단(없으면 마지막 계단) */
  const kx = Math.max(xFrom, Math.min(2, xTo - 1));
  const step = yLim > 12 ? 4 : yLim > 6 ? 2 : 1;

  return (
    <WidgetFrame
      hint={lockedA ? "계단을 따라 점들을 살펴보세요" : "슬라이더나 x = 1 위의 점(●)을 위아래로 움직여 계단 높이를 바꿔 보세요"}
      readout={
        <>
          <Readout tone="ink">
            <Tex>{texLinear(a, 0)}</Tex>
          </Readout>
          <Readout label="가로로" tone="gold">
            1칸
          </Readout>
          <Readout label="세로로" tone="function">
            {`${a > 0 ? "위로" : "아래로"} ${fmtNum(Math.abs(a))}칸`}
          </Readout>
          <Readout label="y ÷ x">{A}</Readout>
          {marks.length > 0 && (
            <Readout tone={throughMarks ? "good" : "soft"} emphasis={throughMarks}>
              {throughMarks ? "초록 고리를 지나요!" : "초록 고리를 아직 안 지나요"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockedA && (
            <Slider
              label="계단 높이 a"
              value={a}
              onChange={(v) => setA((prev) => norm(v, prev))}
              min={aMin}
              max={aMax}
              step={aStep}
              tone="function"
              className="min-w-48 flex-1"
            />
          )}
          <Toggle label="계단 보기" checked={stairs} onChange={setStairs} tone="gold" />
          <Toggle label="점 잇기" checked={line} onChange={setLine} />
        </>
      }
      footer={
        p.table ? (
          <div className="w-0 min-w-full overflow-x-auto">
            <table className="min-w-max border-collapse text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
              <caption className="sr-only">{`y = ${A}x의 x와 y`}</caption>
              <tbody>
                <tr>
                  <th scope="row" className="w-16 border border-line bg-gold-soft px-2 py-1.5 font-semibold text-gold">
                    x
                  </th>
                  {xs.map((x) => (
                    <td key={x} className="min-w-11 border border-line px-2 py-1.5">
                      {fmtNum(x)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="border border-line bg-strand-function-soft px-2 py-1.5 font-semibold text-strand-function">
                    y
                  </th>
                  {xs.map((x) => (
                    <td key={x} className={`border border-line px-2 py-1.5 ${x === 0 ? "font-semibold text-good" : ""}`}>
                      {fmtNum(y(x))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="border border-line bg-sunken px-2 py-1.5 text-xs font-semibold text-ink">
                    y ÷ x
                  </th>
                  {xs.map((x) => (
                    <td key={x} className="border border-line px-2 py-1.5 text-ink-soft">
                      {x === 0 ? "–" : A}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : undefined
      }
    >
      <Stage
        xMin={xFrom - 0.6}
        xMax={xTo + 0.6}
        yMin={-yLim}
        yMax={yLim}
        aspect={0.8}
        grid={{ step: [1, step] }}
        axes={{ step: [1, step] }}
        maxHeight={460}
        label={`y = ${A}x. 가로로 1칸 갈 때마다 세로로 ${A}칸씩 가는 계단 위에 점들이 있어요.`}
      >
        {line && <Line from={[0, 0]} to={[1, a]} tone="ink" weight={2} opacity={0.55} />}
        {stairs &&
          xs.slice(0, -1).map((x) => (
            <g key={x}>
              <Segment from={[x, y(x)]} to={[x + 1, y(x)]} tone="gold" weight={3.5} />
              <Segment from={[x + 1, y(x)]} to={[x + 1, y(x + 1)]} tone="function" weight={3.5} />
            </g>
          ))}
        {stairs && xs.length > 1 && (
          <>
            <Label x={kx + 0.5} y={y(kx)} place={a > 0 ? "s" : "n"} gap={6} tone="gold" weight="bold" size={13}>
              가로 1
            </Label>
            <Label x={kx + 1} y={(y(kx) + y(kx + 1)) / 2} place="e" gap={8} tone="function" weight="bold" size={13}>
              {`세로 ${A}`}
            </Label>
          </>
        )}
        {marks.map(([mx, my], i) => (
          <Ring key={`m${i}`} x={mx} y={my} />
        ))}
        {xs.map((x) => (x === 1 && !lockedA ? null : <Point key={x} x={x} y={y(x)} tone={x === 0 ? "good" : "ink"} radius={x === 0 ? 6 : 4.5} />))}
        <Label x={0} y={0} place="nw" gap={8} tone="good" weight="bold" size={12}>
          원점
        </Label>
        {!lockedA && (
          <DragPoint
            x={1}
            y={a}
            label="x가 1일 때의 점(계단 높이)"
            snap={(pt) => [1, norm(pt[1], a)]}
            keyStep={aStep}
            onChange={(pt) => setA((prev) => norm(pt[1], prev))}
            valueText={() => `(1, ${A}), 계단 높이 ${A}`}
            tone="function"
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 지나가야 할 점: 화면에서 늘 같은 크기인 초록 고리 */
function Ring({ x, y }: { x: number; y: number }) {
  const s = useStage();
  const [cx, cy] = s.toSvg([x, y]);
  return <circle cx={cx} cy={cy} r={10} fill="none" className="stroke-good" strokeWidth={2.5} pointerEvents="none" />;
}
