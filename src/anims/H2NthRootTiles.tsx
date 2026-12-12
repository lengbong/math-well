/**
 * 고2 거듭제곱근 — 줄을 똑같이 n묶음으로 나눈 한 묶음(split-groups).
 * 64 = 2 타일 6장. 두 묶음이면 한 묶음 8(8 × 8 = 64 — 넓이 64인 정사각형의 한 변),
 * 세 묶음이면 한 묶음 4(4 × 4 × 4 = 64 — 부피 64인 정육면체의 한 변), 여섯 묶음이면 한 묶음 2.
 * 묶음은 모두 같아서 묶음끼리 곱하면 다시 64다. 그래서 한 묶음은 묶음 수만큼 곱해 64가 되는 수, 64의 n제곱근.
 * 색은 위젯(H2ExpLogTiles)과 같게: 타일 = 주황, 첫째 묶음(한 묶음) = 초록. 정사각형·정육면체의 한 변도 초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, lerp, mix, pts, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { row: 0, two: 2.5, three: 7.5, six: 12.5, end: 17.5 };

export const meta: AnimMeta = {
  title: "64를 똑같이 두 묶음, 세 묶음, 여섯 묶음으로 나누면 한 묶음은 8, 4, 2 — 64의 n제곱근",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.row, caption: "64는 $2$ 타일 6장을 곱한 줄이에요. 부피가 $64$인 정육면체의 한 변은 얼마일까요?" },
    { at: T.two, caption: "두 묶음으로 나누면 한 묶음은 $8$. $8 \\times 8 = 64$, 넓이가 $64$인 정사각형의 한 변이에요." },
    { at: T.three, caption: "세 묶음이면 한 묶음은 $4$. $4 \\times 4 \\times 4 = 64$, 부피가 $64$인 정육면체의 한 변이에요." },
    { at: T.six, caption: "여섯 묶음이면 $2$. 한 묶음은 묶음 수만큼 곱해서 $64$가 되는 수, **64의 n제곱근**이에요." },
  ],
  still: T.end,
};

/* ───── 타일 줄 ───── */

const TILE = 32;
const GAP_IN = 8; // 한 묶음 안의 타일 사이
const GAP_OUT = 34; // 묶음 사이(× 자리)
const PAD = 5; // 묶음 상자의 여백
const ROW_X = 88;
const ROW_Y = 44; // 타일 위쪽
const ROW_CY = ROW_Y + TILE / 2;
const VALUE_Y = 106; // 묶음 값 줄
const MOVE = 0.7; // 타일을 다시 묶는 시간

/** 묶음 수 g일 때 i번째 타일의 왼쪽 x */
const tileX = (i: number, g: number) => {
  const per = 6 / g;
  return ROW_X + i * (TILE + GAP_IN) + Math.floor(i / per) * (GAP_OUT - GAP_IN);
};

type Stage = { g: number; value: number; move: number; out?: number };
/** 묶음 수가 바뀌는 차례. move = 타일을 옮기기 시작, out = 상자·값을 치우기 시작 */
const STAGES: Stage[] = [
  { g: 2, value: 8, move: 2.7, out: 7.55 },
  { g: 3, value: 4, move: 7.8, out: 12.55 },
  { g: 6, value: 2, move: 12.8 },
];

function Tile({ x }: { x: number }) {
  return (
    <g>
      <rect x={r2(x)} y={ROW_Y} width={TILE} height={TILE} rx={6} style={{ fill: C.numberSoft, stroke: C.number, strokeWidth: 2 }} />
      <MathLabel tex="2" x={x + TILE / 2} y={ROW_CY} size={20} valign="middle" color={C.number} halo={false} />
    </g>
  );
}

