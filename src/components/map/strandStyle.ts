import type { StrandId } from "@/content/types";
import type { NodeState } from "@/lib/recommend";

/**
 * 갈래 색 클래스. Tailwind가 소스에서 클래스 이름을 찾을 수 있도록 문자열을 통째로 적는다.
 * (색은 globals.css의 --color-strand-* 토큰)
 */
export const STRAND_CLASS: Record<
  StrandId,
  { fill: string; soft: string; border: string; text: string; stroke: string; dot: string; ring: string }
> = {
  number: {
    fill: "bg-strand-number",
    soft: "bg-strand-number-soft",
    border: "border-strand-number",
    text: "text-strand-number",
    stroke: "stroke-strand-number",
    dot: "bg-strand-number",
    ring: "ring-strand-number",
  },
  algebra: {
    fill: "bg-strand-algebra",
    soft: "bg-strand-algebra-soft",
    border: "border-strand-algebra",
    text: "text-strand-algebra",
    stroke: "stroke-strand-algebra",
    dot: "bg-strand-algebra",
    ring: "ring-strand-algebra",
  },
  function: {
    fill: "bg-strand-function",
    soft: "bg-strand-function-soft",
    border: "border-strand-function",
    text: "text-strand-function",
    stroke: "stroke-strand-function",
    dot: "bg-strand-function",
    ring: "ring-strand-function",
  },
  geometry: {
    fill: "bg-strand-geometry",
    soft: "bg-strand-geometry-soft",
    border: "border-strand-geometry",
    text: "text-strand-geometry",
    stroke: "stroke-strand-geometry",
    dot: "bg-strand-geometry",
    ring: "ring-strand-geometry",
  },
  data: {
    fill: "bg-strand-data",
    soft: "bg-strand-data-soft",
    border: "border-strand-data",
    text: "text-strand-data",
    stroke: "stroke-strand-data",
    dot: "bg-strand-data",
    ring: "ring-strand-data",
  },
};

/**
 * 익힌 노드(갈래 색으로 채움)의 바탕·글자. 글자 대비 4.5:1 이상(WCAG AA)이 되게 갈래마다 정했다.
 * - 수와 연산(#d97706): 흰 글자는 3.2:1이라 진한 글자(ink, 4.6:1)
 * - 도형과 측정(#059669): 흰 글자 3.8:1, 진한 글자 3.9:1이라 바탕을 ink 쪽으로 20% 섞어 흰 글자 5.0:1
 * - 나머지(문자와 식 5.7, 함수 5.2, 자료와 가능성 4.6)는 흰 글자 그대로
 * 클래스 이름은 Tailwind가 찾을 수 있게 통째로 적는다.
 */
const MASTERED: Record<StrandId, string> = {
  number: "bg-strand-number text-ink",
  algebra: "bg-strand-algebra text-white",
  function: "bg-strand-function text-white",
  geometry: "bg-[color-mix(in_oklab,var(--color-strand-geometry)_80%,var(--color-ink))] text-white",
  data: "bg-strand-data text-white",
};

/** 개념 노드/칩의 상태별 겉모습 */
export function nodeClass(strand: StrandId, state: NodeState): string {
  const s = STRAND_CLASS[strand];
  switch (state) {
    case "mastered":
      return `${MASTERED[strand]} ${s.border} border font-semibold`;
    case "learning":
      return `${s.soft} ${s.border} border-2 text-ink font-medium`;
    case "ready":
      return "bg-surface border border-line text-ink hover:border-ink-faint";
    case "soon":
      return "bg-paper border border-dashed border-line text-ink-faint";
  }
}

/** 지도 띠의 깊이감: 아래(고학년)로 갈수록 물빛이 짙어진다 */
export const DEPTH_BG = [
  "bg-brand-soft/10",
  "bg-brand-soft/20",
  "bg-brand-soft/30",
  "bg-brand-soft/40",
  "bg-brand-soft/55",
  "bg-brand-soft/70",
  "bg-brand-soft/85",
];
