/**
 * 고1 다항식의 나눗셈 — 타일로 쌓는 일과 세로셈은 같은 일.
 * x² + 5x + 7의 타일(보라 x² 1장, 파란 x 막대 5개, 주황 1 타일 7장)로 세로가 x + 2인 직사각형을 쌓는다.
 * 1) x² 타일은 가로 x인 줄에 들어간다(몫 x). 그 줄은 x² + 2x — 세로셈에서 빼면 3x + 7, 남은 타일과 같다.
 * 2) 남은 막대 3개로 가로 1인 줄 3개(몫 + 3). 그 줄들은 3x + 6 — 빼면 1.
 * 3) 막대가 없으니 1 타일로는 줄을 못 쌓는다: 몫 x + 3, 나머지 1, x² + 5x + 7 = (x + 2)(x + 3) + 1.
 * 색은 레슨 위젯(PolyTileAreaBoard)과 같게: x² 보라, x 파랑, 1 주황. 수 1 = 20, x = 64(1의 정수배가 아니게).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, alpha, ease, lerp, measureTex, mix, pts, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, first: 2.5, next: 7.5, stop: 12, see: 15, end: 18 };

export const meta: AnimMeta = {
  title: "x² + 5x + 7의 타일로 세로 x + 2인 직사각형을 쌓는 일과 세로셈은 같은 일이에요. 몫 x + 3, 나머지 1",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$x^2 + 5x + 7$의 타일로 세로가 $x + 2$인 직사각형을 쌓아요. 오른쪽은 같은 나눗셈의 세로셈이에요." },
    { at: T.first, caption: "$x^2$ 타일은 가로 $x$인 줄에 들어가요. 그 줄 $x^2 + 2x$를 빼면 $3x + 7$이 남아요." },
    { at: T.next, caption: "남은 막대 3개로 가로 1인 줄 3개를 쌓아요. 그 줄들 $3x + 6$을 빼면 1이 남아요." },
    { at: T.stop, caption: "막대가 없으면 1 타일로는 줄을 못 쌓아요. 그래서 몫은 $x + 3$, 나머지는 1이에요." },
    { at: T.see, caption: "세로셈의 한 단계는 줄을 쌓고 그만큼 빼는 일이에요. 더 못 쌓으면 멈춰요." },
  ],
  still: T.end,
};

/* ───── 타일 자리 ───── */

const U = 20; // 수 1
const X = 64; // x
const RX = 70; // 직사각형 왼쪽
const RY = 46; // 직사각형 위
const XM = RX + X; // 가로 x 줄과 가로 1 줄들의 경계
const YM = RY + X; // x 줄과 1 줄들의 경계(세로)
const RR = XM + 3 * U; // 직사각형 오른쪽 끝
const RB = YM + 2 * U; // 직사각형 아래 끝
const GX = RR + 8; // 못 채운 줄(점선)의 왼쪽
const PILE_Y = 236; // 쌓기 전 타일 더미의 가운데 높이

const SQ = C.algebra;
const BAR = C.function;
const ONE = C.gold;

type Kind = "sq" | "bar" | "one";
/** 가운데와 돌린 각(도, 시계 방향) */
type Pose = { x: number; y: number; r: number };
const DIMS: Record<Kind, [number, number]> = { sq: [X, X], bar: [U, X], one: [U, U] };
const COLOR: Record<Kind, string> = { sq: SQ, bar: BAR, one: ONE };
const TEX: Record<Kind, string> = { sq: "x^2", bar: "x", one: "1" };

interface Piece {
  kind: Kind;
  pile: Pose;
  home: Pose;
  /** 옮기는 진행도(0 → 1) */
  move: (t: number) => number;
}

const SQ_PIECE: Piece = {
  kind: "sq",
  pile: { x: 18 + X / 2, y: PILE_Y, r: 0 },
  home: { x: RX + X / 2, y: RY + X / 2, r: 0 },
  move: (t) => seg(t, T.first + 0.6, T.first + 1.5),
};

/** 막대 5개: 0·1은 가로 x 줄의 아래 두 칸(눕혀서), 2·3·4는 가로 1 줄들의 위 칸 */
const BAR_PIECES: Piece[] = [0, 1, 2, 3, 4].map((k) => {
  const pile: Pose = { x: 104 + 24 * k, y: PILE_Y, r: 0 };
  if (k < 2)
    return {
      kind: "bar",
      pile,
      home: { x: RX + X / 2, y: YM + U / 2 + k * U, r: 90 },
      move: (t: number) => stagger(t, T.first + 0.9, 0.3, 1.0, k),
    };
  const m = k - 2;
  return {
    kind: "bar",
    pile,
    home: { x: XM + U / 2 + m * U, y: RY + X / 2, r: 0 },
    move: (t: number) => stagger(t, T.next + 0.6, 0.7, 0.8, m),
  };
});

