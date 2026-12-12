/**
 * 고1 행렬의 곱셈 — 한 행 × 한 열(row-times-column).
 * 주문표(사람 × 메뉴)의 한 행과 가격표(메뉴 × 가격)의 열로 한 사람이 낼 돈을 구한다.
 *  · 가격표의 열을 눕혀 주문표 위에 올리면 가격표의 메뉴 이름이 주문표의 메뉴 이름에 꼭 겹친다
 *    → 떡볶이 값은 떡볶이 열 위에, 김밥 값은 김밥 열 위에 온다(짝)
 *  · 한 사람의 행과 그 위의 값을 짝끼리 곱해 모두 더하면 그 사람이 낼 돈
 *    지민 2 × 3000 + 1 × 2000 = 8000, 서준 1 × 3000 + 3 × 2000 = 9000
 * 레슨의 색(위젯 MatrixOrderReceipt와 같다): 주문표 분홍, 가격표 파랑, 낼 돈 청록, 지금 짝짓는 행과 열 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, alpha, clamp01, ease, labelWidth, lerp, lerpPoint, mix, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { see: 0, lay: 3.0, jimin: 6.8, seojun: 10.8, insight: 14.2, end: 17.4 };

export const meta: AnimMeta = {
  title: "가격표의 열을 눕혀 주문표 위에 올리면 메뉴끼리 짝이 맞고, 한 사람의 행과 짝끼리 곱해 모두 더하면 그 사람이 낼 돈이 돼요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.see, caption: "주문표의 지민 행에는 지민의 주문이, 가격표의 열에는 메뉴마다 값이 있어요." },
    { at: T.lay, caption: "가격표의 열을 눕혀 주문표 위에 올려요. 떡볶이 값은 떡볶이 위에, 김밥 값은 김밥 위에 와요." },
    { at: T.jimin, caption: "지민 행의 수와 그 위의 값을 짝지어 곱한 뒤 모두 더하면 $2 \\times 3000 + 1 \\times 2000 = 8000$원이에요." },
    { at: T.seojun, caption: "서준 행도 같은 값들과 짝지어 곱한 뒤 모두 더하면 $1 \\times 3000 + 3 \\times 2000 = 9000$원이에요." },
    { at: T.insight, caption: "낼 돈의 칸마다 주문표의 한 행과 가격표의 열을 짝지어, 곱한 뒤 모두 더했어요." },
  ],
  // 지민 행·가격표의 열·지민이 낼 돈이 함께 빛나는 그림
  still: T.insight + 1.0,
};

/* ───── 주문표와 가격표 ───── */

const PEOPLE = ["지민", "서준"];
const MENUS = ["떡볶이", "김밥"];
const ORDER = [
  [2, 1],
  [1, 3],
];
const PRICE = [3000, 2000];
const BILL = ORDER.map((row) => row.reduce((s, v, k) => s + v * PRICE[k], 0));

/** 이름 칸 폭 · 메뉴 이름 줄 높이 · 수 칸의 폭과 높이 */
const RW = 64;
const HH = 30;
const CW = 84;
const CH = 44;
/** 주문표의 왼쪽 위 모서리(메뉴 이름 줄의 위) */
const AX = 46;
const AY = 82;

const NAME_X = AX + RW / 2;
const HEAD_Y = AY + HH / 2;
const colX = (j: number) => AX + RW + CW * j + CW / 2;
const rowY = (i: number) => AY + HH + CH * i + CH / 2;
/** 주문표의 수 칸 오른쪽 끝 */
const A_RIGHT = AX + RW + 2 * CW;
/** 눕힌 가격표(주문표 메뉴 이름 줄 바로 위)의 가운데 높이 */
const STRIP_Y = AY - 4 - CH / 2;
/** 낼 돈 열의 왼쪽과 가운데 */
const RES_L = A_RIGHT + 16;
const RES_X = RES_L + CW / 2;
/** 처음 가격표: 메뉴 이름 칸 · 값 칸의 가운데 x(곱하기 표 다음) */
const B_NAME_X = RES_L + 16 + RW / 2;
const B_X = B_NAME_X + RW / 2 + CW / 2;
/** 가격표 열이 돌 때의 가운데: 처음(두 값 칸 사이) → 끝(주문표 위 두 칸 사이) */
const B_FROM: Pt = [B_X, (rowY(0) + rowY(1)) / 2];
const B_TO: Pt = [(colX(0) + colX(1)) / 2, STRIP_Y];
/** 눕는 동안 잠깐 올라가는 높이(여기서 주문표 위로 곧게 내려온다) */
const LIFT_Y = STRIP_Y - 20;

/* ───── 계산 줄 ───── */

