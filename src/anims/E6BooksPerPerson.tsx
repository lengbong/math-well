/**
 * 초6 기초 다지기 평균 — 사람 수가 다른 두 모둠은 합계가 아니라 평균(한 사람당)으로 견준다(compare-groups).
 * 도입의 두 모둠: 우리 모둠 4명(8, 4, 5, 7권 → 모두 24권), 옆 모둠 5명(7, 3, 6, 4, 5권 → 모두 25권). 칸 하나 = 책 한 권.
 * ① 두 모둠의 막대 → ② 책을 모두 한 줄로 모은다(합계: 25칸 줄이 24칸 줄보다 한 칸 길다)
 * → ③ 모은 책을 한 사람에 한 권씩 돌아가며 나눈다(한 바퀴에 우리 모둠은 4권, 옆 모둠은 5권씩 줄어 옆 모둠 줄이 먼저 끝난다)
 * → ④ 고르게 된 높이: 우리 6권, 옆 5권(주황 점선 = 평균, 위젯 AverageLeveler의 평균 선과 같은 색) → ⑤ 24 ÷ 4 = 6, 25 ÷ 5 = 5.
 * 칸 수는 실제 권 수 그대로다(칸 16, 막대 높이 = 권 수 × 16).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, lerp, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, pool: 3.0, deal: 7.6, level: 12.4, why: 15.6, end: 19.0 };

export const meta: AnimMeta = {
  title: "두 모둠의 책을 한 줄로 모았다가 한 사람에 한 권씩 나누면, 합계가 적은 우리 모둠이 한 사람당 더 많아요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "우리 모둠 4명과 옆 모둠 5명이 지난달에 읽은 책이에요. 한 칸이 한 권이에요." },
    { at: T.pool, caption: "책을 모두 한 줄로 모으면 24권과 25권. 합계는 옆 모둠이 1권 더 많아요." },
    { at: T.deal, caption: "모은 책을 한 사람에 한 권씩 돌아가며 나눠요. 옆 모둠은 5명이라 줄이 빨리 줄어요." },
    { at: T.level, caption: "고르게 나누니 한 사람당 우리 모둠은 6권, 옆 모둠은 5권이에요. 우리 막대가 한 칸 더 높아요." },
    { at: T.why, caption: "합계는 옆 모둠이 많아도 한 사람당은 우리 모둠이 많아요. 사람 수가 다르면 평균으로 견줘요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const S = 16; // 칸 하나(책 한 권)
const Y0 = 246; // 막대 바닥
const PITCH = 36; // 막대 사이
const RX = 14; // 한 줄로 모은 칸의 왼쪽 끝
/** 나누기 한 바퀴의 시작 */
const DEAL0 = T.deal + 0.3;
const ROUND = 0.7;

interface Group {
  vals: number[];
  /** 첫 막대의 왼쪽 */
  x0: number;
  /** 한 줄로 모았을 때의 위쪽 */
  rowY: number;
  name: string;
  total: number;
  people: number;
  /** 막대 i의 첫 칸이 줄에서 몇 번째인지 */
  start: number[];
}

const makeGroup = (vals: number[], x0: number, rowY: number, name: string): Group => {
  const start = vals.map((_, i) => vals.slice(0, i).reduce((a, b) => a + b, 0));
  return { vals, x0, rowY, name, total: vals.reduce((a, b) => a + b, 0), people: vals.length, start };
};

const OURS = makeGroup([8, 4, 5, 7], 70, 44, "우리 모둠 4명");
const THEIRS = makeGroup([7, 3, 6, 4, 5], 250, 84, "옆 모둠 5명");
const GROUPS = [OURS, THEIRS];

const barX = (g: Group, p: number) => g.x0 + PITCH * p;
/** 아래에서 k번째(0부터) 칸의 위쪽 */
const levelY = (k: number) => Y0 - S * (k + 1);
const left = (g: Group) => g.x0;
const right = (g: Group) => barX(g, g.people - 1) + S;
const mid = (g: Group) => (left(g) + right(g)) / 2;
/** 고르게 나눈 높이 = 합계 ÷ 사람 수 */
const meanOf = (g: Group) => g.total / g.people;
const meanY = (g: Group) => Y0 - S * meanOf(g);

/** 줄의 j번째 칸은 몇 바퀴째에 누구에게 가나: 줄 끝에서부터 한 바퀴에 사람 수만큼 */
function dealOf(g: Group, j: number) {
  const r = Math.floor((g.total - 1 - j) / g.people);
  const p = j - (g.total - g.people * (r + 1));
  return { r, p };
}

/** 칸 하나: 막대 → 한 줄 → 나눠 받은 자리 */
function cellAt(g: Group, i: number, k: number, t: number): [number, number] {
  const j = g.start[i] + k;
  const bar: [number, number] = [barX(g, i), levelY(k)];
  const row: [number, number] = [RX + S * j, g.rowY];
  const { r, p } = dealOf(g, j);
  const share: [number, number] = [barX(g, p), levelY(r)];
  const up = stagger(t, T.pool + 0.35, 0.05, 0.55, j);
  const at = DEAL0 + ROUND * r + 0.04 * p;
  const down = seg(t, at, at + 0.5);
  const x = lerp(lerp(bar[0], row[0], up), share[0], down);
  const y = lerp(lerp(bar[1], row[1], up), share[1], down);
  return [x, y];
}

