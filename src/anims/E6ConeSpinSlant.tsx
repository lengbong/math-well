/**
 * 초6 원뿔과 구 — 직각삼각형 종이를 돌리면 원뿔, 빗변은 모선(cone-parts 단계, 모선·높이를 말로 정하기 직전).
 * 직각을 낀 두 변이 4 cm(막대에 붙인 변)·3 cm(바닥 변), 빗변이 5 cm인 종이를 막대째 한 바퀴 돌린다.
 *   빗변이 머문 자리(30°마다)에 주황 선이 남고, 바닥 변의 끝은 원(밑면의 둘레)을 그린다 → 원뿔.
 *   막대에 붙인 변 = 높이(빨간 점선), 바닥 변 = 밑면의 반지름(파랑), 빗변 = 모선(주황) — 위젯(ConeSphereSpinner)과 같은 색.
 * 모선 하나를 아래 끝(밑면 둘레 위의 점)을 그대로 두고 똑바로 세우면 끝이 꼭짓점 높이(4 cm)보다 1 cm 더 올라간다(5 cm).
 *   비스듬히 기울어 있던 막대는 세울수록 끝이 올라간다 — 꼭짓점까지 비스듬히 닿는 모선은 곧장 내려간 높이보다 길다.
 * 그림: 축이 위인 빗각 그림 — 앞뒤(깊이) 1 cm를 화면 위로 0.3 cm 올린다. 종이가 처음 놓인 앞면은 참 크기다(1 cm = 36).
 *   밑면은 가로 반지름 108, 세로 반지름 32.4인 타원. 옆면의 테두리(접선)는 sin φ = 0.3 × 3 ÷ 4인 두 자리.
 *   종이는 앞쪽(아래)으로 돈다. 밑면 둘레의 뒤쪽(옆면에 가린 곳)은 점선.
 * params.closeup(만화 소품): 막대에 붙인 종이만 크게.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Dot, Fade, Label, Line, MathLabel, RightAngle, alpha, clamp01, lerp, mix, pathOf, pulse, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { paper: 0, spin: 2.6, cone: 7.4, stand: 10.8, insight: 15.2, end: 18.2 };

export const meta: AnimMeta = {
  title: "직각삼각형 종이를 막대째 한 바퀴 돌리면 원뿔이 되고 빗변이 모선이 돼요. 모선을 똑바로 세우면 꼭짓점보다 높이 올라가요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.paper, caption: "직각삼각형 종이의 4 cm인 변을 막대에 붙였어요. 바닥 변은 3 cm, 빗변은 5 cm예요." },
    { at: T.spin, caption: "막대를 한 바퀴 돌려요. 빗변이 머문 자리마다 주황 선이 남고, 바닥 변의 끝은 원을 그려요." },
    { at: T.cone, caption: "원뿔이 되었어요. 빗변은 모선, 막대에 붙인 변은 높이, 바닥 변은 밑면의 반지름이 돼요." },
    { at: T.stand, caption: "모선 하나를 아래 끝은 그대로 두고 똑바로 세워요. 꼭짓점보다 1 cm 더 올라가요." },
    { at: T.insight, caption: "높이는 꼭짓점에서 밑면까지 곧장 수직으로 내려간 길이예요. 비스듬한 모선은 늘 높이보다 길어요." },
  ],
  still: T.end,
};

/* ───── 치수(cm)와 그림 ───── */

const RAD = 3;
const HGT = 4;
const SLANT = 5;
/** 깊이 1 cm → 화면 위로 K cm */
const K = 0.3;

interface View {
  /** 1 cm */
  s: number;
  /** 밑면의 중심(화면) */
  cx: number;
  oy: number;
}
const MAIN: View = { s: 36, cx: 190, oy: 208 };
/** 만화 소품: 막대를 짧게 하고 종이를 크게(종이·막대·화살표가 가운데에 오게) */
const CLOSE: View = { s: 52, cx: 180, oy: 268 };

/** 3차원(x 오른쪽, y 깊이, z 위) → 화면 */
const at3 = (v: View, x: number, y: number, z: number): Pt => [v.cx + v.s * x, v.oy - v.s * (z + K * y)];

