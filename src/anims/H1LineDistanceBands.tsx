/**
 * 고1 점과 직선 사이의 거리 — 거리 띠 한 칸마다 값이 5(= √(3² + 4²))씩 커지는 까닭.
 * 직선 3x + 4y − 12 = 0 위의 점 P(4, 0)은 넣은 값이 0. 오른쪽으로 1칸마다 값 +3(3칸 → 9), 위로 1칸마다 +4(4칸 → 16),
 * (7, 4)에서 값 25. 이 계단(가로 3, 세로 4)의 빗변은 직선에 수직이고 길이 √(3² + 4²) = 5라 거리 띠 5칸을 건넌다.
 * 그래서 띠 한 칸마다 값은 25 ÷ 5 = 5씩 커지고, 거리 = 값 ÷ 5.
 * 색: 파란 직선, 초록 거리 띠·빗변, 주황 넣은 값, 보라 띠 한 칸의 값(레슨의 위젯 CoordLineFootGap과 같다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Grid, Label, Line, MathLabel, Panel, RightAngle, coordWindow, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, right: 3.5, up: 8, hyp: 12.5, per: 16, end: 20 };

export const meta: AnimMeta = {
  title: "직선에 수직인 계단(가로 3, 세로 4)으로 가면 값은 25, 거리는 5 늘어서, 거리 띠 한 칸마다 값이 5씩 커져요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "직선 $3x + 4y - 12 = 0$ 위의 점 P$(4, 0)$은 넣은 값이 $0$이에요. 초록 점선은 거리 띠예요." },
    { at: T.right, caption: "P를 오른쪽으로 1칸 옮길 때마다 값이 $3$씩 커져요. 3칸이면 $9$예요." },
    { at: T.up, caption: "위로 1칸 옮길 때마다 값이 $4$씩 커져요. 4칸이면 $16$, 모두 $25$예요." },
    { at: T.hyp, caption: "이 계단의 빗변은 직선과 수직이고 길이가 $5$예요. 거리 띠를 5칸 건넜어요." },
    { at: T.per, caption: "띠를 한 칸 건널 때마다 값이 $5$씩 커져요. 그래서 거리는 값 ÷ $5$예요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [1.9, 8.5], y: [-1.3, 5.2], box: [6, 8, 284, 284], equal: true });
const P0 = W.P(4, 0);
const CORNER = W.P(7, 0);
const P1 = W.P(7, 4);

/** 3x + 4y = k 인 직선을 창 안에서 자른 두 끝 */
function level(k: number): [Pt, Pt] {
  const [x0, x1] = W.x;
  const [y0, y1] = W.y;
  const cand: [number, number][] = [
    [x0, (k - 3 * x0) / 4],
    [x1, (k - 3 * x1) / 4],
    [(k - 4 * y0) / 3, y0],
    [(k - 4 * y1) / 3, y1],
  ];
  const inside = cand.filter(([x, y]) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9).sort((a, b) => a[0] - b[0]);
  const a = inside[0];
  const b = inside[inside.length - 1];
  return [W.P(a[0], a[1]), W.P(b[0], b[1])];
}

/** 직선(값 0)과 거리 띠(값 5, 10, …, 30) */
const LINE = level(12);
const BANDS = [1, 2, 3, 4, 5, 6].map((j) => level(12 + 5 * j));
/** 빗변이 띠를 건너는 곳: P0 + j × (0.6, 0.8) */
const CROSS = [1, 2, 3, 4, 5].map((j) => [4 + 0.6 * j, 0.8 * j] as const);
/** 건너는 곳 옆 글자 자리(띠를 따라 왼쪽 위로) */
const crossLabel = (j: number): Pt => W.P(CROSS[j][0] - 0.34, CROSS[j][1] + 0.26);

const BLUE = C.function;
const GREEN = C.geometry;
const ORANGE = C.number;

/* ───── 오른쪽 셈 ───── */

const COL = { left: 300, right: 468, mid: 384 };
const ROW = { title: 28, value: 66, rule: 92, r1: 118, r2: 154, r3: 192, panel: 222, unit: 242, quot: 272 };

