/**
 * 중3 근호의 덧셈 — √2 + √3은 √5가 아니다(막대를 직각으로 세워 보기).
 * 1 = 76(장면 단위). √2 막대와 √3 막대를 이은 길이(≈ 3.15)는 √5 막대(≈ 2.24)보다 길다.
 * √3 막대를 이음매에서 직각으로 세우면 빗변의 제곱이 (√2)² + (√3)² = 2 + 3 = 5 → 빗변 = √5, √5 막대가 꼭 맞는다.
 * 같은 빠르기로 떠난 두 점 가운데 곧은 빗변으로 간 점이 먼저 닿는다 → √2 + √3 > √5.
 * 막대 색은 레슨 위젯(RadicalRodTrack)과 같게: √2 주황, √3 보라, √5 파랑.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, NumberLine, Panel, RightAngle, ease, lerpPoint, mix, numberLine, pts, pulse, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, bend: 3.5, hyp: 7, race: 11.8, result: 15.2, end: 18.5 };

export const meta: AnimMeta = {
  title: "√2 막대와 √3 막대를 직각으로 세우면 빗변이 √5예요. 꺾인 길이 곧은 빗변보다 길어서 √2 + √3은 √5보다 커요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "$\\sqrt{2}$ 막대와 $\\sqrt{3}$ 막대를 이으면 약 $3.15$, $\\sqrt{5}$ 막대는 약 $2.24$예요." },
    { at: T.bend, caption: "$\\sqrt{3}$ 막대를 이음매에서 직각으로 세워요. 꺾인 길도 길이는 그대로예요." },
    { at: T.hyp, caption: "빗변의 제곱은 $2 + 3 = 5$라서 빗변은 $\\sqrt{5}$예요. $\\sqrt{5}$ 막대가 꼭 맞아요." },
    { at: T.race, caption: "두 점이 같은 빠르기로 떠나요. 곧은 빗변으로 간 점이 먼저 닿아요." },
    { at: T.result, caption: "꺾인 길이 곧은 길보다 길어요. 그래서 $\\sqrt{2} + \\sqrt{3}$은 $\\sqrt{5}$보다 커요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 76; // 수 1의 길이
const L2 = Math.SQRT2 * U;
const L3 = Math.sqrt(3) * U;
const L5 = Math.sqrt(5) * U;
const O: Pt = [44, 168]; // 막대가 시작하는 곳(수직선의 0 위)
const J: Pt = [O[0] + L2, O[1]]; // 이음매
const K: Pt = [J[0], O[1] - L3]; // 세운 √3 막대의 끝
const B: Pt = [O[0], 196]; // √5 막대가 처음 놓인 줄
const W = 14; // 막대 두께
const HYP = Math.atan2(L3, L2); // 빗변의 기울기(반시계 +)
const LINE = numberLine({ min: 0, max: 3.5, x0: O[0], x1: O[0] + 3.5 * U, y: 222 });

const C2 = C.number;
const C3 = C.algebra;
const C5 = C.function;

/** 빗변 바깥쪽(왼쪽 위) 글자 자리 */
const HYP_LABEL: Pt = [O[0] + (L5 / 2) * Math.cos(HYP) - 26 * Math.sin(HYP), O[1] - (L5 / 2) * Math.sin(HYP) - 26 * Math.cos(HYP)];

const SPEED = 95; // 두 점의 빠르기(장면 단위/초)
const RACE0 = T.race + 0.3;

/** from에서 angle(반시계 +) 방향으로 길이 len인 막대의 네 꼭짓점 */
function rodPoints(from: Pt, angle: number, len: number): string {
  const d: Pt = [Math.cos(angle), -Math.sin(angle)];
  const n: Pt = [(Math.sin(angle) * W) / 2, (Math.cos(angle) * W) / 2];
  const a: Pt = [from[0] + n[0], from[1] + n[1]];
  const b: Pt = [from[0] - n[0], from[1] - n[1]];
  return pts([a, b, [b[0] + d[0] * len, b[1] + d[1] * len], [a[0] + d[0] * len, a[1] + d[1] * len]]);
}

function Rod({ from, angle = 0, len, color }: { from: Pt; angle?: number; len: number; color: string }) {
  return <polygon points={rodPoints(from, angle, len)} strokeLinejoin="round" style={{ fill: mix(C.surface, color, 0.38), stroke: color, strokeWidth: 2 }} />;
}

/** 꺾인 길(O → J → K) 위에서 s만큼 간 곳 */
function onBent(s: number): Pt {
  if (s <= L2) return [O[0] + s, O[1]];
  return [J[0], J[1] - Math.min(s - L2, L3)];
}

/** 빗변(O → K) 위에서 s만큼 간 곳 */
const onHyp = (s: number): Pt => lerpPoint(O, K, Math.min(s, L5) / L5);

function Runner({ at }: { at: Pt }) {
  return <circle cx={at[0]} cy={at[1]} r={7} style={{ fill: C.ink, stroke: C.paper, strokeWidth: 2.5 }} />;
}

