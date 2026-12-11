"use client";
/** (임시 구현 — story kit가 진짜 만화로 바꾼다) 만화 칸들 */
import type { ActorId, ComicPanel, GradeId } from "@/content/types";
import { Md } from "@/components/common/Md";
import { actorName } from "./names";

export function ComicStrip({ panels, label }: { panels: ComicPanel[]; grade: GradeId; label?: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label={label ?? "만화"} data-comic>
      {panels.map((p, i) => (
        <div key={i} className="rounded-card border-2 border-ink bg-surface p-3 text-sm text-ink">
          {p.narration && <p className="mb-1 text-xs text-ink-soft">{p.narration}</p>}
          {(p.lines ?? []).map((l, j) => (
            <p key={j}>
              <b>{actorName(l.who as ActorId, p.actors.find((a) => a.who === l.who)?.name)}</b> <Md>{l.text}</Md>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
