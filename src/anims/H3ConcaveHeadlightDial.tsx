/**
 * 고3 이계도함수와 오목·볼록 — 접선이 도는 방향 = 기울기가 커지나(turning-tangent).
 * 밤길 y = x³ − 3x² + 1을 차가 왼쪽에서 오른쪽으로 달린다. 헤드라이트(파랑)는 늘 접선 방향을 비춘다.
 * 오른쪽 판은 그 불빛의 방향만 한곳(판의 가운데)에 모아 보인다. 판의 눈금은 기울기 3, 0, −3인 방향이다.
 * x = 1 − √2 → 1: 불빛이 시계 방향으로 돌고(주황 자취), 기울기 3 → 0 → −3으로 작아진다.
 * x = 1 → 1 + √2: 시계 반대 방향으로 돌고(초록 자취), 기울기 −3 → 0 → 3으로 커진다.
 * 마지막: 기울기가 작아지는 곳은 뚜껑(위로 볼록, 주황), 커지는 곳은 컵(아래로 볼록, 초록) — 위젯 H3DiffMethodConcavity와 같은 색.
 * 길은 가로·세로 1의 길이가 같다(equal) — 판의 방향이 길 위의 접선 방향과 똑같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, MathLabel, alpha, arcPath, coordWindow, lerp, num, plotPath, polar, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, lid: 3, cup: 8.4, see: 13, end: 17 };

export const meta: AnimMeta = {
  title: "길 y = x³ − 3x² + 1을 달리는 차의 불빛은 x < 1에서 시계 방향으로 돌아 기울기가 작아지고, x > 1에서 시계 반대 방향으로 돌아 기울기가 커진다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "차의 불빛은 늘 길의 접선 방향을 비춰요. 오른쪽 판에 그 방향만 옮겨 모아요." },
    { at: T.lid, caption: "$x = 1$까지는 불빛이 시계 방향으로 돌아요. 기울기는 $3 \\to 0 \\to -3$으로 작아져요." },
    { at: T.cup, caption: "$x = 1$을 지나면 시계 반대 방향으로 돌아요. 기울기는 $-3 \\to 0 \\to 3$으로 커져요." },
    { at: T.see, caption: "기울기가 작아지는 곳은 뚜껑(위로 볼록), 커지는 곳은 컵(아래로 볼록)이에요." },
  ],
  still: T.end,
};

/* ───── 길 ───── */

const f = (x: number) => x ** 3 - 3 * x * x + 1;
const df = (x: number) => 3 * x * x - 6 * x;
const X0 = 1 - Math.SQRT2; // 기울기 3
const X1 = 1 + Math.SQRT2; // 기울기 3
const G = coordWindow({ x: [-0.75, 2.75], y: [-3.55, 1.75], box: [8, 12, 220, 276], equal: true });

/* ───── 오른쪽 판 ───── */

const D: Pt = [372, 140];
const RD = 70;
const ANG3 = Math.atan(3);
const TICKS = [
  { v: 3, a: ANG3, tex: "3" },
  { v: 0, a: 0, tex: "0" },
  { v: -3, a: -ANG3, tex: "-3" },
];
const R_LID = 36; // 시계 방향 자취(주황)
const R_CUP = 52; // 시계 반대 방향 자취(초록)

const LID = C.number;
const CUP = C.geometry;
const BEAM = C.function;

/** 차가 있는 곳의 x */
function carX(t: number) {
  if (t < T.cup) return lerp(X0, 1, seg(t, 3.3, 7.4));
  return lerp(1, X1, seg(t, 8.7, 12.4));
}

/** 원호 끝에 붙는 작은 화살촉(원호가 a0 → a1로 갈 때 a1 쪽) */
function ArcHead({ r, a0, a1, color }: { r: number; a0: number; a1: number; color: string }) {
  if (Math.abs(a1 - a0) < 0.08) return null;
  const dir = Math.sign(a1 - a0);
  const tip = polar(D, r, a1);
  // 진행 방향(수학 각으로 a1 + 90°·dir) — 화면 좌표로
  const ta = a1 + (dir * Math.PI) / 2;
  const u: Pt = [Math.cos(ta), -Math.sin(ta)];
  const n: Pt = [-u[1], u[0]];
  const s = 9;
  const a: Pt = [tip[0] + u[0] * s * 0.4, tip[1] + u[1] * s * 0.4];
  const b: Pt = [tip[0] - u[0] * s + n[0] * s * 0.6, tip[1] - u[1] * s + n[1] * s * 0.6];
  const c: Pt = [tip[0] - u[0] * s - n[0] * s * 0.6, tip[1] - u[1] * s - n[1] * s * 0.6];
  return <polygon points={pts([a, b, c])} strokeLinejoin="round" style={{ fill: color, stroke: color, strokeWidth: 1.5 }} />;
}

