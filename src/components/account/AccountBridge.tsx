"use client";
/**
 * 로그인해 있으면 기록을 알아서 맞춘다(그리는 것은 없다).
 * - 앱을 열 때, 로그인했을 때, 다시 화면으로 돌아왔을 때(1분 넘게 지났으면), 인터넷이 다시 연결됐을 때
 * - 공부해서 기록이 바뀌면 조금 모았다가(8초), 화면을 떠날 때는 바로
 * 메일의 링크(가입 확인·비밀번호 재설정)로 돌아온 것도 여기서 받는다.
 */
import { useEffect } from "react";
import { create } from "zustand";
import { useProfiles } from "@/lib/progress/profiles";
import { isFromElsewhere, useProgress } from "@/lib/progress/store";
import { onSessionExpired, takeSessionFromUrl, useSession } from "@/lib/sync/auth";
import { flushSync, lastSyncAt, syncNow, syncSoon } from "@/lib/sync/sync";

/** recovery = 비밀번호 재설정 링크로 돌아옴(새 비밀번호를 묻는다), expired = 로그인이 풀림 */
export const useAccountNotice = create<{ notice: "recovery" | "expired" | null }>()(() => ({ notice: null }));

export function AccountBridge() {
  const session = useSession();
  const userId = session?.userId ?? null;
  const phase = useProfiles((s) => s.phase);

  useEffect(() => {
    void takeSessionFromUrl().then((type) => type === "recovery" && useAccountNotice.setState({ notice: "recovery" }));
  }, []);

  // 로그인이 저절로 풀리면 알리고, 다시 로그인하면 알림을 거둔다(직접 로그아웃한 것은 알리지 않는다)
  useEffect(() => {
    onSessionExpired(() => useAccountNotice.setState({ notice: "expired" }));
    return () => onSessionExpired(null);
  }, []);
  useEffect(() => {
    if (userId && useAccountNotice.getState().notice === "expired") useAccountNotice.setState({ notice: null });
  }, [userId]);

  useEffect(() => {
    if (!userId || phase === "loading") return;
    void syncNow();
    const offProgress = useProgress.subscribe(() => !isFromElsewhere() && syncSoon(8000));
    const offProfiles = useProfiles.subscribe((s, prev) => s.profiles !== prev.profiles && syncSoon(2000));
    const onVisible = () => {
      if (document.visibilityState === "hidden") flushSync();
      else if (Date.now() - lastSyncAt() > 60000) void syncNow();
    };
    const onOnline = () => void syncNow();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pagehide", flushSync);
    window.addEventListener("online", onOnline);
    return () => {
      offProgress();
      offProfiles();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pagehide", flushSync);
      window.removeEventListener("online", onOnline);
    };
  }, [userId, phase]);

  return null;
}
