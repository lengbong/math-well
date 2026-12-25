"use client";
import Link from "@/components/common/Link";
import { usePathname } from "next/navigation";
import { NoteIcon, ReviewIcon, TestIcon } from "@/components/shell/icons";
import { useReviewStatus } from "./hooks";

/** 복습 화면 위의 세 갈래: 오늘의 복습 / 오답 노트 / 단원 평가. 좁은 화면에서는 아이콘을 빼고 글만 둔다 */
export function ReviewTabs() {
  const pathname = usePathname().replace(/\/$/, "");
  const { ready, due, notes } = useReviewStatus();
  const tabs = [
    { href: "/review", label: "오늘의 복습", Icon: ReviewIcon, n: due.length, active: pathname.endsWith("/review") },
    { href: "/review/notes", label: "오답 노트", Icon: NoteIcon, n: notes.length, active: pathname.endsWith("/review/notes") },
    { href: "/review/test", label: "단원 평가", Icon: TestIcon, n: 0, active: pathname.endsWith("/review/test") },
  ];
  return (
    <nav aria-label="복습 메뉴" className="mw-scroll mb-5 flex gap-0.5 overflow-x-auto rounded-xl bg-sunken p-1 min-[400px]:gap-1 sm:inline-flex">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={`flex h-11 flex-auto items-center justify-center gap-1 rounded-lg px-1 text-[0.8125rem] font-semibold whitespace-nowrap transition-colors min-[400px]:gap-1.5 min-[400px]:px-1.5 min-[400px]:text-sm sm:flex-none sm:px-4 ${
            t.active ? "bg-surface text-brand-deep shadow-card" : "text-ink-soft hover:text-ink"
          }`}
        >
          <t.Icon className="hidden h-4 w-4 min-[400px]:block" />
          {t.label}
          {ready && t.n > 0 && (
            // 좁은 화면(400px 미만)에서는 지금 보는 탭의 수를 뺀다 — 그 수는 바로 아래 본문에 나온다
            <span
              className={`rounded-full px-1 text-xs tabular-nums min-[400px]:px-1.5 ${
                t.active ? "hidden bg-brand-soft text-brand-deep min-[400px]:inline" : "bg-surface text-ink-soft"
              }`}
            >
              {t.n}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
