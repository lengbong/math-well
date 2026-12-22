"use client";
import Link from "@/components/common/Link";
import { useMemo } from "react";
import { CONCEPTS } from "@/content/concepts";
import type { Concept, GradeId, LessonSummary } from "@/content/types";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { XP, useProgress } from "@/lib/progress/store";
import { followUps } from "@/lib/recommend";
import { cardLabel } from "@/lib/cards";
import { Pago } from "@/story";
import { CARD_STRAND } from "@/components/cards/cardStyle";
import { STRAND_STYLE } from "./strand";

const READY = new Set(READY_IDS);

/**
 * 익힘 달성 표시. celebrate(이번 방문에서 방금 익힘)면 파고가 두 손을 들고 물결이 몇 번 퍼진다(CSS만).
 * 레슨에 한 장 정리(summary)가 있으면 그 카드가 도감에 모였다고 알리고 도감의 그 카드 자리(/cards/#<개념 id>)로 잇는다.
 * 다음 개념은 하나를 앞에 세운다 — 여기서 바로 이어지는(레슨이 있고 아직 안 익힌) 개념. 익힘 알림·홈의 추천과 같은 것이다.
 * 이어 갈 것이 없으면(다 익혔거나 레슨이 없으면) 지도로 잇는다.
 */
export function Mastery({
  celebrate,
  nexts,
  concept,
  summary,
  grade,
}: {
  celebrate: boolean;
  nexts: Concept[];
  /** 이 레슨의 개념(한 장 정리 카드 안내·이어 갈 개념 고르기에 쓴다) */
  concept?: Concept;
  summary?: LessonSummary;
  /** 아이 학년(이어 갈 개념을 고를 때 아래 학년 뿌리는 아는 것으로 본다) */
  grade?: GradeId;
}) {
  const card = concept && summary ? concept : null;
  const progress = useProgress((s) => s.concepts);
  const lead = useMemo(
    () => (concept ? (followUps(CONCEPTS, progress, READY, concept.id, { grade })[0] ?? null) : null),
    [concept, progress, grade],
  );
  const others = nexts.filter((n) => n.id !== lead?.id);
  return (
    <section
      aria-labelledby="mastery-title"
      className={`relative isolate overflow-hidden rounded-card border border-good bg-good-soft p-5 sm:p-6 ${celebrate ? "mw-rise" : ""}`}
      role={celebrate ? "status" : undefined}
    >
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-good-deep">{celebrate ? `익혔어요! +${XP.master} XP` : "익힌 개념이에요"}</p>
          <h2 id="mastery-title" className="mt-1 text-xl font-bold text-ink">
            {celebrate ? "우물 하나를 바닥까지 팠어요" : "언제든 다시 와서 만져 봐도 좋아요"}
          </h2>
        </div>
        <div className="relative shrink-0" aria-hidden>
          {celebrate && (
            // 물결은 글자·단추 뒤에서 퍼진다(섹션이 쌓임 맥락이라 배경보다는 위)
            <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-56 -translate-x-1/2 -translate-y-1/2">
              {[0, 0.45, 0.9].map((d) => (
                <span key={d} className="mw-ripple absolute inset-0 rounded-full border-2 border-good" style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
          )}
          <span className={`relative flex ${celebrate ? "mw-hop" : ""}`}>
            <Pago size={celebrate ? 96 : 56} mood={celebrate ? "proud" : "happy"} pose={celebrate ? "cheer" : "stand"} />
          </span>
        </div>
      </div>
      {card && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-sm text-ink">{celebrate ? "한 장 정리 카드가 도감에 모였어요." : "한 장 정리 카드는 도감에 있어요."}</p>
          <Link
            href={`/cards/#${card.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-sm font-medium text-ink transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            <CardGlyph line={CARD_STRAND[card.strand].line} />
            <span className="tabular-nums text-ink-soft">{cardLabel(card.id)}</span>
            도감 보기
            <span aria-hidden>→</span>
          </Link>
        </div>
      )}
      {lead ? (
        <div className="mt-4" data-mastery-next>
          <p className="text-sm text-ink-soft">여기서 바로 이어지는 개념이에요</p>
          <Link
            href={`/concept/${lead.id}`}
            className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-brand px-5 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span className="truncate">이어서 ‘{lead.title}’ 파기</span>
            <span aria-hidden>→</span>
          </Link>
        </div>
      ) : (
        concept && (
          <div className="mt-4" data-mastery-next>
            <Link
              href={`/map?c=${encodeURIComponent(concept.id)}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              지도에서 다음 우물 고르기
              <span aria-hidden>→</span>
            </Link>
          </div>
        )
      )}
      {others.length > 0 && (
        <>
          <p className="mt-4 text-sm text-ink-soft">{lead ? "이 개념을 딛고 올라가는 다른 개념" : "이 개념을 딛고 올라가는 다음 개념"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {others.map((n) => {
              const ready = READY.has(n.id);
              return (
                <Link
                  key={n.id}
                  href={`/concept/${n.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className={`size-2 rounded-full ${STRAND_STYLE[n.strand].bg}`} aria-hidden />
                  {n.title}
                  {!ready && <span className="text-xs font-normal text-ink-faint">준비 중</span>}
                  <span aria-hidden>→</span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

/** 작은 카드 모양(갈래 색 띠가 있는 카드) */
function CardGlyph({ line }: { line: string }) {
  return (
    <span className="relative inline-block h-4 w-3 shrink-0 overflow-hidden rounded-[3px] border border-ink-mute bg-surface" aria-hidden>
      <span className={`absolute inset-x-0 top-0 h-1 ${line}`} />
    </span>
  );
}
