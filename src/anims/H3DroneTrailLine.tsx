/**
 * 고3 벡터로 직선 쓰기 — 발자국을 모두 모으면 직선(trail, 벡터방정식을 말로 쓰기 바로 앞).
 * 도입의 드론과 같은 수: A(−2, −1)에서 1초마다 u = (2, 1)만큼(파랑). 발자국은 초록.
 * 1) t = 1, 2: 화살표를 이어 붙인 자리.
 * 2) t = −1: 거꾸로(점선) 한 걸음.
 * 3) t = 0.5, 1.5 …: 반걸음 자리.
 * 4) t에 모든 실수 → 빈틈없이 이어져 직선.
 * 5) p = a + t u (t는 실수).
 * 화면은 x ≤ 3.5까지만 — 다음 확인 문제의 점(4, 2)은 보이지 않게 했다.
 * kit의 MathLabel에는 \vec이 없어서 벡터 이름 위의 화살표는 직접 그린다(VecLine).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, MathLabel, alpha, lerp, measureTex, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { step: 0, back: 3.5, half: 7, fill: 10.5, eq: 14.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "점 A(−2, −1)에서 방향벡터 (2, 1)로 t걸음 간 자리를 t가 음수·분수일 때까지 모두 모으면 A를 지나는 직선이 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.step,
      caption: "드론이 A에서 1초마다 파란 화살표 $\\vec{u} = (2, 1)$만큼 날아요. 초록 발자국에 $t$초를 적었어요.",
    },
    {
      at: T.back,
      caption: "$t = -1$이면 1초 전, A에서 거꾸로(점선) 한 걸음 간 자리예요.",
    },
    {
      at: T.half,
      caption: "$t$가 0.5, 1.5처럼 분수이면 반걸음 자리예요. 발자국 사이가 채워져요.",
    },
    {
      at: T.fill,
      caption: "$t$에 모든 실수를 넣으면 발자국이 빈틈없이 이어져 A를 지나는 직선이 돼요.",
    },
    {
      at: T.eq,
      caption: "그래서 이 직선은 $\\vec{p} = \\vec{a} + t\\vec{u}$($t$는 실수)예요. 직선 위의 점마다 $t$가 하나씩 있어요.",
    },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 44; // 한 칸
const OX = 250;
const OY = 134;
const G = (x: number, y: number): Pt => [OX + U * x, OY - U * y];
const A: Pt = [-2, -1];
const UV: Pt = [2, 1];
const at = (t: number): Pt => G(A[0] + t * UV[0], A[1] + t * UV[1]);
const X_RANGE = [-5, 3.5] as const;
const Y_RANGE = [-3.2, 2.5] as const;
const T_MIN = -1.5; // x = −5
const T_MAX = 2.75; // x = 3.5

/* ───── 벡터 이름 ───── */

const TALL = /[A-Zbdfhklt]/;

