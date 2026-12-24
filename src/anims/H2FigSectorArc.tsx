/**
 * 고2 일반각과 호도법 — 도전 과제 "호의 길이로 각 구하기"(arc-to-angle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 반지름 4 cm, 호의 길이 6 cm인 부채꼴. 중심각에 물음표를 둔다(값은 적지 않는다).
 * 중심각은 호 ÷ 반지름 = 6 ÷ 4 라디안으로 그려 호와 반지름의 비가 꼭 맞다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "반지름이 4 cm이고 호의 길이가 6 cm인 부채꼴. 중심각에 물음표가 있는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 204],
};

const RADIUS = 4;
const ARC = 6;
const U = 34; // 1 cm
const O: Pt = [180, 184];
const R = RADIUS * U;
const X = ARC / RADIUS; // 중심각(라디안)
const A0 = Math.PI / 2 - X / 2;
const A1 = Math.PI / 2 + X / 2;

export default function H2FigSectorArc() {
  const m = polar(O, R / 2, A0); // 오른쪽 반지름의 한가운데
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(O, R, A0, A1, true)} style={{ fill: alpha(C.geometry, 0.1), stroke: "none" }} />
      <path d={arcPath(O, 32, A0, A1, true)} style={{ fill: alpha(C.brand, 0.2), stroke: C.brand, strokeWidth: 2 }} />
      <Line from={O} to={polar(O, R, A0)} color={C.ink} width={2.5} />
      <Line from={O} to={polar(O, R, A1)} color={C.ink} width={2.5} />
      <path d={arcPath(O, R, A0, A1)} style={{ fill: "none", stroke: C.geometry, strokeWidth: 4 }} />
      <Dot at={O} r={4.5} />
      <MathLabel tex="6\text{ cm}" x={O[0]} y={O[1] - R - 20} size={21} valign="middle" color={C.geometry} />
      <MathLabel tex="4\text{ cm}" x={m[0] + 14} y={m[1] + 10} size={21} anchor="start" valign="middle" color={C.geometry} />
      <MathLabel tex="?" x={O[0]} y={O[1] - 52} size={25} valign="middle" color={C.brand} />
    </g>
  );
}
