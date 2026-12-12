/**
 * 중1 삼각형의 합동 — 막대 세 개로 만든 삼각형 틀은 왜 찌그러지지 않을까(sss, 설명 글 바로 앞).
 * 도입의 물음 '철탑은 왜 삼각형투성이일까?'에 레슨의 생각 하나('꼭짓점 A가 놓일 자리')로 답한다.
 * 1) 바닥에 막대 하나를 고정한 사각형 틀(막대 넷)과 삼각형 틀(막대 셋 — 도입 위젯과 같은 a = 6, b = 4, c = 3.5).
 * 2) 옆에서 밀면 사각형은 이음매가 돌아 막대 길이 그대로 납작해지고, 삼각형은 그대로다.
 * 3) 막대 c를 B를 축으로, 막대 b를 C를 축으로 돌리면 끝이 각각 원(반지름 c, b)을 그린다.
 * 4) A는 두 막대의 끝이라 두 원 위에 함께 있어야 한다 — BC 위쪽에서 그런 곳은 한 군데뿐.
 * 색은 위젯 TriangleDeterminer와 같게: 바닥에 고정한 막대 초록(geometry), A가 놓일 수 있는 자리(원) 보라(algebra),
 * 나머지 막대 잉크. 지금 볼 것(미는 힘, 돌아가는 막대)은 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Label, Line, MathLabel, alpha, arcPath, lerp, polar, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, push: 3, swing: 8, meet: 13, end: 18 };

export const meta: AnimMeta = {
  title:
    "사각형 틀은 옆에서 밀면 막대 길이 그대로 납작해지지만, 삼각형 틀의 꼭짓점 A는 B를 중심으로 한 원과 C를 중심으로 한 원이 BC 위쪽에서 만나는 한 군데에만 놓일 수 있어서 모양이 바뀌지 않아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "바닥에 막대 하나를 고정하고 이음매로 이어 만든 사각형 틀과 삼각형 틀이에요." },
    { at: T.push, caption: "옆에서 밀면 사각형 틀은 막대 길이 그대로 납작해지는데, 삼각형 틀은 꿈쩍도 안 해요." },
    { at: T.swing, caption: "막대 $c$를 B를 축으로, 막대 $b$를 C를 축으로 돌려 봐요. 두 막대의 끝은 각각 원을 그려요." },
    { at: T.meet, caption: "A는 두 원 위에 함께 있어야 해요. BC 위쪽에서 두 원이 만나는 곳은 한 군데뿐이라 삼각형 틀은 모양이 바뀌지 않아요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
/** 바닥 */
const FY = 248;
/** 막대 길이 1 → 31 */
const K = 31;
/** a = BC, b = CA, c = AB(도입 위젯과 같은 길이) */
const SA = 6;
const SB = 4;
const SC = 3.5;
/** B를 원점, C를 (a, 0)에 둘 때 BC 위쪽의 A: B에서 c, C에서 b 떨어진 점 */
const AX = (SA * SA + SC * SC - SB * SB) / (2 * SA);
const AY = Math.sqrt(SC * SC - AX * AX);
/** 막대 c는 B를 중심으로 반지름 c, 막대 b는 C를 중심으로 반지름 b인 원을 그린다 */
const RC = SC * K;
const RB = SB * K;
/** 삼각형 틀의 B: 처음엔 오른쪽, 사각형 틀이 물러나면 가운데로(두 원이 다 들어오게) */
const BX0 = 250;
const BX1 = 140;

/** 사각형 틀: 바닥에 고정한 막대 양 끝, 한 변의 길이, 밀었을 때 옆 막대가 기우는 각(도) */
const Q0: Pt = [70, FY];
const Q1: Pt = [180, FY];
const QS = 110;
const SHEAR = 34;

/** 막대 굵기와 이음매 */
const BAR = 6;
const PIN = 5.5;

/** 바닥 빗금 */
const HATCH = Array.from({ length: 25 }, (_, i) => 34 + i * 18);

/* ───── 움직임 ───── */

