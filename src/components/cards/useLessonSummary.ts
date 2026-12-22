"use client";
/**
 * 개념의 한 장 정리(레슨 파일의 summary). 도감·홈·지도·내 기록이 함께 쓴다.
 * 레슨 파일을 통째로 받지 않도록 빌드 전에 뽑아 둔 색인(summaries.gen.ts, `npm run gen`)을 읽는다.
 * 색인은 카드가 있는 화면에서만 받게 동적으로 불러온다. 받지 못했으면 다시 연결될 때 저절로 다시 받는다(lazyModules).
 */
import type { LessonSummary } from "@/content/types";
import { useLazy } from "@/components/common/useLazy";
import { lazyModules } from "@/lib/lazyModules";

const index = lazyModules({ all: () => import("@/content/lessons/summaries.gen") });

/** undefined = 불러오는 중, null = 레슨이 없거나 정리가 아직 없음(또는 지금은 받지 못함) */
export function useLessonSummary(conceptId: string): LessonSummary | null | undefined {
  const { status, mod } = useLazy(index, "all");
  if (status === "loading") return undefined;
  return mod?.LESSON_SUMMARIES[conceptId] ?? null;
}
