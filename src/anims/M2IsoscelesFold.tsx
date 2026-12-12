/**
 * 중2 이등변삼각형의 성질 — 꼭지각의 이등분선으로 접기(fold).
 * AB = AC = 5, BC = 6인 이등변삼각형 B(−3, 0), C(3, 0), A(0, 4). 꼭지각의 이등분선 AD(D(0, 0))를 접는 선으로 삼아
 * 왼쪽 반 △ABD를 접어 넘긴다. 접는 동안 왼쪽 반의 점 (x, y)는 (x·cosθ, y)로 보이고(θ = 0 → π),
 * θ = π에서 x → −x 대칭이 되어 변 AB가 변 AC 위에, B가 C 위에 꼭 놓인다 — 그래서 ∠B가 ∠C에 겹친다.
 * 접힌 조각은 비치는 종이처럼 그려 위·아래 표시가 함께 보이게 한다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, MathLabel, Panel, alpha, clamp01, coordWindow, mix, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { tri: 0, fold: 4, match: 8.5, angles: 12.5, end: 16 };

export const meta: AnimMeta = {
  title: "이등변삼각형을 꼭지각의 이등분선으로 접으면 B가 C에 닿아 두 밑각이 꼭 겹쳐요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.tri, caption: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형에 꼭지각의 이등분선 AD를 그어요." },
    { at: T.fold, caption: "이등분선 AD를 따라 접어서 왼쪽 반을 오른쪽 반 위로 넘겨요." },
    { at: T.match, caption: "$\\angle BAD = \\angle CAD$라서 변 AB는 변 AC 위에 놓이고, 길이가 같아서 B는 C에 닿아요." },
    { at: T.angles, caption: "두 삼각형이 꼭 포개어졌으니 $\\angle B$도 $\\angle C$에 꼭 겹쳐요. 두 밑각의 크기는 같아요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-3.8, 7.2], y: [-0.95, 4.85], box: [12, 10, 456, 280], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

const A: Pt = [0, 4];
const B: Pt = [-3, 0];
const Cv: Pt = [3, 0];
const D: Pt = [0, 0];
/** 밑각(라디안) — 3-4-5 직각삼각형 ABD의 B에서의 각 */
const BETA = Math.atan2(4, 3);

/** 꼭짓점 v에서 반지름 r, 각 a0 → a1(수학 방향)인 부채꼴의 점들 */
function sectorPts(v: Pt, r: number, a0: number, a1: number, n = 18): Pt[] {
  const out: Pt[] = [v];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)]);
  }
  return out;
}
/** 꼭지각의 두 반쪽(왼쪽 △ABD 쪽, 오른쪽 △ACD 쪽) */
const HALF_L = sectorPts(A, 0.95, -Math.PI + BETA, -Math.PI / 2);
const HALF_R = sectorPts(A, 0.95, -Math.PI / 2, -BETA);
/** 두 밑각 */
const ANG_B = sectorPts(B, 0.8, 0, BETA);
const ANG_C = sectorPts(Cv, 0.8, Math.PI - BETA, Math.PI);
/** 같은 길이 표시(변의 가운데에 변과 수직인 짧은 금) */
const TICK_AB: [Pt, Pt] = [
  [-1.5 - 0.16, 2 + 0.12],
  [-1.5 + 0.16, 2 - 0.12],
];
const TICK_AC: [Pt, Pt] = [
  [1.5 + 0.16, 2 + 0.12],
  [1.5 - 0.16, 2 - 0.12],
];

/** 접기: 접는 선(x = 0) 왼쪽의 점은 c = cosθ에 따라 (x·c, y)로 보인다 */
const fold = (p: Pt, c: number): Pt => [p[0] * c, p[1]];
const foldAll = (list: readonly Pt[], c: number) => pts(list.map((p) => P(fold(p, c))));

const GREEN = C.geometry;
const GOLD = C.gold;
const TRI_FILL = C.geometrySoft;
const HALF_FILL = mix(C.surface, GOLD, 0.45);
const BASE_FILL = mix(C.surface, GREEN, 0.5);

function Seg({ a, b, color = C.ink, width = 2.5 }: { a: Pt; b: Pt; color?: string; width?: number }) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" style={{ stroke: color, strokeWidth: width }} />;
}

