"use client";
import Link from "@/components/common/Link";
import { usePathname } from "next/navigation";
import { NAV, isActive } from "./nav";

/** 모바일(640px 미만) 아래 탭바. 본문이 가려지지 않도록 같은 높이의 빈 자리(TabBarSpacer)를 함께 둔다. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="주 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden print:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV.map((item) => {
          const active = isActive(item, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-medium ${
                  active ? "text-brand-deep" : "text-ink-faint"
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-brand-soft" : ""}`}>
                  <item.Icon className="h-5 w-5" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function TabBarSpacer() {
  return <div className="h-[calc(3.5rem+env(safe-area-inset-bottom))] shrink-0 sm:hidden print:hidden" aria-hidden />;
}
