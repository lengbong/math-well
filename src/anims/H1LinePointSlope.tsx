/**
 * 고1 직선의 방정식 — 한 점과 기울기로 직선의 방정식 세우기(point-slope).
 * A(2, 1)을 지나고 기울기가 2인 직선(y = 2x − 3). A에서 직선 위의 점 Q까지 계단을 그리면
 * 작은 계단(가로 1, 세로 2)이 이어 붙은 것이라 늘 세로 = 2 × 가로이다. 직선 밖의 점 R(4, 3)은 이 관계가 깨진다.
 * Q를 (x, y)라 하면 가로 x − 2, 세로 y − 1 → y − 1 = 2(x − 2): 직선 위의 점만 만족하는 식이 곧 직선이다.
 * 색: 주황 가로, 보라 세로, 파란 직선, 청록 Q(레슨의 위젯 CoordLineBuilder와 같다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Grid, Label, Line, MathLabel, Panel, coordWindow, lerp, pulse, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { step: 0, grow: 4, off: 8.5, name: 12.5, rule: 16, end: 20 };

export const meta: AnimMeta = {
  title: "직선 위의 점까지 그린 계단은 늘 '세로 = 기울기 × 가로'라서, 그 관계가 직선의 방정식이 돼요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.step, caption: "A$(2, 1)$을 지나고 기울기가 $2$인 직선이에요. 오른쪽 1칸마다 위로 2칸이에요." },
    { at: T.grow, caption: "Q를 직선을 따라 더 보내면 계단이 커져요. 작은 계단 2개라서 가로 $2$, 세로 $4$예요." },
    { at: T.off, caption: "직선 밖의 점 R$(4, 3)$은 가로 $2$, 세로 $2$예요. 세로가 가로의 2배가 아니에요." },
    { at: T.name, caption: "Q를 $(x, y)$라 하면 가로는 $x - 2$, 세로는 $y - 1$이에요." },
    { at: T.rule, caption: "직선 위의 점만 '세로 $= 2 \\times$ 가로'를 만족해요. 그래서 이 식이 곧 직선이에요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-0.9, 5.1], y: [-1.9, 6.4], box: [14, 18, 200, 266], equal: true });
const A = W.P(2, 1);
const LINE: [Pt, Pt] = [W.P(0.55, -1.9), W.P(4.7, 6.4)];
const R = W.P(4, 3);

const ORANGE = C.number;
const PURPLE = C.algebra;
const BLUE = C.function;
const TEAL = C.brand;

/* ───── 오른쪽 표 ───── */

const COL = { point: 268, run: 338, rise: 404, mark: 448 };
const ROW = { title: 40, head: 82, r1: 114, r2: 144, r3: 174, r4: 204 };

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

/** 표 한 줄: 점 · 가로 · 세로 */
function Row({ y, point, run, rise, show, color = C.ink }: { y: number; point: string; run: string; rise: string; show: number; color?: string }) {
  return (
    <Fade show={show}>
      <MathLabel tex={point} x={COL.point} y={y} size={22} anchor="middle" color={color} />
      <MathLabel tex={run} x={COL.run} y={y} size={22} anchor="middle" color={ORANGE} />
      <MathLabel tex={rise} x={COL.rise} y={y} size={22} anchor="middle" color={PURPLE} />
    </Fade>
  );
}

/** 계단: from에서 가로로 corner까지, 거기서 세로로 to까지 */
function Stairs({ from, to, run = 1, rise = 1, dashed, width = 3 }: { from: Pt; to: Pt; run?: number; rise?: number; dashed?: boolean; width?: number }) {
  const corner: Pt = [to[0], from[1]];
  return (
    <>
      <Line from={from} to={corner} color={ORANGE} width={width} progress={run} dashed={dashed} />
      <Line from={corner} to={to} color={PURPLE} width={width} progress={rise} dashed={dashed} />
    </>
  );
}

