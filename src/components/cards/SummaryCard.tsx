"use client";
/**
 * 한 장 정리 카드: 레슨의 핵심 그림 + 핵심 식 + 한 줄 정리. 익히면 도감에 모인다(docs/VISUALS.md 4장).
 * - variant "full": 레슨 마무리·카드 자세히 보기(큰 카드, 폭 최대 24rem)
 * - variant "mini": 도감·홈·지도의 작은 카드(폭 160~220px) — 그림 + 제목 + 번호
 * - LockedCard: 아직 모으지 못한 자리(번호 + 갈래 색 + 물음표, 그림 없음)
 * 작은 카드·잠긴 카드는 감싸는 쪽(링크·버튼)의 이름이 되도록 읽을 글만 남기고 그림은 화면 낭독기에서 감춘다.
 */
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import type { Concept, LessonSummary } from "@/content/types";
import { gradeOf, strandOf } from "@/content/curriculum";
import { Md, Tex } from "@/components/common/Md";
import { StrandGlyph } from "@/components/shell/StrandGlyph";
import { AnimStill } from "@/anims/kit";
import { cardLabel } from "@/lib/cards";
import { CARD_STRAND } from "./cardStyle";
import { CardStyles } from "./CardStyles";

export function SummaryCard({
  concept,
  summary,
  collected,
  variant = "full",
  justCollected = false,
}: {
  concept: Concept;
  summary: LessonSummary;
  /** 익혀서 도감에 모였는지 */
  collected: boolean;
  variant?: "full" | "mini";
  /** (full) 이번에 방금 익혔다 — 카드가 화면에 들어오면 도장이 찍히고 빛이 한 번 스친다 */
  justCollected?: boolean;
}) {
  return variant === "mini" ? (
    <MiniCard concept={concept} summary={summary} collected={collected} />
  ) : (
    <FullCard concept={concept} summary={summary} collected={collected} justCollected={justCollected && collected} />
  );
}

/* ───────── 큰 카드 ───────── */

function FullCard({ concept, summary, collected, justCollected }: { concept: Concept; summary: LessonSummary; collected: boolean; justCollected: boolean }) {
  // 도장 자리(카드 아랫줄)가 화면에 다 들어와야 도장을 찍는다 — 긴 카드의 윗부분만 보일 때 찍혀 버리지 않게
  const footRef = useRef<HTMLDivElement>(null);
  const seen = useSeen(footRef, justCollected);
  const titleId = useId();
  const s = CARD_STRAND[concept.strand];
  const strand = strandOf(concept.strand).label;
  // 단원 이름이 개념 이름과 같으면(단원에 개념이 하나) 띠에는 갈래를 적는다
  const unitIsTitle = concept.unit === concept.title;
  return (
    <article
      aria-labelledby={titleId}
      data-summary-card={concept.id}
      data-fresh={justCollected ? (seen ? "play" : "wait") : undefined}
      className="relative w-full max-w-sm overflow-hidden rounded-card border border-line bg-surface shadow-card"
    >
      <CardStyles />
      <p className={`flex items-center justify-between gap-3 px-4 py-2 text-xs font-semibold ${s.band}`}>
        <span className="flex min-w-0 items-center gap-1.5">
          <StrandGlyph strand={concept.strand} className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {gradeOf(concept.grade).short} · {unitIsTitle ? strand : concept.unit}
          </span>
        </span>
        <span className="shrink-0 tabular-nums">{cardLabel(concept.id)}</span>
      </p>

      <div className={`${s.soft} px-3 pt-3 pb-2.5`}>
        <div className="overflow-hidden rounded-xl">
          <AnimStill anim={summary.picture.anim} t={summary.picture.t} params={summary.picture.params} className="block h-auto w-full" retry />
        </div>
      </div>

      <div className="px-4 pt-3.5 pb-4">
        <h3 id={titleId} className="text-xl font-bold text-ink">
          {concept.title}
        </h3>
        {summary.tex && (
          <p className="mt-3 overflow-x-auto rounded-xl border border-line bg-paper px-3 py-2.5 text-center text-[1.05rem] text-ink">
            <Tex>{`\\displaystyle ${summary.tex}`}</Tex>
          </p>
        )}
        <Md className="mt-3 text-[0.95rem] text-ink-soft">{summary.line}</Md>
      </div>

      <div ref={footRef} className="flex min-h-12 items-center justify-between gap-3 border-t border-dashed border-line px-4 py-2.5">
        {collected ? (
          <span className="mw-card-stamp inline-flex items-center gap-1.5 rounded-lg border-2 border-good px-2.5 py-1 text-xs font-bold text-good-deep">
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
              <path d="M3.5 8.4 6.6 11.4 12.5 4.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            도감에 모였어요
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
            <svg viewBox="0 0 16 16" className="size-4 text-ink-faint" aria-hidden>
              <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.6 2.2" />
            </svg>
            익히면 도감에 모여요
          </span>
        )}
        {!unitIsTitle && <span className="shrink-0 text-xs text-ink-soft">{strand}</span>}
      </div>
      {justCollected && <span aria-hidden className="mw-card-glint" />}
    </article>
  );
}

