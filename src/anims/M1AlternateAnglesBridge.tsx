/**
 * 중1 평행선의 성질 — 엇각이 같은 까닭(why-alternate, 징검다리 설명 바로 앞).
 * 평행한 두 직선 l, m을 직선 n이 가로지른다. 위 교점 A, 아래 교점 B.
 * 각 이름은 위젯 ParallelTransversal과 같다: A에서 b(오른쪽 위)·c(왼쪽 아래), B에서 f(오른쪽 위). 엇각은 c–f.
 * 색도 위젯과 같게: 고른 각 ∠c 금색(gold), 엇각 ∠f 청록(brand), 징검다리 ∠b는 회색.
 * 1) ∠c와 ∠f는 Z 모양의 두 구석 — 같을까?
 * 2) ∠c를 A를 중심으로 반 바퀴 돌리면 ∠b에 포개진다(맞꼭지각) — A를 지나는 두 직선은 반 바퀴 돌려도 제자리.
 * 3) 그 각을 n을 따라 미끄러뜨리면 점선 l′(l의 복사본)이 m에 포개지고(평행), 각은 ∠f에 포개진다(동위각).
 * 4) ∠c = ∠b, ∠b = ∠f → ∠c = ∠f(엇각).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Line, MathLabel, arcPath, lerp, mix, polar, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, turn: 3, slide: 7.5, same: 12, end: 16 };

export const meta: AnimMeta = {
  title: "엇각 ∠c를 반 바퀴 돌리면 맞꼭지각 ∠b에, 다시 n을 따라 미끄러뜨리면 동위각 ∠f에 포개져서 엇각끼리 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "평행한 두 직선 $l$, $m$을 $n$이 가로질러요. Z 모양의 두 구석, 엇각 $\\angle c$와 $\\angle f$를 견줘 봐요." },
    { at: T.turn, caption: "$\\angle c$를 꼭짓점을 중심으로 반 바퀴 돌리면 $\\angle b$에 딱 포개져요. 맞꼭지각이라 같아요." },
    { at: T.slide, caption: "그 각을 $n$을 따라 미끄러뜨려요. 평행하니 점선이 $m$에, 각은 $\\angle f$에 포개져요. 동위각이에요." },
    { at: T.same, caption: "그래서 엇각끼리 같아요, $\\angle c = \\angle f$. 맞꼭지각과 동위각이 다리를 놓아 줬어요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
const TH = 60; // 직선 n의 방향(도)
const Y_L = 100;
const Y_M = 210;
const X_LEFT = 40;
const X_RIGHT = 440;
const A: Pt = [262, Y_L];
const B: Pt = [r2(A[0] - (Y_M - Y_L) / Math.tan(TH * DEG)), Y_M];
/** n 방향의 단위 벡터(화면 좌표) */
const U: Pt = [Math.cos(TH * DEG), -Math.sin(TH * DEG)];
const along = (p: Pt, k: number): Pt => [r2(p[0] + U[0] * k), r2(p[1] + U[1] * k)];
const N_TOP = along(A, 75);
const N_BOT = along(B, -75);

const R = 38; // 각 표시 반지름
const RAY = 66; // 옮기는 각의 두 변 길이
const R_TURN = 54; // 반 바퀴 화살표 반지름

const C_TEXT = mix(C.gold, C.ink, 0.35);
const F_TEXT = mix(C.brand, C.ink, 0.15);

/* ───── 움직임 ───── */

const zShow = (t: number) => 1 - seg(t, 3.0, 3.5);
const copyShow = (t: number) => seg(t, 3.3, 3.7) * (1 - seg(t, 12.2, 12.6));
/** 반 바퀴(0 → 180°) */
const turn = (t: number) => 180 * seg(t, 3.9, 6.0);
const turnArrow = (t: number) => seg(t, 3.6, 3.9) * (1 - seg(t, 6.1, 6.5));
const bShow = (t: number) => seg(t, 5.8, 6.2);
const eq1 = (t: number) => seg(t, 6.5, 7.0);
const ghostLine = (t: number) => seg(t, 7.7, 8.1) * (1 - seg(t, 11.0, 11.4));
/** A → B로 미끄러지기 */
const slide = (t: number) => seg(t, 8.1, 10.6);
const eq2 = (t: number) => seg(t, 10.9, 11.4);
const eq3 = (t: number) => seg(t, 12.6, 13.1);