const arrowsIn = (t: number) => seg(t, 3.2, 3.6) * (1 - seg(t, 8.0, 8.4));
/** 사각형 틀의 옆 막대가 기운 각(도) */
const shear = (t: number) => SHEAR * seg(t, 3.8, 6.4);
const squareShow = (t: number) => 1 - seg(t, 8.0, 8.5);
const slide = (t: number) => seg(t, 8.3, 9.2);
/** 돌려 보는 동안 원래 막대 c, b를 흐리게 */
const dim = (t: number) => seg(t, 9.2, 9.5) * (1 - seg(t, 13.2, 13.7));
/** 막대 c: B를 축으로 왼쪽 바닥(180°)에서 위를 지나 오른쪽 바닥(0°)까지 */
const sweepC = (t: number) => seg(t, 9.6, 11.0);
const ghostC = (t: number) => seg(t, 9.4, 9.6) * (1 - seg(t, 11.05, 11.3));
/** 막대 b: C를 축으로 오른쪽 바닥(0°)에서 위를 지나 왼쪽 바닥(180°)까지 */
const sweepB = (t: number) => seg(t, 11.4, 12.5);
const ghostB = (t: number) => seg(t, 11.2, 11.4) * (1 - seg(t, 12.5, 12.7));
const ring = (t: number) => seg(t, 13.3, 13.6);
const fill = (t: number) => seg(t, 14.3, 14.9);
const headline = (t: number) => seg(t, 15.2, 15.8);

function triangleAt(t: number) {
  const bx = lerp(BX0, BX1, slide(t));
  const B: Pt = [bx, FY];
  const Cc: Pt = [bx + SA * K, FY];
  const A: Pt = [bx + AX * K, FY - AY * K];
  return { A, B, C: Cc };
}

/** 사각형 틀의 네 꼭짓점(왼쪽 아래부터 반시계) — 옆 막대가 돌아도 길이는 QS */
function squareAt(t: number): Pt[] {
  const th = shear(t) * DEG;
  const d: Pt = [QS * Math.sin(th), -QS * Math.cos(th)];
  return [Q0, Q1, [Q1[0] + d[0], Q1[1] + d[1]], [Q0[0] + d[0], Q0[1] + d[1]]];
}

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

