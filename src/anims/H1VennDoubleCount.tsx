/**
 * 고1 집합의 연산 — 원소의 개수: 두 원을 따로 세면 겹친 칸을 두 번 센다.
 * 레슨(count)과 같은 카드 1~10, A = 2의 배수(보라), B = 3의 배수(파랑).
 * 카드를 벤 다이어그램에 나눠 담기 → 보라 원을 세며 칩을 한 줄에 → 파란 원을 세며 칩을 한 줄에
 * → 칩은 8개인데 원 안의 카드는 7장, 6의 칩 둘이 카드 하나로 이어진다 → 한 번 빼서 5 + 3 − 1 = 7.
 * 색은 레슨 위젯(SetLogicRegionPainter)과 같다: A 보라, B 파랑, 겹친 칸 강조는 노랑.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, lerp, mix, pulse, r2, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { sort: 0, countA: 3.5, countB: 7.5, total: 11.5, fix: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "두 원을 따로 세면 겹친 칸의 6을 두 번 세서, 한 번 빼야 원 안의 카드 수 5 + 3 − 1 = 7이 돼요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.sort, caption: "카드 1~10을 나눠 담아요. 보라 원은 2의 배수, 파란 원은 3의 배수예요." },
    { at: T.countA, caption: "보라 원의 카드를 세어 칩을 놓아요. 2, 4, 6, 8, 10으로 $n(A) = 5$예요." },
    { at: T.countB, caption: "파란 원도 세어요. 3, 6, 9로 $n(B) = 3$이에요. 6은 테가 두 겹이 됐어요." },
    { at: T.total, caption: "칩은 $5 + 3 = 8$개인데 원 안의 카드는 7장이에요. 6의 칩이 둘이에요." },
    { at: T.fix, caption: "두 번 센 겹친 칸을 한 번 빼면 $5 + 3 - 1 = 7$, 카드 수와 같아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U_BOX = { x: 14, y: 46, w: 250, h: 214 };
const R = 72;
const CA: Pt = [106, 150];
const CB: Pt = [170, 150];
const CHIP_R = 14;

/** 카드가 놓이는 칸 */
const HOME: Record<number, Pt> = {
  2: [56, 126],
  4: [84, 126],
  8: [56, 174],
  10: [84, 174],
  6: [138, 150],
  3: [207, 128],
  9: [207, 172],
  1: [36, 68],
  5: [70, 66],
  7: [138, 240],
};
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const A_SET = [2, 4, 6, 8, 10];
const B_SET = [3, 6, 9];
const UNION = [2, 3, 4, 6, 8, 9, 10];
/** 처음 줄 */
const rowOf = (n: number): Pt => [52 + 44 * (n - 1), 22];

/** 오른쪽 칩 줄 */
const PANEL_X = 288;
const ROW_A_Y = 98;
const ROW_B_Y = 162;
const chipA = (k: number): Pt => [PANEL_X + 12 + 34 * k, ROW_A_Y];
const chipB = (k: number): Pt => [PANEL_X + 12 + 34 * k, ROW_B_Y];
const SUM_Y = 200;
const REAL_Y = 234;
const FIX_Y = 270;

/** 세는 시각 */
const A_AT = (k: number) => T.countA + 0.4 + 0.55 * k;
const B_AT = (k: number) => T.countB + 0.4 + 0.75 * k;

/* 두 원의 교점과 칸 모양(위젯과 같은 방식) */
const XM = (CA[0] + CB[0]) / 2;
const H = Math.sqrt(R * R - ((CB[0] - CA[0]) / 2) ** 2);
const TOP = `${XM} ${r2(CA[1] - H)}`;
const BOT = `${XM} ${r2(CA[1] + H)}`;
const PATH_A_ONLY = `M ${TOP} A ${R} ${R} 0 1 0 ${BOT} A ${R} ${R} 0 0 1 ${TOP} Z`;
const PATH_BOTH = `M ${TOP} A ${R} ${R} 0 0 1 ${BOT} A ${R} ${R} 0 0 1 ${TOP} Z`;
const PATH_B_ONLY = `M ${TOP} A ${R} ${R} 0 1 1 ${BOT} A ${R} ${R} 0 0 0 ${TOP} Z`;
const PATH_UNION = `M ${TOP} A ${R} ${R} 0 1 0 ${BOT} A ${R} ${R} 0 1 0 ${TOP} Z`;

function Chip({ at, n, ring, opacity = 1, size = 18 }: { at: Pt; n: number; ring: string; opacity?: number; size?: number }) {
  return (
    <g opacity={opacity < 0.999 ? r2(opacity) : undefined}>
      <circle cx={r2(at[0])} cy={r2(at[1])} r={CHIP_R} style={{ fill: C.surface, stroke: ring, strokeWidth: 2.5 }} />
      <Label x={at[0]} y={at[1]} size={size} weight="bold" color={C.ink}>
        {String(n)}
      </Label>
    </g>
  );
}

