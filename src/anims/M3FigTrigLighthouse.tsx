/**
 * 중3 삼각비의 활용 — 도전 과제 "등대에서 내려다본 배"(lighthouse)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 높이 50 m인 등대 꼭대기에서 배를 내려본각 30°로 본다. 등대 밑에서 배까지의 거리를 묻는다(물음표 — 값은 적지 않는다).
 * 배에서 등대 꼭대기를 올려본각(엇각)은 학생이 찾으므로 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, alpha, arcPath, mix, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "높이 50 m인 등대 꼭대기에서 배를 내려본각이 30도인 그림. 등대 밑에서 배까지의 거리를 묻는다",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 244],
};

const DOWN = Math.PI / 6;
const HIGH = 50;
const U = 2.8; // 1 m
const SEA = 196;
const X = 88;
const TOP: Pt = [X, SEA - HIGH * U];
const FOOT: Pt = [X, SEA];
const BOAT: Pt = [X + (HIGH / Math.tan(DOWN)) * U, SEA];

const GIVEN = C.geometry;
const ASK = C.brand;

export default function M3FigTrigLighthouse() {
  const deg = polar(TOP, 74, -DOWN / 2);
  const [bx, by] = BOAT;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 바다와 등대 */}
      <rect x={0} y={SEA} width={360} height={244 - SEA} style={{ fill: alpha(C.function, 0.1) }} />
      <Line from={[0, SEA]} to={[360, SEA]} color={C.function} width={2} />
      <polygon points={pts([[X - 9, TOP[1] + 16], [X + 9, TOP[1] + 16], [X + 14, SEA], [X - 14, SEA]])} style={{ fill: mix(C.surface, C.inkSoft, 0.18), stroke: C.inkSoft, strokeWidth: 2 }} />
      <polygon points={pts([[X - 9, TOP[1] + 16], [X - 9, TOP[1] + 6], [X, TOP[1]], [X + 9, TOP[1] + 6], [X + 9, TOP[1] + 16]])} style={{ fill: C.goldSoft, stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* 내려본각: 수평선과 시선 */}
      <path d={arcPath(TOP, 50, -DOWN, 0, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <Line from={TOP} to={[334, TOP[1]]} color={C.inkSoft} width={2} dashed />
      <Line from={TOP} to={BOAT} color={C.ink} width={2.5} />
      <Dot at={TOP} r={4.5} />

      {/* 배 */}
      <polygon points={pts([[bx - 17, by - 7], [bx + 17, by - 7], [bx + 11, by + 5], [bx - 11, by + 5]])} style={{ fill: mix(C.surface, C.inkSoft, 0.45), stroke: C.ink, strokeWidth: 2 }} />

      <MathLabel tex="30^\circ" x={deg[0]} y={deg[1]} size={19} valign="middle" />
      <Label x={292} y={TOP[1] - 16} size={18} color={C.inkSoft}>
        수평선
      </Label>
      <Dim from={TOP} to={FOOT} offset={24} color={GIVEN} width={2} />
      <Label x={X - 32} y={(TOP[1] + SEA) / 2} size={19} anchor="end">
        50 m
      </Label>
      <Dim from={FOOT} to={BOAT} offset={24} tex="?" size={25} color={ASK} width={2.2} />
    </g>
  );
}