const LINE_Y = [232, 266];
const LINE_X = 118;
const TOKEN_SIZE = 24;
const lineTokens = (i: number) => [`${ORDER[i][0]}`, "×", `${PRICE[0]}`, "+", `${ORDER[i][1]}`, "×", `${PRICE[1]}`, "=", `${BILL[i]}`];
/** 계산 줄의 낱말 가운데 x(두 줄이 같은 자리에 오도록 지민 줄로 잰다) */
const TOKEN_X: number[] = (() => {
  const xs: number[] = [];
  let x = LINE_X;
  for (const s of lineTokens(0)) {
    const w = labelWidth(s, TOKEN_SIZE);
    xs.push(x + w / 2);
    x += w + 10;
  }
  return xs;
})();
/** 낱말의 색: 주문 수 분홍, 값 파랑, 낼 돈 청록, 기호 옅은 먹 */
const TOKEN_COLOR: Color[] = [C.data, C.inkSoft, C.function, C.inkSoft, C.data, C.inkSoft, C.function, C.inkSoft, C.brand];

/** 한 사람의 계산 시각(그 장면 시작부터 초) */
const ROW_TIMES = [
  { at: T.jimin, ringOn: 0.1, name: 0.4, f1: 0.6, op1: 1.0, plus: 1.3, f2: 1.4, op2: 1.8, eq: 2.2, fr: 2.7, ringOff: 3.3, fly: 0.6, fade: 0.3 },
  { at: T.seojun, ringOn: 0.1, name: 0.3, f1: 0.4, op1: 0.8, plus: 1.05, f2: 1.1, op2: 1.5, eq: 1.8, fr: 2.2, ringOff: 2.85, fly: 0.55, fade: 0.25 },
];

/* ───── 그리기 부품 ───── */

function Cell({ c, fill, stroke }: { c: Pt; fill: Color; stroke: Color }) {
  return <rect x={c[0] - CW / 2 + 2} y={c[1] - CH / 2 + 2} width={CW - 4} height={CH - 4} rx={6} style={{ fill, stroke, strokeWidth: 1.5 }} />;
}

/** 날아가는 수 밑에 까는 판: 지나가는 칸의 수와 글자가 섞여 보이지 않게(날기 시작과 끝에는 없다) */
function FlyChip({ at, text, p }: { at: Pt; text: string; p: number }) {
  const o = clamp01(2.5 * Math.sin(Math.PI * clamp01(p)));
  if (o <= 0.001) return null;
  const w = labelWidth(text, TOKEN_SIZE) + 14;
  return <rect x={at[0] - w / 2} y={at[1] - 16} width={w} height={32} rx={8} opacity={o} style={{ fill: C.paper, stroke: alpha(C.gold, 0.6), strokeWidth: 1.5 }} />;
}

/** 금색 테두리(지금 짝짓는 행·열·칸) */
function Ring({ x0, y0, x1, y1, o, w = 3 }: { x0: number; y0: number; x1: number; y1: number; o: number; w?: number }) {
  if (o <= 0.001) return null;
  return <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={8} opacity={o} style={{ fill: "none", stroke: C.gold, strokeWidth: w }} />;
}

/**
 * 가격표의 열을 눕히는 모습(r: 0 → 1). 값 칸 둘과 메뉴 이름 둘의 자리.
 * 열 전체가 화면에서 시계 반대 방향으로 90° 돌며(위 칸은 왼쪽, 아래 칸은 오른쪽으로) 주문표 위로 옮겨 간다.
 * 도는 동안 두 칸 사이를 벌려 칸끼리 겹치지 않게 하고, 끝에서 이웃한 두 칸(폭 CW)이 된다.
 * 메뉴 이름은 값 칸의 왼쪽에서 아래로 돈다. 다 돌고 나면 주문표의 메뉴 이름 바로 위에서 곧게 내려앉아
 * 같은 메뉴 이름에 꼭 겹친다(비스듬히 다가오며 다른 글자와 엉키지 않게).
 */
function layPose(r: number) {
  const ux = ease.inOut(clamp01(r / 0.75));
  const v = ease.inOut(clamp01(r / 0.7));
  const up = ease.inOut(clamp01(r / 0.6));
  const down = ease.inOut(clamp01((r - 0.75) / 0.25));
  const a = (-Math.PI / 2) * v;
  const h = CH / 2 + (CW / 2 - CH / 2) * v + 30 * Math.sin(Math.PI * v);
  const gap = lerp(B_X - B_NAME_X, HEAD_Y - STRIP_Y, v);
  const p: Pt = [lerp(B_FROM[0], B_TO[0], ux), lerp(lerp(B_FROM[1], LIFT_Y, up), B_TO[1], down)];
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const at = (x: number, y: number): Pt => [p[0] + x * cos - y * sin, p[1] + x * sin + y * cos];
  return { cells: [at(0, -h), at(0, h)], names: [at(-gap, -h), at(-gap, h)] };
}

