/**
 * 고1 두 직선의 평행과 수직 — 계단을 90° 돌리면 수직.
 * 직선 l₁의 계단은 가로 3, 세로 2(기울기 2/3). 가로·세로만 바꾼 계단(위로 3, 오른쪽으로 2)은 기울기 3/2라 직각이 아니다.
 * 계단(직각삼각형)을 통째로 90° 돌리면 가로 3은 일어서서 세로 3, 세로 2는 왼쪽으로 누워 가로 −2 → 기울기 −3/2.
 * 바꾼 계단과 돌린 계단은 가로의 방향만 다르다: 가로·세로가 바뀌어 역수, 한쪽이 뒤집혀 부호 반대.
 * 색: 주황 가로, 보라 세로, 파란 l₁, 분홍 l₂(레슨의 위젯 CoordLineSlopePair와 같다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Grid, Label, Line, MathLabel, RightAngle, alpha, arcPath, coordWindow, mix, pulse, rotate, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { base: 0, swap: 4, turn: 8, read: 12, rule: 16, end: 20 };

export const meta: AnimMeta = {
  title: "계단을 90° 돌리면 가로와 세로가 자리를 바꾸고 한쪽이 뒤집혀서, 기울기가 역수에 부호가 반대인 수직인 직선이 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.base, caption: "파란 직선 $l_1$의 계단은 가로 $3$, 세로 $2$예요. 기울기는 $\\frac{2}{3}$예요." },
    { at: T.swap, caption: "가로와 세로만 바꾼 계단은 기울기가 $\\frac{3}{2}$이에요. 두 직선이 직각으로 만나지 않아요." },
    { at: T.turn, caption: "이번엔 계단을 통째로 $90^\\circ$ 돌려요. 가로 $3$은 일어서고, 세로 $2$는 왼쪽으로 누워요." },
    { at: T.read, caption: "돌린 계단은 가로 $-2$, 세로 $3$이라 기울기가 $-\\frac{3}{2}$이에요. 두 직선이 수직이에요." },
    { at: T.rule, caption: "가로·세로가 자리를 바꿔 역수가 되고, 한쪽이 뒤집혀 부호까지 반대가 돼요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-2.7, 3.8], y: [-1.6, 4.4], box: [6, 10, 262, 280], equal: true });

/** 계단이 붙은 점(돌리는 중심) */
const A = W.P(0, 0);
/** l₁의 계단: 가로 3 → 세로 2 */
const B = W.P(3, 0);
const H = W.P(3, 2);
/** 가로·세로만 바꾼 계단: 위로 3 → 오른쪽으로 2 (돌린 계단과 꺾이는 곳이 같다) */
const TOP = W.P(0, 3);
const SW = W.P(2, 3);
/** 계단 길이 글자 자리(돌리기 전) */
const LAB3 = W.P(1.5, -0.36);
const LAB2 = W.P(3.3, 1);

/** A를 지나고 방향이 d인 직선을 창 안에서 자른 두 끝 */
function through(d: Pt): [Pt, Pt] {
  let lo = -Infinity;
  let hi = Infinity;
  const lims: [number, number, number][] = [
    [d[0], W.x[0] + 0.05, W.x[1] - 0.05],
    [d[1], W.y[0] + 0.05, W.y[1] - 0.05],
  ];
  for (const [q, a, b] of lims) {
    if (q === 0) continue;
    lo = Math.max(lo, Math.min(a / q, b / q));
    hi = Math.min(hi, Math.max(a / q, b / q));
  }
  return [W.P(lo * d[0], lo * d[1]), W.P(hi * d[0], hi * d[1])];
}
const L1 = through([3, 2]);
const LSW = through([2, 3]);
const L2 = through([-2, 3]);

/** 두 직선 사이 각(바꾼 계단은 직각이 아니다) */
const A_L1 = Math.atan2(2, 3);
const A_SW = Math.atan2(3, 2);

const ORANGE = C.number;
const PURPLE = C.algebra;
const BLUE = C.function;
const PINK = C.data;

/* ───── 오른쪽 표 ───── */

const COL = { key: 290, keyEnd: 318, value: 330, turn: 356, land: 345, note: 382, mark: 460 };
const ROW = { head: 40, r1: 94, note1: 130, r2: 170, note2: 210, r3: 252 };

function Check({ y, show }: { y: number; show: number }) {
  const x = COL.mark;
  return (
    <Fade show={show}>
      <Line from={[x - 6, y]} to={[x - 2, y + 5]} color={C.good} width={3} />
      <Line from={[x - 2, y + 5]} to={[x + 7, y - 6]} color={C.good} width={3} />
    </Fade>
  );
}

function Cross({ y, show }: { y: number; show: number }) {
  const x = COL.mark;
  return (
    <Fade show={show}>
      <Line from={[x - 6, y - 6]} to={[x + 6, y + 6]} color={C.bad} width={3} />
      <Line from={[x - 6, y + 6]} to={[x + 6, y - 6]} color={C.bad} width={3} />
    </Fade>
  );
}

