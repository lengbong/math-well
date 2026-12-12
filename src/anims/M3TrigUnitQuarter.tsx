/**
 * 중3 예각의 삼각비 — 빗변을 1로 줄이면 sin과 cos이 선분의 길이가 된다(unit-radius, 식 바로 앞).
 * 세 변이 3, 4, 5인 직각삼각형: sin x = 3/5. 빗변을 길이 1로 정하고 다시 재면(모두 ÷5) 빗변 1, 높이 0.6, 밑변 0.8.
 * 빗변을 반지름으로 사분원을 그리면 sin x = PH, cos x = OH. P를 옮겨 x = 40°에 맞추면 PH ≈ 0.6428.
 * 색은 레슨 위젯(TrigQuarterCircle)과 같게: sin(PH) 파랑, cos(OH) 보라, 반지름 OP 초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, arcPath, ease, lerp, measureTex, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { big: 0, unit: 3.8, circle: 8.0, forty: 12.2, end: 16 };

export const meta: AnimMeta = {
  title: "빗변이 5인 직각삼각형에서 빗변을 1로 정하면 sin x와 cos x가 그대로 선분의 길이가 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.big, caption: "세 변이 $3$, $4$, $5$인 직각삼각형에서 $\\sin x = \\frac{3}{5}$, $\\cos x = \\frac{4}{5}$예요." },
    { at: T.unit, caption: "빗변을 길이 $1$로 정해 다시 재면 세 변을 모두 $5$로 나눈 $1$, $0.6$, $0.8$이에요." },
    { at: T.circle, caption: "빗변을 반지름으로 사분원을 그리면 $\\sin x = \\overline{PH}$, $\\cos x = \\overline{OH}$예요." },
    { at: T.forty, caption: "P를 원 위에서 옮겨 $x = 40^\\circ$로 맞추면 $\\overline{PH}$의 길이가 곧 $\\sin 40^\\circ$예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [56, 262];
const R = 210; // 빗변(반지름)
const RX = 380; // 오른쪽 식의 가운데
const LX = 290; // 오른쪽 식의 왼쪽 끝
const SIN_FRAC = "\\sin x = \\frac{3}{5}";
const COS_FRAC = "\\cos x = \\frac{4}{5}";
const X0 = Math.atan2(3, 4); // 약 36.87°
const X40 = (40 * Math.PI) / 180;

const SIN = C.function;
const COS = C.algebra;
const RAD = C.geometry;

/** 각 x일 때 원 위의 점 P와 수선의 발 H */
const PH = (x: number): { P: Pt; H: Pt } => ({ P: [O[0] + R * Math.cos(x), O[1] - R * Math.sin(x)], H: [O[0] + R * Math.cos(x), O[1]] });

/* ───── 움직임 ───── */

const relabel = (t: number) => seg(t, 4.4, 5.2);
const frac1 = (t: number) => seg(t, 6.0, 6.5);
const arcIn = (t: number) => seg(t, 8.4, 9.4, ease.inOut);
const fracGone = (t: number) => seg(t, 9.2, 9.6);
const segForm = (t: number) => seg(t, 9.8, 10.4) * (1 - seg(t, 12.3, 12.6));
const lengths = (t: number) => 1 - seg(t, 12.3, 12.6);
const slide = (t: number) => seg(t, 12.7, 14.0, ease.inOut);
const read40 = (t: number, i: number) => seg(t, 14.2 + 0.5 * i, 14.6 + 0.5 * i);

