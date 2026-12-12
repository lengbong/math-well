/**
 * 초6 원그래프 — 25명이 원 하나를 똑같이 나누어 가지기(도입: 걸어서 12·자전거 5·버스 5·자동차 3).
 * ① 원 둘레를 100칸으로. ② 한 명에 4칸 — 걸어서 온 12명의 몫을 12시부터 시계 방향으로 채운다.
 * ③ 12 × 4 = 48칸. ④ 반으로 가르는 선(50칸)에 2칸 모자란다. ⑤ 나머지를 채우면 100%, 48% < 50%.
 * 색은 레슨 위젯(BandPieGraph)의 항목 순서와 같다: 분홍·파랑·주황·초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, alpha, arcPath, ease, polar, seg, stagger, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { ring: 0, share: 3.2, walk: 7.6, half: 10.8, all: 14.0, end: 18.6 };

export const meta: AnimMeta = {
  title: "25명이 원을 나누면 걸어서 12명은 반에 조금 모자라요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.ring, caption: "우리 반 25명의 등교 방법이에요. 원 둘레를 똑같은 100칸으로 나누었어요." },
    { at: T.share, caption: "25명이 원을 똑같이 나누면 한 명에 4칸이에요. 걸어서 오는 12명의 몫을 채워요." },
    { at: T.walk, caption: "걸어서 12명은 $12 \\times 4 = 48$칸, 원 전체 100칸 가운데 48칸이에요." },
    { at: T.half, caption: "원을 반으로 가르는 선을 그었어요. 반원은 50칸이라 걸어서는 2칸 모자라요." },
    { at: T.all, caption: "나머지도 채우면 원이 꼭 차요. 걸어서 48%는 반원(50%)보다 조금 적어요." },
  ],
  still: T.end,
};

/* ───── 자료와 크기 ───── */

const ITEMS: { name: string; count: number; color: Color }[] = [
  { name: "걸어서", count: 12, color: C.data },
  { name: "자전거", count: 5, color: C.function },
  { name: "버스", count: 5, color: C.number },
  { name: "자동차", count: 3, color: C.geometry },
];
const TOTAL = 25;
const CELLS = 100;
const PER = CELLS / TOTAL; // 한 명의 몫(4칸)

const PC: Pt = [150, 156]; // 원의 중심
const R = 100;
const LEG_X = 312; // 범례 색 칸의 왼끝
const LEG_Y = [58, 92, 126, 160];

/** 칸 i(0~100)의 각 — 12시에서 시계 방향 */
const ang = (cell: number) => Math.PI / 2 - (2 * Math.PI * cell) / CELLS;
/** 학생 k(0~24)의 항목 번호 */
const KIDS = ITEMS.flatMap((it, g) => Array.from({ length: it.count }, () => g));
/** 항목 g의 첫 칸·끝 칸 */
const FIRST = ITEMS.map((_, g) => KIDS.indexOf(g) * PER);
const LAST = ITEMS.map((it, g) => FIRST[g] + it.count * PER);

/* ───── 시각 ───── */

const ONE = [T.share + 0.3, T.share + 0.9] as const; // 첫 학생의 몫
const WALK_START = T.share + 1.4; // 걸어서 나머지 11명
const WALK_GAP = 0.2;
const REST_START = T.all + 0.3; // 나머지 13명
const REST_GAP = 0.12;

/** 학생 k의 몫이 채워진 정도(12시 쪽에서 시계 방향으로 쓸며 채운다) */
function fillOf(t: number, k: number) {
  if (k === 0) return seg(t, ONE[0], ONE[1], ease.inOut);
  if (k < ITEMS[0].count) return stagger(t, WALK_START, WALK_GAP, 0.3, k - 1);
  return stagger(t, REST_START, REST_GAP, 0.25, k - ITEMS[0].count);
}

