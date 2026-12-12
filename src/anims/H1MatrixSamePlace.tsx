/**
 * 고1 행렬 — 같은 자리끼리 더하기(add-sub).
 * 1월 판매표(분홍)와 2월 판매표(파랑)는 가게·메뉴 이름표가 같은 순서라 꼴이 같다(가로줄 2개, 세로줄 3개).
 *  · 2월의 수를 1월 표의 같은 자리로 옮기면 칸마다 같은 가게·같은 메뉴의 두 수가 모인다 → 더하면 두 달 합계(청록)
 *  · 2×3 행렬에 3×2 행렬을 겹치면 짝이 없는 자리(빨강 점선, ?)가 생긴다
 * 레슨의 색: 1월(A) 분홍, 2월(B) 파랑, 결과 청록, 지금 보는 자리(1호점 김밥) 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, alpha, lerp, lerpPoint, mix, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { see: 0, move: 3.2, add: 7.0, other: 10.8, compare: 15.0, end: 18.6 };

export const meta: AnimMeta = {
  title: "1월 판매표와 2월 판매표는 꼴이 같아 같은 자리끼리 더하면 두 달 합계가 되고, 2×3 행렬에 3×2 행렬을 겹치면 짝이 없는 자리가 생겨요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.see, caption: "1월 표와 2월 표예요. 1호점 김밥은 두 표 모두 제1행 제2열, 같은 자리에 있어요." },
    { at: T.move, caption: "2월의 수를 1월 표의 같은 자리로 옮겨요. 칸마다 같은 가게, 같은 메뉴의 두 수가 모여요." },
    { at: T.add, caption: "칸마다 두 수를 더하면 두 달 합계예요. 1호점 김밥은 $5 + 4 = 9$그릇이에요." },
    { at: T.other, caption: "이번엔 2×3 행렬에 3×2 행렬을 겹쳐요. 짝이 없는 자리가 생겨요." },
    { at: T.compare, caption: "두 판매표는 꼴이 같아 칸마다 짝이 있었어요. 2×3과 3×2는 짝 없는 자리가 생겨 더할 수 없어요." },
  ],
  still: T.end,
};

/* ───── 판매표 ───── */

const SHOPS = ["1호점", "2호점"];
const MENUS = ["떡볶이", "김밥", "순대"];
const JAN = [
  [3, 5, 2],
  [4, 1, 6],
];
const FEB = [
  [2, 4, 1],
  [3, 3, 2],
];
const SUM = JAN.map((row, i) => row.map((v, j) => v + FEB[i][j]));

/** 가게 이름 칸 폭 · 메뉴 이름 줄 높이 · 수 칸의 폭과 높이 */
const RW = 68;
const HH = 30;
const CW = 68;
const CH = 40;
/** 표의 왼쪽 위 모서리: 1월 표(나중에 합계 표) · 2월 표 */
const TOP: Pt = [104, 20];
const BOTTOM: Pt = [104, 168];
/** 한 칸에 두 수가 모일 때 가운데에서 떨어진 거리 */
const GAP = 17;
/** 금색으로 보는 자리: 1호점 김밥(제1행 제2열) */
const FOCUS = { i: 0, j: 1 };

const cellMid = (o: Pt, i: number, j: number): Pt => [o[0] + RW + CW * j + CW / 2, o[1] + HH + CH * i + CH / 2];

/** 칸마다 합치기 시작 시각: 금색 자리 먼저, 나머지는 차례로 */
const MERGE_AT: number[][] = (() => {
  let n = 0;
  return JAN.map((row, i) =>
    row.map((_, j) => {
      if (i === FOCUS.i && j === FOCUS.j) return T.add + 0.2;
      const at = T.add + 1.0 + 0.3 * n;
      n += 1;
      return at;
    }),
  );
})();
const MERGE_DUR = 0.55;