export default function M3TrigUnitQuarter({ t }: AnimProps) {
  const x = lerp(X0, X40, slide(t));
  const { P, H } = PH(x);
  const rl = relabel(t);
  const tag = pulse(t, 4.8, 1.0);
  const sinGlow = pulse(t, 10.2, 1.0) + pulse(t, 14.4, 1.0);
  const deg = Math.round((x * 180) / Math.PI);
  const sideLabel = (old: string, now: string, at: Pt, color: string, anchor: "start" | "middle" | "end", valign: "top" | "middle") => (
    <g opacity={r2(lengths(t))}>
      <MathLabel tex={old} x={at[0]} y={at[1]} size={22} anchor={anchor} valign={valign} color={color} opacity={r2(1 - rl)} />
      <MathLabel tex={now} x={at[0]} y={at[1]} size={22} anchor={anchor} valign={valign} color={color} opacity={r2(rl)} />
    </g>
  );

  return (
    <g strokeLinejoin="round">
      {/* 반지름 1인 사분원 */}
      {arcIn(t) > 0 && (
        <path d={arcPath(O, R, 0, (Math.PI / 2) * arcIn(t))} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2, strokeDasharray: "6 6" }} />
      )}
      <Fade show={seg(t, 9.2, 9.6)}>
        <MathLabel tex="1" x={O[0] - 12} y={O[1] - R} size={20} anchor="end" valign="middle" color={C.inkSoft} />
        <line x1={O[0] - 5} y1={O[1] - R} x2={O[0] + 5} y2={O[1] - R} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        <MathLabel tex="1" x={O[0] + R + 6} y={O[1] + 8} size={20} valign="top" color={C.inkSoft} />
      </Fade>

      {/* 직각삼각형 OHP */}
      <polygon points={pts([O, H, P])} style={{ fill: mix(C.paper, C.geometrySoft, 0.6) }} />
      <line x1={O[0]} y1={O[1]} x2={H[0]} y2={H[1]} strokeLinecap="round" style={{ stroke: COS, strokeWidth: 3 }} />
      <line x1={H[0]} y1={H[1]} x2={P[0]} y2={P[1]} strokeLinecap="round" style={{ stroke: SIN, strokeWidth: r2(3 + 2.5 * Math.min(1, sinGlow)) }} />
      <line x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} strokeLinecap="round" style={{ stroke: RAD, strokeWidth: r2(3 + 2 * Math.min(1, tag)) }} />
      <RightAngle at={H} u={O} v={P} size={11} color={C.inkSoft} width={1.5} />

      {/* 각 x */}
      <path d={arcPath(O, 30, 0, x, true)} style={{ fill: mix(C.goldSoft, C.gold, 0.35), stroke: C.gold, strokeWidth: 1.5 }} />
      <MathLabel tex="x" x={O[0] + 44 * Math.cos(x / 2)} y={O[1] - 44 * Math.sin(x / 2)} size={20} valign="middle" />
      <MathLabel tex="O" x={O[0] - 6} y={O[1] + 4} size={20} anchor="end" valign="top" color={C.inkSoft} />
      <Fade show={seg(t, 9.2, 9.6)}>
        <MathLabel tex="P" x={P[0] + 6} y={P[1] - 4} size={20} anchor="start" valign="bottom" color={C.inkSoft} />
        <MathLabel tex="H" x={H[0]} y={H[1] + 8} size={20} valign="top" color={C.inkSoft} />
      </Fade>

      {/* 변의 길이: 5, 3, 4 → 1, 0.6, 0.8 */}
      {sideLabel("5", "1", [(O[0] + P[0]) / 2 - 12, (O[1] + P[1]) / 2 - 14], RAD, "middle", "middle")}
      {sideLabel("3", "0.6", [P[0] - 10, (P[1] + H[1]) / 2 + 16], SIN, "end", "middle")}
      {sideLabel("4", "0.8", [(O[0] + H[0]) / 2 + 12, O[1] + 8], COS, "middle", "top")}
      <Fade show={rl * (1 - seg(t, 7.2, 7.6))}>
        <MathLabel tex="\div 5" x={(O[0] + P[0]) / 2 - 40} y={(O[1] + P[1]) / 2 - 40} size={20} color={C.gold} />
      </Fade>

      {/* 오른쪽 식 */}
      <Fade show={1 - fracGone(t)}>
        <MathLabel tex={SIN_FRAC} x={LX} y={110} size={24} anchor="start" color={SIN} />
        <MathLabel tex={COS_FRAC} x={LX} y={186} size={24} anchor="start" color={COS} />
      </Fade>
      <Fade show={frac1(t) * (1 - fracGone(t))}>
        <MathLabel tex="= \frac{0.6}{1}" x={LX + measureTex(SIN_FRAC, 24).width + 8} y={110} size={24} anchor="start" color={SIN} />
        <MathLabel tex="= \frac{0.8}{1}" x={LX + measureTex(COS_FRAC, 24).width + 8} y={186} size={24} anchor="start" color={COS} />
      </Fade>
      <Fade show={segForm(t)}>
        <MathLabel tex="\sin x = \overline{PH}" x={RX} y={110} size={24} color={SIN} />
        <MathLabel tex="\cos x = \overline{OH}" x={RX} y={186} size={24} color={COS} />
      </Fade>
      <Fade show={slide(t) > 0 ? 1 : 0}>
        <MathLabel tex={`x = ${deg}^\\circ`} x={RX} y={92} size={24} />
      </Fade>
      <Fade show={read40(t, 0)}>
        <MathLabel tex="\overline{PH} \approx 0.6428" x={RX} y={150} size={22} color={SIN} />
      </Fade>
      <Fade show={read40(t, 1)}>
        <MathLabel tex="\sin 40^\circ \approx 0.6428" x={RX} y={200} size={22} color={SIN} />
      </Fade>
    </g>
  );
}
