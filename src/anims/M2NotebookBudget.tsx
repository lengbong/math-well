/**
 * 중2 일차부등식의 활용 — 만 원으로 공책은 최대 몇 권?
 * 만 원짜리 막대에서 필통 1500원을 먼저 떼어 내고, 800원짜리 공책을 한 권씩 채운다.
 * 10권(8000원)까지는 들어가고, 11권째는 800 × 11 + 1500 = 10300원이라 막대 끝(10000원)을 넘는다.
 * 막대를 1원 = 0.036 단위로 그려서, 공책 칸의 오른쪽 끝이 아래 수직선의 1, 2, …, 10과 정확히 맞고
 * 막대 끝(10000원)은 수직선의 10.625에 떨어진다. 해 x ≤ 10.625 안의 가장 큰 자연수 10이 답이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, NumberLine, measureTex, mix, numberLine, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { budget: 0, fill: 4, over: 9.5, line: 13.5, end: 19 };

export const meta: AnimMeta = {
  title: "만 원에서 필통 값을 빼고 공책을 채우면 10권까지 들어가요 — 해 x ≤ 10.625 안의 가장 큰 자연수예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.budget, caption: "만 원 중 필통 값 $1500$원을 먼저 빼면 공책에 쓸 돈은 $8500$원이에요." },
    { at: T.fill, caption: "$800$원짜리 공책을 한 권씩 채우면 $10$권까지 들어가요. $10$권은 $8000$원이에요." },
    { at: T.over, caption: "$11$권째는 들어가지 않아요. $800 \\times 11 + 1500 = 10300$원이라 만 원을 넘어요." },
    { at: T.line, caption: "공책 수를 수직선에 옮기면 해는 $x \\le 10.625$예요. 그 안의 가장 큰 자연수 $10$권이 최대예요." },
  ],
  still: T.end,
};

/** 1원의 장면 길이 */
const K = 0.036;
const BX = 30;
const BY = 104;
const BH = 44;
/** 공책 0권 자리(필통 끝) · 공책 한 권 길이 · 막대 끝(10000원) */
const X0 = BX + 1500 * K;
const NB = 800 * K;
const BAR_END = BX + 10000 * K;
const LINE = numberLine({ min: 0, max: 12, x0: X0, x1: X0 + 12 * NB, y: 242 });
const PC = C.function;
const NC = C.algebra;
const K_INK = C.ink;

/* ───── 색을 나눈 식 ───── */

type Piece = [tex: string, color: string, gapBefore: number];

function Row({ cx, y, items, size }: { cx: number; y: number; items: Piece[]; size: number }) {
  const xs: number[] = [];
  let at = 0;
  for (const [tex, , gap] of items) {
    xs.push(at + gap);
    at += gap + measureTex(tex, size).width;
  }
  const left = cx - at / 2;
  return (
    <g>
      {items.map(([tex, color], i) => (
        <MathLabel key={i} tex={tex} x={r2(left + xs[i])} y={y} size={size} anchor="start" color={color} />
      ))}
    </g>
  );
}