const S = MAIN.s;
const A = at3(MAIN, 0, 0, HGT);
const O = at3(MAIN, 0, 0, 0);
const rim = (phi: number): Pt => at3(MAIN, RAD * Math.cos(phi), RAD * Math.sin(phi), 0);
const Q = rim(0);

/** 옆면의 테두리가 닿는 자리: sin φ = K·r ÷ h. 이보다 뒤(sin φ가 큰 쪽)의 둘레는 옆면에 가린다 */
const SIN_T = (K * RAD) / HGT;
const PHI_T = Math.asin(SIN_T);

/** 밑면 둘레의 φ0 → φ1 구간(2°마다 꺾은선) */
function rimPts(p0: number, p1: number): Pt[] {
  const n = Math.max(1, Math.ceil(Math.abs(p1 - p0) / (Math.PI / 90)));
  return Array.from({ length: n + 1 }, (_, i) => rim(p0 + ((p1 - p0) * i) / n));
}
const rimPath = (p0: number, p1: number) => pathOf(rimPts(p0, p1));

/** 원뿔(완성): 옆면 칠, 앞쪽 둘레, 뒤쪽 둘레, 양옆 테두리 */
const CONE_FILL_PATH = pathOf([A, ...rimPts(PHI_T, -Math.PI - PHI_T)], true);
const BACK_RIM = rimPath(PHI_T, Math.PI - PHI_T);
const EDGE_R = rim(PHI_T);
const EDGE_L = rim(Math.PI - PHI_T);

/** 빗변이 머문 자리(30°마다, 마지막 한 바퀴째는 종이 자신) */
const GENS = Array.from({ length: 11 }, (_, i) => {
  const phi = (-(i + 1) * Math.PI) / 6;
  return { phi, end: rim(phi), back: Math.sin(phi) > SIN_T };
});

/** 세운 모선: 아래 끝 Q를 그대로 두고 꼭짓점 쪽(θ0)에서 똑바로(0)까지 돈다 */
const LEN = SLANT * S;
const TH0 = Math.asin((A[0] - Q[0]) / LEN);
const tipAt = (th: number): Pt => [Q[0] + LEN * Math.sin(th), Q[1] - LEN * Math.cos(th)];
const TOP = tipAt(0);

const PAPER_FILL = alpha(C.gold, 0.38);
const CONE_FILL = mix(C.surface, C.geometry, 0.36);
const RIM = C.geometry;
const HEIGHT = C.bad;
const RADIUS = C.function;
const SLANT_C = C.gold;

/* ───── 시간 ───── */

/** 돌린 각(0 → −2π, 앞쪽으로) */
const spinAngle = (t: number) => -2 * Math.PI * seg(t, 3.1, 6.9);
/** 원뿔이 드러나는 정도 */
const coneIn = (t: number) => seg(t, 7.6, 8.2);
/** 모선 세우기 */
const standUp = (t: number) => seg(t, 11.3, 12.9);

/* ───── 부품 ───── */

function Stick({ v, show = 1, below = 1.1, above = 0.9 }: { v: View; show?: number; below?: number; above?: number }) {
  if (show <= 0.001) return null;
  const top = at3(v, 0, 0, HGT + above);
  const bottom = at3(v, 0, 0, -below);
  return <Line from={bottom} to={top} color={mix(C.inkFaint, C.inkSoft, 0.5)} width={v.s / 6} opacity={show} />;
}

/** 막대를 도는 화살표(종이가 앞쪽으로 돈다) */
function SpinArrow({ v, show }: { v: View; show: number }) {
  if (show <= 0.001) return null;
  const y = v.oy - v.s * (HGT + 0.62);
  const w = v.s * 0.7;
  return <Arrow from={[v.cx + w, y]} to={[v.cx - w, y]} bend={-0.32} width={v.s / 14} color={C.inkSoft} opacity={show} />;
}

/** 돌린 각 φ의 종이(꼭짓점·밑면의 중심·바닥 변의 끝) */
function Paper({ v, phi, fill, slant = 1 }: { v: View; phi: number; fill: number; slant?: number }) {
  const a = at3(v, 0, 0, HGT);
  const o = at3(v, 0, 0, 0);
  const q = at3(v, RAD * Math.cos(phi), RAD * Math.sin(phi), 0);
  const w = v.s / 12;
  return (
    <g>
      {fill > 0.001 && <polygon points={`${a[0]},${a[1]} ${o[0]},${o[1]} ${q[0]},${q[1]}`} style={{ fill: PAPER_FILL }} opacity={fill} />}
      <Line from={o} to={q} color={RADIUS} width={w} />
      <Line from={a} to={q} color={SLANT_C} width={w * 1.15} opacity={slant} />
      <Line from={a} to={o} color={HEIGHT} width={w} dashed />
    </g>
  );
}