/** 묶음 상자와 그 아래 값(묶음끼리 ×로 잇는다) */
function Groups({ stage, t }: { stage: Stage; t: number }) {
  const per = 6 / stage.g;
  const boxes = seg(t, stage.move + MOVE, stage.move + MOVE + 0.3);
  const gone = stage.out == null ? 0 : seg(t, stage.out, stage.out + 0.25);
  if (boxes <= 0 || gone >= 1) return null;
  const items = Array.from({ length: stage.g }, (_, j) => {
    const left = tileX(j * per, stage.g) - PAD;
    const right = tileX(j * per + per - 1, stage.g) + TILE + PAD;
    return { left, right, cx: (left + right) / 2 };
  });
  return (
    <Fade show={boxes * (1 - gone)}>
      {items.map((b, j) => (
        <rect
          key={j}
          x={r2(b.left)}
          y={ROW_Y - PAD}
          width={r2(b.right - b.left)}
          height={TILE + 2 * PAD}
          rx={10}
          style={{ fill: j === 0 ? C.goodSoft : "none", stroke: j === 0 ? C.good : C.inkFaint, strokeWidth: j === 0 ? 2.5 : 1.8 }}
        />
      ))}
      {items.map((b, j) => {
        const p = stagger(t, stage.move + MOVE + 0.3, 0.07, 0.3, 2 * j);
        const q = j > 0 ? stagger(t, stage.move + MOVE + 0.3, 0.07, 0.3, 2 * j - 1) : 0;
        return (
          <g key={j}>
            <MathLabel tex={String(stage.value)} x={b.cx} y={VALUE_Y} size={24} valign="middle" color={j === 0 ? C.good : C.inkSoft} opacity={p} />
            {j > 0 && <MathLabel tex="\times" x={(items[j - 1].right + b.left) / 2} y={VALUE_Y} size={22} valign="middle" color={C.inkSoft} opacity={q} />}
          </g>
        );
      })}
    </Fade>
  );
}

/* ───── 정사각형(8 × 8) ───── */

const SQ = { left: 58, top: 134, cell: 17 };
const SQ_SIDE = 8 * SQ.cell;

function Square({ t }: { t: number }) {
  const show = seg(t, 4.2, 4.4) * (1 - seg(t, 7.55, 7.8));
  if (show <= 0) return null;
  const width = SQ_SIDE * seg(t, 4.3, 4.9, ease.out); // 첫 줄 8칸
  const rows = 1 + 7 * seg(t, 5.0, 6.0, ease.inOut); // 줄이 8개까지
  const h = rows * SQ.cell;
  const sides = seg(t, 6.0, 6.3);
  return (
    <Fade show={show}>
      <rect x={SQ.left} y={SQ.top} width={r2(width)} height={r2(h)} style={{ fill: C.goodSoft, stroke: "none" }} />
      {Array.from({ length: 7 }, (_, k) => {
        const x = SQ.left + (k + 1) * SQ.cell;
        return x < SQ.left + width - 1 ? <line key={`v${k}`} x1={x} x2={x} y1={SQ.top} y2={r2(SQ.top + h)} style={{ stroke: alpha(C.good, 0.5), strokeWidth: 1.2 }} /> : null;
      })}
      {Array.from({ length: 7 }, (_, k) => {
        const y = SQ.top + (k + 1) * SQ.cell;
        return y < SQ.top + h - 0.5 ? <line key={`h${k}`} x1={SQ.left} x2={r2(SQ.left + width)} y1={y} y2={y} style={{ stroke: alpha(C.good, 0.5), strokeWidth: 1.2 }} /> : null;
      })}
      <rect x={SQ.left} y={SQ.top} width={r2(width)} height={r2(h)} style={{ fill: "none", stroke: C.good, strokeWidth: 2.5 }} />
      <Fade show={sides}>
        <MathLabel tex="8" x={SQ.left - 12} y={SQ.top + SQ_SIDE / 2} size={24} anchor="end" valign="middle" color={C.good} />
        <MathLabel tex="8" x={SQ.left + SQ_SIDE / 2} y={SQ.top + SQ_SIDE + 16} size={24} valign="middle" color={C.good} />
      </Fade>
    </Fade>
  );
}

/* ───── 정육면체(4 × 4 × 4) ───── */

const CU = { left: 60, top: 166, cell: 26, dx: 9, dy: -6.5 };
const CU_SIDE = 4 * CU.cell;
const CU_RIGHT = CU.left + CU_SIDE;
const CU_BOTTOM = CU.top + CU_SIDE;

