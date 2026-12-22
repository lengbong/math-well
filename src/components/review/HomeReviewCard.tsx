"use client";
import Link from "@/components/common/Link";
import { getConcept } from "@/content/graph";
import { ArrowRightIcon, NoteIcon, ReviewIcon } from "@/components/shell/icons";
import { conceptsInFirstSet, perConcept, SET_MAX } from "@/lib/review/pick";
import { useReviewStatus } from "./hooks";

/** 홈 "다시 만나서 반가워요"의 오늘의 복습 카드. 복습할 개념도 오답 노트도 없으면 그리지 않는다. */
export function HomeReviewCard() {
  const { ready, due, notes } = useReviewStatus();
  if (!ready || (!due.length && !notes.length)) return null;

  if (!due.length)
    return (
      <Link
        href="/review/notes"
        className="group flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 transition-shadow hover:shadow-card"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-deep">
          <NoteIcon className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1 text-sm">
          <span className="font-semibold text-ink">오늘 복습은 끝났어요.</span>{" "}
          <span className="text-ink-soft">오답 노트에 {notes.length}문제가 남아 있어요.</span>
        </span>
        <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" />
      </Link>
    );

  const ids = conceptsInFirstSet(due);
  const count = Math.min(SET_MAX, ids.length * perConcept(due.length));
  const names = due.map((id) => getConcept(id)?.title).filter(Boolean) as string[];
  return (
    <section aria-labelledby="home-review-h" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-card border border-brand bg-brand-soft p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface text-brand-deep">
        <ReviewIcon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-brand-deep">오늘의 복습</p>
        <h2 id="home-review-h" className="mt-0.5 text-lg font-bold text-ink">
          다시 만날 개념 {due.length}개 · {count}문제
        </h2>
        <p className="mt-0.5 truncate text-sm text-ink-soft">
          {names.slice(0, 3).join(", ")}
          {names.length > 3 ? ` 외 ${names.length - 3}개` : ""}
          {notes.length ? ` · 오답 노트 ${notes.length}문제` : ""}
        </p>
      </div>
      <Link
        href="/review?start=1"
        className="col-span-2 flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 font-semibold text-surface shadow-card hover:bg-brand-deep sm:col-span-1"
      >
        바로 복습하기
        <ArrowRightIcon />
      </Link>
    </section>
  );
}
