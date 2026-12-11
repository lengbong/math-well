/** 한 장 정리 카드 모으기: 레슨 마무리에서 파고가 카드를 두고 하는 말(순수 함수) */
import type { Lesson, Mood, Pose } from "@/content/types";

/**
 * 카드가 도감에 모이려면(= 익히려면) 더 풀어야 하는 도전 과제 수.
 * 익힘 기준은 LessonView의 meetsMastery와 같다: 모든 단계 + 도전 과제 절반 이상(올림).
 */
export function challengesToCollect(lesson: Pick<Lesson, "challenges">, challengesDone: readonly string[]): number {
  const need = Math.ceil(lesson.challenges.length / 2);
  const solved = lesson.challenges.filter((c) => challengesDone.includes(c.id)).length;
  return Math.max(0, need - solved);
}

export interface WrapNote {
  mood: Mood;
  pose: Pose;
  text: string;
  /** 도감으로 가는 길을 보여 줄지(카드가 이미 모였을 때) */
  toDex: boolean;
}

/** 마무리에서 파고의 한마디. left = challengesToCollect */
export function wrapNote({ mastered, justMastered, left }: { mastered: boolean; justMastered: boolean; left: number }): WrapNote {
  if (mastered && justMastered) return { mood: "proud", pose: "cheer", text: "방금 이 카드가 도감에 모였어요. 헷갈릴 때 언제든 꺼내 봐요.", toDex: true };
  if (mastered) return { mood: "happy", pose: "stand", text: "도감에 모아 둔 카드예요. 헷갈릴 때 언제든 꺼내 봐요.", toDex: true };
  const how = left > 0 ? `도전 과제를 ${left}개 더 풀면` : "이 개념을 익히면";
  return { mood: "happy", pose: "point", text: `오늘 파 본 우물을 한 장에 담았어요. ${how} 이 카드가 도감에 모여요.`, toDex: false };
}
