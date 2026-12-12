/**
 * 고2 사인법칙 — 외접원의 지름을 그으면 직각삼각형이 생긴다.
 * 외접원(반지름 R) 위의 삼각형 ABC: A 110°, B 215°, C 325° 자리(원의 중심에서 잰 각). 호 BC의 중심각이 110°라 ∠A = 55°.
 * 꼭짓점 A를 원을 따라 B의 맞은편 A′(35° 자리)까지 옮겨도 ∠A는 55° 그대로(원주각).
 * A′에서는 BA′이 지름이라 ∠C = 90° — 빗변 2R, 마주 보는 변 a인 직각삼각형에서 sin A = a/2R.
 * 색: 변 a·∠A = 분홍(data), 지름 2R = 초록(geometry) — 위젯 H2TrigTriangleLaw와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, Panel, RightAngle, arcPath, mix, polar, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, slide: 3, right: 8, sine: 11.5, law: 15, end: 18.5 };

export const meta: AnimMeta = {
  title: "꼭짓점 A를 외접원을 따라 지름의 끝 A′까지 옮겨 직각삼각형으로 사인법칙 보기",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "삼각형 ABC를 감싸는 원(외접원)이에요. 분홍 변 $a$는 ∠A와 마주 봐요." },
    { at: T.slide, caption: "A를 원을 따라 옮겨도 ∠A는 $55^\\circ$ 그대로예요. 같은 호 BC에 대한 원주각이라서요." },
    { at: T.right, caption: "B의 맞은편 A′에 오면 BA′이 지름이에요. 지름 위의 원주각이라 ∠BCA′은 $90^\\circ$예요." },
    { at: T.sine, caption: "빗변이 지름 $2R$인 직각삼각형이에요. ∠A′ $=$ ∠A이니 $\\sin A = \\frac{a}{2R}$예요." },
    { at: T.law, caption: "그래서 $\\frac{a}{\\sin A} = 2R$이에요. 변 ÷ 마주 보는 각의 sin은 늘 외접원의 지름이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const O: Pt = [158, 150];
const R = 110;
const deg = (d: number) => (d * Math.PI) / 180;
const at = (d: number) => polar(O, R, deg(d));
const A0 = 110;
const A1 = 35; // B의 맞은편
const B = at(215);
const Cc = at(325);
const A = at(A0);
const PINK_SOFT = mix(C.data, C.paper, 0.55);

/** 꼭짓점 V에서 B·C를 보는 각의 표시(호와 55°) */
function AngleAt({ V, label = true }: { V: Pt; label?: boolean }) {
  const toB = Math.atan2(-(B[1] - V[1]), B[0] - V[0]);
  const toC = Math.atan2(-(Cc[1] - V[1]), Cc[0] - V[0]);
  // 꼭짓점이 호 BC의 위쪽에 있어서 B 쪽에서 반시계로 돌면 C 쪽이 나온다(55°)
  const a0 = toB;
  const a1 = toC < toB ? toC + 2 * Math.PI : toC;
  const mid = (a0 + a1) / 2;
  const L = polar(V, 46, mid);
  return (
    <g>
      <path d={arcPath(V, 24, a0, a1)} style={{ fill: "none", stroke: C.data, strokeWidth: 2.2 }} />
      {label && <MathLabel tex="55^\circ" x={L[0]} y={L[1]} size={18} valign="middle" color={C.data} />}
    </g>
  );
}

const nameAt = (d: number, k = 18): Pt => polar(O, R + k, deg(d));

