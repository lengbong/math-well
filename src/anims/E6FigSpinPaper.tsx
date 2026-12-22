/**
 * 초6 원뿔과 구 — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다). 돌리는 축(막대)에 붙인 종이.
 *   paper "triangle"   = 직각삼각형. 축에 붙인 변(height)과 바닥 변(radius)을 실제 비율로. 돌린 뒤의 원뿔은 그리지 않는다
 *                        (바닥 변이 밑면의 반지름이 되는 것은 학생이 떠올릴 것).
 *   paper "semicircle" = 지름을 축에 붙인 반원과, 돌려서 만든 구. 묻는 것은 구의 지름(brand 선과 물음표).
 * 쓰는 문제: e6-cone-sphere sphere.3 · spin-triangle.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Label, Line, RightAngle, alpha, mix, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "돌리는 축에 붙인 종이",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 204],
};

interface Params {
  paper?: "triangle" | "semicircle";
  /** 삼각형: 축에 붙인 변(cm) */
  height?: number;
  /** 삼각형의 바닥 변 · 반원의 반지름(cm) */
  radius?: number;
}

const GIVEN = C.geometry;
const ASK = C.brand;
const PAPER = alpha(C.gold, 0.32);
const pos = (v: number | undefined, or: number) => (typeof v === "number" && v > 0 ? v : or);

/** 축(막대)과 도는 방향 */
function Axis({ x, top, bottom }: { x: number; top: number; bottom: number }) {
  return (
    <g>
      <Line from={[x, bottom + 16]} to={[x, top - 34]} color={mix(C.inkFaint, C.inkSoft, 0.5)} width={6} />
      <Arrow from={[x + 24, top - 17]} to={[x - 24, top - 17]} bend={-0.32} width={2.6} color={C.inkSoft} />
    </g>
  );
}

export default function E6FigSpinPaper({ params }: AnimProps<Params>) {
  const radius = pos(params?.radius, 6);

  if (params?.paper === "semicircle") {
    const R = 66;
    const O: Pt = [92, 116];
    const S: Pt = [270, 116]; // 구의 중심
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <Axis x={O[0]} top={O[1] - R} bottom={O[1] + R} />
        <path d={`M${O[0]} ${O[1] - R}A${R} ${R} 0 0 1 ${O[0]} ${O[1] + R}Z`} style={{ fill: PAPER, stroke: C.ink, strokeWidth: 2.5 }} />
        <Line from={O} to={[O[0] + R, O[1]]} color={GIVEN} width={3.4} />
        <Dot at={O} r={4} ring={false} />
        <Label x={O[0] + R / 2} y={O[1] - 15} halo={false}>
          {`${radius} cm`}
        </Label>
        <Arrow from={[O[0] + R + 14, O[1]]} to={[S[0] - R - 12, O[1]]} color={C.inkFaint} width={2.5} />
        <circle cx={S[0]} cy={S[1]} r={R} style={{ fill: mix(C.surface, C.geometry, 0.2), stroke: C.ink, strokeWidth: 2.5 }} />
        <path d={`M${S[0] - R} ${S[1]}A${R} 17 0 0 1 ${S[0] + R} ${S[1]}`} fill="none" strokeDasharray="5 5" style={{ stroke: C.inkFaint, strokeWidth: 1.6 }} />
        <path d={`M${S[0] - R} ${S[1]}A${R} 17 0 0 0 ${S[0] + R} ${S[1]}`} fill="none" style={{ stroke: C.inkFaint, strokeWidth: 1.6 }} />
        <Line from={[S[0] - R, S[1]]} to={[S[0] + R, S[1]]} color={ASK} width={3.4} />
        <Dot at={S} r={4} ring={false} />
        <Label x={S[0]} y={S[1] - 34} size={28} weight="bold" color={ASK} halo={false}>
          ?
        </Label>
      </g>
    );
  }

  const height = pos(params?.height, 8);
  const k = Math.min(130 / height, 190 / radius);
  const top = 38;
  const O: Pt = [180 - (radius * k) / 2 + 14, top + height * k]; // 직각인 꼭짓점
  const A: Pt = [O[0], top];
  const Q: Pt = [O[0] + radius * k, O[1]];
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Axis x={O[0]} top={top} bottom={O[1]} />
      <polygon points={pts([A, O, Q])} style={{ fill: PAPER, stroke: C.ink, strokeWidth: 2.5 }} />
      <RightAngle at={O} u={A} v={Q} size={12} />
      <Line from={A} to={O} color={GIVEN} width={3.4} />
      <Line from={O} to={Q} color={GIVEN} width={3.4} />
      <Label x={O[0] - 14} y={(A[1] + O[1]) / 2} anchor="end">
        {`${height} cm`}
      </Label>
      <Label x={(O[0] + Q[0]) / 2} y={O[1] + 19}>{`${radius} cm`}</Label>
    </g>
  );
}
