"use client";
import Link from "next/link";
import { getConcept, nextOf } from "@/content/graph";
import { LessonHeader, Trail } from "./LessonHeader";
import { useTrail } from "./useTrail";

/** 레슨 파일이 아직 없는 개념 */
export function ComingSoon({ id, from }: { id: string; from: string | null }) {
  const concept = getConcept(id)!;
  const trail = useTrail(id, from);
  const ups = nextOf(id);
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
      <Trail trail={trail} current={concept} />
      <LessonHeader concept={concept} />
      <section className="rounded-card border border-dashed border-line bg-surface p-6 text-center">
        <svg viewBox="0 0 64 64" className="mx-auto size-16 text-brand" aria-hidden>
          <ellipse cx="32" cy="18" rx="20" ry="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M12 18v28c0 3.3 9 6 20 6s20-2.7 20-6V18" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M20 40c4 2 20 2 24 0" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
        </svg>
        <h2 className="mt-3 text-xl font-bold text-ink">이 우물은 아직 파는 중이에요</h2>
        <p className="mt-2 text-ink-soft">레슨을 준비하고 있어요. 그동안 위의 뿌리 개념부터 다져 두면 좋아요.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link
            href="/map"
            className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            개념 지도로 가기
          </Link>
          <Link
            href="/lab"
            className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-ink-soft transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            실험실에서 놀기
          </Link>
        </div>
      </section>
      {ups.length > 0 && (
        <p className="mt-4 text-sm text-ink-faint">
          이 개념을 딛고 올라가는 개념: {ups.map((u) => u.title).join(", ")}
        </p>
      )}
    </main>
  );
}