function Cube({ t }: { t: number }) {
  const show = seg(t, 9.3, 9.7) * (1 - seg(t, 12.55, 12.8));
  if (show <= 0) return null;
  const depth = 4 * seg(t, 9.9, 11.1, ease.inOut); // 앞면 한 판(4 × 4)을 뒤로 4칸
  const D: Pt = [CU.dx * depth, CU.dy * depth];
  const at = (x: number, y: number, k: number): Pt => [x + CU.dx * k, y + CU.dy * k];
  const top: Pt[] = [[CU.left, CU.top], [CU_RIGHT, CU.top], [CU_RIGHT + D[0], CU.top + D[1]], [CU.left + D[0], CU.top + D[1]]];
  const side: Pt[] = [[CU_RIGHT, CU.top], [CU_RIGHT + D[0], CU.top + D[1]], [CU_RIGHT + D[0], CU_BOTTOM + D[1]], [CU_RIGHT, CU_BOTTOM]];
  const grid = alpha(C.good, 0.5);
  const layers = Array.from({ length: 3 }, (_, k) => k + 1).filter((k) => k < depth - 0.05);
  const labels = seg(t, 11.1, 11.4);
  return (
    <Fade show={show}>
      {depth > 0.05 && (
        <g>
          <polygon points={pts(top)} strokeLinejoin="round" style={{ fill: mix(C.goodSoft, C.paper, 0.45), stroke: C.good, strokeWidth: 2.5 }} />
          <polygon points={pts(side)} strokeLinejoin="round" style={{ fill: mix(C.goodSoft, C.good, 0.22), stroke: C.good, strokeWidth: 2.5 }} />
          {[1, 2, 3].map((j) => (
            <g key={j}>
              {/* 윗면·옆면에서 뒤로 가는 선 */}
              <line x1={CU.left + j * CU.cell} y1={CU.top} x2={r2(CU.left + j * CU.cell + D[0])} y2={r2(CU.top + D[1])} style={{ stroke: grid, strokeWidth: 1.2 }} />
              <line x1={CU_RIGHT} y1={CU.top + j * CU.cell} x2={r2(CU_RIGHT + D[0])} y2={r2(CU.top + j * CU.cell + D[1])} style={{ stroke: grid, strokeWidth: 1.2 }} />
            </g>
          ))}
          {layers.map((k) => {
            const a = at(CU.left, CU.top, k);
            const b = at(CU_RIGHT, CU.top, k);
            const c = at(CU_RIGHT, CU_BOTTOM, k);
            return (
              <g key={k}>
                <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(b[0])} y2={r2(b[1])} style={{ stroke: grid, strokeWidth: 1.2 }} />
                <line x1={r2(b[0])} y1={r2(b[1])} x2={r2(c[0])} y2={r2(c[1])} style={{ stroke: grid, strokeWidth: 1.2 }} />
              </g>
            );
          })}
        </g>
      )}
      {/* 앞면 4 × 4 */}
      <rect x={CU.left} y={CU.top} width={CU_SIDE} height={CU_SIDE} style={{ fill: C.goodSoft, stroke: "none" }} />
      {[1, 2, 3].map((j) => (
        <g key={j}>
          <line x1={CU.left + j * CU.cell} x2={CU.left + j * CU.cell} y1={CU.top} y2={CU_BOTTOM} style={{ stroke: grid, strokeWidth: 1.2 }} />
          <line x1={CU.left} x2={CU_RIGHT} y1={CU.top + j * CU.cell} y2={CU.top + j * CU.cell} style={{ stroke: grid, strokeWidth: 1.2 }} />
        </g>
      ))}
      <rect x={CU.left} y={CU.top} width={CU_SIDE} height={CU_SIDE} style={{ fill: "none", stroke: C.good, strokeWidth: 2.5 }} />
      <Fade show={labels}>
        <MathLabel tex="4" x={CU.left - 12} y={CU.top + CU_SIDE / 2} size={24} anchor="end" valign="middle" color={C.good} />
        <MathLabel tex="4" x={CU.left + CU_SIDE / 2} y={CU_BOTTOM + 16} size={24} valign="middle" color={C.good} />
        <MathLabel tex="4" x={CU_RIGHT + 2 * CU.dx + 14} y={CU_BOTTOM + 2 * CU.dy + 10} size={24} anchor="start" valign="middle" color={C.good} />
      </Fade>
    </Fade>
  );
}

/* ───── 오른쪽 글 ───── */

const SIDE_X = 340;

