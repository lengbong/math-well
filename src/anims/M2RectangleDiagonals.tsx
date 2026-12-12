/**
 * 중2 여러 가지 사각형 — 평행사변형 틀의 두 대각선은 네 각이 직각일 때만 길이가 같다.
 * 틀 ABCD: B(0, 0), C(2.6, 0), AB = DC = 4, ∠ABC = θ, A = (4cosθ, 4sinθ), D = A + (2.6, 0) — 늘 평행사변형.
 * △DCB를 BC의 수직이등분선 x = 1.3에 대하여 뒤집으면 D → (−4cosθ, 4sinθ), C → B, B → C.
 * 그러면 DB는 (−4cosθ, 4sinθ)C로 옮겨 가고, 이 삼각형과 △ABC는 두 변(4와 2.6)이 같고 끼인각이 180° − θ와 θ이다.
 * AC² = 4² + 2.6² − 2·4·2.6·cosθ, DB² = 4² + 2.6² + 2·4·2.6·cosθ → θ = 90°일 때만 같다(뒤집은 D가 A에 닿는다).
 * θ: 64°(첫 장면에서 57°까지 더 기울였다 되돌린다) → 90°.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, RightAngle, coordWindow, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { frame: 0, flip: 3.5, stand: 8.5, rect: 13, end: 17 };

export const meta: AnimMeta = {
  title: "평행사변형 틀의 두 대각선은 네 각이 직각일 때만 길이가 같아요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.frame, caption: "문틀 ABCD는 평행사변형이에요. 기울어 있으면 두 대각선 AC, DB의 길이가 달라요." },
    { at: T.flip, caption: "삼각형 DCB를 뒤집어 BC에 맞대요. $\\angle C$가 $\\angle B$보다 커서, 옮긴 DB가 AC보다 길어요." },
    { at: T.stand, caption: "틀을 바로 세우면 뒤집은 삼각형이 삼각형 ABC에 다가가, 직각일 때 꼭 겹쳐요." },
    { at: T.rect, caption: "평행사변형은 네 각이 직각일 때만 두 대각선의 길이가 같아요. 그래서 줄자로 직각을 알아요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표) ───── */

const W = coordWindow({ x: [-2.45, 5.45], y: [-0.75, 4.45], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

const BC = 2.6;
const AB = 4;
/** 뒤집는 축 x = MID(변 BC의 수직이등분선) */
const MID = BC / 2;
const TH0 = (64 * Math.PI) / 180;
const WOB = (7 * Math.PI) / 180;
const B: Pt = [0, 0];
const Cv: Pt = [BC, 0];
/** ∠ABC 부채꼴(안쪽)과 뒤집어 옮긴 ∠DCB 부채꼴(바깥쪽) */
const R_IN = 0.55;
const R_OUT = 0.8;

const BLUE = C.function;
const GOLD = C.gold;
const GOOD = C.good;
const FRAME_FILL = mix(C.surface, C.geometry, 0.22);
const fillOf = (c: string) => mix(C.surface, c, 0.55);

/** x = MID에 대하여 뒤집는 중인 점(k = 0이면 그대로, k = 1이면 다 뒤집힘) */
const flipX = (p: Pt, k: number): Pt => [MID + (p[0] - MID) * Math.cos(Math.PI * k), p[1]];

/** 꼭짓점 v에서 p 쪽과 q 쪽 사이(작은 쪽 각)의 부채꼴 점들 */
function wedge(v: Pt, p: Pt, q: Pt, r: number, n = 18): Pt[] {
  const a0 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  let d = Math.atan2(q[1] - v[1], q[0] - v[0]) - a0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const out: Pt[] = [v];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (d * i) / n;
    out.push([v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)]);
  }
  return out;
}

/** 같은 길이 표시(짧은 금 n개, 화면 좌표) */
function Ticks({ a, b, n }: { a: Pt; b: Pt; n: number }) {
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / l;
  const uy = (y2 - y1) / l;
  const out = [];
  for (let i = 0; i < n; i++) {
    const cx = (x1 + x2) / 2 + ux * (i - (n - 1) / 2) * 6;
    const cy = (y1 + y2) / 2 + uy * (i - (n - 1) / 2) * 6;
    out.push(<line key={i} x1={r2(cx - uy * 7)} y1={r2(cy + ux * 7)} x2={r2(cx + uy * 7)} y2={r2(cy - ux * 7)} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.4 }} />);
  }
  return <g>{out}</g>;
}

function Wedge({ points, color, glow = 0 }: { points: Pt[]; color: string; glow?: number }) {
  return <polygon points={pts(points.map(P))} style={{ fill: fillOf(color), stroke: color, strokeWidth: 2 + 1.5 * glow }} />;
}

