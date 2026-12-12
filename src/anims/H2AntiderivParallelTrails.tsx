/**
 * 고2 부정적분 — '왜 + C가 붙는가'를 표지판을 따라 걸은 길 두 개로 본다.
 * 점마다 기울기가 2x인 짧은 표지판(파랑)이 서 있다. 같은 세로줄(같은 x)의 표지판은 높이와 상관없이 평행하다.
 * 왼쪽 끝 (−2, 4)의 주황 점에서 펜이 발밑 표지판 방향(파란 화살)으로 걸으면 보라 길 y = x²가 그려진다.
 * 2만큼 낮은 (−2, 2)에서 출발해도 표지판을 따라 걸을 수 있다 → y = x² − 2.
 * x = 1 세로줄을 밝히면 표지판은 모두 기울기 2이고, 두 길도 그 줄을 기울기 2로 지난다(파란 접선 두 개가 평행).
 * 위 길을 점선으로 떠서 통째로 2만큼 내리면 아래 길과 포개진다. 흐린 길(C = 2, 1, −1)도 같은 모양 → 모두 x² + C 꼴.
 * 좌표: x는 −2.3~2.3, y는 −2.7~4.7. 가로·세로 1의 길이는 달라도 표지판은 곡선과 같은 화면 비율로 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dim, Dot, Label, Line, MathLabel, Plot, coordWindow, lerp, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { field: 0, walkA: 2.8, walkB: 6.6, column: 10.4, shift: 14.2, end: 18 };

export const meta: AnimMeta = {
  title: "기울기가 2x인 표지판을 따라 걸은 두 길은 출발 높이만 다르고 모양이 같아, 위아래로 옮긴 x² + C 꼴이다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.field, caption: "점마다 기울기가 $2x$인 표지판이 서 있어요. 왼쪽은 내리막, 가운데는 평평, 오른쪽은 오르막이에요." },
    { at: T.walkA, caption: "주황 점에서 출발해 발밑 표지판 방향으로 걸으면 보라 길 $y = x^2$이 그려져요." },
    { at: T.walkB, caption: "2만큼 낮은 곳에서 출발해도 표지판을 따라 걸을 수 있어요. 이 길은 $y = x^2 - 2$예요." },
    { at: T.column, caption: "$x = 1$의 표지판은 높이와 상관없이 모두 기울기 2예요. 두 길도 여기서 같은 기울기로 지나요." },
    { at: T.shift, caption: "위 길을 통째로 2만큼 내리면 아래 길과 포개져요. 출발 높이만 다른 길은 모두 $x^2 + C$ 꼴이에요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-2.3, 2.3], y: [-2.7, 4.7], box: [30, 10, 290, 280] });
const slope = (x: number) => 2 * x;
const XS = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
const YS = [-2, -1, 0, 1, 2, 3, 4];
/** 표지판 반 길이(화면) */
const HALF = 9;
/** 밝힐 세로줄 */
const COL = 1;
/** 두 길의 C(위 길, 아래 길)와 걷는 범위 */
const CA = 0;
const CB = -2;
const X0 = -2;
const X1 = 2;
/** 끝에 흐리게 더할 길의 C와 화면 안에 드는 x 범위 */
const GHOSTS: { c: number; to: number }[] = [
  { c: 2, to: 1.62 },
  { c: 1, to: 1.9 },
  { c: -1, to: 2 },
];
/** 오른쪽 글 자리 */
const LABEL_X = W.right + 10;
const PANEL_X = 396;

/** 수학 기울기 m을 따라 오른쪽으로 가는 화면 방향(길이 1) */
function dir(m: number): Pt {
  const dx = W.ux;
  const dy = -m * W.uy;
  const l = Math.hypot(dx, dy);
  return [dx / l, dy / l];
}

function Signs({ t }: { t: number }) {
  const hi = seg(t, T.column + 0.1, T.column + 0.6) * (1 - seg(t, T.shift, T.shift + 0.4));
  return (
    <g>
      {XS.map((x) => {
        const [ux, uy] = dir(slope(x));
        const on = x === COL;
        const L = on ? lerp(HALF, HALF + 3, hi) : HALF;
        return YS.map((y) => {
          const [px, py] = W.P(x, y);
          return (
            <line
              key={`${x},${y}`}
              x1={r2(px - ux * L)}
              y1={r2(py - uy * L)}
              x2={r2(px + ux * L)}
              y2={r2(py + uy * L)}
              strokeLinecap="round"
              opacity={r2(on ? lerp(0.6, 1, hi) : lerp(0.6, 0.3, hi))}
              style={{ stroke: C.function, strokeWidth: on ? lerp(1.8, 3, hi) : 1.8 }}
            />
          );
        });
      })}
    </g>
  );
}

/** 표지판을 따라 걷는 펜 — start초에 출발해 2.7초 동안 왼쪽 끝에서 오른쪽 끝까지 */
function Walk({ t, c, start }: { t: number; c: number; start: number }) {
  const p = seg(t, start, start + 2.7);
  const pen = seg(t, start - 0.3, start) * (1 - seg(t, start + 2.7, start + 3.0));
  const x = lerp(X0, X1, p);
  const at = W.P(x, x * x + c);
  const [ux, uy] = dir(slope(x));
  return (
    <g>
      <Plot win={W} f={(v) => v * v + c} from={X0} to={X1} progress={p} color={C.algebra} width={3} />
      {pen > 0.001 && (
        <g opacity={r2(pen)}>
          <Arrow from={at} to={[at[0] + ux * 32, at[1] + uy * 32]} color={C.function} width={2.5} headSize={10} />
          <Dot at={at} r={6.5} color={C.algebra} />
        </g>
      )}
    </g>
  );
}

