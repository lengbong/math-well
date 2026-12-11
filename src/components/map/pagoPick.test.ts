import { describe, expect, it } from "vitest";
import type { Concept, GradeId } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";
import { pagoPick } from "./pagoPick";

/* 작은 가짜 그래프로 검증한다(실제 콘텐츠는 계속 바뀌므로 쓰지 않는다). */

const concept = (id: string, prereqs: string[] = []): Concept => ({
  id,
  title: `제목 ${id}`,
  grade: id.split("-")[0] as GradeId,
  strand: "number",
  unit: "단원",
  summary: "",
  prereqs,
});

const progress = (over: Partial<ConceptProgress> = {}): ConceptProgress => ({
  stepsDone: [],
  checksDone: [],
  challengesDone: [],
  whysOpened: [],
  mastered: false,
  firstVisited: "2026-01-01T00:00:00.000Z",
  lastVisited: "2026-01-01T00:00:00.000Z",
  ...over,
});
const mastered = (at: string) => progress({ mastered: true, lastVisited: at });

const ALL = [
  concept("e6-a"),
  concept("e6-b", ["e6-a"]),
  concept("e6-c", ["e6-a", "e6-b"]),
  concept("m1-a"),
  concept("m1-b", ["m1-a"]),
];
const READY = new Set(ALL.map((c) => c.id));

describe("pagoPick", () => {
  it("아무것도 열어 보지 않았으면 시작 개념", () => {
    const pick = pagoPick(ALL, {}, READY, "e6");
    expect(pick?.kind).toBe("start");
    expect(pick?.concept.id).toBe("e6-a");
  });

  it("학년이 있으면 그 학년에서 시작한다", () => {
    expect(pagoPick(ALL, {}, READY, "m1")?.concept.id).toBe("m1-a");
  });

  it("지도에 없는 개념 기록만 있으면 처음 온 것으로 본다", () => {
    expect(pagoPick(ALL, { "zz-gone": progress() }, READY, "e6")?.kind).toBe("start");
  });

  it("배우다 멈춘 개념을 이어서 권한다", () => {
    const pick = pagoPick(ALL, { "e6-b": progress({ stepsDone: ["s1", "s2"] }) }, READY, "e6");
    expect(pick).toMatchObject({ kind: "continue", concept: { id: "e6-b" } });
    expect(pick?.reason).toContain("단계 2개");
  });

  it("레슨이 닫힌 개념은 이어서 권하지 않는다", () => {
    const ready = new Set(["e6-a", "e6-c", "m1-a", "m1-b"]);
    const pick = pagoPick(ALL, { "e6-b": progress() }, ready, "e6");
    expect(pick?.kind).toBe("next");
    expect(pick?.concept.id).not.toBe("e6-b");
  });

  it("익힌 뿌리에서 이어지는 다음 개념을, 가장 최근에 익힌 뿌리와 함께 말한다", () => {
    const pick = pagoPick(
      ALL,
      { "e6-a": mastered("2026-02-01T00:00:00.000Z"), "e6-b": mastered("2026-03-01T00:00:00.000Z") },
      READY,
      "e6",
    );
    expect(pick).toMatchObject({ kind: "next", concept: { id: "e6-c" } });
    expect(pick?.reason).toBe("지난번에 익힌 ‘제목 e6-b’\u2060에서 바로 이어져요.");
  });

  it("이유는 늘 마침표로 끝나는 한 문장", () => {
    const pick = pagoPick(ALL, { "e6-a": mastered("2026-02-01T00:00:00.000Z") }, new Set(["e6-a", "m1-a"]), "e6");
    expect(pick?.concept.id).toBe("m1-a");
    expect(pick?.reason).toMatch(/[.?!]$/);
  });

  it("열린 레슨을 모두 익혔으면 없다", () => {
    const all = Object.fromEntries(ALL.map((c) => [c.id, mastered("2026-02-01T00:00:00.000Z")]));
    expect(pagoPick(ALL, all, READY, "e6")).toBeNull();
  });
});
