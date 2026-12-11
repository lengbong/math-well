/**
 * 고2 삼각함수의 그래프 — 한 바퀴 더 돌면 같은 모양(period).
 * 반지름 1인 관람차가 돌 때 칸의 높이(축보다 얼마나 높은지)를 오른쪽 그래프에 옮겨 적으면 y = sin x.
 * 관람차의 반지름과 그래프의 세로 1칸이 같은 길이(64)라서 파란 높이 막대가 그래프의 높이와 똑같다.
 * 두 바퀴(4π)를 돌며 같은 모양이 2π마다 되풀이되는 것(주기 2π)을 보인다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, Line, MathLabel, Plot, coordWindow, polar, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, lap1: 3, extreme: 8.6, lap2: 11.6, period: 16.6, end: 20 };

export const meta: AnimMeta = {
  title: "관람차 칸의 높이를 옮겨 적으면 2π마다 되풀이되는 사인 곡선",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "관람차가 돌면 펜이 칸의 높이를 오른쪽에 그대로 옮겨 적어요." },
    { at: T.lap1, caption: "한 바퀴($2\\pi$)를 도는 동안 높이를 이어 그리면 파도 모양, **사인 곡선**이에요." },
    { at: T.extreme, caption: "칸은 반지름 $1$보다 높이 못 가요. 최댓값 $1$, 최솟값 $-1$이에요." },
    { at: T.lap2, caption: "한 바퀴 더 돌면 칸이 같은 자리를 지나서 같은 모양이 되풀이돼요." },
    { at: T.period, caption: "같은 모양이 $2\\pi$마다 되풀이돼요. 그래서 **주기**는 $2\\pi$예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const HUB: Pt = [92, 150];
const R = 64; // 반지름 1
const G = coordWindow({ x: [0, 4 * Math.PI], y: [-1, 1], box: [196, 150 - R, 250, 2 * R] }); // 세로 1 = 64 (반지름과 같은 길이)
const AXIS_Y = G.Y(0);
const TICK_Y = 262;

/** 돈 각 x(라디안) — 처음 조금, 한 바퀴, 쉬었다가 한 바퀴 더 */
const angleAt = (t: number) => (Math.PI / 3) * seg(t, 0.8, 2.6) + ((5 * Math.PI) / 3) * seg(t, 3.3, 8.3) + 2 * Math.PI * seg(t, 12.0, 16.2);

function Wheel({ x }: { x: number }) {
  const spokes = Array.from({ length: 8 }, (_, k) => polar(HUB, R, x + (k * Math.PI) / 4));
  return (
    <g>
      {/* 받침 */}
      <polyline points={pts([[50, 262], HUB, [134, 262]])} strokeLinejoin="round" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 4 }} />
      <line x1={30} x2={154} y1={262} y2={262} strokeLinecap="round" style={{ stroke: C.line, strokeWidth: 3 }} />
      {/* 바퀴 */}
      {spokes.map((p, k) => (
        <line key={k} x1={HUB[0]} y1={HUB[1]} x2={r2(p[0])} y2={r2(p[1])} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      ))}
      <circle cx={HUB[0]} cy={HUB[1]} r={R * 0.72} style={{ fill: "none", stroke: C.line, strokeWidth: 1.5 }} />
      <circle cx={HUB[0]} cy={HUB[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 3 }} />
      {spokes.slice(1).map((p, k) => (
        <rect key={k} x={r2(p[0] - 7)} y={r2(p[1] - 6)} width={14} height={12} rx={3.5} style={{ fill: C.surface, stroke: C.inkFaint, strokeWidth: 1.5 }} />
      ))}
      <circle cx={HUB[0]} cy={HUB[1]} r={5} style={{ fill: C.inkSoft }} />
    </g>
  );
}

