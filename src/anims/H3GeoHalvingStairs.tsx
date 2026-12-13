/**
 * 고3 등비수열의 극한 — 1보다 작은 수를 계속 곱하면(shrink).
 * 도입의 약: 100 mg에서 한 시간마다 남는 비율 r만 남는다. 시간 n의 남은 양 100·rⁿ을 막대로 세운다(높이는 실제 값에 비례).
 * r = 0.8이면 0.8⁴ ≈ 0.41 < 1/2이라 4시간마다 남은 양이 절반 아래로 → 100, 50, 25, 12.5, …로 내려가는 '절반 계단' 밑에 막대가 다 들어간다.
 * r = 0.95여도 0.95¹⁴ ≈ 0.49 < 1/2이라 14시간마다 절반 아래로 — 느릴 뿐 계단은 바닥(0)으로 간다.
 * 색: 막대 = 파랑(위젯 H3SeqLimitPowerBars의 양수 막대), 남는 비율 = 보라(위젯의 공비 슬라이더),
 *     절반 계단과 계단을 짚는 막대 = 주황(지금 볼 것).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, Panel, alpha, lerp, mix, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, first: 3.5, stairs: 8, slow: 12.5, both: 17.2, end: 20 };

export const meta: AnimMeta = {
  title: "남는 비율이 80%여도 95%여도 몇 시간마다 절반 아래로 줄어, 약의 양은 0에 한없이 가까워진다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "한 시간마다 $80\\%$만 남는 약이에요. 빠지는 양도 점점 줄어드는데, 남은 양은 끝내 어떻게 될까요?" },
    { at: T.first, caption: "$4$시간 뒤에는 처음 $100$ mg의 절반보다 적어요. $0.8^4 \\approx 0.41$이기 때문이에요." },
    { at: T.stairs, caption: "또 $4$시간마다 그 절반 아래로 내려가요. 절반 계단 $50$, $25$, $12.5$, …는 바닥 $0$으로 가요." },
    { at: T.slow, caption: "$95\\%$씩 남으면 느리지만, $14$시간마다 절반 아래로 내려가요. $0.95^{14} \\approx 0.49$예요." },
    { at: T.both, caption: "$80\\%$든 $95\\%$든 몇 시간마다 절반 아래로 줄어요. 그래서 둘 다 $0$에 한없이 가까워져요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const N = 56; // 0시간 ~ 56시간
const BASE = 246;
const H100 = 190; // 100 mg의 높이
const X0 = 70;
const DX = 6.8;
const BAR_W = 4.4;
const xOf = (n: number) => X0 + n * DX;
const yOf = (mg: number) => BASE - (mg / 100) * H100;

/** 남는 비율: 0.8 → 0.95 */
const rateAt = (t: number) => lerp(0.8, 0.95, seg(t, 12.9, 14.4));

/** 절반 계단: k번째 칸(시간 [k·step, (k+1)·step])의 높이는 100/2ᵏ */
function stairs(step: number) {
  const segs: { from: [number, number]; to: [number, number] }[] = [];
  for (let k = 0; k * step < N; k++) {
    const h = 100 / 2 ** k;
    const a = k * step;
    const b = Math.min(N, (k + 1) * step);
    segs.push({ from: [xOf(a), yOf(h)], to: [xOf(b), yOf(h)] });
    if (b < N) segs.push({ from: [xOf(b), yOf(h)], to: [xOf(b), yOf(h / 2)] });
  }
  return segs;
}
const STAIRS_FAST = stairs(4);
const STAIRS_SLOW = stairs(14);

