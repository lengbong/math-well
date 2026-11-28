"use client";
import { useEffect, type ReactNode } from "react";
import { useProfiles } from "@/lib/progress/profiles";
import { ProfilePicker } from "./ProfilePicker";

/** 앱을 열면 프로필을 읽고, 아직 누가 쓰는지 모르면 고르기 화면을 보여 준다. */
export function ProfileGate({ children }: { children: ReactNode }) {
  const phase = useProfiles((s) => s.phase);
  useEffect(() => {
    useProfiles.getState().boot();
  }, []);
  if (phase === "pick") return <ProfilePicker />;
  return <>{children}</>;
}