export default function M1AlternateAnglesBridge({ t }: AnimProps) {
  const glowC = pulse(t, 1.2, 0.9) + pulse(t, 13.3, 0.9);
  const glowF = pulse(t, 1.8, 0.9) + pulse(t, 10.7, 0.9) + pulse(t, 13.3, 0.9);
  const glowM = pulse(t, 10.7, 0.9);
  /** 끝 장면에서 엇각 두 개를 진하게 남긴다 */
  const settled = 0.3 * eq3(t);

  const q = slide(t);
  const phi = turn(t);
  const v: Pt = [lerp(A[0], B[0], q), lerp(A[1], B[1], q)];
  // 옮기는 각: 돌리는 동안은 A에서 [180°+φ, 180°+TH+φ], 미끄러지는 동안은 v에서 [0°, TH]
  const from = q > 0 ? 0 : 180 + phi;
  const to = from + TH;
  const show = copyShow(t);
  const z = zShow(t);
  const ghost = ghostLine(t);
  const arrow = turnArrow(t);
  const b = bShow(t);

  return (
    <g>
      {/* Z 모양 — 엇각이 들어 있는 자리 */}
      {z > 0.001 && (
        <path
          d={`M${r2(A[0] - 120)} ${Y_L}L${A[0]} ${A[1]}L${B[0]} ${B[1]}L${r2(B[0] + 120)} ${Y_M}`}
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={z < 0.99 ? r2(z) : undefined}
          style={{ stroke: mix(C.brandSoft, C.brand, 0.25 + 0.3 * pulse(t, 1.5, 1.2)), strokeWidth: 14 }}
        />
      )}

      {/* 징검다리 ∠b, 고른 각 ∠c, 엇각 ∠f */}
      {b > 0.001 && <Wedge o={A} from={0} to={TH} fill={mix(C.paper, C.inkSoft, 0.12)} stroke={C.inkSoft} glow={0} opacity={b} />}
      <Wedge o={A} from={180} to={180 + TH} fill={C.goldSoft} stroke={C.gold} glow={glowC} tint={settled} />
      <Wedge o={B} from={0} to={TH} fill={C.brandSoft} stroke={C.brand} glow={glowF} tint={settled} />

      {/* 세 직선 */}
      <Line from={[X_LEFT, Y_L]} to={[X_RIGHT, Y_L]} color={C.ink} width={2.5} />
      <Line from={[X_LEFT, Y_M]} to={[X_RIGHT, Y_M]} color={C.ink} width={r2(2.5 + 2 * glowM)} />
      <Line from={N_BOT} to={N_TOP} color={C.inkSoft} width={2.5} />

      {/* l의 복사본 l′ — 방향 그대로 n을 따라 내려온다 */}
      {ghost > 0.001 && <Line from={[X_LEFT, v[1]]} to={[X_RIGHT, v[1]]} color={C.gold} width={2.5} dashed opacity={ghost < 0.99 ? ghost : undefined} />}

      {/* 옮기는 각(∠c의 복사본)과 두 변 */}
      {show > 0.001 && (
        <g opacity={show < 0.99 ? r2(show) : undefined}>
          <path d={arcPath(v, R, from * DEG, to * DEG, true)} strokeLinejoin="round" style={{ fill: mix(C.goldSoft, C.gold, 0.35), stroke: C.gold, strokeWidth: 3 }} />
          <Line from={v} to={polar(v, RAY, from * DEG)} color={C.gold} width={4} />
          <Line from={v} to={polar(v, RAY, to * DEG)} color={C.gold} width={4} />
        </g>
      )}

      {/* 반 바퀴 화살표 */}
      {arrow > 0.001 && <TurnArrow o={A} r={R_TURN} from={250} to={415} opacity={arrow} />}

      {/* 교점 */}
      <circle cx={A[0]} cy={A[1]} r={4} style={{ fill: C.ink }} />
      <circle cx={B[0]} cy={B[1]} r={4} style={{ fill: C.ink }} />

      {/* 이름 */}
      <MathLabel tex="l" x={X_RIGHT + 14} y={Y_L} size={22} anchor="start" valign="middle" />
      <MathLabel tex="m" x={X_RIGHT + 14} y={Y_M} size={22} anchor="start" valign="middle" />
      <MathLabel tex="n" x={N_TOP[0] + 12} y={N_TOP[1] + 4} size={22} anchor="start" valign="middle" color={C.inkSoft} />
      <AngleName o={A} at={210} tex="\angle c" color={C_TEXT} />
      <AngleName o={A} at={TH / 2} tex="\angle b" color={C.ink} opacity={b} />
      <AngleName o={B} at={TH / 2} tex="\angle f" color={F_TEXT} />

      {/* 징검다리 식 */}
      <MathLabel tex="\angle c = \angle b\ (\text{맞꼭지각})" x={284} y={142} size={20} anchor="start" opacity={eq1(t)} />
      <MathLabel tex="\angle b = \angle f\ (\text{동위각})" x={284} y={176} size={20} anchor="start" opacity={eq2(t)} />
      <MathLabel
        tex="\textcolor{gold}{\angle c} = \textcolor{brand}{\angle f}\ (\text{엇각})"
        x={338}
        y={258}
        size={26}
        opacity={eq3(t)}
      />
    </g>
  );
}

