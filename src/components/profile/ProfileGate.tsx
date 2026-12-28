"use client";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { LoginScreen } from "@/components/account/LoginScreen";
import { useProfiles } from "@/lib/progress/profiles";
import { useSession } from "@/lib/sync/auth";
import { ProfilePicker } from "./ProfilePicker";
import { StorageNotice } from "./StorageNotice";

const never = () => () => {};
/** 브라우저에서 코드가 붙었는지(서버에서 그릴 때와 처음 붙는 순간은 false) */
const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

/**
 * 앱의 문. 로그인하지 않았으면 어느 주소든 로그인 화면만 보여 준다(공유받은 레슨 링크도 마찬가지 — 로그인하면 그 주소가 열린다).
 * 로그인했으면 프로필을 읽고, 아직 누가 쓰는지 모르면 고르기 화면을 보여 준다.
 *
 * HTML에는 모든 화면의 내용이 미리 그려져 있다. 코드가 붙기 전에는 <html data-mw-in>(로그인해 둔 기기 — lib/beforePaint.ts)일
 * 때만 그 내용이 보이고(globals.css의 [data-mw-members]), 붙은 뒤에는 여기서 표시를 로그인 상태에 맞춘다.
 */
export function ProfileGate({ children }: { children: ReactNode }) {
  const phase = useProfiles((s) => s.phase);
  const hydrated = useHydrated();
  const signedIn = !!useSession();

  useEffect(() => {
    useProfiles.getState().boot();
  }, []);
  useEffect(() => {
    if (hydrated) document.documentElement.toggleAttribute("data-mw-in", signedIn);
  }, [hydrated, signedIn]);

  if (hydrated && !signedIn) return <LoginScreen />;
  if (phase === "pick") return <ProfilePicker />;
  return (
    <>
      <div data-mw-members className="contents">
        {children}
      </div>
      <StorageNotice />
    </>
  );
}
