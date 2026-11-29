"use client";
/**
 * 좌표 보물 지도: 탐험가 점 P를 끌거나(또는 좌표평면을 눌러) 움직이면 좌표 (x, y)와 사분면이 바로 바뀐다.
 * 숨은 보물의 단서(순서쌍)를 보고 그 자리에 가면 보물이 나타난다.
 * x좌표와 y좌표를 바꿔 찾아가면 "바뀌었어요"라고 알려 준다(순서쌍의 순서가 중요하다는 것을 스스로 느끼게).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Stage,
  Toggle,
  Vector,
  WidgetFrame,
  clamp,
  fmtNum,
  josa,
  roundTo,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "좌표 보물 지도",
  description: "탐험가를 움직여 순서쌍이 가리키는 곳을 찾아가요. 좌표와 사분면이 바로 보여요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 5, -5, 5]
 * - start: 탐험가 처음 위치. 기본 [0, 0]
 * - snap: 움직이는 간격. 기본 1 (0.5도 가능)
 * - treasures: [[x, y], …] 숨은 보물 자리. 단서 카드에 순서쌍으로 보인다. 기본 []
 * - clue: "pair"(순서쌍 (3, −2)) | "words"(x좌표 3, y좌표 −2) | "hidden"(단서를 숨김: 레슨 글로 단서를 줄 때). 기본 "pair"
 * - landmarks: [{ at: [x, y], name: "A" }, …] 처음부터 보이는 이름 붙은 점
 * - quadrants: 사분면 이름과 색 보이기. 기본 false
 * - quadrantToggle: 사분면 보기 스위치 보이기. 기본 true
 * - guides: 탐험가에서 두 축으로 내린 점선(좌표 읽기). 기본 true
 * - walk: 원점에서 탐험가까지 "가로로 x(주황 화살표) → 세로로 y(파란 화살표)" 걸음 보이기. 기본 true
 * - lock: true면 탐험가를 움직일 수 없다(읽기 전용)
 *
 * onState: { x, y, quadrant: 1|2|3|4|0(축 위), axis: "x"|"y"|"origin"|null, found: number[], allFound, swapped: boolean }
 */
type Landmark = { at: Vec2; name: string };
type Params = {
  view?: [number, number, number, number];
  start?: Vec2;
  snap?: number;
  treasures?: Vec2[];
  clue?: "pair" | "words" | "hidden";
  landmarks?: Landmark[];
  quadrants?: boolean;
  quadrantToggle?: boolean;
  guides?: boolean;
  walk?: boolean;
  lock?: boolean;
};

export interface CoordTreasureMapState {
  x: number;
  y: number;
  quadrant: 0 | 1 | 2 | 3 | 4;
  axis: "x" | "y" | "origin" | null;
  found: number[];
  allFound: boolean;
  /** 지금 자리가 아직 못 찾은 보물의 (y, x) 자리인가(x·y를 바꿔 찾아간 실수) */
  swapped: boolean;
}

const isVec = (v: unknown): v is Vec2 => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const same = (a: Vec2, b: Vec2) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;

export function quadrantOf(x: number, y: number): 0 | 1 | 2 | 3 | 4 {
  if (x === 0 || y === 0) return 0;
  if (x > 0) return y > 0 ? 1 : 4;
  return y > 0 ? 2 : 3;
}
const QNAME = ["좌표축 위", "제1사분면", "제2사분면", "제3사분면", "제4사분면"] as const;

