/**
 * 중3 특수한 각의 삼각비 — 30°, 60°, 90° 삼각자는 정삼각형의 반쪽이다(deg30-60, 값 표 바로 앞).
 * 똑같은 삼각자를 AD를 따라 뒤집어 붙이면 정삼각형 ABC. 한 변을 2라 하면 BD = 1, AD = √3.
 * 세 변의 비는 1 : √3 : 2 — 각의 비 1 : 2 : 3처럼 변이 늘지 않는다(60°와 마주 보는 변은 30°의 2배가 아니다).
 * 변의 색은 30°(∠BAD) 기준: 마주 보는 변 BD 파랑, 낀 변 AD 보라, 빗변 AB 초록.
 * params.closeup(만화 소품): 필통 속 삼각자 두 개(45°, 45°, 90°와 30°, 60°, 90°)만 크게.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, MathLabel, RightAngle, arcPath, ease, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { square: 0, flip: 3.2, half: 7.6, height: 11.8, ratio: 15.8, end: 20 };

export const meta: AnimMeta = {
  title: "30°, 60°, 90° 삼각자 두 개를 붙이면 정삼각형이 되어 세 변의 비 1 : √3 : 2를 얻어요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.square, caption: "세 각이 $30^\\circ$, $60^\\circ$, $90^\\circ$인 삼각자 ABD예요." },
    { at: T.flip, caption: "똑같은 삼각자를 $\\overline{AD}$를 따라 뒤집어 붙이면 세 각이 모두 $60^\\circ$인 정삼각형이 돼요." },
    { at: T.half, caption: "정삼각형의 한 변을 $2$라 하면, D는 $\\overline{BC}$의 중점이라 $\\overline{BD} = 1$이에요." },
    { at: T.height, caption: "피타고라스 정리로 $\\overline{AD}^2 = 2^2 - 1^2 = 3$, 곧 $\\overline{AD} = \\sqrt{3}$이에요." },
    { at: T.ratio, caption: "세 변의 비는 $1 : \\sqrt{3} : 2$예요. $60^\\circ$는 $30^\\circ$의 2배지만 마주 보는 변은 2배가 아니에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 90; // 길이 1
const B: Pt = [60, 218];
const D: Pt = [150, 218];
const Cv: Pt = [240, 218];
const A: Pt = [150, r2(218 - U * Math.sqrt(3))];
const RX = 362; // 오른쪽 식의 가운데

const HYP = C.geometry;
const SHORT = C.function;
const LONG = C.algebra;

/** 도 → 라디안(arcPath는 라디안) */
const deg = (d: number) => (d * Math.PI) / 180;

/** AD를 축으로 x를 s배(1 → -1이면 뒤집힘) */
const flipX = (p: Pt, s: number): Pt => [D[0] + (p[0] - D[0]) * s, p[1]];

/** A에서 방향(수학 각, 도)으로 r만큼 */
const from = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)];

/* ───── 움직임 ───── */

const flip = (t: number) => seg(t, 3.6, 5.4, ease.inOut);
const copyAngles = (t: number) => seg(t, 5.5, 5.9);
const sumLabel = (t: number) => seg(t, 6.0, 6.5) * (1 - seg(t, 11.8, 12.1));
const twos = (t: number, i: number) => seg(t, 8.0 + 0.4 * i, 8.4 + 0.4 * i);
const halves = (t: number) => seg(t, 9.8, 10.4);
const line = (t: number, i: number) => seg(t, 12.2 + 0.8 * i, 12.6 + 0.8 * i) * (1 - seg(t, 16.0, 16.5));
const root3 = (t: number) => seg(t, 14.0, 14.5);
const copyGone = (t: number) => seg(t, 16.0, 16.6);
const ratio = (t: number) => seg(t, 16.4, 16.9, ease.out);
const pair = (t: number, i: number) => seg(t, 17.0 + 0.8 * i, 17.4 + 0.8 * i);

