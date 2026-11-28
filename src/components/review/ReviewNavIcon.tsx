"use client";
import { ReviewIcon } from "@/components/shell/icons";
import { useReviewStatus } from "./hooks";

/** 내비의 "복습" 아이콘. 오늘 복습할 개념이 있으면 개수를 작게 붙인다(상단 내비·탭바 공통). */
export function ReviewNavIcon({ className }: { className?: string }) {
  const { ready, due } = useReviewStatus();
  const n = ready ? due.length : 0;
  return (
    // 숫자가 붙으면 옆 글자와 겹치지 않게 오른쪽을 조금 띄운다
    <span className={`relative inline-flex ${n > 0 ? "mr-2" : ""}`}>
      <ReviewIcon className={className} />
      {n > 0 && (
        <span className="absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[0.62rem] leading-none font-bold text-surface tabular-nums">
          <span aria-hidden>{n > 9 ? "9+" : n}</span>
          <span className="sr-only">오늘 {n}개</span>
        </span>
      )}
    </span>
  );
}
