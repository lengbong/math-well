"use client";
import { createContext, useContext } from "react";

export interface LessonCtx {
  conceptId: string;
  /** 본문 확인 문제를 맞혔을 때(키는 블록 경로) */
  onCheckSolved: (key: string) => void;
  /** 전에 맞힌 확인 문제 키 */
  checksDone: string[];
  /** 튜터 열기. seed는 입력창에 미리 넣을 질문, whyPath는 파고든 질문들 */
  askTutor: (seed?: string, whyPath?: string[]) => void;
}

export const LessonContext = createContext<LessonCtx | null>(null);

export function useLesson() {
  const v = useContext(LessonContext);
  if (!v) throw new Error("LessonContext 밖에서 쓰였어요");
  return v;
}