export default function M2RectangleDiagonals({ t }: AnimProps) {
  // 1. 틀을 조금 더 기울였다가 되돌린다(돌아오면 표지와 같은 모양)
  const k1 = seg(t, 0.4, 2.9);
  const wob = k1 > 0 && k1 < 1 ? WOB * Math.sin(Math.PI * k1) : 0;
  // 3. 틀을 바로 세운다
  const up = seg(t, 8.7, 11.4);
  const th = TH0 - wob + (Math.PI / 2 - TH0) * up;
  const A: Pt = [AB * Math.cos(th), AB * Math.sin(th)];
  const D: Pt = [A[0] + BC, A[1]];

  // 2. 삼각형 DCB를 칠하고 뒤집는다 / 4. 되돌린다
  const hi = seg(t, 3.7, 4.2) * (1 - seg(t, 14.5, 14.9));
  const kf = seg(t, 4.6, 6.0) - seg(t, 13.2, 14.4);
  const ghost = seg(t, 4.5, 4.7) * (1 - seg(t, 14.3, 14.5));
  const axis = Math.max(seg(t, 4.3, 4.6) * (1 - seg(t, 6.1, 6.5)), seg(t, 13.0, 13.2) * (1 - seg(t, 14.4, 14.8)));
  const blueIn = seg(t, 3.7, 4.2) * (1 - seg(t, 14.6, 15.1));
  const cmp = pulse(t, 6.6, 0.8);
  // 3. 꼭 겹치는 순간
  const fit = pulse(t, 11.4, 0.8);
  const g = seg(t, 11.4, 11.9);
  // 4. 직각 표시와 정리
  const raIn = seg(t, 14.6, 15.1);
  const row1 = seg(t, 15.1, 15.6);
  const row2 = seg(t, 15.6, 16.1);

  const acColor = mix(BLUE, GOOD, g);
  const dbColor = mix(GOLD, GOOD, g);

  // 뒤집는 삼각형 DCB(D, C, B의 새 자리)
  const fD = flipX(D, kf);
  const fC = flipX(Cv, kf);
  const fB = flipX(B, kf);
  const flat = Math.abs(Math.cos(Math.PI * kf));

  return (
    <g strokeLinejoin="round">
      {/* 평행사변형 틀 */}
      <polygon points={pts([A, B, Cv, D].map(P))} style={{ fill: FRAME_FILL, stroke: C.ink, strokeWidth: 2.5 }} />
      <Ticks a={A} b={B} n={1} />
      <Ticks a={D} b={Cv} n={1} />
      <Ticks a={A} b={D} n={2} />
      <Ticks a={B} b={Cv} n={2} />

      {/* 뒤집는 축(변 BC의 수직이등분선) */}
      <Fade show={axis}>
        <Line from={P([MID, -0.55])} to={P([MID, 4.3])} color={C.inkSoft} width={1.8} dashed />
      </Fade>

      {/* 제자리의 대각선 DB(옮겨 가는 동안은 흐린 점선) */}
      <Line from={P(D)} to={P(B)} color={dbColor} width={3} opacity={1 - ghost} />
      <Fade show={ghost}>
        <Line from={P(D)} to={P(B)} color={GOLD} width={2} dashed opacity={0.6} />
      </Fade>

      {/* 뒤집는 삼각형 DCB */}
      <Fade show={hi}>
        <polygon points={pts([fD, fC, fB].map(P))} opacity={0.8} style={{ fill: mix(C.surface, dbColor, 0.3), stroke: dbColor, strokeWidth: 2 }} />
      </Fade>
      <Fade show={hi * flat}>
        <Wedge points={wedge(fC, fB, fD, R_OUT)} color={dbColor} glow={Math.max(cmp, fit)} />
      </Fade>

      {/* ∠ABC */}
      <Fade show={blueIn}>
        <Wedge points={wedge(B, Cv, A, R_IN)} color={acColor} glow={Math.max(cmp, fit)} />
      </Fade>

      {/* 대각선 AC와 옮긴 DB */}
      <Line from={P(A)} to={P(Cv)} color={acColor} width={3 + 1.5 * Math.max(cmp, fit)} />
      <Fade show={hi}>
        <Line from={P(fD)} to={P(fB)} color={dbColor} width={3.5 + 1.5 * Math.max(cmp, fit)} />
      </Fade>

      {/* 네 각이 직각 */}
      <Fade show={raIn}>
        <RightAngle at={P(B)} u={P(Cv)} v={P(A)} />
        <RightAngle at={P(Cv)} u={P(B)} v={P(D)} />
        <RightAngle at={P(A)} u={P(B)} v={P(D)} />
        <RightAngle at={P(D)} u={P(A)} v={P(Cv)} />
      </Fade>

      {/* 꼭짓점과 이름 */}
      <Dot at={P(A)} r={5} />
      <Dot at={P(B)} r={5} />
      <Dot at={P(Cv)} r={5} />
      <Dot at={P(D)} r={5} />
      <Label x={P(A)[0] - 12} y={P(A)[1] - 15} size={20} weight="bold">
        A
      </Label>
      <Label x={P(B)[0] - 14} y={P(B)[1] + 13} size={20} weight="bold">
        B
      </Label>
      <Label x={P(Cv)[0] + 14} y={P(Cv)[1] + 13} size={20} weight="bold">
        C
      </Label>
      <Label x={P(D)[0] + 12} y={P(D)[1] - 15} size={20} weight="bold">
        D
      </Label>

      {/* 오른쪽: 알게 된 것 */}
      <Fade show={row1}>
        <MathLabel tex="\angle B = 90^\circ" x={394} y={112} size={24} />
      </Fade>
      <Fade show={row2}>
        <MathLabel tex="\overline{AC} = \overline{DB}" x={394} y={154} size={24} color={GOOD} />
      </Fade>
    </g>
  );
}
