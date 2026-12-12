/**
 * 고2 Σk² — 정사각형 탑 세 벌로 직사각형 채우기(n = 3).
 * 탑 한 벌 = 1×1, 2×2, 3×3 정사각형을 위에서부터 쌓은 것(블록 1 + 4 + 9 = 14개).
 * 파란 탑은 그대로, 회색 탑은 좌우로 뒤집어 오른쪽 끝에 맞추면 가운데에 계단 모양 빈 곳(5, 3, 3, 1, 1, 1칸)이 남는다.
 * 보라 탑의 정사각형을 ㄱ자(홀수 개: 9 = 5 + 3 + 1, 4 = 3 + 1, 1 = 1)로 풀어 한 줄로 펴면 그 빈 곳을 꼭 채운다.
 * 가로 2n + 1 = 7칸, 세로 1 + 2 + 3 = 6칸 → 3S = 42, S = 14.
 * 색은 위젯 H2SeqSigmaStack의 '세 벌로 직사각형 만들기'와 같다(파랑 · 회색 점선 · 보라 띠).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, MathLabel, Panel, lerp, mix, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, flip: 3.5, unroll: 7, fill: 12.5, result: 16, end: 19.5 };

export const meta: AnimMeta = {
  title: "1² + 2² + 3²의 정사각형 탑 세 벌을 뒤집고 ㄱ자로 풀어 7 × 6 직사각형을 채우는 제곱의 합",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$S = 1^2 + 2^2 + 3^2$을 정사각형 탑으로 쌓았어요. 같은 탑을 세 벌 준비해요." },
    { at: T.flip, caption: "회색 탑을 좌우로 뒤집어 오른쪽 끝에 맞춰요. 가운데에 계단 모양 빈 곳이 생겨요." },
    { at: T.unroll, caption: "보라 탑의 정사각형을 ㄱ자로 풀어 한 줄로 펴요. $9 = 5 + 3 + 1$, $4 = 3 + 1$이에요." },
    { at: T.fill, caption: "세 벌이 빈틈없이 직사각형을 채웠어요. 가로는 $7$칸, 세로는 $1 + 2 + 3 = 6$칸이에요." },
    { at: T.result, caption: "직사각형이 $7 \\times 6 = 42$칸이니 $3S = 42$, $S = 14$예요. 한 벌은 언제나 직사각형의 $\\frac{1}{3}$이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const N = 3;
const S = 30; // 블록 한 칸
const X0 = 34;
const Y0 = 60;
const W = 2 * N + 1; // 7
const H = (N * (N + 1)) / 2; // 6
const PURPLE_COL = W + 1; // 보라 탑이 처음 놓인 열
const GRAY_COL0 = N + 1; // 회색 탑이 처음 놓인 열(왼쪽 맞춤)

const cx = (col: number) => X0 + col * S;
const cy = (row: number) => Y0 + row * S;
const rowOf = (k: number) => (k * (k - 1)) / 2; // k×k 정사각형이 시작하는 줄

const BLUE_FILL = mix(C.function, C.paper, 0.72);
const GRAY_FILL = C.sunken;
const PURPLE_FILL = mix(C.algebra, C.paper, 0.68);
const PURPLE_FILL_2 = mix(C.algebra, C.paper, 0.5);

function Cell({ x, y, fill, stroke }: { x: number; y: number; fill: string; stroke: string }) {
  return <rect x={r2(x)} y={r2(y)} width={S} height={S} style={{ fill, stroke, strokeWidth: 1, strokeOpacity: 0.55 }} />;
}

/** k×k 정사각형(위왼쪽 꼭짓점 칸 좌표) */
function Square({ col, row, k, fill, stroke, dashed }: { col: number; row: number; k: number; fill: string; stroke: string; dashed?: boolean }) {
  const cells = [];
  for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) cells.push(<Cell key={`${r}-${c}`} x={cx(col + c)} y={cy(row + r)} fill={fill} stroke={stroke} />);
  return (
    <g>
      {cells}
      <rect x={r2(cx(col))} y={r2(cy(row))} width={k * S} height={k * S} strokeDasharray={dashed ? "5 4" : undefined} style={{ fill: "none", stroke, strokeWidth: 2 }} />
    </g>
  );
}

/** 보라 ㄱ자: 정사각형 k의 j번째 ㄱ자(max(r, c) = j − 1인 칸들)를 빈 곳 R번째 줄로 */
const GNOMONS: { k: number; j: number; row: number }[] = [
  { k: 3, j: 3, row: 0 },
  { k: 3, j: 2, row: 1 },
  { k: 2, j: 2, row: 2 },
  { k: 3, j: 1, row: 3 },
  { k: 2, j: 1, row: 4 },
  { k: 1, j: 1, row: 5 },
];
/** 빈 곳 R번째 줄이 시작하는 열: 띠 b(1부터)의 가운데는 b열부터 */
const slotCol = (row: number) => (row < 1 ? 1 : row < 3 ? 2 : 3);

/** ㄱ자 칸을 한쪽 끝부터 차례로: 아랫줄 왼쪽→오른쪽, 오른쪽 기둥 아래→위 */
function gnomonCells(j: number): [number, number][] {
  const out: [number, number][] = [];
  for (let c = 0; c < j; c++) out.push([j - 1, c]);
  for (let r = j - 2; r >= 0; r--) out.push([r, j - 1]);
  return out;
}

