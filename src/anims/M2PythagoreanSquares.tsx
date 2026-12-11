/**
 * 중2 피타고라스 정리 — 세 정사각형(squares).
 * 직각을 낀 두 변이 3, 4이고 빗변이 5인 직각삼각형. 넓이 16인 정사각형을 가운데를 지나는 두 선
 * (하나는 빗변과 나란히, 하나는 그것과 수직)으로 잘라 네 조각을 **돌리지 않고 밀기만** 해서
 * 빗변 위 정사각형의 네 귀퉁이에 넣으면, 가운데 빈칸이 넓이 9인 정사각형과 꼭 같다(페리걸의 분할).
 * 좌표는 수학 좌표(y가 위로) 그대로 적고 coordWindow로 옮긴다 — 조각의 꼭짓점은 모두 정확한 값이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  C,
  Fade,
  Label,
  MathLabel,
  Panel,
  RightAngle,
  add,
  coordWindow,
  ease,
  lerpPoints,
  mix,
  pts,
  pulse,
  r2,
  scale,
  seg,
  stagger,
  type Color,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { tri: 0, squares: 3.5, cut: 7.5, move: 10.5, fill: 14.5, sum: 17, end: 20 };

export const meta: AnimMeta = {
  title: "넓이 9와 16인 정사각형을 잘라 옮기면 넓이 25인 정사각형을 꼭 채워요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.tri, caption: "직각을 낀 두 변이 $3$, $4$이고 빗변이 $5$인 직각삼각형이에요." },
    { at: T.squares, caption: "세 변 위에 정사각형을 그리면 넓이는 $9$, $16$, $25$예요." },
    { at: T.cut, caption: "넓이 $16$인 정사각형을 가운데를 지나는 두 선으로 잘라요. 한 선은 빗변과 나란해요." },
    { at: T.move, caption: "네 조각을 돌리지 않고 밀기만 해서 빗변 위 정사각형의 네 귀퉁이에 넣어요." },
    { at: T.fill, caption: "가운데 남은 빈칸에 넓이 $9$인 정사각형이 꼭 맞아요." },
    { at: T.sum, caption: "$3^2 + 4^2 = 5^2$, 두 정사각형의 넓이를 합하면 빗변 위 정사각형의 넓이예요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표, 1 = 한 칸) ───── */

