/**
 * 고1 평행이동과 대칭이동 — 도형을 밀 때 식에 x − m을 넣는 까닭(slide-figure).
 * 포물선 y = x²을 오른쪽으로 2, 위로 1 민다. 새 포물선 위의 점 Q를 왼쪽으로 2, 아래로 1 되돌리면(주황·보라 화살표)
 * 되돌린 점 (x − 2, y − 1)은 늘 원래 포물선 위에 떨어진다 → 새 식은 y − 1 = (x − 2)².
 * 마지막 장: (x − 2)²은 x = 2에서 0이라 꼭짓점이 오른쪽으로 맞게 가고, x + 2를 넣으면 x = −2로(왼쪽) 가 버린다.
 * 색은 레슨의 위젯 FigureMoveMirror와 같다: x좌표·가로 이동 주황, y좌표·세로 이동 보라, 원래 도형 연한 색, 새 도형 brand.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Fade, Grid, Label, Line, MathLabel, alpha, coordWindow, lerp, plotPath, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { slide: 0, back: 3.5, always: 8, rule: 12, why: 16, end: 20 };

export const meta: AnimMeta = {
  title: "새 포물선 위의 점을 되돌리면 늘 원래 포물선 위에 떨어져서, 식에는 x − 2와 y − 1이 들어가요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.slide, caption: "포물선 $y = x^2$을 그린 종이를 오른쪽으로 $2$, 위로 $1$ 밀었어요. 새 포물선의 식은 무엇일까요?" },
    { at: T.back, caption: "새 포물선 위의 점 Q를 왼쪽으로 $2$, 아래로 $1$ 되돌리면 원래 포물선 위에 떨어져요." },
    { at: T.always, caption: "Q가 어디에 있든 되돌린 점 $(x - 2, y - 1)$은 늘 원래 포물선 $y = x^2$ 위에 있어요." },
    { at: T.rule, caption: "그래서 $y = x^2$의 $x$ 자리에 $x - 2$를, $y$ 자리에 $y - 1$을 넣은 것이 새 식이에요." },
    { at: T.why, caption: "점은 $+2$만큼 가도 식에는 되돌리는 $-2$가 들어가요. $x + 2$를 넣으면 왼쪽으로 가 버려요." },
  ],
  still: 15.6,
};

const W = coordWindow({ x: [-2.8, 4.6], y: [-0.8, 6.6], box: [6, 8, 230, 284], equal: true });
const TOP = W.y[1];
/** 원래 포물선이 창 안에 있는 x 끝 */
const HALF = Math.sqrt(TOP);
const ORANGE = C.number;
const PURPLE = C.algebra;
const GREEN = C.geometry;

/** 오른쪽 칸 */
const COL = { left: 252, right: 466, mid: 359 };
const ROW = { orig: 28, rule: 62, a: 104, b: 138, c: 172, d: 212, e: 246, head: 104, g: 140, h: 176 };

/** 두 글을 엇갈려 바꾸기 */
function Swap({ k, a, b }: { k: number; a: React.ReactNode; b: React.ReactNode }) {
  return (
    <>
      <Fade show={1 - k}>{a}</Fade>
      <Fade show={k}>{b}</Fade>
    </>
  );
}

/** Q의 x좌표: 2장은 4, 3장에서 왼쪽으로 갔다가 오른쪽으로 */
function qxAt(t: number): number {
  if (t < 10.1) return lerp(4, 0.3, seg(t, 8.6, 10.0));
  return lerp(0.3, 3.6, seg(t, 10.2, 11.5));
}

