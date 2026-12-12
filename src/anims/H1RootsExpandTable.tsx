/**
 * 고1 근과 계수의 관계의 까닭 — (x − α)(x − β)를 2×2 칸으로 곱해 본다.
 * 두 근이 3, 4이면 칸은 x², −3x, −4x, +12 → 모으면 x² − 7x + 12(7 = 3 + 4, 12 = 3 × 4).
 * 3, 4 대신 α, β를 넣어도 칸의 모양은 같다: x가 붙은 두 칸은 −가 한 번씩이라 −(α + β)x,
 * 오른쪽 아래 칸은 −가 두 번 곱해져 +αβ. 그래서 x의 계수는 −(두 근의 합), 상수항은 두 근의 곱이다.
 * 색은 레슨의 위젯과 같다: α 초록(geometry) · β 분홍(data) · 합 파랑(function) · 곱 보라(algebra).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, MathLabel, clamp, ease, lerp, measureTex, seg, stagger, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, cells: 3.4, collect: 7.6, general: 12.2, see: 15.4, end: 19.0 };

export const meta: AnimMeta = {
  title: "(x − 3)(x − 4)를 2×2 칸으로 곱해 모으면 x² − 7x + 12, 두 근이 α, β이면 x² − (α + β)x + αβ가 되어 x의 계수는 두 근의 합에 −를 붙인 수, 상수항은 두 근의 곱이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "두 근이 3과 4인 $(x - 3)(x - 4)$를 펼쳐요. 세로에 $x$와 $-3$, 가로에 $x$와 $-4$를 적어요." },
    { at: T.cells, caption: "칸마다 세로와 가로를 곱해요. 오른쪽 아래 칸은 $(-3) \\times (-4) = +12$예요." },
    { at: T.collect, caption: "네 칸을 더하고 $x$가 붙은 두 칸을 모으면 $x^2 - 7x + 12$예요. 7은 합, 12는 곱이에요." },
    { at: T.general, caption: "3과 4 대신 두 근 $\\alpha$, $\\beta$를 넣어도 칸은 똑같이 채워져요." },
    { at: T.see, caption: "$x$가 붙은 두 칸은 $-$가 한 번씩이라 $-(\\alpha + \\beta)x$, 오른쪽 아래 칸은 $-$가 두 번이라 $+\\alpha\\beta$예요." },
  ],
  still: T.end,
};

/* ───── 글자 조각 배치 ───── */

const S = 26;
/** 이항 연산자(±) 둘레의 띄움(4mu)과 = 둘레의 띄움(5mu) */
const BIN = (4 / 18) * S;
const REL = (5 / 18) * S;

type Item = { tex: string; color?: Color; gap?: number };
type Piece = { tex: string; color: Color; cx: number };

/** 조각들을 cx를 가운데로 한 줄에 늘어놓는다(gap = 조각 앞의 띄움). 조각마다 가운데 x를 돌려준다 */
function row(items: Item[], cx: number): Piece[] {
  const ws = items.map((it) => measureTex(it.tex, S).width);
  const total = ws.reduce((a, w, i) => a + w + (items[i].gap ?? 0), 0);
  let x = cx - total / 2;
  return items.map((it, i) => {
    x += it.gap ?? 0;
    const p = { tex: it.tex, color: it.color ?? C.ink, cx: x + ws[i] / 2 };
    x += ws[i];
    return p;
  });
}

/**
 * 아래 줄 바꿔 쓰기(m: 0 → 1): 옛 글자가 사라지고(0~0.4), 빈 사이에 자리를 옮기고(0.3~0.7), 새 글자가 나타난다(0.6~1).
 * 제자리에서 숫자만 문자로 바뀌는 곳(위의 식·이름 칸·칸)은 그냥 겹쳐 바꾼다.
 */
const outOf = (m: number) => 1 - clamp(m / 0.4, 0, 1);
const inOf = (m: number) => clamp((m - 0.6) / 0.4, 0, 1);
const moveOf = (m: number) => ease.inOut(clamp((m - 0.3) / 0.4, 0, 1));

/* ───── 표 ───── */

