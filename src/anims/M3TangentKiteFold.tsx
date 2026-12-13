/**
 * 중3 원의 접선 — 원 밖의 한 점에서 그은 두 접선의 길이는 같다(two-tangents, 정리 바로 앞).
 * 원 O(반지름 95) 밖의 점 P(OP = 225)에서 그은 두 접선의 접점 A, B. 반지름은 접선에 수직이라 ∠PAO = ∠PBO = 90°.
 * 선분 OP를 따라 접으면 △PAO가 △PBO에 꼭 겹친다 → PA = PB(= √(225² − 95²) ≈ 204, 그림의 단위).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, ease, lerp, mix, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { lines: 0, radii: 3.0, fold: 6.6, equal: 10.6, end: 14 };

export const meta: AnimMeta = {
  title: "원 밖의 한 점에서 그 원에 그은 두 접선의 길이는 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.lines, caption: "원 밖의 점 P에서 원 O에 두 접선을 그었어요. 접점은 A, B예요." },
    { at: T.radii, caption: "반지름 OA, OB는 접선에 수직이에요. 선분 OP도 그었어요." },
    { at: T.fold, caption: "선분 OP를 따라 접으면 $\\triangle PAO$가 $\\triangle PBO$에 꼭 겹쳐요." },
    { at: T.equal, caption: "그래서 두 접선의 길이는 같아요. $\\overline{PA} = \\overline{PB}$예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [120, 150];
const R = 95;
const P: Pt = [345, 150];
const TH = Math.acos(R / (P[0] - O[0])); // ∠AOP
const A: Pt = [O[0] + R * Math.cos(TH), O[1] - R * Math.sin(TH)];
const B: Pt = [O[0] + R * Math.cos(TH), O[1] + R * Math.sin(TH)];
const ext = (from: Pt, to: Pt, k: number): Pt => [to[0] + (to[0] - from[0]) * k, to[1] + (to[1] - from[1]) * k];
const A2 = ext(P, A, 0.22);
const B2 = ext(P, B, 0.22);
const TAN = C.function;
const RAD = C.algebra;
const EQ = C.gold;

/* ───── 움직임 ───── */

const lineA = (t: number) => seg(t, 0.3, 1.2, ease.inOut);
const lineB = (t: number) => seg(t, 1.0, 1.9, ease.inOut);
const radii = (t: number) => seg(t, 3.3, 4.1, ease.inOut);
const op = (t: number) => seg(t, 4.4, 5.2, ease.inOut);
const fold = (t: number) => seg(t, 7.0, 8.8, ease.inOut);
const after = (t: number) => seg(t, 8.9, 9.4);
const ticks = (t: number) => seg(t, 10.9, 11.4);
const formula = (t: number) => seg(t, 11.6, 12.2);

function Tick({ p, q, n }: { p: Pt; q: Pt; n: number }) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const a: Pt = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 5;
        const c: Pt = [m[0] + a[0] * o, m[1] + a[1] * o];
        return <line key={i} x1={r2(c[0] + a[1] * 8)} y1={r2(c[1] - a[0] * 8)} x2={r2(c[0] - a[1] * 8)} y2={r2(c[1] + a[0] * 8)} strokeLinecap="round" style={{ stroke: EQ, strokeWidth: 3 }} />;
      })}
    </g>
  );
}

export default function M3TangentKiteFold({ t }: AnimProps) {
  const la = lineA(t);
  const lb = lineB(t);
  const rd = radii(t);
  const o = op(t);
  const f = fold(t);
  // 선 OP(가로)에 대해 접기: 세로 성분에 cos(πf)
  const flip = (p: Pt): Pt => [p[0], O[1] + (p[1] - O[1]) * Math.cos(Math.PI * f)];
  const face = Math.abs(Math.cos(Math.PI * f));

  return (
    <g strokeLinejoin="round">
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* 두 삼각형 PAO, PBO */}
      <Fade show={rd}>
        <polygon points={pts([P, A, O, B])} style={{ fill: mix(C.paper, C.geometrySoft, 0.55) }} />
      </Fade>
      {f > 0 && f < 1 && <polygon points={pts([P, A, O].map(flip))} style={{ fill: mix(C.geometrySoft, C.geometry, 0.15 + 0.2 * face), stroke: C.geometry, strokeWidth: 2 }} />}
      {f >= 1 && after(t) < 1 && <polygon points={pts([P, B, O])} style={{ fill: "none", stroke: C.geometry, strokeWidth: 2, opacity: 1 - after(t) }} />}

      {/* 접선 */}
      {la > 0 && <line x1={P[0]} y1={P[1]} x2={r2(lerp(P[0], A2[0], la))} y2={r2(lerp(P[1], A2[1], la))} strokeLinecap="round" style={{ stroke: TAN, strokeWidth: 3 }} />}
      {lb > 0 && <line x1={P[0]} y1={P[1]} x2={r2(lerp(P[0], B2[0], lb))} y2={r2(lerp(P[1], B2[1], lb))} strokeLinecap="round" style={{ stroke: TAN, strokeWidth: 3 }} />}

      {/* 반지름과 OP */}
      {rd > 0 && (
        <>
          <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], A[0], rd))} y2={r2(lerp(O[1], A[1], rd))} style={{ stroke: RAD, strokeWidth: 2.2, strokeDasharray: "7 5" }} />
          <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], B[0], rd))} y2={r2(lerp(O[1], B[1], rd))} style={{ stroke: RAD, strokeWidth: 2.2, strokeDasharray: "7 5" }} />
        </>
      )}
      <Fade show={seg(t, 4.1, 4.4)}>
        <RightAngle at={A} u={O} v={P} size={10} color={C.ink} width={1.5} />
        <RightAngle at={B} u={O} v={P} size={10} color={C.ink} width={1.5} />
      </Fade>
      {o > 0 && <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], P[0], o))} y2={P[1]} style={{ stroke: C.ink, strokeWidth: 2 }} />}

      <Fade show={ticks(t)}>
        <Tick p={P} q={A} n={1} />
        <Tick p={P} q={B} n={1} />
      </Fade>

      {/* 점과 이름 */}
      {[A, B, P].map((p, i) => (
        <circle key={i} cx={r2(p[0])} cy={r2(p[1])} r={4.5} style={{ fill: C.ink }} />
      ))}
      <circle cx={O[0]} cy={O[1]} r={4} style={{ fill: C.ink }} />
      <MathLabel tex="A" x={A[0] + 4} y={A[1] - 10} size={20} anchor="start" valign="bottom" color={C.inkSoft} />
      <MathLabel tex="B" x={B[0] + 4} y={B[1] + 10} size={20} anchor="start" valign="top" color={C.inkSoft} />
      <MathLabel tex="O" x={O[0] - 10} y={O[1]} size={20} anchor="end" valign="middle" color={C.inkSoft} />
      <MathLabel tex="P" x={P[0] + 12} y={P[1]} size={20} anchor="start" valign="middle" color={C.inkSoft} />

      <Fade show={formula(t)}>
        <MathLabel tex="\overline{PA} = \overline{PB}" x={410} y={56} size={28} color={EQ} />
      </Fade>
    </g>
  );
}
