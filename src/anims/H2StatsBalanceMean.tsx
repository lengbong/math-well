/**
 * 고2 이산확률변수 — 시소가 수평이 되는 곳 = 기댓값(balance-point).
 * 같은 정도로 나오는 결과 10개에 1, 2, 2, 3, 3, 3, 4, 4, 4, 4가 붙어 있다. 같은 수끼리 쌓으면
 * 블록 하나가 1/10인 확률 막대 시소가 된다(값 1~4에 1, 2, 3, 4개).
 * 결과 10개의 평균 30/10 = 3에 받침점을 두면 시소가 수평이 된다(Σ(x − 3)p = 0).
 * 10으로 나누기를 기둥마다 하면 기둥마다 값 × 확률 → 1·1/10 + 2·2/10 + 3·3/10 + 4·4/10 = 3.
 * 기울기는 위젯 H2StatsBalanceBeam과 같은 규칙: (Σ(x − 받침점) × 확률) ÷ 판 길이 × 60도, ±6도에서 멈춘다.
 * 색도 위젯과 같다: 값 파랑, 블록 분홍, 받침점 주황.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, clamp, ease, lerp, mix, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cards: 0, stack: 3.6, mean: 8, split: 12, insight: 16, end: 20 };

export const meta: AnimMeta = {
  title: "결과 10개를 쌓은 확률 막대 시소는 평균 3에서 수평이고, 3은 값 × 확률을 모두 더한 값이에요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.cards, caption: "같은 정도로 나오는 결과 10개에 수가 붙어 있어요. 1이 1개, 2가 2개, 3이 3개, 4가 4개예요." },
    { at: T.stack, caption: "같은 수끼리 쌓으면 블록 하나가 확률 $\\frac{1}{10}$인 시소가 돼요. 블록이 많은 4 쪽으로 기울어요." },
    { at: T.mean, caption: "결과 10개의 평균은 $\\frac{30}{10} = 3$이에요. 받침점을 3에 두면 시소가 수평이 돼요." },
    { at: T.split, caption: "10으로 나누기를 기둥마다 해 주면, 기둥마다 값 × 확률이 돼요." },
    { at: T.insight, caption: "값 × 확률을 모두 더하면 시소가 수평이 되는 받침점, 곧 평균이 나와요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

/** 수직선(시소 판): 값 v → 가로 자리 */
const UNIT = 80;
const sx = (v: number) => 40 + v * UNIT;
const SPAN = 5;
const Y0 = 222;
const BW = 50;
const BH = 22;
const CARD = 32;
const VALUES = [1, 2, 3, 4];
const DEN = 10;

/** 결과 10개(카드) — i번째 카드의 값과, 그 값의 기둥에서 아래부터 몇째인지 */
const CARDS = VALUES.flatMap((v) => Array.from({ length: v }, (_, k) => ({ v, k })));
const cardX = (i: number) => 60 + i * 40;
const CARD_Y = 72;
/** 블록 가운데(판이 수평일 때) */
const blockAt = (v: number, k: number): [number, number] => [sx(v), Y0 - 2.5 - (k + 0.5) * BH];

const START_F = 2.5;
const MEAN = 3;

const BLOCK_FILL = mix(C.paper, C.data, 0.25);
const GLOW = mix(C.paper, C.gold, 0.28);

/** 받침점 (px, Y0)를 중심으로 deg도 돌린 점(SVG rotate와 같은 방향) */
function turn([x, y]: [number, number], px: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  const dx = x - px;
  const dy = y - Y0;
  return [px + dx * Math.cos(a) - dy * Math.sin(a), Y0 + dx * Math.sin(a) + dy * Math.cos(a)];
}