export default function CoordTreasureMap({ params, onState }: WidgetProps<Params, CoordTreasureMapState>) {
  const p = withDefaults(params, {
    view: [-5, 5, -5, 5] as number[],
    start: [0, 0] as number[],
    snap: 1,
    treasures: [] as Vec2[],
    clue: "pair" as string,
    landmarks: [] as Landmark[],
    quadrants: false,
    quadrantToggle: true,
    guides: true,
    walk: true,
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 5, -5, 5];
  const step = p.snap > 0 ? p.snap : 1;
  const q = (v: number, lo: number, hi: number) => clamp(roundTo(v, step), lo, hi);
  const treasures = p.treasures.filter(isVec);
  const landmarks = p.landmarks.filter((l) => l && isVec(l.at) && typeof l.name === "string");
  const locked = p.lock === true;

  const [P, setP] = useState<Vec2>(() => {
    const s = isVec(p.start) ? p.start : [0, 0];
    return [q(s[0], xMin, xMax), q(s[1], yMin, yMax)];
  });
  const [found, setFound] = useState<number[]>(() => treasures.map((t, i) => (same(t, P) ? i : -1)).filter((i) => i >= 0));
  const [showQ, setShowQ] = useState(p.quadrants);

  const move = (np: Vec2) => {
    const n: Vec2 = [q(np[0], xMin, xMax), q(np[1], yMin, yMax)];
    setP(n);
    const hit = treasures.findIndex((t) => same(t, n));
    if (hit >= 0) setFound((f) => (f.includes(hit) ? f : [...f, hit]));
  };

  const [x, y] = P;
  const quadrant = quadrantOf(x, y);
  const axis: CoordTreasureMapState["axis"] = x === 0 && y === 0 ? "origin" : y === 0 ? "x" : x === 0 ? "y" : null;
  const swapped = p.clue !== "hidden" && treasures.some((t, i) => !found.includes(i) && t[0] !== t[1] && same([t[1], t[0]], P));
  const allFound = treasures.length > 0 && found.length === treasures.length;
  const justFound = treasures.findIndex((t) => same(t, P));

  useReportState(onState, { x, y, quadrant, axis, found: [...found].sort((a, b) => a - b), allFound, swapped });

  const where =
    axis === "origin" ? "원점 O" : axis === "x" ? "x축 위(사분면 아님)" : axis === "y" ? "y축 위(사분면 아님)" : QNAME[quadrant];

  const clueText = (t: Vec2, ok: boolean) =>
    p.clue === "hidden" && !ok ? "?" : p.clue === "words" ? `x좌표 ${fmtNum(t[0])}, y좌표 ${fmtNum(t[1])}` : `(${fmtNum(t[0])}, ${fmtNum(t[1])})`;

  let msg: string | null = null;
  if (justFound >= 0) msg = allFound && treasures.length > 1 ? "보물을 모두 찾았어요!" : `${josa(`보물 ${justFound + 1}`, "을/를")} 찾았어요!`;
  else if (swapped) msg = "앗, x좌표와 y좌표가 서로 바뀐 자리예요.";
  else if (allFound) msg = "보물을 모두 찾았어요!";

  return (
    <WidgetFrame
      hint={locked ? undefined : "점 P를 끌거나, 가고 싶은 곳을 눌러 보세요"}
      readout={
        <>
          <Readout label="점 P" tone="brand">{`(${fmtNum(x)}, ${fmtNum(y)})`}</Readout>
          <Readout label="x좌표" tone={p.walk ? "gold" : undefined}>{fmtNum(x)}</Readout>
          <Readout label="y좌표" tone={p.walk ? "function" : undefined}>{fmtNum(y)}</Readout>
          <Readout label="위치">{where}</Readout>
          {msg && (
            <Readout tone={swapped && justFound < 0 ? "bad" : "good"} emphasis>
              {msg}
            </Readout>
          )}
        </>
      }
      controls={p.quadrantToggle ? <Toggle label="사분면 보기" checked={showQ} onChange={setShowQ} /> : undefined}
      footer={
        treasures.length > 0 ? (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-ink-soft">보물 지도의 단서</p>
            <ol className="flex flex-wrap gap-2">
              {treasures.map((t, i) => {
                const ok = found.includes(i);
                return (
                  <li
                    key={i}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm ${ok ? "border-transparent bg-good-soft text-good" : "border-line bg-surface text-ink"}`}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    <span className="text-xs text-ink-faint">보물 {i + 1}</span>
                    <span className="font-semibold">{clueText(t, ok)}</span>
                    {ok && <span aria-label="찾음">✓</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        ) : undefined
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        grid={{ step: step < 1 ? step : 1 }}
        axes={{ step: xMax - xMin <= 12 ? 1 : 2 }}
        maxHeight={460}
        label={`좌표평면. 점 P는 (${fmtNum(x)}, ${fmtNum(y)})에 있어요.`}
        onBackgroundPointerDown={locked ? undefined : (m) => move(m)}
      >
        {showQ && <Quadrants active={quadrant} />}
        {treasures.map((t, i) => (found.includes(i) ? <Treasure key={i} x={t[0]} y={t[1]} n={i + 1} /> : null))}
        {landmarks.map((l, i) => (
          <g key={`l${i}`}>
            <Point x={l.at[0]} y={l.at[1]} tone="data" radius={5} />
            <Label x={l.at[0]} y={l.at[1]} place={l.at[0] >= 0 ? "ne" : "nw"} tone="data" weight="bold" size={14}>
              {l.name}
            </Label>
          </g>
        ))}
        {p.guides && !p.walk && x !== 0 && <Segment from={[x, 0]} to={[x, y]} tone="brand" weight={1.25} dashed opacity={0.7} />}
        {p.guides && y !== 0 && <Segment from={[0, y]} to={[x, y]} tone={p.walk ? "function" : "brand"} weight={1.25} dashed opacity={0.7} />}
        {p.walk && x !== 0 && (y === 0 ? <Vector from={[0, 0]} to={[x, 0]} tone="gold" weight={4} headSize={11} /> : <Segment from={[0, 0]} to={[x, 0]} tone="gold" weight={4} />)}
        {p.walk && y !== 0 && <Vector from={[x, 0]} to={[x, y]} tone="function" weight={4} headSize={11} />}
        <Label x={x} y={y} place={x >= 0 ? (y >= 0 ? "ne" : "se") : y >= 0 ? "nw" : "sw"} gap={12} tone="brand" weight="bold" size={14}>
          {`P(${fmtNum(x)}, ${fmtNum(y)})`}
        </Label>
        {locked ? (
          <Point x={x} y={y} tone="brand" radius={7} />
        ) : (
          <DragPoint
            x={x}
            y={y}
            label="탐험가 점 P"
            snap={step}
            onChange={move}
            valueText={() => `P(${fmtNum(x)}, ${fmtNum(y)}), ${where}`}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 사분면 색칠과 이름. 지금 점이 있는 사분면을 조금 더 진하게. */
function Quadrants({ active }: { active: number }) {
  const s = useStage();
  const ox = clamp(s.sx(0), s.plot.left, s.plot.right);
  const oy = clamp(s.sy(0), s.plot.top, s.plot.bottom);
  const boxes: { n: 1 | 2 | 3 | 4; x: number; y: number; w: number; h: number }[] = [
    { n: 1, x: ox, y: s.plot.top, w: s.plot.right - ox, h: oy - s.plot.top },
    { n: 2, x: s.plot.left, y: s.plot.top, w: ox - s.plot.left, h: oy - s.plot.top },
    { n: 3, x: s.plot.left, y: oy, w: ox - s.plot.left, h: s.plot.bottom - oy },
    { n: 4, x: ox, y: oy, w: s.plot.right - ox, h: s.plot.bottom - oy },
  ];
  const sign = ["", "(+, +)", "(−, +)", "(−, −)", "(+, −)"];
  return (
    <g pointerEvents="none" aria-hidden="true">
      {boxes.map((b) =>
        b.w > 0 && b.h > 0 ? (
          <g key={b.n}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} className={b.n % 2 ? "fill-strand-function-soft" : "fill-gold-soft"} opacity={active === b.n ? 0.7 : 0.35} />
            {b.w > 90 && b.h > 50 && (
              <>
                <text
                  x={b.x + b.w / 2}
                  y={b.y + b.h / 2 - 4}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={700}
                  className="fill-ink-soft stroke-surface"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {`제${b.n}사분면`}
                </text>
                <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 14} textAnchor="middle" fontSize={12} className="fill-ink-faint stroke-surface" strokeWidth={3} paintOrder="stroke">
                  {sign[b.n]}
                </text>
              </>
            )}
          </g>
        ) : null,
      )}
    </g>
  );
}

/** 찾은 보물: 금빛 별 */
function Treasure({ x, y, n }: { x: number; y: number; n: number }) {
  const s = useStage();
  const [cx, cy] = s.toSvg([x, y]);
  const R = 13;
  const r = 5.5;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
  }).join(" ");
  return (
    <g pointerEvents="none">
      <polygon points={pts} className="fill-gold stroke-surface" strokeWidth={2} />
      <text x={cx} y={cy - R - 4} textAnchor="middle" fontSize={11} fontWeight={700} className="fill-gold stroke-surface" strokeWidth={3} paintOrder="stroke">
        {`보물 ${n}`}
      </text>
    </g>
  );
}
