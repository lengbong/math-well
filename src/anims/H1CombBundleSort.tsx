/**
 * 고1 조합 — 순서 지우기(erase-order).
 * 지민, 서준, 하윤, 도윤 네 명 중 세 명을 순서 있게 세운 줄 ₄P₃ = 24개(파랑)를 같은 세 사람끼리 모으면
 * 묶음마다 순서만 다른 3! = 6줄(분홍)이 들어 있다. 6줄이 바구니 하나가 되어 묶음은 24 ÷ 6 = 4가지.
 * 색은 레슨 위젯(CombinationBundleSorter)과 같다: 순서 있는 줄의 수는 파랑(function), 한 묶음 안의 줄·찾은 묶음은 분홍(data),
 * 지금 볼 것은 금색. 줄은 자리가 좁아 이름 첫 글자로 적고, 위에 네 사람의 이름을 둔다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerp, mix, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { lines: 0, same: 4.5, sort: 8.5, basket: 12.5, end: 16.5 };

export const meta: AnimMeta = {
  title: "순서 있게 세운 줄 24개를 같은 세 사람끼리 모으면 6줄씩 4묶음, 24 ÷ 6 = 4",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.lines, caption: "4명 중 3명을 순서 있게 세운 줄이에요. 이름 첫 글자로 적으면 모두 24줄이에요." },
    { at: T.same, caption: "지민·서준·하윤 세 사람으로 된 줄만 찾아보면 순서만 다른 6줄이에요." },
    { at: T.sort, caption: "같은 세 사람끼리 모으면 묶음마다 6줄씩, 모두 4묶음이에요." },
    { at: T.basket, caption: "6줄이 바구니 하나가 돼요. 그래서 묶음은 $24 \\div 6 = 4$가지예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const NAMES = ["지민", "서준", "하윤", "도윤"];
const INITIAL = NAMES.map((n) => n[0]);

/** 줄 24개(순서 있게 늘어놓은 순서): 맨 앞 사람마다 6줄 */
const LINES: number[][] = [];
for (let a = 0; a < 4; a++)
  for (let b = 0; b < 4; b++)
    for (let c = 0; c < 4; c++) if (a !== b && b !== c && a !== c) LINES.push([a, b, c]);

/** 묶음 4개(세 사람, 번호 순) */
const BUNDLES = [
  [0, 1, 2],
  [0, 1, 3],
  [0, 2, 3],
  [1, 2, 3],
];
const keyOf = (xs: number[]) => [...xs].sort((p, q) => p - q).join("");
const bundleOf = (line: number[]) => BUNDLES.findIndex((b) => keyOf(b) === keyOf(line));

/** 줄마다 [처음 자리(맨 앞 사람 줄, 그 안의 차례), 나중 자리(묶음 줄, 그 안의 차례), 묶음] */
const PLACES = LINES.map((line, i) => {
  const b = bundleOf(line);
  const inBundle = LINES.filter((l) => bundleOf(l) === b).indexOf(line);
  return { line, from: [Math.floor(i / 6), i % 6] as const, to: [b, inBundle] as const, bundle: b };
});

const CHIP_W = 62;
const CHIP_H = 28;
const COL_X = [0, 1, 2, 3, 4, 5].map((k) => 41 + 68 * k);
const ROW_Y = [74, 114, 154, 194];
const MID_X = (COL_X[0] + COL_X[5]) / 2;
const RIGHT_X = COL_X[5] + CHIP_W / 2 + 12;
const HEAD_Y = 26;
const HEAD_X = [0, 1, 2, 3].map((k) => MID_X + (k - 1.5) * 64);
const LINE1_Y = 240;
const LINE2_Y = 278;
const BASKET_W = 168;
/** 바구니로 접힌 뒤 "1묶음" 글자 자리 */
const FOLDED_X = MID_X + BASKET_W / 2 + 12;

/* ───── 시간 ───── */

/** 처음 줄이 나타나는 때 */
const showAt = (i: number) => 0.3 + Math.floor(i / 6) * 0.75 + (i % 6) * 0.08;
/** 지민·서준·하윤 줄에 금색이 켜지는 때(묶음 안의 차례) */
const goldAt = (k: number) => 4.7 + k * 0.35;
/** 묶음 자리로 옮겨 가는 때 */
const moveAt = (b: number) => 9.0 + 0.35 * b;
/** 묶음이 바구니로 접히는 때 */
const foldAt = (b: number) => 12.7 + 0.3 * b;

function Chip({ at, text, w, line, soft, show }: { at: Pt; text: string; w: number; line: string; soft: string; show: number }) {
  if (show <= 0) return null;
  return (
    <g opacity={show}>
      <rect x={at[0] - w / 2} y={at[1] - CHIP_H / 2} width={w} height={CHIP_H} rx={7} style={{ fill: soft, stroke: line, strokeWidth: 2 }} />
      <Label x={at[0]} y={at[1]} size={18} color={line} weight="bold" halo={false}>
        {text}
      </Label>
    </g>
  );
}

