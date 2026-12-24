/**
 * 중1 기둥의 부피 — 도전 과제 "수조 속 돌의 부피"(stone-in-tank)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 밑면이 10 cm × 8 cm인 직육면체 수조. 점선 = 돌을 넣기 전의 물 높이, 그보다 3 cm 위 = 돌을 넣은 뒤의 물 높이(모두 같은 눈금).
 * 처음 물 높이(5 cm)와 수조의 높이(10 cm)는 문제에 없는 값이라 적지 않는다. 돌은 부피가 답과 비슷한 크기로 그린다.
 * 올라간 물을 따로 칠하지 않는다 — 그 부분이 기둥이라는 것은 학생이 찾는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Label, Line, alpha, mix, pathOf, pts, type Pt } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "밑면의 가로 10 cm, 세로 8 cm인 수조에 돌이 잠겨 물의 높이가 3 cm 올라간 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 236],
};

const [A, B, TANK, BEFORE, RISE] = [10, 8, 10, 5, 3];
const AFTER = BEFORE + RISE;
const cam = camera({ yaw: 30 * DEG, pitch: 20 * DEG, scale: 13.4, at: [186, 112], center: [A / 2, B / 2, TANK / 2] });
const ring = (z: number): V3[] => [[0, 0, z], [A, 0, z], [A, B, z], [0, B, z]];
const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
const tank = convexSolid(cam, [...ring(0), ...ring(TANK)], FACES);
const at = (x: number, y: number, z: number): Pt => cam.project([x, y, z]);

/** 돌의 윤곽(가운데에서 잰 cm) */
const STONE: Pt[] = [[-3.9, -2.2], [-4, 0.6], [-2.6, 2.9], [0.3, 3.6], [2.9, 2.6], [4, 0.2], [3.4, -2.4], [1.4, -3.4], [-1.8, -3.4]];
const S0 = at(A / 2, B / 2, 3.5);
const stone = STONE.map(([x, y]): Pt => [S0[0] + x * 13.4, S0[1] - y * 13.4]);

const WATER = C.function;
const GIVEN = C.geometry;

export default function M1FigTankStone() {
  const mark0 = at(0, 0, BEFORE);
  const mark1 = at(0, 0, AFTER);
  const front = [at(0, 0, 0), at(A, 0, 0)] as const;
  const side = [at(A, 0, 0), at(A, B, 0)] as const;
  const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {tank.edges.filter((e) => e.hidden).map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed color={C.inkFaint} width={1.6} />
      ))}
      <path d={pathOf(stone, true)} style={{ fill: mix(C.surface, C.inkSoft, 0.35), stroke: C.inkSoft, strokeWidth: 2 }} />
      {/* 물 */}
      <polygon points={pts([at(0, 0, 0), at(A, 0, 0), at(A, 0, AFTER), at(0, 0, AFTER)])} style={{ fill: alpha(WATER, 0.18) }} />
      <polygon points={pts([at(A, 0, 0), at(A, B, 0), at(A, B, AFTER), at(A, 0, AFTER)])} style={{ fill: alpha(WATER, 0.28) }} />
      <polygon points={pts(ring(AFTER).map((v) => cam.project(v)))} style={{ fill: alpha(WATER, 0.14), stroke: WATER, strokeWidth: 2 }} />
      <Line from={mark0} to={at(A, 0, BEFORE)} dashed color={WATER} width={2} />
      <Line from={at(A, 0, BEFORE)} to={at(A, B, BEFORE)} dashed color={WATER} width={2} />
      {tank.edges.filter((e) => !e.hidden).map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} color={C.ink} width={2.4} />
      ))}
      <Label x={S0[0]} y={S0[1] + 2} size={28} weight="bold" color={C.brand}>
        ?
      </Label>
      <Dim from={mark0} to={mark1} offset={-12} color={GIVEN} width={2.4} />
      <Label x={mark0[0] - 20} y={(mark0[1] + mark1[1]) / 2} anchor="end">{`${RISE} cm`}</Label>
      <Label x={mid(...front)[0] - 6} y={mid(...front)[1] + 20} anchor="end">{`${A} cm`}</Label>
      <Label x={mid(...side)[0] + 6} y={mid(...side)[1] + 20} anchor="start">{`${B} cm`}</Label>
    </g>
  );
}
