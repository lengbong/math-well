/**
 * 고2 코사인법칙 — 호수 건너편까지의 거리(도입과 같은 수: b = 4, c = 5, A = 60°).
 * C에서 AB에 수선 CH를 내리면 AH = 4 cos 60° = 2(보라), CH = 4 sin 60° = 2√3(파랑), HB = 5 − 2 = 3.
 * 직각삼각형 CHB에서 a² = 3² + (2√3)² = 21, a = √21 ≈ 4.58 — 식으로 쓰면 a² = b² + c² − 2bc cos A.
 * 한 칸(1 km) = 40. 색: a = 분홍(data), b = 청록(brand), c = 주황(gold), AH = 보라, CH = 파랑 — 위젯 H2TrigTriangleLaw와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Dim, Dot, Fade, Label, Line, MathLabel, Panel, RightAngle, arcPath, mix, polar, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, drop: 3.5, rest: 8, pyth: 11.5, law: 16, end: 19.5 };

export const meta: AnimMeta = {
  title: "수선 CH를 내려 직각삼각형 CHB로 호수 건너편 BC = √21 km를 구하고 코사인법칙으로 잇기",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "A에서 B까지 $5$ km, C까지 $4$ km, 두 길의 각은 $60^\\circ$예요. 호수를 건너는 BC는 잴 수 없어요." },
    { at: T.drop, caption: "C에서 AB에 수선 CH를 내려요. 보라 AH $= 4\\cos 60^\\circ = 2$, 파란 CH $= 4\\sin 60^\\circ = 2\\sqrt{3}$이에요." },
    { at: T.rest, caption: "남은 HB는 $5 - 2 = 3$ km예요. 직각이 있는 삼각형 CHB가 생겼어요." },
    { at: T.pyth, caption: "피타고라스 정리로 $a^2 = 3^2 + (2\\sqrt{3})^2 = 21$이니 BC $= \\sqrt{21} \\approx 4.58$ km예요." },
    { at: T.law, caption: "같은 계산을 식으로 쓰면 $a^2 = b^2 + c^2 - 2bc\\cos A$, 코사인법칙이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const U = 44; // 1 km
const A: Pt = [44, 238];
const B: Pt = [A[0] + 5 * U, A[1]];
const Cp: Pt = [A[0] + 4 * U * Math.cos(Math.PI / 3), A[1] - 4 * U * Math.sin(Math.PI / 3)];
const H: Pt = [Cp[0], A[1]];
const BC_ANGLE = (Math.atan2(B[1] - Cp[1], B[0] - Cp[0]) * 180) / Math.PI;
const MID: Pt = [(B[0] + Cp[0]) / 2, (B[1] + Cp[1]) / 2];
const ALONG: Pt = [(B[0] - Cp[0]) / Math.hypot(B[0] - Cp[0], B[1] - Cp[1]), (B[1] - Cp[1]) / Math.hypot(B[0] - Cp[0], B[1] - Cp[1])];
const OUT: Pt = [ALONG[1], -ALONG[0]]; // BC의 오른쪽 위(삼각형 바깥) 방향
const off = (along: number, out: number): Pt => [MID[0] + ALONG[0] * along + OUT[0] * out, MID[1] + ALONG[1] * along + OUT[1] * out];
const LAKE = off(0, 14);
const LAKE_FILL = mix(C.function, C.paper, 0.82);
const LAKE_EDGE = mix(C.function, C.paper, 0.55);
const CHB_FILL = mix(C.data, C.paper, 0.88);

/** 오른쪽 식 칸 */
const COL_X = 384;

