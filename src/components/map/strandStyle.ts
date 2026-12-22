import type { StrandId } from "@/content/types";
import type { NodeState } from "@/lib/recommend";

/**
 * 갈래 색 클래스. Tailwind가 소스에서 클래스 이름을 찾을 수 있도록 문자열을 통째로 적는다.
 * (색은 globals.css의 --color-strand-* 토큰. text는 글자용 진한 색, gem은 보석 아이콘의 원색)
 */
export const STRAND_CLASS: Record<
  StrandId,
  { fill: string; soft: string; border: string; text: string; gem: string; stroke: string; dot: string; ring: string }
> = {
  number: {
    fill: "bg-strand-number",
    soft: "bg-strand-number-soft",
    border: "border-strand-number",
    text: "text-strand-number-deep",
    gem: "text-strand-number",
    stroke: "stroke-strand-number",
    dot: "bg-strand-number",
    ring: "ring-strand-number",
  },
  algebra: {
    fill: "bg-strand-algebra",
    soft: "bg-strand-algebra-soft",
    border: "border-strand-algebra",
    text: "text-strand-algebra-deep",
    gem: "text-strand-algebra",
    stroke: "stroke-strand-algebra",
    dot: "bg-strand-algebra",
    ring: "ring-strand-algebra",
  },
  function: {
    fill: "bg-strand-function",
    soft: "bg-strand-function-soft",
    border: "border-strand-function",
    text: "text-strand-function-deep",
    gem: "text-strand-function",
    stroke: "stroke-strand-function",
    dot: "bg-strand-function",
    ring: "ring-strand-function",
  },
  geometry: {
    fill: "bg-strand-geometry",
    soft: "bg-strand-geometry-soft",
    border: "border-strand-geometry",
    text: "text-strand-geometry-deep",
    gem: "text-strand-geometry",
    stroke: "stroke-strand-geometry",
    dot: "bg-strand-geometry",
    ring: "ring-strand-geometry",
  },
  data: {
    fill: "bg-strand-data",
    soft: "bg-strand-data-soft",
    border: "border-strand-data",
    text: "text-strand-data-deep",
    gem: "text-strand-data",
    stroke: "stroke-strand-data",
    dot: "bg-strand-data",
    ring: "ring-strand-data",
  },
};

/** 갈래 색 토큰(인라인 그림의 fill·stroke용) */
export const STRAND_VAR: Record<StrandId, string> = {
  number: "var(--color-strand-number)",
  algebra: "var(--color-strand-algebra)",
  function: "var(--color-strand-function)",
  geometry: "var(--color-strand-geometry)",
  data: "var(--color-strand-data)",
};

/**
 * 개념 칩(지도 노드·목록·패널)의 상태별 겉모습. 상태는 칩 안의 보석(Gem)이 함께 말해 준다.
 * - 익힘: 갈래 빛 바탕 + 갈래 테두리 (보석이 빛난다)
 * - 배우는 중: 흰 바탕 + 굵은 갈래 테두리 (보석은 테두리만)
 * - 배울 수 있음: 흰 바탕 + 옅은 테두리 / 준비 중: 점선 테두리
 * 글자는 모두 ink·ink-soft라 어느 바탕에서도 4.5:1을 넘는다.
 */
export function nodeClass(strand: StrandId, state: NodeState): string {
  const s = STRAND_CLASS[strand];
  switch (state) {
    case "mastered":
      return `${s.soft} ${s.border} border text-ink font-semibold`;
    case "learning":
      return `bg-surface ${s.border} border-2 text-ink font-medium`;
    case "ready":
      return "bg-surface border border-line text-ink hover:border-ink-mute";
    case "soon":
      return "bg-paper border border-dashed border-ink-mute/60 text-ink-soft";
  }
}
