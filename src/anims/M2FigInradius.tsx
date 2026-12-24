/**
 * 중2 삼각형의 외심과 내심 — 도전 과제 "내접원의 반지름"(inradius)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 세 변이 6 cm, 8 cm, 10 cm인 직각삼각형과 그 내접원. 중심에서 밑변에 그은 반지름에 물음표.
 * 좌표(1 = 1 cm): 직각인 꼭짓점 (0, 0), 나머지 (8, 0), (0, 6). 내접원은 넓이 24와 둘레 24에서 계산한 크기로 그린다(값은 표시하지 않는다).
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Label, Line, MathLabel, RightAngle, alpha, coordWindow, mid, pts } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "세 변이 6 cm, 8 cm, 10 cm인 직각삼각형과 그 안에서 세 변에 접하는 원. 원의 반지름을 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 252],
};

const W = coordWindow({ x: [-1.9, 8.9], y: [-1.1, 6.6], box: [4, 0, 352, 252], equal: true });
const P = W.P(0, 0);
const Q = W.P(8, 0);
const R = W.P(0, 6);
const r = (2 * (0.5 * 6 * 8)) / (6 + 8 + 10); // 넓이 = ½ × r × 둘레
const O = W.P(r, r);
const T = W.P(r, 0); // 밑변의 접점

const ASK = C.brand; // 묻는 길이

export default function M2FigInradius() {
  const h = mid(Q, R);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={O[0]} cy={O[1]} r={T[1] - O[1]} style={{ fill: alpha(C.geometry, 0.12), stroke: C.geometry, strokeWidth: 2.5 }} />
      <RightAngle at={P} u={Q} v={R} size={12} />
      <polygon points={pts([P, Q, R])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={O} to={T} color={ASK} width={3.4} />
      <Dot at={O} r={4.5} />
      <MathLabel tex="?" x={O[0] + 15} y={(O[1] + T[1]) / 2} size={24} valign="middle" color={ASK} />
      <Label x={P[0] - 9} y={(P[1] + R[1]) / 2} size={19} anchor="end">
        6 cm
      </Label>
      <Label x={(P[0] + Q[0]) / 2} y={P[1] + 20} size={19}>
        8 cm
      </Label>
      <Label x={h[0] + 11} y={h[1] - 12} size={19} anchor="start">
        10 cm
      </Label>
    </g>
  );
}
