/**
 * 초6 직육면체와 전개도 — "접어서 정육면체가 되는 것"(cube-nets)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 보기 글이 말하는 네 모양을 보기 번호와 같은 차례로 그린다:
 * ① 2칸씩 3줄 직사각형  ② 한 줄에 5칸 + 옆에 1칸  ③ 2칸씩 세 줄을 한 칸씩 어긋나게  ④ 2칸씩 두 줄 정사각형 + 2칸.
 * 정육면체가 되는 것은 ③뿐이다(①·④는 네 칸이 한 꼭짓점에 모이고, ②는 다섯째 칸이 첫째 칸과 겹친다). 네 모양을 같은 색·같은 크기로 그려 티를 내지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Label, r2 } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "정사각형 6칸을 변끼리 붙인 모양 네 가지. 접어서 정육면체가 되는 것을 고르는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 212],
};

/** 칸 하나의 한 변 */
const S = 25;
/** 칸 자리 [열, 줄] */
const SHAPES: { no: string; cells: [number, number][] }[] = [
  { no: "①", cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]] },
  { no: "②", cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]] },
  { no: "③", cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]] },
  { no: "④", cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
];
/** 네 자리의 가운데(번호는 왼쪽 위) */
const SPOT_X = [103, 280];
const SPOT_Y = [55, 158];

export default function E6FigCubeNets() {
  return (
    <g strokeLinejoin="round">
      <line x1={186} x2={186} y1={12} y2={200} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <line x1={12} x2={348} y1={106} y2={106} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {SHAPES.map(({ no, cells }, i) => {
        const cx = SPOT_X[i % 2];
        const cy = SPOT_Y[Math.floor(i / 2)];
        const cols = Math.max(...cells.map((c) => c[0])) + 1;
        const rows = Math.max(...cells.map((c) => c[1])) + 1;
        return (
          <g key={no}>
            {cells.map(([c, r]) => (
              <rect
                key={`${c}-${r}`}
                x={r2(cx + (c - cols / 2) * S)}
                y={r2(cy + (r - rows / 2) * S)}
                width={S}
                height={S}
                style={{ fill: C.geometrySoft, stroke: C.ink, strokeWidth: 2 }}
              />
            ))}
            <Label x={i % 2 ? 204 : 24} y={cy - 32} size={22} weight="bold">
              {no}
            </Label>
          </g>
        );
      })}
    </g>
  );
}