export default function H1LinePointSlope({ t }: AnimProps) {
  // 1. 작은 계단 하나
  const run1 = seg(t, 0.4, 1.0);
  const rise1 = seg(t, 1.0, 1.6);
  const showQ = seg(t, 1.6, 2.0);
  const small = seg(t, 1.8, 2.2);
  const row1 = seg(t, 2.4, 3.0);
  // 2. Q가 더 가면 계단이 커진다
  const hideSmall = seg(t, 4.1, 4.3);
  const go = seg(t, 4.4, 5.8);
  const big = seg(t, 5.9, 6.2);
  const ghosts = seg(t, 6.3, 6.9);
  const row2 = seg(t, 7.1, 7.6);
  // 3. 직선 밖의 점 R
  const dimQ = seg(t, 8.7, 9.0);
  const showR = seg(t, 9.0, 9.4);
  const runR = seg(t, 9.5, 10.0);
  const riseR = seg(t, 10.0, 10.5);
  const row3 = seg(t, 10.7, 11.2);
  // 4. Q를 (x, y)로
  const hideR = seg(t, 12.7, 13.0);
  const backQ = seg(t, 13.0, 13.3);
  const rename = seg(t, 13.5, 14.0);
  const row4 = seg(t, 14.3, 14.8);
  // 5. 세로 = 2 × 가로가 곧 직선
  const rule = seg(t, 16.3, 16.7);
  const eq = seg(t, 16.9, 17.4);
  const glow = pulse(t, 17.9, 1.2);

  // Q: (3, 3)에서 (4, 5)로 직선을 따라 간다
  const qx = lerp(3, 4, go);
  const Q = W.P(qx, 2 * qx - 3);
  const qStairs = 1 - 0.85 * dimQ * (1 - backQ);
  const rFade = showR * (1 - hideR);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} xLabel="x" yLabel="y" origin xTicks={[2, 3, 4]} yTicks={[-1, 1, 2, 3, 4, 5, 6]} />

      {/* 작은 계단 두 개(점선): 큰 계단이 작은 계단을 이어 붙인 것 */}
      <Fade show={ghosts * (1 - dimQ * (1 - backQ))}>
        <Stairs from={A} to={W.P(3, 3)} dashed width={2} />
        <Stairs from={W.P(3, 3)} to={W.P(4, 5)} dashed width={2} />
      </Fade>

      {/* A에서 Q까지의 계단 */}
      <g opacity={qStairs}>
        <Stairs from={A} to={Q} run={go > 0 ? 1 : run1} rise={go > 0 ? 1 : rise1} />
        {/* 가로 1·세로 2(작은 계단) */}
        <Fade show={small * (1 - hideSmall)}>
          <Label x={W.X(2.5)} y={W.Y(1) + 13} size={18} color={ORANGE} weight="bold">
            1
          </Label>
          <Label x={W.X(3) + 9} y={W.Y(2)} size={18} anchor="start" color={PURPLE} weight="bold">
            2
          </Label>
        </Fade>
        {/* 가로 2·세로 4 → x − 2, y − 1 */}
        <Fade show={big * (1 - rename)}>
          <Label x={W.X(3)} y={W.Y(1) + 13} size={18} color={ORANGE} weight="bold">
            2
          </Label>
          <Label x={W.X(4) + 9} y={W.Y(4)} size={18} anchor="start" color={PURPLE} weight="bold">
            4
          </Label>
        </Fade>
        <Fade show={rename}>
          <MathLabel tex="x - 2" x={W.X(3)} y={W.Y(1) + 14} size={20} anchor="middle" valign="middle" color={ORANGE} />
          <MathLabel tex="y - 1" x={W.X(4) + 9} y={W.Y(4)} size={20} anchor="start" valign="middle" color={PURPLE} />
        </Fade>
      </g>

      {/* 직선 밖의 점 R과 그 계단 */}
      <Fade show={rFade}>
        <Stairs from={A} to={R} run={runR} rise={riseR} dashed />
        <Fade show={runR}>
          <Label x={W.X(3)} y={W.Y(1) + 13} size={18} color={ORANGE} weight="bold" halo>
            2
          </Label>
        </Fade>
        <Fade show={riseR}>
          <Label x={W.X(4) + 9} y={W.Y(2)} size={18} anchor="start" color={PURPLE} weight="bold">
            2
          </Label>
        </Fade>
        <Dot at={R} r={6} color={C.bad} />
        <Label x={R[0] + 10} y={R[1] - 2} size={20} anchor="start" color={C.bad} weight="bold">
          R
        </Label>
      </Fade>

      {/* 직선 */}
      <Line from={LINE[0]} to={LINE[1]} color={BLUE} width={3 + 2.5 * glow} />

      {/* A와 Q */}
      <Dot at={A} r={5.5} color={C.ink} />
      <Label x={A[0] - 10} y={A[1] - 12} size={20} anchor="end" weight="bold">
        A
      </Label>
      <Fade show={showQ}>
        <Dot at={Q} r={6.5} color={TEAL} />
        <Fade show={1 - rename}>
          <Label x={Q[0] - 10} y={Q[1] - 12} size={20} anchor="end" color={TEAL} weight="bold">
            Q
          </Label>
        </Fade>
        <Fade show={rename}>
          <MathLabel tex="\text{Q}(x, y)" x={Q[0] - 10} y={Q[1] - 12} size={20} anchor="end" valign="middle" color={TEAL} />
        </Fade>
      </Fade>

      {/* 오른쪽 표: 점 · 가로 · 세로 */}
      <MathLabel tex="\text{A}(2, 1),\ m = 2" x={(COL.point + COL.mark) / 2} y={ROW.title} size={22} anchor="middle" />
      <Fade show={row1}>
        <Label x={COL.point} y={ROW.head} size={18} color={C.inkSoft}>
          점
        </Label>
        <Label x={COL.run} y={ROW.head} size={18} color={ORANGE} weight="bold">
          가로
        </Label>
        <Label x={COL.rise} y={ROW.head} size={18} color={PURPLE} weight="bold">
          세로
        </Label>
      </Fade>
      <Row y={ROW.r1} point="(3, 3)" run="1" rise="2" show={row1} color={TEAL} />
      <Check y={ROW.r1} show={row1} />
      <Row y={ROW.r2} point="(4, 5)" run="2" rise="4" show={row2} color={TEAL} />
      <Check y={ROW.r2} show={row2} />
      <Row y={ROW.r3} point="(4, 3)" run="2" rise="2" show={row3} color={C.bad} />
      <Cross y={ROW.r3} show={row3} />
      <Row y={ROW.r4} point="(x, y)" run="x - 2" rise="y - 1" show={row4} color={TEAL} />

      {/* 세로 = 2 × 가로 */}
      <Fade show={rule}>
        <Label x={350} y={238} size={18} color={C.inkSoft}>
          세로 = 2 × 가로
        </Label>
      </Fade>
      <Fade show={eq}>
        <Panel x={252} y={252} w={196} h={38} />
        <MathLabel tex="\textcolor{algebra}{y - 1} = 2(\textcolor{number}{x - 2})" x={350} y={271} size={24} anchor="middle" valign="middle" />
      </Fade>
    </g>
  );
}
