"use client";
/** 마무리: 단계를 모두 마치면 도입 만화의 질문이 풀리는 마무리 컷 + 한 장 정리 카드 */
import type { Concept, Lesson } from "@/content/types";
import { ComicStrip } from "@/story";
import { SummaryCard } from "@/components/cards/SummaryCard";

export function LessonWrap({ concept, lesson, mastered }: { concept: Concept; lesson: Lesson; mastered: boolean }) {
  if (!lesson.outro?.length && !lesson.summary) return null;
  return (
    <section aria-labelledby="wrap-title" className="mb-10" data-lesson-wrap>
      <h2 id="wrap-title" className="mb-3 text-lg font-bold text-ink">
        마무리
      </h2>
      {lesson.outro?.length ? <ComicStrip panels={lesson.outro} grade={concept.grade} label="마무리 만화" /> : null}
      {lesson.summary && (
        <div className="mt-4">
          <SummaryCard concept={concept} summary={lesson.summary} collected={mastered} />
        </div>
      )}
    </section>
  );
}
