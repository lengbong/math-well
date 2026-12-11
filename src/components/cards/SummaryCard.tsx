"use client";
/** (임시 구현 — 카드 작업이 바꾼다) 한 장 정리 카드 */
import type { Concept, LessonSummary } from "@/content/types";
import { Md, Tex } from "@/components/common/Md";
import { AnimStill } from "@/anims/kit";
import { cardLabel } from "@/lib/cards";

export function SummaryCard({ concept, summary, collected }: { concept: Concept; summary: LessonSummary; collected: boolean }) {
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
