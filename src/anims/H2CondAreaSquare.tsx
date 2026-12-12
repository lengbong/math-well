/**
 * 고2 조건부확률 — 확률의 곱셈정리(multiplication-rule).
 * 빨간 공 3개(빨1~빨3)와 흰 공 2개(흰1, 흰2)에서 다시 넣지 않고 두 번 꺼내는 20가지를 5줄 × 4칸으로 늘어놓는다.
 * 줄 = 첫째 공, 줄 안의 칸 = 남은 4개 중 둘째 공(빨강을 왼쪽에). 칸 하나하나가 같은 정도로 나온다.
 * 첫째가 빨강(B)인 줄만 남기면 5줄 중 3줄(3/5), 그 줄마다 둘째도 빨강(A)인 칸이 4칸 중 2칸(1/2).
 * 주황 칸 = 전체의 3/5의 1/2 = 6/20 → P(A∩B) = P(B) × P(A|B).
 * 색은 위젯 H2ProbTableFilter와 같다: A∩B 주황, Aᶜ∩B 분홍. 남기지 않는 줄은 흐리게(흰 공 둘의 칸은 세지 않는다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, ease, mix, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { grid: 0, band: 4, half: 8.4, area: 12.6, rule: 16, end: 20 };

export const meta: AnimMeta = {
  title: "공을 두 번 꺼내는 20가지 중 첫째가 빨강인 3줄의 절반이 주황 칸이라, 둘 다 빨강일 확률은 3/5 × 1/2예요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.grid, caption: "빨간 공 3개, 흰 공 2개에서 두 번 꺼내는 20가지예요. 줄은 첫째 공, 칸은 남은 4개 중 둘째 공이에요." },
    { at: T.band, caption: "첫째가 빨강인 사건 $B$만 남기면 5줄 중 3줄이에요. $P(B) = \\frac{3}{5}$" },
    { at: T.half, caption: "남은 3줄에서 둘째도 빨강인 사건 $A$는 줄마다 4칸 중 2칸이에요. $P(A \\mid B) = \\frac{1}{2}$" },
    { at: T.area, caption: "주황 칸은 전체의 $\\frac{3}{5}$의 $\\frac{1}{2}$이에요. 20칸 중 6칸, $\\frac{6}{20}$이에요." },
    { at: T.rule, caption: "둘 다 빨강일 확률은 첫째가 빨강일 확률에, 그 뒤 둘째도 빨강일 확률을 곱한 값이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const X0 = 70;
const Y0 = 78;
const CW = 44;
const RH = 34;
const GAP = 3;
/** 오른쪽 식 자리 */
const RX = 384;

const BALLS = ["빨1", "빨2", "빨3", "흰1", "흰2"];
const isRed = (b: string) => b.startsWith("빨");
/** 줄 r(첫째 공)의 칸 = 남은 4개(빨강이 앞) */
const ROWS = BALLS.map((first) => ({ first, seconds: BALLS.filter((b) => b !== first) }));

const GOLD_FILL = mix(C.paper, C.gold, 0.4);
const PINK_FILL = mix(C.paper, C.data, 0.3);

