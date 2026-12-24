/**
 * 중3 삼각비의 뜻 — 도입 만화 소품 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 크기가 다른 35° 직각삼각형 두 개. 만화 칸에서 작게 보이므로 굵게 그리고 글자는 넣지 않는다. 비는 레슨에서 학생이 찾는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, RightAngle, arcPath, mix, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "한 각이 35도인 작은 직각삼각형과 큰 직각삼각형",
  strand: "geometry",
  duration: 0,
  chapters: [],
};

const X35 = (35 * Math.PI) / 180;
const FLOOR = 246;

function Tri({ x, base }: { x: number; base: number }) {
  const a: Pt = [x, FLOOR];
  const c: Pt = [x + base, FLOOR];
  const b: Pt = [x + base, FLOOR - base * Math.tan(X35)];
  return (
    <g>
      <polygon points={pts([a, c, b])} style={{ fill: mix(C.paper, C.geometrySoft, 0.6), stroke: C.geometry, strokeWidth: 8 }} />
      <path d={arcPath(a, 58, 0, X35, true)} style={{ fill: mix(C.goldSoft, C.gold, 0.35), stroke: C.gold, strokeWidth: 5 }} />
      <RightAngle at={c} u={a} v={b} size={26} color={C.inkSoft} width={5} />
    </g>
  );
}

export default function M3TrigTwoSizes() {
  return (
    <g strokeLinejoin="round">
      <Tri x={14} base={146} />
      <Tri x={190} base={276} />
    </g>
  );
}