/** 화살촉 하나(끝 tip, from에서 tip으로 가는 방향) */
function Head({ from, tip, color, show }: { from: Pt; tip: Pt; color: string; show: number }) {
  if (!(show > 0.001)) return null;
  const l = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const u: Pt = [(tip[0] - from[0]) / l, (tip[1] - from[1]) / l];
  const len = 12;
  const w = 6.5;
  const bx = tip[0] - u[0] * len;
  const by = tip[1] - u[1] * len;
  const d = `M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(bx - u[1] * w).toFixed(1)} ${(by + u[0] * w).toFixed(1)}L${(bx + u[1] * w).toFixed(1)} ${(by - u[0] * w).toFixed(1)}Z`;
  return <path d={d} opacity={show >= 0.999 ? undefined : Math.round(show * 100) / 100} strokeLinejoin="round" style={{ fill: color, stroke: color, strokeWidth: 1 }} />;
}

export default function H1PerpTurnStairs({ t }: AnimProps) {
  // 1. l₁의 계단
  const run1 = seg(t, 0.4, 1.1);
  const rise1 = seg(t, 1.1, 1.7);
  const lab3 = seg(t, 1.1, 1.4);
  const lab2 = seg(t, 1.7, 2.0);
  const row1 = seg(t, 2.2, 2.7);
  // 2. 가로·세로만 바꾼 계단
  const swUp = seg(t, 4.3, 4.9);
  const swRight = seg(t, 4.9, 5.4);
  const swLab = seg(t, 5.4, 5.7);
  const swLine = seg(t, 5.8, 6.5);
  const sector = seg(t, 6.6, 7.0);
  const row2 = seg(t, 7.0, 7.5);
  // 3. 계단을 통째로 90° 돌린다
  const dim = seg(t, 8.15, 8.5);
  const rot = seg(t, 8.6, 10.6);
  const deg = seg(t, 10.6, 10.9);
  const l2 = seg(t, 10.9, 11.6);
  // 4. 돌린 계단 읽기
  const recolor = seg(t, 12.3, 12.9);
  const right = seg(t, 13.1, 13.5);
  const row3 = seg(t, 13.6, 14.1);
  const ok3 = seg(t, 14.2, 14.5);
  // 5. 역수 + 부호 반대
  const note1 = seg(t, 16.3, 16.7);
  const note2 = seg(t, 17.3, 17.7);
  const glowBoth = pulse(t, 16.5, 0.8);
  const glowFlip = pulse(t, 17.5, 0.8);

  const theta = (Math.PI / 2) * rot;
  const Bt = rotate(B, A, theta);
  const Ht = rotate(H, A, theta);
  const lab3At = rotate(LAB3, A, theta);
  const lab2At = rotate(LAB2, A, theta);
  // 일어선 다리(처음 가로)는 세로가 되어 보라로, 누운 다리(처음 세로)는 가로가 되어 주황으로
  const standColor = mix(ORANGE, PURPLE, recolor);
  const lieColor = mix(PURPLE, ORANGE, recolor);
  const copy = dim; // 돌릴 계단(처음에는 l₁의 계단과 포개져 있다)
  const swFade = 1 - 0.7 * dim;
  const origFade = 1 - 0.7 * dim;

  return (
    <g>
      <Grid win={W} />

      {/* 가로·세로만 바꾼 계단과 그 직선(점선) */}
      <g opacity={swFade}>
        <Line from={A} to={TOP} color={PURPLE} width={3} dashed progress={swUp} />
        <Line from={TOP} to={SW} color={ORANGE} width={3} dashed progress={swRight} />
        <Line from={LSW[0]} to={LSW[1]} color={C.inkSoft} width={2.5} dashed progress={swLine} />
      </g>
      <Fade show={sector * (1 - dim)}>
        <path d={arcPath(A, 1.5 * W.ux, A_L1, A_SW, true)} style={{ fill: alpha(C.bad, 0.16), stroke: C.bad, strokeWidth: 2 }} />
      </Fade>
      <Fade show={swLab * (1 - dim)}>
        <Label x={W.X(-0.36)} y={W.Y(1.5)} size={20} color={PURPLE} weight="bold">
          3
        </Label>
        <Label x={W.X(1)} y={W.Y(3.32)} size={20} color={ORANGE} weight="bold">
          2
        </Label>
      </Fade>

      {/* l₁의 계단(돌리기 시작하면 흐려진다) */}
      <g opacity={origFade}>
        <Line from={A} to={B} color={ORANGE} width={3} progress={run1} />
        <Line from={B} to={H} color={PURPLE} width={3} progress={rise1} />
      </g>
      <Fade show={lab3 * (1 - dim)}>
        <Label x={LAB3[0]} y={LAB3[1]} size={20} color={ORANGE} weight="bold">
          3
        </Label>
      </Fade>
      <Fade show={lab2 * (1 - dim)}>
        <Label x={LAB2[0]} y={LAB2[1]} size={20} color={PURPLE} weight="bold">
          2
        </Label>
      </Fade>

      {/* 가로 다리의 끝이 지나간 자리: 90° */}
      <Fade show={rot > 0.001 ? 1 : 0}>
        <path d={arcPath(A, 3 * W.ux, 0, theta)} fill="none" strokeDasharray="5 5" style={{ stroke: C.inkSoft, strokeWidth: 1.8 }} />
      </Fade>
      <Fade show={deg}>
        <MathLabel tex="90^\circ" x={W.X(1.77)} y={W.Y(1.77)} size={20} anchor="middle" valign="middle" color={C.inkSoft} />
      </Fade>

      {/* 직선 l₁, l₂ */}
      <Line from={L1[0]} to={L1[1]} color={BLUE} width={3} />
      <Line from={L2[0]} to={L2[1]} color={PINK} width={3} progress={l2} />
      <MathLabel tex="l_1" x={W.X(3.35)} y={W.Y(2.23) - 17} size={22} anchor="middle" valign="middle" color={BLUE} />
      <Fade show={l2}>
        <MathLabel tex="l_2" x={W.X(-2.5) + 17} y={W.Y(3.8)} size={22} anchor="middle" valign="middle" color={PINK} />
      </Fade>
      <Fade show={right}>
        <RightAngle at={A} u={W.P(-3, -2)} v={W.P(2, -3)} size={14} color={C.ink} width={2} />
      </Fade>

      {/* 돌리는 계단 */}
      <Fade show={copy}>
        <Line from={A} to={Bt} color={standColor} width={3 + 2.5 * glowBoth} />
        <Line from={Bt} to={Ht} color={lieColor} width={3 + 2.5 * Math.max(glowBoth, glowFlip)} />
        <Head from={A} tip={Bt} color={standColor} show={recolor} />
        <Head from={Bt} tip={Ht} color={lieColor} show={recolor} />
        <Label x={lab3At[0]} y={lab3At[1]} size={20} color={standColor} weight="bold">
          3
        </Label>
        <Fade show={1 - recolor}>
          <Label x={lab2At[0]} y={lab2At[1]} size={20} color={lieColor} weight="bold">
            2
          </Label>
        </Fade>
        <Fade show={recolor}>
          <Label x={lab2At[0]} y={lab2At[1]} size={20} color={lieColor} weight="bold">
            −2
          </Label>
        </Fade>
      </Fade>

      <Dot at={A} r={5.5} color={C.ink} />

      {/* 오른쪽 표: 기울기 = 세로 ÷ 가로 */}
      <MathLabel
        tex="\text{기울기} = \frac{\textcolor{algebra}{\text{세로}}}{\textcolor{number}{\text{가로}}}"
        x={(COL.key + 468) / 2}
        y={ROW.head}
        size={22}
        anchor="middle"
      />
      <Fade show={row1}>
        <Line from={[COL.key, ROW.r1]} to={[COL.keyEnd, ROW.r1]} color={BLUE} width={3} />
        <MathLabel tex="\frac{\textcolor{algebra}{2}}{\textcolor{number}{3}}" x={COL.value} y={ROW.r1} size={24} anchor="start" />
      </Fade>
      <Fade show={row2}>
        <Line from={[COL.key, ROW.r2]} to={[COL.keyEnd, ROW.r2]} color={C.inkSoft} width={2.5} dashed />
        <MathLabel tex="\frac{\textcolor{algebra}{3}}{\textcolor{number}{2}}" x={COL.value} y={ROW.r2} size={24} anchor="start" />
      </Fade>
      <Cross y={ROW.r2} show={row2} />
      <Fade show={row3}>
        <Line from={[COL.key, ROW.r3]} to={[COL.keyEnd, ROW.r3]} color={PINK} width={3} />
        <MathLabel tex="\frac{\textcolor{algebra}{3}}{\textcolor{number}{-2}} = -\frac{3}{2}" x={COL.value} y={ROW.r3} size={24} anchor="start" />
      </Fade>
      <Check y={ROW.r3} show={ok3} />
      {/* 2/3 → 3/2 → −3/2: 가로·세로를 바꾸면 역수, 한쪽을 뒤집으면 부호 반대 */}
      <Arrow from={[COL.turn, ROW.r1 + 2]} to={[COL.land, ROW.r2 - 28]} bend={-0.5} width={2} headSize={8} progress={note1} />
      <Fade show={note1}>
        <Label x={COL.note} y={ROW.note1} size={18} anchor="start" weight="bold">
          역수
        </Label>
      </Fade>
      <Arrow from={[COL.turn, ROW.r2 + 2]} to={[COL.land, ROW.r3 - 28]} bend={-0.5} width={2} headSize={8} progress={note2} />
      <Fade show={note2}>
        <Label x={COL.note} y={ROW.note2} size={18} anchor="start" weight="bold">
          부호 반대
        </Label>
      </Fade>
    </g>
  );
}
