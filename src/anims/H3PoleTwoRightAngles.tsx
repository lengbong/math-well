/**
 * 고3 직선과 평면의 위치 관계 — 직선과 평면의 수직(perp-plane, 규칙을 말로 정하기 바로 앞).
 * 바닥(평면) 위의 점 O에 세운 기둥(직선). 바로 위에서 비춘 그림자 = 기둥 끝에서 바닥에 내린 수선의 발까지.
 * 기둥 방향 d = (그림자 방향) + (위쪽)이라서, 바닥 위의 직선 r에 대해 d·r = (그림자)·r —
 * 기둥이 r과 수직 ⟺ 그림자가 r과 수직(그림자가 점이면 언제나 수직).
 * 1) 기둥이 기울면 그림자가 기운 쪽으로 생긴다.
 * 2) 빨강 선과 90°로 맞추면 그림자도 빨강과 수직.
 * 3) 빨강과 90°를 지킨 채로 기둥은 이쪽저쪽 기울 수 있다(그림자는 빨강에 수직인 점선 위를 오간다) → 한 번으로는 모자라다.
 * 4) 파랑과도 90°이려면 그림자가 파랑에 수직인 점선 위에도 있어야 한다 → 두 점선이 만나는 O뿐 → 똑바로 선다.
 * 5) 그러면 회색 선을 어디로 돌려도 90°.
 * 색은 위젯 H3SpacePoleFloor와 같게: 기둥 금색, 빨강 선 bad, 파랑 선 function, 회색 선 inkSoft, 바닥 geometrySoft.
 * 투영: 수학 좌표(x, y, z — z가 위)를 수평으로 돌리고 위에서 내려다본 평행 투영.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, alpha, ease, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { shadow: 0, red: 3.5, sway: 7.5, blue: 12, gray: 16, end: 20 };

export const meta: AnimMeta = {
  title: "기둥이 바닥의 만나는 두 직선과 모두 수직이면 그림자가 점 하나가 되어 똑바로 서고, 바닥의 어느 직선과도 수직이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.shadow, caption: "기둥을 바로 위에서 비추면 바닥에 그림자가 생겨요. 그림자는 기운 쪽을 가리켜요." },
    { at: T.red, caption: "기둥을 빨강 선과 $90^\\circ$로 맞췄어요. 그림자도 빨강 선과 수직이에요." },
    { at: T.sway, caption: "빨강과 $90^\\circ$를 지킨 채로도 기둥은 기울 수 있어요. 그림자는 점선 위를 오가요." },
    { at: T.blue, caption: "파랑과도 $90^\\circ$이려면 그림자가 두 점선 위에 다 있어야 해요. 그런 곳은 점 O뿐이에요." },
    { at: T.gray, caption: "똑바로 선 기둥은 회색 선을 어디로 돌려도 $90^\\circ$예요. 만나는 두 직선이면 충분해요." },
  ],
  still: T.end,
};

/* ───── 투영 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
const YAW = -24 * DEG;
const PITCH = 27 * DEG;
const S = 60; // 수학 1 = 60
const CX = 236;
const CY = 200;
const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
/** 수학 좌표 → 장면 좌표 */
const P = (v: V3): Pt => {
  const x1 = v[1] * cy + v[0] * sy;
  const z1 = -v[1] * sy + v[0] * cy;
  const up = v[2] * cp - z1 * sp;
  return [r2(CX + S * x1), r2(CY - S * up)];
};
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
/** 바닥 위의 방향(바닥에서 잰 각 ψ) */
const flat = (psi: number): V3 => [Math.cos(psi), Math.sin(psi), 0];

/* ───── 바닥과 선 ───── */

const O: V3 = [0, 0, 0];
const HALF = 2.3;
const FLOOR: Pt[] = [P([HALF, -HALF, 0]), P([HALF, HALF, 0]), P([-HALF, HALF, 0]), P([-HALF, -HALF, 0])];
const LINE_R = 2.05; // 바닥 위 직선의 반쪽 길이
const POLE = 2.35; // 기둥 길이

const PSI_RED = 137 * DEG; // 빨강 선(바닥에서 잰 방향)
const PSI_BLUE = PSI_RED - 60 * DEG; // 파랑 선: 빨강과 60°(위젯과 같은 사이각)
const PSI_RED_PERP = PSI_RED + 90 * DEG; // 빨강에 수직인 바닥 방향 — 그림자가 놓일 수 있는 점선
const PSI_BLUE_PERP = PSI_BLUE + 90 * DEG;

