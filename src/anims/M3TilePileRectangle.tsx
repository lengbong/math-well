/**
 * 중3 인수분해의 뜻 — 흩어진 타일을 직사각형 하나로.
 * x² 타일 1장, x 막대 5개, 1 타일 6개(넓이의 합 x² + 5x + 6)를 모은다.
 * 막대 5개를 모두 한쪽에 붙이면 1 타일 6개가 남아 x(x + 5) + 6 — 직사각형 하나가 아니다.
 * 막대를 3개·2개로 나누면 1 타일 6개가 3 × 2 모서리를 꼭 채워 가로 x + 3, 세로 x + 2인 직사각형이 된다.
 * 떼어 놓으면 합, 모으면 두 변의 곱: x² + 5x + 6 = (x + 2)(x + 3).
 * 색은 레슨 위젯(QuadTileRectangle)과 같게: x² 보라, x 막대 파랑, 1 타일 금색. 수 1 = 20, x = 96(정수배가 아니게).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, alpha, ease, lerp, measureTex, mix, pts, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { pile: 0, tryAll: 3, split: 7, read: 11, both: 14.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "x² 타일 1장, x 막대 5개, 1 타일 6개를 빈틈없이 모으면 가로 x + 3, 세로 x + 2인 직사각형이 되어 x² + 5x + 6 = (x + 2)(x + 3)이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.pile, caption: "$x^2$ 타일 1장, $x$ 막대 5개, 1\u00a0타일 6개예요. 넓이를 모두 더하면 $x^2 + 5x + 6$이에요." },
    { at: T.tryAll, caption: "막대 5개를 모두 오른쪽에 붙이면 1\u00a0타일 6개가 남아요. 직사각형 하나가 아니에요." },
    { at: T.split, caption: "막대를 오른쪽에 3개, 아래에 2개로 나누면 1\u00a0타일 6개가 모서리를 꼭 채워요." },
    { at: T.read, caption: "빈틈없는 직사각형이 됐어요. 가로는 $x + 3$, 세로는 $x + 2$예요." },
    { at: T.both, caption: "조각을 떼어 놓으면 넓이의 합, 모으면 두 변의 곱이에요. 둘은 같은 넓이예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 20; // 수 1
const XL = 96; // x
const X0 = 184; // 직사각형 왼쪽
const Y0 = 56; // 직사각형 위
const XM = X0 + XL; // x와 막대의 경계(가로)
const YM = Y0 + XL; // x와 막대의 경계(세로)
const XR = XM + 3 * U; // 직사각형 오른쪽 끝
const YB = YM + 2 * U; // 직사각형 아래 끝
const ROW_Y = 208; // 남는 1 타일 줄의 가운데
const ROW_GAP = 28; // 남는 1 타일 사이(가운데끼리)

/** 아래 식: 왼쪽(합)과 오른쪽(= 곱)을 한 줄 가운데에 */
const EQ_Y = 248;
const EQ_SIZE = 26;
const LEFT_TEX = "x^2 + 5x + 6";
const RIGHT_TEX = "= (x + 2)(x + 3)";
const WRONG_TEX = "= x(x + 5) \\textcolor{bad}{\\: + \\: 6}"; // 색 묶음 안의 +는 띄어쓰기를 손으로
const LEFT_W = measureTex(LEFT_TEX, EQ_SIZE).width;
const RIGHT_W = measureTex(RIGHT_TEX, EQ_SIZE).width;
const EQ_GAP = (EQ_SIZE * 5) / 18; // = 앞의 띄어쓰기
const EQ_X0 = 240 - (LEFT_W + EQ_GAP + RIGHT_W) / 2; // 왼쪽 식의 시작
const EQ_R = EQ_X0 + LEFT_W + EQ_GAP; // 오른쪽 식의 시작
const NOTE_Y = 278;

const SQ = C.algebra;
const BAR = C.function;
const ONE = C.gold;

type Kind = "sq" | "bar" | "one";
/** 가운데 x, y와 돌린 각도(도, 시계 방향) */
type Pose = { x: number; y: number; r: number };

interface Piece {
  kind: Kind;
  pile: Pose;
  tryAll: Pose;
  final: Pose;
  /** 오른쪽 끝 막대 둘이 아래로 갈 때 지나는 길의 조절점 */
  via?: Pt;
  /** 떼어 놓을 때 옮기는 칸(가로 칸, 세로 칸) */
  cell: [number, number];
}

