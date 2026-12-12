/**
 * 고3 쌍곡선 — 두 줄의 차가 같은 점(difference).
 * 핀 F(5, 0), F′(−5, 0), 두 줄의 차 6(a = 3). 꼭짓점 (3, 0)에서 두 줄은 2와 8.
 * "F에서 r, F′에서 r + 6"인 곳 = F 둘레 반지름 r인 원(파랑)과 F′ 둘레 반지름 r + 6인 원(주황)이 만나는 곳.
 *   두 식을 빼면 20x = 12r + 36, 곧 x = (3r + 9)/5 — r을 2에서 4.6까지 키우면 교점이 오른쪽 갈래 x²/9 − y²/16 = 1을 그린다.
 * 핀의 역할을 바꾸면(F′에서 r, F에서 r + 6) 왼쪽 갈래. 마지막: P(3.6, √7.04)에서 두 줄 3과 9, 차 6.
 * 아래 막대는 위젯 H3ConicHyperbolaPins처럼 두 줄의 왼쪽 끝을 맞춰 겹치고 남는 보라 부분이 차다.
 * 원은 그림 밖으로 나가지 않게 교점 근처의 원호만 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, MathLabel, alpha, arcPath, coordWindow, lerp, pathOf, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { vertex: 0, right: 3.6, left: 9.0, both: 13.6, end: 17.6 };

export const meta: AnimMeta = {
  title: "두 초점에서 거리가 r과 r + 6인 두 원의 교점을 따라가면 두 줄의 차가 6으로 같은 점들이 쌍곡선의 두 갈래를 그린다",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.vertex, caption: "두 핀 사이의 점 P에서 F까지는 $2$, F′까지는 $8$이에요. 두 줄의 차는 $6$이에요." },
    { at: T.right, caption: "F에서 $r$, F′에서 $r + 6$인 곳은 두 원이 만나는 곳이에요. $r$을 키우면 그 점이 곡선을 그려요." },
    { at: T.left, caption: "핀을 바꿔 F′에서 $r$, F에서 $r + 6$인 곳을 따라가면 반대쪽에 갈래가 하나 더 생겨요." },
    { at: T.both, caption: "두 갈래를 합쳐 쌍곡선이에요. 어느 점에서나 긴 줄에서 짧은 줄을 빼면 $6$이에요." },
  ],
  still: T.end,
};

const CF = 5;
const D = 6;
const G = coordWindow({ x: [-8.6, 8.6], y: [-5.1, 5.3], box: [12, 6, 468, 246], equal: true });
const F = G.P(CF, 0);
const F2 = G.P(-CF, 0);
const R_MAX = 4.6;

const BLUE = C.function;
const ORANGE = C.gold;
const GREEN = C.geometry;
const PURPLE = C.algebra;
const PEN = C.brand;

/** 오른쪽 갈래: F에서 r, F′에서 r + 6인 위쪽 교점 */
const rightPoint = (r: number): [number, number] => {
  const x = (3 * r + 9) / 5;
  return [x, Math.sqrt(Math.max(0, r * r - (x - CF) ** 2))];
};
/** r = 2부터 r까지의 갈래(side: 1 오른쪽, −1 왼쪽 / up: 1 위, −1 아래) */
const branchPath = (r: number, side: 1 | -1, up: 1 | -1) => {
  if (r <= 2) return "";
  const n = 60;
  return pathOf(
    Array.from({ length: n + 1 }, (_, i) => {
      const [x, y] = rightPoint(2 + ((r - 2) * i) / n);
      return G.P(side * x, up * y);
    }),
  );
};

const DEG = Math.PI / 180;
const M = 14 * DEG;
const Y_CAP = 4.9;

/** 작은 원(반지름 r)의 원호: 두 교점을 잇고 핀 사이 쪽을 지난다 */
function smallArc(center: Pt, r: number, side: 1 | -1) {
  const [x, y] = rightPoint(r);
  const al = Math.atan2(y, x - CF); // 오른쪽 갈래 기준(90°~180°)
  if (side === 1) return arcPath(center, r * G.ux, al - M, 2 * Math.PI - al + M);
  return arcPath(center, r * G.ux, -(Math.PI - al) - M, Math.PI - al + M);
}
/** 큰 원(반지름 r + 6)의 원호: 두 교점 근처, 그림 위아래 끝을 넘지 않게 */
function bigArc(center: Pt, r: number, side: 1 | -1) {
  const R = r + D;
  const [x, y] = rightPoint(r);
  const be = Math.atan2(y, x + CF); // 0°~30°
  const end = Math.min(be + M, Math.asin(Math.min(1, Y_CAP / R)));
  if (side === 1) return arcPath(center, R * G.ux, -end, end);
  return arcPath(center, R * G.ux, Math.PI - end, Math.PI + end);
}

const BAR_X = 150;
const BAR_K = 14;
const ROW_B = 262;
const ROW_O = 282;