export default function H2SigmaSquaresTriple({ t }: AnimProps) {
  const appear = (i: number) => stagger(t, 0.5, 0.8, 0.7, i);
  const flip = (k: number) => stagger(t, 3.8, 0.5, 1.4, N - k); // 작은 정사각형부터
  const hole = seg(t, 5.9, 6.5);
  const purpleNums = 1 - seg(t, 7.1, 7.5);
  const split = seg(t, 7.3, 7.8);
  // ㄱ자 하나씩: 제자리에서 한 줄로 편 뒤(0.45초) 빈 곳으로 민다(0.75초)
  const straighten = (i: number) => stagger(t, 7.9, 0.62, 0.45, i);
  const move = (i: number) => stagger(t, 8.35, 0.62, 0.75, i);
  const towerLabels = 1 - seg(t, 12.6, 12.9);
  const outline = seg(t, 12.7, 13.2);
  const braceW = seg(t, 13.2, 13.7);
  const braceH = seg(t, 14.0, 14.5);
  const res1 = seg(t, 16.2, 16.7);
  const res2 = seg(t, 16.9, 17.4);

  return (
    <g>
      <MathLabel tex="S = 1^2 + 2^2 + 3^2" x={X0} y={34} size={22} anchor="start" valign="middle" />

      {/* 빈 곳(채울 자리) */}
      <Fade show={hole * (1 - outline)}>
        <rect x={cx(0)} y={cy(0)} width={W * S} height={H * S} strokeDasharray="5 5" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.6 }} />
      </Fade>

      {/* 파란 탑 */}
      {[1, 2, 3].map((k) => (
        <Square key={k} col={0} row={rowOf(k)} k={k} fill={BLUE_FILL} stroke={C.function} />
      ))}

      {/* 회색 탑: 왼쪽 맞춤 → 좌우로 뒤집어 오른쪽 맞춤 */}
      <Fade show={appear(0)}>
        {[1, 2, 3].map((k) => (
          <Square key={k} col={lerp(GRAY_COL0, W - k, flip(k))} row={rowOf(k)} k={k} fill={GRAY_FILL} stroke={C.inkSoft} dashed />
        ))}
      </Fade>

      {/* 보라 탑: 정사각형 → ㄱ자 → 한 줄 */}
      <Fade show={appear(1)}>
        {GNOMONS.map((g, i) => {
          const p = move(i);
          const fill = g.j % 2 === 1 ? PURPLE_FILL : mix(PURPLE_FILL, PURPLE_FILL_2, split);
          const q = straighten(i);
          const srcRow = rowOf(g.k) + g.j - 1; // ㄱ자의 아랫줄
          return gnomonCells(g.j).map(([r, c], m) => {
            const x0 = lerp(cx(PURPLE_COL + c), cx(PURPLE_COL + m), q);
            const y0 = lerp(cy(rowOf(g.k) + r), cy(srcRow), q);
            const x = lerp(x0, cx(slotCol(g.row) + m), p);
            const y = lerp(y0, cy(g.row), p);
            return <Cell key={`${i}-${m}`} x={x} y={y} fill={fill} stroke={C.algebra} />;
          });
        })}
        {[1, 2, 3].map((k) => (
          <rect key={k} x={cx(PURPLE_COL)} y={cy(rowOf(k))} width={k * S} height={k * S} opacity={1 - split} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2 }} />
        ))}
        {/* 자리 잡은 띠의 테두리 */}
        {GNOMONS.map((g, i) => {
          const len = 2 * g.j - 1;
          return (
            <rect key={i} x={cx(slotCol(g.row))} y={cy(g.row)} width={len * S} height={S} opacity={seg(move(i), 0.85, 1)} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2 }} />
          );
        })}
      </Fade>

      {/* 정사각형 안의 수 */}
      {[1, 2, 3].map((k) => (
        <g key={k}>
          <MathLabel tex={`${k * k}`} x={cx(0) + (k * S) / 2} y={cy(rowOf(k)) + (k * S) / 2} size={18} color={C.ink} opacity={towerLabels} />
          <MathLabel tex={`${k * k}`} x={cx(PURPLE_COL) + (k * S) / 2} y={cy(rowOf(k)) + (k * S) / 2} size={18} color={C.ink} opacity={appear(1) * purpleNums} />
        </g>
      ))}

      {/* 탑 이름 */}
      <MathLabel tex="S" x={cx(1.5)} y={cy(H) + 20} size={20} color={C.function} opacity={towerLabels} />
      <MathLabel tex="S" x={cx(GRAY_COL0 + 1.5)} y={cy(H) + 20} size={20} color={C.inkSoft} opacity={appear(0) * towerLabels} />
      <MathLabel tex="S" x={cx(PURPLE_COL + 1.5)} y={cy(H) + 20} size={20} color={C.algebra} opacity={appear(1) * (1 - seg(t, 7.1, 7.5))} />

      {/* 직사각형 */}
      <Fade show={outline}>
        <rect x={cx(0) - 2} y={cy(0) - 2} width={W * S + 4} height={H * S + 4} style={{ fill: "none", stroke: C.brand, strokeWidth: 2.5 }} />
      </Fade>
      <Fade show={braceW}>
        <Brace from={[cx(0), cy(H) + 8]} to={[cx(W), cy(H) + 8]} depth={12} color={C.brand} width={2} tex="2 \times 3 + 1 = 7" labelColor={C.ink} />
      </Fade>
      <Fade show={braceH}>
        <Brace from={[cx(W) + 8, cy(H)]} to={[cx(W) + 8, cy(0)]} depth={12} color={C.brand} width={2} tex="1 + 2 + 3 = 6" labelColor={C.ink} />
      </Fade>

      {/* 결과 */}
      <Fade show={res1}>
        <Panel x={280} y={188} w={186} h={96} />
        <MathLabel tex="3S = 7 \times 6 = 42" x={373} y={216} size={22} />
      </Fade>
      <Fade show={res2}>
        <MathLabel tex="S = 14" x={373} y={258} size={26} color={C.function} />
      </Fade>
    </g>
  );
}