/* ───── 그리기 ───── */

function Wedge({ o, from, to, fill, stroke, glow, tint = 0, opacity }: { o: Pt; from: number; to: number; fill: string; stroke: string; glow: number; tint?: number; opacity?: number }) {
  return (
    <path
      d={arcPath(o, R, from * DEG, to * DEG, true)}
      strokeLinejoin="round"
      opacity={opacity !== undefined && opacity < 0.99 ? r2(opacity) : undefined}
      style={{ fill: mix(fill, stroke, Math.min(0.6, 0.35 * glow + tint)), stroke, strokeWidth: r2(2 + 2 * glow) }}
    />
  );
}

/** 각 이름: 꼭짓점 o에서 at(도) 쪽으로 62 */
function AngleName({ o, at, tex, color, opacity }: { o: Pt; at: number; tex: string; color: string; opacity?: number }) {
  if (opacity !== undefined && opacity < 0.001) return null;
  const p = polar(o, 62, at * DEG);
  return <MathLabel tex={tex} x={p[0]} y={p[1]} size={21} color={color} valign="middle" opacity={opacity !== undefined && opacity < 0.99 ? opacity : undefined} />;
}

/** 꼭짓점 둘레를 반시계로 도는 화살표(점선 호 + 화살촉) */
function TurnArrow({ o, r, from, to, opacity }: { o: Pt; r: number; from: number; to: number; opacity: number }) {
  const tip = polar(o, r, to * DEG);
  // 반시계로 돌 때 나아가는 방향(화면 좌표)
  const u: Pt = [-Math.sin(to * DEG), -Math.cos(to * DEG)];
  const len = 12;
  const w = 6.5;
  const bx = tip[0] - u[0] * len;
  const by = tip[1] - u[1] * len;
  const head = `M${r2(tip[0])} ${r2(tip[1])}L${r2(bx - u[1] * w)} ${r2(by + u[0] * w)}L${r2(bx + u[1] * w)} ${r2(by - u[0] * w)}Z`;
  return (
    <g opacity={opacity < 0.99 ? r2(opacity) : undefined}>
      <path d={arcPath(o, r, from * DEG, (to - 6) * DEG)} fill="none" strokeDasharray="6 5" strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <path d={head} style={{ fill: C.inkSoft }} />
    </g>
  );
}