export default function H3GeoHalvingStairs({ t }: AnimProps) {
  const r = rateAt(t);
  const fastOut = 1 - seg(t, 12.6, 12.9); // 80% 계단은 비율을 바꾸기 전에 치운다
  const slowIn = (i: number) => stagger(t, 14.8, 0.28, 0.3, i);
  const fastStep = (i: number) => (i < 3 ? stagger(t, 3.8, 0.35, 0.35, i) : stagger(t, 8.3, 0.12, 0.14, i - 3));
  const fastMarks = seg(t, 4.9, 5.3) * (1 - seg(t, 8.05, 8.3)); // 4시간 째 막대 짚기
  const fastLater = seg(t, 9.6, 10.0) * fastOut;
  const slowMarks = seg(t, 17.5, 17.9);
  const pct = Math.round(r * 100);

  const marked = (n: number) => {
    if (r < 0.81) return n === 4 ? Math.max(fastMarks, fastLater) : n % 4 === 0 && n > 0 && n <= 16 ? fastLater : 0;
    return n % 14 === 0 && n > 0 ? slowMarks : 0;
  };

  return (
    <g>
      {/* 축 */}
      <line x1={X0 - 8} x2={xOf(N) + 10} y1={BASE} y2={BASE} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <line x1={X0 - 8} x2={X0 - 8} y1={BASE} y2={yOf(100) - 18} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {[100, 50, 25].map((v) => (
        <g key={v}>
          <line x1={X0 - 13} x2={X0 - 8} y1={yOf(v)} y2={yOf(v)} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={X0 - 17} y={yOf(v)} size={18} anchor="end" color={C.inkSoft}>
            {v}
          </Label>
        </g>
      ))}
      <Label x={X0 - 4} y={yOf(100) - 30} size={18} anchor="start" color={C.inkSoft}>
        남은 양(mg)
      </Label>
      {[0, 14, 28, 42, 56].map((n) => (
        <Label key={n} x={xOf(n)} y={BASE + 16} size={18} color={C.inkSoft}>
          {n}
        </Label>
      ))}
      <Label x={xOf(N) + 10} y={BASE + 40} size={18} anchor="end" color={C.inkSoft}>
        지난 시간
      </Label>

      {/* 막대 100·rⁿ */}
      {Array.from({ length: N + 1 }, (_, n) => {
        const mg = 100 * r ** n;
        const h = (mg / 100) * H100;
        const m = marked(n);
        return (
          <rect
            key={n}
            x={xOf(n) - BAR_W / 2}
            y={BASE - h}
            width={BAR_W}
            height={h}
            style={{ fill: mix(C.function, C.gold, m), stroke: "none" }}
          />
        );
      })}

      {/* 절반 계단 — 80% */}
      <g opacity={fastOut}>
        {STAIRS_FAST.map((s, i) => (
          <Line key={i} from={s.from} to={s.to} color={C.gold} width={2.2} dashed progress={fastStep(i)} />
        ))}
      </g>
      {/* 절반 계단 — 95% */}
      {STAIRS_SLOW.map((s, i) => (
        <Line key={i} from={s.from} to={s.to} color={C.gold} width={2.2} dashed progress={slowIn(i)} />
      ))}

      {/* 4시간 뒤: 절반보다 적다 */}
      <Fade show={fastMarks}>
        <Label x={xOf(4) + 10} y={yOf(50) - 16} size={18} anchor="start" color={C.gold} weight="bold">
          절반 50
        </Label>
        <Label x={xOf(4) + 10} y={yOf(41)} size={18} anchor="start" color={C.gold}>
          4시간 뒤 41
        </Label>
      </Fade>
      <Fade show={fastLater}>
        <Label x={xOf(12) + 12} y={yOf(25) - 14} size={18} anchor="start" color={C.gold} weight="bold">
          절반의 절반 25
        </Label>
      </Fade>

      {/* 14시간마다 절반 */}
      <Fade show={slowMarks}>
        {[
          { n: 14, h: 50 },
          { n: 28, h: 25 },
          { n: 42, h: 12.5 },
        ].map(({ n, h }) => (
          <rect key={n} x={xOf(n) + 4} y={yOf(h) - 30} width={44} height={24} rx={6} style={{ fill: alpha(C.paper, 0.85), stroke: "none" }} />
        ))}
        <Label x={xOf(14) + 26} y={yOf(50) - 18} size={18} color={C.gold} weight="bold">
          50
        </Label>
        <Label x={xOf(28) + 26} y={yOf(25) - 18} size={18} color={C.gold} weight="bold">
          25
        </Label>
        <Label x={xOf(42) + 26} y={yOf(12.5) - 18} size={18} color={C.gold} weight="bold">
          12.5
        </Label>
      </Fade>

      {/* 둘을 모아 */}
      <Fade show={seg(t, 18.0, 18.4)}>
        <Panel x={210} y={70} w={258} h={66} />
        <Label x={224} y={91} size={18} anchor="start" color={C.ink}>
          80%: 4시간마다 절반 아래
        </Label>
        <Label x={224} y={116} size={18} anchor="start" color={C.ink}>
          95%: 14시간마다 절반 아래
        </Label>
      </Fade>

      {/* 남는 비율 */}
      <Label x={xOf(N)} y={yOf(100) - 6} size={20} anchor="end" color={C.algebra} weight="bold">
        {`한 시간 뒤 남는 비율 ${pct}%`}
      </Label>
    </g>
  );
}