/** 처음 물음: 부피 64인 정육면체의 한 변은? (점선 상자) */
function GhostCube({ t }: { t: number }) {
  const show = 1 - seg(t, 2.6, 2.85);
  if (show <= 0) return null;
  const D: Pt = [4 * CU.dx, 4 * CU.dy];
  const top: Pt[] = [[CU.left, CU.top], [CU_RIGHT, CU.top], [CU_RIGHT + D[0], CU.top + D[1]], [CU.left + D[0], CU.top + D[1]]];
  const side: Pt[] = [[CU_RIGHT, CU.top], [CU_RIGHT + D[0], CU.top + D[1]], [CU_RIGHT + D[0], CU_BOTTOM + D[1]], [CU_RIGHT, CU_BOTTOM]];
  const dash = { fill: alpha(C.line, 0.35), stroke: C.inkFaint, strokeWidth: 1.8 };
  return (
    <Fade show={show}>
      <polygon points={pts(top)} strokeDasharray="6 5" strokeLinejoin="round" style={dash} />
      <polygon points={pts(side)} strokeDasharray="6 5" strokeLinejoin="round" style={dash} />
      <rect x={CU.left} y={CU.top} width={CU_SIDE} height={CU_SIDE} strokeDasharray="6 5" style={dash} />
      <Label x={CU.left + CU_SIDE / 2} y={CU.top + CU_SIDE / 2} color={C.inkSoft}>
        부피 64
      </Label>
      <MathLabel tex="?" x={CU.left - 12} y={CU.top + CU_SIDE / 2} size={24} anchor="end" valign="middle" color={C.inkSoft} />
      <MathLabel tex="?" x={CU.left + CU_SIDE / 2} y={CU_BOTTOM + 16} size={24} valign="middle" color={C.inkSoft} />
      <MathLabel tex="?" x={CU_RIGHT + 2 * CU.dx + 14} y={CU_BOTTOM + 2 * CU.dy + 10} size={24} anchor="start" valign="middle" color={C.inkSoft} />
      <Label x={SIDE_X} y={182} color={C.inkSoft}>
        한 변을 세 번 곱하면 64
      </Label>
      <MathLabel tex="\square \times \square \times \square = 64" x={SIDE_X} y={220} size={26} valign="middle" />
    </Fade>
  );
}

function SideNote({ t, show, title, tex }: { t: number; show: [number, number]; title: string; tex: string }) {
  const p = seg(t, show[0], show[0] + 0.4) * (1 - seg(t, show[1], show[1] + 0.25));
  return (
    <Fade show={p}>
      <Label x={SIDE_X} y={182} color={C.inkSoft}>
        {title}
      </Label>
      <MathLabel tex={tex} x={SIDE_X} y={220} size={26} valign="middle" />
    </Fade>
  );
}

/* ───── 마지막: 세 경우를 한눈에 ───── */

const LIST = [
  { tex: "\\textcolor{good}{8} \\times 8 = 64", name: "8은 64의 제곱근", y: 160 },
  { tex: "\\textcolor{good}{4} \\times 4 \\times 4 = 64", name: "4는 64의 세제곱근", y: 206 },
  { tex: "\\textcolor{good}{2}^{6} = 64", name: "2는 64의 여섯제곱근", y: 252 },
];

export default function H2NthRootTiles({ t }: AnimProps) {
  // 타일 자리: 한 줄(g = 1)에서 차례로 다시 묶는다
  const xs = Array.from({ length: 6 }, (_, i) => {
    let x = tileX(i, 1);
    for (const s of STAGES) x = lerp(x, tileX(i, s.g), seg(t, s.move, s.move + MOVE, ease.inOut));
    return x;
  });

  return (
    <g>
      <MathLabel tex="64 =" x={ROW_X - 12} y={ROW_CY} size={26} anchor="end" valign="middle" />
      {STAGES.map((s) => (
        <Groups key={s.g} stage={s} t={t} />
      ))}
      {xs.map((x, i) => (
        <Tile key={i} x={x} />
      ))}

      <GhostCube t={t} />
      <Square t={t} />
      <SideNote t={t} show={[6.2, 7.55]} title="정사각형의 넓이" tex="8 \times 8 = 64" />

      <Cube t={t} />
      <SideNote t={t} show={[11.4, 12.55]} title="정육면체의 부피" tex="4 \times 4 \times 4 = 64" />

      {LIST.map((row, k) => {
        const p = stagger(t, 14.6, 0.45, 0.4, k);
        return (
          <Fade key={k} show={p}>
            <MathLabel tex={row.tex} x={236} y={row.y} size={24} anchor="end" valign="middle" />
            <Label x={258} y={row.y} anchor="start">
              {row.name}
            </Label>
          </Fade>
        );
      })}
    </g>
  );
}