/** 원호(시계 방향이든 반대든 a0 → a1) */
function Trail({ r, a0, a1, color }: { r: number; a0: number; a1: number; color: string }) {
  if (Math.abs(a1 - a0) < 0.01) return null;
  const [lo, hi] = a0 < a1 ? [a0, a1] : [a1, a0];
  return (
    <g>
      <path d={arcPath(D, r, lo, hi)} fill="none" strokeLinecap="round" style={{ stroke: color, strokeWidth: 4 }} />
      <ArcHead r={r} a0={a0} a1={a1} color={color} />
    </g>
  );
}

/** 위에서 본 작은 차(가운데 = 길 위의 점, 앞 = 진행 방향) */
function Car({ at, angle }: { at: Pt; angle: number }) {
  const deg = r2((-angle * 180) / Math.PI);
  return (
    <g transform={`translate(${r2(at[0])} ${r2(at[1])}) rotate(${deg})`}>
      <rect x={-13} y={-7.5} width={26} height={15} rx={4} style={{ fill: C.brand, stroke: C.paper, strokeWidth: 2 }} />
      <rect x={2} y={-5} width={6} height={10} rx={1.5} style={{ fill: C.paper, opacity: 0.85 }} />
    </g>
  );
}

export default function H3ConcaveHeadlightDial({ t }: AnimProps) {
  const x = carX(t);
  const slope = df(x);
  const ang = Math.atan(slope); // 불빛의 방향(수학 각, −90° ~ 90°)
  const P = G.P(x, f(x));
  const u: Pt = [Math.cos(ang), -Math.sin(ang)];

  // 1. 불빛 방향을 판으로 옮긴다
  const copy = seg(t, 0.6, 1.9);
  const copyShow = seg(t, 0.4, 0.6) * (1 - seg(t, 2.0, 2.3));
  const dialArrow = seg(t, 1.8, 2.2);
  // 2·3. 자취와 이름
  const lidAng = t < T.cup ? ang : -ANG3;
  const lidName = seg(t, 7.6, 8.0);
  const cupWord = seg(t, 12.0, 12.4);
  const turn = seg(t, 8.5, 8.8);
  // 4. 길에 색, 이름
  const color = seg(t, 13.3, 14.1);
  const words = seg(t, 14.2, 14.7);
  const dialWords = seg(t, 14.7, 15.2);

  // 옮겨 가는 불빛(1장): 차에서 판 가운데로
  const copyAt: Pt = [lerp(P[0], D[0], copy), lerp(P[1], D[1], copy)];
  const BEAM_LEN = 62;
  const beamEnd: Pt = [P[0] + u[0] * BEAM_LEN, P[1] + u[1] * BEAM_LEN];
  const spread = 0.2;
  const left: Pt = [P[0] + Math.cos(ang + spread) * BEAM_LEN, P[1] - Math.sin(ang + spread) * BEAM_LEN];
  const right: Pt = [P[0] + Math.cos(ang - spread) * BEAM_LEN, P[1] - Math.sin(ang - spread) * BEAM_LEN];

  const arrowTip = polar(D, RD - 6, ang);

  return (
    <g>
      {/* 길(도로 띠 + 가운데 곡선) */}
      <path d={plotPath(G, f, -0.62, 2.62)} fill="none" strokeLinecap="round" style={{ stroke: alpha(C.inkFaint, 0.28), strokeWidth: 16 }} />
      <path d={plotPath(G, f, -0.62, 2.62)} fill="none" strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <Fade show={color}>
        <path d={plotPath(G, f, -0.62, 1)} fill="none" strokeLinecap="round" style={{ stroke: LID, strokeWidth: 4.5 }} />
        <path d={plotPath(G, f, 1, 2.62)} fill="none" strokeLinecap="round" style={{ stroke: CUP, strokeWidth: 4.5 }} />
      </Fade>

      {/* x = 1 표시 */}
      <Fade show={turn}>
        <Dot at={G.P(1, f(1))} r={4.5} color={C.ink} />
        <MathLabel tex="x = 1" x={G.X(1) + 12} y={G.Y(f(1)) - 4} size={20} anchor="start" valign="bottom" color={C.inkSoft} />
      </Fade>

      {/* 불빛 */}
      <polygon points={pts([P, left, right])} style={{ fill: alpha(BEAM, 0.16) }} />
      <line x1={r2(P[0])} y1={r2(P[1])} x2={r2(beamEnd[0])} y2={r2(beamEnd[1])} strokeLinecap="round" style={{ stroke: BEAM, strokeWidth: 2.5 }} />
      <Car at={P} angle={ang} />

      {/* 4. 길의 이름 */}
      <Fade show={words}>
        <Label x={G.X(0)} y={G.Y(f(0)) - 22} size={20} color={LID} weight="bold">
          뚜껑
        </Label>
        <Label x={G.X(2)} y={G.Y(f(2)) + 26} size={20} color={CUP} weight="bold">
          컵
        </Label>
      </Fade>

      {/* 오른쪽 판 */}
      <path d={arcPath(D, RD, -Math.PI / 2, Math.PI / 2)} fill="none" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
      <line x1={D[0]} y1={D[1] - RD} x2={D[0]} y2={D[1] + RD} strokeDasharray="4 5" style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {TICKS.map((k) => {
        const a = polar(D, RD - 5, k.a);
        const b = polar(D, RD + 5, k.a);
        const l = polar(D, RD + 19, k.a);
        return (
          <g key={k.v}>
            <line x1={r2(D[0])} y1={r2(D[1])} x2={r2(polar(D, RD, k.a)[0])} y2={r2(polar(D, RD, k.a)[1])} strokeDasharray="3 5" style={{ stroke: C.line, strokeWidth: 1.2 }} />
            <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(b[0])} y2={r2(b[1])} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
            <MathLabel tex={k.tex} x={l[0]} y={l[1]} size={20} valign="middle" color={C.inkSoft} />
          </g>
        );
      })}

      {/* 자취 */}
      <Trail r={R_LID} a0={ANG3} a1={lidAng} color={LID} />
      {t >= T.cup && <Trail r={R_CUP} a0={-ANG3} a1={ang} color={CUP} />}

      {/* 판의 불빛 화살표 */}
      <Fade show={dialArrow}>
        <line x1={D[0]} y1={D[1]} x2={r2(arrowTip[0])} y2={r2(arrowTip[1])} strokeLinecap="round" style={{ stroke: BEAM, strokeWidth: 3 }} />
      </Fade>
      <Dot at={D} r={5} color={C.ink} />

      {/* 옮겨 가는 불빛 */}
      <Fade show={copyShow}>
        <line
          x1={r2(copyAt[0])}
          y1={r2(copyAt[1])}
          x2={r2(copyAt[0] + u[0] * (RD - 6))}
          y2={r2(copyAt[1] + u[1] * (RD - 6))}
          strokeLinecap="round"
          strokeDasharray="6 4"
          style={{ stroke: BEAM, strokeWidth: 2.5 }}
        />
      </Fade>

      {/* 기울기 읽기 */}
      <Label x={D[0] + 30} y={D[1] + RD + 40} size={20} anchor="end" color={BEAM} weight="bold">
        불빛의 기울기
      </Label>
      <MathLabel tex={`{${num(slope, 1).replace("−", "-")}}`} x={D[0] + 38} y={D[1] + RD + 40} size={22} anchor="start" valign="middle" color={BEAM} />

      {/* 자취 이름 */}
      <Fade show={lidName}>
        <Label x={D[0] - 14} y={D[1] - 46} size={18} anchor="end" color={LID} weight="bold">
          시계 방향
        </Label>
      </Fade>
      <Fade show={cupWord}>
        <Label x={D[0] - 14} y={D[1] + 46} size={18} anchor="end" color={CUP} weight="bold">
          시계 반대 방향
        </Label>
      </Fade>
      <Fade show={dialWords}>
        <Label x={D[0] - 14} y={D[1] - 22} size={18} anchor="end" color={LID}>
          기울기 작아짐
        </Label>
        <Label x={D[0] - 14} y={D[1] + 70} size={18} anchor="end" color={CUP}>
          기울기 커짐
        </Label>
      </Fade>
    </g>
  );
}
