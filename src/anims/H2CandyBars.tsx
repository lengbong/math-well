/**
 * 고2 중복조합 — 사탕과 칸막이의 줄(candy-bars).
 * 똑같은 사탕 4개를 지우(분홍)·민호(파랑)·소라(초록)에게 나눈 결과를 사탕을 한 줄로 잇고 칸막이 2개로 나눈 줄로 바꾼다.
 * (2, 1, 1) → ●●|●|●, (0, 4, 0) → |●●●●|, 칸막이를 어디에 세우든 나누는 방법이 하나씩 정해진다.
 * 그래서 자리 6개 중 사탕 자리 4개를 고르면 끝: ₃H₄ = ₆C₄ = 15.
 * 색은 레슨 위젯(H2ProbCandyDivider)과 같다: 받는 사람마다 분홍·파랑·초록, 칸막이는 검정(ink), 고른 사탕 자리는 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, lerp, mix, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, ends: 4, any: 8, pick: 12, end: 16 };

export const meta: AnimMeta = {
  title: "사탕 4개를 세 명에게 나누는 방법은 사탕 4개와 칸막이 2개의 줄과 짝이 맞아 ₆C₄ = 15가지",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "(2, 1, 1)로 나눈 사탕을 한 줄로 잇고, 사람 사이에 칸막이 2개를 세워요." },
    { at: T.ends, caption: "(0, 4, 0)이면 칸막이가 양 끝으로 가서 |●●●●|이 돼요." },
    { at: T.any, caption: "칸막이를 어느 자리에 세워도 나누는 방법이 하나씩 정해져요." },
    { at: T.pick, caption: "자리 6개 중 사탕 자리 4개만 고르면 돼요. ${}_{6}\\mathrm{C}_{4} = 15$가지예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const KIDS = ["지우", "민호", "소라"];
const KID_COLORS: [Color, Color][] = [
  [C.data, C.dataSoft],
  [C.function, C.functionSoft],
  [C.geometry, C.geometrySoft],
];
const KID_TEX = ["data", "function", "geometry"];

const BOX_X = [120, 240, 360];
const NAME_Y = 26;
const BOX_Y = 66;
const BOX_W = 104;
const BOX_H = 46;
const SLOT_X = [0, 1, 2, 3, 4, 5].map((k) => 240 + (k - 2.5) * 54);
const NUM_Y = 130;
const ROW_Y = 168;
const TUPLE_Y = 216;
const FORMULA_Y = 264;
const CANDY_R = 13;

/** 나누는 방법(지우, 민호, 소라)과 바뀌는 때 [시작, 끝] */
const SPLITS: { counts: number[]; at: [number, number] }[] = [
  { counts: [2, 1, 1], at: [0, 0] },
  { counts: [0, 4, 0], at: [4.3, 5.5] },
  { counts: [2, 2, 0], at: [8.4, 9.4] }, // (1, 3, 0)은 바로 뒤 확인 문제의 답이라 쓰지 않는다
  { counts: [3, 0, 1], at: [10.0, 11.0] },
];

/** 줄에서 사탕 k(왼쪽부터)의 자리와 주인 */
function candySlot(counts: number[], k: number) {
  let left = k;
  for (let who = 0; who < 3; who++) {
    if (left < counts[who]) return { slot: k + who, who };
    left -= counts[who];
  }
  return { slot: k + 2, who: 2 };
}
/** 칸막이 j의 자리 */
const barSlot = (counts: number[], j: number) => counts.slice(0, j + 1).reduce((a, b) => a + b, 0) + j;

/** 지금 시각에서 바뀌는 중인 두 방법과 진행 정도 */
function splitAt(t: number) {
  let i = 0;
  for (let k = 1; k < SPLITS.length; k++) if (t >= SPLITS[k].at[0]) i = k;
  const prev = SPLITS[Math.max(0, i - 1)].counts;
  const cur = SPLITS[i];
  const p = i === 0 ? 1 : seg(t, cur.at[0], cur.at[1]);
  return { from: i === 0 ? cur.counts : prev, to: cur.counts, p };
}

const tupleTex = (counts: number[]) => `(${counts.map((c, k) => `\\textcolor{${KID_TEX[k]}}{${c}}`).join(",\\ ")})`;

function Candy({ x, y, color, r = CANDY_R, opacity = 1 }: { x: number; y: number; color: Color; r?: number; opacity?: number }) {
  return <circle cx={x} cy={y} r={r} opacity={opacity} style={{ fill: color, stroke: C.paper, strokeWidth: 2 }} />;
}