const TOP_Y = 28;
const X0 = 90; // 표 왼쪽
const HW = 60; // 이름 칸(세로) 너비
const CW = 120; // 칸 너비(오른쪽 위 칸의 사본이 아래 두 칸 사이로 넉넉히 떨어질 만큼)
const Y0 = 50; // 표 위
const HH = 36; // 이름 칸(가로) 높이
const RH = 52; // 칸 높이
const COL = [X0 + HW + CW / 2, X0 + HW + CW * 1.5]; // 가로 칸의 가운데 x
const ROW = [Y0 + HH + RH / 2, Y0 + HH + RH * 1.5]; // 세로 칸의 가운데 y
const HEAD_Y = Y0 + HH / 2;
const HEAD_X = X0 + HW / 2;
const X1 = X0 + HW + 2 * CW;
const Y1 = Y0 + HH + 2 * RH;

const RES_Y = 234;
const CX = 240;

/** 근 하나: 숫자(n)와 문자(l), 색 */
type Root = { n: string; l: string; c: Color };
const A_: Root = { n: "3", l: "\\alpha", c: C.geometry };
const B_: Root = { n: "4", l: "\\beta", c: C.data };

/** 위의 식 (x − 3)(x − 4) → (x − α)(x − β): 조각 10개 */
const topItems = (k: "n" | "l"): Item[] => [
  { tex: "(" },
  { tex: "x" },
  { tex: "-", gap: BIN },
  { tex: A_[k], color: A_.c, gap: BIN },
  { tex: ")" },
  { tex: "(" },
  { tex: "x" },
  { tex: "-", gap: BIN },
  { tex: B_[k], color: B_.c, gap: BIN },
  { tex: ")" },
];
const TOP = { n: row(topItems("n"), CX), l: row(topItems("l"), CX) };

/** 이름 칸: (x − 3)은 세로(왼쪽), (x − 4)는 가로(위). −3, −4(→ −α, −β)는 조각 2개씩 */
const head = (r: Root, k: "n" | "l", at: Pt) => row([{ tex: "-" }, { tex: r[k], color: r.c }], at[0]);
const HEAD_A = { n: head(A_, "n", [HEAD_X, ROW[1]]), l: head(A_, "l", [HEAD_X, ROW[1]]) };
const HEAD_B = { n: head(B_, "n", [COL[1], HEAD_Y]), l: head(B_, "l", [COL[1], HEAD_Y]) };

/**
 * 네 칸의 곱(채우는 차례): x·x, (−3)·x, x·(−4), (−3)·(−4).
 * res = 아래 줄 A에서 이 칸이 닿는 조각들, arc = 아래 줄로 내려갈 때 다른 칸을 피해 왼쪽으로 휘는 정도,
 * via = 휘는 대신 지나는 곡선의 두 조절점 — 오른쪽 위 칸(−4x)은 아래 두 칸(−3x, +12) 사이의 틈으로 떨어진다
 */
type Cell = { r: number; c: number; n: string; l: string; res: number[]; arc: number; via?: [Pt, Pt] };
const CELLS: Cell[] = [
  { r: 0, c: 0, n: "x^{2}", l: "x^{2}", res: [1], arc: 20 },
  { r: 1, c: 0, n: "-\\textcolor{geometry}{3}x", l: "-\\textcolor{geometry}{\\alpha}x", res: [2, 3], arc: 0 },
  {
    r: 0,
    c: 1,
    n: "-\\textcolor{data}{4}x",
    l: "-\\textcolor{data}{\\beta}x",
    res: [4, 5],
    arc: 0,
    via: [
      [X0 + HW + CW - 32, ROW[0] - 4],
      [X0 + HW + CW + 20, Y1 - 5],
    ],
  },
  { r: 1, c: 1, n: "+\\textcolor{algebra}{12}", l: "+\\textcolor{algebra}{\\alpha\\beta}", res: [6, 7], arc: 0 },
];

/** 3차 베지에 곡선 위의 점(p: 0 → 1) */
function bezier(a: Pt, b: Pt, c: Pt, d: Pt, p: number): Pt {
  const q = 1 - p;
  const w = [q * q * q, 3 * q * q * p, 3 * q * p * p, p * p * p];
  return [w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0], w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1]];
}

/** 칸에 모여드는 세로·가로 이름의 사본 */
const ROW_TEX = ["x", "-\\textcolor{geometry}{3}"];
const COL_TEX = ["x", "-\\textcolor{data}{4}"];

/* ───── 아래 줄: = x² − 3x − 4x + 12 → = x² − 7x + 12 → = x² − (α + β)x + αβ ───── */

