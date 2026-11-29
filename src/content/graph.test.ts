import { describe, expect, it, vi } from "vitest";
import type { Concept } from "./types";

/*
 * 그래프 함수(getConcept·prereqsOf·nextOf·rootsOf)의 동작을 작은 가짜 그래프로 검증한다.
 * 실제 콘텐츠의 무결성(id 중복, 없는 선수 개념, 순환, 학년 순서)은 `npm run validate`
 * (scripts/validate-content.ts)가 이미 검사하므로 여기서 되풀이하지 않는다.
 *
 *        a        f (혼자)
 *       / \
 *      b   c      g ──▶ ghost(그래프에 없는 id)
 *       \ / \
 *        d   e    d는 a에도 직접 기댄다(가까운 길과 먼 길이 둘 다 있음)
 */
vi.mock("./concepts", () => {
  const c = (id: string, prereqs: string[] = []): Concept => ({
    id,
    title: id.toUpperCase(),
    grade: "e6",
    strand: "number",
    unit: "단원",
    summary: "",
    prereqs,
  });
  return {
    CONCEPTS: [c("a"), c("b", ["a"]), c("c", ["a"]), c("d", ["b", "c", "a"]), c("e", ["c"]), c("f"), c("g", ["ghost", "f"])],
  };
});

const { getConcept, nextOf, prereqsOf, rootsOf } = await import("./graph");
const ids = (cs: Concept[]) => cs.map((c) => c.id);

describe("getConcept", () => {
  it("id로 개념을 찾는다", () => {
    expect(getConcept("d")?.title).toBe("D");
  });
  it("없는 id는 undefined", () => {
    expect(getConcept("ghost")).toBeUndefined();
    expect(getConcept("")).toBeUndefined();
  });
});

describe("prereqsOf: 바로 아래 개념", () => {
  it("적힌 순서대로 바로 아래 개념만 준다", () => {
    expect(ids(prereqsOf("d"))).toEqual(["b", "c", "a"]);
    expect(ids(prereqsOf("b"))).toEqual(["a"]);
  });
  it("뿌리 개념과 없는 id는 빈 배열", () => {
    expect(prereqsOf("a")).toEqual([]);
    expect(prereqsOf("ghost")).toEqual([]);
  });
  it("그래프에 없는 선수 개념 id는 건너뛴다", () => {
    expect(ids(prereqsOf("g"))).toEqual(["f"]);
  });
});

describe("nextOf: 바로 위 개념", () => {
  it("이 개념을 직접 딛는 개념만 준다", () => {
    expect(ids(nextOf("a")).sort()).toEqual(["b", "c", "d"]);
    expect(ids(nextOf("c")).sort()).toEqual(["d", "e"]);
  });
  it("아무도 딛지 않는 개념과 없는 id는 빈 배열", () => {
    expect(nextOf("d")).toEqual([]);
    expect(nextOf("e")).toEqual([]);
    expect(nextOf("nope")).toEqual([]);
  });
  it("prereqsOf와 서로 거꾸로다", () => {
    for (const id of ["a", "b", "c", "d", "e", "f", "g"]) {
      for (const p of prereqsOf(id)) expect(ids(nextOf(p.id)), `${p.id} → ${id}`).toContain(id);
      for (const n of nextOf(id)) expect(ids(prereqsOf(n.id)), `${id} → ${n.id}`).toContain(id);
    }
  });
});

describe("rootsOf: 뿌리까지 내려가며 만나는 모든 선수 개념", () => {
  it("가까운 것부터, 중복 없이", () => {
    expect(ids(rootsOf("d"))).toEqual(["b", "c", "a"]);
    expect(ids(rootsOf("e"))).toEqual(["c", "a"]);
  });
  it("여러 길로 닿는 개념도 한 번만 나온다", () => {
    const r = ids(rootsOf("d"));
    expect(r.filter((x) => x === "a")).toHaveLength(1);
  });
  it("자기 자신은 들어가지 않는다", () => {
    for (const id of ["a", "b", "c", "d", "e", "f", "g"]) expect(ids(rootsOf(id))).not.toContain(id);
  });
  it("뿌리 개념과 없는 id는 빈 배열", () => {
    expect(rootsOf("a")).toEqual([]);
    expect(rootsOf("f")).toEqual([]);
    expect(rootsOf("nope")).toEqual([]);
  });
  it("그래프에 없는 선수 개념 id는 건너뛴다", () => {
    expect(ids(rootsOf("g"))).toEqual(["f"]);
  });
  it("바로 아래 개념은 모두 들어 있고, 들어 있는 개념의 뿌리도 모두 들어 있다(닫혀 있다)", () => {
    for (const id of ["a", "b", "c", "d", "e", "f", "g"]) {
      const roots = new Set(ids(rootsOf(id)));
      for (const p of prereqsOf(id)) expect(roots.has(p.id)).toBe(true);
      for (const r of roots) for (const rr of rootsOf(r)) expect(roots.has(rr.id), `${id}: ${r} → ${rr.id}`).toBe(true);
    }
  });
});
