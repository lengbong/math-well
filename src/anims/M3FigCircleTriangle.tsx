/**
 * 중3 원의 성질 — 원 위의 세 점 A, B, C로 만든 삼각형의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * - mode "distances": 원과 현 "같은 거리의 현과 삼각형"(isosceles-from-chords). 중심 O에서 두 현 AB, AC에 내린 수선의 길이가 같고
 *   각 A = 50°일 때 각 ABC를 묻는다. 문제가 준 두 수선(같은 길이 눈금)만 긋고, 학생이 찾는 AB = AC는 표시하지 않는다.
 * - mode "radius": 원주각 "원주각에서 이등변삼각형으로"(isosceles-obc). 각 A = 40°일 때 각 OBC를 묻는다.
 *   풀이에서 긋는 반지름 OC와 중심각 BOC는 그리지 않는다.
 * 호 BC(A가 없는 쪽)의 중심각 = 2 × 각 A가 되게 B, C를 놓아 각이 꼭 맞다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, RightAngle, alpha, arcPath, mid, polar, type Color, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "원 O 위의 세 점 A, B, C로 만든 삼각형. 각 A의 크기가 주어지고 점 B에서의 각을 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 286],
};

const RAD = Math.PI / 180;
const O: Pt = [180, 143];
const R = 112;
const on = (deg: number): Pt => polar(O, R, deg * RAD);
const out = (deg: number, k = 18): Pt => polar(O, R + k, deg * RAD);
const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것

/** 점 v에서 점 q를 바라보는 방향(라디안, 수학 방향) */
const dir = (v: Pt, q: Pt) => Math.atan2(v[1] - q[1], q[0] - v[0]);

/** 각 표시(부채꼴)와 글자 — v에서 p, q를 바라보는 두 방향 사이(180° 아래쪽) */
function Wedge({ v, p, q, tex, color, r, gap }: { v: Pt; p: Pt; q: Pt; tex: string; color: Color; r: number; gap: number }) {
  const d0 = dir(v, p);
  const w = (((dir(v, q) - d0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const [a0, a1] = w < Math.PI ? [d0, d0 + w] : [d0 + w, d0 + 2 * Math.PI];
  const at = polar(v, r + gap, (a0 + a1) / 2);
  return (
    <g>
      <path d={arcPath(v, r, a0, a1, true)} style={{ fill: alpha(color, 0.2), stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={tex} x={at[0]} y={at[1]} size={tex === "?" ? 24 : 19} valign="middle" color={tex === "?" ? color : C.ink} />
    </g>
  );
}

/** 같은 길이 표시: 선분 한가운데의 짧은 눈금 */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n: Pt = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
  const m = mid(p, q);
  return <Line from={[m[0] - n[0] * 7, m[1] - n[1] * 7]} to={[m[0] + n[0] * 7, m[1] + n[1] * 7]} color={GIVEN} width={3} />;
}

export default function M3FigCircleTriangle({ params }: AnimProps<{ mode?: "distances" | "radius" }>) {
  const radius = params?.mode === "radius";
  const angA = radius ? 40 : 50;
  const low = radius ? 270 : 288; // 호 BC의 한가운데 방향
  const aDeg = radius ? 112 : 108; // distances는 low의 맞은편이라 O에서 AB, AC까지의 거리가 같다
  const bDeg = low - angA;
  const cDeg = low + angA;
  const A = on(aDeg);
  const B = on(bDeg);
  const PC = on(cDeg);
  // 원의 중심에서 현에 내린 수선의 발은 현의 중점이다
  const feet: Pt[] = [mid(A, B), mid(A, PC)];

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />

      <Wedge v={A} p={B} q={PC} tex={`${angA}^\\circ`} color={GIVEN} r={30} gap={radius ? 27 : 21} />
      <Wedge v={B} p={PC} q={radius ? O : A} tex="?" color={ASK} r={28} gap={17} />

      {radius ? (
        <Line from={O} to={B} color={C.ink} width={2.5} />
      ) : (
        feet.map((f, i) => (
          <g key={i}>
            <Line from={O} to={f} color={GIVEN} width={2.4} />
            <RightAngle at={f} u={O} v={A} size={10} color={C.ink} width={1.6} />
            <Tick p={O} q={f} />
          </g>
        ))
      )}

      <Line from={A} to={B} color={C.ink} width={2.5} />
      <Line from={A} to={PC} color={C.ink} width={2.5} />
      <Line from={B} to={PC} color={C.ink} width={2.5} />

      {[A, B, PC].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <Dot at={O} r={4} />

      <MathLabel tex="A" x={out(aDeg)[0]} y={out(aDeg)[1]} size={21} valign="middle" />
      <MathLabel tex="B" x={out(bDeg)[0]} y={out(bDeg)[1]} size={21} valign="middle" />
      <MathLabel tex="C" x={out(cDeg)[0]} y={out(cDeg)[1]} size={21} valign="middle" />
      <MathLabel tex="O" x={O[0] + (radius ? -8 : 4)} y={O[1] + (radius ? -18 : 19)} size={20} valign="middle" color={C.inkSoft} />
    </g>
  );
}