/** 칸에서 칩 줄로 둥글게 날아가는 자리 */
function fly(from: Pt, to: Pt, p: number): Pt {
  return [lerp(from[0], to[0], p), lerp(from[1], to[1], p) - 40 * Math.sin(Math.PI * p)];
}

export default function H1VennDoubleCount({ t }: AnimProps) {
  // 1. 카드가 줄에서 칸으로
  const place = NUMS.map((n, i) => seg(t, 0.3 + 0.18 * i, 1.3 + 0.18 * i, ease.inOut));

  // 2·3. 세기: 테 + 칩
  const ringA = A_SET.map((_, k) => seg(t, A_AT(k), A_AT(k) + 0.2));
  const flyA = A_SET.map((_, k) => seg(t, A_AT(k) + 0.1, A_AT(k) + 0.6, ease.inOut));
  const titleA = seg(t, T.countA + 0.1, T.countA + 0.4);
  const totalA = seg(t, A_AT(4) + 0.7, A_AT(4) + 1.0);
  const ringB = B_SET.map((_, k) => seg(t, B_AT(k), B_AT(k) + 0.2));
  const flyB = B_SET.map((_, k) => seg(t, B_AT(k) + 0.1, B_AT(k) + 0.6, ease.inOut));
  const titleB = seg(t, T.countB + 0.1, T.countB + 0.4);
  const totalB = seg(t, B_AT(2) + 0.7, B_AT(2) + 1.0);
  const twice = pulse(t, B_AT(1) + 0.2, 0.8);

  // 4. 따로 센 수 8 ↔ 원 안의 카드 7, 6의 칩 둘
  const sum = seg(t, T.total + 0.2, T.total + 0.5);
  const unionFill = seg(t, T.total + 0.6, T.total + 1.0);
  const cardGlow = UNION.map((_, k) => pulse(t, T.total + 0.9 + 0.3 * k, 0.45));
  const real = seg(t, T.total + 3.0, T.total + 3.3);
  const link = seg(t, T.total + 3.0, T.total + 3.6);

  // 5. 한 번 빼기
  const drop = seg(t, T.fix + 0.3, T.fix + 1.0);
  const overlap = seg(t, T.fix + 0.3, T.fix + 0.8);
  const fixed = seg(t, T.fix + 0.9, T.fix + 1.3);
  const rule = seg(t, T.fix + 1.5, T.fix + 2.0);

  const six = HOME[6];
  const sixA = chipA(2);
  const sixB = chipB(1);
  // 위 칩에서 카드 6으로(파란 칸의 카드를 피해 위로 돈다)
  const linkA = `M ${sixA[0] - 12} ${sixA[1] - 8} Q 250 44 ${six[0] + 10} ${six[1] - 14}`;
  const linkB = `M ${sixB[0] - 15} ${sixB[1] - 1} L ${six[0] + 16} ${six[1]}`;
  const dash = (p: number) => ({ strokeDasharray: "6 5", opacity: r2(p) });

  return (
    <g>
      {/* 전체집합 */}
      <rect x={U_BOX.x} y={U_BOX.y} width={U_BOX.w} height={U_BOX.h} rx={10} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />
      <Label x={U_BOX.x + 6} y={U_BOX.y - 12} size={18} weight="bold" color={C.inkSoft} anchor="start">
        U
      </Label>

      {/* 칸 */}
      <path d={PATH_A_ONLY} style={{ fill: alpha(C.algebraSoft, 0.7) }} />
      <path d={PATH_BOTH} style={{ fill: C.sunken }} />
      <path d={PATH_B_ONLY} style={{ fill: alpha(C.functionSoft, 0.7) }} />
      <Fade show={overlap}>
        <path d={PATH_BOTH} style={{ fill: alpha(C.gold, 0.45) }} />
      </Fade>
      <circle cx={CA[0]} cy={CA[1]} r={R} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2.5 }} />
      <circle cx={CB[0]} cy={CB[1]} r={R} style={{ fill: "none", stroke: C.function, strokeWidth: 2.5 }} />
      <Fade show={unionFill}>
        <path d={PATH_UNION} style={{ fill: "none", stroke: C.gold, strokeWidth: 4, strokeLinejoin: "round" }} />
      </Fade>
      <Label x={34} y={216} size={20} weight="bold" color={C.algebra}>
        A
      </Label>
      <Label x={244} y={216} size={20} weight="bold" color={C.function}>
        B
      </Label>

      {/* 6에서 칩 둘로 이어지는 선 */}
      {link > 0.001 && (
        <g>
          <path d={linkA} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5, ...dash(link) }} />
          <path d={linkB} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5, ...dash(link * (1 - drop)) }} />
        </g>
      )}

      {/* 카드 */}
      {NUMS.map((n, i) => {
        const p = place[i];
        const at: Pt = [lerp(rowOf(n)[0], HOME[n][0], p), lerp(rowOf(n)[1], HOME[n][1], p) - 30 * Math.sin(Math.PI * p)];
        const ka = A_SET.indexOf(n);
        const kb = B_SET.indexOf(n);
        const ra = ka >= 0 ? ringA[ka] : 0;
        const rb = kb >= 0 ? ringB[kb] : 0;
        const ku = UNION.indexOf(n);
        const g = ku >= 0 ? cardGlow[ku] : 0;
        const isSix = n === 6;
        return (
          <g key={n}>
            {g > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={CHIP_R + 6 + 4 * g} style={{ fill: alpha(C.gold, 0.35 * g) }} />}
            {isSix && twice > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={CHIP_R + 8 + 6 * twice} style={{ fill: alpha(C.function, 0.25 * twice) }} />}
            <circle cx={r2(at[0])} cy={r2(at[1])} r={CHIP_R} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />
            {ra > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={CHIP_R} style={{ fill: "none", stroke: C.algebra, strokeWidth: 3, opacity: r2(ra) }} />}
            {rb > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={ka >= 0 ? CHIP_R + 4 : CHIP_R} style={{ fill: "none", stroke: C.function, strokeWidth: 3, opacity: r2(rb) }} />}
            <Label x={at[0]} y={at[1]} size={18} weight="bold" color={C.ink}>
              {String(n)}
            </Label>
          </g>
        );
      })}

      {/* 칩 줄 A */}
      <Fade show={titleA}>
        <MathLabel tex="n(A)" x={PANEL_X} y={ROW_A_Y - 34} size={20} anchor="start" color={C.algebra} />
      </Fade>
      <MathLabel tex="= 5" x={PANEL_X + 50} y={ROW_A_Y - 34} size={20} anchor="start" color={C.algebra} opacity={totalA} />
      {A_SET.map((n, k) => {
        const p = flyA[k];
        if (p <= 0.001) return null;
        const at = fly(HOME[n], chipA(k), p);
        const isSix = n === 6;
        const ring = isSix && link > 0.001 && p >= 0.999 ? mix(C.algebra, C.gold, link) : C.algebra;
        return <Chip key={n} at={at} n={n} ring={ring} />;
      })}

      {/* 칩 줄 B */}
      <Fade show={titleB}>
        <MathLabel tex="n(B)" x={PANEL_X} y={ROW_B_Y - 34} size={20} anchor="start" color={C.function} />
      </Fade>
      <MathLabel tex="= 3" x={PANEL_X + 50} y={ROW_B_Y - 34} size={20} anchor="start" color={C.function} opacity={totalB} />
      {B_SET.map((n, k) => {
        const p = flyB[k];
        if (p <= 0.001) return null;
        const at = fly(HOME[n], chipB(k), p);
        const isSix = n === 6;
        const ring = isSix && link > 0.001 && p >= 0.999 ? mix(C.function, C.gold, link) : C.function;
        return <Chip key={n} at={at} n={n} ring={ring} opacity={isSix ? 1 - 0.75 * drop : 1} />;
      })}
      {/* 빼는 칩에 긋는 선 */}
      {drop > 0.001 && (
        <line
          x1={r2(sixB[0] - 17)}
          y1={r2(sixB[1] + 17)}
          x2={r2(lerp(sixB[0] - 17, sixB[0] + 17, drop))}
          y2={r2(lerp(sixB[1] + 17, sixB[1] - 17, drop))}
          style={{ stroke: C.gold, strokeWidth: 3, strokeLinecap: "round" }}
        />
      )}

      {/* 따로 센 수 → 한 번 뺀 수 */}
      <Fade show={sum}>
        <Label x={PANEL_X} y={SUM_Y} size={18} color={C.inkSoft} anchor="start">
          따로 센 수
        </Label>
      </Fade>
      <MathLabel tex="5 + 3 = 8" x={470} y={SUM_Y} size={22} anchor="end" color={C.ink} opacity={sum} />
      <Fade show={real}>
        <Label x={PANEL_X} y={REAL_Y} size={18} color={C.inkSoft} anchor="start">
          원 안의 카드
        </Label>
        <MathLabel tex="7" x={470} y={REAL_Y} size={22} anchor="end" color={C.ink} />
      </Fade>
      <Fade show={fixed}>
        <MathLabel tex="5 + 3 \textcolor{gold}{- 1} = 7" x={470} y={FIX_Y} size={22} anchor="end" color={C.ink} />
      </Fade>
      <Fade show={rule}>
        <MathLabel tex="n(A \cup B) = n(A) + n(B) - \textcolor{gold}{n(A \cap B)}" x={240} y={22} size={20} color={C.ink} />
      </Fade>
    </g>
  );
}
