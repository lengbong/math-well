"use client";
/**
 * 좌표로 그림 그리기: 순서쌍 목록을 차례대로 좌표평면에 찍으면 점들이 선으로 이어져 그림이 된다.
 * 좌표평면을 누르거나, 연필(끌 수 있는 점)을 옮긴 뒤 "점 찍기"를 누른다(키보드도 가능).
 * 차례(guided) 모드에서는 다음 순서쌍과 다른 곳을 누르면 그 자리가 어떤 순서쌍인지 알려 주고 찍지 않는다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Stage,
  WidgetFrame,
  clamp,
  fmtNum,
  roundTo,
  useReportState,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "좌표로 그림 그리기",
  description: "순서쌍을 차례대로 좌표평면에 찍어 선으로 이으면 숨은 그림이 나타나요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - points: 찍을 순서쌍 목록(차례대로). null을 넣으면 거기서 연필을 떼요(새 선 시작). 기본: 물고기
 * - closed: 마지막 점을 첫 점과 이을지(선마다). 기본 true
 * - name: 다 그리면 보여 줄 그림 이름. 기본 "물고기"
 * - mode: "guided"(목록 차례대로, 기본) | "free"(아무 격자점이나 찍기)
 * - maxFree: free 모드에서 찍을 수 있는 점 수. 기본 12
 * - snap: 격자 간격. 기본 1
 *
 * onState: { mode, placed: [x, y][], next: number, total: number, complete: boolean, misses: number }
 */
type Params = {
  view?: [number, number, number, number];
  points?: (Vec2 | null)[];
  closed?: boolean;
  name?: string;
  mode?: "guided" | "free";
  maxFree?: number;
  snap?: number;
};

export interface CoordDotArtState {
  mode: "guided" | "free";
  placed: Vec2[];
  next: number;
  total: number;
  complete: boolean;
  misses: number;
}

const FISH: (Vec2 | null)[] = [
  [-4, 0],
  [-1, 3],
  [2, 2],
  [4, 0],
  [2, -2],
  [-1, -3],
  null,
  [4, 0],
  [6, 2],
  [6, -2],
];

const isVec = (v: unknown): v is Vec2 => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const same = (a: Vec2, b: Vec2) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
const pair = (v: Vec2) => `(${fmtNum(v[0])}, ${fmtNum(v[1])})`;

/** null로 끊긴 목록 → 선(stroke)별 점 묶음 */
function strokesOf(list: (Vec2 | null)[]): Vec2[][] {
  const out: Vec2[][] = [[]];
  for (const v of list) {
    if (v === null) {
      if (out[out.length - 1].length) out.push([]);
    } else out[out.length - 1].push(v);
  }
  return out.filter((s) => s.length);
}