/** 받은 사탕을 상자 안에 늘어놓는다 */
function BoxCandies({ who, count, opacity }: { who: number; count: number; opacity: number }) {
  if (opacity <= 0 || count === 0) return null;
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }, (_, i) => (
        <Candy key={i} x={BOX_X[who] + (i - (count - 1) / 2) * 22} y={BOX_Y} color={KID_COLORS[who][0]} r={9} />
      ))}
    </g>
  );
}

export default function H2CandyBars({ t }: AnimProps) {
  const { from, to, p } = splitAt(t);
  const bars = seg(t, 2.0, 2.6);
  const tuple = seg(t, 2.8, 3.2);
  const numbers = seg(t, 12.3, 12.7);
  const formula = seg(t, 14.0, 14.4);

  return (
    <g>
      {/* 세 사람의 상자 */}
      {KIDS.map((name, who) => (
        <g key={name}>
          <Label x={BOX_X[who]} y={NAME_Y} size={18} color={KID_COLORS[who][0]} weight="bold">
            {name}
          </Label>
          <rect
            x={BOX_X[who] - BOX_W / 2}
            y={BOX_Y - BOX_H / 2}
            width={BOX_W}
            height={BOX_H}
            rx={10}
            style={{ fill: KID_COLORS[who][1], stroke: KID_COLORS[who][0], strokeWidth: 2 }}
          />
          <BoxCandies who={who} count={from[who]} opacity={1 - p} />
          <BoxCandies who={who} count={to[who]} opacity={p} />
        </g>
      ))}

      {/* 자리 번호와 자리 */}
      <Fade show={numbers}>
        {SLOT_X.map((x, k) => (
          <g key={`s${k}`}>
            <Label x={x} y={NUM_Y} size={18} color={C.inkSoft}>
              {String(k + 1)}
            </Label>
            <rect x={x - 22} y={ROW_Y - 24} width={44} height={48} rx={8} style={{ fill: "none", stroke: C.line, strokeWidth: 1.5 }} strokeDasharray="4 4" />
          </g>
        ))}
      </Fade>

      {/* 고른 사탕 자리 */}
      {[0, 1, 2, 3].map((k) => {
        const ring = seg(t, 12.8 + 0.25 * k, 13.1 + 0.25 * k);
        if (ring <= 0) return null;
        const x = SLOT_X[candySlot(to, k).slot];
        return <rect key={`g${k}`} x={x - 22} y={ROW_Y - 24} width={44} height={48} rx={8} opacity={ring} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 3 }} />;
      })}

      {/* 줄: 사탕 4개 */}
      {[0, 1, 2, 3].map((k) => {
        const a = candySlot(from, k);
        const b = candySlot(to, k);
        const drop = seg(t, 0.5 + 0.3 * k, 1.3 + 0.3 * k);
        // 처음에는 받은 사람의 상자에서 떨어진다
        const boxX = BOX_X[a.who] + (k - [0, from[0], from[0] + from[1]][a.who] - (from[a.who] - 1) / 2) * 22;
        const x = lerp(boxX, lerp(SLOT_X[a.slot], SLOT_X[b.slot], p), drop);
        const y = lerp(BOX_Y, ROW_Y, drop);
        const color = mix(KID_COLORS[a.who][0], KID_COLORS[b.who][0], p);
        return <Candy key={`c${k}`} x={x} y={y} color={color} opacity={seg(drop, 0, 0.15)} />;
      })}

      {/* 칸막이 2개 */}
      {[0, 1].map((j) => {
        const x = lerp(SLOT_X[barSlot(from, j)], SLOT_X[barSlot(to, j)], p);
        return <Line key={`b${j}`} from={[x, ROW_Y + 20]} to={[x, ROW_Y - 20]} color={C.ink} width={5} progress={bars} />;
      })}

      {/* 나눈 개수 */}
      <Fade show={tuple * (1 - p)}>
        <MathLabel tex={tupleTex(from)} x={240} y={TUPLE_Y} size={24} />
      </Fade>
      <Fade show={tuple * p}>
        <MathLabel tex={tupleTex(to)} x={240} y={TUPLE_Y} size={24} />
      </Fade>

      {/* 식 */}
      <Fade show={formula}>
        <MathLabel tex="\text{6자리 중 사탕 자리 4개: } {}_{6}\mathrm{C}_{4} = 15" x={240} y={FORMULA_Y} size={24} />
      </Fade>
    </g>
  );
}