/** 기둥의 기울기(τ: 위쪽에서 기운 각, φ: 기운 쪽의 바닥 방향) */
function tiltAt(t: number): { tau: number; phi: number } {
  // 1장: 기운 쪽이 이리저리 → 2장: 빨강에 수직인 쪽으로
  const phi = lerp(lerp(90 * DEG, 150 * DEG, seg(t, 0.5, 2.8)), PSI_RED_PERP, seg(t, 3.8, 5.3));
  // 3장: 빨강에 수직인 쪽으로 이쪽저쪽(부호 있는 기울기) → 4장: 똑바로
  const swing = 25 + -50 * seg(t, 7.9, 9.5) + 40 * seg(t, 9.7, 11.3);
  const s = lerp(swing, 0, seg(t, 12.8, 14.6));
  return { tau: Math.abs(s) * DEG, phi: s >= 0 ? phi : phi + Math.PI };
}

/** 3D 직각 표시: 꼭짓점 at, 단위 방향 u·v, 한 변 k */
function Mark3({ at, u, v, k = 0.5, color, opacity }: { at: V3; u: V3; v: V3; k?: number; color: string; opacity?: number }) {
  const a = add3(at, mul3(u, k));
  const b = add3(a, mul3(v, k));
  const c = add3(at, mul3(v, k));
  return (
    <g opacity={opacity}>
      <polygon points={pts([P(at), P(a), P(b), P(c)])} style={{ fill: alpha(color, 0.18), stroke: "none" }} />
      <polyline points={pts([P(a), P(b), P(c)])} fill="none" strokeLinejoin="round" style={{ stroke: color, strokeWidth: 2.5 }} />
    </g>
  );
}

/** 바닥 위 한 방향의 직선(O를 지나는) */
const lineEnds = (psi: number, r = LINE_R): [Pt, Pt] => [P(mul3(flat(psi), -r)), P(mul3(flat(psi), r))];

