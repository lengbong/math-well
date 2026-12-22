/**
 * 초6 쌓기나무 문제 그림(위·앞·옆 모양, 층별 모양, 수 쓰기) — 평면 모양을 한 줄로 늘어놓는 정지 그림(본문 블록에는 쓰지 않는다).
 * params: { plans: [{ title, rows, tone, numbers }, …](1~3개), front }
 *   rows는 뒷줄(위층)부터 적은 칸 — 0은 빈칸(점선), 0이 아니면 칠한 칸. numbers면 칸에 그 수를 쓴다.
 *   tone은 층의 색: 1층 number(주황, 기본) · 2층 function(파랑) · 3층 geometry(초록). front면 위에서 본 모양 아래에 '앞'을 적는다.
 * 칸의 색과 점선은 레슨의 위젯(StackBlockBuilder)과 같다. 칸 수를 세어 적거나 답이 되는 칸을 도드라지게 하지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, mix, r2, type Color } from "@/anims/kit";

const W = 360;
const H = 168;

export const meta: AnimMeta = {
  title: "쌓기나무 모양을 칸으로 나타낸 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [W, H],
};

interface Plan {
  title?: string;
  rows?: number[][];
  tone?: string;
  numbers?: boolean;
}
interface Params {
  plans?: Plan[];
  front?: boolean;
}

const TONES: Record<string, Color> = { number: C.number, function: C.function, geometry: C.geometry };
const SAMPLE: Plan[] = [{ title: "위에서 본 모양", rows: [[1, 1, 0], [1, 1, 1]] }];

export default function E6FigStackPlan({ params }: AnimProps<Params>) {
  const given = Array.isArray(params?.plans) ? params.plans.filter((p) => Array.isArray(p?.rows) && p.rows.length > 0 && p.rows.every(Array.isArray)) : [];
  const plans = (given.length ? given : SAMPLE).slice(0, 3).map((p) => {
    const rows = p.rows ?? [];
    return { ...p, rows, nr: rows.length, nc: Math.max(1, ...rows.map((r) => r.length)) };
  });
  const front = params?.front === true;
  const top = 38;
  const bottom = front ? 32 : 12;
  const gap = 24;
  const n = plans.length;
  const maxR = Math.max(...plans.map((p) => p.nr));
  const cell = Math.min(40, (H - top - bottom) / maxR, (W - 24 - gap * (n - 1)) / plans.reduce((s, p) => s + p.nc, 0));
  /** 그림마다 폭을 똑같이 나눈 자리의 가운데 */
  const slot = Math.min(W / n, Math.max(...plans.map((p) => p.nc)) * cell + gap * 1.6);
  const y1 = top + (H - top - bottom + maxR * cell) / 2;
  return (
    <g strokeLinejoin="round">
      {plans.map((p, i) => {
        const cx = W / 2 + (i - (n - 1) / 2) * slot;
        const x0 = cx - (p.nc * cell) / 2;
        const y0 = y1 - p.nr * cell;
        const tone = TONES[p.tone ?? "number"] ?? C.number;
        const cells = p.rows.flatMap((row, r) => Array.from({ length: p.nc }, (_, c) => ({ r, c, v: Number(row[c]) || 0 })));
        return (
          <g key={i}>
            {p.title && (
              <Label x={r2(cx)} y={r2(y1 - maxR * cell - 18)} size={20} weight="bold" color={p.tone ? tone : C.ink}>
                {p.title}
              </Label>
            )}
            {/* 빈칸(점선)을 먼저, 칠한 칸을 나중에 */}
            {[...cells].sort((a, b) => Number(!!a.v) - Number(!!b.v)).map(({ r, c, v }) => (
              <rect
                key={`${r}-${c}`}
                x={r2(x0 + c * cell)}
                y={r2(y0 + r * cell)}
                width={r2(cell)}
                height={r2(cell)}
                strokeDasharray={v ? undefined : "3 4"}
                style={{ fill: v ? mix(C.surface, tone, p.numbers ? 0.25 : 0.55) : "none", stroke: v ? C.ink : C.inkFaint, strokeWidth: v ? 1.8 : 1 }}
              />
            ))}
            {p.numbers &&
              cells.map(
                ({ r, c, v }) =>
                  v > 0 && (
                    <Label key={`n${r}-${c}`} x={r2(x0 + (c + 0.5) * cell)} y={r2(y0 + (r + 0.5) * cell)} size={24} weight="bold" halo={false}>
                      {String(v)}
                    </Label>
                  ),
              )}
            {front && (
              <Label x={r2(cx)} y={r2(y1 + 18)} size={18} color={C.brand} weight="bold">
                앞
              </Label>
            )}
          </g>
        );
      })}
    </g>
  );
}
