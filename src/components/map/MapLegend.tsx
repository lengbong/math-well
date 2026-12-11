import { Pago } from "@/story";
import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { Gem } from "./Gem";
import { nodeClass } from "./strandStyle";
import { stratumColor } from "./wellPalette";

const ORDER: NodeState[] = ["mastered", "learning", "ready", "soon"];

/** 지도 범례: 칩과 보석(상태) · 파고(오늘 파 볼 곳) · 지층(학년 깊이) · 연결선. 예시 색은 "도형과 측정" 갈래. */
export function MapLegend({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-soft ${className}`} aria-label="지도 범례">
      {ORDER.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={`inline-flex h-5 w-8 items-center justify-center rounded-md ${nodeClass("geometry", s)}`} aria-hidden>
            <Gem strand="geometry" state={s} size={10} />
          </span>
          {NODE_STATE_LABEL[s]}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <Pago size={22} mood="happy" pose="point" className="-my-1" />
        파고가 있는 곳(오늘 파 볼 개념)
      </li>
      <li className="flex items-center gap-1.5">
        <span className="flex h-5 w-3.5 flex-col overflow-hidden rounded-sm border border-line" aria-hidden>
          {[0, 3, 6].map((i) => (
            <span key={i} className="flex-1" style={{ background: stratumColor(i) }} />
          ))}
        </span>
        아래로 갈수록 높은 학년
      </li>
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
