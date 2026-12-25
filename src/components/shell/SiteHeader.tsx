"use client";
import Link from "@/components/common/Link";
import { usePathname } from "next/navigation";
import { NAV, WIDE_NAV, isActive, type NavItem } from "./nav";
import { ProfileSwitcher } from "@/components/profile/ProfileSwitcher";
import { ProgressChips } from "./ProgressChips";
import { SoundToggle } from "./SoundToggle";
import { WellMark } from "./WellMark";

/** 위쪽 얇은 내비. 640px 미만에서는 메뉴 대신 아래 탭바(TabBar)가 나온다. */
export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      {/* 좁은 화면(작은 휴대폰·크게 확대한 화면)에서는 틈 → 로고 글자 → 연속일 칩 → 장식 아이콘 순으로 접어 옆으로 넘치지 않게 한다 */}
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 min-[390px]:px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg" aria-label="수학우물 홈">
          <WellMark className="h-7 w-7" />
          <span className="text-[1.05rem] font-bold tracking-tight text-ink max-[359px]:hidden">수학우물</span>
        </Link>
        <nav aria-label="주 메뉴" className="hidden sm:block">
          <ul className="flex items-center gap-1">
            {NAV.filter((n) => n.href !== "/").map((item) => (
              <HeaderLink key={item.href} item={item} pathname={pathname} />
            ))}
            {WIDE_NAV.map((item) => (
              <HeaderLink key={item.href} item={item} pathname={pathname} wideOnly />
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-1.5 min-[390px]:gap-2">
          <ProgressChips />
          <SoundToggle />
          <ProfileSwitcher />
        </div>
      </div>
    </header>
  );
}

const ON = "bg-brand-soft text-brand-deep";
const OFF = "text-ink-soft hover:bg-sunken hover:text-ink";

/**
 * 위쪽 내비의 한 칸. 넓은 창에만 있는 메뉴(WIDE_NAV)의 화면이면, 그 메뉴가 보이는 lg 이상에서는 그 칸이 켜지고
 * 좁은 창에서는 그 화면을 품은 칸(내 기록)이 켜진다.
 */
function HeaderLink({ item, pathname, wideOnly = false }: { item: NavItem; pathname: string; wideOnly?: boolean }) {
  const active = isActive(item, pathname);
  const wideHere = WIDE_NAV.some((w) => isActive(w, pathname));
  // 넓은 창에서는 넓은 메뉴가 켜지므로 품은 칸은 좁은 창에서만 켠다
  const narrowOnly = active && !wideOnly && wideHere;
  return (
    <li className={wideOnly ? "hidden lg:block" : undefined}>
      <Link
        href={item.href}
        aria-current={active && !narrowOnly ? "page" : undefined}
        aria-label={item.label}
        title={item.label}
        className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors lg:px-3 ${
          narrowOnly ? `${ON} lg:bg-transparent lg:text-ink-soft lg:hover:bg-sunken lg:hover:text-ink` : active ? ON : OFF
        }`}
      >
        <item.Icon className="h-4 w-4" />
        {/* 좁은 PC 창(640~1024px)에서는 아이콘만 */}
        <span className="hidden lg:inline">{item.label}</span>
      </Link>
    </li>
  );
}