/** 펜(끝이 그래프 위의 점) */
function Pen({ at }: { at: Pt }) {
  const body: Pt[] = [
    [0, 0],
    [4, -9],
    [18, -23],
    [23, -18],
    [9, -4],
  ];
  return (
    <g>
      <polygon points={pts(body.map((p) => [at[0] + p[0], at[1] + p[1]] as Pt))} strokeLinejoin="round" style={{ fill: C.gold, stroke: C.ink, strokeWidth: 1.5 }} />
      <Dot at={at} r={4.5} color={C.function} />
    </g>
  );
}

const TICKS = [
  { at: Math.PI, tex: "\\pi" },
  { at: 2 * Math.PI, tex: "2\\pi" },
  { at: 3 * Math.PI, tex: "3\\pi" },
  { at: 4 * Math.PI, tex: "4\\pi" },
];

export default function H2TrigWheel({ t }: AnimProps) {
  const x = angleAt(t);
  const P = polar(HUB, R, x); // 칸(바퀴 위의 점)
  const pen: Pt = [G.X(x), G.Y(Math.sin(x))];
  const drawing = x > 0.001;

  const heightLabel = seg(t, 2.2, 2.6) * (1 - seg(t, 3.0, 3.3));
  const penShow = 1 - seg(t, 16.7, 17.1); // 다 그리고 나면 펜을 치운다
  const name = seg(t, 7.9, 8.3);
  const radius1 = seg(t, 8.8, 9.2);
  const extremes = seg(t, 9.0, 9.8);
  const maxLabel = seg(t, 9.6, 10.0);
  const minLabel = seg(t, 9.8, 10.2);
  const ghost = seg(t, 11.7, 12.1);
  const arrow1 = seg(t, 16.8, 17.5);
  const arrow2 = seg(t, 17.3, 18.0);

  return (
    <g>
      {/* 축 높이(0)와 ±1 안내선 */}
      <line x1={24} x2={G.left} y1={AXIS_Y} y2={AXIS_Y} strokeDasharray="5 5" style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {[1, -1].map((v) => (
        <line key={v} x1={G.left} x2={G.right} y1={G.Y(v)} y2={G.Y(v)} strokeDasharray="5 5" style={{ stroke: C.line, strokeWidth: 1.2 }} />
      ))}
      {TICKS.map((k) => (
        <line key={k.tex} x1={r2(G.X(k.at))} x2={r2(G.X(k.at))} y1={AXIS_Y + 6} y2={TICK_Y - 14} strokeDasharray="2 5" style={{ stroke: C.line, strokeWidth: 1.2 }} />
      ))}

      {/* 최댓값·최솟값 */}
      <Line from={[HUB[0], G.Y(1)]} to={[G.right, G.Y(1)]} color={C.geometry} width={1.8} dashed progress={extremes} />
      <Line from={[HUB[0], G.Y(-1)]} to={[G.right, G.Y(-1)]} color={C.geometry} width={1.8} dashed progress={extremes} />

      {/* 그래프 축 */}
      <Arrow from={[G.left - 4, AXIS_Y]} to={[G.right + 20, AXIS_Y]} color={C.inkSoft} width={2} headSize={9} />
      <Arrow from={[G.left, G.Y(-1) + 18]} to={[G.left, G.Y(1) - 22]} color={C.inkSoft} width={2} headSize={9} />
      <MathLabel tex="x" x={G.right + 24} y={AXIS_Y + 6} size={20} anchor="end" valign="top" color={C.inkSoft} />
      <MathLabel tex="y" x={G.left + 10} y={G.Y(1) - 26} size={20} anchor="start" valign="middle" color={C.inkSoft} />
      {/* 1, −1은 선 바로 위·아래에 — 초록 최댓값·최솟값 선이 글자를 지나가지 않게 */}
      <MathLabel tex="1" x={G.left - 7} y={G.Y(1) - 3} size={18} anchor="end" valign="bottom" color={C.inkSoft} />
      <MathLabel tex="-1" x={G.left - 7} y={G.Y(-1) + 4} size={18} anchor="end" valign="top" color={C.inkSoft} />
      {TICKS.map((k) => (
        <g key={k.tex}>
          <line x1={r2(G.X(k.at))} x2={r2(G.X(k.at))} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <MathLabel tex={k.tex} x={G.X(k.at)} y={TICK_Y} size={20} valign="middle" color={C.inkSoft} />
        </g>
      ))}

      {/* 관람차 */}
      <Wheel x={x} />
      {/* 반지름 1 */}
      <Fade show={radius1}>
        <line x1={HUB[0]} y1={HUB[1]} x2={HUB[0]} y2={HUB[1] - R} style={{ stroke: C.geometry, strokeWidth: 2.5 }} />
        <MathLabel tex="1" x={HUB[0] - 10} y={HUB[1] - R / 2} size={20} anchor="end" valign="middle" color={C.geometry} />
      </Fade>
      <line x1={HUB[0]} y1={HUB[1]} x2={r2(P[0])} y2={r2(P[1])} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2 }} />
      {Math.abs(P[1] - AXIS_Y) > 0.5 && (
        <line x1={r2(P[0])} x2={r2(P[0])} y1={AXIS_Y} y2={r2(P[1])} style={{ stroke: C.function, strokeWidth: 5 }} />
      )}

      {/* 그래프 */}
      <Fade show={ghost}>
        <Plot win={G} f={Math.sin} from={2 * Math.PI} to={4 * Math.PI} color={C.inkFaint} width={1.8} dashed />
      </Fade>
      {drawing && <Plot win={G} f={Math.sin} from={0} to={x} width={3} />}
      {Math.abs(pen[1] - AXIS_Y) > 0.5 && <line x1={r2(pen[0])} x2={r2(pen[0])} y1={AXIS_Y} y2={r2(pen[1])} style={{ stroke: C.function, strokeWidth: 5 }} opacity={0.45} />}

      <Fade show={heightLabel}>
        <Label x={G.X(Math.PI / 3) + 8} y={AXIS_Y - 28} size={18} anchor="start" color={C.function} weight="bold">
          높이
        </Label>
      </Fade>

      {/* 옮겨 적기: 칸 → 펜 */}
      <Fade show={penShow}>
        <line x1={r2(P[0])} x2={r2(pen[0])} y1={r2(P[1])} y2={r2(pen[1])} strokeDasharray="5 4" style={{ stroke: C.function, strokeWidth: 1.5 }} opacity={0.8} />
      </Fade>
      <rect x={r2(P[0] - 9)} y={r2(P[1] - 7.5)} width={18} height={15} rx={4} style={{ fill: C.brand, stroke: C.paper, strokeWidth: 2 }} />
      <Fade show={penShow}>
        <Pen at={pen} />
      </Fade>

      {/* 이름·최댓값·최솟값 */}
      <Fade show={name}>
        <MathLabel tex="y = \sin x" x={G.X(1.5 * Math.PI)} y={100} size={22} color={C.function} />
      </Fade>
      <Fade show={maxLabel}>
        <Label x={G.right + 2} y={G.Y(1) - 15} size={18} anchor="end" color={C.geometry} weight="bold">
          최댓값 1
        </Label>
      </Fade>
      <Fade show={minLabel}>
        <Label x={G.right + 2} y={G.Y(-1) + 18} size={18} anchor="end" color={C.geometry} weight="bold">
          최솟값 −1
        </Label>
      </Fade>

      {/* 주기 */}
      <Arrow from={[G.X(0), 42]} to={[G.X(2 * Math.PI), 42]} head="both" color={C.algebra} width={2} headSize={9} progress={arrow1} />
      <Arrow from={[G.X(2 * Math.PI), 42]} to={[G.X(4 * Math.PI), 42]} head="both" color={C.algebra} width={2} headSize={9} progress={arrow2} />
      <Fade show={seg(t, 17.3, 17.7)}>
        <MathLabel tex="한 주기 2\pi" x={G.X(Math.PI)} y={24} size={20} color={C.algebra} />
      </Fade>
      <Fade show={seg(t, 17.8, 18.2)}>
        <MathLabel tex="한 주기 2\pi" x={G.X(3 * Math.PI)} y={24} size={20} color={C.algebra} />
      </Fade>
    </g>
  );
}
