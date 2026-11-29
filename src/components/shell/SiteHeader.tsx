"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, isActive } from "./nav";
import { ProfileSwitcher } from "@/components/profile/ProfileSwitcher";
import { ProgressChips } from "./ProgressChips";
import { SoundToggle } from "./SoundToggle";
import { WellMark } from "./WellMark";

/** 위쪽 얇은 내비. 640px 미만에서는 메뉴 대신 아래 탭바(TabBar)가 나온다. */
export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-lg" aria-label="수학우물 홈">
          <WellMark className="h-7 w-7" />
          <span className="text-[1.05rem] font-bold tracking-tight text-ink">수학우물</span>
        </Link>
        <nav aria-label="주 메뉴" className="hidden sm:block">
          <ul className="flex items-center gap-1">
            {NAV.filter((n) => n.href !== "/").map((item) => {
              const active = isActive(item, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    aria-label={item.label}
                    title={item.label}
                    className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors lg:px-3 ${
                      active ? "bg-brand-soft text-brand-deep" : "text-ink-soft hover:bg-sunken hover:text-ink"
                    }`}
                  >
                    <item.Icon className="h-4 w-4" />
                    {/* 좁은 PC 창(640~1024px)에서는 아이콘만 */}
                    <span className="hidden lg:inline">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ProgressChips />
          <SoundToggle />
          <ProfileSwitcher />
        </div>
      </div>
    </header>
  );
}
