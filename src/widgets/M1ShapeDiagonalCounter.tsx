"use client";
/**
 * 대각선 세기(중1 다각형): 꼭짓점을 하나씩 눌러 그 꼭짓점에서 대각선을 긋는다.
 * 한 꼭짓점에서는 자기 자신과 이웃한 두 꼭짓점을 뺀 (n − 3)개로 그을 수 있고,
 * 모든 꼭짓점에서 그으면 대각선 하나를 양 끝에서 두 번씩 긋게 된다 → n(n − 3) ÷ 2.
 *
 * params
 * - n: 꼭짓점 수 4~10 (기본 6)
 * - lock: true 또는 ["n"]
 *
 * onState: { n, picked: number[], strokes, diagonals, total, done }
 *   picked = 누른 꼭짓점 번호, strokes = 그은 횟수(누른 꼭짓점 수 × (n − 3)),
 *   diagonals = 그려진 서로 다른 대각선 수, total = n(n − 3)/2, done = 모든 꼭짓점을 눌렀는지
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Label,
  Polygon,
  Readout,
  Segment,
  Stage,
  Stepper,
  WidgetFrame,
  clamp,
  isLocked,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "대각선 세기",
  description: "꼭짓점마다 대각선을 그어 보며, 대각선 하나를 양 끝에서 두 번씩 긋게 된다는 것을 알아채요.",
  strand: "geometry",
  lab: true,
};

type Params = { n?: number; lock?: boolean | string[] };
export interface DiagonalCounterState {
  n: number;
  picked: number[];
  strokes: number;
  diagonals: number;
  total: number;
  done: boolean;
}

const NAMES = "ABCDEFGHIJ";
const R = 2.3;

const vertexAt = (n: number, i: number): Vec2 => {
  const th = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
  return [R * Math.cos(th), R * Math.sin(th)];
};
const key = (i: number, j: number) => (i < j ? `${i}-${j}` : `${j}-${i}`);

export default function M1ShapeDiagonalCounter({ params, onState }: WidgetProps<Params, DiagonalCounterState>) {
  const p = withDefaults(params, { n: 6, lock: false as boolean | string[] });
  const [n, setN] = useState(clamp(Math.round(p.n), 4, 10));
  const [picked, setPicked] = useState<number[]>([]);
  const lockN = isLocked(p.lock, "n");

  const P = Array.from({ length: n }, (_, i) => vertexAt(n, i));
  // 대각선마다 몇 번 그었는지
  const times = new Map<string, number>();
  for (const v of picked)
    for (let j = 0; j < n; j++) {
      const d = (j - v + n) % n;
      if (d >= 2 && d <= n - 2) times.set(key(v, j), (times.get(key(v, j)) ?? 0) + 1);
    }
  const strokes = picked.length * (n - 3);
  const diagonals = times.size;
  const total = (n * (n - 3)) / 2;
  const done = picked.length === n;
  const twice = [...times.values()].filter((t) => t === 2).length;
  useReportState(onState, { n, picked, strokes, diagonals, total, done });

  const last = picked.length ? picked[picked.length - 1] : null;
  const press = (i: number) => {
    if (!picked.includes(i)) setPicked([...picked, i]);
  };
  const nextVertex = () => {
    for (let i = 0; i < n; i++) if (!picked.includes(i)) return press(i);
  };
  const changeN = (k: number) => {
    setN(k);
    setPicked([]);
  };

  return (
    <WidgetFrame
      hint="꼭짓점을 눌러 그 꼭짓점에서 대각선을 그어 보세요"
      readout={
        <>
          <Readout label="그은 횟수" tone="gold" emphasis={!done}>
            꼭짓점 {picked.length}개 × {n - 3}번 = {strokes}번
          </Readout>
          <Readout label="대각선" tone="data" emphasis={done}>
            {diagonals}개{twice > 0 ? ` · 두 번 그은 것 ${twice}개` : ""}
          </Readout>
          {done && (
            <Readout label="그래서" tone="geometry" emphasis>
              {strokes} ÷ 2 = {total}개
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockN && <Stepper label="꼭짓점의 수" value={n} onChange={changeN} min={4} max={10} />}
          <KitButton onClick={nextVertex} disabled={done} tone="gold">
            다음 꼭짓점에서 긋기
          </KitButton>
          <KitButton variant="secondary" onClick={() => setPicked([])} disabled={!picked.length}>
            모두 지우기
          </KitButton>
        </>
      }
    >
      <Stage xMin={-3.3} xMax={3.3} yMin={-3.1} yMax={3.1} maxHeight={360} label={`${n}각형의 대각선. 지금 ${diagonals}개, 모두 ${total}개`}>
        <Polygon points={P} tone="ink" weight={2.5} fillOpacity={0.04} />
        {[...times.entries()].map(([k, t]) => {
          const [i, j] = k.split("-").map(Number);
          return <Segment key={k} from={P[i]} to={P[j]} tone={t === 2 ? "data" : "gold"} weight={t === 2 ? 4 : 2.5} />;
        })}
        {last !== null && (
          <>
            {/* 마지막으로 누른 꼭짓점: 자기 자신과 이웃한 두 꼭짓점은 대각선을 못 긋는다 */}
            {[(last + 1) % n, (last + n - 1) % n].map((j) => (
              <Segment key={`nb${j}`} from={P[last]} to={P[j]} tone="soft" weight={5} opacity={0.45} />
            ))}
          </>
        )}
        {P.map((q, i) => {
          const L = Math.hypot(q[0], q[1]) || 1;
          return (
            <Label key={`l${i}`} x={q[0] + (q[0] / L) * 0.5} y={q[1] + (q[1] / L) * 0.5} place="c" weight="bold">
              {NAMES[i]}
            </Label>
          );
        })}
        <VertexButtons P={P} picked={picked} last={last} onPress={press} />
      </Stage>
    </WidgetFrame>
  );
}

function VertexButtons({ P, picked, last, onPress }: { P: Vec2[]; picked: number[]; last: number | null; onPress: (i: number) => void }) {
  const s = useStage();
  const gold = toneOf("gold");
  const brand = toneOf("brand");
  return (
    <>
      {P.map((q, i) => {
        const [x, y] = s.toSvg(q);
        const on = picked.includes(i);
        return (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`꼭짓점 ${NAMES[i]}에서 대각선 긋기`}
            className="cursor-pointer outline-none [&:focus-visible>circle.ring]:opacity-100"
            onClick={() => onPress(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPress(i);
              }
            }}
          >
            <circle cx={x} cy={y} r={22} fill="transparent" />
            <circle className={`ring ${brand.stroke}`} cx={x} cy={y} r={14} fill="none" strokeWidth={2.5} opacity={0} />
            <circle cx={x} cy={y} r={i === last ? 9 : 7} className={`${on ? gold.fill : brand.fill} stroke-surface`} strokeWidth={2} />
          </g>
        );
      })}
    </>
  );
}
