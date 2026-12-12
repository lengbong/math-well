/**
 * 중1 점·선·면과 각 — 맞꼭지각은 왜 늘 같을까(vertical-angles, "맞꼭지각의 성질" 바로 앞).
 * 가위 날처럼 두 직선이 O에서 만나 네 각: a(오른쪽) b(위) c(왼쪽) d(아래).
 * 색은 위젯 AngleCrossing과 같게 a·c 초록(geometry), b·d 주황(gold).
 * 1) a와 b는 한 직선의 한쪽을 다 채운다 → 평각 180°. 오른쪽 띠(1° = 1)에 a, b를 차례로 채운다.
 * 2) b와 c도 다른 직선의 한쪽을 다 채운다 → 평각 180°. 같은 b가 아래 띠의 오른쪽 끝으로 내려오고 c가 남은 자리를 채운다.
 * 3) 둘 다 180에서 같은 b를 뺀 나머지 → a와 c의 띠 끝이 한 세로선에 맞는다.
 * 4) 가위를 더 벌리면(a 50° → 80°) 각과 띠가 함께 바뀌어도 a와 c는 늘 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Line, MathLabel, arcPath, lerp, mix, polar, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, ab: 3.5, bc: 8, same: 12.5, open: 16, end: 20 };

export const meta: AnimMeta = {
  title: "맞꼭지각 a와 c는 둘 다 평각 180°에서 같은 각 b를 뺀 나머지라서, 가위를 더 벌려도 언제나 크기가 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "두 직선이 가위 날처럼 만나 각이 네 개 생겼어요. 마주 보는 $\\angle a$와 $\\angle c$를 견줘 봐요." },
    { at: T.ab, caption: "$\\angle a$와 $\\angle b$를 합치면 직선 하나가 돼요. 평각, $180^\\circ$예요." },
    { at: T.bc, caption: "$\\angle b$와 $\\angle c$를 합쳐도 다른 직선 하나, 평각 $180^\\circ$예요." },
    { at: T.same, caption: "둘 다 $180^\\circ$에서 같은 $\\angle b$를 뺀 나머지예요. 그래서 $\\angle a = \\angle c$예요." },
    { at: T.open, caption: "가위를 더 벌려도 $\\angle a$와 $\\angle c$는 똑같이 커져요. 맞꼭지각은 언제나 같아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const DEG = Math.PI / 180;
const CENTER_X = 240; // 표지: 교점이 가운데
const LEFT_X = 132; // 띠를 놓을 자리를 비운 뒤
const O_Y = 152;
const LEN = 104; // 교점에서 직선 끝까지
const R_AC = 40; // ∠a·∠c 표시 반지름
const R_BD = 30; // ∠b·∠d 표시 반지름
const R_ARC = 76; // 평각 호
const A_START = 50; // ∠a(도) — 가위를 더 벌리기 전
const A_END = 80; // 더 벌린 뒤

/** 띠: 1° = 1, 평각 한 줄 = 180 */
const X0 = 272;
const FULL = 180;
const BAR_H = 28;
const Y_TOP = 104;
const Y_BOT = 168;
const BRACE_GAP = 6;

const GREEN_TEXT = mix(C.geometry, C.ink, 0.3);
const GOLD_TEXT = mix(C.gold, C.ink, 0.3);

/* ───── 움직임 ───── */

const slideLeft = (t: number) => seg(t, 3.6, 4.1);
const arc1 = (t: number) => seg(t, 4.2, 5.1);
const arc1Show = (t: number) => 1 - seg(t, 8.1, 8.4);
const frameTop = (t: number) => seg(t, 5.3, 5.6);
const growA = (t: number) => seg(t, 5.7, 6.3);
const growB = (t: number) => seg(t, 6.4, 7.0);
const arc2 = (t: number) => seg(t, 8.3, 9.2);
const arc2Show = (t: number) => 1 - seg(t, 12.6, 12.9);
const frameBot = (t: number) => seg(t, 9.4, 9.7);
const dropB = (t: number) => seg(t, 9.8, 10.6);
const growC = (t: number) => seg(t, 10.8, 11.4);
const dimB = (t: number) => seg(t, 12.9, 13.4) * (1 - seg(t, 16.1, 16.4));
const guide = (t: number) => seg(t, 13.5, 14.0);
const equalShow = (t: number) => seg(t, 14.1, 14.5);
const angleA = (t: number) => lerp(A_START, A_END, seg(t, 16.5, 18.3));

