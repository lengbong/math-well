/**
 * 고3 넓이·부피·거리 — 얇은 판 한 장의 부피(단면 넓이 × 두께)가 단면 넓이 그래프의 막대 하나와 같아서,
 * 입체의 부피 = S(x) 그래프 아래 넓이 = ∫ S(x) dx 임을 본다.
 * 밑면 한 변 6, 높이 6인 정사각뿔. 꼭짓점에서 x만큼 내려간 단면은 한 변 x인 정사각형, S(x) = x².
 * 판 k는 깊이 [x_{k-1}, x_k], 단면은 판의 아래쪽 끝 x_k에서 잰다(위젯 H3IntegUseSliceStack과 같다).
 * 1) 판 3장(두께 2). 2) 판의 앞면이 그래프로 날아가 높이 S, 폭 2인 막대가 된다: 4×2 + 16×2 + 36×2 = 112.
 * 3) 판 6장(91), 12장(81.25). 4) 판 24장 → 그래프 아래 넓이 ∫₀⁶ x² dx = 72 = 정육면체 기둥 216의 1/3.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Label, Line, MathLabel, Plot, alpha, coordWindow, lerpPoints, mix, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { plates: 0, bars: 3.2, thinner: 8.6, limit: 13, end: 17.4 };

export const meta: AnimMeta = {
  title: "판 한 장의 부피 = S(x) 그래프의 막대 하나라서, 사각뿔의 부피 = ∫₀⁶ x² dx = 72 = 기둥의 1/3",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.plates, caption: "높이 $6$, 밑면 한 변 $6$인 사각뿔을 두께 $2$인 판 3장으로 쌓았어요. 주황 윗면이 단면이에요." },
    { at: T.bars, caption: "판 한 장의 부피는 단면 넓이 × 두께예요. 그래프에서는 높이 $S(x) = x^2$, 폭 $2$인 막대예요." },
    { at: T.thinner, caption: "판을 6장, 12장으로 얇게 하면 막대도 가늘어지고, 판 부피의 합은 $91$, $81.25$로 줄어요." },
    { at: T.limit, caption: "판을 한없이 얇게 하면 부피는 그래프 아래 넓이 $72$, 기둥 $216$의 $\\frac{1}{3}$이에요." },
  ],
  still: T.end,
};

/** 사각뿔(빗각 투영): u 오른쪽, v 위, w 안쪽. 꼭짓점 v = 6, 밑면 v = 0 */
const K = 22;
const CX = 128;
const CY = 168;
const P = (u: number, v: number, w: number): Pt => [CX + K * (u + 0.42 * w), CY - K * (v + 0.3 * w)];

/** 단면 넓이 그래프 */
const G = coordWindow({ x: [-0.6, 6.9], y: [-3.5, 40.5], box: [262, 10, 210, 236] });
const S = (x: number) => x * x;

type Stage = { n: number; fadeIn: readonly [number, number] };
const STAGES: readonly Stage[] = [
  { n: 3, fadeIn: [-1, -1] },
  { n: 6, fadeIn: [T.thinner + 0.2, T.thinner + 0.8] },
  { n: 12, fadeIn: [T.thinner + 2.2, T.thinner + 2.8] },
  { n: 24, fadeIn: [T.limit + 0.2, T.limit + 0.8] },
];
const FLY = (k: number): readonly [number, number] => [T.bars + 0.4 + 1.2 * (k - 1), T.bars + 1.4 + 1.2 * (k - 1)];

const quad = (a: Pt, b: Pt, c: Pt, d: Pt): Pt[] => [a, b, c, d];

/** 판 k(1부터)의 꼭짓점들: 한 변 x_k, 깊이 [x_{k-1}, x_k] */
function plate(n: number, k: number) {
  const dx = 6 / n;
  const a = (k * dx) / 2;
  const v0 = 6 - k * dx;
  const v1 = 6 - (k - 1) * dx;
  return {
    front: quad(P(-a, v0, -a), P(a, v0, -a), P(a, v1, -a), P(-a, v1, -a)),
    right: quad(P(a, v0, -a), P(a, v0, a), P(a, v1, a), P(a, v1, -a)),
    top: quad(P(-a, v1, -a), P(a, v1, -a), P(a, v1, a), P(-a, v1, a)),
  };
}
const bar = (n: number, k: number): Pt[] => {
  const dx = 6 / n;
  const s = S(k * dx);
  return quad(G.P((k - 1) * dx, 0), G.P(k * dx, 0), G.P(k * dx, s), G.P((k - 1) * dx, s));
};
const sumOf = (n: number) => Array.from({ length: n }, (_, j) => S(((j + 1) * 6) / n) * (6 / n)).reduce((p, q) => p + q, 0);