/** i번째 공책 칸 */
function Notebook({ i, color = NC, dy = 0, opacity = 1 }: { i: number; color?: string; dy?: number; opacity?: number }) {
  if (opacity < 0.001) return null;
  const x = X0 + NB * (i - 1);
  return (
    <g opacity={opacity < 0.999 ? r2(opacity) : undefined} transform={dy ? `translate(0 ${r2(dy)})` : undefined}>
      <rect x={r2(x + 1.5)} y={BY + 4} width={r2(NB - 3)} height={BH - 8} rx={3} style={{ fill: mix(C.surface, color, 0.22), stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={String(i)} x={x + NB / 2} y={BY + BH / 2} size={18} valign="middle" color={color} halo={false} />
    </g>
  );
}

export default function M2NotebookBudget({ t }: AnimProps) {
  // 1. 필통 떼어 내기
  const pen = seg(t, 0.4, 1.0);
  const penBrace = seg(t, 1.1, 1.4);
  const restBrace = seg(t, 1.7, 2.0) * (1 - seg(t, 4.0, 4.3));
  const s1 = seg(t, 2.2, 2.6) * (1 - seg(t, 10.6, 10.8));
  // 2. 공책 열 권
  const drop = (i: number) => stagger(t, 4.4, 0.42, 0.3, i);
  const tenBrace = seg(t, 8.7, 9.0) * (1 - seg(t, 13.6, 13.9));
  // 3. 11권째
  const eleven = seg(t, 9.8, 10.3);
  const elevenOut = seg(t, 13.6, 13.9);
  const s3 = seg(t, 10.8, 11.1) * (1 - seg(t, 14.4, 14.6));
  const overGlow = pulse(t, 10.4, 0.8);
  // 4. 수직선
  const lineIn = seg(t, 13.7, 14.1);
  const guides = seg(t, 14.0, 14.5);
  const s4 = seg(t, 14.6, 15.0);
  const end = seg(t, 15.0, 15.3);
  const ray = seg(t, 15.3, 16.1);
  const nat = (i: number) => stagger(t, 16.2, 0.12, 0.2, i);
  const best = seg(t, 17.6, 17.9);
  const bestGlow = pulse(t, 17.9, 0.8);

  const rayFrom = LINE.X(10.625);
  const rayTo = LINE.X(0) - 6;

  return (
    <g>
      {/* 만 원 막대 */}
      <rect x={BX} y={BY} width={r2(BAR_END - BX)} height={BH} rx={4} style={{ fill: C.surface, stroke: K_INK, strokeWidth: 2 }} />
      <Label x={BAR_END} y={BY + BH + 16} size={18} color={C.inkSoft}>
        10000원
      </Label>

      {/* 필통 */}
      <Fade show={pen}>
        <rect x={BX + 3} y={BY + 4} width={r2(X0 - BX - 6)} height={BH - 8} rx={3} style={{ fill: mix(C.surface, PC, 0.22), stroke: PC, strokeWidth: 2 }} />
        <Label x={(BX + X0) / 2} y={BY + BH / 2} size={18} color={PC}>
          필통
        </Label>
      </Fade>
      <Fade show={penBrace}>
        <Brace from={[X0, BY - 6]} to={[BX, BY - 6]} depth={10} color={PC} tex="1500" labelSize={20} labelColor={PC} />
      </Fade>
      <Fade show={restBrace}>
        <Brace from={[BAR_END, BY - 6]} to={[X0, BY - 6]} depth={10} color={NC} tex="8500" labelSize={20} labelColor={NC} />
      </Fade>

      {/* 공책 1~10권 */}
      {Array.from({ length: 10 }, (_, k) => (
        <Notebook key={k} i={k + 1} dy={-24 * (1 - drop(k))} opacity={drop(k)} />
      ))}
      <Fade show={tenBrace}>
        <Brace from={[X0 + 10 * NB, BY - 6]} to={[X0, BY - 6]} depth={10} color={NC} tex="800 \times 10 = 8000" labelSize={20} labelColor={NC} />
      </Fade>

      {/* 11권째 — 막대 끝을 넘는다 */}
      <Notebook i={11} color={C.bad} dy={-24 * (1 - eleven)} opacity={eleven * (1 - elevenOut)} />
      {overGlow > 0.001 && (
        <rect x={r2(BAR_END - 2)} y={BY - 2} width={r2(X0 + 11 * NB - BAR_END + 6)} height={BH + 4} rx={4} style={{ fill: "none", stroke: C.bad, strokeWidth: 2, opacity: r2(overGlow) }} />
      )}

      {/* 막대에서 수직선으로 */}
      <Fade show={guides}>
        <Line from={[X0, BY + BH + 2]} to={[X0, LINE.y - 10]} color={C.inkFaint} width={2} dashed />
        <Line from={[BAR_END, BY + BH + 28]} to={[BAR_END, LINE.y - 10]} color={C.inkFaint} width={2} dashed />
      </Fade>
      <Fade show={lineIn}>
        <NumberLine line={LINE} />
      </Fade>
      {ray > 0.001 && (
        <line x1={r2(rayFrom)} y1={LINE.y} x2={r2(rayFrom + (rayTo - rayFrom) * ray)} y2={LINE.y} strokeLinecap="round" style={{ stroke: mix(C.surface, NC, 0.5), strokeWidth: 7 }} />
      )}
      {Array.from({ length: 10 }, (_, k) =>
        nat(k) > 0.001 ? <circle key={k} cx={r2(LINE.X(k + 1))} cy={LINE.y} r={5} style={{ fill: NC, opacity: r2(nat(k)) }} /> : null,
      )}
      <Fade show={best}>
        <circle cx={r2(LINE.X(10))} cy={LINE.y} r={r2(9 + 2 * bestGlow)} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
      </Fade>
      <Fade show={end}>
        <circle cx={r2(rayFrom)} cy={LINE.y} r={6} style={{ fill: NC, stroke: C.paper, strokeWidth: 2 }} />
        <MathLabel tex="10.625" x={rayFrom + 8} y={LINE.y - 22} size={18} anchor="start" color={NC} />
      </Fade>

      {/* 맨 위 식 */}
      <Fade show={s1}>
        <Row
          cx={240}
          y={34}
          size={24}
          items={[
            ["10000", K_INK, 0],
            ["-", K_INK, 8],
            ["1500", PC, 8],
            ["=", K_INK, 8],
            ["8500", NC, 8],
          ]}
        />
      </Fade>
      <Fade show={s3}>
        <Row
          cx={240}
          y={34}
          size={22}
          items={[
            ["800 \\times 11", K_INK, 0],
            ["+", K_INK, 7],
            ["1500", PC, 7],
            ["=", K_INK, 7],
            ["10300", C.bad, 7],
            [">", C.bad, 7],
            ["10000", K_INK, 7],
          ]}
        />
      </Fade>
      <Fade show={s4}>
        <Row
          cx={240}
          y={34}
          size={22}
          items={[
            ["800x + 1500 \\le 10000", K_INK, 0],
            ["\\Rightarrow", C.inkSoft, 12],
            ["x \\le 10.625", NC, 12],
          ]}
        />
      </Fade>
    </g>
  );
}
