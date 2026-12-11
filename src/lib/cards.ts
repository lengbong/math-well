/** 한 장 정리 카드의 번호: 교육과정 순서(개념 그래프 순서)로 매긴다. 도감에서 빈칸 자리도 이 번호다 */
import { CONCEPTS } from "@/content/concepts";

const ORDER = new Map(CONCEPTS.map((c, i) => [c.id, i + 1]));

export const cardNumber = (conceptId: string): number => ORDER.get(conceptId) ?? 0;
export const cardLabel = (conceptId: string): string => `No. ${String(cardNumber(conceptId)).padStart(3, "0")}`;