const RES_A = row(
  [
    { tex: "=" },
    { tex: "x^{2}", gap: REL },
    { tex: "-", gap: BIN },
    { tex: "\\textcolor{geometry}{3}x", gap: BIN },
    { tex: "-", gap: BIN },
    { tex: "\\textcolor{data}{4}x", gap: BIN },
    { tex: "+", gap: BIN },
    { tex: "12", color: C.algebra, gap: BIN },
  ],
  CX,
);
const RES_B = row(
  [
    { tex: "=" },
    { tex: "x^{2}", gap: REL },
    { tex: "-", gap: BIN },
    { tex: "\\textcolor{function}{7}x", gap: BIN },
    { tex: "+", gap: BIN },
    { tex: "12", color: C.algebra, gap: BIN },
  ],
  CX,
);
const RES_C = row(
  [
    { tex: "=" },
    { tex: "x^{2}", gap: REL },
    { tex: "-", gap: BIN },
    { tex: "\\textcolor{function}{(\\alpha + \\beta)}x", gap: BIN },
    { tex: "+", gap: BIN },
    { tex: "\\alpha\\beta", color: C.algebra, gap: BIN },
  ],
  CX,
);
/** 아래 줄의 자리(A의 조각 번호 → B·C의 조각 번호). A의 4·5번(− 4x)은 B에서 3번 자리로 모여 사라진다 */
const SLOT_BC = [0, 1, 2, 3, 2, 3, 4, 5];

/** 괄호 (α + β)와 αβ의 양 끝(한 장 정리용 중괄호) */
const SUM_W = measureTex("(\\alpha + \\beta)", S).width;
const X_W = measureTex("(\\alpha + \\beta)x", S).width;
const SUM_L = RES_C[3].cx - X_W / 2;
const PROD_W = measureTex("\\alpha\\beta", S).width;