export default function H3PoleTwoRightAngles({ t }: AnimProps) {
  const { tau, phi } = tiltAt(t);
  const d: V3 = [Math.sin(tau) * Math.cos(phi), Math.sin(tau) * Math.sin(phi), Math.cos(tau)];
  const top = mul3(d, POLE);
  const foot: V3 = [top[0], top[1], 0]; // 기둥 끝에서 바닥에 내린 수선의 발
  const shadowLen = Math.hypot(foot[0], foot[1]);
  const shadowDir: V3 = shadowLen > 1e-6 ? [foot[0] / shadowLen, foot[1] / shadowLen, 0] : [0, 0, 0];

  const light = 1 - seg(t, 3.6, 4.0);
  const redMark = seg(t, 5.5, 5.9);
  const floorMark = seg(t, 6.0, 6.4) * seg(shadowLen, 0.05, 0.25, ease.linear); // 그림자가 짧아지면 사라진다
  const redPath = seg(t, 7.6, 8.0) * (1 - seg(t, 16.0, 16.3));
  const bluePath = seg(t, 12.2, 12.6) * (1 - seg(t, 16.0, 16.3));
  const blueMark = seg(t, 14.8, 15.2);
  const meet = pulse(t, 14.6, 0.8);
  const grayShow = seg(t, 16.3, 16.7);
  const psiGray = lerp(100 * DEG, 297 * DEG, seg(t, 16.9, 19.5));
  const grayMark = seg(t, 16.6, 17.0);

  const [r1, r2e] = lineEnds(PSI_RED);
  const [b1, b2] = lineEnds(PSI_BLUE);
  const [rp1, rp2] = lineEnds(PSI_RED_PERP, 2.2);
  const [bp1, bp2] = lineEnds(PSI_BLUE_PERP, 2.2);
  const [g1, g2] = lineEnds(psiGray, 1.9);
  const pO = P(O);
  const pTop = P(top);
  const pFoot = P(foot);
  const up: V3 = [0, 0, 1];
  // 직각 표시에 쓰는 바닥 직선의 반직선: 보는 사람 쪽(앞쪽)으로
  const redRay = flat(PSI_RED);
  const blueRay = flat(PSI_BLUE);
  const grayRay = flat(psiGray);

  return (
    <g>
      {/* 바닥 */}
      <polygon points={pts(FLOOR)} strokeLinejoin="round" style={{ fill: mix(C.paper, C.geometrySoft, 0.55), stroke: C.geometry, strokeWidth: 1.5 }} />
      <Label x={FLOOR[1][0] - 8} y={FLOOR[1][1] - 16} size={18} anchor="end" color={C.geometry} weight="bold">
        바닥
      </Label>

      {/* 그림자가 놓일 수 있는 점선 */}
      <line x1={rp1[0]} y1={rp1[1]} x2={rp2[0]} y2={rp2[1]} strokeDasharray="7 6" opacity={redPath} style={{ stroke: C.bad, strokeWidth: 2 }} />
      <line x1={bp1[0]} y1={bp1[1]} x2={bp2[0]} y2={bp2[1]} strokeDasharray="7 6" opacity={bluePath} style={{ stroke: C.function, strokeWidth: 2 }} />

      {/* 바닥 위의 직선 */}
      <line x1={r1[0]} y1={r1[1]} x2={r2e[0]} y2={r2e[1]} strokeLinecap="round" style={{ stroke: C.bad, strokeWidth: 3 }} />
      <line x1={b1[0]} y1={b1[1]} x2={b2[0]} y2={b2[1]} strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 }} />
      <Fade show={grayShow}>
        <line x1={g1[0]} y1={g1[1]} x2={g2[0]} y2={g2[1]} strokeLinecap="round" strokeDasharray="8 5" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
      </Fade>

      {/* 그림자와 빛 */}
      {shadowLen > 0.01 && (
        <line x1={pO[0]} y1={pO[1]} x2={pFoot[0]} y2={pFoot[1]} strokeLinecap="round" style={{ stroke: alpha(C.ink, 0.38), strokeWidth: 7 }} />
      )}
      <Fade show={floorMark}>
        <Mark3 at={O} u={redRay} v={shadowDir} k={0.5} color={C.inkSoft} />
      </Fade>
      {shadowLen > 0.01 && (
        <line x1={pTop[0]} y1={pTop[1]} x2={pFoot[0]} y2={pFoot[1]} strokeDasharray="4 4" style={{ stroke: C.gold, strokeWidth: 1.5 }} />
      )}
      <Fade show={light}>
        {[-0.75, 0, 0.75].map((dy) => {
          const a = P([0, dy + top[1], 3.55]);
          return <Arrow key={dy} from={a} to={[a[0], a[1] + 34]} color={C.inkFaint} width={2} headSize={8} />;
        })}
        <Label x={P([0, 1.35 + top[1], 3.45])[0] + 6} y={P([0, 0, 3.45])[1]} size={18} anchor="start" color={C.inkSoft}>
          빛
        </Label>
      </Fade>

      {/* 직각 표시: 기둥과 각 직선 */}
      <Fade show={redMark}>
        <Mark3 at={O} u={redRay} v={d} color={C.bad} />
      </Fade>
      <Fade show={blueMark}>
        <Mark3 at={O} u={blueRay} v={d} color={C.function} />
      </Fade>
      <Fade show={grayMark}>
        <Mark3 at={O} u={grayRay} v={up} k={0.55} color={C.inkSoft} />
      </Fade>

      {/* 기둥 */}
      <line x1={pO[0]} y1={pO[1]} x2={pTop[0]} y2={pTop[1]} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 7 }} />
      <Dot at={pTop} r={5.5} color={C.gold} />
      <Dot at={pO} r={5} color={C.ink} />
      {meet > 0.01 && <circle cx={pO[0]} cy={pO[1]} r={9 + 6 * meet} opacity={meet} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />}
      <Label x={pO[0] - 15} y={pO[1] + 24} size={20} color={C.ink} weight="bold">
        O
      </Label>
      <Label x={pTop[0] + 12} y={pTop[1] - 4} size={18} anchor="start" color={C.gold} weight="bold">
        기둥
      </Label>
      <Fade show={1 - seg(t, 3.6, 4.0)}>
        <Label x={pFoot[0] + 8} y={pFoot[1] + 16} size={18} anchor="start" color={C.inkSoft}>
          그림자
        </Label>
      </Fade>
    </g>
  );
}