/* ───── 그리기 ───── */

function Wedge({ o, r, from, to, fill, stroke, glow, opacity }: { o: Pt; r: number; from: number; to: number; fill: string; stroke: string; glow: number; opacity?: number }) {
  return (
    <path
      d={arcPath(o, r, from * DEG, to * DEG, true)}
      strokeLinejoin="round"
      opacity={opacity}
      style={{ fill: mix(fill, stroke, 0.35 * glow), stroke, strokeWidth: r2(2 + 2 * glow) }}
    />
  );
}

/** 평각을 나타내는 호(처음 p만큼)와 양 끝 눈금, 가운데 180° */
function StraightArc({ o, from, p, show }: { o: Pt; from: number; p: number; show: number }) {
  if (p < 0.01 || show < 0.01) return null;
  const to = from + 180 * p;
  const tick = (deg: number) => <Line from={polar(o, R_ARC - 7, deg * DEG)} to={polar(o, R_ARC + 7, deg * DEG)} color={C.inkSoft} width={2} />;
  const labelAt = polar(o, R_ARC + 18, (from + 90) * DEG);
  return (
    <g opacity={show < 0.99 ? show : undefined}>
      <path d={arcPath(o, R_ARC, from * DEG, to * DEG)} fill="none" strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {tick(from)}
      {p > 0.99 && tick(from + 180)}
      <MathLabel tex="180°" x={labelAt[0]} y={labelAt[1]} size={20} color={C.inkSoft} opacity={seg(p, 0.85, 1)} />
    </g>
  );
}

function Piece({ x, w, y, fill, stroke, opacity }: { x: number; w: number; y: number; fill: string; stroke: string; opacity?: number }) {
  if (w < 0.5) return null;
  return <rect x={r2(x)} y={r2(y - BAR_H / 2)} width={r2(w)} height={BAR_H} rx={3} opacity={opacity} style={{ fill, stroke, strokeWidth: 2 }} />;
}

/** 평각 180°짜리 빈 띠(점선)와 괄호 */
function Frame({ y, up, show }: { y: number; up: boolean; show: number }) {
  if (show < 0.01) return null;
  const by = up ? y - BAR_H / 2 - BRACE_GAP : y + BAR_H / 2 + BRACE_GAP;
  return (
    <g opacity={show < 0.99 ? show : undefined}>
      <rect x={X0} y={y - BAR_H / 2} width={FULL} height={BAR_H} rx={3} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} />
      <Brace from={up ? [X0 + FULL, by] : [X0, by]} to={up ? [X0, by] : [X0 + FULL, by]} depth={10} tex="\text{평각 }180°" labelSize={20} />
    </g>
  );
}

