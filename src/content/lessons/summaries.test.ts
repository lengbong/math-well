// 한 장 정리 색인(summaries.gen.ts)이 레슨 파일과 같은지. 다르면 `npm run gen`
import { expect, test } from "vitest";
import { lessonLoaders, READY_IDS } from "./registry.gen";
import { LESSON_SUMMARIES } from "./summaries.gen";

test("도감이 읽는 한 장 정리 색인은 레슨의 summary와 같다", async () => {
  const fromLessons = Object.fromEntries(
    (await Promise.all(READY_IDS.map(async (id) => [id, (await lessonLoaders[id]()).default.summary] as const))).filter(([, s]) => s),
  );
  expect(Object.keys(LESSON_SUMMARIES)).toEqual(Object.keys(fromLessons));
  expect(LESSON_SUMMARIES).toEqual(fromLessons);
}, 60_000);
