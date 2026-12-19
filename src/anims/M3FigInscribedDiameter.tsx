/**
 * 중3 원주각 — 도전 과제 "지름과 같은 호"(diameter-same-arc)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 원 O의 지름 AB, 위쪽 반원 위의 C, 아래쪽 반원 위의 D. ∠CAB = 25°가 주어지고 ∠ADC를 묻는다(물음표 — 값은 적지 않는다).
 * C는 중심각 ∠BOC = 2 × 25° = 50°인 자리에 놓아 ∠CAB가 꼭 25°다. D는 아래쪽 반원 위 어디든 ∠ADC가 같으므로 290° 자리에 두었다.
 * 풀이의 보조선 BC는 그리지 않는다(학생이 긋는 선).
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "원 O의 지름 AB와 위쪽 반원 위의 점 C, 아래쪽 반원 위의 점 D. 각 CAB가 25도일 때 각 ADC를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 300],
};

const RAD = Math.PI / 180;
const O: Pt = [180, 148];
const R = 112;
const on = (deg: number): Pt => polar(O, R, deg * RAD);
const A = on(180);
const B = on(0);
const C_DEG = 50; // 호 BC의 중심각 = 2 × ∠CAB
const D_DEG = 290;
const PC = on(C_DEG);
const PD = on(D_DEG);

/** 점 p에서 점 q를 바라보는 방향(도, 수학 방향) */
const dir = (p: Pt, q: Pt) => Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD;
/** 원 바깥쪽 이름 자리 */
const out = (deg: number, k = 17): Pt => polar(O, R + k, deg * RAD);

const GIVEN = C.geometry; // 주어진 각
const ASK = C.brand; // 묻는 각

// ∠CAB: A에서 B 쪽(0°)과 C 쪽(25°) 사이
const A0 = dir(A, B);
const A1 = dir(A, PC);
// ∠ADC: D에서 C 쪽과 A 쪽 사이
const D0 = dir(PD, PC);
const D1 = dir(PD, A);

export default function M3FigInscribedDiameter() {
  const a25 = polar(A, 88, ((A0 + A1) / 2) * RAD);
  const ask = polar(PD, 54, ((D0 + D1) / 2) * RAD);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* 각 표시: 주어진 25°(초록), 묻는 각(물음표) */}
      <path d={arcPath(A, 50, A0 * RAD, A1 * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <path d={arcPath(PD, 30, D0 * RAD, D1 * RAD, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />

      {/* 지름 AB, 현 AC, 현 DA·DC */}
      <Line from={A} to={B} color={C.ink} width={2.5} />
      <Line from={A} to={PC} color={C.ink} width={2.5} />
      <Line from={PD} to={A} color={C.ink} width={2.5} />
      <Line from={PD} to={PC} color={C.ink} width={2.5} />

      {[A, B, PC, PD].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <Dot at={O} r={3.5} color={C.inkSoft} />

      <MathLabel tex="25^\circ" x={a25[0]} y={a25[1]} size={19} valign="middle" />
      <MathLabel tex="?" x={ask[0]} y={ask[1]} size={24} valign="middle" color={ASK} />

      <MathLabel tex="A" x={out(180)[0]} y={out(180)[1]} size={21} valign="middle" />
      <MathLabel tex="B" x={out(0)[0]} y={out(0)[1]} size={21} valign="middle" />
      <MathLabel tex="C" x={out(C_DEG)[0]} y={out(C_DEG)[1]} size={21} valign="middle" />
      <MathLabel tex="D" x={out(D_DEG)[0]} y={out(D_DEG)[1]} size={21} valign="middle" />
      <MathLabel tex="O" x={O[0] - 4} y={O[1] + 16} size={20} valign="middle" color={C.inkSoft} />
    </g>
  );
}
