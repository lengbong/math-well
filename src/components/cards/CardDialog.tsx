"use client";
/**
 * 모은 카드를 크게 보는 창(모달 dialog). 도감과 내 기록이 함께 쓴다.
 * - Esc·바깥 누르기·닫기 단추로 닫힌다. 초점은 창 안에 머물고, 닫으면 감싸는 쪽이 마지막에 본 카드로 돌려준다(onClose).
 * - ←/→ 키나 단추로 앞뒤 카드를 넘겨 본다.
 * - 레슨에 한 장 정리가 아직 없으면 같은 크기의 "그리는 중" 카드를 보여 준다.
 */
import Link from "@/components/common/Link";
import { useEffect, useRef } from "react";
import { Gem } from "@/components/map/Gem";
import { StrandGlyph } from "@/components/shell/StrandGlyph";
import { CloseIcon } from "@/components/shell/icons";
import { gradeOf, strandOf } from "@/content/curriculum";
import { getConcept } from "@/content/graph";
import type { Concept } from "@/content/types";
import { cardLabel } from "@/lib/cards";
import { CARD_STRAND } from "./cardStyle";
import { SummaryCard } from "./SummaryCard";
import { useLessonSummary } from "./useLessonSummary";

export function CardDialog({
  ids,
  id,
  onPick,
  onClose,
}: {
  /** 넘겨 볼 수 있는 카드(개념 id, 보이는 순서) */
  ids: readonly string[];
  /** 지금 보는 카드 */
  id: string;
  onPick: (id: string) => void;
  /** 창이 닫힌 뒤. 마지막으로 본 카드 id를 준다 */
  onClose: (lastId: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const concept = getConcept(id);
  const i = ids.indexOf(id);
  const prev = i > 0 ? ids[i - 1] : null;
  const next = i >= 0 && i < ids.length - 1 ? ids[i + 1] : null;

  useEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    closeRef.current?.focus();
  }, []);

  if (!concept) return null;

  const go = (to: string | null) => to && onPick(to);

  return (
    <dialog
      ref={ref}
      data-dex-dialog
      aria-label={`${cardLabel(id)} ${concept.title} 카드`}
      onClose={() => onClose(id)}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(prev);
        else if (e.key === "ArrowRight") go(next);
        else return;
        e.preventDefault();
      }}
      // 위쪽에 붙여 둔다(가운데 두면 카드마다 높이가 달라 앞뒤 단추가 오르내린다)
      className="mx-auto mt-[max(0.75rem,min(8dvh,4rem))] mb-auto max-h-[calc(100dvh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-ink/55"
    >
      <DialogStyles />
      <div className="mw-dex-pop flex flex-col gap-2.5">
        <div className="flex items-center gap-1 rounded-full bg-surface p-1 shadow-card">
          <NavButton label="앞 카드" to={prev} onGo={go} dir="prev" />
          <p className="min-w-0 flex-1 text-center text-sm text-ink-soft tabular-nums" aria-live="polite">
            <span className="sr-only">{concept.title}, </span>
            {i + 1} / {ids.length}
          </p>
          <NavButton label="다음 카드" to={next} onGo={go} dir="next" />
          <button
            ref={closeRef}
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="닫기"
            className="ml-1 grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <BigCard key={id} concept={concept} />

        <Link
          href={`/concept/${concept.id}`}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-brand-deep shadow-card transition-colors hover:bg-brand-soft"
        >
          레슨 다시 보기 <span aria-hidden>→</span>
        </Link>
      </div>
    </dialog>
  );
}

function NavButton({ label, to, onGo, dir }: { label: string; to: string | null; onGo: (to: string | null) => void; dir: "prev" | "next" }) {
  // 끝에서도 단추를 없애지 않는다(disabled로 바꾸면 초점이 사라진다) — 눌러도 아무 일 없음을 aria-disabled로 알린다
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!to || undefined}
      onClick={() => onGo(to)}
      className="grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sunken aria-disabled:cursor-default aria-disabled:text-ink-faint/50 aria-disabled:hover:bg-transparent"
    >
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
        <path
          d={dir === "prev" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function BigCard({ concept }: { concept: Concept }) {
  const summary = useLessonSummary(concept.id);
  if (summary === undefined) return <div className="aspect-[4/5] w-full rounded-card bg-surface/85 motion-safe:animate-pulse" aria-hidden />;
  if (summary) return <SummaryCard concept={concept} summary={summary} collected />;
  return <DrawingCard concept={concept} />;
}

/** 익혔지만 레슨에 한 장 정리가 아직 없을 때: 큰 카드와 같은 틀에 그림 대신 보석 */
function DrawingCard({ concept }: { concept: Concept }) {
  const s = CARD_STRAND[concept.strand];
  const strand = strandOf(concept.strand).label;
  const unitIsTitle = concept.unit === concept.title;
  return (
    <article aria-label={`${concept.title} 카드`} className="relative w-full overflow-hidden rounded-card border border-line bg-surface shadow-card">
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
        <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2.5 rounded-xl bg-surface/55">
          <Gem strand={concept.strand} state="mastered" size={40} />
          <span className="text-sm text-ink-soft">한 장 정리를 그리는 중이에요</span>
        </div>
      </div>
      <div className="px-4 pt-3.5 pb-4">
        <h3 className="text-xl font-bold text-ink">{concept.title}</h3>
        <p className="mt-3 text-[0.95rem] text-ink-soft">{concept.summary}</p>
      </div>
      <div className="flex min-h-12 items-center justify-between gap-3 border-t border-dashed border-line px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-good px-2.5 py-1 text-xs font-bold text-good-deep">
          <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
            <path d="M3.5 8.4 6.6 11.4 12.5 4.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          도감에 모였어요
        </span>
        {!unitIsTitle && <span className="shrink-0 text-xs text-ink-soft">{strand}</span>}
      </div>
    </article>
  );
}

const CSS = `
:root:has(dialog[data-dex-dialog][open]) { overflow: hidden }
@media (prefers-reduced-motion: no-preference) {
  @keyframes mw-dex-pop { from { opacity: 0; transform: translateY(12px) scale(.97) } to { opacity: 1; transform: none } }
  @keyframes mw-dex-fade { from { opacity: 0 } to { opacity: 1 } }
  .mw-dex-pop { animation: mw-dex-pop .24s cubic-bezier(.2,.8,.2,1) both }
  dialog[data-dex-dialog]::backdrop { animation: mw-dex-fade .2s ease-out both }
}
`;

function DialogStyles() {
  return (
    <style href="mathwell-card-dialog" precedence="default">
      {CSS}
    </style>
  );
}
