"use client";
/**
 * 마무리: 단계를 모두 마치면 도입 만화의 질문이 풀리는 마무리 컷 + 한 장 정리 카드 + 파고의 한마디.
 * 이번 방문에서 방금 익혔으면(justMastered) 카드가 화면에 들어올 때 "도감에 모였어요" 도장이 찍힌다.
 */
import Link from "@/components/common/Link";
import { CONCEPTS } from "@/content/concepts";
import type { Concept, Lesson } from "@/content/types";
import { ComicStrip, Pago } from "@/story";
import { SummaryCard } from "@/components/cards/SummaryCard";
import { challengesToCollect, wrapNote } from "@/components/cards/collect";
import { useProgress } from "@/lib/progress/store";
import { unitIdOf } from "@/lib/review/units";

const EMPTY: string[] = [];

/** 마무리 제목의 id — 마지막 단계를 마치면 StepFlow가 이리로 데려온다 */
export const WRAP_TITLE_ID = "wrap-title";

export function LessonWrap({
  concept,
  lesson,
  mastered,
  justMastered = false,
}: {
  concept: Concept;
  lesson: Lesson;
  mastered: boolean;
  /** 이번 방문에서 방금 익혔는지 */
  justMastered?: boolean;
}) {
  const challengesDone = useProgress((s) => s.concepts[concept.id]?.challengesDone) ?? EMPTY;
  if (!lesson.outro?.length && !lesson.summary) return null;
  const note = wrapNote({ mastered, justMastered, left: challengesToCollect(lesson, challengesDone) });
  return (
    <section aria-labelledby={WRAP_TITLE_ID} className="mb-10" data-lesson-wrap>
      <h2 id={WRAP_TITLE_ID} tabIndex={-1} className="mb-3 scroll-mt-24 text-lg font-bold text-ink outline-none">
        마무리
      </h2>
      {lesson.outro?.length ? <ComicStrip panels={lesson.outro} grade={concept.grade} label="마무리 만화" /> : null}
      {lesson.summary && (
        <div className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5 ${lesson.outro?.length ? "mt-5" : ""}`}>
          <div className="w-full sm:w-[22rem] sm:shrink-0">
            <SummaryCard concept={concept} summary={lesson.summary} collected={mastered} justCollected={justMastered} />
          </div>
          <div className="flex items-end gap-2 sm:mb-3">
            <span className="flex shrink-0" aria-hidden>
              <Pago size={64} mood={note.mood} pose={note.pose} />
            </span>
            <div className="mb-3 max-w-xs rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-card">
              <p>{note.text}</p>
              {note.toDex && (
                <Link
                  href={`/cards/#${concept.id}`}
                  className="-mx-1 mt-0.5 inline-flex min-h-11 items-center gap-1 rounded-full px-1 font-semibold text-brand-deep underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  도감에서 보기 <span aria-hidden>→</span>
                </Link>
              )}
              {mastered && (
                <Link
                  href={`/review/test?u=${unitIdOf(CONCEPTS, concept)}`}
                  className="-mx-1 flex min-h-11 w-fit items-center gap-1 rounded-full px-1 font-semibold text-brand-deep underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  단원 평가 풀어 보기 <span aria-hidden>→</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