export default function H2StatsBalanceMean({ t }: AnimProps) {
  const land = CARDS.map((_, i) => stagger(t, 3.9, 0.28, 0.8, i));
  const fulcrum = lerp(START_F, MEAN, seg(t, 9.0, 10.6));
  const torque = CARDS.reduce((s, c, i) => s + land[i] * (c.v - fulcrum), 0) / DEN;
  const tilt = clamp((torque / SPAN) * 60, -6, 6);
  const px = sx(fulcrum);

  const fracLabels = seg(t, 7.25, 7.6);
  const avg = seg(t, 8.2, 8.7, ease.out) * (1 - seg(t, 13.8, 14.2));
  const level = seg(t, 10.4, 10.9);
  const terms = VALUES.map((_, i) => stagger(t, 12.3, 0.3, 0.5, i));
  const sum = seg(t, 14.1, 14.6, ease.out);
  const name = seg(t, 16.2, 16.7, ease.out);

  return (
    <g>
      {/* 시소 판 + 값(파랑) + 기둥 위 확률 */}
      <g transform={`rotate(${tilt.toFixed(3)} ${px.toFixed(2)} ${Y0})`}>
        <rect x={sx(0)} y={Y0 - 2.5} width={SPAN * UNIT} height={5} rx={2.5} style={{ fill: C.inkSoft }} />
        {VALUES.map((v) => (
          <Label key={v} x={sx(v)} y={Y0 + 54} size={22} color={C.function} weight="bold">
            {v}
          </Label>
        ))}
        {VALUES.map((v, i) => {
          const top = Y0 - 2.5 - v * BH;
          return (
            <g key={v}>
              <Fade show={fracLabels * (1 - terms[i])}>
                <MathLabel tex={`\\frac{${v}}{10}`} x={sx(v)} y={top - 24} size={22} color={C.data} />
              </Fade>
              <Fade show={terms[i]}>
                <MathLabel tex={`\\textcolor{function}{${v}} \\times \\textcolor{data}{\\frac{${v}}{10}}`} x={sx(v)} y={top - 24} size={22} />
              </Fade>
            </g>
          );
        })}
      </g>

      {/* 받침점 */}
      <circle cx={px} cy={Y0 + 18} r={21} opacity={level} style={{ fill: GLOW }} />
      <path d={`M${px.toFixed(2)} ${Y0 + 3}L${(px - 17).toFixed(2)} ${Y0 + 30}H${(px + 17).toFixed(2)}Z`} style={{ fill: C.gold, stroke: C.surface, strokeWidth: 2, strokeLinejoin: "round" }} />
      <Fade show={name}>
        <Label x={px + 26} y={Y0 + 20} size={18} color={C.gold} weight="bold" anchor="start">
          받침점
        </Label>
      </Fade>

      {/* 결과 10개 → 블록 */}
      {CARDS.map((c, i) => {
        const m = land[i];
        const from: [number, number] = [cardX(i), CARD_Y];
        const to = turn(blockAt(c.v, c.k), px, tilt);
        const x = lerp(from[0], to[0], m);
        const y = lerp(from[1], to[1], m);
        const w = lerp(CARD, BW, m);
        const h = lerp(CARD, BH, m);
        const a = tilt * m;
        return (
          <g key={i} transform={`rotate(${a.toFixed(3)} ${x.toFixed(2)} ${y.toFixed(2)})`}>
            <rect
              x={x - w / 2}
              y={y - h / 2}
              width={w}
              height={h}
              rx={lerp(6, 2, m)}
              style={{ fill: mix(C.surface, BLOCK_FILL, m), stroke: mix(C.line, C.data, m), strokeWidth: 1.5 }}
            />
            <Label x={x} y={y} size={18} color={C.function} weight="bold" halo={false}>
              {c.v}
            </Label>
          </g>
        );
      })}

      {/* 결과 10개의 평균 → 값 × 확률의 합 */}
      <Fade show={avg}>
        <MathLabel tex="\frac{1 + 2 + 2 + 3 + 3 + 3 + 4 + 4 + 4 + 4}{10} = \frac{30}{10} = \textcolor{gold}{3}" x={240} y={46} size={20} />
      </Fade>
      <Fade show={sum}>
        <MathLabel
          tex="\textcolor{function}{1} \times \textcolor{data}{\frac{1}{10}} + \textcolor{function}{2} \times \textcolor{data}{\frac{2}{10}} + \textcolor{function}{3} \times \textcolor{data}{\frac{3}{10}} + \textcolor{function}{4} \times \textcolor{data}{\frac{4}{10}} = \textcolor{gold}{3}"
          x={240}
          y={46}
          size={22}
        />
      </Fade>
    </g>
  );
}

