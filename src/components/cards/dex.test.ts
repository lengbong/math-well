import { describe, expect, it } from "vitest";
import { CONCEPTS } from "@/content/concepts";
import { GRADES } from "@/content/curriculum";
import { dexModel, dexNote, gradeAnchor, hashTarget } from "./dex";

const ids = (list: { id: string }[]) => list.map((c) => c.id);

describe("dexModel", () => {
  it("212장을 학년마다 교육과정 순서 그대로 묶는다", () => {
    const m = dexModel(CONCEPTS, new Set());
    expect(m.all).toEqual({ collected: 0, total: CONCEPTS.length });
    expect(m.sections.map((s) => s.grade)).toEqual(GRADES.map((g) => g.id));
    expect(m.sections.flatMap((s) => ids(s.concepts))).toEqual(ids(CONCEPTS));
    expect(m.sections[0]).toMatchObject({ short: "초6", label: "초등 6학년", collected: 0 });
  });

  it("익힌 개념을 학년·갈래·전체에서 센다", () => {
    const got = new Set(["e6-ratio", "m2-pythagorean", "h2-trig-graph"]);
    const m = dexModel(CONCEPTS, got);
    expect(m.all.collected).toBe(3);
    expect(m.shown).toEqual(m.all);
    expect(m.sections.find((s) => s.grade === "m2")?.collected).toBe(1);
    expect(m.sections.find((s) => s.grade === "m1")?.collected).toBe(0);
    const geometry = m.strands.find((s) => s.id === "geometry")!;
    expect(geometry.collected).toBe(1); // 피타고라스
    expect(m.strands.reduce((n, s) => n + s.total, 0)).toBe(CONCEPTS.length);
    expect(m.strands.reduce((n, s) => n + s.collected, 0)).toBe(3);
  });

  it("갈래로 거르면 그 갈래만 남기고, 빈 학년은 뺀다. 전체 수는 그대로", () => {
    const got = new Set(["e6-ratio", "m2-pythagorean"]);
    const m = dexModel(CONCEPTS, got, "geometry");
    expect(m.sections.every((s) => s.concepts.every((c) => c.strand === "geometry"))).toBe(true);
    expect(m.sections.every((s) => s.concepts.length > 0)).toBe(true);
    expect(m.shown.total).toBe(CONCEPTS.filter((c) => c.strand === "geometry").length);
    expect(m.shown.collected).toBe(1);
    expect(m.all).toEqual({ collected: 2, total: CONCEPTS.length });
  });
});

describe("dexNote", () => {
  it("모은 수에 따라 말이 다르다", () => {
    expect(dexNote({ collected: 0, total: 212 }).pose).toBe("point");
    expect(dexNote({ collected: 5, total: 212 }).text).toContain("크게");
    expect(dexNote({ collected: 212, total: 212 })).toMatchObject({ mood: "proud", pose: "cheer" });
  });
});

describe("hashTarget", () => {
  it("개념 id만 받는다", () => {
    expect(hashTarget("#e6-ratio", CONCEPTS)).toBe("e6-ratio");
    expect(hashTarget("e6-ratio", CONCEPTS)).toBe("e6-ratio");
    expect(hashTarget("#grade-e6", CONCEPTS)).toBeNull();
    expect(hashTarget("", CONCEPTS)).toBeNull();
    expect(hashTarget("#%E0%A4%A", CONCEPTS)).toBeNull();
  });

  it("학년 앵커는 개념 id와 겹치지 않는다", () => {
    expect(GRADES.some((g) => CONCEPTS.some((c) => c.id === gradeAnchor(g.id)))).toBe(false);
  });
});
