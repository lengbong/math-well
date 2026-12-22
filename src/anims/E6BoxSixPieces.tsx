/**
 * 초6 직육면체와 전개도 — 도입 만화 3컷의 소품(정지 그림, 본문 블록에는 쓰지 않는다).
 * 도입의 택배 상자(가로 4·세로 3·높이 2)의 모서리 12개를 모두 자르면 흩어지는 직사각형 6조각: 4×3 둘, 4×2 둘, 3×2 둘(실제 비율).
 * 종이 색은 E6BoxCutUnfold의 상자와 같다.
 */
import type { AnimMeta } from "@/content/types";
import { C, mix } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "상자의 모서리를 모두 잘라 따로따로 흩어진 직사각형 6조각",
  strand: "geometry",
  duration: 0,
  chapters: [],
};

/** 길이 1 = 32 */
const S = 32;
/** 조각: 두 변, 가운데 자리, 돌아간 각(도), 진하기 */
const PIECES: { a: number; b: number; x: number; y: number; turn: number; shade: number }[] = [
  { a: 4, b: 3, x: 92, y: 88, turn: -14, shade: 0.1 },
  { a: 4, b: 2, x: 244, y: 58, turn: 8, shade: 0.3 },
  { a: 3, b: 2, x: 392, y: 78, turn: -24, shade: 0.5 },
  { a: 3, b: 2, x: 76, y: 224, turn: 20, shade: 0.5 },
  { a: 4, b: 3, x: 236, y: 196, turn: -7, shade: 0.1 },
  { a: 4, b: 2, x: 394, y: 214, turn: 16, shade: 0.3 },
];

export default function E6BoxSixPieces() {
  return (
    <g strokeLinejoin="round">
      {PIECES.map((p, i) => (
        <rect
          key={i}
          x={(-p.a * S) / 2}
          y={(-p.b * S) / 2}
          width={p.a * S}
          height={p.b * S}
          transform={`translate(${p.x} ${p.y}) rotate(${p.turn})`}
          style={{ fill: mix(C.goldSoft, C.gold, p.shade), stroke: C.ink, strokeWidth: 4 }}
        />
      ))}
    </g>
  );
}
