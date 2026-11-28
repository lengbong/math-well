"use client";
/**
 * 튜터 자리: 데스크톱(lg 이상)은 오른쪽 접이식 패널, 모바일은 아래에서 올라오는 시트.
 * 패널 내용은 TutorPanel(다른 모듈)이 그린다.
 */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { TutorPanel, type TutorContext } from "@/components/tutor/TutorPanel";

const QUERY = "(min-width: 1024px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export const useIsDesktop = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );

export function TutorOpenButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-deep px-4 font-semibold text-surface shadow-card transition hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:bottom-6"
    >
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
        <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5v8a1.5 1.5 0 0 1-1.5 1.5H8l-4 3v-3h0.5A1.5 1.5 0 0 1 3 12.5v-8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M7 8.5h6M7 11h3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      튜터에게 묻기
    </button>
  );
}

function PanelFrame({
  conceptId,
  context,
  panelKey,
  onClose,
}: {
  conceptId: string;
  context: TutorContext;
  panelKey: number;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, [panelKey]);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <div>
          <p className="font-semibold text-ink">AI 튜터</p>
          {context.stepTitle && <p className="text-xs text-ink-faint">지금 보는 곳: {context.stepTitle}</p>}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="튜터 닫기"
          className="grid size-11 place-items-center rounded-full text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* 새 질문을 들고 열면 다시 그려 seedQuestion이 입력창에 들어가게 한다 */}
        <TutorPanel key={panelKey} conceptId={conceptId} context={context} onClose={onClose} />
      </div>
    </div>
  );
}

export function TutorAside(props: { conceptId: string; context: TutorContext; panelKey: number; onClose: () => void }) {
  return (
    <aside
      aria-label="AI 튜터"
      className="sticky top-20 h-[calc(100dvh-6rem)] w-[min(400px,34vw)] shrink-0 overflow-hidden rounded-card border border-line bg-surface shadow-card"
    >
      <PanelFrame {...props} />
    </aside>
  );
}

export function TutorSheet(props: { conceptId: string; context: TutorContext; panelKey: number; onClose: () => void }) {
  const { onClose } = props;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="AI 튜터">
      <div className="mw-fade absolute inset-0 bg-ink/30" onClick={onClose} aria-hidden />
      <div className="mw-sheet absolute inset-x-0 bottom-0 h-[82dvh] overflow-hidden rounded-t-card bg-surface pb-[env(safe-area-inset-bottom)] shadow-card">
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line" aria-hidden />
        <div className="h-[calc(100%-0.75rem)]">
          <PanelFrame {...props} />
        </div>
      </div>
    </div>
  );
}