export default function M2IsoscelesFold({ t }: AnimProps) {
  // 1. 이등분선 AD가 A에서 내려오고, 꼭지각의 두 반쪽이 표시된다
  const drawAD = seg(t, 0.5, 1.6);
  const dIn = seg(t, 1.5, 1.9);
  const halves = seg(t, 2.0, 2.6);
  // 2. 왼쪽 반에 색이 들고(움직일 조각), 접어 넘긴다
  const tint = seg(t, 4.3, 4.7);
  const foldP = seg(t, 4.8, 7.6);
  const ghost = seg(t, 4.8, 5.3);
  // 3. 무엇이 어디에 닿았는지 차례로 짚는다(짚은 것은 이 장면 끝까지 남는다)
  const off = 1 - seg(t, 12.5, 12.8);
  const halfGlow = seg(t, 8.8, 9.2) * off;
  const sideGlow = seg(t, 9.9, 10.3) * off;
  const tipGlow = seg(t, 11.0, 11.4) * off;
  // 4. 두 밑각이 겹친다 → 결론
  const baseGlow = seg(t, 12.9, 13.3);
  const arrowIn = seg(t, 13.3, 13.7);
  const resultIn = seg(t, 13.6, 14.1);

  const c = Math.cos(Math.PI * foldP);
  const back = c < 0; // 뒷면이 보인다(오른쪽으로 넘어감)
  const flapFill = back ? mix(C.goldSoft, GOLD, 0.25) : mix(TRI_FILL, C.goldSoft, tint);
  const edgeOn = clamp01((Math.abs(c) - 0.3) / 0.3); // 옆으로 선 순간에는 B 이름·점을 잠깐 감춘다
  const fb = fold(B, c);
  const adEnd: Pt = [0, 4 - 4 * drawAD];

  // B 이름: 처음에는 꼭짓점 왼쪽, 다 접히면 C 이름과 겹치지 않게 꼭짓점 아래로
  const bOff: Pt = [-0.42 + 0.42 * foldP, 0.04 - 0.52 * foldP];

  return (
    <g strokeLinejoin="round">
      {/* 접기 전 자리(점선) */}
      <Fade show={ghost}>
        <polygon points={pts([A, B, D].map(P))} strokeDasharray="6 5" style={{ fill: "none", stroke: mix(C.surface, GOLD, 0.6), strokeWidth: 1.8 }} />
      </Fade>

      {/* 접기 전에는 삼각형 전체를 한 번 칠해 두 반쪽이 맞닿는 곳에 희미한 금이 보이지 않게 한다 */}
      {tint === 0 && <polygon points={pts([A, B, Cv].map(P))} style={{ fill: TRI_FILL }} />}

      {/* 오른쪽 반(움직이지 않음) */}
      <polygon points={pts([A, D, Cv].map(P))} style={{ fill: TRI_FILL }} />
      <polygon points={pts(ANG_C.map(P))} style={{ fill: BASE_FILL, stroke: GREEN, strokeWidth: 1.8 + 1.6 * baseGlow }} />
      <Fade show={halves}>
        <polygon points={pts(HALF_R.map(P))} style={{ fill: HALF_FILL, stroke: GOLD, strokeWidth: 1.8 + 2 * halfGlow }} />
      </Fade>
      <Seg a={A} b={Cv} />
      <Seg a={D} b={Cv} />
      <Seg a={TICK_AC[0]} b={TICK_AC[1]} width={2.2} />

      {/* 왼쪽 반(접히는 조각) — 비치는 종이처럼 */}
      <polygon points={foldAll([A, B, D], c)} style={{ fill: alpha(flapFill, 1 - 0.12 * tint) }} />
      <polygon points={foldAll(ANG_B, c)} style={{ fill: alpha(mix(BASE_FILL, GREEN, 0.3 * baseGlow), 0.9), stroke: GREEN, strokeWidth: 1.8 + 1.6 * baseGlow }} />
      <Fade show={halves}>
        <polygon points={foldAll(HALF_L, c)} style={{ fill: alpha(HALF_FILL, 0.9), stroke: GOLD, strokeWidth: 1.8 + 2 * halfGlow }} />
      </Fade>
      <Seg a={fold(A, c)} b={fb} color={sideGlow > 0 ? mix(C.ink, GOLD, sideGlow) : C.ink} width={2.5 + 2 * sideGlow} />
      <Seg a={fb} b={D} />
      <Seg a={fold(TICK_AB[0], c)} b={fold(TICK_AB[1], c)} width={2.2} />

      {/* 접는 선 AD(꼭지각의 이등분선) */}
      {drawAD > 0.001 && (
        <line
          x1={P(A)[0]}
          y1={P(A)[1]}
          x2={P(adEnd)[0]}
          y2={P(adEnd)[1]}
          strokeDasharray="7 5"
          strokeLinecap="round"
          style={{ stroke: GOLD, strokeWidth: 2.5 }}
        />
      )}

      {/* 점 */}
      <Dot at={P(A)} r={4.5} />
      <Dot at={P(Cv)} r={4.5} />
      <Fade show={dIn}>
        <Dot at={P(D)} r={4.5} color={GOLD} />
      </Fade>
      <Fade show={edgeOn}>
        <Dot at={P(fb)} r={4.5 + 3 * tipGlow} color={tipGlow > 0 ? mix(C.ink, GOLD, tipGlow) : C.ink} />
      </Fade>

      {/* 이름 */}
      <Label x={P(A)[0]} y={P([0, 4.45])[1]} size={20}>
        A
      </Label>
      <Label x={P([3.42, 0.04])[0]} y={P([3.42, 0.04])[1]} size={20}>
        C
      </Label>
      <Fade show={dIn}>
        <Label x={P([0, -0.5])[0]} y={P([0, -0.5])[1]} size={20} color={GOLD}>
          D
        </Label>
      </Fade>
      <Fade show={edgeOn}>
        <Label x={P([fb[0] + bOff[0], bOff[1]])[0]} y={P([fb[0] + bOff[0], bOff[1]])[1]} size={20}>
          B
        </Label>
      </Fade>

      {/* 오른쪽: 주어진 것 → 알게 된 것 */}
      <MathLabel tex="\overline{AB} = \overline{AC}" x={398} y={78} size={24} />
      <Fade show={arrowIn}>
        <Arrow from={[398, 104]} to={[398, 146]} color={C.inkSoft} width={2.5} />
      </Fade>
      <Fade show={resultIn}>
        <Panel x={334} y={156} w={128} h={54} />
        <MathLabel tex="\angle B = \angle C" x={398} y={183} size={24} />
      </Fade>
    </g>
  );
}
