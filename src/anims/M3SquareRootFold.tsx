/**
 * 중3 제곱근 — 색종이 네 귀퉁이 접기(fold).
 * 한 변이 2인 정사각형 색종이(넓이 4)의 네 귀퉁이를, 변의 가운데점을 이은 선을 따라 가운데로 접는다.
 * 귀퉁이 네 장이 가운데 정사각형을 꼭 덮으므로 가운데 정사각형의 넓이는 4의 절반인 2.
 * 그 한 변(√2 = 1.414…)을 떼어 자에 대 보면 눈금 1과 2 사이에 놓인다 → 제곱해서 2가 되는 양수, √2.
 * 접기는 접는 선에 내린 수선을 cos φ배로 줄여 그린다(φ: 0 → π, 끝에서 접는 선에 대한 대칭 — 꼭짓점이 가운데로).
 * 좌표는 수학 좌표(y가 위로) 그대로 적고 coordWindow로 옮긴다. 색종이는 [0, 2]×[0, 2].
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, Panel, add, coordWindow, ease, lerp, lerpPoint, mid, mix, pts, pulse, r2, scale, seg, stagger, sub, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { paper: 0, fold: 3, half: 7.5, ruler: 10.5, name: 14, end: 17.5 };

export const meta: AnimMeta = {
  title: "색종이의 네 귀퉁이를 접으면 넓이가 2인 정사각형이 생기고, 그 한 변이 √2예요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.paper, caption: "한 변이 $2$인 정사각형 색종이예요. 넓이는 $2 \\times 2 = 4$예요." },
    { at: T.fold, caption: "네 귀퉁이를 점선을 따라 가운데로 접어요." },
    { at: T.half, caption: "네 귀퉁이가 가운데 정사각형을 꼭 덮으니, 넓이는 $4$의 절반인 $2$예요." },
    { at: T.ruler, caption: "그 한 변을 떼어 자에 대 보면 $1$보다 길고 $2$보다 짧아요." },
    { at: T.name, caption: "제곱해서 $2$가 되는 양수, 곧 $2$의 양의 제곱근이에요. $\\sqrt{2}$라고 써요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-0.3, 2.3], y: [-1.1, 2.2], box: [12, 12, 276, 276], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];
const poly = (list: readonly Pt[]) => pts(list.map(P));

const PAPER_SQ: Pt[] = [
  [0, 0],
  [2, 0],
  [2, 2],
  [0, 2],
];
/** 가운데 정사각형(변의 가운데점 넷) */
const INNER: Pt[] = [
  [1, 0],
  [2, 1],
  [1, 2],
  [0, 1],
];
/** 귀퉁이 한 장: 꼭짓점 corner, 접는 선 a–b. 접으면 corner가 가운데 (1, 1)로 간다 */
const FLAPS: { corner: Pt; a: Pt; b: Pt }[] = [
  { corner: [0, 0], a: [1, 0], b: [0, 1] },
  { corner: [2, 0], a: [2, 1], b: [1, 0] },
  { corner: [2, 2], a: [1, 2], b: [2, 1] },
  { corner: [0, 2], a: [0, 1], b: [1, 2] },
];
/** 접는 정도 k(0 → 1)일 때 꼭짓점의 자리: 접는 선의 가운데 m에서 (corner − m)·cos(πk) */
const cornerAt = (f: (typeof FLAPS)[number], k: number): [number, number] => {
  const m = mid(f.a, f.b);
  return add(m, scale(sub(f.corner, m), Math.cos(Math.PI * k)));
};

/** 떼어 내는 변: (1, 0) → (2, 1), 길이 √2 */
const SIDE_A: Pt = [1, 0];
const SIDE_B: Pt = [2, 1];
const RULER_Y = -0.65;
const STICK_Y = RULER_Y + 0.1;

const PAPER = C.function;
const FRONT = mix(C.surface, PAPER, 0.3);
const BACK = mix(C.surface, PAPER, 0.1);
const GOLD = C.gold;
const COL_X = 378;

