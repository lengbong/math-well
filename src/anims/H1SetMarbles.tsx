/**
 * 고1 집합의 연산 — 도입 만화 소품: 번호 구슬 1~10.
 * 소품 그림에는 구슬이 없고, 학생이 곧이어 만지는 벤 다이어그램(SetLogicRegionPainter)의 구슬과 같은 모양이어야 해서 따로 그린다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Label } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "1부터 10까지 번호가 적힌 구슬",
  strand: "algebra",
  duration: 0,
  chapters: [],
  still: 0,
};

export default function H1SetMarbles() {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const x = 60 + 90 * (i % 5);
        const y = i < 5 ? 105 : 195;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={40} style={{ fill: C.surface, stroke: C.algebra, strokeWidth: 4 }} />
            <Label x={x} y={y} size={40} weight="bold" color={C.ink}>
              {String(i + 1)}
            </Label>
          </g>
        );
      })}
    </g>
  );
}