export default function H2CondAreaSquare({ t }: AnimProps) {
  const headers = 1 - seg(t, 8.45, 8.8);
  const rowGlow = pulse(t, 0.6, 2.8);
  const dimRest = seg(t, 4.2, 4.9);
  const braceB = seg(t, 4.8, 5.3);
  const labelB = seg(t, 5.2, 5.7, ease.out);
  const braceA = seg(t, 10.2, 10.7);
  const labelA = seg(t, 10.6, 11.1, ease.out);
  const goldLine = seg(t, 12.8, 13.3);
  const product = seg(t, 13.3, 13.9, ease.out);
  const rule = seg(t, 16.3, 16.9, ease.out);

  return (
    <g>
      {/* 머리글: 첫째 공(줄) · 둘째 공(칸) */}
      <Fade show={headers}>
        <Label x={X0 - 24} y={Y0 - 24} size={18} color={C.inkSoft}>
          첫째 공
        </Label>
        <Label x={X0 + 2 * CW} y={Y0 - 24} size={18} color={C.inkSoft}>
          둘째 공
        </Label>
      </Fade>

      {/* 20칸 */}
      {ROWS.map((row, r) => {
        const inB = isRed(row.first);
        const rowOpacity = inB ? 1 : 1 - 0.68 * dimRest;
        const y = Y0 + r * RH;
        return (
          <g key={row.first} opacity={rowOpacity}>
            <Label x={X0 - 24} y={y + RH / 2} size={18} color={C.inkSoft} weight="bold">
              {row.first}
            </Label>
            {row.seconds.map((second, c) => {
              const x = X0 + c * CW;
              const a = isRed(second);
              /** 남긴 줄의 칸이 줄마다 차례로 칠해진다 */
              const fill = inB ? stagger(t, 8.8, 0.35, 0.5, r) : 0;
              const tone = a ? C.gold : C.data;
              const toneFill = a ? GOLD_FILL : PINK_FILL;
              return (
                <g key={second}>
                  <rect
                    x={x + GAP / 2}
                    y={y + GAP / 2}
                    width={CW - GAP}
                    height={RH - GAP}
                    rx={5}
                    style={{
                      fill: mix(C.surface, toneFill, fill),
                      stroke: mix(C.line, tone, fill),
                      strokeWidth: 1.5,
                    }}
                  />
                  <Label x={x + CW / 2} y={y + RH / 2} size={18} color={C.ink} weight={fill > 0.5 && a ? "bold" : "medium"} halo={false}>
                    {second}
                  </Label>
                </g>
              );
            })}
          </g>
        );
      })}

      {/* 첫 장면: 빨1을 먼저 꺼낸 줄 — 둘째는 남은 넷 중 하나 */}
      <rect
        x={X0 - 1}
        y={Y0 - 1}
        width={4 * CW + 2}
        height={RH + 2}
        rx={7}
        opacity={rowGlow}
        style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }}
      />

      {/* 몇 가지 */}
      <MathLabel tex="5 \times 4 = 20\text{가지}" x={RX} y={100} size={22} color={C.inkSoft} />

      {/* B: 5줄 중 3줄 */}
      <Fade show={braceB}>
        <Brace from={[X0 + 4 * CW + 8, Y0 + 3 * RH]} to={[X0 + 4 * CW + 8, Y0]} depth={10} color={C.inkSoft} />
      </Fade>
      <Fade show={labelB}>
        <MathLabel tex="\frac{3}{5}" x={X0 + 4 * CW + 26} y={Y0 + 1.5 * RH} size={24} anchor="start" valign="middle" />
      </Fade>

      {/* A|B: 줄마다 4칸 중 2칸 */}
      <Fade show={braceA}>
        <Brace from={[X0 + 2 * CW, Y0 - 6]} to={[X0, Y0 - 6]} depth={10} color={C.gold} />
      </Fade>
      <Fade show={labelA}>
        <MathLabel tex="\frac{1}{2}" x={X0 + CW} y={Y0 - 42} size={24} valign="middle" color={C.gold} />
      </Fade>

      {/* 주황 칸 6개 = 전체의 3/5의 1/2 */}
      <rect
        x={X0}
        y={Y0}
        width={2 * CW}
        height={3 * RH}
        rx={7}
        opacity={goldLine}
        style={{ fill: "none", stroke: C.gold, strokeWidth: 3.5 }}
      />
      <Fade show={product}>
        <MathLabel tex="\frac{3}{5} \times \frac{1}{2} = \textcolor{gold}{\frac{6}{20}}" x={RX} y={170} size={26} />
      </Fade>

      {/* 곱셈정리 */}
      <Fade show={rule}>
        <MathLabel tex="\textcolor{gold}{P(A \cap B)} = P(B) \times P(A \mid B)" x={240} y={282} size={22} />
      </Fade>
    </g>
  );
}