export default function M1RigidTriangleFrame({ t }: AnimProps) {
  const { A, B, C: Cc } = triangleAt(t);
  const sq = squareAt(t);
  const sShow = squareShow(t);
  const arr = arrowsIn(t);
  const dm = dim(t);
  const barOp = 1 - 0.7 * dm;
  const sc = sweepC(t);
  const sb = sweepB(t);
  const gc = ghostC(t);
  const gb = ghostB(t);
  const angC = 180 - 180 * sc;
  const angB = 180 * sb;
  const tipC = polar(B, RC, angC * DEG);
  const tipB = polar(Cc, RB, angB * DEG);
  const rg = ring(t);
  const glow = pulse(t, 13.6, 0.9);
  const fl = fill(t);

  // 미는 화살표: 사각형은 왼쪽 위 이음매, 삼각형은 A를 왼쪽에서
  const sqPush: Pt = [sq[3][0] - 12, sq[3][1]];
  const triPush: Pt = [A[0] - 13, A[1]];

  // 막대 이름 b, c는 막대 가운데에서 바깥쪽으로
  const cMid: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const bMid: Pt = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2];
  const nC: Pt = [-AY / SC, -AX / SC];
  const nB: Pt = [AY / SB, (AX - SA) / SB];

  return (
    <g>
      {/* 바닥 */}
      <Line from={[20, FY]} to={[460, FY]} color={C.inkFaint} width={2.5} />
      {HATCH.map((x) => (
        <Line key={x} from={[x, FY + 2]} to={[x - 9, FY + 11]} color={C.inkFaint} width={1.5} />
      ))}

      {/* 사각형 틀 */}
      {sShow > 0.001 && (
        <g opacity={op(sShow)}>
          <Line from={sq[1]} to={sq[2]} color={C.ink} width={BAR} />
          <Line from={sq[2]} to={sq[3]} color={C.ink} width={BAR} />
          <Line from={sq[3]} to={sq[0]} color={C.ink} width={BAR} />
          <Line from={sq[0]} to={sq[1]} color={C.geometry} width={BAR} />
          {sq.map((p, i) => (
            <Pin key={i} p={p} />
          ))}
          <Label x={125} y={96} size={20} color={C.inkSoft}>
            사각형 틀
          </Label>
        </g>
      )}

      {/* 삼각형 틀(끝에 옅게 칠한다) */}
      {fl > 0.001 && <polygon points={pts([A, B, Cc])} opacity={op(fl)} style={{ fill: alpha(C.geometry, 0.14) }} />}

      {/* 막대 끝이 그리는 원 — A가 놓일 수 있는 자리 */}
      {sc > 0.003 && <Arc d={arcPath(B, RC, 180 * DEG, angC * DEG)} />}
      {sb > 0.003 && <Arc d={arcPath(Cc, RB, 0, angB * DEG)} />}

      <Line from={B} to={Cc} color={C.geometry} width={BAR} />
      <Line from={B} to={A} color={C.ink} width={BAR} opacity={op(barOp)} />
      <Line from={Cc} to={A} color={C.ink} width={BAR} opacity={op(barOp)} />

      {/* 돌아가는 막대 */}
      {gc > 0.001 && <Ghost from={B} to={tipC} show={gc} />}
      {gb > 0.001 && <Ghost from={Cc} to={tipB} show={gb} />}

      {/* 이음매 */}
      <Pin p={B} />
      <Pin p={Cc} />
      <Pin p={A} opacity={barOp} />

      {/* 두 원이 BC 위쪽에서 만나는 단 한 곳 */}
      {rg > 0.001 && (
        <circle
          cx={r2(A[0])}
          cy={r2(A[1])}
          r={r2(12 + 3 * glow)}
          fill="none"
          opacity={op(rg)}
          style={{ stroke: C.algebra, strokeWidth: 3 }}
        />
      )}

      {/* 미는 힘 */}
      {arr > 0.001 && (
        <>
          <Arrow from={[sqPush[0] - 40, sqPush[1]]} to={sqPush} color={C.gold} width={4} opacity={op(arr)} />
          <Arrow from={[triPush[0] - 40, triPush[1]]} to={triPush} color={C.gold} width={4} opacity={op(arr)} />
        </>
      )}

      {/* 이름 */}
      {sShow > 0.001 && (
        <Label x={343} y={96} size={20} color={C.inkSoft} opacity={op(sShow)}>
          삼각형 틀
        </Label>
      )}
      <Label x={A[0]} y={A[1] - 28} size={21} weight="bold">A</Label>
      <Label x={B[0] - 12} y={FY + 26} size={21} weight="bold">B</Label>
      <Label x={Cc[0] + 12} y={FY + 26} size={21} weight="bold">C</Label>
      <MathLabel tex="a" x={(B[0] + Cc[0]) / 2} y={FY + 25} size={22} color={C.geometry} valign="middle" />
      <MathLabel tex="c" x={cMid[0] + nC[0] * 18} y={cMid[1] + nC[1] * 18} size={22} color={C.inkSoft} valign="middle" />
      <MathLabel tex="b" x={bMid[0] + nB[0] * 18} y={bMid[1] + nB[1] * 18} size={22} color={C.inkSoft} valign="middle" />

      {/* 깨달음 */}
      <Label x={240} y={56} size={20} opacity={headline(t)}>
        세 변의 길이가 정해지면 삼각형은 하나
      </Label>
    </g>
  );
}

/* ───── 그리기 ───── */

/** 막대를 잇는 이음매(돌아갈 수 있는 못) */
function Pin({ p, opacity }: { p: Pt; opacity?: number }) {
  return (
    <circle
      cx={r2(p[0])}
      cy={r2(p[1])}
      r={PIN}
      opacity={opacity === undefined ? undefined : op(opacity)}
      style={{ fill: C.paper, stroke: C.ink, strokeWidth: 2.5 }}
    />
  );
}

/** 막대 끝이 지나간 자리(보라 점선) */
function Arc({ d }: { d: string }) {
  return <path d={d} fill="none" strokeDasharray="8 7" style={{ stroke: C.algebra, strokeWidth: 3 }} />;
}

/** 축을 중심으로 돌아가는 막대(금색)와 그 끝 */
function Ghost({ from, to, show }: { from: Pt; to: Pt; show: number }) {
  return (
    <g opacity={op(show)}>
      <Line from={from} to={to} color={C.gold} width={5} />
      <circle cx={r2(to[0])} cy={r2(to[1])} r={6} style={{ fill: C.gold, stroke: C.paper, strokeWidth: 2 }} />
    </g>
  );
}
