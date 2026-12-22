"use client";
/**
 * 개념의 한 장 정리(레슨 파일의 summary). 도감·홈·지도·내 기록이 함께 쓴다.
 * 레슨 파일을 통째로 받지 않도록 빌드 전에 뽑아 둔 색인(summaries.gen.ts, `npm run gen`)을 읽는다.
 * 색인은 카드가 있는 화면에서만 받게 동적으로 불러온다.
 */
import { useSyncExternalStore } from "react";
import type { LessonSummary } from "@/content/types";

type Index = Partial<Record<string, LessonSummary>>;

/** 불러오지 못했을 때(카드는 "정리 없음"으로 보인다). 다음에 카드가 새로 그려지면 다시 받아 본다 */
const FAILED: Index = {};
let index: Index | null = null;
let loading = false;
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (!loading && (index === null || index === FAILED)) {
    loading = true;
    import("@/content/lessons/summaries.gen")
      .then((m) => (index = m.LESSON_SUMMARIES))
      .catch(() => (index = FAILED))
      .finally(() => {
        loading = false;
        listeners.forEach((f) => f());
      });
  }
  return () => {
    listeners.delete(onChange);
  };
}

/** undefined = 불러오는 중, null = 레슨이 없거나 정리가 아직 없음 */
export function useLessonSummary(conceptId: string): LessonSummary | null | undefined {
  const loaded = useSyncExternalStore(
    subscribe,
    () => index,
    () => null,
  );
  if (!loaded) return undefined;
  return loaded[conceptId] ?? null;
}
