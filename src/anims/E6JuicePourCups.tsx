/**
 * 초6 분수의 나눗셈 ② — 주스 3/4 L를 1/8 L 컵에 나누어 담기(3/4 ÷ 1/8 = 6/8 ÷ 1/8 = 6).
 * 주스 통의 눈금을 1/8 L로 잘게 나누면(통분) 주스는 6칸 → 한 컵에 한 칸씩 6컵.
 * 마지막에 컵 세 개를 한 묶음(3/8 L)으로 보면 6 ÷ 3 = 2묶음 — 같은 크기 조각이면 분자끼리 나눈다.
 * - 통과 컵은 곧은 벽이라 들이 = 그림 넓이: 통 안쪽 너비 72 × 1/8 L 높이 20 = 컵 안쪽 36 × 40.
 * 색: 나누어지는 수(주스) = 주황, 나누는 수(컵) = 파랑 — 위젯 FractionMeasurer와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Arrow, Brace, C, Fade, Label, Line, MathLabel, ease, mix, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, recut: 2.8, pour: 5.8, count: 11.0, group: 14.2, end: 17.6 };

export const meta: AnimMeta = {
  title: "주스 4분의 3 L를 8분의 1 L 컵에 담으면 몇 컵일까",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "주스가 $\\frac{3}{4}$ L 있어요. 컵 하나에는 $\\frac{1}{8}$ L가 들어가요." },
    { at: T.recut, caption: "통의 눈금을 $\\frac{1}{8}$ L씩 잘게 나누면 주스는 $\\frac{6}{8}$ L, 6칸이에요." },
    { at: T.pour, caption: "한 컵에 $\\frac{1}{8}$ L씩 따르면 주스가 한 칸씩 줄어요." },
    { at: T.count, caption: "모두 6컵! 같은 크기 조각으로 세면 $6 \\div 1 = 6$이에요." },
    { at: T.group, caption: "컵이 $\\frac{3}{8}$ L라면 3칸씩 묶어 $6 \\div 3 = 2$컵이에요. 통분하면 분자끼리 나눠요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const JX0 = 84; // 통 안쪽 왼쪽
const JW = 72; // 통 안쪽 너비
const JX1 = JX0 + JW;
const BOTTOM = 246; // 통·컵 바닥(탁자)
const EIGHTH = 20; // 1/8 L의 통 속 높이 → 1 L = 160
const TOP = BOTTOM - 8 * EIGHTH; // 1 L 눈금
const CUP_W = 36;
const CUP_H = 40; // 1/8 L(넓이 36×40 = 72×20)
const CUP_X = [188, 236, 284, 332, 380, 428]; // 컵 안쪽 왼쪽
const CUP_TOP = BOTTOM - CUP_H;
const JUICE = mix(C.numberSoft, C.number, 0.45);

/** k번째 컵을 채우는 동안(0~1) */
const fill = (t: number, k: number) => stagger(t, T.pour + 0.35, 0.78, 0.55, k);
/** k번째 컵이 나타나는 정도(첫 컵은 처음부터) */
const cupIn = (t: number, k: number) => (k === 0 ? 1 : seg(t, T.pour + 0.35 + 0.78 * k - 0.3, T.pour + 0.35 + 0.78 * k - 0.05, ease.out));

/* 식 */
const EQ1 = "\\textcolor{number}{\\frac{3}{4}} \\div \\textcolor{function}{\\frac{1}{8}} = \\textcolor{number}{\\frac{6}{8}} \\div \\textcolor{function}{\\frac{1}{8}} = \\textcolor{number}{6} \\div \\textcolor{function}{1} = 6";
const EQ2 = "\\textcolor{number}{\\frac{6}{8}} \\div \\textcolor{function}{\\frac{3}{8}} = \\textcolor{number}{6} \\div \\textcolor{function}{3} = 2";

function Jug({ eighths }: { eighths: number }) {
  const h = eighths * EIGHTH;
  const outline = `M${JX0 - 2} ${TOP - 8}V${BOTTOM - 4}Q${JX0 - 2} ${BOTTOM + 2} ${JX0 + 4} ${BOTTOM + 2}H${JX1 - 4}Q${JX1 + 2} ${BOTTOM + 2} ${JX1 + 2} ${BOTTOM - 4}V${TOP - 8}L${JX1 + 10} ${TOP - 16}`;
  return (
    <g>
      <rect x={JX0} y={TOP - 8} width={JW} height={BOTTOM - TOP + 8} style={{ fill: C.surface }} />
      {h > 0.3 && <rect x={JX0} y={BOTTOM - h} width={JW} height={h} style={{ fill: JUICE }} />}
      {/* 1/4 L 눈금(왼쪽 벽) */}
      {[2, 4, 6, 8].map((m) => (
        <line key={m} x1={JX0} x2={JX0 + 14} y1={BOTTOM - m * EIGHTH} y2={BOTTOM - m * EIGHTH} style={{ stroke: C.inkSoft, strokeWidth: 1.8 }} />
      ))}
      <path d={outline} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
    </g>
  );
}

function Cup({ x, level, show }: { x: number; level: number; show: number }) {
  const h = CUP_H * level;
  return (
    <Appear p={show} dy={-8}>
      {h > 0.3 && <rect x={x} y={BOTTOM - h} width={CUP_W} height={h} style={{ fill: JUICE }} />}
      <path
        d={`M${x - 1.5} ${CUP_TOP - 2}V${BOTTOM + 1.5}H${x + CUP_W + 1.5}V${CUP_TOP - 2}`}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ stroke: C.function, strokeWidth: 2.5 }}
      />
    </Appear>
  );
}

