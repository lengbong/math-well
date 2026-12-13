/**
 * 고2 모평균의 추정 — 고리 던지기(ring-toss): 고리가 기둥에 걸리는 때.
 * 위젯 H2StatsRingToss와 같은 수: 모평균 m = 50, σ = 10, n = 25라서 σ(X̄) = 10/√25 = 2.
 * 위: 표본평균 X̄의 종 모양 분포와 가운데 95% 넓이(분홍, 기둥에서 양쪽으로 1.96 × 2 = 3.92).
 * 아래: 표본마다 점 x̄(분홍)를 떨어뜨리고 양쪽으로 3.92씩 고리를 만든다. 기둥에 걸리면 초록, 빗나가면 빨강.
 * 깨달음: 고리가 기둥에 걸린다 ⇔ 점이 칠한 띠 안(|x̄ − 50| ≤ 3.92). 그 확률이 95%.
 * 뒤의 확인 문제(σ = 5, n = 25, x̄ = 168)의 답은 쓰지 않는다.
 * 색은 위젯과 같다: 기둥 주황, 점 분홍, 걸린 고리 초록, 빗나간 고리 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Fade, Label, MathLabel, ease, mix, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { curve: 0, band: 3.8, toss: 7.6, why: 13, same: 16.5, end: 20 };

export const meta: AnimMeta = {
  title: "표본평균이 가운데 95% 띠 안에 떨어질 때만 고리가 기둥(모평균)에 걸려요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.curve, caption: "표본평균 $\\overline{X}$는 기둥 $m = 50$ 둘레에 종 모양으로 퍼져요. 표준편차는 $\\frac{10}{\\sqrt{25}} = 2$예요." },
    { at: T.band, caption: "가운데 95% 넓이를 칠했어요. 기둥에서 양쪽으로 $1.96 \\times 2 = 3.92$씩이에요." },
    { at: T.toss, caption: "표본마다 점 $\\overline{x}$에서 양쪽으로 3.92씩 고리를 만들어요. 초록은 기둥에 걸린 고리, 빨강은 빗나간 고리예요." },
    { at: T.why, caption: "띠 안의 점은 기둥과 3.92 이내라 고리가 모두 걸렸어요. 띠 밖의 점 하나만 빗나갔어요." },
    { at: T.same, caption: "점이 띠 안에 떨어질 확률이 95%예요. 그래서 이렇게 만든 고리의 약 95%가 기둥에 걸려요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const M = 50;
/** 표본평균의 표준편차 σ/√n = 10/5 */
const SE = 2;
const HALF = 1.96 * SE;
/** 1만큼의 가로 길이 */
const U = 22;
const CX = 250;
const px = (x: number) => CX + (x - M) * U;

const BELL_BASE = 118;
const BELL_H = 80;
const by = (x: number) => BELL_BASE - BELL_H * Math.exp(-((x - M) ** 2) / (2 * SE * SE));

const CURVE = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = M - 4.1 * SE + (8.2 * SE * i) / 120;
    pts.push(`${i ? "L" : "M"}${px(x).toFixed(1)} ${by(x).toFixed(1)}`);
  }
  return pts.join("");
})();

/** 가운데에서 양쪽으로 w(0~1)만큼 칠한 넓이 */
const bandPath = (w: number) => {
  const lo = M - HALF * w;
  const hi = M + HALF * w;
  const pts: string[] = [`M${px(lo).toFixed(1)} ${BELL_BASE}`];
  for (let i = 0; i <= 40; i++) {
    const x = lo + ((hi - lo) * i) / 40;
    pts.push(`L${px(x).toFixed(1)} ${by(x).toFixed(1)}`);
  }
  pts.push(`L${px(hi).toFixed(1)} ${BELL_BASE}Z`);
  return pts.join("");
};

const Y_AX = 252;
const TICKS = [42, 44, 46, 48, 50, 52, 54, 56, 58];
const DIM_Y = 133;

/** 표본평균들 — 하나(54.8)만 띠 밖 */
const MEANS = [51.2, 48.3, 53.4, 49.6, 47.0, 54.8, 50.7, 46.6];
const ROW0 = 152;
const ROW_H = 12;
const TOSS0 = 7.9;
const TOSS_GAP = 0.58;

const BAND_FILL = mix(C.paper, C.data, 0.3);
const STRIP_FILL = mix(C.paper, C.data, 0.1);

