/**
 * 중1 순서쌍과 좌표 — 점 하나를 정하려면 수가 몇 개 필요할까.
 * 수직선에서는 4 하나로 점이 정해진다. 세로축이 생겨 평면이 되면 '오른쪽으로 4'인 점은 세로줄 위에 끝없이 많다.
 * '위로 2'까지 알아야 점 P(4, 2) 하나로 정해진다. 순서를 바꾼 Q(2, 4)는 오른쪽 2, 위로 4 — 다른 점이다.
 * 가로 걸음은 주황, 세로 걸음은 파랑(레슨·보물 지도 위젯과 같은 약속).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, Line, MathLabel, coordWindow, mix, num, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, plane: 3, pin: 7, swap: 11, sum: 15, end: 18 };

export const meta: AnimMeta = {
  title: "점 하나를 정하는 두 수",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "수직선 위의 점은 수 하나로 정해져요. 4라고 하면 바로 이 점이에요." },
    { at: T.plane, caption: "평면에서는 '오른쪽으로 4'만으로는 모자라요. 이 세로줄 위 어디든 될 수 있어요." },
    { at: T.pin, caption: "'위로 2'까지 알아야 점이 하나로 정해져요. 이 점을 $\\text{P}(4, 2)$로 나타내요." },
    { at: T.swap, caption: "순서를 바꾼 $\\text{Q}(2, 4)$는 오른쪽으로 2, 위로 4. 전혀 다른 점이에요." },
    { at: T.sum, caption: "평면의 점은 (가로, 세로) 순서로 쓴 두 수로 정해져요. 순서가 바뀌면 다른 점이에요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-0.6, 5.6], y: [-0.5, 5.4], box: [40, 22, 270, 236], equal: true });
const X0 = W.X(0);
const Y0 = W.Y(0);
/** 오른쪽 '이름표' 칸의 가운데 */
const PX = 396;

