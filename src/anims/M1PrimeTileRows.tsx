/**
 * 중1 소수와 합성수 — 한 줄로밖에 못 놓는 수(one-rectangle).
 * 타일 12장과 13장을 같은 줄 수로 바꿔 놓아 본다. 타일은 왼쪽 세로줄부터 위에서 아래로 채운다
 * (k번째 타일 → 몇째 칸 = k ÷ 줄 수의 몫, 몇째 줄 = 나머지). 그래서 줄 수로 나누어떨어지면 직사각형이 꼭 맞고,
 * 아니면 마지막 세로줄이 덜 차서 나머지만큼 남는다(빈자리는 점선).
 * 12장은 2줄·3줄에 꼭 맞고 5줄이면 2장이 남는다. 13장은 2줄·3줄·5줄 모두 남고 한 줄일 때만 꼭 맞는다.
 * 색은 위젯(PrimeTileRectangles)과 같게: 12장(합성수)은 주황, 13장(소수)은 초록, 남는 타일은 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerpPoint, mix, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, rows: 2.5, five: 9.5, divisors: 13, end: 17.5 };

export const meta: AnimMeta = {
  title: "타일 12장은 2줄·3줄로 꼭 맞지만 13장은 한 줄로 놓을 때만 꼭 맞아요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "타일 12장과 13장을 한 줄로 늘어놓았어요." },
    { at: T.rows, caption: "2줄, 3줄로 바꿔 놓아요. 12장은 꼭 맞는데 13장은 1장이 남아요." },
    { at: T.five, caption: "5줄로 놓으면 12장도 2장, 13장은 3장이 남아요." },
    { at: T.divisors, caption: "꼭 맞는 줄 수는 그 수의 약수예요. 13장은 한 줄로 놓을 때만 꼭 맞아요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const PITCH = 22; // 타일 한 칸
const TILE = 19;
const X0 = 76; // 타일 줄의 왼쪽 끝
const EQ_X = 262; // 식의 왼쪽 끝(2줄 이상일 때 타일 오른쪽)
const MOVE = 0.56; // 타일 하나가 옮겨 가는 시간
const LAG = 0.02; // 타일마다 늦게 출발

type Stage = {
  /** 줄 수 */
  r: number;
  /** 옮기기 시작(처음 줄은 없음) */
  at?: number;
  /** 옮긴 뒤 오른쪽에 쓰는 식 */
  tex?: string;
  texX?: number;
};
type Lane = { n: number; cy: number; fill: Color; stroke: Color; stages: Stage[] };

const LANES: Lane[] = [
  {
    n: 12,
    cy: 84,
    fill: C.numberSoft,
    stroke: C.number,
    stages: [
      { r: 1 },
      { r: 2, at: 2.8, tex: "12 = 2 \\times 6" },
      { r: 3, at: 6.0, tex: "12 = 3 \\times 4" },
      { r: 5, at: 9.8, tex: "12 = 5 \\times 2 + \\textcolor{bad}{2}" },
      { r: 3, at: 13.3, tex: "\\text{약수 } 1, 2, 3, 4, 6, 12" },
    ],
  },
  {
    n: 13,
    cy: 214,
    fill: C.goodSoft,
    stroke: C.good,
    stages: [
      { r: 1 },
      { r: 2, at: 3.8, tex: "13 = 2 \\times 6 + \\textcolor{bad}{1}" },
      { r: 3, at: 7.0, tex: "13 = 3 \\times 4 + \\textcolor{bad}{1}" },
      { r: 5, at: 10.8, tex: "13 = 5 \\times 2 + \\textcolor{bad}{3}" },
      { r: 1, at: 14.3, tex: "\\text{약수 } 1, 13", texX: 372 },
    ],
  },
];

/** k번째 타일의 왼쪽 위(r줄로 놓을 때, 줄들의 가운데 높이 = cy) */
const cell = (k: number, r: number, cy: number): Pt => [X0 + Math.floor(k / r) * PITCH, cy - (r * PITCH - (PITCH - TILE)) / 2 + (k % r) * PITCH];
/** 단계가 끝나는(다 옮긴) 시각 */
const arrived = (lane: Lane, i: number) => (lane.stages[i].at ?? -1) + LAG * (lane.n - 1) + MOVE;
/** 다음 단계가 옮기기 시작하는 시각(마지막이면 끝없음) */
const leaves = (lane: Lane, i: number) => lane.stages[i + 1]?.at ?? Infinity;

function TileLane({ lane, t }: { lane: Lane; t: number }) {
  const { n, cy, stages } = lane;
  // 단계마다 차례로 옮긴다(앞 단계를 다 옮긴 뒤 다음 단계가 시작하므로 이어 붙이면 된다)
  const tiles = Array.from({ length: n }, (_, k) => {
    let p = cell(k, stages[0].r, cy);
    let bad = 0;
    stages.forEach((s, i) => {
      if (s.at != null) p = lerpPoint(p, cell(k, s.r, cy), seg(t, s.at + LAG * k, s.at + LAG * k + MOVE));
      const full = Math.floor(n / s.r) * s.r; // 꼭 맞게 채운 타일 수
      if (k >= full) bad = Math.max(bad, seg(t, arrived(lane, i), arrived(lane, i) + 0.3) * (1 - seg(t, leaves(lane, i), leaves(lane, i) + 0.25)));
    });
    return { p, bad };
  });

  return (
    <g>
      {/* 덜 찬 세로줄의 빈자리 */}
      {stages.map((s, i) => {
        const left = n % s.r;
        const show = seg(t, arrived(lane, i), arrived(lane, i) + 0.3) * (1 - seg(t, leaves(lane, i) - 0.2, leaves(lane, i)));
        if (!left || show <= 0.001) return null;
        return (
          <g key={i} opacity={show}>
            {Array.from({ length: s.r - left }, (_, j) => {
              const [x, y] = cell(n + j, s.r, cy);
              return (
                <rect
                  key={j}
                  x={r2(x)}
                  y={r2(y)}
                  width={TILE}
                  height={TILE}
                  rx={3}
                  strokeDasharray="3 3"
                  style={{ fill: "none", stroke: mix(C.surface, C.bad, 0.7), strokeWidth: 1.5 }}
                />
              );
            })}
          </g>
        );
      })}
      {tiles.map(({ p, bad }, k) => (
        <rect
          key={k}
          x={r2(p[0])}
          y={r2(p[1])}
          width={TILE}
          height={TILE}
          rx={3}
          style={{ fill: mix(lane.fill, C.badSoft, bad), stroke: mix(lane.stroke, C.bad, bad), strokeWidth: 1.5 }}
        />
      ))}

      {/* 몇 장 */}
      <Label x={X0 - 12} y={cy} size={20} anchor="end" color={lane.stroke} weight="bold">
        {`${n}장`}
      </Label>

      {/* 식 */}
      {stages.map((s, i) =>
        s.tex ? (
          <Fade key={i} show={seg(t, arrived(lane, i) + 0.1, arrived(lane, i) + 0.5) * (1 - seg(t, leaves(lane, i) - 0.3, leaves(lane, i)))}>
            <MathLabel tex={s.tex} x={s.texX ?? EQ_X} y={cy} size={i === stages.length - 1 ? 22 : 24} anchor="start" />
          </Fade>
        ) : null,
      )}
    </g>
  );
}

export default function M1PrimeTileRows({ t }: AnimProps) {
  return (
    <g>
      {LANES.map((lane) => (
        <TileLane key={lane.n} lane={lane} t={t} />
      ))}
    </g>
  );
}
