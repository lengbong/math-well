/**
 * 고1 순열 — 세 사람이 한 줄로 서는 모든 방법(all-lines).
 * 지민, 서준, 하윤이 첫째·둘째·셋째 칸을 차례로 채우는 수형도. 첫째 칸은 3갈래, 그 각각에서 둘째 칸은
 * 남은 2명이라 2갈래, 셋째 칸은 남은 1명이라 1갈래. 가지 끝(줄)이 2개씩 3묶음 = 3 × 2 × 1 = 6.
 * 칸 색은 레슨 위젯(PermutationSeatFiller)과 같다: 첫째 분홍(data), 둘째 파랑(function), 셋째 초록(geometry).
 * 아래 줄의 수(3가지·2가지·1가지)가 마지막 장면에서 같은 자리의 곱셈식 3 × 2 × 1 = 6이 된다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, lerp, mix, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { first: 0, jimin: 4, others: 8, sum: 12, end: 15.5 };

export const meta: AnimMeta = {
  title: "세 사람이 칸 세 개를 채우는 수형도는 3갈래, 2갈래씩, 1갈래씩 뻗어 줄이 3 × 2 × 1 = 6개",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.first, caption: "칸을 차례로 채워요. 첫째 칸에는 세 사람 누구나 설 수 있어요." },
    { at: T.jimin, caption: "지민이 첫째 칸에 서면 둘째 칸은 남은 2명, 셋째 칸은 남은 1명이에요." },
    { at: T.others, caption: "서준이나 하윤이 첫째 칸에 서도 똑같이 2갈래, 1갈래씩 뻗어요." },
    { at: T.sum, caption: "줄이 2개씩 3묶음이에요. 모두 $3 \\times 2 \\times 1 = 6$가지예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const NAMES = ["지민", "서준", "하윤"];
/** 줄 6개: [첫째, 둘째, 셋째] 사람 번호 — 첫째 칸 사람마다 2줄씩 */
const LINES: [number, number, number][] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
const ROOT: Pt = [66, 144];
const COL_X = [150, 250, 340];
const LEAF_Y = [54, 90, 126, 162, 198, 234];
const GROUP_Y = [0, 1, 2].map((g) => (LEAF_Y[2 * g] + LEAF_Y[2 * g + 1]) / 2);
const NODE_W = 50;
const NODE_H = 28;
const HEAD_Y = 24;
const COUNT_Y = 274;
const BRACE_X = 374;

const COLORS: [Color, Color][] = [
  [C.data, C.dataSoft],
  [C.function, C.functionSoft],
  [C.geometry, C.geometrySoft],
];

/* ───── 시간 ───── */

/** 첫째 칸 가지(g = 첫째 칸 사람) */
const growFirst = (t: number, g: number) => seg(t, 0.5 + 0.45 * g, 1.1 + 0.45 * g);
/** 둘째 칸 가지 */
const SECOND: [number, number][] = [
  [4.4, 5.2],
  [8.3, 8.9],
  [9.7, 10.3],
];
/** 셋째 칸 가지 */
const THIRD: [number, number][] = [
  [5.8, 6.5],
  [9.0, 9.5],
  [10.4, 10.9],
];

/** 사람 칸. tint 0이면 아직 칸에 서지 않은 회색, 1이면 그 칸의 색 */
function Node({ at, name, level, show, tint = 1 }: { at: Pt; name: string; level: number; show: number; tint?: number }) {
  if (show <= 0) return null;
  const line = mix(C.inkSoft, COLORS[level][0], tint);
  const soft = mix(C.surface, COLORS[level][1], tint);
  return (
    <g opacity={show}>
      <rect
        x={at[0] - NODE_W / 2}
        y={at[1] - NODE_H / 2}
        width={NODE_W}
        height={NODE_H}
        rx={7}
        style={{ fill: soft, stroke: line, strokeWidth: 2 }}
      />
      <Label x={at[0]} y={at[1]} size={18} color={line} weight="bold" halo={false}>
        {name}
      </Label>
    </g>
  );
}

/** 가지: 부모 칸의 오른쪽 끝 → 자식 칸의 왼쪽 끝 */
function Branch({ from, to, progress, color }: { from: Pt; to: Pt; progress: number; color: Color }) {
  if (progress <= 0) return null;
  return <Line from={[from[0] + NODE_W / 2, from[1]]} to={[to[0] - NODE_W / 2, to[1]]} color={color} width={2} progress={progress} />;
}

