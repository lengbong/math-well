// 아이들 기록이 붙는 id의 기준 목록: 단계 id · 왜? id · 문제 기록 키(도전 c:… · 확인 문제 k:…).
// `npm run validate`가 이 목록의 id가 레슨에서 사라지지 않았는지 본다(사라지면 그 기록이 끊긴다).
// 새 레슨·새 문제가 늘어난 뒤 기준을 넓히려면: `npx tsx scripts/keys-baseline.ts --write`
// (일부러 문제를 지운 경우에만 그 id가 빠진다 — 지우기 전에 key로 옮길 수 없는지 먼저 본다)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lessonLoaders } from "../src/content/lessons/registry.gen";
import type { Lesson, WhyNode } from "../src/content/types";
import { lessonQuestions } from "../src/lib/review/questions";

export interface LessonIds {
  steps: string[];
  whys: string[];
  keys: string[];
}

export const BASELINE_PATH = join(dirname(fileURLToPath(import.meta.url)), "keys-baseline.json");

const whyIds = (nodes: WhyNode[]): string[] => nodes.flatMap((n) => [n.id, ...whyIds(n.children ?? [])]);

export function lessonIds(lesson: Lesson): LessonIds {
  return {
    steps: lesson.steps.map((s) => s.id),
    whys: whyIds(lesson.whys),
    keys: lessonQuestions(lesson).map((q) => q.key),
  };
}

export function readBaseline(): Record<string, LessonIds> {
  return JSON.parse(readFileSync(BASELINE_PATH, "utf8"));
}

/** 기준에 있는데 지금 레슨에 없는 id */
export function lostIds(base: LessonIds, now: LessonIds): string[] {
  const lost: string[] = [];
  for (const k of ["steps", "whys", "keys"] as const) {
    const have = new Set(now[k]);
    for (const id of base[k]) if (!have.has(id)) lost.push(`${k === "steps" ? "단계" : k === "whys" ? "왜?" : "기록 키"} ${id}`);
  }
  return lost;
}

async function main() {
  const out: Record<string, LessonIds> = {};
  for (const [id, load] of Object.entries(lessonLoaders)) out[id] = lessonIds((await load()).default);
  writeFileSync(BASELINE_PATH, JSON.stringify(out, null, 1) + "\n");
  console.log(`기준 id 목록을 썼어요: 레슨 ${Object.keys(out).length}개 → scripts/keys-baseline.json`);
}

if (process.argv.includes("--write")) main();
