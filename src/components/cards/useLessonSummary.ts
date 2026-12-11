"use client";
/** 개념의 한 장 정리(레슨 파일의 summary)를 불러온다. 도감·홈·지도가 함께 쓴다 */
import { useEffect, useState } from "react";
import type { LessonSummary } from "@/content/types";
import { lessonLoaders } from "@/content/lessons/registry.gen";

const cache = new Map<string, LessonSummary | null>();

/** undefined = 불러오는 중, null = 레슨이 없거나 정리가 아직 없음 */
export function useLessonSummary(conceptId: string): LessonSummary | null | undefined {
  const [, bump] = useState(0);
  useEffect(() => {
    if (cache.has(conceptId)) return;
    const load = lessonLoaders[conceptId];
    if (!load) {
      cache.set(conceptId, null);
      bump((n) => n + 1);
      return;
    }
    let alive = true;
    load()
      .then((m) => cache.set(conceptId, m.default.summary ?? null))
      .catch(() => cache.set(conceptId, null))
      .finally(() => alive && bump((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [conceptId]);
  return cache.has(conceptId) ? cache.get(conceptId) : lessonLoaders[conceptId] ? undefined : null;
}