/** 수식 조각을 한 줄로 잇고, vec인 조각(글자 하나)에만 위에 작은 화살표를 얹는다 */
function VecLine({
  parts,
  x,
  y,
  size = 22,
  color = C.ink,
  anchor = "middle",
  opacity,
}: {
  parts: { tex: string; vec?: boolean; color?: string }[];
  x: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  opacity?: number;
}) {
  if (opacity !== undefined && opacity <= 0.001) return null;
  const gap = size * 0.04;
  const widths = parts.map((p) => measureTex(p.tex, size).width);
  const total = widths.reduce((s, w) => s + w, 0) + gap * 2 * (parts.length - 1);
  const start = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
  return (
    <g opacity={opacity}>
      {parts.map((p, i) => {
        const left = start + widths.slice(0, i).reduce((s, w) => s + w, 0) + gap * 2 * i;
        const c = p.color ?? color;
        const top = y + 0.25 * size - (TALL.test(p.tex) ? 0.7 : 0.45) * size;
        return (
          <g key={i}>
            <MathLabel tex={p.tex} x={left} y={y} size={size} anchor="start" color={c} halo />
            {p.vec && (
              <Arrow from={[left + size * 0.1 - 1, top - 4]} to={[left + widths[i] + size * 0.1 + 3, top - 4]} color={c} width={1.6} headSize={6} halo />
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ───── 드론 ───── */

function Drone({ at: p }: { at: Pt }) {
  const [x, y] = p;
  const rotor = (dx: number) => (
    <ellipse cx={x + dx} cy={y - 9} rx={9} ry={2.6} style={{ fill: alpha(C.inkFaint, 0.5), stroke: C.inkSoft, strokeWidth: 1.5 }} />
  );
  return (
    <g>
      <line x1={x - 12} x2={x + 12} y1={y - 6} y2={y - 6} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {rotor(-12)}
      {rotor(12)}
      <rect x={x - 8} y={y - 6} width={16} height={10} rx={4} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
    </g>
  );
}

/** 발자국 옆의 t 값 */
function TTag({ t, show, dx = 12, dy = 16, anchor = "start" as const }: { t: string; show: number; dx?: number; dy?: number; anchor?: "start" | "end" }) {
  const [x, y] = at(Number(t));
  return (
    <Fade show={show}>
      <MathLabel tex={`t = ${t}`} x={x + dx} y={y + dy} size={18} anchor={anchor} color={C.geometry} halo />
    </Fade>
  );
}

export default function H3DroneTrailLine({ t }: AnimProps) {
  // 1장
  const tag0 = seg(t, 0.2, 0.5);
  const step1 = seg(t, 0.4, 1.2);
  const uName = seg(t, 0.9, 1.3);
  const foot1 = seg(t, 1.2, 1.5);
  const step2 = seg(t, 1.7, 2.5);
  const foot2 = seg(t, 2.5, 2.8);
  // 2장: 2 → −1로 되돌아가기
  const backP = seg(t, 3.8, 6.0);
  const backArrow = seg(t, 3.8 + 2.2 * (2 / 3), 6.0);
  const footM1 = seg(t, 6.0, 6.3);
  // 3장: 반걸음
  const halves = [-0.5, 0.5, 1.5, 2.5];
  const halfTag = seg(t, 9.2, 9.6);
  // 4장: 칠하기
  const pa = seg(t, 10.8, 11.4);
  const pb = seg(t, 11.5, 14.0);
  // 5장
  const eq = seg(t, 14.8, 15.4);

  // 드론의 t
  const droneT = pb > 0 ? lerp(T_MIN, T_MAX, pb) : pa > 0 ? lerp(-1, T_MIN, pa) : backP > 0 ? lerp(2, -1, backP) : step2 > 0 ? 1 + step2 : step1;
  const lo = lerp(-1, T_MIN, pa);
  const hi = Math.max(-1, lerp(T_MIN, T_MAX, pb));
  const painted = pa > 0;

  const pA = at(0);

  return (
    <g>
      {/* 모눈과 축 */}
      <g style={{ stroke: C.line, strokeWidth: 1 }}>
        {[-4, -3, -2, -1, 1, 2, 3].map((k) => (
          <line key={`v${k}`} x1={G(k, 0)[0]} x2={G(k, 0)[0]} y1={G(0, Y_RANGE[1])[1]} y2={G(0, Y_RANGE[0])[1]} />
        ))}
        {[-3, -2, -1, 1, 2].map((k) => (
          <line key={`h${k}`} x1={G(X_RANGE[0], 0)[0]} x2={G(X_RANGE[1], 0)[0]} y1={G(0, k)[1]} y2={G(0, k)[1]} />
        ))}
      </g>
      <Arrow from={G(X_RANGE[0], 0)} to={G(X_RANGE[1] + 0.6, 0)} color={C.inkFaint} width={1.8} headSize={8} />
      <Arrow from={G(0, Y_RANGE[0])} to={G(0, Y_RANGE[1] + 0.2)} color={C.inkFaint} width={1.8} headSize={8} />
      <MathLabel tex="x" x={G(X_RANGE[1] + 0.6, 0)[0] - 4} y={OY + 16} size={18} color={C.inkSoft} />
      <MathLabel tex="y" x={OX + 12} y={G(0, Y_RANGE[1] + 0.2)[1] + 6} size={18} color={C.inkSoft} />

      {/* 4장: 칠한 직선 */}
      {painted && <line x1={at(lo)[0]} y1={at(lo)[1]} x2={at(hi)[0]} y2={at(hi)[1]} strokeLinecap="round" style={{ stroke: C.geometry, strokeWidth: 4 }} />}

      {/* 화살표 u, −u */}
      <Arrow from={at(0)} to={at(1)} color={C.function} width={3} progress={step1} />
      <Arrow from={at(1)} to={at(2)} color={C.function} width={3} progress={step2} />
      <Arrow from={at(0)} to={at(-1)} color={C.function} width={3} dashed progress={backArrow} />

      <Drone at={at(droneT)} />

      {/* 발자국 */}
      <Dot at={pA} r={5.5} color={C.geometry} />
      <Fade show={foot1}>
        <Dot at={at(1)} r={5.5} color={C.geometry} />
      </Fade>
      <Fade show={foot2}>
        <Dot at={at(2)} r={5.5} color={C.geometry} />
      </Fade>
      <Fade show={footM1}>
        <Dot at={at(-1)} r={5.5} color={C.geometry} />
      </Fade>
      {halves.map((h, i) => (
        <Fade key={h} show={stagger(t, 7.4, 0.45, 0.3, i)}>
          <Dot at={at(h)} r={4} color={C.geometry} />
        </Fade>
      ))}

      {/* 이름표 */}
      <MathLabel tex="A(-2, -1)" x={pA[0] - 26} y={pA[1] - 4} size={20} anchor="end" color={C.ink} halo />
      <VecLine parts={[{ tex: "u", vec: true }]} x={(at(0)[0] + at(1)[0]) / 2 + 10} y={(at(0)[1] + at(1)[1]) / 2 + 18} color={C.function} opacity={uName} />
      <TTag t="0" show={tag0} />
      <TTag t="1" show={foot1} />
      <TTag t="2" show={foot2} />
      <TTag t="-1" show={footM1} />
      <TTag t="0.5" show={halfTag} dx={-10} dy={-14} anchor="end" />

      {/* 5장: 벡터방정식 */}
      <g opacity={eq}>
        <rect x={300} y={206} width={168} height={78} rx={10} style={{ fill: alpha(C.surface, 0.92), stroke: C.line, strokeWidth: 1.5 }} />
        <VecLine
          parts={[
            { tex: "p", vec: true, color: C.geometry },
            { tex: "\\;=\\;" },
            { tex: "a", vec: true },
            { tex: "\\;+\\;" },
            { tex: "t", color: C.geometry },
            { tex: "u", vec: true, color: C.function },
          ]}
          x={384}
          y={236}
        />
        <MathLabel tex="(t\text{는 실수})" x={384} y={266} size={20} color={C.inkSoft} />
      </g>
    </g>
  );
}