/** 1 타일 7장: 0~5는 가로 1 줄들의 아래 두 칸, 6은 남는다 */
const ONE_PILE: Pt[] = [
  [232, PILE_Y - 12],
  [256, PILE_Y - 12],
  [280, PILE_Y - 12],
  [304, PILE_Y - 12],
  [232, PILE_Y + 14],
  [256, PILE_Y + 14],
  [280, PILE_Y + 14],
];
const ONE_PIECES: Piece[] = ONE_PILE.map(([x, y], k) => {
  const pile: Pose = { x, y, r: 0 };
  if (k === 6)
    return {
      kind: "one",
      pile,
      home: { x: GX + U / 2, y: YM + U / 2 + U, r: 0 },
      move: (t: number) => seg(t, T.stop + 0.5, T.stop + 1.3),
    };
  const m = Math.floor(k / 2);
  const j = k % 2;
  return {
    kind: "one",
    pile,
    home: { x: XM + U / 2 + m * U, y: YM + U / 2 + j * U, r: 0 },
    move: (t: number) => stagger(t, T.next + 0.95 + 0.12 * j, 0.7, 0.7, m),
  };
});

const PIECES: Piece[] = [SQ_PIECE, ...BAR_PIECES, ...ONE_PIECES];

function corners(p: Pose, kind: Kind): Pt[] {
  const [w, h] = DIMS[kind];
  const a = (p.r * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]): Pt => [p.x + x * c - y * s, p.y + x * s + y * c]);
}

const mixPose = (a: Pose, b: Pose, p: number): Pose => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), r: lerp(a.r, b.r, p) });

/* ───── 세로셈 자리 ───── */

const S = 22; // 세로셈 글자 크기
const COL2 = 344; // x² 칸의 오른쪽 끝
const COL1 = 396; // x 칸의 오른쪽 끝
const COL0 = 440; // 상수 칸의 오른쪽 끝
const BX = 316; // 나눗셈 괄호
const ROW = { quot: 30, over: 48, div: 68, p1: 96, r1: 110, d1: 126, p2: 152, r2: 166, d2: 182 };

const tx2 = (c: string) => `\\textcolor{algebra}{${c}}`;
const tx1 = (c: string) => `\\textcolor{function}{${c}}`;
const tx0 = (c: string) => `\\textcolor{gold}{${c}}`;
const plus = (body: string) => `+\\:${body}`;

/** 세로셈 한 줄: 칸마다 오른쪽 끝을 맞춘다 */
type Row = { y: number; cells: [number, string][] };
const DIVIDEND: Row = { y: ROW.div, cells: [[COL2, tx2("x^2")], [COL1, plus(tx1("5x"))], [COL0, plus(tx0("7"))]] };
const QUOTIENT: Row[] = [
  { y: ROW.quot, cells: [[COL1, tx1("x")]] },
  { y: ROW.quot, cells: [[COL0, plus(tx0("3"))]] },
];
const P1: Row = { y: ROW.p1, cells: [[COL2, tx2("x^2")], [COL1, plus(tx1("2x"))]] };
const D1: Row = { y: ROW.d1, cells: [[COL1, tx1("3x")], [COL0, plus(tx0("7"))]] };
const P2: Row = { y: ROW.p2, cells: [[COL1, tx1("3x")], [COL0, plus(tx0("6"))]] };
const D2: Row = { y: ROW.d2, cells: [[COL0, tx0("1")]] };

const W_X2 = measureTex("x^2", S).width;
const W_3X = measureTex("3x", S).width;
const DIVISOR = `${tx1("x")} + ${tx0("2")}`;

/** 강조 상자(빼는 줄)와 직사각형의 줄 묶음 */
const BOX1 = { x: COL2 - W_X2 - 8, y: ROW.p1 - 15, w: COL1 - COL2 + W_X2 + 16, h: 28 };
const BOX2 = { x: COL1 - W_3X - 8, y: ROW.p2 - 15, w: COL0 - COL1 + W_3X + 16, h: 28 };

/** 남은 타일을 읽어 주는 자리 */
const LEFT_X = 400;
const LEFT_LABEL_Y = 214;
const LEFT_TEX_Y = 244;
const LEFTS = [`${tx2("x^2")} + ${tx1("5x")} + ${tx0("7")}`, `${tx1("3x")} + ${tx0("7")}`, tx0("1")];

/** 끝의 등식 */
const EQ_Y = 238;