export default function H1RootsExpandTable({ t }: AnimProps) {
  // 장면마다의 움직임
  const fly = (i: number) => stagger(t, 0.5, 0.3, 0.8, i); // 위의 식 → 이름 칸
  const cell = (i: number) => stagger(t, T.cells + 0.4, 0.85, 0.9, i); // 이름 → 칸의 곱
  const down = (i: number) => stagger(t, T.collect + 0.3, 0.35, 0.8, i); // 칸 → 아래 줄
  const merge = seg(t, T.collect + 2.5, T.collect + 3.4); // −3x − 4x → −7x
  const hint = seg(t, T.collect + 3.5, T.collect + 3.9) * (1 - seg(t, T.general + 0.1, T.general + 0.4));
  const morph = (i: number) => stagger(t, T.general + 0.4, 0.25, 0.8, i); // 3, 4 → α, β (위·이름·칸·아래 줄)
  const hlSum = seg(t, T.see + 0.3, T.see + 0.8);
  const hlProd = seg(t, T.see + 1.0, T.see + 1.5);

  const mTop = morph(0);
  const mHead = morph(1);
  const mCell = morph(2);
  const mRes = morph(3);

  return (
    <g>
      {/* 표: 칸 칠(이름 칸은 옅게, 마지막 장면의 합·곱 칸) */}
      <rect x={X0} y={Y0} width={X1 - X0} height={HH} style={{ fill: C.sunken }} />
      <rect x={X0} y={Y0 + HH} width={HW} height={2 * RH} style={{ fill: C.sunken }} />
      {[1, 2].map((i) => (
        <rect key={i} x={X0 + HW + CW * CELLS[i].c} y={Y0 + HH + RH * CELLS[i].r} width={CW} height={RH} opacity={hlSum} style={{ fill: C.functionSoft }} />
      ))}
      <rect x={X0 + HW + CW} y={Y0 + HH + RH} width={CW} height={RH} opacity={hlProd} style={{ fill: C.algebraSoft }} />
      {/* 표의 선 */}
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {[X0 + HW, X0 + HW + CW].map((x) => (
        <line key={x} x1={x} x2={x} y1={Y0} y2={Y1} style={{ stroke: x === X0 + HW ? C.inkSoft : C.line, strokeWidth: 2 }} />
      ))}
      {[Y0 + HH, Y0 + HH + RH].map((y) => (
        <line key={y} x1={X0} x2={X1} y1={y} y2={y} style={{ stroke: y === Y0 + HH ? C.inkSoft : C.line, strokeWidth: 2 }} />
      ))}
      <MathLabel tex="\times" x={HEAD_X} y={HEAD_Y} size={22} color={C.inkSoft} />

      {/* 위의 식 */}
      <Pieces from={TOP.n} to={TOP.l} m={mTop} y={TOP_Y} />

      {/* 이름 칸: 위의 식에서 내려온다 — (x − 3)은 세로로, (x − 4)는 가로로 */}
      <Fly tex="x" from={[TOP.n[1].cx, TOP_Y]} to={[HEAD_X, ROW[0]]} p={fly(0)} />
      <FlyPair from={[TOP.n[2], TOP.n[3]]} toA={HEAD_A.n} toB={HEAD_A.l} y0={TOP_Y} y1={ROW[1]} p={fly(1)} m={mHead} />
      <Fly tex="x" from={[TOP.n[6].cx, TOP_Y]} to={[COL[0], HEAD_Y]} p={fly(2)} />
      <FlyPair from={[TOP.n[7], TOP.n[8]]} toA={HEAD_B.n} toB={HEAD_B.l} y0={TOP_Y} y1={HEAD_Y} p={fly(3)} m={mHead} />

      {/* 칸: 가로·세로 이름이 모여 곱이 된다(다른 칸을 지날 때는 칸 사이 길로 돌아간다) */}
      {CELLS.map((k, i) => {
        const p = cell(i);
        if (p <= 0) return null;
        const go = clamp(p / 0.6, 0, 1);
        const swap = clamp((p - 0.6) / 0.4, 0, 1);
        const at: Pt = [COL[k.c], ROW[k.r]];
        const side = lerp(24, 0, swap);
        const bump = Math.sin(Math.PI * go);
        return (
          <g key={i}>
            {swap < 1 && (
              <>
                <MathLabel tex={ROW_TEX[k.r]} x={lerp(HEAD_X, at[0] - side, go)} y={at[1] - (k.c === 1 ? 26 : 0) * bump} size={S} opacity={1 - swap} />
                <MathLabel tex={COL_TEX[k.c]} x={at[0] + side * go + (k.r === 1 ? 36 : 0) * bump} y={lerp(HEAD_Y, at[1], go)} size={S} opacity={1 - swap} />
              </>
            )}
            <MathLabel tex={k.n} x={at[0]} y={at[1]} size={S} opacity={swap * (k.n === k.l ? 1 : 1 - mCell)} />
            {k.n !== k.l && mCell > 0 && <MathLabel tex={k.l} x={at[0]} y={at[1]} size={S} opacity={mCell} />}
          </g>
        );
      })}

      {/* 칸 → 아래 줄로 내려가는 사본 */}
      {CELLS.map((k, i) => {
        const p = down(i);
        if (p <= 0 || p >= 1) return null;
        const dst = k.res.map((j) => RES_A[j].cx);
        const end: Pt = [(dst[0] + dst[dst.length - 1]) / 2, RES_Y];
        const at: Pt = k.via
          ? bezier([COL[k.c], ROW[k.r]], k.via[0], k.via[1], end, p)
          : [lerp(COL[k.c], end[0], p) - k.arc * Math.sin(Math.PI * p), lerp(ROW[k.r], end[1], p)];
        return <MathLabel key={i} tex={k.n} x={at[0]} y={at[1]} size={S} opacity={clamp(p / 0.15, 0, 1) * (1 - seg(p, 0.75, 1))} />;
      })}

      {/* 아래 줄 */}
      {RES_A.map((pa, j) => {
        const arrive = j === 0 ? seg(t, T.collect + 0.2, T.collect + 0.5) : seg(down(CELLS.findIndex((k) => k.res.includes(j))), 0.75, 1);
        if (arrive <= 0) return null;
        const b = RES_B[SLOT_BC[j]];
        const c = RES_C[SLOT_BC[j]];
        const x = lerp(lerp(pa.cx, b.cx, merge), c.cx, moveOf(mRes));
        // − 4x는 − 3x 쪽으로 모이며 사라지고, 3x는 그 자리에서 7x가 된다
        if (j === 4 || j === 5) {
          const op = arrive * (1 - seg(merge, 0, 0.45));
          return op > 0 ? <MathLabel key={j} tex={pa.tex} x={x} y={RES_Y} size={S} color={pa.color} opacity={op} /> : null;
        }
        if (j === 3) {
          const to7 = seg(merge, 0.45, 0.75);
          return (
            <g key={j}>
              <MathLabel tex={pa.tex} x={x} y={RES_Y} size={S} color={pa.color} opacity={arrive * (1 - to7)} />
              {to7 > 0 && <MathLabel tex={b.tex} x={x} y={RES_Y} size={S} color={b.color} opacity={to7 * outOf(mRes)} />}
              {mRes > 0.6 && <MathLabel tex={c.tex} x={x} y={RES_Y} size={S} color={c.color} opacity={inOf(mRes)} />}
            </g>
          );
        }
        if (c.tex === pa.tex) return <MathLabel key={j} tex={pa.tex} x={x} y={RES_Y} size={S} color={pa.color} opacity={arrive} />;
        return (
          <g key={j}>
            <MathLabel tex={pa.tex} x={x} y={RES_Y} size={S} color={pa.color} opacity={arrive * outOf(mRes)} />
            {mRes > 0.6 && <MathLabel tex={c.tex} x={x} y={RES_Y} size={S} color={c.color} opacity={inOf(mRes)} />}
          </g>
        );
      })}

      {/* 7 = 3 + 4, 12 = 3 × 4 */}
      {hint > 0 && (
        <>
          <MathLabel tex="\textcolor{geometry}{3} + \textcolor{data}{4}" x={RES_B[3].cx - 7} y={RES_Y + 34} size={20} color={C.function} opacity={hint} />
          <MathLabel tex="\textcolor{geometry}{3} \times \textcolor{data}{4}" x={RES_B[5].cx} y={RES_Y + 34} size={20} color={C.algebra} opacity={hint} />
        </>
      )}

      {/* 마지막 장면: 합과 곱 */}
      <Brace from={[SUM_L, RES_Y + 14]} to={[SUM_L + SUM_W, RES_Y + 14]} depth={10} color={C.function} label="합" labelSize={20} opacity={hlSum} />
      <Brace
        from={[RES_C[5].cx - PROD_W / 2, RES_Y + 14]}
        to={[RES_C[5].cx + PROD_W / 2, RES_Y + 14]}
        depth={10}
        color={C.algebra}
        label="곱"
        labelSize={20}
        opacity={hlProd}
      />
    </g>
  );
}