const DIMS: Record<Kind, [number, number]> = { sq: [XL, XL], bar: [U, XL], one: [U, U] };
const COLOR: Record<Kind, string> = { sq: SQ, bar: BAR, one: ONE };

const BAR_PILE: Pose[] = [
  { x: 196, y: 104, r: 8 },
  { x: 246, y: 120, r: -14 },
  { x: 330, y: 64, r: 84 },
  { x: 400, y: 150, r: 18 },
  { x: 310, y: 176, r: 96 },
];
const ONE_PILE: Pose[] = [
  { x: 178, y: 196, r: 12 },
  { x: 214, y: 208, r: -20 },
  { x: 300, y: 120, r: 30 },
  { x: 350, y: 112, r: -8 },
  { x: 432, y: 70, r: 15 },
  { x: 372, y: 214, r: -25 },
];

const SQ_POSE: Pose = { x: X0 + XL / 2, y: Y0 + XL / 2, r: 0 };
const PIECES: Piece[] = [
  { kind: "sq", pile: { x: 110, y: 112, r: -10 }, tryAll: SQ_POSE, final: SQ_POSE, cell: [0, 0] },
  ...BAR_PILE.map((pile, k): Piece => {
    const tryAll: Pose = { x: XM + U / 2 + k * U, y: Y0 + XL / 2, r: 0 };
    if (k < 3) return { kind: "bar", pile, tryAll, final: tryAll, cell: [k + 1, 0] };
    const j = k - 3; // 아래로 가는 막대: 0, 1
    return {
      kind: "bar",
      pile,
      tryAll,
      final: { x: X0 + XL / 2, y: YM + U / 2 + j * U, r: 90 },
      via: [tryAll.x + 22, YM + 34 + j * U],
      cell: [0, j + 1],
    };
  }),
  ...ONE_PILE.map((pile, k): Piece => {
    const c = k % 3;
    const r = Math.floor(k / 3);
    return {
      kind: "one",
      pile,
      tryAll: { x: X0 + U / 2 + k * ROW_GAP, y: ROW_Y, r: 0 },
      final: { x: XM + U / 2 + c * U, y: YM + U / 2 + r * U, r: 0 },
      cell: [c + 1, r + 1],
    };
  }),
];

/** 떼어 놓을 때 칸 사이 틈 */
const GAP = 8;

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

