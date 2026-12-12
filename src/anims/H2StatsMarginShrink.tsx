/**
 * 고2 모비율의 추정 — 오차 범위 ±3%p의 뜻(margin).
 * 모비율 p = 0.5(주황 기둥)인 조사에서 100명, 400명, 1000명에게 물을 때 표본비율 p̂의 분포(파랑, 넓이 1이 되게 높이 ∝ 1/σ)를
 * 줄마다 쌓고, 가운데 95%(분홍)의 반쪽 길이 1.96√(0.25/n)을 적는다: 0.098 → 0.049 → 0.031(±9.8%p, ±4.9%p, ±3.1%p).
 * 4배로 늘리면 반(100명 → 400명). 깨달음: 식에는 n만 있고 모집단의 크기는 없다 — 1000명이면 ±3.1%p.
 * 색: 곡선 파랑, 95% 넓이 분홍, 기둥 주황(위젯 H2StatsRingToss와 같다), 사람 수 n 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, MathLabel, ease, mix, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { n100: 0, n400: 4, n1000: 8, half: 12, size: 16, end: 20 };

export const meta: AnimMeta = {
  title: "100명, 400명, 1000명에게 물을 때 오차 범위는 ±9.8%p, ±4.9%p, ±3.1%p로 줄고 모집단의 크기와는 상관없어요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.n100, caption: "모비율이 0.5인 곳에서 100명에게 물으면, 표본비율 $\\hat{p}$의 가운데 95%는 양쪽으로 9.8%p 안이에요." },
    { at: T.n400, caption: "400명에게 물으면 반쪽 길이는 $1.96\\sqrt{\\frac{0.5 \\times 0.5}{400}} = 0.049$, 곧 4.9%p예요." },
    { at: T.n1000, caption: "1000명이면 $1.96\\sqrt{\\frac{0.5 \\times 0.5}{1000}} \\approx 0.031$, 뉴스의 ±3.1%p예요. 종이 더 좁고 높아졌어요." },
    { at: T.half, caption: "100명에서 400명으로 4배 늘리면 오차 범위는 9.8%p에서 4.9%p로 반이 돼요." },
    { at: T.size, caption: "식에는 뽑은 사람 수 $n$만 있고 모집단의 크기는 없어요. 5000만 명 중 1000명을 임의로 뽑아도 ±3.1%p예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const P = 0.5;
/** 0.01만큼의 가로 길이 */
const U = 13;
const CX = 260;
const px = (x: number) => CX + ((x - P) / 0.01) * U;
const X_LO = 0.34;
const X_HI = 0.66;

type Row = { n: number; base: number; sd: number; h: number; text: string; appear: number };
/** 넓이가 같도록 높이는 1/σ에 비례 */
const K = 0.98;
const mk = (n: number, base: number, text: string, appear: number): Row => {
  const sd = Math.sqrt(0.25 / n);
  return { n, base, sd, h: K / sd, text, appear };
};
const ROWS: Row[] = [mk(100, 92, "±9.8%p", 0), mk(400, 172, "±4.9%p", 4.4), mk(1000, 252, "±3.1%p", 8.2)];

