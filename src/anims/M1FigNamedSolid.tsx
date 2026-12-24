/**
 * 중1 위치 관계 — 꼭짓점 이름이 붙은 입체. 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * params: { solid: "cuboid"(직육면체 ABCD-EFGH, 기본) | "prism"(삼각기둥 ABC-DEF), edge: "AE" }
 *   edge는 문제가 기준으로 준 모서리(geometry로 굵게). 없는 이름이면 강조하지 않는다.
 * 이름 자리와 보는 방향은 위젯 CuboidRelations·움직이는 그림 M1SkewSheetTurn과 같다: 윗면 ABCD(A가 앞 왼쪽), 바로 아래 EFGH.
 * 만나거나 나란한 모서리는 표시하지 않는다 — 관계는 학생이 찾는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, mix, pts, type Pt } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "꼭짓점에 이름이 붙은 입체도형의 겨냥도. 기준 모서리 하나가 굵게 표시돼 있다",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 246],
};

interface Solid {
  names: string;
  at: V3[];
  faces: number[][];
  scale: number;
  /** 꼭짓점 이름을 놓는 쪽(화면에서 오른쪽·아래가 +) */
  out: Pt[];
}

const box = (w: number, d: number, h: number): V3[] =>
  [h, -h].flatMap((z): V3[] => [[-w, -d, z], [w, -d, z], [w, d, z], [-w, d, z]]);

const SOLIDS: Record<"cuboid" | "prism", Solid> = {
  cuboid: {
    names: "ABCDEFGH",
    at: box(1.6, 0.9, 1),
    faces: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]],
    scale: 60,
    out: [[-14, -6], [13, 13], [14, -5], [-3, -15], [-14, 6], [3, 16], [15, 6], [13, -11]],
  },
  prism: {
    names: "ABCDEF",
    at: [1, -1].flatMap((z): V3[] => [[-1.5, -0.8, z], [1.5, -0.8, z], [-0.3, 1.2, z]]),
    faces: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]],
    scale: 66,
    out: [[-14, -5], [15, -3], [2, -15], [-14, 6], [15, 6], [13, -11]],
  },
};

export default function M1FigNamedSolid({ params }: AnimProps<{ solid?: string; edge?: string }>) {
  const s = params?.solid === "prism" ? SOLIDS.prism : SOLIDS.cuboid;
  const ends = String(params?.edge ?? "").split("").map((k) => s.names.indexOf(k)).sort((a, b) => a - b);
  const cam = camera({ yaw: 32 * DEG, pitch: 24 * DEG, scale: s.scale, at: [180, 123] });
  const { faces, edges } = convexSolid(cam, s.at, s.faces);
  const given = (e: { i: number; j: number }) => ends.length === 2 && e.i === ends[0] && e.j === ends[1];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: mix(C.surface, C.geometry, i === 0 ? 0.05 : 0.1) }} />)}
      {[...edges].sort((a, b) => Number(given(a)) - Number(given(b))).map((e) => (
        <Line
          key={`${e.i}-${e.j}`}
          from={e.from}
          to={e.to}
          dashed={e.hidden}
          color={given(e) ? C.geometry : e.hidden ? C.inkSoft : C.ink}
          width={given(e) ? 4.4 : e.hidden ? 1.6 : 2.2}
        />
      ))}
      {s.at.map((v, i) => {
        const [x, y] = cam.project(v);
        return (
          <Label key={i} x={x + s.out[i][0]} y={y + s.out[i][1]} size={20} weight="bold" color={ends.length === 2 && ends[0] >= 0 && ends.includes(i) ? mix(C.geometry, C.ink, 0.2) : C.ink}>
            {s.names[i]}
          </Label>
        );
      })}
    </g>
  );
}
