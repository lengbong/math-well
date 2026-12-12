/**
 * 중3 원주각 — 원주각은 같은 호에 대한 중심각의 절반이다(terms, 확인 문제 뒤·성질 상자 앞).
 * 도입의 객석 그대로: A 210°, B 330°, 관객 P 100°(위젯과 같은 자리) → 원주각 60°, 중심각 120°.
 * 원주각 ∠APB를 두 장 떠서 O로 옮기면 중심각을 빈틈없이 채운다. B를 10°로 옮겨 호를 넓혀도(중심각 160°, 원주각 80°) 그렇다.
 * 색은 위젯과 같다: 원주각 brand, 호·중심각 gold.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, alpha, arcPath, ease, lerp, polar, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { seat: 0, central: 3.4, copy: 7.2, move: 12.0, half: 15.6, end: 19.0 };

export const meta: AnimMeta = {
  title: "원주각은 중심각의 절반이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.seat, caption: "무대 양 끝 A, B와 관객 P가 원 O 위에 있어요. 원주각 $\\angle APB$는 $60^\\circ$예요." },
    { at: T.central, caption: "중심 O와 A, B를 이으면 같은 호 AB에 대한 중심각 $\\angle AOB$는 $120^\\circ$예요." },
    { at: T.copy, caption: "$\\angle APB$를 똑같이 두 장 떠서 O로 옮기면, 중심각을 빈틈없이 꼭 채워요." },
    { at: T.move, caption: "B를 옮겨 호를 넓혀도, 원주각 두 장이 늘 중심각을 꼭 채워요." },
    { at: T.half, caption: "그래서 원주각 $\\angle APB$는 같은 호에 대한 중심각 $\\angle AOB$의 절반이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [150, 152];
const R = 118;
const RX = 386; // 오른쪽 식의 가운데
const RX_HALF = 378; // 마지막 식(분수라 넓다)
const RAD = Math.PI / 180;
const INS = C.brand; // 원주각
const CEN = C.gold; // 호와 중심각
const WR = 36; // 각 표시의 반지름
const A_DEG = 210;
const P_DEG = 100;
const on = (d: number): Pt => polar(O, R, d * RAD);
const A = on(A_DEG);
const P = on(P_DEG);
/** 원 위의 점 이름: 중심에서 바깥쪽으로 */
const out = (d: number, k = 18): Pt => polar(O, R + k, d * RAD);

/* ───── 움직임 ───── */

const chords = (t: number) => seg(t, 0.3, 1.2, ease.inOut);
const insMark = (t: number) => seg(t, 1.2, 1.5);
const insText = (t: number) => seg(t, 1.6, 2.1);
const radii = (t: number) => seg(t, 3.7, 4.5, ease.inOut);
const cenMark = (t: number) => seg(t, 4.5, 4.9);
const cenText = (t: number) => seg(t, 4.9, 5.4);
const copy0 = (t: number) => seg(t, 7.5, 9.0, ease.inOut);
const copy1 = (t: number) => seg(t, 9.3, 10.8, ease.inOut);
const twiceText = (t: number) => seg(t, 11.0, 11.5);
const moveB = (t: number) => seg(t, 12.3, 14.8, ease.inOut);
const halfText = (t: number) => seg(t, 15.9, 16.5);

/** 꼭짓점 v에서 수학 방향 s도부터 span도만큼의 부채꼴 */
function Wedge({ v, s, span, fill, stroke, width = 2 }: { v: Pt; s: number; span: number; fill: string; stroke: string; width?: number }) {
  return <path d={arcPath(v, WR, s * RAD, (s + span) * RAD, true)} style={{ fill, stroke, strokeWidth: width, strokeLinejoin: "round" }} />;
}

