"use client";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { canBeGuest, useIsGuest, useProfiles } from "@/lib/progress/profiles";
import { GuestRegister } from "./GuestRegister";
import { ProfilePicker } from "./ProfilePicker";
import { StorageNotice } from "./StorageNotice";

/**
 * 앱을 열면 프로필을 읽고, 아직 누가 쓰는지 모르면 고르기 화면을 보여 준다.
 * 공유받은 레슨 링크로 처음 온 학생은 이름을 묻지 않고 레슨부터 보여 준다(손님). 레슨 밖으로 나가면 등록부터.
 */
export function ProfileGate({ children }: { children: ReactNode }) {
  const phase = useProfiles((s) => s.phase);
  const guest = useIsGuest();
  const onLesson = usePathname().startsWith("/concept/");
  const letIn = useProfiles(canBeGuest) && onLesson;

  useEffect(() => {
    useProfiles.getState().boot();
  }, []);
  useEffect(() => {
    if (letIn) useProfiles.getState().startGuest();
    else if (guest && !onLesson) useProfiles.getState().stopGuest();
  }, [letIn, guest, onLesson]);

  if ((phase === "pick" && !letIn) || (guest && !onLesson)) return <ProfilePicker />;
  return (
    <>
      {children}
      {guest && <GuestRegister />}
      <StorageNotice />
    </>
  );
}