export default function H2StatsRingCatch({ t }: AnimProps) {
  const seLabel = seg(t, 0.6, 1.4);
  const band = seg(t, 4.0, 5.4, ease.inOut);
  const pct = seg(t, 5.2, 5.7);
  const dims = seg(t, 5.6, 6.2);
  const strip = seg(t, 6.0, 6.8);
  const why = seg(t, 13.2, 13.8);
  const glow = pulse(t, 13.4, 1.6);
  const insight = seg(t, 16.7, 17.3);

  const lo = px(M - HALF);
  const hi = px(M + HALF);

  return (
    <g>
      {/* 아래로 이어진 띠: 점이 여기 떨어지면 고리가 걸린다 */}
      <rect
        x={lo}
        y={BELL_BASE}
        width={hi - lo}
        height={Y_AX - BELL_BASE}
        opacity={strip}
        style={{ fill: mix(STRIP_FILL, C.data, 0.18 * glow + 0.06 * why) }}
      />
      {[lo, hi].map((x) => (
        <line key={x} x1={x} x2={x} y1={BELL_BASE} y2={Y_AX} strokeDasharray="5 4" opacity={strip} style={{ stroke: C.data, strokeWidth: 1.5 + 1.5 * glow }} />
      ))}

      {/* 표본평균의 분포와 가운데 95% */}
      <g>
        {band > 0.001 && <path d={bandPath(band)} style={{ fill: BAND_FILL, stroke: C.data, strokeWidth: 1.5 }} />}
        <path d={CURVE} style={{ fill: "none", stroke: C.function, strokeWidth: 3, strokeLinejoin: "round" }} />
        <line x1={px(M - 4.1 * SE)} x2={px(M + 4.1 * SE)} y1={BELL_BASE} y2={BELL_BASE} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
      </g>
      <Fade show={pct}>
        <Label x={CX + 26} y={98} size={20} color={C.data} weight="bold">
          95%
        </Label>
      </Fade>
      <Fade show={seLabel}>
        <MathLabel tex="\sigma(\overline{X}) = \frac{10}{\sqrt{25}} = 2" x={468} y={40} size={18} anchor="end" color={C.function} />
      </Fade>
      <Fade show={dims}>
        <Dim from={[CX, DIM_Y]} to={[lo, DIM_Y]} label="3.92" size={18} color={C.data} />
        <Dim from={[CX, DIM_Y]} to={[hi, DIM_Y]} label="3.92" size={18} color={C.data} />
      </Fade>

      {/* 가로축 */}
      <line x1={40} x2={460} y1={Y_AX} y2={Y_AX} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {TICKS.map((v) => (
        <g key={v}>
          <line x1={px(v)} x2={px(v)} y1={Y_AX} y2={Y_AX + 6} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={px(v)} y={Y_AX + 22} size={18} color={v === M ? C.gold : C.inkSoft} weight={v === M ? "bold" : "medium"}>
            {v}
          </Label>
        </g>
      ))}

      {/* 고리들 */}
      {MEANS.map((v, i) => {
        const s = TOSS0 + TOSS_GAP * i;
        const drop = seg(t, s, s + 0.35, ease.in);
        const grow = seg(t, s + 0.35, s + 0.65, ease.out);
        if (drop <= 0) return null;
        const y = ROW0 + ROW_H * i;
        const cy = BELL_BASE - 6 + (y - (BELL_BASE - 6)) * drop;
        const hit = Math.abs(v - M) <= HALF;
        const done = mix(C.inkSoft, hit ? C.good : C.bad, grow);
        const w = HALF * U * grow;
        return (
          <g key={i}>
            {grow > 0 && <line x1={px(v) - w} x2={px(v) + w} y1={y} y2={y} strokeLinecap="round" style={{ stroke: done, strokeWidth: 5 }} />}
            {why > 0 && <circle cx={px(v)} cy={y} r={7.5 + 2 * glow} opacity={why} style={{ fill: "none", stroke: hit ? C.good : C.bad, strokeWidth: 2 }} />}
            <circle cx={px(v)} cy={cy} r={4.5} style={{ fill: C.data, stroke: C.paper, strokeWidth: 1.5 }} />
          </g>
        );
      })}

      {/* 기둥: 모평균 */}
      <line x1={CX} x2={CX} y1={14} y2={Y_AX} style={{ stroke: C.gold, strokeWidth: 3 }} />
      <MathLabel tex="\text{모평균 } m" x={CX - 8} y={22} size={18} anchor="end" color={C.gold} />

      {/* 깨달음 */}
      <Fade show={insight}>
        <Label x={92} y={68} size={18} color={C.good} weight="bold">
          고리가 걸린다
        </Label>
        <Label x={92} y={94} size={18} color={C.data} weight="bold">
          = 점이 띠 안
        </Label>
      </Fade>
    </g>
  );
}
