/**
 * 중3 원과 현 — 중심에서 현에 내린 수선은 현을 이등분한다(perpendicular-bisects, 확인 문제 바로 앞).
 * 반지름 OA = OB라 △OAB는 이등변삼각형이고, 선 OM을 따라 접으면 △OAM이 △OBM에 꼭 겹친다 → AM = BM.
 * 현을 비스듬하게·짧게·길게 바꿔도 수선의 발 M은 늘 현의 중점이고, 그래서 현의 수직이등분선은 중심 O를 지난다.
 * params.closeup(만화 소품): 접시 조각과 그 양 끝을 이은 현, 현의 한가운데 점(만화에서 중심이라고 짐작한 곳).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, ease, lerp, mix, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { foot: 0, radii: 3.2, fold: 7.0, move: 11.2, bisector: 15.2, end: 18.8 };

export const meta: AnimMeta = {
  title: "원의 중심에서 현에 내린 수선은 현을 이등분해요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.foot, caption: "원 O의 중심에서 현 AB에 수선을 내렸어요. 수선의 발이 M이에요." },
    { at: T.radii, caption: "두 반지름 $\\overline{OA}$, $\\overline{OB}$는 길이가 같아서 $\\triangle OAB$는 이등변삼각형이에요." },
    { at: T.fold, caption: "선 OM을 따라 접으면 $\\triangle OAM$이 $\\triangle OBM$에 꼭 겹쳐요. 그래서 $\\overline{AM} = \\overline{BM}$이에요." },
    { at: T.move, caption: "현을 비스듬하게, 짧게, 길게 바꿔도 M은 늘 현의 한가운데에 있어요." },
    { at: T.bisector, caption: "중심에서 현에 내린 수선은 현을 이등분해요. 그래서 현의 수직이등분선은 중심 O를 지나요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [150, 150];
const R = 122;
const RX = 385; // 오른쪽 식의 가운데
const CHORD = C.function;
const RADIUS = C.algebra;
const HALF = C.gold;
const deg = (d: number) => (d * Math.PI) / 180;

/** 현의 자리: OM의 방향(수학 방향의 각, 도)과 중심에서의 거리(반지름에 대한 비) */
const POSES = [
  { phi: -90, d: 0.45 },
  { phi: -145, d: 0.72 },
  { phi: -30, d: 0.45 },
];

/** 현 AB, 수선의 발 M, OM 방향 u, 현 방향 v */
function chordOf(phi: number, d: number) {
  const u: Pt = [Math.cos(deg(phi)), -Math.sin(deg(phi))];
  const v: Pt = [-u[1], u[0]];
  const M: Pt = [O[0] + d * R * u[0], O[1] + d * R * u[1]];
  const h = R * Math.sqrt(1 - d * d);
  const A: Pt = [M[0] + h * v[0], M[1] + h * v[1]];
  const B: Pt = [M[0] - h * v[0], M[1] - h * v[1]];
  return { u, v, M, A, B };
}

/* ───── 움직임 ───── */

const drop = (t: number) => seg(t, 0.4, 1.4, ease.inOut);
const radii = (t: number) => seg(t, 3.5, 4.4, ease.inOut);
const isoText = (t: number) => seg(t, 4.6, 5.2) - seg(t, 15.4, 15.8);
const fold = (t: number) => seg(t, 7.4, 9.2, ease.inOut);
const halfTicks = (t: number) => seg(t, 9.3, 9.8);
const halfText = (t: number) => seg(t, 9.9, 10.5);
const move1 = (t: number) => seg(t, 11.5, 12.9, ease.inOut);
const move2 = (t: number) => seg(t, 13.2, 14.8, ease.inOut);
const bisector = (t: number) => seg(t, 15.5, 16.6, ease.inOut);
const ifText = (t: number) => seg(t, 16.7, 17.3);

/** 짧은 같음 표시(선분 p–q의 가운데, n개) */
function Ticks({ p, q, n, color }: { p: Pt; q: Pt; n: number; color: string }) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const a: Pt = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const nrm: Pt = [-a[1], a[0]];
  const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 5;
        const c: Pt = [m[0] + a[0] * o, m[1] + a[1] * o];
        return (
          <line
            key={i}
            x1={r2(c[0] - nrm[0] * 7)}
            y1={r2(c[1] - nrm[1] * 7)}
            x2={r2(c[0] + nrm[0] * 7)}
            y2={r2(c[1] + nrm[1] * 7)}
            strokeLinecap="round"
            style={{ stroke: color, strokeWidth: 2.5 }}
          />
        );
      })}
    </g>
  );
}

