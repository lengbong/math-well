/**
 * 고2 등비수열의 합 — 공비를 곱해 한 칸 밀어 놓고 빼면 양 끝만 남는다.
 * 길이 막대: S = 1 + 2 + 4 + 8 + 16(길이 31)을 이어 붙이고, 막대마다 두 배로 늘려 아래 줄에 놓으면
 * 2S = 2 + 4 + 8 + 16 + 32가 한 칸(1)만큼 밀린 자리에 놓여 2, 4, 8, 16이 위아래로 똑같다.
 * 같은 것을 지우면 2S − S = 32 − 1, 곧 S = 31.
 * 색: 첫째항 = 주황(gold), S의 나머지 = 보라(algebra), 2S 줄 = 파랑(function) — 위젯 H2SeqGrowthBars와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, Panel, lerp, mix, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, double: 3.5, align: 8, cancel: 11.5, result: 15, end: 18.5 };

export const meta: AnimMeta = {
  title: "S = 1 + 2 + 4 + 8 + 16과 한 칸 밀린 2S를 나란히 놓고 빼면 양 끝 32 − 1만 남는 등비수열의 합",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$S = 1 + 2 + 4 + 8 + 16$을 길이 막대로 이어 붙였어요." },
    { at: T.double, caption: "막대마다 $2$를 곱해 아래로 옮겨요. 늘어난 막대는 한 칸씩 다음 항의 자리로 가요." },
    { at: T.align, caption: "$2S = 2 + 4 + 8 + 16 + 32$예요. 한 칸 밀린 덕분에 $2, 4, 8, 16$이 위아래로 똑같아요." },
    { at: T.cancel, caption: "$2S - S$를 하면 위아래 같은 것은 지워지고 양 끝의 $32$와 $1$만 남아요." },
    { at: T.result, caption: "그래서 $S = 32 - 1 = 31$이에요. 다 더하지 않고 양 끝만으로 합을 구했어요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const X0 = 46;
const U = 6.6; // 길이 1
const BAR = 38;
const ROW_S = 120;
const ROW_2S = 196;
const TERMS = [1, 2, 4, 8, 16];
const start = (k: number) => 2 ** k - 1; // S 줄에서 k번째 막대(0부터)가 시작하는 자리
const X = (v: number) => X0 + v * U;

const GOLD_FILL = mix(C.gold, C.paper, 0.45);
const PURPLE_FILL = mix(C.algebra, C.paper, 0.6);
const BLUE_FILL = mix(C.function, C.paper, 0.55);
const GONE_FILL = mix(C.inkFaint, C.paper, 0.75);

function Bar({ from, len, y, fill, stroke, opacity }: { from: number; len: number; y: number; fill: string; stroke: string; opacity?: number }) {
  return <rect x={r2(X(from))} y={r2(y - BAR / 2)} width={r2(len * U)} height={BAR} opacity={opacity} style={{ fill, stroke, strokeWidth: 1.6 }} />;
}

/** 지운 막대 위의 빗금 하나 */
function Strike({ from, len, y, p }: { from: number; len: number; y: number; p: number }) {
  if (p <= 0) return null;
  const x1 = X(from) + 3;
  const x2 = X(from + len) - 3;
  const y1 = y + BAR / 2 - 4;
  const y2 = y - BAR / 2 + 4;
  return <line x1={r2(x1)} y1={r2(y1)} x2={r2(lerp(x1, x2, p))} y2={r2(lerp(y1, y2, p))} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2.2 }} />;
}