export default function M1VerticalAnglesScissors({ t }: AnimProps) {
  const a = angleA(t);
  const b = 180 - a;
  const o: Pt = [lerp(CENTER_X, LEFT_X, slideLeft(t)), O_Y];

  // 네 반직선의 방향(도, 반시계 +): OA −a/2, OC a/2, OB 180 − a/2, OD 180 + a/2
  const A = polar(o, LEN, (-a / 2) * DEG);
  const Cc = polar(o, LEN, (a / 2) * DEG);
  const B = polar(o, LEN, (180 - a / 2) * DEG);
  const D = polar(o, LEN, (180 + a / 2) * DEG);

  // 한 직선을 보는 동안 그 직선을 굵게
  const hiAB = seg(t, 4.1, 4.4) * (1 - seg(t, 8.1, 8.4));
  const hiCD = seg(t, 8.2, 8.5) * (1 - seg(t, 12.6, 12.9));

  // 반짝: 처음에 마주 보는 a·c, 띠에 채울 때 그 각, 같다고 볼 때 a·c
  const glowAC = pulse(t, 1.0, 1.0) + pulse(t, 13.5, 0.9) + pulse(t, 18.5, 0.9);
  const glowA = glowAC + pulse(t, 5.7, 0.8);
  const glowC = glowAC + pulse(t, 10.8, 0.8);
  const glowB = pulse(t, 6.4, 0.8) + pulse(t, 9.8, 0.9);
  const bFade = 1 - 0.65 * dimB(t);

  const gA = growA(t);
  const gB = growB(t);
  const gC = growC(t);
  const drop = dropB(t);
  const guideP = guide(t);
  const guideX = X0 + a;
  const guideTop = Y_TOP - BAR_H / 2 - 3;
  const guideBot = Y_BOT + BAR_H / 2 + 3;

  return (
    <g>
      {/* 네 각 */}
      <Wedge o={o} r={R_AC} from={-a / 2} to={a / 2} fill={C.geometrySoft} stroke={C.geometry} glow={glowA} />
      <Wedge o={o} r={R_BD} from={a / 2} to={180 - a / 2} fill={C.goldSoft} stroke={C.gold} glow={glowB} opacity={bFade < 0.99 ? bFade : undefined} />
      <Wedge o={o} r={R_AC} from={180 - a / 2} to={180 + a / 2} fill={C.geometrySoft} stroke={C.geometry} glow={glowC} />
      <Wedge o={o} r={R_BD} from={180 + a / 2} to={360 - a / 2} fill={C.goldSoft} stroke={C.gold} glow={0} />

      {/* 두 직선 */}
      <Line from={B} to={A} color={C.ink} width={r2(2.5 + 2 * hiAB)} />
      <Line from={D} to={Cc} color={mix(C.inkSoft, C.ink, hiCD)} width={r2(2.5 + 2 * hiCD)} />
      <circle cx={r2(o[0])} cy={r2(o[1])} r={4} style={{ fill: C.ink }} />

      {/* 평각을 이루는 두 각 */}
      <StraightArc o={o} from={-a / 2} p={arc1(t)} show={arc1Show(t)} />
      <StraightArc o={o} from={a / 2} p={arc2(t)} show={arc2Show(t)} />

      {/* 각의 이름 */}
      <MathLabel tex="a" x={o[0] + 58} y={o[1]} color={GREEN_TEXT} />
      <MathLabel tex="b" x={o[0]} y={o[1] - 48} color={GOLD_TEXT} opacity={bFade < 0.99 ? bFade : undefined} />
      <MathLabel tex="c" x={o[0] - 58} y={o[1]} color={GREEN_TEXT} />
      <MathLabel tex="d" x={o[0]} y={o[1] + 48} color={GOLD_TEXT} />

      {/* 위 띠: a + b = 180° */}
      <Frame y={Y_TOP} up show={frameTop(t)} />
      <Piece x={X0} w={a * gA} y={Y_TOP} fill={C.geometrySoft} stroke={C.geometry} />
      <Piece x={X0 + a} w={b * gB} y={Y_TOP} fill={C.goldSoft} stroke={C.gold} opacity={bFade < 0.99 ? bFade : undefined} />
      <MathLabel tex="\angle a" x={X0 + a / 2} y={Y_TOP} size={22} color={GREEN_TEXT} halo={false} opacity={seg(t, 6.2, 6.4)} />
      <MathLabel tex="\angle b" x={X0 + a + b / 2} y={Y_TOP} size={22} color={GOLD_TEXT} halo={false} opacity={seg(t, 6.9, 7.1) * bFade} />

      {/* 아래 띠: 같은 b가 내려오고, 남은 자리를 c가 채운다 */}
      <Frame y={Y_BOT} up={false} show={frameBot(t)} />
      {drop > 0.001 && (
        <g>
          <Piece x={X0 + a} w={b} y={lerp(Y_TOP, Y_BOT, drop)} fill={C.goldSoft} stroke={C.gold} opacity={bFade < 0.99 ? bFade : undefined} />
          <MathLabel tex="\angle b" x={X0 + a + b / 2} y={lerp(Y_TOP, Y_BOT, drop)} size={22} color={GOLD_TEXT} halo={false} opacity={bFade < 0.99 ? bFade : undefined} />
        </g>
      )}
      <Piece x={X0} w={a * gC} y={Y_BOT} fill={C.geometrySoft} stroke={C.geometry} />
      <MathLabel tex="\angle c" x={X0 + a / 2} y={Y_BOT} size={22} color={GREEN_TEXT} halo={false} opacity={seg(t, 11.3, 11.5)} />

      {/* a와 c의 끝이 한 세로선에 */}
      {guideP > 0.001 && <Line from={[guideX, guideTop]} to={[guideX, lerp(guideTop, guideBot, guideP)]} color={C.ink} width={2} dashed />}
      <MathLabel tex="\angle a = \angle c" x={X0 + FULL / 2} y={258} size={26} color={GREEN_TEXT} opacity={equalShow(t)} />
    </g>
  );
}
