/**
 * 고2 삼각함수의 뜻 — 90°를 넘어도 칸의 높이·가로는 늘 있다.
 * 반지름 1인 관람차(원)에서 30° 돈 칸의 직각삼각형(파란 높이 ½, 보라 가로 √3/2)이
 * 칸을 따라 150°·210°로 옮겨 가면 같은 삼각형이 뒤집혀 놓이고 부호만 바뀐다.
 * 150°의 삼각형은 30°의 것을 세로축에 대해 뒤집은 모양(높이가 같다).
 * 330°(높이 −½, 오른쪽)는 그림 바로 뒤 확인 문제의 답이라 그림에서는 보여 주지 않는다 —
 * 한 장 정리 카드만 params.all로 네 사분면을 다 그린다(레슨을 마친 뒤에 보는 그림).
 * 오른쪽 표에 θ, sin θ, cos θ를 칸이 그 자리에 닿을 때마다 적는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, MathLabel, Panel, RightAngle, alpha, arcPath, lerp, polar, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, up: 3, mirror: 7.5, below: 11, all: 14.5, end: 18 };

export const meta: AnimMeta = {
  title: "30°의 직각삼각형이 150°·210°로 뒤집혀 옮겨 가며 부호만 바뀌는 sin, cos",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$30^\\circ$ 돈 칸의 높이(파랑)가 $\\sin 30^\\circ$, 가로(보라)가 $\\cos 30^\\circ$예요." },
    { at: T.up, caption: "칸을 더 돌려요. 높이는 $90^\\circ$에서 $1$로 가장 높았다가 $150^\\circ$에서 다시 $\\frac{1}{2}$이 돼요." },
    { at: T.mirror, caption: "$150^\\circ$의 삼각형은 $30^\\circ$의 것을 세로축에 대해 뒤집은 모양이에요. 높이는 같고 가로만 $-$예요." },
    { at: T.below, caption: "$210^\\circ$에도 같은 삼각형이 생겨요. 축보다 아래라 높이가 $-\\frac{1}{2}$, 왼쪽이라 가로도 $-$예요." },
    { at: T.all, caption: "세 삼각형은 크기가 같고 부호만 달라요. 어느 각이든 sin, cos는 칸의 높이와 가로예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const O: Pt = [150, 158];
const R = 104; // 반지름 1
const deg = (d: number) => (d * Math.PI) / 180;
const HALF = R / 2;

/** 돈 각(도) — 30° → 150°, 쉬었다가 → 210° */
const angleAt = (t: number) => 30 + 120 * seg(t, 3.8, 7.0) + 60 * seg(t, 11.2, 12.4);

/** 칸이 a°에 있을 때의 직각삼각형. k는 가로 방향 배율(1이면 그대로, −1이면 세로축에 대해 뒤집기) */
function Tri({ a, k = 1, opacity = 1 }: { a: number; k?: number; opacity?: number }) {
  const raw = polar(O, R, deg(a));
  const P: Pt = [O[0] + (raw[0] - O[0]) * k, raw[1]];
  const F: Pt = [P[0], O[1]];
  const wide = Math.abs(P[0] - O[0]) > 10;
  const tall = Math.abs(P[1] - O[1]) > 10;
  return (
    <g opacity={opacity}>
      {Math.abs(P[0] - O[0]) > 0.5 && <line x1={O[0]} y1={O[1]} x2={r2(F[0])} y2={r2(F[1])} style={{ stroke: C.algebra, strokeWidth: 5 }} />}
      {Math.abs(P[1] - O[1]) > 0.5 && <line x1={r2(F[0])} y1={r2(F[1])} x2={r2(P[0])} y2={r2(P[1])} style={{ stroke: C.function, strokeWidth: 5 }} />}
      <line x1={O[0]} y1={O[1]} x2={r2(P[0])} y2={r2(P[1])} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2 }} />
      {wide && tall && <RightAngle at={F} u={O} v={P} size={9} color={C.inkSoft} width={1.5} />}
    </g>
  );
}

/* 오른쪽 표 */
const TAB = { x: 300, y: 24, w: 172, h: 270 };
const COL = { th: 328, sin: 390, cos: 446 };
const HEAD_Y = 46;
const ROW_Y = [98, 150, 202, 254];
const ROWS = [
  { th: "30^\\circ", sin: "\\frac{1}{2}", cos: "\\frac{\\sqrt{3}}{2}" },
  { th: "150^\\circ", sin: "\\frac{1}{2}", cos: "-\\frac{\\sqrt{3}}{2}" },
  { th: "210^\\circ", sin: "-\\frac{1}{2}", cos: "-\\frac{\\sqrt{3}}{2}" },
  { th: "330^\\circ", sin: "-\\frac{1}{2}", cos: "\\frac{\\sqrt{3}}{2}" },
];