const curvePath = (r: Row, sy: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = X_LO + ((X_HI - X_LO) * i) / 120;
    const y = r.base - r.h * sy * Math.exp(-((x - P) ** 2) / (2 * r.sd * r.sd));
    pts.push(`${i ? "L" : "M"}${px(x).toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join("");
};

const bandPath = (r: Row, w: number) => {
  const half = 1.96 * r.sd * w;
  const lo = P - half;
  const hi = P + half;
  const pts: string[] = [`M${px(lo).toFixed(1)} ${r.base}`];
  for (let i = 0; i <= 40; i++) {
    const x = lo + ((hi - lo) * i) / 40;
    const y = r.base - r.h * Math.exp(-((x - P) ** 2) / (2 * r.sd * r.sd));
    pts.push(`L${px(x).toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push(`L${px(hi).toFixed(1)} ${r.base}Z`);
  return pts.join("");
};

const TICKS = [0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65];
const LABEL_X = 396;
const NAME_X = 40;

const BAND_FILL = mix(C.paper, C.data, 0.3);

export default function H2StatsMarginShrink({ t }: AnimProps) {
  const formula = seg(t, 4.1, 4.6);
  const half = seg(t, 12.2, 12.9, ease.out);
  const halfGlow = pulse(t, 12.6, 1.4);
  const size = seg(t, 16.2, 16.8);

  return (
    <g>
      {/* 맨 아래 눈금 */}
      {TICKS.map((v) => (
        <g key={v}>
          <line x1={px(v)} x2={px(v)} y1={252} y2={257} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={px(v)} y={284} size={18} color={v === P ? C.gold : C.inkSoft} weight={v === P ? "bold" : "medium"}>
            {v.toFixed(2)}
          </Label>
        </g>
      ))}

      {ROWS.map((r, i) => {
        const grow = i === 0 ? 1 : seg(t, r.appear, r.appear + 1, ease.out);
        const band = seg(t, r.appear + (i === 0 ? 0.3 : 1), r.appear + (i === 0 ? 1.4 : 1.9), ease.inOut);
        const tag = seg(t, r.appear + (i === 0 ? 1.2 : 1.8), r.appear + (i === 0 ? 1.7 : 2.3));
        const edge = px(P + 1.96 * r.sd);
        const glow = i < 2 ? halfGlow : 0;
        return (
          <g key={r.n}>
            <line x1={px(X_LO)} x2={px(X_HI)} y1={r.base} y2={r.base} strokeLinecap="round" opacity={i === 2 ? 1 : grow} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
            {band > 0.001 && <path d={bandPath(r, band)} style={{ fill: mix(BAND_FILL, C.data, 0.3 * glow), stroke: C.data, strokeWidth: 1.5 }} />}
            {grow > 0.001 && <path d={curvePath(r, grow)} style={{ fill: "none", stroke: C.function, strokeWidth: 2.5, strokeLinejoin: "round" }} />}
            <Fade show={i === 0 ? 1 : seg(t, r.appear, r.appear + 0.5)}>
              <Label x={NAME_X} y={r.base - 24} size={18} color={C.algebra} anchor="start" weight="bold">
                {`${r.n}명`}
              </Label>
            </Fade>
            <Fade show={tag}>
              <line x1={CX} x2={edge} y1={r.base + 8} y2={r.base + 8} style={{ stroke: C.data, strokeWidth: 2 }} />
              <line x1={edge} x2={edge} y1={r.base + 3} y2={r.base + 13} style={{ stroke: C.data, strokeWidth: 2 }} />
              <Label x={LABEL_X} y={r.base - 16} size={18} color={C.data} anchor="start" weight="bold">
                {r.text}
              </Label>
            </Fade>
          </g>
        );
      })}

      {/* 기둥: 모비율 */}
      <line x1={CX} x2={CX} y1={50} y2={252} style={{ stroke: C.gold, strokeWidth: 3 }} />
      <MathLabel tex="\text{모비율 } p" x={CX - 8} y={40} size={18} anchor="end" color={C.gold} />

      {/* 반쪽 길이의 식 */}
      <Fade show={formula}>
        <MathLabel tex="1.96\sqrt{\frac{0.5 \times 0.5}{\textcolor{algebra}{n}}}" x={22} y={30} size={18} anchor="start" />
      </Fade>

      {/* 4배면 반 */}
      <Fade show={half}>
        <Arrow from={[58, 82]} to={[58, 132]} color={C.algebra} width={2.5} />
        <Label x={70} y={107} size={18} color={C.algebra} anchor="start" weight="bold">
          ×4
        </Label>
        <Arrow from={[440, 90]} to={[440, 140]} color={C.data} width={2.5} />
        <Label x={452} y={115} size={18} color={C.data} anchor="start" weight="bold">
          ÷2
        </Label>
      </Fade>

      {/* 모집단의 크기는 없다 */}
      <Fade show={size}>
        <Label x={470} y={22} size={18} color={C.ink} anchor="end" weight="bold">
          모집단의 크기는
        </Label>
        <Label x={470} y={46} size={18} color={C.ink} anchor="end" weight="bold">
          식에 없어요
        </Label>
      </Fade>
    </g>
  );
}