export default function M3TrigHalfEquilateral({ t, params }: AnimProps<{ closeup?: boolean }>) {
  if (params?.closeup) return <SetSquares />;
  const f = flip(t);
  const s = lerp(1, -1, f);
  const landed = f >= 1;
  const gone = copyGone(t);
  const copyShow = f > 0 ? 1 - gone : 0;

  // 마지막 장면에서 짝지어 반짝이기: 30° ↔ 1, 60° ↔ √3
  const glow30 = pulse(t, 0.6, 1.0) + pulse(t, 17.2, 1.0);
  const glow60 = pulse(t, 0.6, 1.0) + pulse(t, 18.0, 1.0);
  const glowShort = pulse(t, 10.6, 0.9) + pulse(t, 17.2, 1.0);
  const glowLong = pulse(t, 14.2, 0.9) + pulse(t, 18.0, 1.0);

  const cA = flipX(A, s);
  const cB = flipX(B, s);

  return (
    <g strokeLinejoin="round">
      {/* 뒤집어 붙인 삼각자(복사본) */}
      {copyShow > 0 && (
        <g opacity={r2(copyShow)}>
          <polygon points={pts([cA, D, cB])} style={{ fill: mix(C.paper, C.goldSoft, 0.75), stroke: C.gold, strokeWidth: 3 }} />
          <Fade show={landed ? copyAngles(t) : 0}>
            <path d={arcPath(A, 26, deg(-90), deg(-60), true)} style={{ fill: mix(C.goldSoft, C.gold, 0.3), stroke: C.gold, strokeWidth: 1.5 }} />
            <path d={arcPath(Cv, 24, deg(120), deg(180), true)} style={{ fill: mix(C.goldSoft, C.gold, 0.3), stroke: C.gold, strokeWidth: 1.5 }} />
            <MathLabel tex="30^\circ" x={from(A, 66, -75)[0]} y={from(A, 66, -75)[1]} size={18} color={C.inkSoft} />
            <MathLabel tex="60^\circ" x={from(Cv, 42, 150)[0]} y={from(Cv, 42, 150)[1]} size={18} color={C.inkSoft} />
          </Fade>
        </g>
      )}

      {/* 삼각자 ABD */}
      <polygon points={pts([A, B, D])} style={{ fill: mix(C.paper, C.geometrySoft, 0.6) }} />
      <path d={arcPath(A, 26, deg(-120), deg(-90), true)} style={{ fill: mix(C.goldSoft, C.gold, 0.25 + 0.5 * Math.min(1, glow30)), stroke: C.gold, strokeWidth: 1.5 }} />
      <path d={arcPath(B, 24, deg(0), deg(60), true)} style={{ fill: mix(C.goldSoft, C.gold, 0.25 + 0.5 * Math.min(1, glow60)), stroke: C.gold, strokeWidth: 1.5 }} />
      <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} strokeLinecap="round" style={{ stroke: SHORT, strokeWidth: r2(3 + 2.5 * Math.min(1, glowShort)) }} />
      <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} strokeLinecap="round" style={{ stroke: LONG, strokeWidth: r2(3 + 2.5 * Math.min(1, glowLong)) }} />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} strokeLinecap="round" style={{ stroke: HYP, strokeWidth: 3 }} />
      <RightAngle at={D} u={B} v={A} size={11} color={C.inkSoft} width={1.5} />
      <MathLabel tex="30^\circ" x={from(A, 66, -105)[0]} y={from(A, 66, -105)[1]} size={18} color={C.ink} />
      <MathLabel tex="60^\circ" x={from(B, 42, 30)[0]} y={from(B, 42, 30)[1]} size={18} color={C.ink} />

      {/* 꼭짓점 이름 */}
      <MathLabel tex="A" x={A[0]} y={A[1] - 8} size={20} valign="bottom" color={C.inkSoft} />
      <MathLabel tex="B" x={B[0] - 6} y={B[1] + 2} size={20} anchor="end" valign="middle" color={C.inkSoft} />
      <MathLabel tex="D" x={D[0]} y={D[1] + 6} size={20} valign="top" color={C.inkSoft} />
      <Fade show={landed ? copyShow : 0}>
        <MathLabel tex="C" x={Cv[0] + 6} y={Cv[1] + 2} size={20} anchor="start" valign="middle" color={C.inkSoft} />
      </Fade>

      {/* A의 두 30°가 모여 60° */}
      <Fade show={sumLabel(t)}>
        <MathLabel tex="\angle A = 30^\circ + 30^\circ = 60^\circ" x={RX - 8} y={100} size={20} color={C.ink} />
      </Fade>

      {/* 한 변 2 */}
      <Fade show={twos(t, 0)}>
        <MathLabel tex="2" x={(A[0] + B[0]) / 2 - 20} y={(A[1] + B[1]) / 2 - 11} size={22} color={HYP} />
      </Fade>
      <Fade show={twos(t, 1) * (1 - gone)}>
        <MathLabel tex="2" x={(A[0] + Cv[0]) / 2 + 20} y={(A[1] + Cv[1]) / 2 - 11} size={22} color={C.gold} />
      </Fade>
      <Fade show={twos(t, 2) * (1 - halves(t))}>
        <Brace from={[B[0], B[1] + 30]} to={[Cv[0], Cv[1] + 30]} depth={10} tex="2" labelSize={22} labelColor={C.ink} />
      </Fade>
      <Fade show={halves(t)}>
        <MathLabel tex="1" x={(B[0] + D[0]) / 2} y={D[1] + 8} size={22} valign="top" color={SHORT} />
      </Fade>
      <Fade show={halves(t) * (1 - gone)}>
        <MathLabel tex="1" x={(D[0] + Cv[0]) / 2} y={D[1] + 8} size={22} valign="top" color={C.gold} />
      </Fade>

      {/* AD = √3 */}
      <Fade show={root3(t)}>
        <MathLabel tex="\sqrt{3}" x={A[0] + 8} y={(A[1] + D[1]) / 2 + 14} size={22} anchor="start" valign="middle" color={LONG} />
      </Fade>

      {/* 피타고라스 정리 */}
      <Fade show={line(t, 0)}>
        <MathLabel tex="\overline{AD}^2 = 2^2 - 1^2" x={RX} y={100} size={24} />
      </Fade>
      <Fade show={line(t, 1)}>
        <MathLabel tex="= 3" x={RX - 10} y={144} size={24} anchor="start" />
      </Fade>
      <Fade show={line(t, 2)}>
        <MathLabel tex="\overline{AD} = \sqrt{3}" x={RX} y={192} size={24} color={LONG} />
      </Fade>

      {/* 세 변의 비와 각-변 짝 */}
      <Fade show={ratio(t)}>
        <MathLabel tex="\textcolor{function}{1} : \textcolor{algebra}{\sqrt{3}} : \textcolor{geometry}{2}" x={RX} y={94} size={32} />
      </Fade>
      <Fade show={pair(t, 0)}>
        <MathLabel tex="30^\circ \to \textcolor{function}{1}" x={RX} y={158} size={24} />
      </Fade>
      <Fade show={pair(t, 1)}>
        <MathLabel tex="60^\circ \to \textcolor{algebra}{\sqrt{3}}" x={RX} y={204} size={24} />
      </Fade>
    </g>
  );
}

