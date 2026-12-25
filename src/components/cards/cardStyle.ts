import type { StrandId } from "@/content/types";

/**
 * 한 장 정리 카드의 갈래 색. Tailwind가 소스에서 찾을 수 있게 클래스 이름을 통째로 적는다.
 * - band: 카드 위 띠(갈래 색 바탕 + 글자). 띠 글자는 12px이라 대비 4.5:1 이상이 되게 개념 지도의 익힌 노드와 같은 규칙을 따른다
 *   (수와 연산은 진한 글자 4.6:1, 도형과 측정은 바탕을 ink 쪽으로 20% 섞어 흰 글자 4.9:1, 나머지는 흰 글자).
 *   어두운 화면에서는 갈래 색이 밝아지므로 모두 어두운 글자(text-surface)다.
 * - soft: 핵심 그림 바탕, line: 작은 카드의 갈래 줄, mark: 잠긴 카드의 물음표.
 */
export const CARD_STRAND: Record<StrandId, { band: string; soft: string; line: string; mark: string }> = {
  number: {
    band: "bg-strand-number text-ink dark:text-surface",
    soft: "bg-strand-number-soft",
    line: "bg-strand-number",
    mark: "text-strand-number",
  },
  algebra: {
    band: "bg-strand-algebra text-surface",
    soft: "bg-strand-algebra-soft",
    line: "bg-strand-algebra",
    mark: "text-strand-algebra",
  },
  function: {
    band: "bg-strand-function text-surface",
    soft: "bg-strand-function-soft",
    line: "bg-strand-function",
    mark: "text-strand-function",
  },
  geometry: {
    band: "bg-[color-mix(in_oklab,var(--color-strand-geometry)_80%,var(--color-ink))] text-surface",
    soft: "bg-strand-geometry-soft",
    line: "bg-strand-geometry",
    mark: "text-strand-geometry",
  },
  data: {
    band: "bg-strand-data text-surface",
    soft: "bg-strand-data-soft",
    line: "bg-strand-data",
    mark: "text-strand-data",
  },
};