export default function E6PieWalkersHalf({ t }: AnimProps) {
  const ticksIn = seg(t, 0.3, 1.8, ease.inOut);
  const oneMark = seg(t, ONE[1], ONE[1] + 0.4) * (1 - seg(t, T.walk + 0.1, T.walk + 0.45));
  const walkCalc = seg(t, T.walk + 0.2, T.walk + 0.7) * (1 - seg(t, T.all + 0.1, T.all + 0.45));
  const halfLine = seg(t, T.half + 0.2, T.half + 1.0, ease.inOut);
  const gapMark = seg(t, T.half + 1.0, T.half + 1.5) * (1 - seg(t, T.all + 0.1, T.all + 0.45));
  const halfNote = seg(t, T.half + 1.2, T.half + 1.7) * (1 - seg(t, T.all + 0.1, T.all + 0.45));
  const restDone = REST_START + REST_GAP * (TOTAL - ITEMS[0].count - 1) + 0.25;

  return (
    <g>
      {/* 원 바탕 */}
      <circle cx={PC[0]} cy={PC[1]} r={R} style={{ fill: C.surface }} />

      {/* 한 명의 몫(부채꼴) */}
      {KIDS.map((g, k) => {
        const f = fillOf(t, k);
        if (f <= 0.001) return null;
        const a0 = ang(k * PER);
        const a1 = ang(k * PER + PER * f);
        return <path key={k} d={arcPath(PC, R, a0, a1, true)} strokeLinejoin="round" style={{ fill: ITEMS[KIDS[k]].color, stroke: C.surface, strokeWidth: 1.2 }} />;
      })}

      {/* 반으로 가르는 선과 모자라는 2칸 */}
      {gapMark > 0.001 && (
        <path d={arcPath(PC, R - 1, ang(LAST[0]), ang(CELLS / 2), true)} strokeDasharray="4 3" style={{ fill: alpha(C.data, 0.3), stroke: C.ink, strokeWidth: 2 }} opacity={gapMark} />
      )}
      <Line from={polar(PC, R + 14, Math.PI / 2)} to={polar(PC, R + 14, -Math.PI / 2)} color={C.ink} width={2.5} dashed progress={halfLine} />
      <Fade show={gapMark}>
        <Line from={[PC[0] - 14, PC[1] + R - 24]} to={[PC[0] + 4, PC[1] + R - 8]} color={C.ink} width={1.5} />
        <Label x={PC[0] - 16} y={PC[1] + R - 30} size={18} color={C.ink} anchor="end" weight="bold">
          2칸
        </Label>
      </Fade>

      {/* 원 테두리와 둘레의 100칸 눈금 */}
      <circle cx={PC[0]} cy={PC[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />
      {Array.from({ length: CELLS }, (_, i) => {
        const show = seg(ticksIn * CELLS, i, i + 1);
        if (show <= 0) return null;
        const long = i % 25 === 0 ? 11 : i % 5 === 0 ? 7 : 4;
        return <Line key={i} from={polar(PC, R + 1, ang(i))} to={polar(PC, R + 1 + long, ang(i))} color={C.inkSoft} width={i % 5 === 0 ? 1.6 : 1} />;
      })}
      {[0, 25, 50, 75].map((n) => {
        const [x, y] = polar(PC, R + 24, ang(n));
        return (
          <Fade key={n} show={seg(ticksIn * CELLS, n, n + 4)}>
            <Label x={x} y={y} size={18} color={C.inkSoft}>
              {n}
            </Label>
          </Fade>
        );
      })}

      {/* 한 명에 4칸 */}
      {oneMark > 0.001 && (
        <path d={arcPath(PC, R, ang(0), ang(PER), true)} strokeLinejoin="round" style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} opacity={oneMark} />
      )}
      <Fade show={oneMark}>
        <Line from={polar(PC, R + 16, ang(PER / 2))} to={[204, 24]} color={C.ink} width={1.5} />
        <Label x={208} y={24} size={18} color={C.ink} anchor="start" weight="bold">
          한 명에 4칸
        </Label>
      </Fade>

      {/* 범례 */}
      {ITEMS.map((it, g) => (
        <g key={it.name}>
          <rect x={LEG_X} y={LEG_Y[g] - 8} width={16} height={16} rx={3} style={{ fill: it.color }} />
          <Label x={LEG_X + 26} y={LEG_Y[g]} size={20} anchor="start" color={C.ink}>
            {`${it.name} ${it.count}명`}
          </Label>
        </g>
      ))}

      {/* 오른쪽 식 */}
      <Fade show={walkCalc}>
        <MathLabel tex="12 \times 4 = 48\text{칸}" x={LEG_X - 4} y={212} size={22} anchor="start" color={C.data} />
      </Fade>
      <Fade show={halfNote}>
        <MathLabel tex="\text{반원은 } 50\text{칸}" x={LEG_X - 4} y={250} size={22} anchor="start" color={C.ink} />
      </Fade>
      <Fade show={seg(t, restDone + 1.0, restDone + 1.5)}>
        <MathLabel tex="48\% < 50\%" x={LEG_X - 4} y={230} size={26} anchor="start" color={C.ink} />
      </Fade>

      {/* 칸 수 → 백분율 */}
      <Fade show={seg(t, T.walk + 0.4, T.walk + 0.9) * (1 - seg(t, T.all + 0.1, T.all + 0.45))}>
        <Label x={polar(PC, R * 0.62, ang(LAST[0] / 2))[0]} y={polar(PC, R * 0.62, ang(LAST[0] / 2))[1]} size={20} color={C.surface} halo={C.data} weight="bold">
          48칸
        </Label>
      </Fade>
      {ITEMS.map((it, g) => {
        const [x, y] = polar(PC, R * 0.62, ang((FIRST[g] + LAST[g]) / 2));
        return (
          <Fade key={it.name} show={stagger(t, restDone + 0.1, 0.25, 0.4, g)}>
            <Label x={x} y={y} size={20} color={C.surface} halo={it.color} weight="bold">
              {`${it.count * PER}%`}
            </Label>
          </Fade>
        );
      })}
    </g>
  );
}
