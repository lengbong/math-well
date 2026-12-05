"use client";
/**
 * 선생님이 가리키는 자리를 화면 안으로 — 이미 다 보이면 움직이지 않는다.
 * 아래에 붙은 화상(휴대폰)이 화면 아래를 가리므로 그 위까지만 보이는 곳으로 친다(옆 패널은 가리지 않는다).
 * 블록이 보일 자리보다 작으면 아래 끝을 맞춰(채팅처럼 한 줄씩 올라온다), 크면 위 끝을 맞춘다.
 */
const HEADER = 56 + 24;

export function bringIntoView(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const panel = document.querySelector<HTMLElement>("[data-teacher-panel]")?.getBoundingClientRect();
  const docked = !!panel && panel.top > window.innerHeight / 3;
  const top = HEADER;
  const bottom = (docked ? panel.top : window.innerHeight) - 16;
  if (r.top >= top && r.bottom <= bottom) return;
  const fits = r.height <= bottom - top;
  const delta = fits && r.top > top ? r.bottom - bottom : r.top - top;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
}

/** `[data-teacher-at="<자리>"]` 요소를 찾는다 */
export function teacherSpot(at: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-teacher-at="${CSS.escape(at)}"]`);
}
