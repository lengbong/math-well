import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { nodeClass } from "./strandStyle";

const ORDER: NodeState[] = ["mastered", "learning", "ready", "soon"];

/** 노드 상태 범례. 예시 색은 "도형과 측정" 갈래로 보여 준다. */
export function MapLegend({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-soft ${className}`} aria-label="지도 범례">
      {ORDER.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={`inline-block h-3.5 w-6 rounded-md ${nodeClass("geometry", s)}`} aria-hidden />
          {NODE_STATE_LABEL[s]}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <svg width="26" height="10" aria-hidden>
          <path d="M1 5h24" className="stroke-brand-deep" strokeWidth="2" />
        </svg>
        뿌리로 가는 길
      </li>
      <li className="flex items-center gap-1.5">
        <svg width="26" height="10" aria-hidden>
          <path d="M1 5h24" className="stroke-gold" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
        다음 개념
      </li>
    </ul>
  );
}
