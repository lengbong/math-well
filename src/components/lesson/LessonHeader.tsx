"use client";
import { josaTail } from "@/widgets/kit/format";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "@/components/common/Link";
import type { Concept } from "@/content/types";
import { getConcept, prereqsOf } from "@/content/graph";
import { gradeOf, strandOf } from "@/content/curriculum";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { digHref, STRAND_STYLE } from "./strand";
import { sfx } from "@/lib/sound";
import { MdInline } from "@/components/common/Md";
import { useTrail } from "./useTrail";

/**
 * 지나온 길(빵부스러기)과 돌아가기.
 * 주소의 ?from=(어느 개념에서 파고들어 왔는지)은 브라우저만 알아서, 그것을 읽는 이 자리만 Suspense로 떼어 둔다 —
 * 레슨 화면 전체를 감싸면 HTML에 아무것도 담기지 않는다. 길이 나올 주소면 그 자리를 미리 비워 둔다(BeforePaint).
 */
export function Trail({ current }: { current: Concept }) {
  return (
    <Suspense fallback={<div className="mw-trail-room" aria-hidden />}>
      <TrailFromAddress current={current} />
    </Suspense>
  );
}

function TrailFromAddress({ current }: { current: Concept }) {
  const f = useSearchParams().get("from");
  const trail = useTrail(current.id, f && getConcept(f) ? f : null);
  if (trail.length === 0) return null;
  const back = getConcept(trail[trail.length - 1]);
  return (
    <nav aria-label="지나온 길" className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {back && (
        <Link
          href={`/concept/${back.id}`}
          className="inline-flex min-h-11 items-center gap-1 rounded-full bg-brand-soft px-3 font-medium text-brand-deep transition hover:bg-brand hover:text-surface focus-visible:outline-2 focus-visible:outline-brand"
        >
          ↑ ‘{back.title}’{josaTail(back.title, "으로/로")} 돌아가기
        </Link>
      )}
      {/* 좁은 화면에서는 늘 제 줄을 차지한다 — 몇 줄이 될지 알아야 자리를 미리 비워 둘 수 있다(LessonStyles의 mw-trail-room) */}
      <ol className="flex w-full flex-wrap items-center gap-1 text-ink-faint sm:w-auto">
        {trail.map((id) => {
          const c = getConcept(id);
          if (!c) return null;
          return (
            <li key={id} className="flex items-center gap-1">
              <Link href={`/concept/${id}`} className="rounded px-1 underline-offset-2 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:items-center pointer-coarse:justify-center hover:text-ink hover:underline">
                {c.title}
              </Link>
              <span aria-hidden>›</span>
            </li>
          );
        })}
        <li aria-current="page" className="px-1 text-ink-soft">
          {current.title}
        </li>
      </ol>
    </nav>
  );
}

/**
 * 레슨 머리말. 한 줄 요약(결론)은 단계를 다 마친 뒤에만 보여 준다 —
 * 요약이 도입 만화의 질문("자리마다 다르게 보일까?")에 대한 답을 먼저 말해 버리기 때문이다.
 * 마치기 전에는 "이걸 왜 배워요?" 한 줄만 둔다. 요약은 지도·도감·마무리의 한 장 정리에서도 볼 수 있다.
 */
export function LessonHeader({ concept, finished = false }: { concept: Concept; finished?: boolean }) {
  const st = STRAND_STYLE[concept.strand];
  const roots = prereqsOf(concept.id);
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${st.soft} ${st.text}`}>
          <span className={`size-2 rounded-full ${st.bg}`} aria-hidden />
          {strandOf(concept.strand).label}
        </span>
        <span className="text-ink-soft">
          {gradeOf(concept.grade).short}
          {concept.course ? ` · ${concept.course}` : ""} · {concept.unit}
        </span>
      </div>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{concept.title}</h1>
      {finished && (
        <p className="mt-2 text-lg leading-relaxed text-ink-soft" data-lesson-summary>
          <MdInline linkFrom={concept.id}>{concept.summary}</MdInline>
        </p>
      )}
      {concept.why ? (
        <p className={`mt-2 text-ink-soft ${finished ? "text-sm" : "text-base leading-relaxed"}`}>
          <span className="font-semibold text-ink">이걸 왜 배워요?</span> {concept.why}
        </p>
      ) : (
        !finished && (
          <p className="mt-2 text-lg leading-relaxed text-ink-soft">
            <MdInline linkFrom={concept.id}>{concept.summary}</MdInline>
          </p>
        )
      )}
      <RootChips id={concept.id} roots={roots} />
    </header>
  );
}

export function RootChips({ id, roots }: { id: string; roots: Concept[] }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink-faint">이 개념의 뿌리</span>
      {roots.length === 0 && <span className="text-sm text-ink-soft">더 내려갈 곳 없는 바닥 개념이에요</span>}
      {roots.map((r) => {
        const ready = READY_IDS.includes(r.id);
        return (
          <Link
            key={r.id}
            href={digHref(r.id, id)}
            onClick={() => sfx.dig()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm text-ink transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span className={`size-2 rounded-full ${STRAND_STYLE[r.strand].bg}`} aria-hidden />
            {r.title}
            {!ready && <span className="text-xs text-ink-faint">준비 중</span>}
            <span aria-hidden className="text-ink-faint">
              ↓
            </span>
          </Link>
        );
      })}
    </div>
  );
}