function Cells({ g, t }: { g: Group; t: number }) {
  return (
    <g>
      {g.vals.flatMap((v, i) =>
        Array.from({ length: v }, (_, k) => {
          const [x, y] = cellAt(g, i, k, t);
          return (
            <rect
              key={`${i}-${k}`}
              x={r2(x)}
              y={r2(y)}
              width={S}
              height={S}
              rx={3}
              style={{ fill: C.data, stroke: C.surface, strokeWidth: 1.5 }}
            />
          );
        }),
      )}
    </g>
  );
}

/** 막대 위의 권 수(처음 장면) */
function Values({ g, t, first }: { g: Group; t: number; first: number }) {
  const out = 1 - seg(t, T.pool, T.pool + 0.3);
  return (
    <g>
      {g.vals.map((v, i) => (
        <Fade key={i} show={stagger(t, 0.25, 0.06, 0.3, first + i) * out}>
          <Label x={barX(g, i) + S / 2} y={levelY(v - 1) - 12} size={18} color={C.inkSoft}>
            {v}
          </Label>
        </Fade>
      ))}
    </g>
  );
}

export default function E6BooksPerPerson({ t }: AnimProps) {
  // ② 합계: 줄 끝의 권 수와 한 칸 더 긴 옆 모둠 줄
  const totals = seg(t, 5.2, 5.5) * (1 - seg(t, T.deal, T.deal + 0.3));
  const extra = seg(t, 5.8, 6.1) * (1 - seg(t, T.deal, T.deal + 0.25));
  const endA = RX + S * OURS.total;
  // ④ 평균 선
  const lineA = seg(t, 12.6, 13.2);
  const lineB = seg(t, 12.9, 13.5);
  const reach = seg(t, 13.9, 14.6);
  // ⑤ 나눗셈
  const formA = seg(t, 15.8, 16.2);
  const formB = seg(t, 16.1, 16.5);

  return (
    <g>
      {/* 바닥과 모둠 이름 */}
      {GROUPS.map((g) => (
        <g key={g.name}>
          <Line from={[left(g) - 8, Y0]} to={[right(g) + 8, Y0]} color={C.inkSoft} width={2} />
          <Label x={mid(g)} y={Y0 + 26} size={20}>
            {g.name}
          </Label>
        </g>
      ))}

      <Values g={OURS} t={t} first={0} />
      <Values g={THEIRS} t={t} first={OURS.people} />

      {/* ② 한 줄로 모은 합계 */}
      <Fade show={totals}>
        {GROUPS.map((g) => (
          <Label key={g.name} x={RX + S * g.total + 8} y={g.rowY + S / 2} anchor="start" size={20} weight="bold" color={C.data}>
            {`${g.total}권`}
          </Label>
        ))}
      </Fade>
      <Fade show={extra}>
        <Line from={[endA, OURS.rowY - 6]} to={[endA, THEIRS.rowY + S + 6]} color={C.inkSoft} width={1.5} dashed />
        <rect
          x={endA - 2.5}
          y={THEIRS.rowY - 2.5}
          width={S + 5}
          height={S + 5}
          rx={4}
          style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }}
        />
      </Fade>

      <Cells g={OURS} t={t} />
      <Cells g={THEIRS} t={t} />

      {/* ④ 고르게 된 높이(평균) */}
      <Line from={[left(OURS) - 8, meanY(OURS)]} to={[right(OURS) + 8, meanY(OURS)]} color={C.gold} width={3} dashed progress={lineA} />
      <Line from={[left(THEIRS) - 8, meanY(THEIRS)]} to={[right(THEIRS) + 8, meanY(THEIRS)]} color={C.gold} width={3} dashed progress={lineB} />
      <Line from={[right(OURS) + 8, meanY(OURS)]} to={[right(THEIRS) + 8, meanY(OURS)]} color={C.gold} width={2} dashed progress={reach} opacity={0.7} />
      <Fade show={seg(t, 13.0, 13.3)}>
        <Label x={left(OURS) - 14} y={meanY(OURS)} anchor="end" size={20} weight="bold" color={C.gold}>
          {`${meanOf(OURS)}권`}
        </Label>
      </Fade>
      <Fade show={seg(t, 13.3, 13.6)}>
        <Label x={right(THEIRS) + 14} y={meanY(THEIRS)} anchor="start" size={20} weight="bold" color={C.gold}>
          {`${meanOf(THEIRS)}권`}
        </Label>
      </Fade>

      {/* ⑤ 합계 ÷ 사람 수 */}
      <Fade show={formA}>
        <MathLabel x={mid(OURS)} y={100} size={26} tex={`\\textcolor{data}{${OURS.total}} \\div ${OURS.people} = \\textcolor{gold}{${meanOf(OURS)}}`} />
      </Fade>
      <Fade show={formB}>
        <MathLabel x={mid(THEIRS)} y={100} size={26} tex={`\\textcolor{data}{${THEIRS.total}} \\div ${THEIRS.people} = \\textcolor{gold}{${meanOf(THEIRS)}}`} />
      </Fade>
    </g>
  );
}
