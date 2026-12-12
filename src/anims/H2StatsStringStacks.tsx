/**
 * 고2 이항분포 — 같은 k인 줄을 모두 모아요(collect-lines).
 * 가위바위보 4판(이길 확률 1/3)의 O·X 기록 줄 16개를 O의 개수 k대로 모으면 1, 4, 6, 4, 1줄(= ₄Cₖ, 보라).
 * 줄 하나의 확률은 (1/3)ᵏ(2/3)⁴⁻ᵏ = 16, 8, 4, 2, 1 (/81)(파랑) — X 하나를 O로 바꾸면 반이 된다.
 * 줄을 그 확률만큼의 높이로 바꿔 쌓으면 막대 16, 32, 24, 8, 1 (/81)(분홍). 줄이 가장 많은 k = 2보다 k = 1이 높다.
 * 색은 위젯 H2StatsShotStrings와 같다: O 칸 초록, 칸 번호 초록, 줄 수 보라, 줄 하나의 확률 파랑, 막대 분홍.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerp, mix, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { lines: 0, sort: 3.6, one: 8, stack: 11.8, why: 15.8, end: 20 };

export const meta: AnimMeta = {
  title: "4판의 O·X 줄 16개를 O의 개수대로 모아 줄마다 확률만큼 쌓으면, 줄이 가장 많은 2개보다 1개 칸이 더 높아요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.lines, caption: "가위바위보 4판의 기록 줄은 16가지예요. O(이김)의 확률은 $\\frac{1}{3}$, X(못 이김)는 $\\frac{2}{3}$예요." },
    { at: T.sort, caption: "O의 개수대로 모으면 1, 4, 6, 4, 1줄이에요. O가 2개인 줄이 가장 많아요." },
    { at: T.one, caption: "그런데 줄 하나의 확률은 X를 O로 하나 바꿀 때마다 반이 돼요. $\\frac{16}{81}$부터 $\\frac{1}{81}$까지예요." },
    { at: T.stack, caption: "줄마다 그 확률만큼의 높이로 바꿔 쌓아요. 칸마다 쌓인 높이가 O가 그 개수일 확률이에요." },
    { at: T.why, caption: "막대 높이 = 줄의 개수 × 줄 하나의 확률이라, 줄이 가장 많은 2개보다 1개 칸이 더 높아요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const N = 4;
const CELL = 20;
const SW = N * CELL;
const SH = 20;
const PITCH = 24;
/** 칸 k(O의 개수)의 가운데 */
const COL = (k: number) => 50 + k * 95;
const AXIS = 226;
/** 확률 1/81의 높이 */
const UNIT = 150 / 32;
const COUNT = [1, 4, 6, 4, 1];
/** 줄 하나의 확률(분모 81) */
const ONE = [16, 8, 4, 2, 1];

type Line = { cells: boolean[]; k: number; j: number; grid: [number, number] };
/** 16줄(첫 판부터 O = true). 표의 자리, O의 개수 k, 칸 k에서 아래부터 j째 */
const LINES: Line[] = [];
{
  const seen = [0, 0, 0, 0, 0];
  for (let i = 0; i < 16; i++) {
    const cells = Array.from({ length: N }, (_, b) => ((i >> (N - 1 - b)) & 1) === 0);
    const k = cells.filter(Boolean).length;
    LINES.push({ cells, k, j: seen[k]++, grid: [60 + (i % 4) * 120 - SW / 2, 52 + Math.floor(i / 4) * 38] });
  }
}

const O_FILL = mix(C.paper, C.geometry, 0.3);
const BAR_FILL = mix(C.paper, C.data, 0.3);

export default function H2StatsStringStacks({ t }: AnimProps) {
  const axis = seg(t, 3.7, 4.1);
  const counts = seg(t, 7.0, 7.4) * (1 - seg(t, 8.3, 8.7));
  const prods = COUNT.map((_, k) => stagger(t, 8.5, 0.35, 0.5, k));
  const glow = (k: number) => pulse(t, 8.5 + 0.35 * k, 1.1);
  const morph = seg(t, 12.1, 13.9);
  const ox = 1 - seg(t, 12.1, 12.7);
  const totals = COUNT.map((_, k) => stagger(t, 14.2, 0.2, 0.4, k));
  const peak = seg(t, 16.1, 16.6);

  return (
    <g>
      {/* 바닥과 칸 번호(O의 개수) */}
      <Fade show={axis}>
        <line x1={6} x2={474} y1={AXIS} y2={AXIS} strokeLinecap="round" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
        {COUNT.map((_, k) => (
          <Label key={k} x={COL(k)} y={AXIS + 15} size={18} color={C.geometry} weight="bold">
            {`O ${k}개`}
          </Label>
        ))}
      </Fade>

      {/* 16줄 → 칸 k로 → 확률만큼의 높이로 */}
      {LINES.map((ln, i) => {
        const move = stagger(t, 3.9, 0.16, 0.7, i);
        const sortedBottom = AXIS - 2 - ln.j * PITCH;
        const h1 = ONE[ln.k] * UNIT;
        const barBottom = AXIS - ln.j * h1;
        const bottom = lerp(lerp(ln.grid[1] + SH, sortedBottom, move), barBottom, morph);
        const h = lerp(SH, h1, morph);
        const left = lerp(ln.grid[0], COL(ln.k) - SW / 2, move);
        const g = glow(ln.k);
        return (
          <g key={i}>
            {ln.cells.map((o, b) => (
              <rect
                key={b}
                x={left + b * CELL}
                y={bottom - h}
                width={CELL}
                height={h}
                style={{
                  fill: mix(o ? O_FILL : C.surface, BAR_FILL, morph),
                  stroke: mix(C.line, BAR_FILL, morph),
                  strokeWidth: 1,
                }}
              />
            ))}
            <rect
              x={left}
              y={bottom - h}
              width={SW}
              height={h}
              style={{ fill: "none", stroke: g > 0 ? mix(C.inkSoft, C.function, g) : mix(C.inkSoft, C.data, morph), strokeWidth: 1.5 + 1.5 * g }}
            />
            {ln.cells.map((o, b) => (
              <Label key={b} x={left + b * CELL + CELL / 2} y={bottom - h / 2} size={18} color={o ? C.geometry : C.inkSoft} weight="bold" halo={false} opacity={ox}>
                {o ? "O" : "X"}
              </Label>
            ))}
          </g>
        );
      })}

      {/* 줄의 개수(보라) → 줄의 개수 × 줄 하나의 확률(파랑) */}
      {COUNT.map((c, k) => (
        <g key={k}>
          <Fade show={counts}>
            <Label x={COL(k)} y={AXIS + 47} size={20} color={C.algebra} weight="bold">
              {`${c}줄`}
            </Label>
          </Fade>
          <Fade show={prods[k]}>
            <MathLabel tex={`\\textcolor{algebra}{${c}} \\times \\textcolor{function}{\\frac{${ONE[k]}}{81}}`} x={COL(k)} y={AXIS + 47} size={18} />
          </Fade>
          <Fade show={totals[k]}>
            <MathLabel tex={`\\frac{${c * ONE[k]}}{81}`} x={COL(k)} y={AXIS - c * ONE[k] * UNIT - 26} size={22} color={C.data} />
          </Fade>
        </g>
      ))}

      {/* 가장 높은 막대 */}
      <rect
        x={COL(1) - SW / 2 - 3}
        y={AXIS - 32 * UNIT - 3}
        width={SW + 6}
        height={32 * UNIT + 3}
        rx={4}
        opacity={peak}
        style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }}
      />
    </g>
  );
}

