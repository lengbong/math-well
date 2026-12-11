import type { StrandId } from "@/content/types";
import type { NodeState } from "@/lib/recommend";
import { STRAND_CLASS } from "./strandStyle";

/**
 * 지도의 보석(우물 벽에 박힌 개념). 파 본 개념에만 박힌다.
 * 익힘 = 갈래 색으로 빛나는 보석, 배우는 중 = 갈래 색 테두리만, 배울 수 있음·준비 중 = 없음.
 * 모양(채움/테두리)으로도 갈라서 색을 못 가려도 읽힌다. 그림일 뿐이라 화면 낭독기에서는 감춘다.
 */
export function Gem({
  strand,
  state,
  size = 12,
  className = "",
}: {
  strand: StrandId;
  state: NodeState;
  size?: number;
  className?: string;
}) {
  if (state === "soon" || state === "ready") return null;
  if (state === "mastered") {
    return (
      <svg
        viewBox="0 0 12 12"
        width={size}
        height={size}
        className={`shrink-0 ${STRAND_CLASS[strand].text} ${className}`}
        style={{ filter: "drop-shadow(0 0 2.5px currentColor)" }}
        aria-hidden
      >
        <path d="M6 .8 11.2 6 6 11.2.8 6Z" fill="currentColor" />
        <path d="M6 .8 3.4 6H6Z" fill="var(--color-surface)" opacity=".5" />
        <path d="M6 11.2 8.6 6H6Z" fill="var(--color-ink)" opacity=".2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} className={`shrink-0 ${STRAND_CLASS[strand].text} ${className}`} aria-hidden>
      <path d="M6 1.7 10.3 6 6 10.3 1.7 6Z" fill="var(--color-surface)" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" />
    </svg>
  );
}
