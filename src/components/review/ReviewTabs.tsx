"use client";
import Link from "@/components/common/Link";
import { usePathname } from "next/navigation";
import { NoteIcon, ReviewIcon } from "@/components/shell/icons";
import { useReviewStatus } from "./hooks";

/** 복습 화면 위의 두 갈래: 오늘의 복습 / 오답 노트 */
export function ReviewTabs() {
  const pathname = usePathname().replace(/\/$/, "");
  const { ready, due, notes } = useReviewStatus();
  const tabs = [
    { href: "/review", label: "오늘의 복습", Icon: ReviewIcon, n: due.length, active: pathname.endsWith("/review") },
    { href: "/review/notes", label: "오답 노트", Icon: NoteIcon, n: notes.length, active: pathname.endsWith("/review/notes") },
  ];
  return (
    <nav aria-label="복습 메뉴" className="mb-5 flex gap-1 rounded-xl bg-sunken p-1 sm:inline-flex">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors sm:flex-none ${
            t.active ? "bg-surface text-brand-deep shadow-card" : "text-ink-soft hover:text-ink"
          }`}
        >
          <t.Icon className="h-4 w-4" />
          {t.label}
          {ready && t.n > 0 && (
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${t.active ? "bg-brand-soft text-brand-deep" : "bg-surface text-ink-soft"}`}>
              {t.n}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