/** 한 줄의 조각들: 숫자(from) → 문자(to)로 m만큼 바뀐다(자리도 함께 옮긴다) */
function Pieces({ from, to, m, y }: { from: Piece[]; to: Piece[]; m: number; y: number }) {
  return (
    <>
      {from.map((a, i) => {
        const b = to[i];
        const x = lerp(a.cx, b.cx, m);
        if (a.tex === b.tex) return <MathLabel key={i} tex={a.tex} x={x} y={y} size={S} color={a.color} />;
        return (
          <g key={i}>
            <MathLabel tex={a.tex} x={x} y={y} size={S} color={a.color} opacity={1 - m} />
            {m > 0 && <MathLabel tex={b.tex} x={x} y={y} size={S} color={b.color} opacity={m} />}
          </g>
        );
      })}
    </>
  );
}

/** 위의 식에서 이름 칸으로 내려오는 글자 하나 */
function Fly({ tex, from, to, p }: { tex: string; from: Pt; to: Pt; p: number }) {
  if (p <= 0) return null;
  return <MathLabel tex={tex} x={lerp(from[0], to[0], p)} y={lerp(from[1], to[1], p)} size={S} opacity={clamp(p / 0.15, 0, 1)} />;
}

/** −와 수 두 조각이 내려와 붙는다. 다 내려온 뒤에는 m만큼 문자(−α, −β)로 바뀐다 */
function FlyPair({
  from,
  toA,
  toB,
  y0,
  y1,
  p,
  m,
}: {
  from: [Piece, Piece];
  toA: Piece[];
  toB: Piece[];
  y0: number;
  y1: number;
  p: number;
  m: number;
}) {
  if (p <= 0) return null;
  const op = clamp(p / 0.15, 0, 1);
  return (
    <>
      {from.map((a, i) => {
        const y = lerp(y0, y1, p);
        const x = lerp(lerp(a.cx, toA[i].cx, p), toB[i].cx, m);
        if (toA[i].tex === toB[i].tex) return <MathLabel key={i} tex={a.tex} x={x} y={y} size={S} color={a.color} opacity={op} />;
        return (
          <g key={i}>
            <MathLabel tex={a.tex} x={x} y={y} size={S} color={a.color} opacity={op * (1 - m)} />
            {m > 0 && <MathLabel tex={toB[i].tex} x={x} y={y} size={S} color={toB[i].color} opacity={m} />}
          </g>
        );
      })}
    </>
  );
}