export default function H1PermSeatTree({ t }: AnimProps) {
  const counts = [seg(t, 2.3, 2.7), seg(t, 5.3, 5.7), seg(t, 6.6, 7.0)];
  const toFormula = seg(t, 12.2, 12.6);
  const braces = [0, 1, 2].map((g) => seg(t, 12.7 + 0.3 * g, 13.1 + 0.3 * g));
  const total = seg(t, 13.8, 14.2);

  return (
    <g>
      {/* 칸 이름 */}
      {["첫째 칸", "둘째 칸", "셋째 칸"].map((h, k) => (
        <Label key={h} x={COL_X[k]} y={HEAD_Y} size={18} color={COLORS[k][0]} weight="bold">
          {h}
        </Label>
      ))}

      {/* 출발점 — 기다리던 세 사람이 첫째 칸으로 떠나면 드러난다 */}
      <circle cx={ROOT[0]} cy={ROOT[1]} r={6} opacity={seg(t, 0.6, 1.0)} style={{ fill: C.inkSoft }} />

      {/* 가지 */}
      {[0, 1, 2].map((g) => {
        const first: Pt = [COL_X[0], GROUP_Y[g]];
        const p2 = seg(t, SECOND[g][0], SECOND[g][1]);
        const p3 = seg(t, THIRD[g][0], THIRD[g][1]);
        return (
          <g key={g}>
            <Branch from={[ROOT[0] - NODE_W / 2 + 6, ROOT[1]]} to={first} progress={growFirst(t, g)} color={C.data} />
            {[0, 1].map((k) => {
              const row = 2 * g + k;
              const second: Pt = [COL_X[1], LEAF_Y[row]];
              const third: Pt = [COL_X[2], LEAF_Y[row]];
              return (
                <g key={k}>
                  <Branch from={first} to={second} progress={p2} color={C.function} />
                  <Branch from={second} to={third} progress={p3} color={C.geometry} />
                </g>
              );
            })}
          </g>
        );
      })}

      {/* 사람 칸 */}
      {[0, 1, 2].map((g) => {
        // 처음에는 출발점 자리에 세 사람이 서 있다가, 가지를 따라 첫째 칸으로 간다
        const p = growFirst(t, g);
        const wait: Pt = [ROOT[0], ROOT[1] + (g - 1) * 36];
        return <Node key={`f${g}`} at={[lerp(wait[0], COL_X[0], p), lerp(wait[1], GROUP_Y[g], p)]} name={NAMES[g]} level={0} show={1} tint={p} />;
      })}
      {LINES.map(([, b, c], row) => {
        const g = Math.floor(row / 2);
        return (
          <g key={`l${row}`}>
            <Node at={[COL_X[1], LEAF_Y[row]]} name={NAMES[b]} level={1} show={seg(seg(t, SECOND[g][0], SECOND[g][1]), 0.7, 1)} />
            <Node at={[COL_X[2], LEAF_Y[row]]} name={NAMES[c]} level={2} show={seg(seg(t, THIRD[g][0], THIRD[g][1]), 0.7, 1)} />
          </g>
        );
      })}

      {/* 칸마다의 가짓수 → 마지막 장면에서 곱셈식 */}
      {["3가지", "2가지", "1가지"].map((text, k) => (
        <Fade key={text} show={counts[k] * (1 - toFormula)}>
          <Label x={COL_X[k]} y={COUNT_Y} size={20} color={COLORS[k][0]} weight="bold">
            {text}
          </Label>
        </Fade>
      ))}
      <Fade show={toFormula}>
        {["3", "2", "1"].map((tex, k) => (
          <MathLabel key={tex} tex={tex} x={COL_X[k]} y={COUNT_Y} size={26} color={COLORS[k][0]} />
        ))}
        <MathLabel tex="\times" x={(COL_X[0] + COL_X[1]) / 2} y={COUNT_Y} size={26} />
        <MathLabel tex="\times" x={(COL_X[1] + COL_X[2]) / 2} y={COUNT_Y} size={26} />
      </Fade>

      {/* 첫째 칸 사람마다 2줄 */}
      {[0, 1, 2].map((g) => (
        <Fade key={`b${g}`} show={braces[g]}>
          <Brace from={[BRACE_X, LEAF_Y[2 * g + 1] + 12]} to={[BRACE_X, LEAF_Y[2 * g] - 12]} depth={10} label="2줄" labelSize={18} labelColor={C.inkSoft} />
        </Fade>
      ))}
      <Fade show={total}>
        <MathLabel tex="= 6" x={BRACE_X + 2} y={COUNT_Y} size={26} anchor="start" />
      </Fade>
    </g>
  );
}