/**
 * 요소가 화면에 (거의) 다 들어왔는지(watch일 때만 지켜본다). 한 번 들어오면 계속 true.
 * 휴대폰에서는 아래 탭 막대(3.5rem)에 가린 자리를 아직 안 보인 것으로 친다.
 */
function useSeen(ref: RefObject<Element | null>, watch: boolean) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!watch || seen || !el) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(raf);
    }
    const tabBar = window.matchMedia("(min-width: 640px)").matches ? 0 : 64;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.95, rootMargin: `0px 0px -${tabBar}px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, watch, seen]);
  return seen;
}

/* ───────── 작은 카드 ───────── */

function MiniCard({ concept, summary, collected }: { concept: Concept; summary: LessonSummary; collected: boolean }) {
  const s = CARD_STRAND[concept.strand];
  return (
    <article
      data-summary-card={concept.id}
      data-variant="mini"
      className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-surface shadow-card ${collected ? "border-line" : "border-dashed border-ink-mute"}`}
    >
      <div aria-hidden className={`${s.soft} p-2`}>
        <div className="aspect-[16/10] overflow-hidden rounded-lg">
          <AnimStill anim={summary.picture.anim} t={summary.picture.t} params={summary.picture.params} className="block h-full w-full" />
        </div>
      </div>
      <div aria-hidden className={`h-1 ${s.line}`} />
      <div className="flex flex-1 flex-col px-2.5 pt-2 pb-2">
        <p className="line-clamp-2 flex-1 text-sm leading-snug font-semibold text-ink">{concept.title}</p>
        <p className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-ink-soft">
          <span className="tabular-nums">{cardLabel(concept.id)}</span>
          <span>{gradeOf(concept.grade).short}</span>
        </p>
        <span className="sr-only">{collected ? "도감에 모은 카드" : "아직 모으지 않은 카드"}</span>
      </div>
    </article>
  );
}

/* ───────── 아직 모으지 못한 자리 ───────── */

/**
 * 아직 모으지 못한 카드 자리: 번호와 갈래 색만, 그림 대신 물음표.
 * showTitle이면(도감) 물음표 자리에 개념 이름을 적는다 — 어떤 카드가 비었는지 보고 그 레슨으로 갈 수 있게.
 */
export function LockedCard({ concept, showTitle = false }: { concept: Concept; showTitle?: boolean }) {
  const s = CARD_STRAND[concept.strand];
  const label = cardLabel(concept.id);
  const grade = gradeOf(concept.grade).short;
  return (
    <div data-locked-card={concept.id} className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-dashed border-line bg-surface">
      <span className="sr-only">
        {label} · {showTitle ? `${concept.title} · ` : ""}
        {grade} {strandOf(concept.strand).label} · 아직 모으지 않은 카드
      </span>
      <div aria-hidden className={`${s.soft} p-2 opacity-60`}>
        <div className={`grid aspect-[16/10] place-items-center rounded-lg border-2 border-dashed border-current/35 ${s.mark}`}>
          <svg viewBox="0 0 40 40" className="h-1/2 opacity-70">
            <path
              d="M14 14.5a6 6 0 1 1 8.6 5.4c-1.7.8-2.6 2.2-2.6 4v1.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="31.5" r="2.3" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div aria-hidden className={`h-1 ${s.line} opacity-25`} />
      <div aria-hidden className="flex flex-1 flex-col px-2.5 pt-2 pb-2">
        {showTitle ? (
          <p className="line-clamp-2 flex-1 text-sm leading-snug font-semibold text-ink-soft">{concept.title}</p>
        ) : (
          <p className="flex-1 text-sm leading-snug font-semibold text-ink-faint">?</p>
        )}
        <p className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-ink-soft">
          <span className="tabular-nums">{label}</span>
          <span>{grade}</span>
        </p>
      </div>
    </div>
  );
}