export default function M3InscribedHalfCentral({ t }: AnimProps) {
  const bDeg = lerp(330, 370, moveB(t)); // 10°를 370°로 이어서
  const B = on(bDeg);
  const cen = bDeg - A_DEG; // 중심각
  const ins = cen / 2; // 원주각
  const sP = (P_DEG + A_DEG) / 2 + 90; // P에서 A 쪽 방향(수학 방향의 각)
  const ch = chords(t);
  const rd = radii(t);
  const insDir = sP + ins / 2;
  const insAt = polar(P, WR + 24, insDir * RAD);
  const cenAt = polar(O, WR + 22, ((A_DEG + bDeg) / 2) * RAD);
  const insN = Math.round(ins);
  const cenN = Math.round(cen);
  const copies = [copy0(t), copy1(t)];

  return (
    <g strokeLinejoin="round">
      {/* 원과 무대 쪽 호 AB */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />
      <path d={arcPath(O, R, A_DEG * RAD, bDeg * RAD)} strokeLinecap="round" style={{ fill: "none", stroke: CEN, strokeWidth: 6 }} />

      {/* 중심각 AOB */}
      <Fade show={cenMark(t)}>
        <Wedge v={O} s={A_DEG} span={cen} fill={C.goldSoft} stroke="none" />
      </Fade>
      {rd > 0 && (
        <>
          <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], A[0], rd))} y2={r2(lerp(O[1], A[1], rd))} strokeLinecap="round" style={{ stroke: CEN, strokeWidth: 2.5 }} />
          <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], B[0], rd))} y2={r2(lerp(O[1], B[1], rd))} strokeLinecap="round" style={{ stroke: CEN, strokeWidth: 2.5 }} />
        </>
      )}

      {/* 현 PA, PB와 원주각 */}
      {ch > 0 && (
        <>
          <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(lerp(P[0], A[0], ch))} y2={r2(lerp(P[1], A[1], ch))} strokeLinecap="round" style={{ stroke: INS, strokeWidth: 2.5 }} />
          <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(lerp(P[0], B[0], ch))} y2={r2(lerp(P[1], B[1], ch))} strokeLinecap="round" style={{ stroke: INS, strokeWidth: 2.5 }} />
        </>
      )}
      <Fade show={insMark(t)}>
        <Wedge v={P} s={sP} span={ins} fill={alpha(INS, 0.22)} stroke={INS} />
      </Fade>

      {/* 원주각을 떠서 O로 옮긴 두 장 */}
      {copies.map((c, k) =>
        c > 0 ? (
          <Wedge
            key={k}
            v={[lerp(P[0], O[0], c), lerp(P[1], O[1], c)]}
            s={lerp(sP, A_DEG + k * ins, c)}
            span={ins}
            fill={alpha(INS, 0.3)}
            stroke={INS}
          />
        ) : null,
      )}
      <Fade show={cenMark(t)}>
        <path d={arcPath(O, WR, A_DEG * RAD, bDeg * RAD)} style={{ fill: "none", stroke: CEN, strokeWidth: 2.5 }} />
      </Fade>

      {/* 각의 크기 */}
      <Fade show={insText(t)}>
        <MathLabel tex={`${insN}^\\circ`} x={insAt[0]} y={insAt[1]} size={20} valign="middle" color={INS} />
      </Fade>
      <Fade show={cenText(t)}>
        <MathLabel tex={`${cenN}^\\circ`} x={cenAt[0]} y={cenAt[1]} size={20} valign="middle" color={CEN} />
      </Fade>

      {/* 점과 이름 */}
      {[A, B, P, O].map((p, i) => (
        <circle key={i} cx={r2(p[0])} cy={r2(p[1])} r={4.5} style={{ fill: C.ink }} />
      ))}
      <MathLabel tex="A" x={out(A_DEG)[0]} y={out(A_DEG)[1]} size={20} valign="middle" color={C.ink} />
      <MathLabel tex="B" x={out(bDeg)[0]} y={out(bDeg)[1]} size={20} valign="middle" color={C.ink} />
      <MathLabel tex="P" x={out(P_DEG)[0]} y={out(P_DEG)[1]} size={20} valign="middle" color={C.ink} />
      <MathLabel tex="O" x={O[0] - 10} y={O[1] - 6} size={20} anchor="end" valign="bottom" color={C.inkSoft} />

      {/* 오른쪽 식 */}
      <Fade show={insText(t)}>
        <MathLabel tex={`\\angle APB = ${insN}^\\circ`} x={RX} y={62} size={24} color={INS} />
      </Fade>
      <Fade show={cenText(t)}>
        <MathLabel tex={`\\angle AOB = ${cenN}^\\circ`} x={RX} y={112} size={24} color={CEN} />
      </Fade>
      <Fade show={twiceText(t)}>
        <MathLabel tex={`${insN}^\\circ \\times 2 = ${cenN}^\\circ`} x={RX} y={168} size={24} color={C.ink} />
      </Fade>
      <Fade show={halfText(t)}>
        <MathLabel tex="\angle APB = \frac{1}{2}\angle AOB" x={RX_HALF} y={238} size={24} color={C.ink} />
      </Fade>
    </g>
  );
}