export default function H1ParabolaShiftBack({ t }: AnimProps) {
  // 1. 밀기
  const sx = 2 * seg(t, 0.4, 1.4);
  const sy = 1 * seg(t, 1.5, 2.3);
  const pushMarks = seg(t, 2.3, 2.7) * (1 - seg(t, 3.7, 4.0));
  const ruleRow = seg(t, 2.6, 3.0);
  // 2. Q를 되돌리기
  const qOn = seg(t, 3.9, 4.2);
  const qRow = seg(t, 4.0, 4.4);
  const legX = seg(t, 4.5, 5.3);
  const legY = seg(t, 5.4, 6.0);
  const backOn = seg(t, 6.0, 6.3);
  const backRow = seg(t, 6.0, 6.4);
  const testRow = seg(t, 6.6, 7.0);
  const legText = legX * (1 - seg(t, 8.1, 8.4));
  // 3. 어디서나
  const general = seg(t, 8.1, 8.5);
  // 4. 새 식
  const glow = seg(t, 12.8, 13.2) * (1 - seg(t, 16.0, 16.3));
  const thenRow = seg(t, 12.3, 12.7);
  const newEq = seg(t, 12.8, 13.2);
  // 5. 왜 빼기인가
  const clear = 1 - seg(t, 16.0, 16.3);
  const head = seg(t, 16.4, 16.8);
  const good = seg(t, 16.9, 17.3);
  const ghost = seg(t, 17.6, 18.2);
  const bad = seg(t, 18.2, 18.6);

  const qx = qxAt(t);
  const qy = (qx - 2) ** 2 + 1;
  const Q = W.P(qx, qy);
  const mid = W.P(qx - 2, qy);
  const B = W.P(qx - 2, qy - 1);
  // 3장에서 되돌린 점이 지나간 원래 포물선의 구간
  const bx = qx - 2;
  const trace: [number, number] | null = t < 8.6 ? null : t < 10.1 ? [bx, 2] : [-1.7, Math.max(2, bx)];
  const traceOn = seg(t, 8.6, 8.8) * clear;

  const newHalf = Math.sqrt(TOP - sy);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} origin />

      {/* 원래 포물선 y = x² */}
      <path d={plotPath(W, (x) => x * x, -HALF, HALF)} fill="none" strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2.5, opacity: 0.75 }} />
      {trace && (
        <Fade show={traceOn}>
          <path d={plotPath(W, (x) => x * x, trace[0], trace[1])} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 5, opacity: 0.55 }} />
        </Fade>
      )}

      {/* 5. 틀린 식 y − 1 = (x + 2)²: 꼭짓점이 왼쪽으로 */}
      <Fade show={ghost}>
        <path d={plotPath(W, (x) => (x + 2) ** 2 + 1, W.x[0], -2 + Math.sqrt(TOP - 1))} fill="none" strokeLinecap="round" strokeDasharray="7 6" style={{ stroke: C.bad, strokeWidth: 2.5 }} />
        <Line from={W.P(-2, 1)} to={W.P(-2, 0)} color={C.bad} width={1.6} dashed />
        <Dot at={W.P(-2, 0)} r={4.5} color={C.bad} ring={false} />
        <MathLabel tex="-2" x={W.X(-2)} y={W.Y(0) + 17} size={18} color={C.bad} anchor="middle" />
      </Fade>

      {/* 새 포물선(밀린 종이) */}
      <Fade show={glow}>
        <path d={plotPath(W, (x) => (x - 2) ** 2 + 1, 2 - newHalf, Math.min(W.x[1], 2 + newHalf))} fill="none" strokeLinecap="round" style={{ stroke: alpha(C.gold, 0.4), strokeWidth: 10 }} />
      </Fade>
      <path d={plotPath(W, (x) => (x - sx) ** 2 + sy, sx - newHalf, Math.min(W.x[1], sx + newHalf))} fill="none" strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 3 }} />

      {/* 1. 꼭짓점이 간 길: 주황 +2, 보라 +1 */}
      <Fade show={1 - seg(t, 3.7, 4.0)}>
        <Arrow from={W.P(0, 0)} to={W.P(2, 0)} color={ORANGE} width={3} progress={seg(t, 0.4, 1.4)} />
        <Arrow from={W.P(2, 0)} to={W.P(2, 1)} color={PURPLE} width={3} progress={seg(t, 1.5, 2.3)} />
      </Fade>
      <Fade show={pushMarks}>
        <MathLabel tex="\textcolor{number}{+2}" x={W.X(1)} y={W.Y(0) + 17} size={20} anchor="middle" />
        <MathLabel tex="\textcolor{algebra}{+1}" x={W.X(2) + 10} y={W.Y(0.5)} size={20} anchor="start" />
      </Fade>
      <Dot at={W.P(sx, sy)} r={4.5} color={C.brand} ring={false} />

      {/* 5. 맞는 식의 꼭짓점 x = 2 */}
      <Fade show={good}>
        <Line from={W.P(2, 1)} to={W.P(2, 0)} color={ORANGE} width={1.6} dashed />
        <Dot at={W.P(2, 0)} r={4.5} color={ORANGE} ring={false} />
        <MathLabel tex="\textcolor{number}{2}" x={W.X(2)} y={W.Y(0) + 17} size={18} anchor="middle" />
      </Fade>

      {/* 2·3·4. Q를 되돌리기 */}
      <Fade show={qOn * clear}>
        <Arrow from={Q} to={mid} color={ORANGE} width={2.6} progress={legX} />
        <Arrow from={mid} to={B} color={PURPLE} width={2.6} progress={legY} />
        <Fade show={legText}>
          <MathLabel tex="\textcolor{number}{-2}" x={(Q[0] + mid[0]) / 2} y={Q[1] - 15} size={18} anchor="middle" halo />
        </Fade>
        <Fade show={legY * (1 - seg(t, 8.1, 8.4))}>
          <MathLabel tex="\textcolor{algebra}{-1}" x={mid[0] - 8} y={(mid[1] + B[1]) / 2} size={18} anchor="end" halo />
        </Fade>
        <Fade show={backOn}>
          <Dot at={B} r={6} color={GREEN} />
        </Fade>
        <Dot at={Q} r={6} color={C.brand} />
        <Label x={Q[0] + 9} y={Q[1] - 12} size={18} color={C.brand} weight="bold" anchor="start" halo>
          Q
        </Label>
      </Fade>

      {/* 오른쪽 칸 */}
      <Label x={COL.left} y={ROW.orig} size={18} color={C.inkSoft} anchor="start">
        원래 식
      </Label>
      <MathLabel tex="y = x^2" x={COL.right} y={ROW.orig} size={22} anchor="end" />
      <Fade show={ruleRow}>
        <MathLabel tex="(x, y) \to (x \textcolor{number}{+ 2}, y \textcolor{algebra}{+ 1})" x={COL.mid} y={ROW.rule} size={20} anchor="middle" />
      </Fade>

      <Fade show={clear}>
        <Fade show={qRow}>
          <Label x={COL.left} y={ROW.a} size={18} color={C.brand} weight="bold" anchor="start">
            Q
          </Label>
          <Swap
            k={general}
            a={<MathLabel tex="(\textcolor{number}{4}, \textcolor{algebra}{5})" x={COL.right} y={ROW.a} size={20} anchor="end" />}
            b={<MathLabel tex="(\textcolor{number}{x}, \textcolor{algebra}{y})" x={COL.right} y={ROW.a} size={20} anchor="end" />}
          />
        </Fade>
        <Fade show={backRow}>
          <Label x={COL.left} y={ROW.b} size={18} color={GREEN} weight="bold" anchor="start">
            되돌린 점
          </Label>
          <Swap
            k={general}
            a={<MathLabel tex="(\textcolor{number}{4 - 2}, \textcolor{algebra}{5 - 1})" x={COL.right} y={ROW.b} size={20} anchor="end" />}
            b={<MathLabel tex="(\textcolor{number}{x - 2}, \textcolor{algebra}{y - 1})" x={COL.right} y={ROW.b} size={20} anchor="end" />}
          />
        </Fade>
        <Fade show={testRow}>
          <Label x={COL.left} y={ROW.c} size={18} anchor="start">
            넣어 보면
          </Label>
          <Swap
            k={general}
            a={
              <>
                <MathLabel tex="\textcolor{algebra}{4} = \textcolor{number}{2}^2" x={COL.right - 22} y={ROW.c} size={20} anchor="end" />
                <Label x={COL.right - 6} y={ROW.c} size={20} color={C.good} weight="bold">
                  ✓
                </Label>
              </>
            }
            b={
              <Label x={COL.right} y={ROW.c} size={18} color={C.good} weight="bold" anchor="end">
                늘 맞아요 ✓
              </Label>
            }
          />
        </Fade>
      </Fade>
      <Fade show={thenRow}>
        <Label x={COL.mid} y={ROW.d} size={18} color={C.inkSoft}>
          그래서 새 식은
        </Label>
      </Fade>
      <Fade show={newEq}>
        <MathLabel tex="\textcolor{algebra}{y - 1} = (\textcolor{number}{x - 2})^2" x={COL.mid} y={ROW.e} size={22} anchor="middle" />
      </Fade>

      {/* 5. 꼭짓점 확인 */}
      <Fade show={head}>
        <Label x={COL.mid} y={ROW.head} size={18} color={C.inkSoft}>
          꼭짓점이 오는 곳
        </Label>
      </Fade>
      <Fade show={good}>
        <MathLabel tex="(x - 2)^2 = 0" x={COL.left} y={ROW.g} size={20} anchor="start" />
        <MathLabel tex="x = \textcolor{number}{2}" x={COL.right - 22} y={ROW.g} size={20} anchor="end" />
        <Label x={COL.right - 6} y={ROW.g} size={20} color={C.good} weight="bold">
          ✓
        </Label>
      </Fade>
      <Fade show={bad}>
        <MathLabel tex="(x + 2)^2 = 0" x={COL.left} y={ROW.h} size={20} anchor="start" />
        <MathLabel tex="x = -2" x={COL.right - 22} y={ROW.h} size={20} anchor="end" color={C.bad} />
        <Label x={COL.right - 6} y={ROW.h} size={20} color={C.bad} weight="bold">
          ✗
        </Label>
      </Fade>
    </g>
  );
}