export default function H1LineDistanceBands({ t }: AnimProps) {
  // 2. 오른쪽으로 3칸: 한 칸마다 +3
  const rs = [seg(t, 3.8, 4.4), seg(t, 4.75, 5.35), seg(t, 5.7, 6.3)];
  const r1 = seg(t, 6.7, 7.2);
  // 3. 위로 4칸: 한 칸마다 +4
  const us = [seg(t, 8.3, 8.8), seg(t, 9.05, 9.55), seg(t, 9.8, 10.3), seg(t, 10.55, 11.05)];
  const arrived = seg(t, 11.05, 11.3);
  const r2 = seg(t, 11.4, 11.9);
  // 4. 빗변은 수직, 길이 5, 띠 5칸
  const popsOut = seg(t, 12.6, 12.9);
  const hyp = seg(t, 13.0, 13.8);
  const right = seg(t, 13.8, 14.1);
  const r3 = seg(t, 15.2, 15.6);
  // 5. 띠 한 칸마다 값 5
  const panel = seg(t, 18.1, 18.6);

  // P가 떠나면 출발점 이름표는 좌표만 남기고, P라는 이름은 도착한 점이 가져가요
  const leave = seg(t, 3.55, 3.8);

  const done = (p: number) => (p >= 0.999 ? 1 : 0);
  const value = 3 * rs.reduce((n, p) => n + done(p), 0) + 4 * us.reduce((n, p) => n + done(p), 0);
  const px = 4 + rs.reduce((n, p) => n + p, 0);
  const py = us.reduce((n, p) => n + p, 0);
  const P = W.P(px, py);
  const pops = 1 - popsOut;

  return (
    <g>
      <Grid win={W} />

      {/* 거리 띠와 직선 */}
      {BANDS.map(([a, b], i) => (
        <Line key={i} from={a} to={b} color={GREEN} width={1.6} dashed opacity={0.55} />
      ))}
      <Line from={LINE[0]} to={LINE[1]} color={BLUE} width={3} />

      {/* P가 걸어간 계단(점선) */}
      <Line from={P0} to={[Math.min(P[0], CORNER[0]), P0[1]]} color={C.ink} width={2.2} dashed progress={px > 4.001 ? 1 : 0} />
      <Line from={CORNER} to={P} color={C.ink} width={2.2} dashed progress={py > 0.001 ? 1 : 0} />

      {/* 한 칸마다 늘어난 값 */}
      <Fade show={pops}>
        {rs.map((p, i) => (
          <Fade key={i} show={seg(t, [4.4, 5.35, 6.3][i], [4.4, 5.35, 6.3][i] + 0.25) * done(p)}>
            <Label x={W.X(4.5 + i)} y={W.Y(0.36)} size={18} color={ORANGE} weight="bold" halo>
              +3
            </Label>
          </Fade>
        ))}
        {us.map((p, i) => (
          <Fade key={i} show={seg(t, [8.8, 9.55, 10.3, 11.05][i], [8.8, 9.55, 10.3, 11.05][i] + 0.25) * done(p)}>
            <Label x={W.X(7) + 8} y={W.Y(0.5 + i)} size={18} anchor="start" color={ORANGE} weight="bold" halo>
              +4
            </Label>
          </Fade>
        ))}
      </Fade>

      {/* 빗변: 직선에 수직, 길이 5 */}
      <Line from={P0} to={P1} color={GREEN} width={4} progress={hyp} />
      <Fade show={right}>
        <RightAngle at={P0} u={W.P(4.6, 0.8)} v={W.P(3.2, 0.6)} size={13} color={GREEN} width={2} />
      </Fade>
      {CROSS.map(([x, y], j) => {
        const count = stagger(t, 14.15, 0.2, 0.25, j);
        const val = stagger(t, 16.3, 0.35, 0.3, j);
        const at = crossLabel(j);
        return (
          <g key={j}>
            <Fade show={count}>
              <Dot at={W.P(x, y)} r={4.5} color={GREEN} />
            </Fade>
            <Fade show={count * (1 - val)}>
              <Label x={at[0]} y={at[1]} size={18} color={GREEN} weight="bold" halo>
                {String(j + 1)}
              </Label>
            </Fade>
            <Fade show={val}>
              <Label x={at[0]} y={at[1]} size={18} color={ORANGE} weight="bold" halo>
                {String(5 * (j + 1))}
              </Label>
            </Fade>
          </g>
        );
      })}

      {/* 점 P */}
      <Dot at={P0} r={4} color={C.paper} />
      <Dot at={P} r={6} color={C.ink} />
      <Fade show={1 - leave}>
        <Label x={P0[0] - 10} y={P0[1] + 16} size={18} anchor="end" weight="bold" halo>
          P(4, 0)
        </Label>
      </Fade>
      <Fade show={leave}>
        <Label x={P0[0] - 10} y={P0[1] + 16} size={18} anchor="end" weight="bold" halo>
          (4, 0)
        </Label>
      </Fade>
      <Fade show={arrived}>
        <Label x={P1[0] + 10} y={P1[1] - 12} size={18} anchor="start" weight="bold" halo>
          P(7, 4)
        </Label>
      </Fade>

      {/* 오른쪽 셈 */}
      <MathLabel tex="3x + 4y - 12" x={COL.mid} y={ROW.title} size={22} anchor="middle" />
      <Label x={COL.left} y={ROW.value} size={18} anchor="start" color={C.inkSoft}>
        P를 넣은 값
      </Label>
      <Label x={COL.right} y={ROW.value} size={30} anchor="end" color={ORANGE} weight="bold">
        {String(value)}
      </Label>
      <Line from={[COL.left, ROW.rule]} to={[COL.right, ROW.rule]} color={C.line} width={1.5} />
      <Fade show={r1}>
        <Label x={COL.left} y={ROW.r1} size={18} anchor="start">
          가로 3칸
        </Label>
        <MathLabel tex="3 \cdot 3 = \textcolor{number}{9}" x={COL.right} y={ROW.r1} size={20} anchor="end" />
      </Fade>
      <Fade show={r2}>
        <Label x={COL.left} y={ROW.r2} size={18} anchor="start">
          세로 4칸
        </Label>
        <MathLabel tex="4 \cdot 4 = \textcolor{number}{16}" x={COL.right} y={ROW.r2} size={20} anchor="end" />
      </Fade>
      <Fade show={r3}>
        <Label x={COL.left} y={ROW.r3} size={18} anchor="start" color={GREEN} weight="bold">
          빗변
        </Label>
        <MathLabel tex="\sqrt{3^2 + 4^2} = \textcolor{geometry}{5}" x={COL.right} y={ROW.r3} size={20} anchor="end" />
      </Fade>
      <Fade show={panel}>
        <Panel x={COL.left - 4} y={ROW.panel} w={COL.right - COL.left + 8} h={68} />
        <Label x={COL.mid} y={ROW.unit} size={18} color={C.algebra} weight="bold">
          띠 한 칸의 값
        </Label>
        <MathLabel tex="\textcolor{number}{25} \div \textcolor{geometry}{5} = \textcolor{algebra}{5}" x={COL.mid} y={ROW.quot} size={24} anchor="middle" />
      </Fade>
    </g>
  );
}
