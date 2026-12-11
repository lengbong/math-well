/**
 * 중3 근호의 곱셈 — 넓이 8인 정사각형 나누기(take out).
 * 넓이 8인 정사각형(한 변 √8)의 가로·세로를 반으로 나누면 넓이 8 ÷ 4 = 2인 정사각형 네 개가 된다.
 * 작은 정사각형의 한 변이 √2이므로 큰 정사각형의 한 변은 √2 두 개 = 2√2, 곧 √8 = 2√2(근호 안의 짝 2² → 밖의 2).
 * 왼쪽 반쪽은 가로 √2, 세로 √8인 직사각형이고, 넓이 2인 정사각형 두 개라서 넓이는 정확히 4 → √2 × √8 = 4.
 * 정사각형 한 변 200(장면 단위) = √8, 반쪽 100 = √2.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, Panel, ease, mix, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { square: 0, split: 3, side: 6.5, rect: 10.5, exact: 13.5, end: 17 };

export const meta: AnimMeta = {
  title: "넓이 8인 정사각형은 넓이 2인 정사각형 네 개라서 한 변이 2√2이고, √2 × √8은 정확히 4예요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.square, caption: "넓이가 $8$인 정사각형이에요. 한 변의 길이는 $\\sqrt{8}$이에요." },
    { at: T.split, caption: "가로, 세로를 반으로 나누면 넓이가 $8 \\div 4 = 2$인 정사각형 네 개가 돼요." },
    { at: T.side, caption: "작은 정사각형의 한 변은 $\\sqrt{2}$예요. 큰 정사각형의 한 변은 그 두 배라서 $\\sqrt{8} = 2\\sqrt{2}$예요." },
    { at: T.rect, caption: "가로 $\\sqrt{2}$, 세로 $\\sqrt{8}$인 직사각형은 넓이가 $2$인 정사각형 두 개예요." },
    { at: T.exact, caption: "어림값 $3.998\\cdots$이 아니라 정확히 $4$예요. $\\sqrt{2 \\times 8} = \\sqrt{16}$과도 같아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const X = 64;
const Y = 36;
const S = 200; // √8
const H = S / 2; // √2
const MX = X + H;
const MY = Y + H;
const BRACE_Y = Y + S + 8;

const SQ = C.function;
const FILL = mix(C.surface, SQ, 0.22);
const GOLD = C.gold;
const PX = 304; // 오른쪽 식의 왼쪽 끝

export default function M3RadicalTakeOut({ t }: AnimProps) {
  // 2. 넷으로 나누기
  const eightOut = 1 - seg(t, T.split + 0.2, T.split + 0.5);
  const cut = [seg(t, T.split + 0.3, T.split + 1.1), seg(t, T.split + 0.6, T.split + 1.4)];
  const twos = [0, 1, 2, 3].map((i) => stagger(t, T.split + 1.4, 0.25, 0.4, i, ease.out));
  // 3. 한 변
  const braces = [seg(t, T.side + 0.3, T.side + 0.9), seg(t, T.side + 0.7, T.side + 1.3)];
  const eqSide = seg(t, T.side + 1.6, T.side + 2.1, ease.out);
  // 4. 직사각형
  const ghost = seg(t, T.rect + 0.2, T.rect + 0.7);
  const rectOn = seg(t, T.rect + 0.5, T.rect + 1.0);
  const twoGlow = pulse(t, T.rect + 1.1, 0.8);
  const panel = seg(t, T.rect + 1.3, T.rect + 1.8, ease.out);
  const sum = seg(t, T.rect + 1.9, T.rect + 2.4, ease.out);
  // 5. 정확히 4
  const four = seg(t, T.exact + 0.3, T.exact + 0.8, ease.out);
  const rectGlow = pulse(t, T.exact + 0.8, 0.9);

  const keep = 1 - 0.72 * ghost; // 오른쪽 반쪽의 진하기

  const cells = [
    { col: 0, row: 0 },
    { col: 1, row: 0 },
    { col: 0, row: 1 },
    { col: 1, row: 1 },
  ];
  const edge = { stroke: SQ, strokeWidth: 2.5, fill: "none", strokeLinejoin: "round" as const };

  return (
    <g>
      {/* 작은 정사각형 네 칸(처음에는 한 장으로 보인다) */}
      {cells.map(({ col, row }, i) => (
        <rect key={`c${i}`} x={X + col * H} y={Y + row * H} width={H} height={H} opacity={col === 1 ? keep : undefined} style={{ fill: FILL, stroke: FILL, strokeWidth: 1.2 }} />
      ))}

      {/* 나누는 선 */}
      <Line from={[MX, Y]} to={[MX, Y + S]} color={SQ} width={2} progress={cut[0]} />
      <Line from={[X, MY]} to={[MX, MY]} color={SQ} width={2} progress={Math.min(1, cut[1] * 2)} />
      <Line from={[MX, MY]} to={[X + S, MY]} color={SQ} width={2} progress={Math.max(0, cut[1] * 2 - 1)} opacity={keep} />

      {/* 테두리: 왼쪽 반, 오른쪽 반 */}
      <path d={`M${MX} ${Y}H${X}V${Y + S}H${MX}`} style={edge} />
      <path d={`M${MX} ${Y}H${X + S}V${Y + S}H${MX}`} opacity={keep} style={edge} />

      {/* 직사각형(왼쪽 반쪽) */}
      <Fade show={rectOn}>
        <rect x={X} y={Y} width={H} height={S} style={{ fill: "none", stroke: GOLD, strokeWidth: 4 + 2.5 * rectGlow }} />
      </Fade>

      {/* 넓이 */}
      <Fade show={eightOut}>
        <Label x={X + H} y={Y + H} size={30} color={SQ} weight="bold">
          8
        </Label>
      </Fade>
      {cells.map(({ col, row }, i) => (
        <Fade key={`n${i}`} show={twos[i] * (col === 1 ? keep : 1)}>
          <Label x={X + col * H + H / 2} y={Y + row * H + H / 2} size={26 + (col === 0 ? 5 * twoGlow : 0)} color={SQ} weight="bold">
            2
          </Label>
        </Fade>
      ))}

      {/* 한 변의 길이 */}
      <MathLabel tex="\sqrt{8}" x={38} y={Y + H} size={24} />
      <Fade show={braces[0]}>
        <Brace from={[X + 2, BRACE_Y]} to={[MX - 2, BRACE_Y]} tex="\sqrt{2}" labelSize={22} color={C.inkSoft} labelColor={C.ink} />
      </Fade>
      <Fade show={braces[1] * keep}>
        <Brace from={[MX + 2, BRACE_Y]} to={[X + S - 2, BRACE_Y]} tex="\sqrt{2}" labelSize={22} color={C.inkSoft} labelColor={C.ink} />
      </Fade>

      {/* 오른쪽: 식 */}
      <Fade show={eqSide}>
        <MathLabel tex="\sqrt{8} = 2\sqrt{2}" x={PX} y={64} size={26} anchor="start" />
      </Fade>
      <Fade show={panel}>
        <Panel x={PX - 16} y={112} w={170} h={128} />
        <MathLabel tex="\sqrt{2} \times \sqrt{8}" x={PX} y={144} size={24} anchor="start" />
      </Fade>
      <Fade show={sum}>
        <MathLabel tex="= 2 + 2" x={PX + 8} y={180} size={24} anchor="start" />
      </Fade>
      <Fade show={four}>
        <MathLabel tex="= \textcolor{gold}{4}" x={PX + 8} y={216} size={28} anchor="start" />
      </Fade>
    </g>
  );
}
