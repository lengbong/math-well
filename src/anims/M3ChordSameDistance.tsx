/**
 * 중3 원과 현 — 중심에서 같은 거리에 있는 두 현은 길이가 같다(equal-distance, 확인 문제 바로 앞).
 * 현 AB를 중심 O 둘레로 돌린 것이 현 CD — 수선의 발 N은 반지름이 OM인 점선 원 위를 움직이고 길이는 그대로다.
 * CD를 중심 쪽으로 옮기면(ON < OM) CD가 더 길어지고, 다시 점선 위로 돌아오면 OM = ON, AB = CD.
 * 반지름 R = 122, 중심과의 거리 0.5R(가까울 때 0.15R).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, ease, lerp, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { dist: 0, turn: 3.4, closer: 8.0, same: 12.2, end: 16 };

export const meta: AnimMeta = {
  title: "원의 중심에서 같은 거리에 있는 두 현은 길이가 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.dist, caption: "중심 O와 현 AB 사이의 거리는 수선의 길이 $\\overline{OM}$이에요. 반지름이 $\\overline{OM}$인 원을 점선으로 그렸어요." },
    { at: T.turn, caption: "현 AB를 중심 O 둘레로 돌린 현이 CD예요. 수선의 발 N은 점선 위에 있어요." },
    { at: T.closer, caption: "CD를 중심 쪽으로 옮겨 $\\overline{ON}$을 줄이면 CD가 AB보다 길어져요." },
    { at: T.same, caption: "N이 다시 점선 위에 오면 $\\overline{OM} = \\overline{ON}$이고 $\\overline{AB} = \\overline{CD}$예요. 같은 거리의 두 현은 길이가 같아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [150, 150];
const R = 122;
const D0 = 0.5;
const D1 = 0.15;
const RX = 385;
const AB_C = C.function;
const CD_C = C.gold;
const deg = (d: number) => (d * Math.PI) / 180;

function chordOf(phi: number, d: number) {
  const u: Pt = [Math.cos(deg(phi)), -Math.sin(deg(phi))];
  const v: Pt = [-u[1], u[0]];
  const M: Pt = [O[0] + d * R * u[0], O[1] + d * R * u[1]];
  const h = R * Math.sqrt(1 - d * d);
  return { u, M, P: [M[0] + h * v[0], M[1] + h * v[1]] as Pt, Q: [M[0] - h * v[0], M[1] - h * v[1]] as Pt };
}

const AB = chordOf(-90, D0);

/* ───── 움직임 ───── */

const guide = (t: number) => seg(t, 0.5, 1.5, ease.inOut);
const cdIn = (t: number) => seg(t, 3.5, 3.8);
const turn = (t: number) => seg(t, 3.9, 6.9, ease.inOut);
const eqDist = (t: number) => seg(t, 7.0, 7.5) - seg(t, 8.1, 8.4) + seg(t, 13.6, 14.0);
const closer = (t: number) => seg(t, 8.4, 9.9, ease.inOut) - seg(t, 12.4, 13.5, ease.inOut);
const ineq = (t: number) => seg(t, 10.1, 10.6) - seg(t, 12.3, 12.5);
const eqLen = (t: number) => seg(t, 14.1, 14.6);

/** 같음 표시(선분 p–q의 가운데에 짧은 금 n개) */
function Ticks({ p, q, n, color }: { p: Pt; q: Pt; n: number; color: string }) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const a: Pt = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 5;
        const c: Pt = [m[0] + a[0] * o, m[1] + a[1] * o];
        return <line key={i} x1={r2(c[0] + a[1] * 7)} y1={r2(c[1] - a[0] * 7)} x2={r2(c[0] - a[1] * 7)} y2={r2(c[1] + a[0] * 7)} strokeLinecap="round" style={{ stroke: color, strokeWidth: 2.5 }} />;
      })}
    </g>
  );
}