export default function H2CosineLawLake({ t }: AnimProps) {
  const drop = seg(t, 3.8, 4.6);
  const right = seg(t, 4.7, 5.0);
  const ah = seg(t, 5.2, 5.8);
  const ahLabel = seg(t, 5.8, 6.1);
  const ahRow = seg(t, 5.9, 6.3);
  const chLabel = seg(t, 6.5, 6.8);
  const chRow = seg(t, 6.6, 7.0);
  const hb = seg(t, 8.3, 8.9);
  const hbLabel = seg(t, 8.9, 9.2);
  const hbRow = seg(t, 9.0, 9.4);
  const chb = seg(t, 9.8, 10.4);
  const solid = seg(t, 11.7, 12.1);
  const py1 = seg(t, 12.2, 12.6);
  const py2 = seg(t, 13.0, 13.4);
  const answer = seg(t, 13.8, 14.2);
  const law = seg(t, 16.2, 16.7);
  const askPulse = pulse(t, 1.0, 1.0);

  const aLabelAt = off(26, 24);
  const bLabelAt = polar([(A[0] + Cp[0]) / 2, (A[1] + Cp[1]) / 2], 14, (150 * Math.PI) / 180);
  const angleLabel = polar(A, 44, Math.PI / 6);

  return (
    <g>
      {/* 호수 */}
      <ellipse cx={r2(LAKE[0])} cy={r2(LAKE[1])} rx={82} ry={40} transform={`rotate(${r2(BC_ANGLE)} ${r2(LAKE[0])} ${r2(LAKE[1])})`} style={{ fill: LAKE_FILL, stroke: LAKE_EDGE, strokeWidth: 1.5 }} />
      <Label x={off(-40, 24)[0]} y={off(-40, 24)[1]} size={18} color={C.function}>
        호수
      </Label>

      {/* 직각삼각형 CHB */}
      <Fade show={chb}>
        <polygon points={`${r2(Cp[0])},${r2(Cp[1])} ${r2(H[0])},${r2(H[1])} ${r2(B[0])},${r2(B[1])}`} style={{ fill: CHB_FILL }} opacity={0.85} />
      </Fade>

      {/* 길 AB(c = 5), AC(b = 4) */}
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 3.5 }} />
      <line x1={A[0]} y1={A[1]} x2={r2(Cp[0])} y2={r2(Cp[1])} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 3.5 }} />
      <MathLabel tex="4" x={bLabelAt[0]} y={bLabelAt[1]} size={22} anchor="end" valign="middle" color={C.brand} />
      <path d={arcPath(A, 24, 0, Math.PI / 3)} style={{ fill: "none", stroke: C.data, strokeWidth: 2 }} />
      <MathLabel tex="60^\circ" x={angleLabel[0]} y={angleLabel[1]} size={18} anchor="start" valign="middle" color={C.data} />

      {/* 보라 AH, 주황 HB(굵게) */}
      <Line from={A} to={H} color={C.algebra} width={6} progress={ah} />
      <Line from={H} to={B} color={C.gold} width={6} progress={hb} />
      <Fade show={ahLabel}>
        <Brace from={A} to={H} depth={10} tex="2" color={C.algebra} labelColor={C.algebra} width={2} />
      </Fade>
      <Fade show={hbLabel}>
        <Brace from={H} to={B} depth={10} tex="3" color={C.gold} labelColor={C.gold} width={2} />
      </Fade>
      <Dim from={A} to={B} offset={46} tex="5" color={C.gold} />

      {/* 수선 CH(파랑) */}
      <Line from={Cp} to={H} color={C.function} width={4} progress={drop} />
      <Fade show={right}>
        <RightAngle at={H} u={B} v={Cp} size={11} color={C.function} width={1.8} />
      </Fade>
      <Fade show={chLabel}>
        <MathLabel tex="2\sqrt{3}" x={H[0] + 8} y={(Cp[1] + H[1]) / 2} size={20} anchor="start" valign="middle" color={C.function} />
      </Fade>

      {/* 호수를 건너는 BC(a) */}
      <Line from={Cp} to={B} color={C.data} width={4} dashed opacity={1 - solid} />
      <Line from={Cp} to={B} color={C.data} width={4.5} opacity={solid} />
      <MathLabel tex="?" x={aLabelAt[0]} y={aLabelAt[1]} size={24 + 6 * askPulse} valign="middle" color={C.data} opacity={1 - answer} />
      <Fade show={answer}>
        <MathLabel tex="\sqrt{21}" x={aLabelAt[0] + 6} y={aLabelAt[1]} size={22} valign="middle" color={C.data} />
      </Fade>

      {/* 점 */}
      {[A, B, Cp].map((p, i) => (
        <Dot key={i} at={p} r={4.5} color={C.ink} />
      ))}
      <Label x={A[0] - 12} y={A[1] + 2} size={20} weight="bold" anchor="end">
        A
      </Label>
      <Label x={B[0] + 12} y={B[1] + 2} size={20} weight="bold" anchor="start">
        B
      </Label>
      <Label x={Cp[0] - 12} y={Cp[1] - 6} size={20} weight="bold" anchor="end">
        C
      </Label>
      <Fade show={right}>
        <Label x={H[0] + 16} y={H[1] - 20} size={18} weight="bold" anchor="start" color={C.function}>
          H
        </Label>
      </Fade>

      {/* 오른쪽 식 */}
      <Fade show={ahRow}>
        <MathLabel tex="\text{AH} = 2" x={COL_X} y={44} size={20} color={C.algebra} />
      </Fade>
      <Fade show={chRow}>
        <MathLabel tex="\text{CH} = 2\sqrt{3}" x={COL_X} y={80} size={20} color={C.function} />
      </Fade>
      <Fade show={hbRow}>
        <MathLabel tex="\text{HB} = 5 - 2 = 3" x={COL_X} y={116} size={20} color={C.gold} />
      </Fade>
      <Fade show={py1}>
        <Panel x={296} y={140} w={176} h={118} />
        <MathLabel tex="a^2 = 3^2 + (2\sqrt{3})^2" x={COL_X} y={164} size={20} />
      </Fade>
      <Fade show={py2}>
        <MathLabel tex="= 9 + 12 = 21" x={COL_X} y={198} size={20} />
      </Fade>
      <Fade show={answer}>
        <MathLabel tex="a = \sqrt{21} \approx 4.58" x={COL_X} y={234} size={20} color={C.data} />
      </Fade>

      {/* 코사인법칙 */}
      <Fade show={law}>
        <Panel x={22} y={10} w={256} h={48} stroke={C.data} />
        <MathLabel tex="a^2 = b^2 + c^2 - 2bc\cos A" x={150} y={34} size={22} color={C.data} />
      </Fade>
    </g>
  );
}
