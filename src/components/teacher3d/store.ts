"use client";
/**
 * 3D 선생님이 읽는 화면 상태 — 말하는 중인지, 끄덕일 때인지, 몇째 줄을 읽는지. 목소리(components/teacher/voice.ts)가 켜고 끈다.
 * 3D 장면은 이 값을 프레임마다 읽는다(리렌더 없이 getState로).
 */
import { create } from "zustand";

interface TeacherStage {
  /** 선생님 목소리가 나오는 중(입·손짓) */
  speaking: boolean;
  /** 끄덕임 횟수 — 바뀔 때마다 한 번 끄덕인다(칭찬할 때) */
  nods: number;
  /** 지금 읽는 자막 줄(없으면 -1) — 자막에서 그 줄을 짙게 보인다 */
  line: number;
  setSpeaking: (on: boolean) => void;
  nod: () => void;
  setLine: (i: number) => void;
}

export const useTeacherStage = create<TeacherStage>((set) => ({
  speaking: false,
  nods: 0,
  line: -1,
  setSpeaking: (on) => set((s) => (s.speaking === on ? s : { speaking: on })),
  nod: () => set((s) => ({ nods: s.nods + 1 })),
  setLine: (i) => set((s) => (s.line === i ? s : { line: i })),
}));
