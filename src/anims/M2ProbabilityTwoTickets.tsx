/**
 * 중2 확률의 계산 — 뽑기 두 번, 적어도 한 번 당첨(two tickets).
 * 도입의 축제 뽑기: 4칸 중 1칸이 당첨. 가로를 첫째 뽑기, 세로를 둘째 뽑기로 나누면 똑같이 일어나는 경우가
 * 4 × 4 = 16칸이다. 첫째 당첨은 첫 세로줄 4칸(분홍), 둘째 당첨은 첫 가로줄 4칸(파랑) — 그냥 더하면 8칸이지만
 * 모서리 한 칸(둘 다 당첨, 보라)을 두 번 센 것이라 적어도 한 번 당첨은 4 + 4 − 1 = 7칸.
 * 반대쪽 '둘 다 꽝'은 가로 3칸 × 세로 3칸 = 9칸의 한 덩어리 → 1 − 9/16 = 7/16, 1/2(8칸)보다 작다(도입에서 하린이 더한 1/4 + 1/4).
 * 색은 도입 위젯 ProbabilityAreaSquare와 같다(첫째 분홍, 둘째 파랑, 둘 다 보라, 둘 다 아님 회색).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, mix, pulse, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { board: 0, bands: 3.5, overlap: 7.5, neither: 11.5, rest: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "뽑기를 두 번 할 때 적어도 한 번 당첨은 16칸 중 7칸, 1/2보다 작아요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.board, caption: "가로는 첫째 뽑기, 세로는 둘째 뽑기예요. 똑같이 일어나는 경우가 16칸이에요." },
    { at: T.bands, caption: "첫째 당첨은 분홍 4칸, 둘째 당첨은 파랑 4칸이에요. 그냥 더하면 8칸이에요." },
    { at: T.overlap, caption: "모서리 한 칸은 둘 다 당첨이라 두 번 셌어요. 적어도 한 번 당첨은 7칸이에요." },
    { at: T.neither, caption: "반대쪽인 둘 다 꽝은 가로 3칸, 세로 3칸이 만나는 9칸, 한 덩어리예요." },
    { at: T.rest, caption: "16칸에서 9칸을 빼도 7칸. 적어도 한 번 당첨될 확률은 $\\frac{7}{16}$, $\\frac{1}{2}$보다 작아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const CELL = 45;
const L = 100; // 정사각형 왼쪽
const TOP = 62; // 정사각형 위
const SIZE = 4 * CELL;
const RX = 405; // 오른쪽 식 자리

const cx = (col: number) => L + (col + 0.5) * CELL;
const cy = (row: number) => TOP + (row + 0.5) * CELL;

const HEADS = ["당첨", "꽝", "꽝", "꽝"];

export default function M2ProbabilityTwoTickets({ t }: AnimProps) {
  // 1. 판
  const board = seg(t, -0.6, -0.1);
  const heads = (i: number) => stagger(t, 0.4, 0.25, 0.4, i);
  const all = seg(t, 2.2, 2.7);
  // 2. 두 띠
  const pink = (row: number) => stagger(t, 3.7, 0.15, 0.35, row);
  const pinkTag = seg(t, 4.4, 4.8);
  const blue = (col: number) => stagger(t, 5.0, 0.15, 0.35, col);
  const blueTag = seg(t, 5.7, 6.1);
  const naive = seg(t, 6.4, 6.9) * (1 - seg(t, 8.9, 9.2));
  // 3. 겹친 칸
  const both = seg(t, 7.7, 8.2);
  const twice = pulse(t, 8.4, 0.8);
  const bothTag = seg(t, 8.3, 8.7);
  const seven = seg(t, 9.3, 9.8, ease.out);
  const sevenTag = seg(t, 9.8, 10.2);
  // 4. 둘 다 꽝
  const gray = (k: number) => stagger(t, 11.7, 0.1, 0.3, k);
  const block = seg(t, 12.6, 13.0);
  const nine = seg(t, 13.1, 13.6, ease.out);
  // 5. 1에서 빼기
  const rest = seg(t, 15.7, 16.2, ease.out);
  const glow = pulse(t, 16.5, 1.0);
  const half = seg(t, 17.4, 17.9, ease.out);

  return (
    <g>
      {/* 머리 */}
      <Fade show={board}>
        <Label x={L + SIZE / 2} y={18} size={19} color={C.inkSoft}>
          첫째 뽑기
        </Label>
        <Label x={34} y={TOP + SIZE / 2 - 11} size={19} color={C.inkSoft}>
          둘째
        </Label>
        <Label x={34} y={TOP + SIZE / 2 + 11} size={19} color={C.inkSoft}>
          뽑기
        </Label>
      </Fade>
      {HEADS.map((h, i) => (
        <g key={i}>
          <Label x={cx(i)} y={TOP - 16} size={18} weight={i === 0 ? "bold" : "medium"} color={i === 0 ? C.data : C.inkSoft} opacity={heads(i)}>
            {h}
          </Label>
          <Label x={L - 20} y={cy(i)} size={18} weight={i === 0 ? "bold" : "medium"} color={i === 0 ? C.function : C.inkSoft} opacity={heads(i)}>
            {h}
          </Label>
        </g>
      ))}

      {/* 16칸 */}
      {Array.from({ length: 16 }, (_, k) => {
        const row = Math.floor(k / 4);
        const col = k % 4;
        let fill: Color = C.surface;
        if (col === 0 && row === 0) {
          // 분홍 위에 파랑이 겹치면 보랏빛, '둘 다'에서 보라로
          const p0 = mix(C.surface, C.data, 0.3 * pink(0));
          fill = mix(p0, mix(C.surface, C.algebra, 0.35), Math.max(0.5 * blue(0), both));
        }
        else if (col === 0) fill = mix(C.surface, C.data, 0.3 * pink(row));
        else if (row === 0) fill = mix(C.surface, C.function, 0.3 * blue(col));
        else fill = mix(C.surface, C.inkFaint, 0.35 * gray((row - 1) * 3 + (col - 1)));
        return <rect key={k} x={L + col * CELL} y={TOP + row * CELL} width={CELL} height={CELL} style={{ fill, stroke: C.line, strokeWidth: 1.5, opacity: board }} />;
      })}
      <rect x={L} y={TOP} width={SIZE} height={SIZE} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2, opacity: board }} />

      {/* 띠 테두리 */}
      <rect x={L} y={TOP} width={CELL} height={SIZE} style={{ fill: "none", stroke: C.data, strokeWidth: 2.5, opacity: pink(3) }} />
      <rect x={L} y={TOP} width={SIZE} height={CELL} style={{ fill: "none", stroke: C.function, strokeWidth: 2.5, opacity: blue(3) }} />
      <Fade show={pinkTag}>
        <Label x={cx(0)} y={TOP + SIZE + 20} size={19} weight="bold" color={C.data}>
          4칸
        </Label>
      </Fade>
      <Fade show={blueTag}>
        <Label x={L + SIZE + 24} y={cy(0)} size={19} weight="bold" color={C.function}>
          4칸
        </Label>
      </Fade>

      {/* 겹친 한 칸 */}
      <rect
        x={L + 2}
        y={TOP + 2}
        width={CELL - 4}
        height={CELL - 4}
        rx={3}
        style={{ fill: "none", stroke: C.algebra, strokeWidth: 2.5 + 2.5 * twice, opacity: both }}
      />
      <Fade show={bothTag}>
        <line x1={58} y1={38} x2={L + 6} y2={TOP + 6} style={{ stroke: C.algebra, strokeWidth: 1.8 }} />
        <Label x={36} y={28} size={18} weight="bold" color={C.algebra}>
          둘 다
        </Label>
      </Fade>

      {/* 둘 다 꽝 */}
      <rect x={L + CELL} y={TOP + CELL} width={3 * CELL} height={3 * CELL} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5, opacity: block }} />
      <Fade show={nine}>
        <MathLabel tex="3 \times 3 = 9" x={L + 2.5 * CELL} y={TOP + 2.5 * CELL - 12} size={22} />
        <Label x={L + 2.5 * CELL} y={TOP + 2.5 * CELL + 20} size={18} color={C.inkSoft}>
          둘 다 꽝
        </Label>
      </Fade>

      {/* 적어도 한 번 당첨: 7칸을 한 번 더 비춘다 */}
      {glow > 0.01 && (
        <path
          d={`M${L} ${TOP}H${L + SIZE}V${TOP + CELL}H${L + CELL}V${TOP + SIZE}H${L}Z`}
          style={{ fill: alpha(C.brand, 0.12 * glow), stroke: C.brand, strokeWidth: 3, opacity: glow }}
          strokeLinejoin="round"
        />
      )}

      {/* 오른쪽 식 */}
      <Fade show={all}>
        <MathLabel tex="4 \times 4 = 16" x={RX} y={40} size={22} color={C.inkSoft} />
      </Fade>
      <Fade show={naive}>
        <MathLabel tex="4 + 4 = 8" x={RX} y={110} size={22} />
      </Fade>
      <Fade show={seven}>
        <MathLabel tex="4 + 4 - 1 = 7" x={RX} y={110} size={22} />
      </Fade>
      <Fade show={sevenTag}>
        <Label x={RX} y={142} size={18} weight="bold" color={C.ink}>
          적어도 한 번 당첨
        </Label>
      </Fade>
      <Fade show={rest}>
        <MathLabel tex="1 - \frac{9}{16} = \frac{7}{16}" x={RX} y={205} size={22} />
      </Fade>
      <Fade show={half}>
        <MathLabel tex="\frac{7}{16} < \frac{1}{2}" x={RX} y={265} size={22} />
      </Fade>
    </g>
  );
}