/** 표의 틀: 가게·메뉴 이름표와 칸 */
function TableFrame({
  o,
  fill,
  stroke,
  glow,
  opacity = 1,
}: {
  o: Pt;
  fill: (i: number, j: number) => Color;
  stroke: (i: number, j: number) => Color;
  glow: number;
  opacity?: number;
}) {
  if (opacity <= 0.001) return null;
  const f = cellMid(o, FOCUS.i, FOCUS.j);
  return (
    <g opacity={opacity}>
      {MENUS.map((name, j) => (
        <Label key={name} x={o[0] + RW + CW * j + CW / 2} y={o[1] + HH / 2} size={18} color={j === FOCUS.j ? mix(C.inkSoft, C.gold, glow) : C.inkSoft}>
          {name}
        </Label>
      ))}
      {SHOPS.map((name, i) => (
        <Label key={name} x={o[0] + RW / 2} y={o[1] + HH + CH * i + CH / 2} size={18} color={i === FOCUS.i ? mix(C.inkSoft, C.gold, glow) : C.inkSoft}>
          {name}
        </Label>
      ))}
      {JAN.map((row, i) =>
        row.map((_, j) => (
          <rect
            key={`${i}-${j}`}
            x={o[0] + RW + CW * j + 2}
            y={o[1] + HH + CH * i + 2}
            width={CW - 4}
            height={CH - 4}
            rx={6}
            style={{ fill: fill(i, j), stroke: stroke(i, j), strokeWidth: 1.5 }}
          />
        )),
      )}
      {glow > 0 && (
        <rect
          x={f[0] - CW / 2 + 1}
          y={f[1] - CH / 2 + 1}
          width={CW - 2}
          height={CH - 2}
          rx={7}
          opacity={glow}
          style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }}
        />
      )}
    </g>
  );
}

/* ───── 꼴이 다른 두 행렬 ───── */

/** 2×3 행렬의 왼쪽 위 모서리와 칸 크기(2월 표가 있던 아래쪽) */
const DX = 240;
const DY = 158;
const DW = 60;
const DH = 36;
/** 3×2 행렬이 처음 놓인 곳(2×3 행렬 왼쪽) */
const BLUE_FROM: Pt = [70, DY];
const PINK = JAN;
const BLUE = [
  [1, 2],
  [3, 0],
  [2, 5],
];
/** 한 칸에 수와 짝(또는 ?)이 있을 때 가운데에서 떨어진 거리 */
const DGAP = 16;