export default function CoordDotArt({ params, onState }: WidgetProps<Params, CoordDotArtState>) {
  const p = withDefaults(params, {
    view: [-6, 6, -6, 6] as number[],
    points: FISH as unknown[],
    closed: true,
    name: "물고기",
    mode: "guided" as string,
    maxFree: 12,
    snap: 1,
  });
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-6, 6, -6, 6];
  const mode: "guided" | "free" = p.mode === "free" ? "free" : "guided";
  const step = p.snap > 0 ? p.snap : 1;
  const list = (p.points as unknown[]).filter((v): v is Vec2 | null => v === null || isVec(v));
  const strokes = strokesOf(list);
  const targets = strokes.flat();
  const total = mode === "guided" ? targets.length : Math.max(1, Math.round(p.maxFree));

  const [placed, setPlaced] = useState<Vec2[]>([]);
  const [cursor, setCursor] = useState<Vec2>([0, 0]);
  const [miss, setMiss] = useState<Vec2 | null>(null);
  const [misses, setMisses] = useState(0);

  const snapP = (v: Vec2): Vec2 => [clamp(roundTo(v[0], step), xMin, xMax), clamp(roundTo(v[1], step), yMin, yMax)];
  const next = placed.length;
  const complete = placed.length >= total;

  const place = (raw: Vec2) => {
    const v = snapP(raw);
    setCursor(v);
    if (complete) return;
    if (mode === "guided") {
      if (same(v, targets[next])) {
        setPlaced((a) => [...a, v]);
        setMiss(null);
      } else {
        setMiss(v);
        setMisses((m) => m + 1);
      }
    } else {
      if (placed.some((u) => same(u, v))) return;
      setPlaced((a) => [...a, v]);
    }
  };

  useReportState(onState, { mode, placed, next, total, complete, misses });

  // 찍힌 점을 선별로 나눈다(guided는 목록의 선 구분을 따른다)
  const drawn: { pts: Vec2[]; done: boolean }[] = [];
  if (mode === "guided") {
    let k = 0;
    for (const s of strokes) {
      const take = Math.max(0, Math.min(s.length, placed.length - k));
      if (take > 0) drawn.push({ pts: s.slice(0, take), done: take === s.length });
      k += s.length;
    }
  } else if (placed.length) drawn.push({ pts: placed, done: false });

  const status = complete
    ? mode === "guided"
      ? `완성! 숨은 그림은 '${p.name}'`
      : "점을 다 찍었어요."
    : miss
      ? `그 자리는 ${josa(pair(miss), "이에요/예요")}. 찾는 순서쌍과 비교해 보세요.`
      : null;

  return (
    <WidgetFrame
      hint="좌표평면을 누르거나, 연필(◆)을 옮기고 '점 찍기'를 눌러요"
      readout={
        <>
          <Readout label="연필 위치" tone="brand">{pair(cursor)}</Readout>
          <Readout label="찍은 점">{`${placed.length} / ${total}`}</Readout>
          {mode === "guided" && !complete && <Readout label="다음 순서쌍" tone="function">{pair(targets[next])}</Readout>}
          {status && (
            <Readout tone={complete ? "good" : "bad"} emphasis>
              {status}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          <KitButton variant="primary" onClick={() => place(cursor)} disabled={complete}>
            점 찍기
          </KitButton>
          <KitButton
            onClick={() => {
              setPlaced((a) => a.slice(0, -1));
              setMiss(null);
            }}
            disabled={!placed.length}
          >
            하나 지우기
          </KitButton>
          <KitButton
            variant="ghost"
            onClick={() => {
              setPlaced([]);
              setMiss(null);
            }}
            disabled={!placed.length}
          >
            처음부터
          </KitButton>
        </div>
      }
      footer={
        mode === "guided" ? (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-ink-soft">차례대로 찍을 순서쌍{strokes.length > 1 ? " (｜ 에서 연필을 떼고 새로 시작해요)" : ""}</p>
            <ol className="flex flex-wrap items-center gap-1.5" style={{ fontVariantNumeric: "tabular-nums" }}>
              {(() => {
                let k = 0;
                return strokes.flatMap((s, si) => {
                  const items = s.map((v) => {
                    const i = k++;
                    const st = i < placed.length ? "done" : i === placed.length ? "now" : "todo";
                    return (
                      <li
                        key={`${si}-${i}`}
                        aria-current={st === "now" ? "step" : undefined}
                        className={`rounded-full border px-2.5 py-1 text-sm ${
                          st === "done" ? "border-transparent bg-good-soft text-good" : st === "now" ? "border-strand-function bg-strand-function-soft font-semibold text-ink" : "border-line text-ink-soft"
                        }`}
                      >
                        {pair(v)}
                      </li>
                    );
                  });
                  return si < strokes.length - 1
                    ? [...items, <li key={`sep${si}`} aria-label="연필 떼기" className="px-1 text-ink-faint">｜</li>]
                    : items;
                });
              })()}
            </ol>
          </div>
        ) : placed.length ? (
          <p style={{ fontVariantNumeric: "tabular-nums" }}>찍은 점: {placed.map(pair).join(" → ")}</p>
        ) : undefined
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: step < 1 ? step : 1 }} axes={{ step: xMax - xMin <= 12 ? 1 : 2 }} maxHeight={460} label={`좌표평면에 ${placed.length}개의 점을 찍었어요`} onBackgroundPointerDown={(m) => place(m)}>
        {drawn.map((d, i) =>
          d.done && p.closed && d.pts.length > 2 ? (
            <Polygon key={i} points={d.pts} tone="geometry" weight={2.5} fillOpacity={complete ? 0.3 : 0.12} />
          ) : (
            <Polygon key={i} points={d.pts} closed={false} fill={false} tone="geometry" weight={2.5} />
          ),
        )}
        {placed.map((v, i) => (
          <Point key={i} x={v[0]} y={v[1]} tone="geometry" radius={4.5} />
        ))}
        {complete && mode === "guided" && targets.length > 0 && (
          <Label x={targets[0][0]} y={targets[0][1]} place="nw" tone="geometry" weight="bold" size={15}>
            {p.name}
          </Label>
        )}
        {miss && <Point x={miss[0]} y={miss[1]} tone="bad" radius={6} hollow />}
        {miss && placed.length > 0 && <Segment from={placed[placed.length - 1]} to={miss} tone="bad" weight={1.25} dashed opacity={0.6} />}
        <DragPoint x={cursor[0]} y={cursor[1]} label="연필" snap={step} onChange={(v) => { setCursor(v); setMiss(null); }} bubble={(v) => pair(v)} tone="brand" radius={6}>
          <rect x={-6} y={-6} width={12} height={12} transform="rotate(45)" className="fill-surface stroke-brand" strokeWidth={2.5} />
        </DragPoint>
      </Stage>
    </WidgetFrame>
  );
}
