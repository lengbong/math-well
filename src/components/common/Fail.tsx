"use client";
/** 위젯·그림이 안 나올 때 그 자리에만 보이는 것. 학생에게 하는 말은 모두 여기에 둔다. */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export const FAIL_TEXT = {
  /** 그리다가 오류 */
  broken: "이 그림을 보여 주지 못했어요",
  /** 받지 못함(연결) */
  offline: "불러오지 못했어요",
  offlineHint: "인터넷 연결을 확인해 주세요. 다시 연결되면 저절로 불러와요.",
  /** 레지스트리에 없는 이름 */
  missing: "이 자리의 그림은 아직 없어요",
  retry: "다시 시도",
  busy: "불러오는 중…",
} as const;

/**
 * 안내 한 줄과 [다시 시도]. onRetry가 약속을 돌려주면 그동안 단추 글이 바뀐다.
 * 안내가 사라질 때 초점이 여기 있었으면 그 자리에 새로 온 것으로 옮긴다.
 */
export function FailNote({
  message,
  hint,
  name,
  onRetry,
  onShown,
  as: Tag = "div",
  className = "",
  data,
}: {
  message: string;
  hint?: string;
  /** 모듈 이름 — 개발 중에만 보인다 */
  name?: string;
  onRetry?: () => void | Promise<unknown>;
  /** 안내가 보이는 동안 true(문제 카드가 퍼즐을 못 푸는 것을 알아야 한다) */
  onShown?: (shown: boolean) => void;
  as?: "div" | "li";
  className?: string;
  data?: Record<`data-${string}`, string | number>;
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    onShown?.(true);
    return () => onShown?.(false);
  }, [onShown]);

  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      const parent = el?.parentElement;
      if (!el || !parent || !el.contains(document.activeElement)) return;
      const at = Array.prototype.indexOf.call(parent.children, el);
      requestAnimationFrame(() => {
        if (document.activeElement && document.activeElement !== document.body) return;
        const next = parent.children[at] as HTMLElement | undefined;
        if (!next) return;
        const target = next.matches("[data-fail]") ? (next.querySelector("button") ?? next) : next;
        if (!target.matches("button")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    };
  }, []);

  const retry = async () => {
    if (busy || !onRetry) return;
    setBusy(true);
    await onRetry();
    setBusy(false);
  };
  // 이 단추를 누른 것은 위젯을 만진 것이 아니다(퍼즐의 "해 봤다"·선생님의 손짓 감지에 올라가지 않게)
  const keep = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") e.stopPropagation();
  };

  return (
    <Tag
      ref={ref}
      data-fail=""
      {...data}
      className={`flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line p-4 text-center text-sm text-ink-soft ${className}`}
    >
      <p role="status" className="font-medium">
        {message}
      </p>
      {hint && <p className="text-xs">{hint}</p>}
      {name && process.env.NODE_ENV !== "production" && <p className="text-xs">({name})</p>}
      {onRetry && (
        <button
          type="button"
          onClick={retry}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={keep}
          aria-disabled={busy || undefined}
          className="min-h-11 rounded-full border border-line bg-surface px-4 font-semibold text-brand-deep transition-colors hover:border-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-disabled:opacity-60"
        >
          {busy ? FAIL_TEXT.busy : FAIL_TEXT.retry}
        </button>
      )}
    </Tag>
  );
}

/**
 * 단추를 둘 수 없는 작은 자리(만화 소품·작은 카드 — 링크나 단추 안)의 빈 그림.
 * svg라서 다른 svg 안에 놓여도 된다.
 */
export function FailMark({ label = FAIL_TEXT.broken, className = "block h-auto w-full" }: { label?: string; className?: string }) {
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label={label} data-fail="" className={className}>
      <g fill="none" stroke="var(--color-ink-faint)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <rect x="56" y="30" width="48" height="40" rx="6" />
        <path d="m62 62 12-13 9 9 6-6 9 10" />
        <circle cx="90" cy="41" r="3" />
      </g>
    </svg>
  );
}