/** 현 하나(선분, 수선, 직각, 점) */
function Chord({ c, color, foot, ends }: { c: ReturnType<typeof chordOf>; color: string; foot: string; ends: [string, string] }) {
  const out = (p: Pt): Pt => [p[0] + ((p[0] - O[0]) / R) * 17, p[1] + ((p[1] - O[1]) / R) * 17];
  const n: Pt = [-c.u[1], c.u[0]];
  return (
    <g>
      <line x1={r2(c.P[0])} y1={r2(c.P[1])} x2={r2(c.Q[0])} y2={r2(c.Q[1])} strokeLinecap="round" style={{ stroke: color, strokeWidth: 3.5 }} />
      <line x1={O[0]} y1={O[1]} x2={r2(c.M[0])} y2={r2(c.M[1])} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.2 }} />
      <RightAngle at={c.M} u={O} v={c.P} size={10} color={C.ink} width={1.5} />
      {[c.P, c.Q].map((p, i) => (
        <circle key={i} cx={r2(p[0])} cy={r2(p[1])} r={4.5} style={{ fill: C.ink }} />
      ))}
      <circle cx={r2(c.M[0])} cy={r2(c.M[1])} r={4} style={{ fill: C.ink }} />
      <MathLabel tex={ends[0]} x={out(c.P)[0]} y={out(c.P)[1]} size={20} valign="middle" color={C.inkSoft} />
      <MathLabel tex={ends[1]} x={out(c.Q)[0]} y={out(c.Q)[1]} size={20} valign="middle" color={C.inkSoft} />
      <MathLabel tex={foot} x={c.M[0] + c.u[0] * 16 - n[0] * 14} y={c.M[1] + c.u[1] * 16 - n[1] * 14} size={20} valign="middle" color={C.inkSoft} />
    </g>
  );
}

export default function M3ChordSameDistance({ t }: AnimProps) {
  const g = guide(t);
  const phi = lerp(-90, 75, turn(t));
  const cd = chordOf(phi, lerp(D0, D1, closer(t)));
  const cdShow = cdIn(t);
  const eq = Math.max(0, eqDist(t));

  return (
    <g strokeLinejoin="round">
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />
      {/* 중심에서 거리가 OM인 점들 */}
      {g > 0 && (
        <path
          d={`M${O[0]} ${r2(O[1] + D0 * R)} A${D0 * R} ${D0 * R} 0 ${g > 0.5 ? 1 : 0} 1 ${r2(O[0] - D0 * R * Math.sin(2 * Math.PI * Math.min(g, 0.999)))} ${r2(O[1] + D0 * R * Math.cos(2 * Math.PI * Math.min(g, 0.999)))}`}
          style={{ fill: "none", stroke: C.geometry, strokeWidth: 1.8, strokeDasharray: "5 5" }}
        />
      )}

      <Chord c={AB} color={AB_C} foot="M" ends={["A", "B"]} />
      {cdShow > 0 && (
        <g opacity={cdShow}>
          <Chord c={cd} color={CD_C} foot="N" ends={["C", "D"]} />
        </g>
      )}
      <circle cx={O[0]} cy={O[1]} r={4.5} style={{ fill: C.ink }} />
      <MathLabel tex="O" x={O[0] - 16} y={O[1] - 2} size={20} valign="middle" color={C.inkSoft} />

      {/* 같은 거리 표시 */}
      <Fade show={eq}>
        <Ticks p={O} q={AB.M} n={2} color={C.inkSoft} />
        <Ticks p={O} q={cd.M} n={2} color={C.inkSoft} />
      </Fade>

      {/* 오른쪽 식 */}
      <Fade show={eq}>
        <MathLabel tex="\overline{OM} = \overline{ON}" x={RX} y={110} size={26} color={C.ink} />
      </Fade>
      <Fade show={Math.max(0, ineq(t))}>
        <MathLabel tex="\overline{ON} < \overline{OM}" x={RX} y={110} size={26} color={C.ink} />
        <MathLabel tex="\overline{CD} > \overline{AB}" x={RX} y={164} size={26} color={CD_C} />
      </Fade>
      <Fade show={eqLen(t)}>
        <MathLabel tex="\overline{AB} = \overline{CD}" x={RX} y={164} size={26} color={CD_C} />
      </Fade>
    </g>
  );
}