/** 만화 소품: 삼각자 두 개(각만 표시) */
function SetSquares() {
  const h = 200;
  const a: Pt = [150, 262 - h];
  const b: Pt = [150 - h / Math.sqrt(3), 262];
  const d: Pt = [150, 262];
  const p: Pt = [262, 262];
  const q: Pt = [262 + 190, 262];
  const r: Pt = [262, 262 - 190];
  const wedge = { fill: mix(C.goldSoft, C.gold, 0.35), stroke: C.gold, strokeWidth: 2 };
  const body = { fill: mix(C.paper, C.geometrySoft, 0.6), stroke: C.geometry, strokeWidth: 4 };
  return (
    <g strokeLinejoin="round">
      <polygon points={pts([a, b, d])} style={body} />
      <path d={arcPath(a, 40, deg(-120), deg(-90), true)} style={wedge} />
      <path d={arcPath(b, 36, deg(0), deg(60), true)} style={wedge} />
      <RightAngle at={d} u={b} v={a} size={18} color={C.inkSoft} width={2} />
      <MathLabel tex="30^\circ" x={from(a, 96, -103)[0]} y={from(a, 96, -103)[1]} size={30} />
      <MathLabel tex="60^\circ" x={from(b, 66, 26)[0]} y={from(b, 66, 26)[1]} size={30} />

      <polygon points={pts([p, q, r])} style={body} />
      <path d={arcPath(q, 36, deg(135), deg(180), true)} style={wedge} />
      <path d={arcPath(r, 36, deg(-90), deg(-45), true)} style={wedge} />
      <RightAngle at={p} u={q} v={r} size={18} color={C.inkSoft} width={2} />
      <MathLabel tex="45^\circ" x={from(q, 74, 158)[0]} y={from(q, 74, 158)[1]} size={30} />
      <MathLabel tex="45^\circ" x={from(r, 74, -68)[0]} y={from(r, 74, -68)[1]} size={30} />
    </g>
  );
}
