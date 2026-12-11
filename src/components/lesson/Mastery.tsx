"use client";
import Link from "next/link";
import type { Concept, LessonSummary } from "@/content/types";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { XP } from "@/lib/progress/store";
import { cardLabel } from "@/lib/cards";
import { Pago } from "@/story";
import { CARD_STRAND } from "@/components/cards/cardStyle";
import { STRAND_STYLE } from "./strand";

/**
 * 익힘 달성 표시. celebrate(이번 방문에서 방금 익힘)면 파고가 두 손을 들고 물결이 몇 번 퍼진다(CSS만).
 * 레슨에 한 장 정리(summary)가 있으면 그 카드가 도감에 모였다고 알리고 도감의 그 카드 자리(/cards/#<개념 id>)로 잇는다.
 */
export function Mastery({
  celebrate,
  nexts,
  concept,
  summary,
}: {
  celebrate: boolean;
  nexts: Concept[];
  /** 이 레슨의 개념(한 장 정리 카드 안내에 쓴다) */
  concept?: Concept;
  summary?: LessonSummary;
}) {
  const card = concept && summary ? concept : null;
  return (
    <section
      aria-labelledby="mastery-title"
      className={`relative isolate overflow-hidden rounded-card border border-good bg-good-soft p-5 sm:p-6 ${celebrate ? "mw-rise" : ""}`}
      role={celebrate ? "status" : undefined}
    >
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-good">{celebrate ? `익혔어요! +${XP.master} XP` : "익힌 개념이에요"}</p>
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
      {nexts.length > 0 && (
        <>
          <p className="mt-4 text-sm text-ink-soft">이 개념을 딛고 올라가는 다음 개념</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {nexts.map((n) => {
              const ready = READY_IDS.includes(n.id);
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
    <span className="relative inline-block h-4 w-3 shrink-0 overflow-hidden rounded-[3px] border border-ink-faint bg-surface" aria-hidden>
      <span className={`absolute inset-x-0 top-0 h-1 ${line}`} />
    </span>
  );
}