export default function H2SineLawDiameter({ t }: AnimProps) {
  // 옮겨 가는 꼭짓점
  const slide = seg(t, 3.6, 7.4);
  const pDeg = A0 + (A1 - A0) * slide;
  const P = at(pDeg);
  const moving = seg(t, 3.2, 3.5);
  const faint = seg(t, 3.2, 3.6);

  const diameter = seg(t, 8.3, 9.1);
  const right = seg(t, 9.3, 9.7);
  const primeName = seg(t, 8.0, 8.3);
  const twoR = seg(t, 11.7, 12.1);
  const glow = pulse(t, 12.2, 1.0);
  const sinePanel = seg(t, 12.5, 13.0);
  const lawPanel = seg(t, 15.2, 15.7);

  const aMid: Pt = [(B[0] + Cc[0]) / 2, B[1]];
  const twoRAt = polar(O, 22, deg(A1 + 90)); // 지름의 왼쪽 위(삼각형 A′BC 바깥)

  return (
    <g>
      {/* 외접원 */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 2 }} />
      <Dot at={O} r={3.5} color={C.inkSoft} />

      {/* 처음 삼각형 ABC(옮기기 시작하면 흐리게) */}
      <g opacity={1 - 0.65 * faint}>
        <line x1={r2(A[0])} y1={r2(A[1])} x2={r2(B[0])} y2={r2(B[1])} style={{ stroke: C.ink, strokeWidth: 2 }} />
        <line x1={r2(A[0])} y1={r2(A[1])} x2={r2(Cc[0])} y2={r2(Cc[1])} style={{ stroke: C.ink, strokeWidth: 2 }} />
        <AngleAt V={A} label={faint < 1} />
        <Dot at={A} r={4.5} color={C.ink} />
      </g>
      <Label x={nameAt(A0)[0]} y={nameAt(A0)[1]} size={20} weight="bold" color={C.ink}>
        A
      </Label>

      {/* 지름 BA′ */}
      <Line from={B} to={at(A1)} color={C.geometry} width={4} progress={diameter} />
      <Fade show={twoR}>
        <MathLabel tex="2R" x={twoRAt[0]} y={twoRAt[1]} size={22} valign="middle" color={C.geometry} />
      </Fade>

      {/* 옮겨 가는 꼭짓점과 두 변 */}
      <Fade show={moving}>
        <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(B[0])} y2={r2(B[1])} style={{ stroke: C.ink, strokeWidth: 2 }} opacity={1 - diameter} />
        <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(Cc[0])} y2={r2(Cc[1])} style={{ stroke: C.ink, strokeWidth: 2 }} />
        <AngleAt V={P} />
        <Dot at={P} r={5} color={C.ink} />
      </Fade>
      <Fade show={primeName}>
        <Label x={nameAt(A1)[0]} y={nameAt(A1)[1]} size={20} weight="bold" color={C.ink}>
          A′
        </Label>
      </Fade>
      <Fade show={right}>
        <RightAngle at={Cc} u={B} v={at(A1)} size={13} color={C.geometry} width={2} />
      </Fade>

      {/* 변 a */}
      {glow > 0 && <line x1={r2(B[0])} y1={r2(B[1])} x2={r2(Cc[0])} y2={r2(Cc[1])} strokeLinecap="round" style={{ stroke: PINK_SOFT, strokeWidth: 5 + 8 * glow }} />}
      <line x1={r2(B[0])} y1={r2(B[1])} x2={r2(Cc[0])} y2={r2(Cc[1])} strokeLinecap="round" style={{ stroke: C.data, strokeWidth: 5 }} />
      <MathLabel tex="a" x={aMid[0]} y={aMid[1] + 8} size={22} valign="top" color={C.data} />
      <Dot at={B} r={4.5} color={C.ink} />
      <Dot at={Cc} r={4.5} color={C.ink} />
      <Label x={nameAt(215)[0]} y={nameAt(215)[1]} size={20} weight="bold" color={C.ink}>
        B
      </Label>
      <Label x={nameAt(325)[0]} y={nameAt(325)[1]} size={20} weight="bold" color={C.ink}>
        C
      </Label>

      {/* 식 */}
      <Fade show={sinePanel}>
        <Panel x={300} y={70} w={168} h={64} />
        <MathLabel tex="\sin A = \frac{a}{2R}" x={384} y={102} size={24} />
      </Fade>
      <Fade show={lawPanel}>
        <Panel x={300} y={166} w={168} h={64} stroke={C.data} />
        <MathLabel tex="\frac{a}{\sin A} = 2R" x={384} y={198} size={24} color={C.data} />
      </Fade>
    </g>
  );
}