/* ───── 장면 ───── */

export default function E6ConeSpinSlant({ t, params }: AnimProps<{ closeup?: boolean }>) {
  if (params?.closeup) {
    return (
      <g>
        <Stick v={CLOSE} below={0.3} above={0.85} />
        <SpinArrow v={CLOSE} show={1} />
        <Paper v={CLOSE} phi={0} fill={1} />
      </g>
    );
  }

  const phi = spinAngle(t);
  const cone = coneIn(t);
  const st = standUp(t);
  const lengths = 1 - seg(t, 2.75, 3.05);
  const arrow = seg(t, 2.75, 3.05) * (1 - seg(t, 6.6, 6.9));
  const stick = 1 - cone;
  const paperFill = 1 - cone;
  const paperBack = Math.sin(phi) > 1e-9;

  /* 지나간 둘레: 0 → φ. 앞(실선)·뒤(점선)로 나눈다 */
  const frontEnd = -Math.PI - PHI_T;
  const backEnd = -2 * Math.PI + PHI_T;
  const traced = {
    front1: phi < -1e-6 ? rimPath(0, Math.max(phi, frontEnd)) : "",
    back: phi < frontEnd ? rimPath(frontEnd, Math.max(phi, backEnd)) : "",
    front2: phi < backEnd ? rimPath(backEnd, phi) : "",
  };

  /* 빗변이 머문 자리: 지나간 뒤 10° 사이에 드러난다. 원뿔이 되면 앞쪽은 옅게, 뒤쪽은 가린다 */
  const genAlpha = (g: (typeof GENS)[number]) => clamp01((g.phi - phi) / (Math.PI / 18)) * (g.back ? 0.7 * (1 - cone) : lerp(0.8, 0.16, cone));
  const gen = (g: (typeof GENS)[number], i: number) => {
    const a = genAlpha(g);
    return a > 0.001 ? <Line key={i} from={A} to={g.end} color={SLANT_C} width={1.8} dashed={g.back} opacity={a} /> : null;
  };

  /* 세운 모선 */
  const th = lerp(TH0, 0, st);
  const tip = tipAt(th);
  const nArc = 24;
  const arcPts = Array.from({ length: nArc + 1 }, (_, i) => tipAt(lerp(TH0, th, i / nArc)));
  const lifted = st > 0.001 || t >= 11.3;
  const guide = seg(t, 13.0, 13.4);
  const braces = seg(t, 13.5, 13.9);
  const glow = pulse(t, 14.0, 0.8);

  /* 이름 */
  const name = (i: number) => stagger(t, 8.3, 0.3, 0.35, i);
  const slantName = name(3) * (1 - seg(t, 10.95, 11.25));

  return (
    <g>
      {/* 뒤: 뒤쪽 둘레·뒤쪽 빗변 자리 */}
      {traced.back && <path d={traced.back} fill="none" strokeDasharray="6 5" style={{ stroke: RIM, strokeWidth: 2.2 }} opacity={0.8} />}
      {GENS.filter((g) => g.back).map(gen)}
      {paperBack && <Paper v={MAIN} phi={phi} fill={paperFill} />}
      <Stick v={MAIN} show={stick} />

      {/* 원뿔 옆면 */}
      {cone > 0.001 && (
        <g opacity={cone}>
          <path d={CONE_FILL_PATH} style={{ fill: CONE_FILL }} opacity={0.85} />
          <path d={BACK_RIM} fill="none" strokeDasharray="6 5" style={{ stroke: RIM, strokeWidth: 2.2 }} opacity={0.8} />
          <Line from={A} to={EDGE_R} color={RIM} width={2.4} />
          <Line from={A} to={EDGE_L} color={RIM} width={2.4} />
        </g>
      )}

      {/* 앞: 앞쪽 빗변 자리·둘레 */}
      {GENS.filter((g) => !g.back).map(gen)}
      {traced.front1 && <path d={traced.front1} fill="none" strokeLinejoin="round" style={{ stroke: RIM, strokeWidth: 2.4 }} />}
      {traced.front2 && <path d={traced.front2} fill="none" strokeLinejoin="round" style={{ stroke: RIM, strokeWidth: 2.4 }} />}

      {/* 종이(돌아온 종이의 세 변이 원뿔의 모선·높이·반지름) */}
      {!paperBack && <Paper v={MAIN} phi={phi} fill={paperFill} slant={lifted ? 0.35 : 1} />}
      <SpinArrow v={MAIN} show={arrow} />
      <Dot at={rim(phi)} r={5.5} color={RADIUS} opacity={seg(t, 2.75, 3.05) * (1 - cone)} />

      {/* 처음: 세 변의 길이 */}
      <Fade show={lengths}>
        <RightAngle at={O} u={A} v={Q} size={13} color={C.inkSoft} />
        <Label x={O[0] - 14} y={(A[1] + O[1]) / 2} anchor="end" color={HEIGHT} weight="bold" halo>
          4 cm
        </Label>
        <Label x={(O[0] + Q[0]) / 2} y={O[1] + 21} color={RADIUS} weight="bold" halo>
          3 cm
        </Label>
        <Label x={(A[0] + Q[0]) / 2 + 15} y={(A[1] + Q[1]) / 2 - 12} anchor="start" color={SLANT_C} weight="bold" halo>
          5 cm
        </Label>
      </Fade>

      {/* 원뿔의 이름 */}
      <Fade show={name(0)}>
        <Dot at={A} r={5.5} color={C.ink} />
        <Label x={A[0] - 14} y={A[1] - 16} anchor="end" size={20} halo>
          원뿔의 꼭짓점
        </Label>
      </Fade>
      <Fade show={name(1)}>
        <Label x={A[0] - 10} y={O[1] - 68} anchor="end" color={HEIGHT} weight="bold" halo>
          높이
        </Label>
      </Fade>
      <Fade show={name(2)}>
        <Label x={O[0] + 43} y={O[1] - 13} size={18} color={RADIUS} weight="bold" halo>
          반지름
        </Label>
      </Fade>
      <Fade show={slantName}>
        <Label x={(A[0] + Q[0]) / 2 + 15} y={(A[1] + Q[1]) / 2 - 12} anchor="start" color={SLANT_C} weight="bold" halo>
          모선
        </Label>
      </Fade>

      {/* 모선 세우기: 끝이 지나간 길(점선), 꼭짓점 높이의 가로선, 세운 모선 */}
      {lifted && (
        <g>
          <path d={pathOf(arcPts)} fill="none" strokeDasharray="2 6" strokeLinecap="round" style={{ stroke: SLANT_C, strokeWidth: 2.4 }} opacity={1 - 0.75 * guide} />
          <Line from={A} to={[Q[0] + 22, A[1]]} color={C.inkSoft} width={1.8} dashed progress={guide} />
          <Line from={Q} to={tip} color={SLANT_C} width={4.2 + 3 * glow} />
          <Dot at={Q} r={4.5} color={SLANT_C} />
        </g>
      )}
      <Fade show={braces}>
        <Label x={A[0] - 10} y={O[1] - 46} anchor="end" color={HEIGHT} weight="bold" halo>
          4 cm
        </Label>
        <Brace from={[Q[0] + 7, Q[1]]} to={[TOP[0] + 7, TOP[1]]} depth={13} color={SLANT_C} label="모선 5 cm" labelColor={SLANT_C} labelSize={20} />
        <Brace from={[TOP[0] - 7, TOP[1]]} to={[TOP[0] - 7, A[1]]} depth={9} color={C.inkSoft} label="1 cm" labelColor={C.ink} labelSize={18} gap={5} />
      </Fade>

      {/* 깨달음: 높이는 밑면에 수직 */}
      <Fade show={seg(t, 15.4, 15.9)}>
        <RightAngle at={O} u={A} v={Q} size={10} color={C.ink} />
        <MathLabel tex={"(\\text{모선}) > (\\text{높이})"} x={240} y={272} size={24} />
      </Fade>
    </g>
  );
}
