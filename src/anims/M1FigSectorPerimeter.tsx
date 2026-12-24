/**
 * 중1 부채꼴 — 도전 과제 "둘레로 넓이 구하기"(perimeter-to-area)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 반지름 6 cm, 둘레 (12 + 4π) cm인 부채꼴. 둘레(두 반지름과 호)를 한 색으로 굵게 두르고 넓이에 물음표를 둔다.
 * 호의 길이가 4π라 중심각은 120°로 그리지만, 호의 길이와 중심각은 적지 않는다(학생이 구하는 것).
 */
import type { AnimMeta } from "@/content/types";
import { C, Label, MathLabel, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "반지름이 6 cm이고 둘레의 길이가 12 + 4π cm인 부채꼴. 넓이에 물음표가 있는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 214],
};

const RAD = Math.PI / 180;
const O: Pt = [180, 160];
const R = 118;
const X = 120; // 중심각: 4π ÷ 12π × 360

export default function M1FigSectorPerimeter() {
  const a0 = (90 - X / 2) * RAD;
  const a1 = (90 + X / 2) * RAD;
  // 반지름 글자: 왼쪽 반지름의 바깥쪽
  const m = polar(O, R / 2, a1);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(O, R, a0, a1, true)} style={{ fill: alpha(C.brand, 0.14), stroke: C.geometry, strokeWidth: 4 }} />
      <Label x={180} y={92} size={21} weight="bold" color={C.brand}>
        넓이 ?
      </Label>
      <MathLabel tex="6\text{ cm}" x={m[0] - 14} y={m[1] + 21} size={20} anchor="middle" valign="middle" color={C.geometry} />
      <MathLabel tex="\text{둘레 }(12 + 4\pi)\text{ cm}" x={180} y={192} size={20} valign="middle" color={C.geometry} />
    </g>
  );
}