export default function M3SquareRootFold({ t }: AnimProps) {
  // 1. 색종이(넓이 4 = 1×1 네 칸)
  const grid = seg(t, 0.5, 1.1) * (1 - seg(t, T.fold, T.fold + 0.4));
  const eqPaper = seg(t, 0.8, 1.3, ease.out);
  // 2. 접기
  const dashes = seg(t, T.fold + 0.3, T.fold + 0.9);
  const folds = FLAPS.map((_, i) => stagger(t, T.fold + 1.0, 0.45, 1.0, i));
  // 3. 넓이의 절반
  const ghost = seg(t, T.fold + 3.45, T.fold + 3.95); // 다 접은 뒤 — 접기 장면의 멈춘 그림에도 원래 색종이 자리와 한 변 2가 보이게
  const innerGlow = pulse(t, T.half + 0.2, 1.0);
  const areaIn = seg(t, T.half + 0.7, T.half + 1.2, ease.out);
  const eqHalf = seg(t, T.half + 1.0, T.half + 1.5, ease.out);
  // 4. 자에 대 보기
  const ruler = seg(t, T.ruler + 0.2, T.ruler + 0.7);
  const sideGold = seg(t, T.ruler + 0.7, T.ruler + 1.0);
  const lift = seg(t, T.ruler + 1.1, T.ruler + 2.5);
  const ask = seg(t, T.ruler + 2.6, T.ruler + 2.9) * (1 - seg(t, T.name + 0.2, T.name + 0.5));
  // 5. 이름 붙이기
  const rootStick = seg(t, T.name + 0.3, T.name + 0.8, ease.out);
  const rootSide = seg(t, T.name + 0.6, T.name + 1.1, ease.out);
  const eqRoot = seg(t, T.name + 1.3, T.name + 1.8, ease.out);

  // 떼어 낸 변(막대): 한쪽 끝을 옮기며 45°에서 0°로 돌린다 — 길이는 그대로 √2
  const stickFrom = lerpPoint(SIDE_A, [0, STICK_Y], lift);
  const ang = lerp(Math.PI / 4, 0, lift);
  const stickTo = add(stickFrom, [Math.SQRT2 * Math.cos(ang), Math.SQRT2 * Math.sin(ang)]);
  const stickMid = P([Math.SQRT2 / 2, STICK_Y]);

  const paperEdge = { stroke: PAPER, strokeWidth: 2.2, strokeLinecap: "round" as const };

  return (
    <g strokeLinejoin="round">
      {/* 원래 색종이 자리(접은 뒤) */}
      <Fade show={ghost}>
        <polygon points={poly(PAPER_SQ)} strokeDasharray="6 5" style={{ fill: "none", stroke: mix(C.surface, PAPER, 0.55), strokeWidth: 1.8 }} />
      </Fade>

      {/* 색종이: 가운데 정사각형 + 귀퉁이 네 장(앞면 진하게, 뒷면 옅게) */}
      <polygon points={poly(INNER)} style={{ fill: FRONT, stroke: FRONT, strokeWidth: 1.2 }} />
      {FLAPS.map((f, i) => {
        const c = cornerAt(f, folds[i]);
        const front = Math.cos(Math.PI * folds[i]) >= 0;
        const fill = front ? FRONT : BACK;
        return <polygon key={`f${i}`} points={poly([c, f.a, f.b])} style={{ fill, stroke: fill, strokeWidth: 1.2 }} />;
      })}

      {/* 1×1 칸(넓이 4 = 네 칸) */}
      <Fade show={grid}>
        <g style={{ stroke: mix(FRONT, PAPER, 0.45), strokeWidth: 1.5 }}>
          <line x1={P([1, 0])[0]} y1={P([1, 0])[1]} x2={P([1, 2])[0]} y2={P([1, 2])[1]} />
          <line x1={P([0, 1])[0]} y1={P([0, 1])[1]} x2={P([2, 1])[0]} y2={P([2, 1])[1]} />
        </g>
      </Fade>

      {/* 접는 선(접기 전 점선, 접은 뒤 색종이의 테두리) */}
      {FLAPS.map((f, i) => {
        const done = folds[i] >= 0.999;
        if (!done && dashes <= 0.001) return null;
        return (
          <line
            key={`d${i}`}
            x1={P(f.a)[0]}
            y1={P(f.a)[1]}
            x2={P(f.b)[0]}
            y2={P(f.b)[1]}
            opacity={done ? undefined : r2(dashes)}
            strokeDasharray={done ? undefined : "7 6"}
            style={done ? paperEdge : { stroke: PAPER, strokeWidth: 1.8 }}
          />
        );
      })}
      {/* 귀퉁이의 두 변(색종이의 테두리) */}
      {FLAPS.map((f, i) => {
        const c = P(cornerAt(f, folds[i]));
        return (
          <g key={`e${i}`} style={paperEdge}>
            <line x1={c[0]} y1={c[1]} x2={P(f.a)[0]} y2={P(f.a)[1]} />
            <line x1={c[0]} y1={c[1]} x2={P(f.b)[0]} y2={P(f.b)[1]} />
          </g>
        );
      })}

      {/* 가운데 정사각형 강조 */}
      <Fade show={innerGlow}>
        <polygon points={poly(INNER)} style={{ fill: "none", stroke: GOLD, strokeWidth: 4.5 }} />
      </Fade>
      {/* 떼어 낼 변 */}
      <Fade show={sideGold}>
        <line x1={P(SIDE_A)[0]} y1={P(SIDE_A)[1]} x2={P(SIDE_B)[0]} y2={P(SIDE_B)[1]} strokeLinecap="round" style={{ stroke: GOLD, strokeWidth: 4.5 }} />
      </Fade>

      {/* 넓이 2 */}
      <Fade show={areaIn}>
        <Label x={P([1, 1])[0]} y={P([1, 1])[1]} size={28} color={PAPER} weight="bold" halo={BACK}>
          2
        </Label>
      </Fade>
      {/* 색종이 한 변 */}
      <Label x={P([-0.16, 1])[0]} y={P([-0.16, 1])[1]} size={20} color={C.inkSoft}>
        2
      </Label>

      {/* 자 */}
      <Fade show={ruler}>
        <line x1={P([-0.08, RULER_Y])[0]} y1={P([0, RULER_Y])[1]} x2={P([2.12, RULER_Y])[0]} y2={P([0, RULER_Y])[1]} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      </Fade>
      {sideGold > 0.001 && lift > 0.001 && (
        <line x1={P(stickFrom)[0]} y1={P(stickFrom)[1]} x2={P(stickTo)[0]} y2={P(stickTo)[1]} strokeLinecap="round" style={{ stroke: GOLD, strokeWidth: 5 }} />
      )}
      <Fade show={ruler}>
        {[0, 1, 2].map((v) => {
          const [x, y] = P([v, RULER_Y]);
          return (
            <g key={v}>
              <line x1={x} y1={y - 14} x2={x} y2={y + 7} style={{ stroke: C.ink, strokeWidth: 2 }} />
              <Label x={x} y={y + 21} size={20} color={C.inkSoft}>
                {v}
              </Label>
            </g>
          );
        })}
      </Fade>

      {/* 막대 위: ? → √2 */}
      <Fade show={ask}>
        <Label x={stickMid[0]} y={stickMid[1] - 22} size={24} color={GOLD} weight="bold">
          ?
        </Label>
      </Fade>
      <Fade show={rootStick}>
        <MathLabel tex="\sqrt{2}" x={stickMid[0]} y={stickMid[1] - 23} size={24} color={GOLD} />
      </Fade>
      <Fade show={rootSide}>
        <MathLabel tex="\sqrt{2}" x={P([1.72, 0.29])[0]} y={P([1.72, 0.29])[1]} size={24} color={GOLD} />
      </Fade>

      {/* 오른쪽: 넓이 계산 */}
      <Fade show={eqPaper}>
        <Label x={COL_X} y={48} size={18} color={C.inkSoft}>
          색종이
        </Label>
        <MathLabel tex="2 \times 2 = 4" x={COL_X} y={78} size={24} />
      </Fade>
      <Fade show={eqHalf}>
        <Label x={COL_X} y={124} size={18} color={C.inkSoft}>
          가운데 정사각형
        </Label>
        <MathLabel tex="4 \div 2 = \textcolor{function}{2}" x={COL_X} y={154} size={24} />
      </Fade>
      <Fade show={eqRoot}>
        <Panel x={COL_X - 82} y={196} w={164} h={66} />
        <MathLabel tex="\textcolor{gold}{\sqrt{2}} \times \textcolor{gold}{\sqrt{2}} = 2" x={COL_X} y={229} size={24} />
      </Fade>
    </g>
  );
}
