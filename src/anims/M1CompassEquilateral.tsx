/**
 * 중1 작도 — 컴퍼스는 길이를 옮긴다(copy-segment, "컴퍼스는 길이를 옮기는 도구" 바로 앞).
 * 도입의 물음 '자로 재지 않고 정삼각형 그리기'(유클리드 《원론》의 첫 문제)를 그대로 보여 준다.
 * 1) 선분 AB.
 * 2) 컴퍼스로 A에서 B까지를 집어 A를 중심으로 원을 그린다 — 원 위의 점은 모두 A에서 AB만큼.
 * 3) 벌림을 그대로 둔 채 컴퍼스를 B로 옮겨 원을 하나 더 — 원 위의 점은 모두 B에서 AB만큼.
 * 4) 두 원의 교점 C: CA = AB(원 A의 반지름), CB = AB(원 B의 반지름) → 세 변이 모두 같다.
 * 색은 위젯 CompassStraightedge와 같게: 주어진 선분 초록(geometry), 원과 교점 파랑(function),
 * 자로 그은 선분 잉크(ink), 컴퍼스의 벌림(반지름) 금색(gold).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, MathLabel, alpha, arcPath, polar, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, circleA: 3, circleB: 8, meet: 13.5, end: 18 };

export const meta: AnimMeta = {
  title: "컴퍼스로 선분 AB의 길이를 집어 A와 B를 중심으로 원을 두 개 그리면, 두 원의 교점 C까지의 거리가 모두 AB라서 정삼각형이 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "눈금 없는 자와 컴퍼스만 있어요. 선분 AB를 한 변으로 하는 정삼각형을 그려 봐요." },
    { at: T.circleA, caption: "컴퍼스로 A에서 B까지를 집어 A를 중심으로 원을 그려요. 원 위의 점은 모두 A에서 AB만큼 떨어져 있어요." },
    { at: T.circleB, caption: "벌림을 그대로 두고 컴퍼스를 B로 옮겨 원을 그려요. 이 원 위의 점은 모두 B에서 AB만큼 떨어져 있어요." },
    { at: T.meet, caption: "두 원이 만나는 점 C는 A에서도 B에서도 AB만큼 떨어져 있어요. 그래서 세 변이 모두 같아요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
const Y = 185;
const R = 100; // 선분 AB의 길이 = 두 원의 반지름(컴퍼스의 벌림)
const A: Pt = [190, Y];
const B: Pt = [A[0] + R, Y];
/** 두 원의 위쪽 교점: AB의 수직이등분선 위, AB에서 R·√3/2 */
const Cp: Pt = [A[0] + R / 2, r2(Y - (R * Math.sqrt(3)) / 2)];

/** 컴퍼스: 두 다리가 만나는 곳은 벌림의 가운데에서 H만큼 */
const H = 55;
const KNOB = 16;
const LEAD = 18;

/** 원 위의 점은 모두 중심에서 R — 보여 줄 반지름들의 방향(도) */
const RADII_A = [125, 165, 310];
const RADII_B = [55, 15, 250];

/* ───── 움직임 ───── */

const compassShow = (t: number) => seg(t, 3.2, 3.6) * (1 - seg(t, 12.8, 13.2));
const opening = (t: number) => seg(t, 3.5, 3.9);
/** A를 중심으로 도는 각(도) */
const sweepA = (t: number) => 360 * seg(t, 4.0, 6.6);
const radiiA = (t: number) => seg(t, 6.8, 7.2) * (1 - seg(t, 8.0, 8.3));
/** 벌림 그대로 컴퍼스를 B로 밀어 옮기기 */
const slide = (t: number) => seg(t, 8.4, 9.3);
const sweepB = (t: number) => 360 * seg(t, 9.6, 12.2);
const radiiB = (t: number) => seg(t, 12.3, 12.7) * (1 - seg(t, 13.5, 13.8));
const cShow = (t: number) => seg(t, 13.7, 14.0);
const acGrow = (t: number) => seg(t, 14.1, 14.8);
const bcGrow = (t: number) => seg(t, 15.0, 15.7);
const finish = (t: number) => seg(t, 15.9, 16.4);
const equal = (t: number) => seg(t, 16.4, 16.9);

/** 지금 컴퍼스의 바늘(중심)과 연필 끝 */
function compassAt(t: number): { pin: Pt; tip: Pt } {
  const b = sweepB(t);
  if (b > 0) return { pin: B, tip: polar(B, R, b * DEG) };
  const s = slide(t);
  if (s > 0) return { pin: [A[0] + R * s, Y], tip: [B[0] + R * s, Y] };
  return { pin: A, tip: polar(A, R, sweepA(t) * DEG) };
}