export default function H3VolPlatesToBars({ t }: AnimProps) {
  const ops = STAGES.map((s, i) => {
    const inn = i === 0 ? 1 : seg(t, s.fadeIn[0], s.fadeIn[1]);
    const next = STAGES[i + 1];
    return inn * (1 - (next ? seg(t, next.fadeIn[0], next.fadeIn[1]) : 0));
  });
  const topGlow = seg(t, T.plates + 1, T.plates + 1.5);
  const dxTag = seg(t, T.plates + 1.8, T.plates + 2.3) * (1 - seg(t, T.thinner + 0.2, T.thinner + 0.8));
  const landed = (k: number) => seg(t, FLY(k)[1] - 0.1, FLY(k)[1] + 0.1);
  const total = seg(t, T.bars + 4, T.bars + 4.4);
  const area = seg(t, T.limit + 0.8, T.limit + 1.4);
  const cube = seg(t, T.limit + 1.4, T.limit + 2);
  const final = seg(t, T.limit + 2, T.limit + 2.5);

  const sumTex = [
    "\\text{판 부피의 합} = 4 \\times 2",
    "\\text{판 부피의 합} = 4 \\times 2 + 16 \\times 2",
    "\\text{판 부피의 합} = 4 \\times 2 + 16 \\times 2 + 36 \\times 2",
    "\\text{판 부피의 합} = 4 \\times 2 + 16 \\times 2 + 36 \\times 2 = 112",
  ];
  const sumOps = [landed(1) * (1 - landed(2)), landed(2) * (1 - landed(3)), landed(3) * (1 - total), total].map(
    (o) => o * (1 - seg(t, T.thinner + 0.2, T.thinner + 0.8)),
  );

  return (
    <g>
      {/* 단면 넓이 그래프 */}
      <polygon
        points={pts([G.P(0, 0), ...Array.from({ length: 41 }, (_, i) => G.P((6 * i) / 40, S((6 * i) / 40))), G.P(6, 0)])}
        opacity={r2(area)}
        style={{ fill: alpha(C.function, 0.2) }}
      />
      <Axes
        win={G}
        color={C.inkSoft}
        width={1.5}
        xLabel="x"
        yLabel="S(x)"
        xTicks={[2, 4, 6].map((v) => ({ at: v, label: String(v) }))}
        yTicks={[4, 16, 36].map((v) => ({ at: v, label: String(v) }))}
      />
      {STAGES.map((s, i) => {
        const op = ops[i];
        if (op <= 0.001) return null;
        const sw = s.n <= 6 ? 1.2 : s.n <= 12 ? 0.8 : 0.5;
        return (
          <g key={s.n} opacity={r2(op)}>
            {Array.from({ length: s.n }, (_, j) => {
              const k = j + 1;
              const show = s.n === 3 ? landed(k) : 1;
              if (show <= 0.001) return null;
              const b = bar(s.n, k);
              return (
                <g key={k} opacity={r2(show)}>
                  <polygon points={pts(b)} style={{ fill: alpha(C.geometry, 0.4), stroke: C.geometry, strokeWidth: sw }} />
                  <Line from={b[3]} to={b[2]} color={C.gold} width={s.n <= 6 ? 2.5 : 1.5} />
                </g>
              );
            })}
          </g>
        );
      })}
      <Plot win={G} f={S} from={0} to={6} color={C.function} width={2.5} />
      <MathLabel tex="S(x) = x^{2}" x={G.X(2)} y={G.Y(22)} size={20} color={C.function} valign="middle" />
      <g opacity={r2(cube)}>
        <polygon points={pts([G.P(0, 0), G.P(6, 0), G.P(6, 36), G.P(0, 36)])} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.5, strokeDasharray: "5 4" }} />
        <Label x={G.X(1.6)} y={G.Y(32)} size={18} color={C.inkSoft} valign="middle">
          기둥 216
        </Label>
      </g>

      {/* 사각뿔을 쌓은 판 */}
      {STAGES.map((s, i) => {
        const op = ops[i];
        if (op <= 0.001) return null;
        const sw = s.n <= 6 ? 1.2 : s.n <= 12 ? 0.8 : 0.5;
        return (
          <g key={s.n} opacity={r2(op)}>
            {Array.from({ length: s.n }, (_, j) => {
              const k = s.n - j;
              const p = plate(s.n, k);
              return (
                <g key={k}>
                  <polygon points={pts(p.right)} style={{ fill: mix(C.geometry, C.paper, 0.35), stroke: C.geometry, strokeWidth: sw }} />
                  <polygon points={pts(p.front)} style={{ fill: mix(C.geometry, C.paper, 0.55), stroke: C.geometry, strokeWidth: sw }} />
                  <polygon points={pts(p.top)} style={{ fill: mix(C.gold, C.paper, 0.55 - 0.2 * topGlow), stroke: C.gold, strokeWidth: sw }} />
                </g>
              );
            })}
          </g>
        );
      })}
      {/* 기둥(정육면체) 테두리 */}
      <g opacity={r2(cube)}>
        {[
          [P(-3, 0, -3), P(3, 0, -3)],
          [P(3, 0, -3), P(3, 0, 3)],
          [P(-3, 6, -3), P(3, 6, -3)],
          [P(3, 6, -3), P(3, 6, 3)],
          [P(3, 6, 3), P(-3, 6, 3)],
          [P(-3, 6, 3), P(-3, 6, -3)],
          [P(-3, 0, -3), P(-3, 6, -3)],
          [P(3, 0, -3), P(3, 6, -3)],
          [P(3, 0, 3), P(3, 6, 3)],
        ].map(([a, b], i) => (
          <Line key={i} from={a} to={b} color={C.inkSoft} width={1.5} dashed />
        ))}
      </g>
      {/* 두께 Δx */}
      <g opacity={r2(dxTag)}>
        <Line from={[P(-3, 0, -3)[0] - 6, P(-3, 0, -3)[1]]} to={[P(-3, 2, -3)[0] - 6, P(-3, 2, -3)[1]]} color={C.brand} width={4} />
        <MathLabel tex="2" x={P(-3, 1, -3)[0] - 14} y={P(-3, 1, -3)[1]} size={20} color={C.brand} anchor="end" valign="middle" />
      </g>

      {/* 판의 앞면이 막대로 */}
      {[1, 2, 3].map((k) => {
        const [a, b] = FLY(k);
        const p = seg(t, a, b);
        if (p <= 0.001 || p >= 0.999) return null;
        return (
          <polygon
            key={k}
            points={pts(lerpPoints(plate(3, k).front, bar(3, k), p))}
            style={{ fill: alpha(C.geometry, 0.55), stroke: C.geometry, strokeWidth: 1.5 }}
          />
        );
      })}

      {/* 판 개수 */}
      {STAGES.map((s, i) =>
        ops[i] > 0.001 ? (
          <Label key={s.n} x={20} y={216} size={20} color={C.ink} anchor="start" valign="middle" opacity={r2(ops[i])}>
            {`판 ${s.n}장`}
          </Label>
        ) : null,
      )}

      {/* 아래 읽기 */}
      {sumTex.map((tex, i) =>
        sumOps[i] > 0.001 ? <MathLabel key={i} tex={tex} x={20} y={278} size={20} color={C.ink} anchor="start" valign="middle" opacity={r2(sumOps[i])} /> : null,
      )}
      {STAGES.slice(1, 3).map((s, i) => {
        const o = ops[i + 1];
        return o > 0.001 ? (
          <MathLabel
            key={s.n}
            tex={`\\text{판 ${s.n}장의 부피의 합} = ${String(sumOf(s.n))}`}
            x={20}
            y={278}
            size={20}
            color={C.ink}
            anchor="start"
            valign="middle"
            opacity={r2(o)}
          />
        ) : null;
      })}
      <MathLabel tex="V = \int_{0}^{6} x^{2}\,dx = 72 = \frac{1}{3} \times 216" x={20} y={276} size={20} color={C.function} anchor="start" valign="middle" opacity={r2(final)} />
    </g>
  );
}