export default function H3HyperbolaTwoRipples({ t }: AnimProps) {
  // 장면 1: 꼭짓점의 두 줄
  const vLabels = seg(t, 1.0, 1.5) * (1 - seg(t, 3.8, 4.1));
  // 장면 2: 오른쪽 갈래
  const rArcs = seg(t, 4.2, 4.5) * (1 - seg(t, 9.2, 9.5));
  const rR = lerp(2, R_MAX, seg(t, 4.6, 8.4, (p) => p));
  // 장면 3: 왼쪽 갈래
  const lArcs = seg(t, 9.6, 9.9) * (1 - seg(t, 13.8, 14.1));
  const lR = lerp(2, R_MAX, seg(t, 10.0, 13.0, (p) => p));
  // 장면 4: 한 점에서 3과 9
  const finalP = seg(t, 14.3, 14.7);
  const finalLabels = seg(t, 14.9, 15.3);

  // 지금 연필 P와 그 보임
  let P: [number, number];
  let show: number;
  if (t < 9.4) {
    P = rightPoint(rR);
    show = 1 - seg(t, 9.1, 9.4);
  } else if (t < 14.1) {
    const [x, y] = rightPoint(lR);
    P = [-x, y];
    show = seg(t, 9.6, 9.9) * (1 - seg(t, 13.8, 14.1));
  } else {
    P = rightPoint(3);
    show = finalP;
  }
  const pf = Math.hypot(P[0] - CF, P[1]);
  const pf2 = Math.hypot(P[0] + CF, P[1]);
  const PS = G.P(P[0], P[1]);

  const short = Math.min(pf, pf2);
  const long = Math.max(pf, pf2);

  return (
    <g>
      {/* 가로축 */}
      <line x1={r2(G.left)} y1={r2(G.Y(0))} x2={r2(G.right)} y2={r2(G.Y(0))} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <line x1={r2(G.X(0))} y1={r2(G.top)} x2={r2(G.X(0))} y2={r2(G.bottom)} style={{ stroke: C.line, strokeWidth: 1.5 }} />

      {/* 원호 */}
      <Fade show={rArcs}>
        <path d={smallArc(F, rR, 1)} fill="none" strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 2.2 }} />
        <path d={bigArc(F2, rR, 1)} fill="none" strokeLinecap="round" style={{ stroke: ORANGE, strokeWidth: 2.2 }} />
      </Fade>
      <Fade show={lArcs}>
        <path d={smallArc(F2, lR, -1)} fill="none" strokeLinecap="round" style={{ stroke: ORANGE, strokeWidth: 2.2 }} />
        <path d={bigArc(F, lR, -1)} fill="none" strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 2.2 }} />
      </Fade>

      {/* 갈래 */}
      {([1, -1] as const).map((up) => (
        <g key={up}>
          <path d={branchPath(rR, 1, up)} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 3.5 }} />
          <path d={branchPath(lR, -1, up)} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 3.5 }} />
        </g>
      ))}

      {/* 두 줄 */}
      <g opacity={show}>
        <line x1={r2(F2[0])} y1={r2(F2[1])} x2={r2(PS[0])} y2={r2(PS[1])} strokeLinecap="round" style={{ stroke: ORANGE, strokeWidth: 3 }} />
        <line x1={r2(F[0])} y1={r2(F[1])} x2={r2(PS[0])} y2={r2(PS[1])} strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 3 }} />
        <Dot at={PS} r={6} color={PEN} />
        <Label x={PS[0] + (P[0] >= 0 ? -12 : 12)} y={PS[1] - (P[1] > 1 ? 4 : 16)} size={20} anchor={P[0] >= 0 ? "end" : "start"} color={PEN} weight="bold">
          P
        </Label>
      </g>
      <Fade show={vLabels}>
        <MathLabel tex="2" x={G.X(4)} y={G.Y(0) - 18} size={24} color={BLUE} />
        <MathLabel tex="8" x={G.X(-1)} y={G.Y(0) + 20} size={24} color={ORANGE} />
      </Fade>
      <Fade show={finalLabels}>
        <MathLabel tex="3" x={G.X(4.3) + 16} y={G.Y(1.33)} size={24} color={BLUE} />
        <MathLabel tex="9" x={G.X(-1.4)} y={G.Y(1.11) - 20} size={24} color={ORANGE} />
      </Fade>

      {/* 핀 */}
      <Dot at={F} r={6} color={BLUE} />
      <Dot at={F2} r={6} color={ORANGE} />
      <MathLabel tex="F" x={F[0] + 12} y={F[1] + 18} size={22} color={BLUE} />
      <MathLabel tex="F'" x={F2[0] - 12} y={F2[1] + 18} size={22} color={ORANGE} />

      {/* 아래 막대: 두 줄의 왼쪽 끝을 맞춰 겹친다. 남는 보라 부분 = 차 */}
      <rect
        x={r2(BAR_X + short * BAR_K)}
        y={ROW_B - 9}
        width={r2((long - short) * BAR_K)}
        height={ROW_O - ROW_B + 18}
        style={{ fill: alpha(PURPLE, 0.18), stroke: PURPLE, strokeWidth: 1.5 }}
      />
      <line x1={BAR_X} y1={ROW_B} x2={r2(BAR_X + pf * BAR_K)} y2={ROW_B} style={{ stroke: BLUE, strokeWidth: 7 }} />
      <line x1={BAR_X} y1={ROW_O} x2={r2(BAR_X + pf2 * BAR_K)} y2={ROW_O} style={{ stroke: ORANGE, strokeWidth: 7 }} />
      <line x1={BAR_X} y1={ROW_B - 10} x2={BAR_X} y2={ROW_O + 10} style={{ stroke: C.ink, strokeWidth: 1.5 }} />
      <Label x={r2(BAR_X + long * BAR_K + 12)} y={(ROW_B + ROW_O) / 2} size={20} anchor="start" color={PURPLE} weight="bold">
        차
      </Label>
      <MathLabel tex="6" x={r2(BAR_X + long * BAR_K + 36)} y={(ROW_B + ROW_O) / 2} size={24} anchor="start" color={PURPLE} />
    </g>
  );
}
