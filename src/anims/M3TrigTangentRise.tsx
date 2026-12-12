/**
 * 중3 예각의 삼각비 — tan x는 접선 위의 선분 AT이고, x가 커지면 끝없이 길어진다(tangent, 정리 바로 앞).
 * 반지름 1인 사분원, A(1, 0)에서 그은 접선과 반직선 OP가 만나는 점 T. OA = 1이라 tan x = AT.
 * x = 40°, 45°, 60°, 80°로 키우면 AT ≈ 0.8391, 1, 1.7321, 5.6713 — 80°에서는 T가 그림 밖으로 올라간다.
 * 색은 레슨 위젯(TrigQuarterCircle)과 같게: sin(PH) 파랑, cos(OH) 보라, tan(AT) 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, MathLabel, RightAngle, arcPath, ease, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { setup: 0, meet: 3.4, deg45: 8.0, deg60: 11.4, up: 14.6, end: 18.5 };

export const meta: AnimMeta = {
  title: "반지름이 1인 사분원에서 tan x는 접선 위의 선분 AT이고, x가 커지면 끝없이 길어져요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.setup, caption: "반지름이 $1$인 사분원의 점 A에서 원에 접하는 직선을 그었어요. 지금 $x = 40^\\circ$예요." },
    { at: T.meet, caption: "반직선 OP가 접선과 만나는 점이 T예요. $\\overline{OA} = 1$이라 $\\tan x = \\overline{AT}$예요." },
    { at: T.deg45, caption: "$x = 45^\\circ$이면 $\\overline{AT} = \\overline{OA} = 1$이에요. $\\tan 45^\\circ = 1$이에요." },
    { at: T.deg60, caption: "$x = 60^\\circ$이면 $\\overline{AT} \\approx 1.7321$로 1보다 길어요." },
    { at: T.up, caption: "$x = 80^\\circ$이면 T가 그림 밖까지 올라가요. x가 커질수록 $\\tan x$는 끝없이 커져요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [60, 270];
const R = 136; // 길이 1
const A: Pt = [O[0] + R, O[1]];
const TOP = 16; // 그림 위 끝
const RX = 352; // 오른쪽 목록의 가운데
const SIN = C.function;
const COS = C.algebra;
const TAN = C.gold;
const deg = (d: number) => (d * Math.PI) / 180;

/** 차례로 들르는 각(도)과 그때의 AT */
const STOPS = [
  { deg: 40, tex: "\\tan 40^\\circ \\approx 0.8391" },
  { deg: 45, tex: "\\tan 45^\\circ = 1" },
  { deg: 60, tex: "\\tan 60^\\circ \\approx 1.7321" },
  { deg: 80, tex: "\\tan 80^\\circ \\approx 5.6713" },
];

/* ───── 움직임 ───── */

const reach = (t: number) => seg(t, 3.8, 4.8, ease.inOut);
const formula = (t: number) => seg(t, 5.2, 5.7);
const listIn = (t: number, i: number) => seg(t, [6.2, 9.6, 13.0, 16.6][i], [6.6, 10.0, 13.4, 17.0][i]);
const turn = (t: number) => {
  const a = seg(t, 8.4, 9.4, ease.inOut);
  const b = seg(t, 11.8, 12.8, ease.inOut);
  const c = seg(t, 15.0, 16.4, ease.inOut);
  return c > 0 ? lerp(60, 80, c) : b > 0 ? lerp(45, 60, b) : lerp(40, 45, a);
};

