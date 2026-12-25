"use client";
import type { Lesson, LessonVideo } from "@/content/types";
import { ComingSoon } from "./ComingSoon";
import { LessonView } from "./LessonView";

/** 레슨 또는 준비 중 화면. hook은 빌드 때 서버가 넘긴 도입(레슨이 없으면 null), videos는 이 개념의 영상 */
export function ConceptBody({ id, hook, videos }: { id: string; hook: Lesson["hook"] | null; videos: LessonVideo[] }) {
  return hook ? <LessonView key={id} id={id} hook={hook} videos={videos} /> : <ComingSoon key={id} id={id} />;
}