/** 만화 소품: 접시 조각, 양 끝을 이은 현, 그 한가운데 점 */
const SHARD_C: Pt = [240, 16];
const SHARD_R = 214;
const SHARD_A0 = 25;
const SHARD_A1 = 155;
const onShard = (a: number, r: number): Pt => [SHARD_C[0] + r * Math.cos(deg(a)), SHARD_C[1] + r * Math.sin(deg(a))];
const SHARD_OUT = Array.from({ length: 41 }, (_, i) => onShard(lerp(SHARD_A0, SHARD_A1, i / 40), SHARD_R));
const SHARD_IN = [0, 0.1, 0.18, 0.3, 0.42, 0.5, 0.61, 0.73, 0.82, 0.9, 1].map((f, i) => onShard(lerp(SHARD_A1, SHARD_A0, f), SHARD_R - [10, 44, 30, 52, 36, 56, 38, 50, 28, 44, 10][i]));
function Shard() {
  const a = SHARD_OUT[0];
  const b = SHARD_OUT[SHARD_OUT.length - 1];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g strokeLinejoin="round">
      <polygon points={pts([...SHARD_OUT, ...SHARD_IN])} style={{ fill: mix(C.paper, C.geometrySoft, 0.9), stroke: C.geometry, strokeWidth: 5 }} />
      <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(b[0])} y2={r2(b[1])} strokeLinecap="round" style={{ stroke: CHORD, strokeWidth: 6 }} />
      <circle cx={r2(a[0])} cy={r2(a[1])} r={8} style={{ fill: C.ink }} />
      <circle cx={r2(b[0])} cy={r2(b[1])} r={8} style={{ fill: C.ink }} />
      <circle cx={r2(m[0])} cy={r2(m[1])} r={11} style={{ fill: HALF, stroke: C.paper, strokeWidth: 2 }} />
      <MathLabel tex="?" x={m[0]} y={m[1] - 18} size={64} valign="bottom" color={C.ink} />
    </g>
  );
}