export default function H2TrigMirrorTriangles({ t, params }: AnimProps<{ all?: boolean }>) {
  const all = params?.all === true; // 한 장 정리 카드: 330°까지 네 사분면
  const a = angleAt(t);
  const P = polar(O, R, deg(a));

  // 표의 줄: 칸이 그 자리에 닿으면(330°는 카드에서만, 마지막 장면에)
  const solid = seg(t, 14.7, 15.3);
  const rows = [seg(t, 0.6, 1.0), seg(t, 9.6, 10.0), seg(t, 12.5, 12.9), all ? solid : 0];
  // 지나온 자리에 남는 흐린 삼각형(마지막 장면에서 진하게)
  const stampOpacity = lerp(0.3, 1, solid);
  const stamps = [
    { a: 30, show: seg(t, 3.8, 4.1) },
    { a: 150, show: seg(t, 11.2, 11.5) },
    { a: 330, show: all ? solid : 0 },
  ];

  const upper = seg(t, 3.2, 3.6);
  const lower = seg(t, 12.4, 12.8);
  const top1 = seg(t, 5.3, 5.6) * (1 - seg(t, 11.0, 11.3));
  const mirrorLine = seg(t, 7.7, 8.1) * (1 - seg(t, 11.0, 11.3));
  const flip = seg(t, 8.2, 9.4);
  const ghost = seg(t, 8.0, 8.2) * (1 - seg(t, 9.5, 9.8));
  const angleMark = 1 - seg(t, 14.5, 14.8);
  const arcR = 22;

  return (
    <g>
      {/* 축 */}
      <Arrow from={[30, O[1]]} to={[280, O[1]]} color={C.inkFaint} width={1.8} headSize={8} />
      <Arrow from={[O[0], 282]} to={[O[0], 34]} color={C.inkFaint} width={1.8} headSize={8} />
      {/* 세로축 = 거울 */}
      <Fade show={mirrorLine}>
        <line x1={O[0]} x2={O[0]} y1={44} y2={272} strokeDasharray="7 5" style={{ stroke: C.inkSoft, strokeWidth: 3 }} />
      </Fade>

      {/* 관람차 */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2.5 }} />

      {/* 높이 ½, −½ 안내선(글자는 왼쪽 끝 — 오른쪽 끝에 두면 −가 점선에 이어져 보인다) */}
      <Fade show={upper}>
        <line x1={40} x2={258} y1={O[1] - HALF} y2={O[1] - HALF} strokeDasharray="5 5" style={{ stroke: alpha(C.function, 0.7), strokeWidth: 1.5 }} />
        <MathLabel tex="\frac{1}{2}" x={34} y={O[1] - HALF} size={20} anchor="end" valign="middle" color={C.function} />
      </Fade>
      <Fade show={lower}>
        <line x1={40} x2={258} y1={O[1] + HALF} y2={O[1] + HALF} strokeDasharray="5 5" style={{ stroke: alpha(C.function, 0.7), strokeWidth: 1.5 }} />
        <MathLabel tex="-\frac{1}{2}" x={34} y={O[1] + HALF} size={20} anchor="end" valign="middle" color={C.function} />
      </Fade>
      <Fade show={top1}>
        <MathLabel tex="1" x={O[0] + 9} y={O[1] - R - 5} size={20} anchor="start" valign="bottom" color={C.function} />
      </Fade>

      {/* 지나온 자리 */}
      {stamps.map((s) => (
        <Fade key={s.a} show={s.show}>
          <Tri a={s.a} opacity={stampOpacity} />
        </Fade>
      ))}

      {/* 뒤집히는 30° 삼각형 */}
      <Fade show={ghost}>
        <Tri a={30} k={lerp(1, -1, flip)} opacity={0.55} />
      </Fade>

      {/* 지금 칸 */}
      <Tri a={a} />
      <Fade show={angleMark}>
        <path d={arcPath(O, arcR, 0, deg(a))} style={{ fill: "none", stroke: C.ink, strokeWidth: 1.6 }} />
      </Fade>
      <rect x={r2(P[0] - 9)} y={r2(P[1] - 7.5)} width={18} height={15} rx={4} style={{ fill: C.brand, stroke: C.paper, strokeWidth: 2 }} />
      <Dot at={O} r={4} color={C.inkSoft} />
      <Fade show={angleMark}>
        <MathLabel tex={`\\theta = ${Math.round(a)}^\\circ`} x={22} y={282} size={22} anchor="start" valign="middle" />
      </Fade>

      {/* 표 */}
      <Panel x={TAB.x} y={TAB.y} w={TAB.w} h={TAB.h} />
      <MathLabel tex="\theta" x={COL.th} y={HEAD_Y} size={22} valign="middle" color={C.inkSoft} />
      <MathLabel tex="\sin" x={COL.sin} y={HEAD_Y} size={22} valign="middle" color={C.function} />
      <MathLabel tex="\cos" x={COL.cos} y={HEAD_Y} size={22} valign="middle" color={C.algebra} />
      <line x1={TAB.x + 10} x2={TAB.x + TAB.w - 10} y1={66} y2={66} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {ROWS.map((row, i) => (
        <Fade key={row.th} show={rows[i]}>
          <MathLabel tex={row.th} x={COL.th} y={ROW_Y[i]} size={19} valign="middle" />
          <MathLabel tex={row.sin} x={COL.sin} y={ROW_Y[i]} size={18} valign="middle" color={C.function} />
          <MathLabel tex={row.cos} x={COL.cos} y={ROW_Y[i]} size={18} valign="middle" color={C.algebra} />
        </Fade>
      ))}
    </g>
  );
}
