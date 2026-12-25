import { describe, expect, it } from "vitest";
import { CONCEPTS } from "@/content/concepts";
import { READY_IDS, lessonLoaders } from "@/content/lessons/registry.gen";
import type { Lesson } from "@/content/types";
import { buildTest, buildUnits, testNote, testScore, TEST_SIZE } from "./units";

const units = buildUnits(CONCEPTS, new Set(READY_IDS));

async function load(ids: string[]) {
  const lessons: Record<string, Lesson> = {};
  for (const id of ids) lessons[id] = (await lessonLoaders[id]()).default;
  return lessons;
}

describe("단원 평가", () => {
  it("모든 개념이 단원 하나에 들어가고, 단원 id는 그 단원 첫 개념이다", () => {
    const ids = units.flatMap((u) => u.concepts.map((c) => c.id));
    expect(ids.sort()).toEqual([...READY_IDS].sort());
    expect(new Set(units.map((u) => u.id)).size).toBe(units.length);
    for (const u of units) {
      expect(u.id).toBe(u.concepts[0].id);
      expect(new Set(u.concepts.map((c) => `${c.grade}|${c.course}|${c.unit}`)).size).toBe(1);
    }
  });

  it("레슨이 없는 개념은 단원에서 빠진다", () => {
    const some = new Set(READY_IDS.slice(0, 3));
    expect(buildUnits(CONCEPTS, some).flatMap((u) => u.concepts).length).toBe(3);
  });

  it("시험지는 개념마다 고르게, 겹치지 않게, 같은 seed면 같게 나온다", async () => {
    const unit = units.find((u) => u.concepts.length === 3)!;
    const lessons = await load(unit.concepts.map((c) => c.id));
    const a = buildTest(unit, lessons, "s1");
    expect(a.length).toBe(TEST_SIZE);
    expect(new Set(a.map((x) => `${x.conceptId}|${x.key}`)).size).toBe(a.length);
    const per = unit.concepts.map((c) => a.filter((x) => x.conceptId === c.id).length);
    expect(Math.max(...per) - Math.min(...per)).toBeLessThanOrEqual(1);
    expect(buildTest(unit, lessons, "s1")).toEqual(a);
    expect(buildTest(unit, lessons, "s2").map((x) => x.key)).not.toEqual(a.map((x) => x.key));
    // 쉬운 것부터
    const rank = a.map((x) => (x.kind === "check" ? 0 : x.level!));
    expect(rank).toEqual([...rank].sort((x, y) => x - y));
  });

  it("못 불러온 레슨은 건너뛰고, 하나도 없으면 빈 시험지다", async () => {
    const unit = units.find((u) => u.concepts.length >= 2)!;
    const one = await load([unit.concepts[0].id]);
    expect(new Set(buildTest(unit, one, "s").map((x) => x.conceptId))).toEqual(new Set([unit.concepts[0].id]));
    expect(buildTest(unit, {}, "s")).toEqual([]);
  });

  it("모든 단원에서 시험지가 5문제 이상 나온다", async () => {
    const lessons = await load([...READY_IDS]);
    for (const u of units) expect(buildTest(u, lessons, "x").length, u.title).toBeGreaterThanOrEqual(5);
  });

  it("점수와 한마디", () => {
    expect(testScore(7, 10)).toBe(70);
    expect(testScore(0, 0)).toBe(0);
    expect(new Set([100, 80, 50, 0].map(testNote)).size).toBe(4);
  });
});