export default function H2AntiderivParallelTrails({ t }: AnimProps) {
  const words = [
    { x: -1.25, text: "내리막" },
    { x: 0, text: "평평" },
    { x: 1.25, text: "오르막" },
  ];
  const wordsOut = 1 - seg(t, T.walkA, T.walkA + 0.4);
  const startA = seg(t, T.walkA, T.walkA + 0.4);
  const labelA = seg(t, T.walkA + 3.0, T.walkA + 3.4);
  const startB = seg(t, T.walkB, T.walkB + 0.4);
  const labelB = seg(t, T.walkB + 3.0, T.walkB + 3.4);
  // x = 1 세로줄: 안내선 → 두 길 위의 점 → 접선
  const col = seg(t, T.column + 0.1, T.column + 0.6) * (1 - seg(t, T.shift, T.shift + 0.4));
  const tang = seg(t, T.column + 0.9, T.column + 1.7);
  // 위 길을 떠서 2만큼 내린다
  const copyIn = seg(t, T.shift + 0.3, T.shift + 0.6) * (1 - seg(t, T.shift + 2.1, T.shift + 2.5));
  const drop = seg(t, T.shift + 0.7, T.shift + 2.1);
  const ghosts = seg(t, T.shift + 2.2, T.shift + 2.7);
  const formula = seg(t, T.shift + 2.4, T.shift + 2.9);
  const colX = W.X(COL);
  const tanLine = (c: number) => {
    const y0 = COL * COL + c;
    const d = 0.45;
    return { from: W.P(COL - d, y0 - slope(COL) * d), to: W.P(COL + d, y0 + slope(COL) * d) };
  };
  const tA = tanLine(CA);
  const tB = tanLine(CB);
  return (
    <g>
      <Axes win={W} color={C.inkFaint} width={1.5} xLabel="x" yLabel="y" />
      {col > 0.001 && <Line from={[colX, W.Y(4.3)]} to={[colX, W.Y(-2.3)]} color={C.inkSoft} width={1.5} dashed opacity={r2(col)} />}
      <Signs t={t} />

      {/* 끝: 같은 모양의 다른 길(흐리게) */}
      {ghosts > 0.001 &&
        GHOSTS.map((g) => <Plot key={g.c} win={W} f={(v) => v * v + g.c} from={-g.to} to={g.to} color={C.algebra} width={2} opacity={r2(0.4 * ghosts)} />)}

      <Walk t={t} c={CA} start={T.walkA + 0.4} />
      <Walk t={t} c={CB} start={T.walkB + 0.4} />

      {/* 위 길을 떠서 내리기 */}
      {copyIn > 0.001 && <Plot win={W} f={(v) => v * v + lerp(CA, CB, drop)} from={X0} to={X1} color={C.algebra} width={3} dashed opacity={r2(0.85 * copyIn)} />}

      {/* x = 1 세로줄의 접선 두 개 */}
      {col > 0.001 && (
        <g opacity={r2(col)}>
          <Line from={tA.from} to={tA.to} color={C.function} width={2.6} progress={tang} />
          <Line from={tB.from} to={tB.to} color={C.function} width={2.6} progress={tang} />
          <Dot at={W.P(COL, COL * COL + CA)} r={5.5} color={C.algebra} opacity={r2(tang)} />
          <Dot at={W.P(COL, COL * COL + CB)} r={5.5} color={C.algebra} opacity={r2(tang)} />
          <MathLabel tex="x = 1" x={colX} y={16} size={20} color={C.inkSoft} valign="middle" />
          <Label x={colX + 14} y={W.Y(-2.55)} size={20} color={C.function} opacity={r2(tang)}>
            모두 기울기 2
          </Label>
        </g>
      )}

      {/* 출발점(주황)과 두 출발점의 높이 차 */}
      <Dot at={W.P(X0, X0 * X0 + CA)} r={7} color={C.gold} opacity={r2(startA)} />
      <Dot at={W.P(X0, X0 * X0 + CB)} r={7} color={C.gold} opacity={r2(startB)} />
      {startB > 0.001 && <Dim from={W.P(X0, X0 * X0 + CA)} to={W.P(X0, X0 * X0 + CB)} offset={14} label="2" color={C.gold} opacity={r2(startB)} />}

      {/* 길 이름 */}
      <MathLabel tex="y = x^2" x={LABEL_X} y={W.Y(X1 * X1 + CA)} size={22} anchor="start" valign="middle" color={C.algebra} opacity={r2(labelA)} />
      <MathLabel tex="y = x^2 - 2" x={LABEL_X} y={W.Y(X1 * X1 + CB)} size={22} anchor="start" valign="middle" color={C.algebra} opacity={r2(labelB)} />
      <MathLabel tex="y = x^2 + \textcolor{gold}{C}" x={PANEL_X} y={228} size={28} color={C.algebra} opacity={r2(formula)} />

      {/* 표지판 읽기 */}
      {words.map((w, i) => {
        const p = stagger(t, 0.4, 0.45, 0.5, i) * wordsOut;
        return p > 0.001 ? (
          <Label key={w.text} x={W.X(w.x)} y={W.Y(-2.55)} size={18} color={C.function} opacity={r2(p)}>
            {w.text}
          </Label>
        ) : null;
      })}
      <MathLabel tex="\text{기울기} = 2x" x={PANEL_X} y={272} size={20} color={C.function} />
    </g>
  );
}