export default function M3TilePileRectangle({ t }: AnimProps) {
  // 2. 막대를 모두 한쪽에
  const wrong = seg(t, T.tryAll + 2.6, T.tryAll + 3.1, ease.out) * (1 - seg(t, T.split + 0.1, T.split + 0.5));
  // 3. 3개·2개로 나누기
  const sideLabels = seg(t, T.split + 3.0, T.split + 3.4, ease.out) * (1 - seg(t, T.read + 0.9, T.read + 1.4));
  // 4. 두 변 읽기
  const outline = seg(t, T.read + 0.2, T.read + 0.8, ease.out);
  const braces = seg(t, T.read + 1.0, T.read + 1.5, ease.out);
  const product = seg(t, T.read + 1.8, T.read + 2.3, ease.out);
  // 5. 떼었다 모으기
  const apart = seg(t, T.both + 0.4, T.both + 1.2) - seg(t, T.both + 2.0, T.both + 2.8);
  const noteSum = seg(t, T.both + 0.6, T.both + 1.1, ease.out);
  const noteProduct = seg(t, T.both + 2.2, T.both + 2.7, ease.out);

  const drawn = PIECES.map((pc, i) => {
    let toTry: number;
    let toFinal = 0;
    if (pc.kind === "sq") toTry = seg(t, T.tryAll + 0.3, T.tryAll + 1.3);
    else if (pc.kind === "bar") {
      const k = i - 1;
      toTry = stagger(t, T.tryAll + 0.6, 0.12, 1.0, k);
      if (k >= 3) toFinal = seg(t, T.split + 0.5 + (k - 3) * 0.2, T.split + 1.7 + (k - 3) * 0.2);
    } else {
      const k = i - 6;
      toTry = stagger(t, T.tryAll + 1.2, 0.1, 0.8, k);
      toFinal = stagger(t, T.split + 2.0, 0.08, 0.6, k);
    }
    let pose = mixPose(pc.pile, pc.tryAll, toTry);
    if (toFinal > 0) {
      if (pc.via) {
        const q = toFinal;
        const a = pc.tryAll;
        const b = pc.final;
        const v = pc.via;
        pose = {
          x: (1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * v[0] + q * q * b.x,
          y: (1 - q) * (1 - q) * a.y + 2 * q * (1 - q) * v[1] + q * q * b.y,
          r: lerp(a.r, b.r, q),
        };
      } else pose = mixPose(pc.tryAll, pc.final, toFinal);
    }
    const [cx, cy] = pc.cell;
    pose = { ...pose, x: pose.x + (cx - 1.5) * GAP * apart, y: pose.y + (cy - 1) * GAP * apart };
    const lift = Math.max(Math.sin(Math.PI * toTry), Math.sin(Math.PI * toFinal));
    return { pc, pose, lift, i };
  });
  // 들어 올린 조각이 위에 오게
  const order = [...drawn].sort((a, b) => a.lift - b.lift || a.i - b.i);

  return (
    <g>
      {/* 조각 */}
      {order.map(({ pc, pose, lift, i }) => {
        const c = COLOR[pc.kind];
        const poly = corners(pose, pc.kind);
        const tex = pc.kind === "sq" ? "x^2" : pc.kind === "bar" ? "x" : "1";
        return (
          <g key={i}>
            {lift > 0.02 && (
              <polygon points={pts(poly.map(([x, y]): Pt => [x + 4 * lift, y + 5 * lift]))} style={{ fill: alpha(C.ink, 0.14 * lift) }} />
            )}
            <polygon points={pts(poly)} style={{ fill: mix(C.surface, c, 0.24), stroke: c, strokeWidth: 2, strokeLinejoin: "round" }} />
            <MathLabel tex={tex} x={pose.x} y={pose.y} size={pc.kind === "sq" ? 26 : 18} color={c} />
          </g>
        );
      })}

      {/* 2. 남는 1 타일 */}
      <Fade show={wrong}>
        <rect
          x={X0 - 6}
          y={ROW_Y - U / 2 - 6}
          width={5 * ROW_GAP + U + 12}
          height={U + 12}
          rx={8}
          strokeDasharray="6 4"
          style={{ fill: "none", stroke: C.bad, strokeWidth: 2 }}
        />
        <Label x={X0 + 5 * ROW_GAP + U + 14} y={ROW_Y} size={18} anchor="start" color={C.bad} weight="bold">
          남아요
        </Label>
        <MathLabel tex={WRONG_TEX} x={EQ_R} y={EQ_Y} size={EQ_SIZE} anchor="start" />
      </Fade>

      {/* 3. 변 조각의 길이 */}
      <Fade show={sideLabels}>
        <MathLabel tex="x" x={X0 + XL / 2} y={Y0 - 14} size={22} />
        <MathLabel tex="3" x={XM + 1.5 * U} y={Y0 - 14} size={22} color={ONE} />
        <MathLabel tex="x" x={X0 - 16} y={Y0 + XL / 2} size={22} />
        <MathLabel tex="2" x={X0 - 16} y={YM + U} size={22} color={ONE} />
      </Fade>

      {/* 4. 직사각형과 두 변 */}
      <Fade show={outline * (1 - apart)}>
        <rect x={X0} y={Y0} width={XR - X0} height={YB - Y0} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5, strokeLinejoin: "round" }} />
      </Fade>
      <Fade show={braces * (1 - apart)}>
        <Brace from={[XR, Y0 - 6]} to={[X0, Y0 - 6]} depth={10} tex="x + 3" labelSize={22} labelColor={C.ink} />
        <Brace from={[X0 - 8, Y0]} to={[X0 - 8, YB]} depth={10} tex="x + 2" labelSize={22} labelColor={C.ink} />
      </Fade>

      {/* 아래 식 */}
      <MathLabel tex={LEFT_TEX} x={EQ_X0} y={EQ_Y} size={EQ_SIZE} anchor="start" />
      <Fade show={product * (1 - 0.65 * apart)}>
        <MathLabel tex={RIGHT_TEX} x={EQ_R} y={EQ_Y} size={EQ_SIZE} anchor="start" />
      </Fade>
      <Fade show={noteSum}>
        <Label x={EQ_X0 + LEFT_W / 2} y={NOTE_Y} size={18} color={C.inkSoft}>
          조각의 합
        </Label>
      </Fade>
      <Fade show={noteProduct}>
        <Label x={EQ_R + RIGHT_W / 2 + 8} y={NOTE_Y} size={18} color={C.inkSoft}>
          두 변의 곱
        </Label>
      </Fade>
    </g>
  );
}
