// README 6.7의 예시 그대로 — solid.test.ts가 그려 보고 README와 글자까지 같은지 견준다(그림 등록부에는 없다).
import { C, Dim, Line, mix, pts } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

const H = 2.8; // 높이
const BASE = [[0, 0], [3.6, 0], [4.4, 2.2], [0.8, 2.6]]; // 밑면을 위에서 본 꼭짓점 [x, y]
const cam = camera({ yaw: 25 * DEG, pitch: 22 * DEG, scale: 52, at: [240, 150], center: [2.2, 1.2, H / 2] });
export const PRISM = convexSolid(
  cam,
  [...BASE.map(([x, y]): V3 => [x, y, 0]), ...BASE.map(([x, y]): V3 => [x, y, H])], // 꼭짓점 0~3 아래, 4~7 위
  [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], // 두 밑면, 옆면 넷
);

export default function Prism() {
  return (
    <g>
      {PRISM.faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: mix(C.geometrySoft, C.geometry, i < 2 ? 0 : 0.15) }} />)}
      {PRISM.edges.map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed={e.hidden} color={e.hidden ? C.inkFaint : C.ink} width={e.hidden ? 1.6 : 2.5} />
      ))}
      <Dim from={cam.project([0, 0, 0])} to={cam.project([0, 0, H])} offset={-30} label="높이" />
    </g>
  );
}
