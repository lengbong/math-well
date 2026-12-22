"use client";
import type { Lesson } from "@/content/types";
import { ComingSoon } from "./ComingSoon";
import { LessonView } from "./LessonView";

/** 레슨 또는 준비 중 화면. hook은 빌드 때 서버가 넘긴 도입(레슨이 없으면 null) */
export function ConceptBody({ id, hook }: { id: string; hook: Lesson["hook"] | null }) {
  return hook ? <LessonView key={id} id={id} hook={hook} /> : <ComingSoon key={id} id={id} />;
}