/** 후보 점(속이 빈 동그라미) */
function Ring({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return <circle cx={W.X(x)} cy={W.Y(y)} r={6} opacity={opacity} style={{ fill: C.paper, stroke: C.brand, strokeWidth: 2.5 }} />;
}

export default function M1OrderedPairPin({ t }: AnimProps) {
  // 1. 수직선: 4 하나로 점 하나
  const a1 = seg(t, 0.4, 1.3);
  const dot1 = seg(t, 1.2, 1.5);
  // 2. 평면: 오른쪽으로 4인 점은 세로줄 위에 여럿
  const yAxis = seg(t, 3.2, 4.0);
  const grid = seg(t, 3.8, 4.4);
  const hollow = seg(t, 4.1, 4.5);
  const vline = seg(t, 4.4, 5.0);
  const cands = [0, 1, 2, 3, 4].map((k) => seg(t, 4.8 + 0.2 * k, 5.1 + 0.2 * k));
  const qmark = seg(t, 5.9, 6.3);
  // 3. 위로 2까지: P(4, 2)
  const b1 = seg(t, 7.2, 8.0);
  const keep = seg(t, 8.0, 8.5);
  const pLabel = seg(t, 8.5, 8.9);
  const code1 = seg(t, 8.6, 9.2);
  // 4. 순서를 바꾸면: Q(2, 4)
  const dimP = seg(t, 11.1, 11.5) - seg(t, 15.2, 15.7);
  const a2 = seg(t, 11.5, 12.3);
  const b2 = seg(t, 12.3, 13.1);
  const q = seg(t, 13.1, 13.5);
  const code2 = seg(t, 13.5, 14.1);
  // 5. (가로, 세로)
  const neq = seg(t, 15.2, 15.7);
  const head = seg(t, 15.8, 16.4);

  const pathP = 1 - 0.6 * dimP;

  return (
    <g>
      {/* 모눈과 축 */}
      <Fade show={grid}>
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={`g${v}`}>
            <Line from={[W.X(v), Y0]} to={[W.X(v), W.Y(5.3)]} color={C.line} width={1} />
            <Line from={[X0, W.Y(v)]} to={[W.X(5.4), W.Y(v)]} color={C.line} width={1} />
          </g>
        ))}
      </Fade>
      <Arrow from={[W.left, Y0]} to={[W.right + 8, Y0]} color={C.inkSoft} width={2} headSize={10} />
      {[0, 1, 2, 3, 4, 5].map((v) => (
        <g key={`x${v}`}>
          <Line from={[W.X(v), Y0 - 5]} to={[W.X(v), Y0 + 5]} color={C.inkSoft} width={2} />
          <Label x={W.X(v)} y={Y0 + 8} size={18} valign="top" color={C.inkSoft}>
            {num(v)}
          </Label>
        </g>
      ))}
      <Arrow from={[X0, Y0]} to={[X0, W.top - 8]} color={C.inkSoft} width={2} headSize={10} progress={yAxis} />
      <Fade show={grid}>
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={`y${v}`}>
            <Line from={[X0 - 5, W.Y(v)]} to={[X0 + 5, W.Y(v)]} color={C.inkSoft} width={2} />
            <Label x={X0 - 9} y={W.Y(v)} size={18} anchor="end" color={C.inkSoft}>
              {num(v)}
            </Label>
          </g>
        ))}
      </Fade>

      {/* 오른쪽으로 4인 점들(세로줄) */}
      <Fade show={1 - keep}>
        <Line from={[W.X(4), Y0]} to={[W.X(4), W.Y(5.25)]} color={C.inkFaint} width={2} dashed progress={vline} />
        {cands.map((c, k) => (
          <Ring key={k} x={4} y={k + 1} opacity={c} />
        ))}
        <Label x={W.X(4) + 16} y={W.Y(5.1)} size={24} color={C.inkSoft} anchor="start" weight="bold" opacity={qmark}>
          ?
        </Label>
      </Fade>

      {/* P: 오른쪽으로 4, 위로 2 */}
      <g opacity={pathP}>
        <Arrow from={[X0, Y0]} to={[W.X(4), Y0]} color={C.gold} width={4} headSize={12} progress={a1} />
        <Arrow from={[W.X(4), Y0]} to={[W.X(4), W.Y(2)]} color={C.function} width={4} headSize={12} progress={b1} />
      </g>
      <Fade show={dot1 * (1 - keep)}>
        <circle cx={W.X(4)} cy={Y0} r={6.5} style={{ fill: mix(C.brand, C.paper, hollow), stroke: C.brand, strokeWidth: 2.5 }} />
      </Fade>
      <Fade show={keep}>
        <Dot at={W.P(4, 2)} r={7} color={C.brand} />
      </Fade>
      <Fade show={pLabel}>
        <Label x={W.X(4) + 12} y={W.Y(2) - 16} size={20} color={C.brand} anchor="start" weight="bold">
          P
        </Label>
      </Fade>

      {/* Q: 오른쪽으로 2, 위로 4 */}
      <Arrow from={[X0, Y0]} to={[W.X(2), Y0]} color={C.gold} width={4} headSize={12} progress={a2} />
      <Arrow from={[W.X(2), Y0]} to={[W.X(2), W.Y(4)]} color={C.function} width={4} headSize={12} progress={b2} />
      <Fade show={q}>
        <Dot at={W.P(2, 4)} r={7} color={C.data} />
        <Label x={W.X(2) + 12} y={W.Y(4) - 16} size={20} color={C.data} anchor="start" weight="bold">
          Q
        </Label>
      </Fade>

      {/* 오른쪽 이름표 */}
      <Fade show={head}>
        <MathLabel tex="(\textcolor{gold}{\text{가로}},\; \textcolor{function}{\text{세로}})" x={PX} y={62} size={24} />
      </Fade>
      <Fade show={code1}>
        <MathLabel tex="\textcolor{brand}{\text{P}}(\textcolor{gold}{4},\, \textcolor{function}{2})" x={PX} y={118} size={30} />
      </Fade>
      <Fade show={neq}>
        <MathLabel tex="\ne" x={PX} y={158} size={30} color={C.inkSoft} />
      </Fade>
      <Fade show={code2}>
        <MathLabel tex="\textcolor{data}{\text{Q}}(\textcolor{gold}{2},\, \textcolor{function}{4})" x={PX} y={198} size={30} />
      </Fade>
    </g>
  );
}