function RowTex({ row, show }: { row: Row; show: number }) {
  return (
    <Fade show={show}>
      {row.cells.map(([x, tex], i) => (
        <MathLabel key={i} tex={tex} x={x} y={row.y} size={S} anchor="end" />
      ))}
    </Fade>
  );
}

export default function H1LongDivisionTiles({ t }: AnimProps) {
  // 2. 가로 x 줄
  const guide1 = seg(t, T.first + 0.1, T.first + 0.5, ease.out) * (1 - seg(t, T.first + 1.4, T.first + 1.8));
  const quot1 = seg(t, T.first + 0.1, T.first + 0.5, ease.out);
  const p1 = seg(t, T.first + 2.3, T.first + 2.8, ease.out);
  const r1 = seg(t, T.first + 3.0, T.first + 3.4);
  const d1 = seg(t, T.first + 3.4, T.first + 3.9, ease.out);
  // 3. 가로 1 줄 셋
  const guide2 = seg(t, T.next + 0.2, T.next + 0.6, ease.out) * (1 - seg(t, T.next + 3.2, T.next + 3.6));
  const quot2 = seg(t, T.next + 0.2, T.next + 0.6, ease.out);
  const p2 = seg(t, T.next + 3.0, T.next + 3.5, ease.out);
  const r2 = seg(t, T.next + 3.5, T.next + 3.8);
  const d2 = seg(t, T.next + 3.8, T.next + 4.2, ease.out);
  // 강조: 빼는 줄 ↔ 직사각형의 그 줄 묶음
  const pair1 =
    seg(t, T.first + 2.3, T.first + 2.8, ease.out) * (1 - seg(t, T.next + 0.1, T.next + 0.5)) +
    seg(t, T.see + 0.2, T.see + 0.6, ease.out) * (1 - seg(t, T.see + 1.3, T.see + 1.7));
  const pair2 =
    seg(t, T.next + 3.0, T.next + 3.5, ease.out) * (1 - seg(t, T.stop + 0.1, T.stop + 0.5)) +
    seg(t, T.see + 1.6, T.see + 2.0, ease.out) * (1 - seg(t, T.see + 2.4, T.see + 2.7));
  // 4. 멈춤
  const ghost = seg(t, T.stop + 0.2, T.stop + 0.6, ease.out);
  const restLabel = seg(t, T.stop + 1.3, T.stop + 1.7, ease.out);
  const eq = seg(t, T.stop + 1.9, T.stop + 2.5, ease.out);
  // 남은 타일 읽기: 처음 → 3x + 7 → 1 → (다 옮기면) 없음
  const leftK = [1 - d1, d1 * (1 - d2), d2 * (1 - seg(t, T.stop + 0.3, T.stop + 0.7))];
  const leftLabel = 1 - seg(t, T.stop + 0.3, T.stop + 0.7);

  const drawn = PIECES.map((pc, i) => {
    const p = pc.move(t);
    const pose = mixPose(pc.pile, pc.home, p);
    return { pc, pose, lift: Math.sin(Math.PI * p), i };
  });
  // 들어 올린 조각이 위에 오게
  const order = [...drawn].sort((a, b) => a.lift - b.lift || a.i - b.i);

  return (
    <g>
      {/* 세로(나누는 식)는 처음부터 정해져 있다 */}
      <line x1={RX} x2={RX} y1={RY} y2={RB} strokeDasharray="5 5" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
      <Brace from={[RX - 8, RY]} to={[RX - 8, YM]} depth={10} tex={tx1("x")} labelSize={22} />
      <Brace from={[RX - 8, YM]} to={[RX - 8, RB]} depth={8} tex={tx0("2")} labelSize={22} />

      {/* 쌓을 자리 안내(점선) */}
      <Fade show={guide1}>
        <rect x={RX} y={RY} width={X} height={X + 2 * U} strokeDasharray="5 4" style={{ fill: alpha(C.inkFaint, 0.08), stroke: C.inkSoft, strokeWidth: 2 }} />
      </Fade>
      <Fade show={guide2}>
        {[0, 1, 2].map((m) => (
          <rect key={m} x={XM + m * U} y={RY} width={U} height={X + 2 * U} strokeDasharray="5 4" style={{ fill: alpha(C.inkFaint, 0.08), stroke: C.inkSoft, strokeWidth: 2 }} />
        ))}
      </Fade>

      {/* 못 채우는 줄 */}
      <Fade show={ghost}>
        <rect x={GX} y={RY} width={U} height={X} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 2 }} />
        <rect x={GX} y={YM} width={U} height={U} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 2 }} />
        <rect x={GX} y={YM + U} width={U} height={U} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 2 }} />
        <MathLabel tex="x" x={GX + U / 2} y={RY + X / 2} size={18} color={C.inkFaint} />
      </Fade>

      {/* 조각 */}
      {order.map(({ pc, pose, lift, i }) => {
        const c = COLOR[pc.kind];
        const poly = corners(pose, pc.kind);
        return (
          <g key={i}>
            {lift > 0.02 && <polygon points={pts(poly.map(([x, y]): Pt => [x + 4 * lift, y + 5 * lift]))} style={{ fill: alpha(C.ink, 0.14 * lift) }} />}
            <polygon points={pts(poly)} style={{ fill: mix(C.surface, c, 0.24), stroke: c, strokeWidth: 2, strokeLinejoin: "round" }} />
            <MathLabel tex={TEX[pc.kind]} x={pose.x} y={pose.y} size={pc.kind === "sq" ? 24 : 18} color={c} />
          </g>
        );
      })}

      {/* 줄 묶음 강조 */}
      <Fade show={pair1}>
        <rect x={RX - 3} y={RY - 3} width={X + 6} height={X + 2 * U + 6} rx={4} style={{ fill: "none", stroke: C.brand, strokeWidth: 3 }} />
        <rect x={BOX1.x} y={BOX1.y} width={BOX1.w} height={BOX1.h} rx={8} style={{ fill: alpha(C.brand, 0.1), stroke: C.brand, strokeWidth: 2 }} />
      </Fade>
      <Fade show={pair2}>
        <rect x={XM - 3} y={RY - 3} width={3 * U + 6} height={X + 2 * U + 6} rx={4} style={{ fill: "none", stroke: C.data, strokeWidth: 3 }} />
        <rect x={BOX2.x} y={BOX2.y} width={BOX2.w} height={BOX2.h} rx={8} style={{ fill: alpha(C.data, 0.1), stroke: C.data, strokeWidth: 2 }} />
      </Fade>

      {/* 가로(몫) */}
      <Fade show={quot1}>
        <Brace from={[RX, RB + 6]} to={[XM, RB + 6]} depth={10} tex={tx1("x")} labelSize={22} />
      </Fade>
      <Fade show={quot2}>
        <Brace from={[XM, RB + 6]} to={[RR, RB + 6]} depth={10} tex={tx0("3")} labelSize={22} />
      </Fade>
      <Fade show={restLabel}>
        <Label x={GX + U + 8} y={YM + 1.5 * U} size={18} color={C.gold} weight="bold" anchor="start">
          나머지
        </Label>
      </Fade>

      {/* 세로셈 */}
      <MathLabel tex={DIVISOR} x={BX - 8} y={ROW.div} size={S} anchor="end" />
      <path
        d={`M${BX} ${ROW.over}Q${BX + 9} ${(ROW.over + ROW.div + 16) / 2} ${BX} ${ROW.div + 16}`}
        strokeLinecap="round"
        style={{ fill: "none", stroke: C.ink, strokeWidth: 2 }}
      />
      <line x1={BX} x2={COL0 + 8} y1={ROW.over} y2={ROW.over} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2 }} />
      <RowTex row={DIVIDEND} show={1} />
      <RowTex row={QUOTIENT[0]} show={quot1} />
      <RowTex row={QUOTIENT[1]} show={quot2} />
      <RowTex row={P1} show={p1} />
      <line x1={COL2 - W_X2 - 4} x2={lerp(COL2 - W_X2 - 4, COL1 + 4, r1)} y1={ROW.r1} y2={ROW.r1} opacity={r1 > 0 ? 1 : 0} style={{ stroke: C.ink, strokeWidth: 2 }} />
      <RowTex row={D1} show={d1} />
      <RowTex row={P2} show={p2} />
      <line x1={COL1 - W_3X - 4} x2={lerp(COL1 - W_3X - 4, COL0 + 4, r2)} y1={ROW.r2} y2={ROW.r2} opacity={r2 > 0 ? 1 : 0} style={{ stroke: C.ink, strokeWidth: 2 }} />
      <RowTex row={D2} show={d2} />

      {/* 남은 타일 */}
      <Fade show={leftLabel}>
        <Label x={LEFT_X} y={LEFT_LABEL_Y} size={18} color={C.inkSoft}>
          남은 타일
        </Label>
      </Fade>
      {LEFTS.map((tex, k) => (
        <Fade key={k} show={leftK[k]}>
          <MathLabel tex={tex} x={LEFT_X} y={LEFT_TEX_Y} size={S} />
        </Fade>
      ))}

      {/* 끝의 등식 */}
      <Fade show={eq}>
        <MathLabel tex={`${tx2("x^2")} + ${tx1("5x")} + ${tx0("7")} = (x + 2)(x + 3) + ${tx0("1")}`} x={240} y={EQ_Y} size={24} />
      </Fade>
    </g>
  );
}