export default function H1MatrixRowColumn({ t }: AnimProps) {
  // 1장: 지민 행과 가격표의 열
  const off1 = 1 - seg(t, T.lay, T.lay + 0.4);
  const seeRow = seg(t, 0.5, 1.0) * off1;
  const seeCol = seg(t, 1.2, 1.7) * off1;
  // 2장: 가격표의 열을 눕혀 주문표 위로
  const bTitle = 1 - seg(t, T.lay + 0.1, T.lay + 0.5);
  const pose = layPose(clamp01((t - (T.lay + 0.4)) / 2.4));
  // 다 돈 가격표의 메뉴 이름이 주문표의 같은 메뉴 이름 바로 위에 오면 둘이 함께 금빛 → 내려앉으며 하나가 된다
  const match = seg(t, T.lay + 1.9, T.lay + 2.2) * (1 - seg(t, T.jimin, T.jimin + 0.3));
  const names = 1 - seg(t, T.lay + 2.2, T.lay + 2.6);
  const lanes = seg(t, T.lay + 2.7, T.lay + 3.0) * (1 - seg(t, T.jimin, T.jimin + 0.3));
  const stripTitle = seg(t, T.lay + 2.5, T.lay + 2.9);
  const resIn = seg(t, T.lay + 2.9, T.lay + 3.3);
  // 5장: 한 사람씩 다시 — 가격표의 열은 계속, 행과 낼 돈 칸은 차례로
  const ins = (on: number, off: number) => seg(t, T.insight + on, T.insight + on + 0.3) * (1 - seg(t, T.insight + off, T.insight + off + 0.3));
  const insStrip = ins(0.2, 2.6);
  const insRow = [ins(0.2, 1.3), ins(1.4, 2.6)];

  /** 한 사람의 계산 진행 */
  const rowState = (i: number) => {
    const R = ROW_TIMES[i];
    const s = (a: number, d: number) => seg(t, R.at + a, R.at + a + d);
    const ring = s(R.ringOn, 0.4) * (1 - s(R.ringOff, 0.3));
    return {
      ring,
      name: s(R.name, 0.3),
      f1: s(R.f1, R.fly),
      f2: s(R.f2, R.fly),
      op1: s(R.op1, R.fade),
      plus: s(R.plus, R.fade * 0.7),
      op2: s(R.op2, R.fade),
      eq: s(R.eq, R.fade + 0.1),
      fr: s(R.fr, R.fly),
      // 짝 하나씩 금빛: 첫 짝은 둘째 짝이 날기 전까지, 둘째 짝은 = 이 나올 때까지
      pair: [s(R.f1 - 0.2, 0.2) * (1 - s(R.f2 - 0.2, 0.2)), s(R.f2 - 0.2, 0.2) * (1 - s(R.eq, 0.3))],
    };
  };
  const rows = [rowState(0), rowState(1)];
  const pairGlow = (j: number) => Math.max(rows[0].pair[j], rows[1].pair[j]);
  const stripRing = Math.max(rows[0].ring, rows[1].ring, insStrip);
  const rowRing = (i: number) => Math.max(i === 0 ? seeRow : 0, rows[i].ring, insRow[i]);

  return (
    <g>
      {/* 낼 돈(청록): 가격표가 떠난 자리에 */}
      {resIn > 0.001 && (
        <g opacity={resIn}>
          <Label x={RES_X} y={HEAD_Y} size={20} weight="bold" color={C.brand}>
            낼 돈
          </Label>
          {BILL.map((_, i) => (
            <Cell key={i} c={[RES_X, rowY(i)]} fill={C.brandSoft} stroke={alpha(C.brand, 0.45)} />
          ))}
        </g>
      )}

      {/* 주문표(분홍) */}
      <Label x={NAME_X} y={HEAD_Y} size={20} weight="bold" color={C.data}>
        주문표
      </Label>
      {MENUS.map((m, j) => (
        <Label key={m} x={colX(j)} y={HEAD_Y} size={18} color={mix(C.inkSoft, C.gold, match)}>
          {m}
        </Label>
      ))}
      {PEOPLE.map((p, i) => (
        <Label key={p} x={NAME_X} y={rowY(i)} size={18} color={C.inkSoft}>
          {p}
        </Label>
      ))}
      {ORDER.map((row, i) =>
        row.map((v, j) => (
          <g key={`${i}-${j}`}>
            <Cell c={[colX(j), rowY(i)]} fill={mix(C.dataSoft, C.goldSoft, rows[i].pair[j])} stroke={alpha(C.data, 0.45)} />
            <Label x={colX(j)} y={rowY(i)} size={24} weight="bold" color={C.data}>
              {v}
            </Label>
          </g>
        )),
      )}
      {off1 > 0.001 && (
        <Label x={(A_RIGHT + B_NAME_X - RW / 2) / 2} y={B_FROM[1]} size={24} color={C.inkSoft} opacity={off1}>
          ×
        </Label>
      )}

      {/* 금색 테두리: 지금 짝짓는 행 · 가격표의 열 · 낼 돈 칸 */}
      {[0, 1].map((i) => (
        <Ring key={`row${i}`} x0={AX + RW + 1} y0={rowY(i) - CH / 2 + 1} x1={A_RIGHT - 1} y1={rowY(i) + CH / 2 - 1} o={rowRing(i)} />
      ))}
      {[0, 1].map((i) => (
        <Ring key={`res${i}`} x0={RES_L + 1} y0={rowY(i) - CH / 2 + 1} x1={RES_L + CW - 1} y1={rowY(i) + CH / 2 - 1} o={insRow[i]} />
      ))}
      <Ring x0={B_X - CW / 2 + 1} y0={rowY(0) - CH / 2 + 1} x1={B_X + CW / 2 - 1} y1={rowY(1) + CH / 2 - 1} o={seeCol} />
      <Ring x0={AX + RW + 1} y0={STRIP_Y - CH / 2 + 1} x1={A_RIGHT - 1} y1={STRIP_Y + CH / 2 - 1} o={stripRing} />
      {/* 같은 메뉴끼리: 눕힌 값 칸과 주문표의 메뉴 이름을 한 줄기로 */}
      {[0, 1].map((j) => (
        <Ring key={`lane${j}`} x0={colX(j) - CW / 2 + 2} y0={STRIP_Y - CH / 2 + 1} x1={colX(j) + CW / 2 - 2} y1={HEAD_Y + HH / 2} o={lanes} w={2.5} />
      ))}

      {/* 가격표(파랑): 처음에는 오른쪽에 세로로, 눕힌 뒤에는 주문표 위에 가로로 */}
      {bTitle > 0.001 && (
        <Label x={B_X} y={HEAD_Y} size={20} weight="bold" color={C.function} opacity={bTitle}>
          가격표
        </Label>
      )}
      {stripTitle > 0.001 && (
        <Label x={NAME_X} y={STRIP_Y} size={20} weight="bold" color={C.function} opacity={stripTitle}>
          가격표
        </Label>
      )}
      {PRICE.map((v, k) => (
        <g key={v}>
          <Cell c={pose.cells[k]} fill={mix(C.functionSoft, C.goldSoft, pairGlow(k))} stroke={alpha(C.function, 0.45)} />
          <Label x={pose.cells[k][0]} y={pose.cells[k][1]} size={24} weight="bold" color={C.function}>
            {v}
          </Label>
        </g>
      ))}
      {names > 0.001 &&
        MENUS.map((m, k) => (
          <Label key={m} x={pose.names[k][0]} y={pose.names[k][1]} size={18} color={mix(C.inkSoft, C.gold, match)} opacity={names}>
            {m}
          </Label>
        ))}

      {/* 계산 줄: 짝끼리 날아와 곱하고 더한다 → 낼 돈 칸으로 */}
      {rows.map((r, i) => {
        const y = LINE_Y[i];
        const tokens = lineTokens(i);
        const from: (Pt | null)[] = [[colX(0), rowY(i)], null, [colX(0), STRIP_Y], null, [colX(1), rowY(i)], null, [colX(1), STRIP_Y], null, null];
        const prog = [r.f1, r.op1, r.f1, r.plus, r.f2, r.op2, r.f2, r.eq, r.eq];
        return (
          <g key={i}>
            {r.name > 0.001 && (
              <Label x={NAME_X} y={y} size={18} color={C.inkSoft} opacity={r.name}>
                {PEOPLE[i]}
              </Label>
            )}
            {tokens.map((s, k) => {
              const p = prog[k];
              if (p <= 0.001) return null;
              const src = from[k];
              const [x, yy] = src ? lerpPoint(src, [TOKEN_X[k], y], p) : [TOKEN_X[k], y];
              const op = k % 2 === 1;
              return (
                <g key={k}>
                  {src && <FlyChip at={[x, yy]} text={s} p={p} />}
                  <Label x={x} y={yy} size={TOKEN_SIZE} weight={op ? "medium" : "bold"} color={TOKEN_COLOR[k]} opacity={src ? 1 : p}>
                    {s}
                  </Label>
                </g>
              );
            })}
            {r.fr > 0.001 && (
              <g>
                <FlyChip at={[lerp(TOKEN_X[8], RES_X, r.fr), lerp(y, rowY(i), r.fr)]} text={String(BILL[i])} p={r.fr} />
                <Label x={lerp(TOKEN_X[8], RES_X, r.fr)} y={lerp(y, rowY(i), r.fr)} size={24} weight="bold" color={C.brand}>
                  {BILL[i]}
                </Label>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