export default function H1MatrixSamePlace({ t }: AnimProps) {
  const glow = seg(t, 0.5, 1.1);
  const shift = seg(t, T.move + 0.2, T.move + 0.7);
  const rise = seg(t, T.move + 0.8, T.move + 2.2);
  const febFrame = 1 - seg(t, T.move + 1.2, T.move + 2.3);
  const plus = seg(t, T.move + 2.2, T.move + 2.6);
  const sumTitle = seg(t, T.add + 0.2, T.add + 0.6);
  const pinkIn = seg(t, T.other + 0.2, T.other + 0.7);
  const blueIn = seg(t, T.other + 0.5, T.other + 1.0);
  // 겹칠 칸의 수가 먼저 비켜서고, 그다음 3×2 행렬이 오른쪽으로 미끄러져 겹친다
  const pair = seg(t, T.other + 1.1, T.other + 1.5);
  const slide = seg(t, T.other + 1.6, T.other + 2.8);
  const meet = seg(t, T.other + 2.6, T.other + 2.9);
  const marks = seg(t, T.other + 3.0, T.other + 3.4);
  const verdict = seg(t, T.compare + 0.2, T.compare + 0.7);

  const o = TOP;
  const bo = lerpPoint(BLUE_FROM, [DX, DY], slide);
  /** 칸 하나를 합치는 정도: 두 수가 모이며 사라지고(old) 합이 나타난다(sum) */
  const merging = (i: number, j: number) => {
    const s = MERGE_AT[i][j];
    return { cell: seg(t, s, s + MERGE_DUR), old: seg(t, s, s + 0.4), sum: seg(t, s + 0.2, s + MERGE_DUR) };
  };
  // 표 제목: 1월 → 1월 + 2월(두 달의 수가 모였을 때) → 합계
  const both = plus * (1 - sumTitle);
  const titleY = o[1] + HH / 2;
  const titleX = o[0] + RW / 2;

  return (
    <g>
      {/* 2월 표(아래): 수가 떠나면 틀도 사라진다 */}
      <TableFrame o={BOTTOM} fill={() => C.functionSoft} stroke={() => alpha(C.function, 0.45)} glow={glow} opacity={febFrame} />
      {febFrame > 0.001 && (
        <Label x={BOTTOM[0] + RW / 2} y={BOTTOM[1] + HH / 2} size={20} weight="bold" color={C.function} opacity={febFrame}>
          2월
        </Label>
      )}

      {/* 1월 표(위) → 두 달 합계 */}
      <TableFrame
        o={o}
        fill={(i, j) => mix(C.dataSoft, C.brandSoft, merging(i, j).cell)}
        stroke={(i, j) => mix(alpha(C.data, 0.45), alpha(C.brand, 0.45), merging(i, j).cell)}
        glow={glow}
      />
      {1 - plus > 0.001 && (
        <Label x={titleX} y={titleY} size={20} weight="bold" color={C.data} opacity={1 - plus}>
          1월
        </Label>
      )}
      {both > 0.001 && (
        <g opacity={both}>
          <Label x={titleX - 23} y={titleY} size={20} weight="bold" color={C.data} anchor="end">
            1월
          </Label>
          <Label x={titleX - 16} y={titleY} size={20} color={C.inkSoft}>
            +
          </Label>
          <Label x={titleX - 9} y={titleY} size={20} weight="bold" color={C.function} anchor="start">
            2월
          </Label>
        </g>
      )}
      {sumTitle > 0 && (
        <Label x={titleX} y={titleY} size={20} weight="bold" color={C.brand} opacity={sumTitle}>
          합계
        </Label>
      )}

      {/* 칸마다: 1월의 수(분홍) + 2월의 수(파랑) → 합계(청록) */}
      {JAN.map((row, i) =>
        row.map((v, j) => {
          const m = merging(i, j);
          const [cx, cy] = cellMid(o, i, j);
          const [bx, by] = cellMid(BOTTOM, i, j);
          const febAt = lerpPoint([bx, by], [cx + GAP, cy], rise);
          return (
            <g key={`${i}-${j}`}>
              {m.old < 1 && (
                <>
                  <Label x={lerp(cx - GAP * shift, cx - 4, m.old)} y={cy} size={24} weight="bold" color={C.data} opacity={1 - m.old}>
                    {v}
                  </Label>
                  <Label x={lerp(febAt[0], cx + 4, m.old)} y={febAt[1]} size={24} weight="bold" color={C.function} opacity={1 - m.old}>
                    {FEB[i][j]}
                  </Label>
                  {plus > 0 && (
                    <Label x={cx} y={cy} size={20} color={C.inkSoft} opacity={plus * (1 - m.old)}>
                      +
                    </Label>
                  )}
                </>
              )}
              {m.sum > 0 && (
                <Label x={cx} y={cy} size={24} weight="bold" color={C.brand} opacity={m.sum}>
                  {SUM[i][j]}
                </Label>
              )}
            </g>
          );
        }),
      )}

      {/* 2×3 행렬(분홍)에 3×2 행렬(파랑)을 겹친다 */}
      {pinkIn > 0 && (
        <g opacity={pinkIn}>
          {PINK.map((row, i) =>
            row.map((_, j) => (
              <rect
                key={`p${i}-${j}`}
                x={DX + DW * j + 1.5}
                y={DY + DH * i + 1.5}
                width={DW - 3}
                height={DH - 3}
                rx={5}
                style={{ fill: C.dataSoft, stroke: alpha(C.data, 0.5), strokeWidth: 1.5 }}
              />
            )),
          )}
          <Label x={DX + (3 * DW) / 2} y={DY - 14} size={18} weight="bold" color={C.data}>
            2×3
          </Label>
        </g>
      )}
      {blueIn > 0 && (
        <g opacity={blueIn}>
          {BLUE.map((row, i) =>
            row.map((_, j) => (
              <rect
                key={`b${i}-${j}`}
                x={bo[0] + DW * j + 1.5}
                y={bo[1] + DH * i + 1.5}
                width={DW - 3}
                height={DH - 3}
                rx={5}
                style={{ fill: alpha(C.functionSoft, 0.7), stroke: alpha(C.function, 0.55), strokeWidth: 1.5 }}
              />
            )),
          )}
          <Label x={bo[0] + DW} y={bo[1] + 3 * DH + 16} size={18} weight="bold" color={C.function}>
            3×2
          </Label>
        </g>
      )}
      {marks > 0 && (
        <g opacity={marks}>
          <rect x={DX + 2 * DW} y={DY} width={DW} height={2 * DH} rx={6} style={{ fill: alpha(C.badSoft, 0.55), stroke: C.bad, strokeWidth: 2.5, strokeDasharray: "5 4" }} />
          <rect x={DX} y={DY + 2 * DH} width={2 * DW} height={DH} rx={6} style={{ fill: alpha(C.badSoft, 0.55), stroke: C.bad, strokeWidth: 2.5, strokeDasharray: "5 4" }} />
        </g>
      )}
      {pinkIn > 0 &&
        PINK.map((row, i) =>
          row.map((v, j) => {
            const paired = j < 2;
            const cx = DX + DW * j + DW / 2;
            const cy = DY + DH * i + DH / 2;
            return (
              <g key={`pn${i}-${j}`} opacity={pinkIn}>
                <Label x={cx - DGAP * (paired ? pair : marks)} y={cy} size={20} weight="bold" color={C.data}>
                  {v}
                </Label>
                {(paired ? meet : marks) > 0 && (
                  <Label x={cx} y={cy} size={20} color={C.inkSoft} opacity={paired ? meet : marks}>
                    +
                  </Label>
                )}
                {!paired && marks > 0 && (
                  <Label x={cx + DGAP} y={cy} size={20} weight="bold" color={C.bad} opacity={marks}>
                    ?
                  </Label>
                )}
              </g>
            );
          }),
        )}
      {blueIn > 0 &&
        BLUE.map((row, i) =>
          row.map((v, j) => {
            const paired = i < 2;
            const cx = bo[0] + DW * j + DW / 2;
            const cy = bo[1] + DH * i + DH / 2;
            return (
              <g key={`bn${i}-${j}`} opacity={blueIn}>
                <Label x={cx + DGAP * (paired ? pair : marks)} y={cy} size={20} weight="bold" color={C.function}>
                  {v}
                </Label>
                {!paired && marks > 0 && (
                  <>
                    <Label x={cx} y={cy} size={20} color={C.inkSoft} opacity={marks}>
                      +
                    </Label>
                    <Label x={cx - DGAP} y={cy} size={20} weight="bold" color={C.bad} opacity={marks}>
                      ?
                    </Label>
                  </>
                )}
              </g>
            );
          }),
        )}
      {marks > 0 && (
        <Label x={DX + 2 * DW + DW / 2 + 6} y={DY + 2 * DH + DH / 2 + 3} size={18} weight="bold" color={C.bad} opacity={marks}>
          짝 없음
        </Label>
      )}

      {/* 견주기: 같은 꼴 ✓ · 다른 꼴 ✗ */}
      {verdict > 0 && (
        <g opacity={verdict}>
          <Label x={52} y={TOP[1] + HH + CH} size={20} weight="bold" color={C.good}>
            같은 꼴 ✓
          </Label>
          <Label x={DX - 70} y={DY + DH} size={20} weight="bold" color={C.bad}>
            다른 꼴 ✗
          </Label>
        </g>
      )}
    </g>
  );
}