export default function M3TrigTangentRise({ t }: AnimProps) {
  const d = turn(t);
  const x = deg(d);
  const P: Pt = [O[0] + R * Math.cos(x), O[1] - R * Math.sin(x)];
  const H: Pt = [P[0], O[1]];
  const at = R * Math.tan(x); // 픽셀
  const r = reach(t);
  const Ty = O[1] - at;
  const capped = Ty < TOP;
  const Tdraw: Pt = [A[0], Math.max(Ty, TOP)];
  // 반직선 OP의 끝(T 또는 그림 위 끝)
  const rayEnd: Pt = capped ? [O[0] + (O[1] - TOP) / Math.tan(x), TOP] : [A[0], Ty];
  const rayNow: Pt = [lerp(P[0], rayEnd[0], r), lerp(P[1], rayEnd[1], r)];
  const tanGlow = pulse(t, 5.0, 1.0) + pulse(t, 9.6, 0.8) + pulse(t, 13.0, 0.8) + pulse(t, 16.6, 0.8);

  return (
    <g strokeLinejoin="round">
      {/* 사분원과 접선 */}
      <path d={arcPath(O, R, 0, Math.PI / 2)} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2, strokeDasharray: "6 6" }} />
      <line x1={O[0] - 10} y1={O[1]} x2={A[0] + 40} y2={O[1]} style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      <line x1={A[0]} y1={O[1] + 14} x2={A[0]} y2={TOP} style={{ stroke: C.ink, strokeWidth: 2 }} />

      {/* 삼각형 OAT */}
      <Fade show={r}>
        <polygon points={pts(capped ? [O, A, Tdraw, rayEnd] : [O, A, Tdraw])} style={{ fill: mix(C.paper, C.goldSoft, 0.7) }} />
      </Fade>

      {/* 삼각형 OHP(sin, cos) */}
      <polygon points={pts([O, H, P])} style={{ fill: mix(C.paper, C.geometrySoft, 0.6) }} />
      <line x1={O[0]} y1={O[1]} x2={H[0]} y2={H[1]} strokeLinecap="round" style={{ stroke: COS, strokeWidth: 3 }} />
      <line x1={H[0]} y1={H[1]} x2={P[0]} y2={P[1]} strokeLinecap="round" style={{ stroke: SIN, strokeWidth: 3 }} />
      <line x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} strokeLinecap="round" style={{ stroke: C.geometry, strokeWidth: 3 }} />
      {H[0] - O[0] > 24 && <RightAngle at={H} u={O} v={P} size={8} color={C.inkSoft} width={1.5} />}

      {/* 반직선 OP → T, 선분 AT */}
      {r > 0 && <line x1={P[0]} y1={P[1]} x2={r2(rayNow[0])} y2={r2(rayNow[1])} strokeLinecap="round" style={{ stroke: C.geometry, strokeWidth: 2, strokeDasharray: "7 5" }} />}
      <Fade show={r}>
        <line x1={A[0]} y1={A[1]} x2={Tdraw[0]} y2={Tdraw[1]} strokeLinecap="round" style={{ stroke: TAN, strokeWidth: r2(4 + 2.5 * Math.min(1, tanGlow)) }} />
        {!capped && <RightAngle at={A} u={O} v={Tdraw} size={10} color={C.inkSoft} width={1.5} />}
        {capped && <Arrow from={[A[0], TOP + 30]} to={[A[0], TOP - 4]} color={TAN} width={4} />}
        {!capped && <MathLabel tex="T" x={A[0] + 8} y={Tdraw[1]} size={20} anchor="start" valign="middle" color={C.ink} />}
      </Fade>

      {/* 각 x와 꼭짓점 */}
      <path d={arcPath(O, 26, 0, x, true)} style={{ fill: mix(C.goldSoft, C.gold, 0.35), stroke: C.gold, strokeWidth: 1.5 }} />
      <MathLabel tex="x" x={O[0] + 40 * Math.cos(x / 2)} y={O[1] - 40 * Math.sin(x / 2)} size={18} valign="middle" />
      <MathLabel tex="O" x={O[0] - 6} y={O[1] + 4} size={20} anchor="end" valign="top" color={C.inkSoft} />
      <MathLabel tex="A" x={A[0] + 8} y={O[1] + 4} size={20} anchor="start" valign="top" color={C.inkSoft} />
      <MathLabel tex="P" x={P[0] - 6} y={P[1] - 4} size={20} anchor="end" valign="bottom" color={C.inkSoft} />
      {A[0] - H[0] > 26 && <MathLabel tex="H" x={H[0]} y={O[1] + 4} size={20} valign="top" color={C.inkSoft} />}
      <MathLabel tex="1" x={(O[0] + P[0]) / 2 - 14 * Math.sin(x)} y={(O[1] + P[1]) / 2 - 14 * Math.cos(x)} size={20} anchor="end" valign="middle" color={C.geometry} />

      {/* 오른쪽: tan x = AT와 값 */}
      <Fade show={formula(t)}>
        <MathLabel tex="\tan x = \frac{\overline{AT}}{\overline{OA}} = \overline{AT}" x={RX} y={58} size={24} color={TAN} />
      </Fade>
      {STOPS.map((s, i) => (
        <Fade key={s.deg} show={listIn(t, i)}>
          <MathLabel tex={s.tex} x={RX} y={120 + 46 * i} size={22} color={i === STOPS.length - 1 ? TAN : C.ink} />
        </Fade>
      ))}
    </g>
  );
}
