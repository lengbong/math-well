"use client";
/**
 * 한 장 정리 카드 미리 보기(홈의 "최근 모은 카드", 지도 패널). 폭은 감싸는 쪽이 정한다.
 * 정리가 있으면 작은 카드, 아직 없으면 익힌 개념은 보석 카드(같은 크기), 못 익힌 개념은 빈 자리.
 */
import { LockedCard, SummaryCard } from "@/components/cards/SummaryCard";
import { useLessonSummary } from "@/components/cards/useLessonSummary";
import { gradeOf } from "@/content/curriculum";
import type { Concept } from "@/content/types";
import { cardLabel } from "@/lib/cards";
import { Gem } from "./Gem";
import { STRAND_CLASS } from "./strandStyle";

/** 한 장 정리 카드를 모아 보는 도감(카드 작업의 화면) */
export const DEX_HREF = "/cards";

export function CardPreview({ concept, collected }: { concept: Concept; collected: boolean }) {
  const summary = useLessonSummary(concept.id);
  if (summary === undefined) {
    return <div className="aspect-[4/5] w-full rounded-xl border border-line bg-sunken/70 motion-safe:animate-pulse" aria-hidden />;
  }
  if (summary) return <SummaryCard concept={concept} summary={summary} collected={collected} variant="mini" />;
  return collected ? <GemCard concept={concept} /> : <LockedCard concept={concept} />;
}

/** 익혔지만 레슨에 한 장 정리가 아직 없을 때: 그림 자리에 보석을 둔 같은 크기의 카드 */
export function GemCard({ concept }: { concept: Concept }) {
  const sc = STRAND_CLASS[concept.strand];
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <div className={`${sc.soft} p-2`}>
        <div className="flex aspect-[16/10] flex-col items-center justify-center gap-1.5 rounded-lg bg-surface/55">
          <Gem strand={concept.strand} state="mastered" size={30} />
          <span className="text-[11px] text-ink-soft">한 장 정리를 그리는 중</span>
        </div>
      </div>
      <div aria-hidden className={`h-1 ${sc.fill}`} />
      <div className="flex flex-1 flex-col px-2.5 pt-2 pb-2">
        <p className="line-clamp-2 flex-1 text-sm leading-snug font-semibold text-ink">{concept.title}</p>
        <p className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-ink-soft">
          <span className="tabular-nums">{cardLabel(concept.id)}</span>
          <span>{gradeOf(concept.grade).short}</span>
        </p>
      </div>
    </div>
  );
}