export default function M3RootSumTriangle({ t }: AnimProps) {
  // 1. 이은 길이와 √5
  const ends = pulse(t, T.line + 0.6, 1.0);
  // 2. 세우기
  const sumOut = 1 - seg(t, T.bend + 0.2, T.bend + 0.5);
  const lift3 = seg(t, T.bend + 0.4, T.bend + 2.1);
  const label3 = 1 - seg(t, T.bend + 0.2, T.bend + 0.4) + seg(t, T.bend + 2.1, T.bend + 2.5);
  const corner = seg(t, T.bend + 2.1, T.bend + 2.5);
  const ruler = 1 - 0.55 * seg(t, T.bend + 0.4, T.bend + 1.2);
  // 3. 빗변
  const hypLine = seg(t, T.hyp + 0.3, T.hyp + 1.0);
  const eq1 = seg(t, T.hyp + 1.0, T.hyp + 1.4, ease.out);
  const eq2 = seg(t, T.hyp + 1.5, T.hyp + 1.9, ease.out);
  const fiveOut = 1 - seg(t, T.hyp + 2.0, T.hyp + 2.3);
  const lift5 = seg(t, T.hyp + 2.0, T.hyp + 3.4);
  const fiveIn = seg(t, T.hyp + 3.4, T.hyp + 3.8);
  const eq3 = seg(t, T.hyp + 3.6, T.hyp + 4.0, ease.out);
  // 4. 같은 빠르기로
  const runners = seg(t, T.race, T.race + 0.25) * (1 - seg(t, T.result + 0.1, T.result + 0.4));
  const run = Math.min(Math.max(0, t - RACE0) * SPEED, L5); // 빗변의 점이 닿는 순간 멈춘다 — 꺾인 길의 점은 √3 막대 중간에 남는다
  const first = seg(t, RACE0 + L5 / SPEED, RACE0 + L5 / SPEED + 0.3) * (1 - seg(t, T.result + 0.1, T.result + 0.4));
  const arrive = pulse(t, RACE0 + L5 / SPEED, 0.7);
  // 5. 결론
  const panel = seg(t, T.result + 0.3, T.result + 0.8, ease.out);

  const phi = (Math.PI / 2) * lift3;
  const pivot5 = lerpPoint(B, O, lift5);
  const angle5 = HYP * lift5;
  const label3At: Pt = lift3 < 0.5 ? [J[0] + L3 / 2, 142] : [J[0] + 16, J[1] - L3 / 2];

  return (
    <g>
      {/* 수직선 자 */}
      <g opacity={ruler}>
        <NumberLine line={LINE} step={0.5} labelStep={1} />
      </g>

      {/* 빗변(점선) */}
      <Line from={O} to={K} color={C5} width={2} dashed progress={hypLine} />

      {/* 막대 */}
      <Rod from={O} len={L2} color={C2} />
      <Rod from={J} angle={phi} len={L3} color={C3} />
      <Fade show={corner}>
        <RightAngle at={[J[0] - W / 2, J[1] - W / 2]} u={[O[0], J[1] - W / 2]} v={[J[0] - W / 2, K[1]]} size={12} color={C.inkSoft} />
      </Fade>
      <Rod from={pivot5} angle={angle5} len={L5} color={C5} />

      {/* 이음 끝 반짝 */}
      {ends > 0 && (
        <>
          <circle cx={O[0] + L2 + L3} cy={O[1]} r={W * 0.9 + 4 * ends} opacity={ends * sumOut} style={{ fill: "none", stroke: C3, strokeWidth: 2.5 }} />
          <circle cx={B[0] + L5} cy={B[1]} r={W * 0.9 + 4 * ends} opacity={ends} style={{ fill: "none", stroke: C5, strokeWidth: 2.5 }} />
        </>
      )}

      {/* 막대 이름 */}
      <Fade show={fiveOut}>
        <MathLabel tex="\sqrt{2}" x={O[0] + L2 / 2} y={142} size={22} color={C2} />
      </Fade>
      <Fade show={fiveIn}>
        <MathLabel tex="\sqrt{2}" x={O[0] + L2 / 2} y={O[1] + 22} size={22} color={C2} />
      </Fade>
      <Fade show={label3}>
        <MathLabel tex="\sqrt{3}" x={label3At[0]} y={label3At[1]} size={22} color={C3} anchor={lift3 < 0.5 ? "middle" : "start"} />
      </Fade>
      <Fade show={sumOut}>
        <MathLabel tex="\approx 3.15" x={O[0] + L2 + L3 + 22} y={O[1]} size={22} anchor="start" color={C.inkSoft} />
      </Fade>
      <Fade show={fiveOut}>
        <MathLabel tex="\sqrt{5} \approx 2.24" x={B[0] + L5 + 22} y={B[1]} size={22} anchor="start" color={C5} />
      </Fade>
      <Fade show={fiveIn}>
        <MathLabel tex="\sqrt{5}" x={HYP_LABEL[0]} y={HYP_LABEL[1]} size={22} color={C5} />
      </Fade>

      {/* 피타고라스 정리 */}
      <Fade show={eq1}>
        <MathLabel tex="(\sqrt{2})^2 + (\sqrt{3})^2" x={226} y={48} size={24} anchor="start" />
      </Fade>
      <Fade show={eq2}>
        <MathLabel tex="= 2 + 3 = 5" x={240} y={86} size={24} anchor="start" />
      </Fade>
      <Fade show={eq3}>
        <MathLabel tex="\text{빗변} = \sqrt{5}" x={226} y={124} size={24} anchor="start" />
      </Fade>

      {/* 같은 빠르기로 떠난 두 점 */}
      {runners > 0 && (
        <g opacity={runners}>
          {arrive > 0 && <circle cx={K[0]} cy={K[1]} r={10 + 10 * arrive} opacity={arrive} style={{ fill: "none", stroke: C.ink, strokeWidth: 2 }} />}
          <Runner at={onBent(run)} />
          <Runner at={onHyp(run)} />
        </g>
      )}
      <Fade show={first}>
        <Label x={K[0] - 24} y={K[1] - 4} size={18} anchor="end" color={C.ink} weight="bold">
          먼저 도착
        </Label>
      </Fade>

      {/* 결론 */}
      <Fade show={panel}>
        <Panel x={216} y={150} w={240} h={54} />
        <MathLabel tex="\sqrt{2} + \sqrt{3} > \sqrt{5}" x={336} y={177} size={26} />
      </Fade>
    </g>
  );
}