export default function E6JuicePourCups({ t }: AnimProps) {
  const fills = CUP_X.map((_, k) => fill(t, k));
  const poured = fills.reduce((s, f) => s + f, 0);
  const recut = (m: number) => stagger(t, T.recut + 0.2, 0.12, 0.45, m - 1);
  const relabel = seg(t, T.recut + 1.3, T.recut + 1.8);
  const braceOut = seg(t, T.pour, T.pour + 0.3);
  const eq1 = seg(t, T.count + 0.3, T.count + 0.9, ease.out);
  const groups = seg(t, T.group + 0.2, T.group + 0.8, ease.out);
  const eq2 = seg(t, T.group + 0.9, T.group + 1.5, ease.out);
  const ring = seg(t, T.count + 0.1, T.count + 0.5) * (1 - seg(t, T.group, T.group + 0.3));

  return (
    <g>
      {/* 탁자 */}
      <line x1={40} x2={470} y1={BOTTOM + 3} y2={BOTTOM + 3} style={{ stroke: C.line, strokeWidth: 1.5 }} />

      <Jug eighths={6 - poured} />
      {/* 1/8 L 눈금(통분): 통 안을 가로지르는 점선 */}
      {[1, 2, 3, 4, 5, 6, 7].map((m) => (
        <Line key={m} from={[JX0, BOTTOM - m * EIGHTH]} to={[JX1, BOTTOM - m * EIGHTH]} progress={recut(m)} dashed width={1.4} color={C.inkSoft} />
      ))}
      <Label x={JX0 - 10} y={TOP} size={18} color={C.inkSoft} anchor="end">
        1 L
      </Label>

      {/* 처음 주스의 양: 3/4 L = 6/8 L */}
      <Fade show={1 - braceOut}>
        <Brace from={[JX0 - 8, BOTTOM - 6 * EIGHTH]} to={[JX0 - 8, BOTTOM]} depth={10} color={C.number} />
        <Fade show={1 - relabel}>
          <MathLabel tex="\frac{3}{4}\text{ L}" x={JX0 - 24} y={BOTTOM - 3 * EIGHTH} size={22} color={C.number} anchor="end" />
        </Fade>
        <Fade show={relabel}>
          <MathLabel tex="\frac{6}{8}\text{ L}" x={JX0 - 24} y={BOTTOM - 3 * EIGHTH} size={22} color={C.number} anchor="end" />
        </Fade>
      </Fade>

      {/* 컵 */}
      {CUP_X.map((x, k) => (
        <Cup key={k} x={x} level={fills[k]} show={cupIn(t, k)} />
      ))}
      <Fade show={1 - seg(t, T.pour + 0.2, T.pour + 0.5)}>
        <MathLabel tex="\frac{1}{8}\text{ L}" x={CUP_X[0] + CUP_W / 2} y={CUP_TOP - 26} size={22} color={C.function} />
      </Fade>

      {/* 따르기: 통 주둥이 → 컵 */}
      {CUP_X.map((x, k) => {
        const f = fills[k];
        const show = seg(t, T.pour + 0.35 + 0.78 * k - 0.1, T.pour + 0.35 + 0.78 * k + 0.15) * (1 - seg(t, T.pour + 0.35 + 0.78 * k + 0.45, T.pour + 0.35 + 0.78 * k + 0.6));
        return (
          <Fade key={k} show={show}>
            <Arrow from={[JX1 + 12, TOP - 20]} to={[x + CUP_W / 2, CUP_TOP - 8]} bend={-0.18} width={2} color={C.number} progress={Math.min(1, f * 3)} />
          </Fade>
        );
      })}

      {/* 컵 번호 */}
      {CUP_X.map((x, k) => (
        <Fade key={k} show={seg(t, T.pour + 0.35 + 0.78 * k + 0.45, T.pour + 0.35 + 0.78 * k + 0.6)}>
          <Label x={x + CUP_W / 2} y={BOTTOM + 22} size={18} color={C.function} weight="bold">
            {String(k + 1)}
          </Label>
        </Fade>
      ))}

      {/* 모두 6컵 */}
      <Fade show={ring}>
        <rect x={CUP_X[0] - 8} y={CUP_TOP - 10} width={CUP_X[5] + CUP_W - CUP_X[0] + 16} height={CUP_H + 44} rx={10} strokeDasharray="5 4" style={{ fill: "none", stroke: C.gold, strokeWidth: 2 }} />
      </Fade>
      <Appear p={eq1} dy={-8}>
        <MathLabel tex={EQ1} x={322} y={48} size={24} />
      </Appear>

      {/* 3/8 L 컵이라면: 세 컵씩 한 묶음 */}
      <Fade show={groups}>
        {[0, 3].map((k) => (
          <Brace key={k} from={[CUP_X[k + 2] + CUP_W + 2, CUP_TOP - 10]} to={[CUP_X[k] - 2, CUP_TOP - 10]} depth={10} color={C.function} tex="\frac{3}{8}\text{ L}" labelSize={20} />
        ))}
      </Fade>
      <Appear p={eq2} dy={-8}>
        <MathLabel tex={EQ2} x={369.5} y={110} size={24} />
      </Appear>
    </g>
  );
}
