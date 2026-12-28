"use client";
import Link from "@/components/common/Link";
import { useEffect, useRef, useState } from "react";
import { MAX_PROFILES, currentGrade, gradeInfo, useActiveProfile, useProfiles } from "@/lib/progress/profiles";
import { ProfileAvatar } from "./ProfileAvatar";

/** 위쪽 내비의 "지금 공부하는 아이" 단추와 바꾸기 메뉴 */
export function ProfileSwitcher() {
  const active = useActiveProfile();
  const profiles = useProfiles((s) => s.profiles);
  const switchTo = useProfiles((s) => s.switchTo);
  const requestPick = useProfiles((s) => s.requestPick);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 아직 누구인지 모르면(로그인 전·고르기 화면) 같은 크기의 빈 자리
  if (!active) return <div className="h-8 w-8" aria-hidden />;
  const others = profiles.filter((p) => p.id !== active.id);
  const item = "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand";

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`지금 공부하는 사람: ${active.name}. 바꾸기`}
        className="relative flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface py-1 pr-2.5 pl-1 text-sm font-semibold text-ink pointer-coarse:after:absolute pointer-coarse:after:-inset-[5px] hover:bg-sunken max-[229px]:pr-1"
      >
        <ProfileAvatar profile={active} size="sm" />
        <span className="hidden max-w-24 truncate md:inline">{active.name}</span>
        <svg viewBox="0 0 12 12" className="h-3 w-3 text-ink-faint max-[229px]:hidden" aria-hidden>
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-card border border-line bg-surface p-1.5 shadow-card"
        >
          <p className="px-2.5 pt-1.5 pb-1 text-xs font-semibold text-ink-faint">지금 공부하는 사람</p>
          <div className="flex items-center gap-2.5 px-2.5 pb-2">
            <ProfileAvatar profile={active} />
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{active.name}</p>
              <p className="text-xs text-ink-soft">{gradeInfo(currentGrade(active)).label}</p>
            </div>
          </div>
          {others.length > 0 && (
            <>
              <div className="my-1 border-t border-line" />
              <p className="px-2.5 pt-1 pb-1 text-xs font-semibold text-ink-faint">다른 사람으로 바꾸기</p>
              {others.map((p) => (
                <button key={p.id} type="button" role="menuitem" className={item} onClick={() => switchTo(p.id)}>
                  <ProfileAvatar profile={p} size="sm" />
                  <span className="truncate font-medium text-ink">{p.name}</span>
                </button>
              ))}
            </>
          )}
          <div className="my-1 border-t border-line" />
          {profiles.length < MAX_PROFILES && (
            <button type="button" role="menuitem" className={item} onClick={requestPick}>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-sunken text-ink-soft" aria-hidden>
                +
              </span>
              <span className="text-ink">아이 추가</span>
            </button>
          )}
          <Link href="/me#profiles" role="menuitem" className={item} onClick={() => setOpen(false)}>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-sunken text-ink-soft" aria-hidden>
              ⚙
            </span>
            <span className="text-ink">프로필 관리</span>
          </Link>
        </div>
      )}
    </div>
  );
}