export default function H1CombBundleSort({ t }: AnimProps) {
  const count24 = seg(t, 3.3, 3.7);
  const headGold = seg(t, 4.6, 5.0) * (1 - seg(t, 8.6, 8.9));
  const sixLine = seg(t, 6.9, 7.3) * (1 - seg(t, 8.6, 8.9));
  const final = seg(t, 14.6, 15.0);

  return (
    <g>
      {/* 네 사람 */}
      {NAMES.map((name, k) => {
        const inSame = k < 3;
        const line = inSame ? mix(C.inkSoft, C.ink, headGold) : C.inkSoft;
        const soft = inSame ? mix(C.surface, C.goldSoft, headGold) : C.surface;
        const stroke = inSame ? mix(C.inkSoft, C.gold, headGold) : C.inkSoft;
        return (
          <g key={name} opacity={inSame ? 1 : 1 - 0.6 * headGold}>
            <rect x={HEAD_X[k] - 26} y={HEAD_Y - CHIP_H / 2} width={52} height={CHIP_H} rx={14} style={{ fill: soft, stroke, strokeWidth: 2 }} />
            <Label x={HEAD_X[k]} y={HEAD_Y} size={18} color={line} weight="bold" halo={false}>
              {name}
            </Label>
          </g>
        );
      })}

      {/* 줄 24개: 맨 앞 사람별로 나타났다가 같은 세 사람끼리 모이고, 바구니로 접힌다 */}
      {PLACES.map(({ line, from, to, bundle }, i) => {
        const appear = seg(t, showAt(i), showAt(i) + 0.3);
        const k = to[1];
        const gold = bundle === 0 ? seg(t, goldAt(k), goldAt(k) + 0.3) * (1 - seg(t, moveAt(0), moveAt(0) + 0.6)) : 0;
        const move = seg(t, moveAt(bundle), moveAt(bundle) + 1.0);
        const fold = seg(t, foldAt(bundle), foldAt(bundle) + 0.8);
        const x = lerp(lerp(COL_X[from[1]], COL_X[to[1]], move), MID_X, fold);
        const y = lerp(ROW_Y[from[0]], ROW_Y[to[0]], move);
        const base = mix(C.function, C.data, move);
        const baseSoft = mix(C.functionSoft, C.dataSoft, move);
        return (
          <Chip
            key={line.join("")}
            at={[x, y]}
            text={line.map((p) => INITIAL[p]).join("")}
            w={CHIP_W}
            line={mix(base, C.ink, gold)}
            soft={mix(baseSoft, C.goldSoft, gold)}
            show={appear * (1 - seg(fold, 0.5, 1))}
          />
        );
      })}

      {/* 바구니 */}
      {BUNDLES.map((b, k) => {
        const show = seg(t, foldAt(k) + 0.5, foldAt(k) + 0.9);
        return <Chip key={`k${k}`} at={[MID_X, ROW_Y[k]]} text={b.map((p) => NAMES[p]).join(" · ")} w={BASKET_W} line={C.data} soft={C.dataSoft} show={show} />;
      })}

      {/* 묶음마다 6줄 → 1묶음 */}
      {BUNDLES.map((_, k) => {
        const six = seg(t, 11.1 + 0.15 * k, 11.4 + 0.15 * k);
        const one = seg(t, foldAt(k) + 0.5, foldAt(k) + 0.9);
        return (
          <g key={`r${k}`}>
            <Fade show={six * (1 - one)}>
              <Label x={RIGHT_X} y={ROW_Y[k]} size={18} color={C.data} weight="bold" anchor="start">
                6줄
              </Label>
            </Fade>
            <Fade show={one}>
              <Label x={lerp(RIGHT_X, FOLDED_X, one)} y={ROW_Y[k]} size={18} color={C.data} weight="bold" anchor="start">
                1묶음
              </Label>
            </Fade>
          </g>
        );
      })}

      {/* 줄의 수 */}
      <Fade show={count24}>
        <MathLabel tex="{}_{4}\mathrm{P}_{3} = 4 \times 3 \times 2 = 24" x={MID_X} y={LINE1_Y} size={24} color={C.function} />
      </Fade>
      <Fade show={sixLine}>
        <Label x={MID_X} y={LINE2_Y} size={18} color={C.ink} weight="bold">
          지민·서준·하윤으로 된 줄: 6줄
        </Label>
      </Fade>
      <Fade show={final}>
        <MathLabel
          tex="{}_{4}\mathrm{C}_{3} = \textcolor{function}{24} \div \textcolor{data}{6} = 4"
          x={MID_X}
          y={LINE2_Y}
          size={24}
        />
      </Fade>
    </g>
  );
}
