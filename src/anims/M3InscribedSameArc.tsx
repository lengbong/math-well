/**
 * 중3 원주각 — 한 호에 대한 원주각은 모두 같다(same-arc, 확인 문제 뒤·성질 상자 앞).
 * 도입의 원 모양 객석: 무대 양 끝 A 210°, B 330°. 관객 P가 165°(옆자리) → 90°(정면 한가운데) → 0°(무대 끝 가까이)로
 * 옮겨 가도 ∠APB는 늘 60°(중심각 120°의 절반). 각은 좌표로 재서 보여 준다. 지나온 자리는 흐리게 남긴다.
 * 150°·30°는 PB·PA가 지름이 되어 O를 지나므로 머무는 자리로 쓰지 않는다.
 * params.closeup(만화 소품): 객석과 무대, 정면 한가운데 자리와 옆자리에서 무대 양 끝을 본 시선, 물음표.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, alpha, arcPath, ease, lerp, polar, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { seat: 0, front: 3.4, edge: 7.6, all: 11.8, end: 15.4 };

export const meta: AnimMeta = {
  title: "같은 호를 바라보는 원주각은 모두 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.seat, caption: "원 모양 객석이에요. 무대 양 끝 A, B를 관객 P가 보는 각 $\\angle APB$는 $60^\\circ$예요." },
    { at: T.front, caption: "P를 무대 정면 한가운데 자리로 옮겨도 $\\angle APB$는 그대로 $60^\\circ$예요." },
    { at: T.edge, caption: "무대 끝에 가까운 자리로 가도 $\\angle APB$는 여전히 $60^\\circ$예요." },
    { at: T.all, caption: "호 AB 반대편 원 위의 자리라면, 어디서나 무대가 같은 각 $60^\\circ$로 보여요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [160, 152];
const R = 118;
const RX = 386; // 오른쪽 식의 가운데
const RAD = Math.PI / 180;
const INS = C.brand; // 원주각(위젯과 같은 색)
const ARC = C.gold; // 무대 쪽 호
const WR = 34; // 각 표시의 반지름
const A_DEG = 210;
const B_DEG = 330;
const on = (d: number): Pt => polar(O, R, d * RAD);
const A = on(A_DEG);
const B = on(B_DEG);
const out = (d: number, k = 18): Pt => polar(O, R + k, d * RAD);
/** 관객이 앉는 자리(무대 반대쪽 호 위, 15°마다) */
const SEATS = Array.from({ length: 14 }, (_, i) => -15 + 15 * i);
/** 관객 P가 머무는 자리 */
const STOPS = [165, 90, 0];

/* ───── 움직임 ───── */

const chords = (t: number) => seg(t, 0.3, 1.2, ease.inOut);
const mark = (t: number) => seg(t, 1.2, 1.6);
const text = (t: number) => seg(t, 1.7, 2.2);
const go1 = (t: number) => seg(t, 3.7, 5.8, ease.inOut);
const go2 = (t: number) => seg(t, 7.9, 10.2, ease.inOut);
const ghostText = (t: number) => seg(t, 12.1, 12.7);
const allText = (t: number) => seg(t, 12.9, 13.5);

/** P에서 A 쪽 방향(수학 방향의 각): 원 위의 두 점을 잇는 현의 방향 */
const dirTo = (p: number, x: number) => (p + x) / 2 + 90;

/** 실제 ∠APB(도) — 좌표로 잰다 */
function angleAt(P: Pt): number {
  const u: Pt = [A[0] - P[0], A[1] - P[1]];
  const v: Pt = [B[0] - P[0], B[1] - P[1]];
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** 자리 p에 앉은 관객의 시선 두 개와 각 표시(지나온 자리는 선만 흐리게, 각의 크기는 또렷하게) */
function Sight({ p, k = 1, show, label, faint = false }: { p: number; k?: number; show: number; label: number; faint?: boolean }) {
  const P = on(p);
  const s = dirTo(p, A_DEG);
  const deg = angleAt(P);
  const at = polar(P, WR + 22, (s + deg / 2) * RAD);
  return (
    <g>
      <g opacity={faint ? 0.35 : 1}>
        <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(lerp(P[0], A[0], k))} y2={r2(lerp(P[1], A[1], k))} strokeLinecap="round" style={{ stroke: INS, strokeWidth: 2.5 }} />
        <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(lerp(P[0], B[0], k))} y2={r2(lerp(P[1], B[1], k))} strokeLinecap="round" style={{ stroke: INS, strokeWidth: 2.5 }} />
        <Fade show={show}>
          <path d={arcPath(P, WR, s * RAD, (s + deg) * RAD, true)} style={{ fill: alpha(INS, 0.22), stroke: INS, strokeWidth: 2 }} />
        </Fade>
      </g>
      <Fade show={label}>
        <MathLabel tex={`${Math.round(deg)}^\\circ`} x={at[0]} y={at[1]} size={20} valign="middle" color={INS} />
      </Fade>
    </g>
  );
}