export default function M3ChordFoldHalf({ t, params }: AnimProps<{ closeup?: boolean }>) {
  if (params?.closeup) return <Shard />;

  const m1 = move1(t);
  const m2 = move2(t);
  const phi = m2 > 0 ? lerp(POSES[1].phi, POSES[2].phi, m2) : lerp(POSES[0].phi, POSES[1].phi, m1);
  const d = m2 > 0 ? lerp(POSES[1].d, POSES[2].d, m2) : lerp(POSES[0].d, POSES[1].d, m1);
  const { u, M, A, B } = chordOf(phi, d);
  const rd = radii(t);
  const f = fold(t);
  const folded = f >= 1;
  // 선 OM에 대해 접기: OM 방향 성분은 그대로, 수직 성분에 cos(πf)
  const flip = (p: Pt): Pt => {
    const w: Pt = [p[0] - M[0], p[1] - M[1]];
    const along = w[0] * u[0] + w[1] * u[1];
    const across = (w[0] * -u[1] + w[1] * u[0]) * Math.cos(Math.PI * f);
    return [M[0] + along * u[0] - across * u[1], M[1] + along * u[1] + across * u[0]];
  };
  const flap = [O, M, A].map(flip);
  const face = Math.abs(Math.cos(Math.PI * f));
  const bis = bisector(t);
  const out = (p: Pt, k = 18): Pt => [p[0] + ((p[0] - O[0]) / R) * k, p[1] + ((p[1] - O[1]) / R) * k];
  const bEnd = R + 16;

  return (
    <g strokeLinejoin="round">
      {/* 원 */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* 이등변삼각형 OAB */}
      <Fade show={rd}>
        <polygon points={pts([O, A, B])} style={{ fill: mix(C.paper, C.geometrySoft, 0.55) }} />
      </Fade>

      {/* 접히는 삼각형 OAM */}
      {f > 0 && !folded && (
        <polygon points={pts(flap)} style={{ fill: mix(C.geometrySoft, C.geometry, 0.15 + 0.2 * face), stroke: C.geometry, strokeWidth: 2 }} />
      )}
      {folded && halfTicks(t) < 1 && <polygon points={pts([O, M, B])} style={{ fill: "none", stroke: C.geometry, strokeWidth: 2, opacity: 1 - halfTicks(t) }} />}

      {/* 현의 수직이등분선 */}
      {bis > 0 && (
        <line
          x1={r2(O[0] - u[0] * bEnd)}
          y1={r2(O[1] - u[1] * bEnd)}
          x2={r2(lerp(O[0] - u[0] * bEnd, O[0] + u[0] * bEnd, bis))}
          y2={r2(lerp(O[1] - u[1] * bEnd, O[1] + u[1] * bEnd, bis))}
          style={{ stroke: C.geometry, strokeWidth: 2, strokeDasharray: "8 6" }}
        />
      )}

      {/* 반지름 OA, OB */}
      {rd > 0 && (
        <>
          <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], A[0], rd))} y2={r2(lerp(O[1], A[1], rd))} style={{ stroke: RADIUS, strokeWidth: 2.2, strokeDasharray: "7 5" }} />
          <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], B[0], rd))} y2={r2(lerp(O[1], B[1], rd))} style={{ stroke: RADIUS, strokeWidth: 2.2, strokeDasharray: "7 5" }} />
        </>
      )}
      <Fade show={seg(t, 4.4, 4.8)}>
        <Ticks p={O} q={A} n={2} color={RADIUS} />
        <Ticks p={O} q={B} n={2} color={RADIUS} />
      </Fade>

      {/* 현 AB와 수선 OM */}
      <line x1={r2(A[0])} y1={r2(A[1])} x2={r2(B[0])} y2={r2(B[1])} strokeLinecap="round" style={{ stroke: CHORD, strokeWidth: 3.5 }} />
      {drop(t) > 0 && (
        <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], M[0], drop(t)))} y2={r2(lerp(O[1], M[1], drop(t)))} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      )}
      {d * R > 22 && drop(t) >= 1 && <RightAngle at={M} u={O} v={B} size={11} color={C.ink} width={1.6} />}
      <Fade show={halfTicks(t)}>
        <Ticks p={A} q={M} n={1} color={HALF} />
        <Ticks p={M} q={B} n={1} color={HALF} />
      </Fade>

      {/* 점과 이름 */}
      {[A, B].map((p, i) => (
        <circle key={i} cx={r2(p[0])} cy={r2(p[1])} r={4.5} style={{ fill: C.ink }} />
      ))}
      <circle cx={O[0]} cy={O[1]} r={4.5} style={{ fill: C.ink }} />
      <Fade show={seg(t, 1.3, 1.6)}>
        <circle cx={r2(M[0])} cy={r2(M[1])} r={4} style={{ fill: C.ink }} />
        <MathLabel tex="M" x={M[0] + u[0] * 17 - u[1] * 14} y={M[1] + u[1] * 17 + u[0] * 14} size={20} valign="middle" color={C.inkSoft} />
      </Fade>
      <MathLabel tex="A" x={out(A)[0]} y={out(A)[1]} size={20} valign="middle" color={C.inkSoft} />
      <MathLabel tex="B" x={out(B)[0]} y={out(B)[1]} size={20} valign="middle" color={C.inkSoft} />
      <MathLabel tex="O" x={O[0] - u[0] * 16 - u[1] * 16} y={O[1] - u[1] * 16 + u[0] * 16} size={20} valign="middle" color={C.inkSoft} />

      {/* 오른쪽 식 */}
      <Fade show={isoText(t)}>
        <MathLabel tex="\overline{OA} = \overline{OB}" x={RX} y={96} size={26} color={RADIUS} />
      </Fade>
      <Fade show={ifText(t)}>
        <MathLabel tex="\overline{OM} \perp \overline{AB}\text{이면}" x={RX} y={96} size={26} color={C.ink} />
      </Fade>
      <Fade show={halfText(t)}>
        <MathLabel tex="\overline{AM} = \overline{BM}" x={RX} y={150} size={26} color={HALF} />
      </Fade>
    </g>
  );
}