export default function M1CompassEquilateral({ t }: AnimProps) {
  const a = sweepA(t);
  const b = sweepB(t);
  const glowA = pulse(t, 14.45, 0.9);
  const glowB = pulse(t, 15.35, 0.9);
  const glowC = pulse(t, 14.0, 0.8);
  const glowAB = pulse(t, 1.2, 1.0) + pulse(t, 3.7, 0.8);
  const comp = compassAt(t);
  const cs = compassShow(t);
  const ra = radiiA(t);
  const rb = radiiB(t);
  const fin = finish(t);
  const c = cShow(t);

  return (
    <g>
      {/* 정삼각형 ABC(끝에 옅게 칠한다) */}
      {fin > 0.001 && <polygon points={pts([A, B, Cp])} opacity={fin < 0.99 ? r2(fin) : undefined} style={{ fill: alpha(C.geometry, 0.14) }} />}

      {/* 두 원 */}
      {a > 0.5 && <path d={arcPath(A, R, 0, a * DEG)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: r2(2.5 + 2 * glowA) }} />}
      {b > 0.5 && <path d={arcPath(B, R, 0, b * DEG)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: r2(2.5 + 2 * glowB) }} />}

      {/* 원 위의 점까지 — 모두 벌림(AB)만큼 */}
      {ra > 0.001 && <Radii o={A} dirs={RADII_A} show={ra} />}
      {rb > 0.001 && <Radii o={B} dirs={RADII_B} show={rb} />}

      {/* 주어진 선분 AB, 자로 그은 CA·CB */}
      <Line from={A} to={B} color={C.geometry} width={r2(3.5 + 2 * glowAB)} />
      <Line from={A} to={Cp} color={C.ink} width={3} progress={acGrow(t)} />
      <Line from={B} to={Cp} color={C.ink} width={3} progress={bcGrow(t)} />

      {/* 같은 길이 표시: AB는 벌림을 집을 때부터, CA·CB는 끝에 */}
      <Tick from={A} to={B} opacity={opening(t)} />
      <Tick from={A} to={Cp} opacity={fin} />
      <Tick from={B} to={Cp} opacity={fin} />

      {/* 점 */}
      <circle cx={A[0]} cy={A[1]} r={4.5} style={{ fill: C.ink }} />
      <circle cx={B[0]} cy={B[1]} r={4.5} style={{ fill: C.ink }} />
      {c > 0.001 && (
        <circle cx={Cp[0]} cy={Cp[1]} r={r2(6 + 2 * glowC)} opacity={c < 0.99 ? r2(c) : undefined} style={{ fill: C.function, stroke: C.paper, strokeWidth: 2 }} />
      )}

      {/* 컴퍼스 */}
      {cs > 0.001 && <Compass pin={comp.pin} tip={comp.tip} show={cs} />}

      {/* 이름 */}
      <Label x={A[0] - 15} y={A[1] + 19} size={21} weight="bold">A</Label>
      <Label x={B[0] + 15} y={B[1] + 19} size={21} weight="bold">B</Label>
      <Label x={Cp[0]} y={Cp[1] - 22} size={21} weight="bold" opacity={c}>C</Label>

      {/* 세 변이 모두 같다 */}
      <MathLabel tex="\overline{AB} = \overline{BC} = \overline{CA}" x={240} y={36} size={24} opacity={equal(t)} />
    </g>
  );
}

/* ───── 그리기 ───── */

/** 선분 가운데에 짧은 눈금 하나(같은 길이 표시) */
function Tick({ from, to, opacity }: { from: Pt; to: Pt; opacity: number }) {
  if (opacity < 0.001) return null;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const L = Math.hypot(dx, dy) || 1;
  const n: Pt = [-dy / L, dx / L];
  const m: Pt = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  return (
    <Line
      from={[m[0] - n[0] * 8, m[1] - n[1] * 8]}
      to={[m[0] + n[0] * 8, m[1] + n[1] * 8]}
      color={C.ink}
      width={2.5}
      opacity={opacity < 0.99 ? r2(opacity) : undefined}
    />
  );
}

/** 중심에서 원 위의 점까지 금색 점선(반지름 = 벌림)과 같은 길이 눈금 */
function Radii({ o, dirs, show }: { o: Pt; dirs: number[]; show: number }) {
  return (
    <g opacity={show < 0.99 ? r2(show) : undefined}>
      {dirs.map((d) => {
        const p = polar(o, R, d * DEG);
        return (
          <g key={d}>
            <Line from={o} to={p} color={C.gold} width={2.5} dashed />
            <Tick from={o} to={p} opacity={1} />
            <circle cx={r2(p[0])} cy={r2(p[1])} r={4.5} style={{ fill: C.gold, stroke: C.paper, strokeWidth: 1.5 }} />
          </g>
        );
      })}
    </g>
  );
}

/** 컴퍼스: 바늘 다리(pin)와 연필 다리(tip), 두 다리가 만나는 손잡이 */
function Compass({ pin, tip, show }: { pin: Pt; tip: Pt; show: number }) {
  const dx = tip[0] - pin[0];
  const dy = tip[1] - pin[1];
  const L = Math.hypot(dx, dy) || 1;
  // 바늘 → 연필 방향에서 화면의 반시계로 90° 돌린 쪽(처음 모습에서 위쪽)에 손잡이
  const n: Pt = [dy / L, -dx / L];
  const hinge: Pt = [(pin[0] + tip[0]) / 2 + n[0] * H, (pin[1] + tip[1]) / 2 + n[1] * H];
  const knob: Pt = [hinge[0] + n[0] * KNOB, hinge[1] + n[1] * KNOB];
  const lx = tip[0] - hinge[0];
  const ly = tip[1] - hinge[1];
  const ll = Math.hypot(lx, ly) || 1;
  const lead: Pt = [tip[0] - (lx / ll) * LEAD, tip[1] - (ly / ll) * LEAD];
  return (
    <g opacity={show < 0.99 ? r2(show) : undefined}>
      <Line from={hinge} to={knob} color={C.inkSoft} width={7} />
      <Line from={hinge} to={pin} color={C.ink} width={3.5} />
      <Line from={hinge} to={lead} color={C.ink} width={3.5} />
      <Line from={lead} to={tip} color={C.gold} width={5.5} />
      <circle cx={r2(hinge[0])} cy={r2(hinge[1])} r={5} style={{ fill: C.paper, stroke: C.ink, strokeWidth: 2 }} />
    </g>
  );
}
