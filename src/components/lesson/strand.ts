import type { StrandId } from "@/content/types";

/** 갈래별 색 클래스. Tailwind가 찾을 수 있게 글자 그대로 적어 둔다. */
export const STRAND_STYLE: Record<StrandId, { bg: string; soft: string; text: string; border: string }> = {
  number: { bg: "bg-strand-number", soft: "bg-strand-number-soft", text: "text-strand-number", border: "border-strand-number" },
  algebra: { bg: "bg-strand-algebra", soft: "bg-strand-algebra-soft", text: "text-strand-algebra", border: "border-strand-algebra" },
  function: { bg: "bg-strand-function", soft: "bg-strand-function-soft", text: "text-strand-function", border: "border-strand-function" },
  geometry: { bg: "bg-strand-geometry", soft: "bg-strand-geometry-soft", text: "text-strand-geometry", border: "border-strand-geometry" },
  data: { bg: "bg-strand-data", soft: "bg-strand-data-soft", text: "text-strand-data", border: "border-strand-data" },
};

export const LEVEL_LABEL = { 1: "몸풀기", 2: "도전", 3: "보스" } as const;

/** 파고든 개념으로 가는 링크(지나온 길을 남긴다) */
export const digHref = (to: string, from: string) => `/concept/${to}?from=${encodeURIComponent(from)}`;