/** 만화 소품: 객석과 무대, 정면 한가운데 자리와 옆자리의 시선 */
const CO: Pt = [240, 152];
const CR = 134;
const con = (d: number): Pt => polar(CO, CR, d * RAD);
function Closeup() {
  const a = con(A_DEG);
  const b = con(B_DEG);
  const seats = [90, 165];
  const colors = [INS, C.algebra];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={CO[0]} cy={CO[1]} r={CR} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 5 }} />
      <path d={arcPath(CO, CR, A_DEG * RAD, B_DEG * RAD)} style={{ fill: "none", stroke: ARC, strokeWidth: 10 }} />
      <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(b[0])} y2={r2(b[1])} style={{ stroke: C.inkSoft, strokeWidth: 12 }} />
      {SEATS.map((d) => {
        const q = con(d);
        return <circle key={d} cx={r2(q[0])} cy={r2(q[1])} r={7} style={{ fill: C.inkFaint }} />;
      })}
      {seats.map((d, i) => {
        const q = con(d);
        return (
          <g key={d}>
            <line x1={r2(q[0])} y1={r2(q[1])} x2={r2(a[0])} y2={r2(a[1])} style={{ stroke: colors[i], strokeWidth: 6 }} />
            <line x1={r2(q[0])} y1={r2(q[1])} x2={r2(b[0])} y2={r2(b[1])} style={{ stroke: colors[i], strokeWidth: 6 }} />
            <circle cx={r2(q[0])} cy={r2(q[1])} r={13} style={{ fill: colors[i], stroke: C.paper, strokeWidth: 3 }} />
          </g>
        );
      })}
      <MathLabel tex="?" x={CO[0]} y={CO[1] - 38} size={92} valign="middle" color={C.ink} />
    </g>
  );
}

export default function M3InscribedSameArc({ t, params }: AnimProps<{ closeup?: boolean }>) {
  if (params?.closeup) return <Closeup />;

  const g1 = go1(t);
  const g2 = go2(t);
  const p = g2 > 0 ? lerp(STOPS[1], STOPS[2], g2) : lerp(STOPS[0], STOPS[1], g1);
  const P = on(p);
  const live = Math.round(angleAt(P));
  const gt = ghostText(t);

  return (
    <g strokeLinejoin="round">
      {/* 객석(원)과 무대 */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />
      {SEATS.map((d) => {
        const q = on(d);
        return <circle key={d} cx={r2(q[0])} cy={r2(q[1])} r={3} style={{ fill: C.inkFaint }} />;
      })}
      <path d={arcPath(O, R, A_DEG * RAD, B_DEG * RAD)} strokeLinecap="round" style={{ fill: "none", stroke: ARC, strokeWidth: 6 }} />
      <line x1={r2(A[0])} y1={r2(A[1])} x2={r2(B[0])} y2={r2(B[1])} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 6 }} />
      <MathLabel tex="\text{무대}" x={O[0]} y={O[1] + 88} size={18} valign="middle" color={C.inkSoft} />

      {/* 지나온 자리 */}
      {g1 > 0 && <Sight p={STOPS[0]} show={1} label={gt} faint />}
      {g2 > 0 && <Sight p={STOPS[1]} show={1} label={gt} faint />}

      {/* 지금 자리 */}
      <Sight p={p} k={chords(t)} show={mark(t)} label={text(t)} />

      {/* 점과 이름 */}
      {[A, B, P, O].map((q, i) => (
        <circle key={i} cx={r2(q[0])} cy={r2(q[1])} r={4.5} style={{ fill: C.ink }} />
      ))}
      <MathLabel tex="A" x={out(A_DEG)[0]} y={out(A_DEG)[1]} size={20} valign="middle" color={C.ink} />
      <MathLabel tex="B" x={out(B_DEG)[0]} y={out(B_DEG)[1]} size={20} valign="middle" color={C.ink} />
      <MathLabel tex="P" x={out(p)[0]} y={out(p)[1]} size={20} valign="middle" color={C.ink} />
      <MathLabel tex="O" x={O[0] - 10} y={O[1] - 6} size={20} anchor="end" valign="bottom" color={C.inkSoft} />

      {/* 오른쪽 식 */}
      <Fade show={text(t)}>
        <MathLabel tex={`\\angle APB = ${live}^\\circ`} x={RX} y={70} size={26} color={INS} />
      </Fade>
      <Fade show={allText(t)}>
        <MathLabel tex="\text{어느 자리든 } 60^\circ" x={RX} y={118} size={24} color={C.ink} />
      </Fade>
    </g>
  );
}