export default function H2GeomShiftSubtract({ t }: AnimProps) {
  const twoEq = seg(t, 8.1, 8.5);
  const links = seg(t, 8.6, 9.2);
  const glowCommon = pulse(t, 9.4, 1.2);
  const gone = seg(t, 11.8, 12.6);
  const strike = (i: number) => stagger(t, 12.0, 0.18, 0.4, i);
  const glowEnds = pulse(t, 13.0, 1.2);
  const res1 = seg(t, 15.2, 15.7);
  const res2 = seg(t, 15.9, 16.4);

  return (
    <g>
      <MathLabel tex="S" x={X0 - 12} y={ROW_S} size={24} anchor="end" valign="middle" />
      <MathLabel tex="2S" x={X0 - 12} y={ROW_2S} size={24} anchor="end" valign="middle" color={C.function} opacity={seg(t, 3.6, 4.0)} />

      {/* 2배로 늘어나며 아래 줄로 */}
      {TERMS.map((v, k) => {
        const p = stagger(t, 3.8, 0.6, 0.9, k);
        if (p <= 0) return null;
        const from = lerp(start(k), start(k + 1), p);
        const len = lerp(v, 2 * v, p);
        const y = lerp(ROW_S, ROW_2S, p);
        const isLast = k === TERMS.length - 1;
        const base = mix(k === 0 ? GOLD_FILL : PURPLE_FILL, BLUE_FILL, p);
        const fill = isLast ? base : mix(base, GONE_FILL, gone);
        const withGlow = glowCommon > 0 && !isLast ? mix(fill, C.function, 0.35 * glowCommon) : fill;
        const stroke = isLast ? C.function : mix(C.function, C.inkFaint, gone);
        const label = seg(p, 0.7, 1);
        return (
          <g key={k}>
            <Bar from={from} len={len} y={y} fill={withGlow} stroke={stroke} />
            <Fade show={label}>
              <MathLabel tex={`${2 * v}`} x={X(from + len / 2)} y={y} size={k === 0 ? 18 : 20} valign="middle" color={isLast ? C.ink : mix(C.ink, C.inkFaint, gone)} />
            </Fade>
          </g>
        );
      })}
      {glowEnds > 0 && <rect x={r2(X(31) - 3)} y={r2(ROW_2S - BAR / 2 - 3)} width={r2(32 * U + 6)} height={BAR + 6} rx={3} style={{ fill: "none", stroke: C.function, strokeWidth: 2 + 2 * glowEnds }} opacity={glowEnds} />}
      {TERMS.slice(1).map((v, i) => (
        <Strike key={i} from={start(i + 1)} len={v} y={ROW_2S} p={strike(i)} />
      ))}

      {/* S 줄 */}
      {TERMS.map((v, k) => {
        const common = k > 0;
        const fill = k === 0 ? GOLD_FILL : common ? mix(PURPLE_FILL, GONE_FILL, gone) : PURPLE_FILL;
        return <Bar key={k} from={start(k)} len={v} y={ROW_S} fill={glowCommon > 0 && common ? mix(fill, C.algebra, 0.35 * glowCommon) : fill} stroke={k === 0 ? C.gold : common ? mix(C.algebra, C.inkFaint, gone) : C.algebra} />;
      })}
      {glowEnds > 0 && <rect x={r2(X(0) - 3)} y={r2(ROW_S - BAR / 2 - 3)} width={r2(U + 6)} height={BAR + 6} rx={3} style={{ fill: "none", stroke: C.gold, strokeWidth: 2 + 2 * glowEnds }} opacity={glowEnds} />}
      {TERMS.map((v, k) =>
        k === 0 ? (
          <MathLabel key={k} tex="1" x={X(0.5)} y={ROW_S - BAR / 2 - 6} size={20} valign="bottom" color={C.gold} />
        ) : (
          <MathLabel key={k} tex={`${v}`} x={X(start(k) + v / 2)} y={ROW_S} size={k === 1 ? 18 : 20} valign="middle" color={mix(C.ink, C.inkFaint, gone)} />
        ),
      )}
      {TERMS.slice(1).map((v, i) => (
        <Strike key={i} from={start(i + 1)} len={v} y={ROW_S} p={strike(i)} />
      ))}

      {/* 위아래 같은 자리 */}
      <Fade show={links * (1 - gone)}>
        {[1, 3, 7, 15, 31].map((v) => (
          <line key={v} x1={r2(X(v))} x2={r2(X(v))} y1={ROW_S + BAR / 2 + 2} y2={ROW_2S - BAR / 2 - 2} strokeDasharray="4 4" style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
        ))}
      </Fade>

      {/* 식 */}
      <MathLabel tex="S = 1 + 2 + 4 + 8 + 16" x={X0} y={48} size={22} anchor="start" valign="middle" />
      <Fade show={twoEq}>
        <MathLabel tex="2S = 2 + 4 + 8 + 16 + 32" x={X0} y={256} size={22} anchor="start" valign="middle" color={C.function} />
      </Fade>
      <Fade show={res1}>
        <Panel x={286} y={18} w={180} h={90} />
        <MathLabel tex="2S - S = 32 - 1" x={376} y={44} size={22} />
      </Fade>
      <Fade show={res2}>
        <MathLabel tex="S = 31" x={376} y={84} size={26} color={C.algebra} />
      </Fade>
    </g>
  );
}