const W = coordWindow({ x: [-4, 7], y: [-3, 7], box: [20, 28, 286, 260], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];
const poly = (list: readonly Pt[]) => pts(list.map(P));

const Cv: Pt = [0, 0]; // 직각인 꼭짓점 C
const Bv: Pt = [3, 0];
const Av: Pt = [0, 4];
const TRI: Pt[] = [Cv, Bv, Av];

/** 정사각형: 시작점 o에서 e1 방향으로 n칸, e2 방향으로 n칸(e1·e2는 단위 벡터) */
type Sq = { o: Pt; e1: Pt; e2: Pt; n: number };
const corners = ({ o, e1, e2, n }: Sq): Pt[] => [o, add(o, scale(e1, n)), add(add(o, scale(e1, n)), scale(e2, n)), add(o, scale(e2, n))];

const SQ_A: Sq = { o: Cv, e1: [1, 0], e2: [0, -1], n: 3 }; // 변 3 아래
const SQ_B: Sq = { o: Cv, e1: [0, 1], e2: [-1, 0], n: 4 }; // 변 4 왼쪽
const SQ_C: Sq = { o: Bv, e1: [-3 / 5, 4 / 5], e2: [4 / 5, 3 / 5], n: 5 }; // 빗변 바깥

/** 넓이 16 정사각형의 네 조각(가운데 (−2, 2)에서 만난다)과 미는 양 */
const CENTER: Pt = [-2, 2];
const PIECES: { pts: Pt[]; move: Pt }[] = [
  { pts: [CENTER, [-0.5, 0], [0, 0], [0, 3.5]], move: [2, 2] },
  { pts: [CENTER, [0, 3.5], [0, 4], [-3.5, 4]], move: [5, -2] },
  { pts: [CENTER, [-4, 0.5], [-4, 0], [-0.5, 0]], move: [6, 5] },
  { pts: [CENTER, [-3.5, 4], [-4, 4], [-4, 0.5]], move: [9, 1] },
];
const A_MOVE: Pt = [2, 5]; // 넓이 9 정사각형 → 빗변 위 정사각형 한가운데 [2, 5]×[2, 5]

const GREEN = C.geometry;
const PURPLE = C.algebra;
const GOLD = C.gold;
const soft = (c: Color, p = 0.26) => mix(C.surface, c, p);

/** 모눈(한 칸 = 1) */
function UnitGrid({ sq, color, show }: { sq: Sq; color: Color; show: number }) {
  if (show <= 0.001) return null;
  const lines: [Pt, Pt][] = [];
  for (let k = 1; k < sq.n; k++) {
    const a = add(sq.o, scale(sq.e1, k));
    lines.push([a, add(a, scale(sq.e2, sq.n))]);
    const b = add(sq.o, scale(sq.e2, k));
    lines.push([b, add(b, scale(sq.e1, sq.n))]);
  }
  return (
    <g opacity={show} style={{ stroke: mix(C.surface, color, 0.55), strokeWidth: 1.2 }}>
      {lines.map(([a, b], i) => {
        const [x1, y1] = P(a);
        const [x2, y2] = P(b);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
    </g>
  );
}

/** 변 위에서 바깥으로 자라는 정사각형(g: 0 → 1) */
function grown(sq: Sq, g: number): Pt[] {
  const full = corners(sq);
  const flat = [full[0], full[1], full[1], full[0]];
  return lerpPoints(flat, full, g);
}

/** 변의 길이 글자 자리: 변의 가운데에서 바깥쪽으로 0.45칸 */
const SIDE_LABELS: { text: string; at: Pt }[] = [
  { text: "3", at: [1.5, -0.45] },
  { text: "4", at: [-0.45, 2] },
  { text: "5", at: [1.5 + 0.45 * 0.8, 2 + 0.45 * 0.6] },
];

const centerOf = (sq: Sq): Pt => add(sq.o, scale(add(sq.e1, sq.e2), sq.n / 2));
const translate = (list: readonly Pt[], d: Pt) => list.map((p) => add(p, d));

export default function M2PythagoreanSquares({ t }: AnimProps) {
  // 1. 삼각형과 변의 길이(처음 그림부터 보인다) — 변이 차례로 굵어지며 길이 글자도 커진다
  const sidePulse = [pulse(t, 0.4, 0.8), pulse(t, 1.0, 0.8), pulse(t, 1.6, 0.8)];
  // 2. 정사각형
  const grow = [stagger(t, 3.7, 0.55, 1.0, 0), stagger(t, 3.7, 0.55, 1.0, 1), stagger(t, 3.7, 0.55, 1.0, 2)];
  const gridIn = [seg(t, 4.7, 5.1), seg(t, 5.25, 5.65), seg(t, 5.8, 6.2)];
  const gridOut = 1 - seg(t, T.cut, T.cut + 0.4);
  const tally = [seg(t, 4.8, 5.2), seg(t, 5.35, 5.75), seg(t, 5.9, 6.3)];
  // 3. 자르기
  const cut1 = seg(t, 7.9, 8.7);
  const cut2 = seg(t, 8.9, 9.6);
  const hypoGlow = pulse(t, 7.9, 1.0);
  const apart = seg(t, 9.7, 10.2, ease.out);
  // 4. 옮기기
  const moves = PIECES.map((_, i) => stagger(t, 10.8, 0.65, 1.3, i));
  const emptyC = seg(t, T.move, T.move + 0.4);
  // 5. 넓이 9 정사각형 옮기기
  const moveA = seg(t, 14.8, 16.0);
  const fitGlow = pulse(t, 16.0, 0.6);
  // 6. 식
  const eq1 = seg(t, 17.2, 17.7, ease.out);
  const eq2 = seg(t, 17.9, 18.4, ease.out);

  const piecesOn = cut2 >= 0.999;
  const ghostB = seg(t, 10.8, 11.2);
  const ghostA = seg(t, 14.8, 15.2);

  const aSquare =
    grow[0] > 0.001 ? (
      <polygon key="a" points={poly(translate(grown(SQ_A, grow[0]), scale(A_MOVE, moveA)))} style={{ fill: soft(GREEN), stroke: GREEN, strokeWidth: 2.5 }} />
    ) : null;
  const pieces = piecesOn
    ? PIECES.map((pc, i) => {
        // 자른 뒤 조각마다 살짝 줄어 틈이 보이고(네 조각), 옮기며 제 크기로 돌아온다
        const m = pc.pts.reduce<Pt>((s, p) => add(s, scale(p, 1 / pc.pts.length)), [0, 0]);
        const k = 1 - 0.09 * apart * (1 - moves[i]);
        const shape = pc.pts.map((p) => add(add(m, scale(add(p, scale(m, -1)), k)), scale(pc.move, moves[i])));
        return <polygon key={`p${i}`} points={poly(shape)} style={{ fill: soft(PURPLE), stroke: PURPLE, strokeWidth: 2 }} />;
      })
    : [];
  const side = (i: number) => ({ stroke: C.ink, strokeWidth: 2.5 + 2 * sidePulse[i] });

  return (
    <g strokeLinejoin="round">
      {/* 빗변 위 정사각형(3장부터 빈 틀) */}
      {grow[2] > 0.001 && <polygon points={poly(grown(SQ_C, grow[2]))} style={{ fill: mix(soft(GOLD, 0.3), soft(GOLD, 0.1), emptyC), stroke: GOLD, strokeWidth: 2.5 }} />}
      <UnitGrid sq={SQ_C} color={GOLD} show={gridIn[2] * (1 - emptyC)} />

      {/* 빈자리 표시(옮기고 난 뒤) */}
      <Fade show={ghostB}>
        <polygon points={poly(corners(SQ_B))} strokeDasharray="6 5" style={{ fill: "none", stroke: mix(C.surface, PURPLE, 0.6), strokeWidth: 1.8 }} />
      </Fade>
      <Fade show={ghostA}>
        <polygon points={poly(corners(SQ_A))} strokeDasharray="6 5" style={{ fill: "none", stroke: mix(C.surface, GREEN, 0.6), strokeWidth: 1.8 }} />
      </Fade>

      {/* 넓이 16: 자르기 전에는 한 장, 자른 뒤에는 네 조각 */}
      {!piecesOn && grow[1] > 0.001 && <polygon points={poly(grown(SQ_B, grow[1]))} style={{ fill: soft(PURPLE), stroke: PURPLE, strokeWidth: 2.5 }} />}
      <UnitGrid sq={SQ_B} color={PURPLE} show={gridIn[1] * gridOut} />
      {!piecesOn && (
        <>
          <CutLine from={[-0.5, 0]} to={[-3.5, 4]} p={cut1} />
          <CutLine from={[-4, 0.5]} to={[0, 3.5]} p={cut2} />
        </>
      )}

      {/* 넓이 9 · 네 조각 — 움직이기 전에는 삼각형 아래, 움직이는 동안에는 위에 */}
      {moveA <= 0 && aSquare}
      <UnitGrid sq={SQ_A} color={GREEN} show={gridIn[0] * gridOut} />
      {pieces.filter((_, i) => moves[i] <= 0)}

      {/* 삼각형 */}
      <polygon points={poly(TRI)} style={{ fill: C.surface }} />
      <line x1={P(Cv)[0]} y1={P(Cv)[1]} x2={P(Bv)[0]} y2={P(Bv)[1]} strokeLinecap="round" style={side(0)} />
      <line x1={P(Cv)[0]} y1={P(Cv)[1]} x2={P(Av)[0]} y2={P(Av)[1]} strokeLinecap="round" style={side(1)} />
      <line
        x1={P(Bv)[0]}
        y1={P(Bv)[1]}
        x2={P(Av)[0]}
        y2={P(Av)[1]}
        strokeLinecap="round"
        style={{ stroke: hypoGlow > 0 ? mix(C.ink, GOLD, hypoGlow) : C.ink, strokeWidth: 2.5 + 2 * Math.max(sidePulse[2], hypoGlow) }}
      />
      <RightAngle at={P(Cv)} u={P(Bv)} v={P(Av)} size={11} color={C.ink} />

      {moveA > 0 && aSquare}
      {pieces.filter((_, i) => moves[i] > 0)}
      {/* 빗변 위 정사각형의 테두리는 조각 위에 — 꼭 들어맞는지 보이게 */}
      <Fade show={emptyC}>
        <polygon points={poly(corners(SQ_C))} style={{ fill: "none", stroke: GOLD, strokeWidth: 2.5 + 2 * fitGlow }} />
      </Fade>

      {/* 변의 길이(변 바깥 가까이) */}
      {SIDE_LABELS.map((l, i) => (
        <Label key={l.text} x={P(l.at)[0]} y={P(l.at)[1]} size={20 + 5 * sidePulse[i]}>
          {l.text}
        </Label>
      ))}

      {/* 넓이 */}
      <Fade show={tally[0]}>
        <Label x={P(add(centerOf(SQ_A), scale(A_MOVE, moveA)))[0]} y={P(add(centerOf(SQ_A), scale(A_MOVE, moveA)))[1]} size={26} color={GREEN} weight="bold">
          9
        </Label>
      </Fade>
      <Fade show={tally[1] * (1 - seg(t, T.cut, T.cut + 0.3))}>
        <Label x={P(centerOf(SQ_B))[0]} y={P(centerOf(SQ_B))[1]} size={26} color={PURPLE} weight="bold">
          16
        </Label>
      </Fade>
      <Fade show={tally[2] * (1 - emptyC)}>
        <Label x={P(centerOf(SQ_C))[0]} y={P(centerOf(SQ_C))[1]} size={26} color={GOLD} weight="bold">
          25
        </Label>
      </Fade>

      {/* 오른쪽: 넓이 계산과 식 */}
      <Fade show={tally[0]}>
        <MathLabel tex="3 \times 3 = 9" x={396} y={62} size={22} color={GREEN} />
      </Fade>
      <Fade show={tally[1]}>
        <MathLabel tex="4 \times 4 = 16" x={396} y={98} size={22} color={PURPLE} />
      </Fade>
      <Fade show={tally[2]}>
        <MathLabel tex="5 \times 5 = 25" x={396} y={134} size={22} color={GOLD} />
      </Fade>
      <Fade show={eq1}>
        <Panel x={322} y={170} w={148} h={104} />
        <MathLabel tex="\textcolor{geometry}{9} + \textcolor{algebra}{16} = \textcolor{gold}{25}" x={396} y={204} size={24} />
      </Fade>
      <Fade show={eq2}>
        <MathLabel tex="3^2 + 4^2 = 5^2" x={396} y={246} size={24} />
      </Fade>
    </g>
  );
}

/** 자르는 선(점선이 그어진 뒤 실선이 된다) */
function CutLine({ from, to, p }: { from: Pt; to: Pt; p: number }) {
  if (p <= 0.001) return null;
  const a = P(from);
  const b = P(to);
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} strokeLinecap="round" strokeDasharray={p < 1 ? "7 5" : undefined} style={{ stroke: C.ink, strokeWidth: 2.2 }} />;
}
