"use client";
/** (임시 구현 — 카드 작업이 바꾼다) 한 장 정리 카드 */
import type { Concept, LessonSummary } from "@/content/types";
import { Md, Tex } from "@/components/common/Md";
import { AnimStill } from "@/anims/kit";
import { cardLabel } from "@/lib/cards";

/**
 * variant: full = 레슨 마무리(큰 카드), mini = 도감·홈·지도의 작은 카드.
 * 못 모은 카드는 LockedCard(번호·갈래 색만).
 */
export function SummaryCard({
  concept,
  summary,
  collected,
}: {
  concept: Concept;
  summary: LessonSummary;
  collected: boolean;
  variant?: "full" | "mini";
}) {
  return (
    <article className="max-w-sm overflow-hidden rounded-card border border-line bg-surface shadow-card" data-summary-card={concept.id}>
      <p className="flex justify-between bg-brand px-4 py-1.5 text-xs font-semibold text-surface">
        <span>{concept.unit}</span>
        <span>{cardLabel(concept.id)}</span>
      </p>
      <AnimStill anim={summary.picture.anim} t={summary.picture.t} params={summary.picture.params} />
      <div className="space-y-1 p-4">
        <h3 className="text-lg font-bold text-ink">{concept.title}</h3>
        {summary.tex && <Tex>{summary.tex}</Tex>}
        <Md className="text-sm text-ink-soft">{summary.line}</Md>
        <p className="text-xs text-ink-faint">{collected ? "도감에 모였어요" : "익히면 도감에 모여요"}</p>
      </div>
    </article>
  );
}

/** 아직 모으지 못한 카드 자리 */
export function LockedCard({ concept }: { concept: Concept }) {
  return (
    <div className="rounded-card border border-dashed border-line bg-sunken p-3 text-center text-sm text-ink-faint" aria-label={`${cardLabel(concept.id)} 아직 모으지 않은 카드`}>
      {cardLabel(concept.id)}
    </div>
  );
}
