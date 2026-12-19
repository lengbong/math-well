import { describe, expect, it } from "vitest";
import type { Concept, GradeId, StrandId } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";
import { continueTarget, followUps, latestMastered, nodeStateOf, recommend, startingConcept } from "./recommend";

/* 작은 가짜 그래프로 검증한다(실제 콘텐츠는 계속 바뀌므로 쓰지 않는다). */

const concept = (id: string, prereqs: string[] = [], strand: StrandId = "number"): Concept => ({
  id,
  title: id,
  grade: id.split("-")[0] as GradeId,
  strand,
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
const mastered = (over: Partial<ConceptProgress> = {}) => progress({ mastered: true, ...over });

const ids = (recs: { concept: Concept }[]) => recs.map((r) => r.concept.id);
const setOf = (...xs: string[]) => new Set(xs);

describe("nodeStateOf", () => {
  const ready = setOf("a", "b");

  it("레슨이 있고 손대지 않았으면 '배울 수 있어요'", () => {
    expect(nodeStateOf("a", {}, ready)).toBe("ready");
  });
  it("손댔으면 '배우는 중'", () => {
    expect(nodeStateOf("a", { a: progress() }, ready)).toBe("learning");
  });
  it("익혔으면 '익혔어요'", () => {
    expect(nodeStateOf("a", { a: mastered() }, ready)).toBe("mastered");
  });
  it("레슨이 없으면 '준비 중'", () => {
    expect(nodeStateOf("z", {}, ready)).toBe("soon");
    expect(nodeStateOf("z", { z: progress() }, ready)).toBe("soon");
  });
  it("익힌 기록은 레슨이 사라져도 익힌 것으로 남는다", () => {
    expect(nodeStateOf("z", { z: mastered() }, ready)).toBe("mastered");
  });
  it("다른 개념의 기록은 영향을 주지 않는다", () => {
    expect(nodeStateOf("a", { b: mastered() }, ready)).toBe("ready");
  });
});

describe("continueTarget: 이어서 하기", () => {
  const all = [concept("e6-a"), concept("e6-b"), concept("e6-c")];

  it("기록이 없으면 없다", () => {
    expect(continueTarget(all, {})).toBeNull();
  });

  it("가장 최근에 들른 개념을 고른다", () => {
    const t = continueTarget(all, {
      "e6-a": progress({ lastVisited: "2026-03-01T10:00:00.000Z" }),
      "e6-b": progress({ lastVisited: "2026-03-03T10:00:00.000Z" }),
      "e6-c": progress({ lastVisited: "2026-03-02T10:00:00.000Z" }),
    });
    expect(t?.concept.id).toBe("e6-b");
    expect(t?.progress.lastVisited).toBe("2026-03-03T10:00:00.000Z");
  });

  it("더 최근에 들렀어도 익힌 것보다 배우는 중인 것이 먼저다", () => {
    const t = continueTarget(all, {
      "e6-a": progress({ lastVisited: "2026-03-01T10:00:00.000Z" }),
      "e6-b": mastered({ lastVisited: "2026-03-09T10:00:00.000Z" }),
    });
    expect(t?.concept.id).toBe("e6-a");
  });

  it("모두 익혔으면 그중 가장 최근 것", () => {
    const t = continueTarget(all, {
      "e6-a": mastered({ lastVisited: "2026-03-05T10:00:00.000Z" }),
      "e6-b": mastered({ lastVisited: "2026-03-01T10:00:00.000Z" }),
    });
    expect(t?.concept.id).toBe("e6-a");
  });

  it("그래프에서 사라진 개념의 기록은 건너뛴다", () => {
    const t = continueTarget(all, {
      "e6-gone": progress({ lastVisited: "2026-03-09T10:00:00.000Z" }),
      "e6-a": progress({ lastVisited: "2026-03-01T10:00:00.000Z" }),
    });
    expect(t?.concept.id).toBe("e6-a");
    expect(continueTarget(all, { "e6-gone": progress() })).toBeNull();
  });

  it("기록에 적힌 순서와 상관없다", () => {
    const older = progress({ lastVisited: "2026-03-01T10:00:00.000Z" });
    const newer = progress({ lastVisited: "2026-03-02T10:00:00.000Z" });
    expect(continueTarget(all, { "e6-a": older, "e6-b": newer })?.concept.id).toBe("e6-b");
    expect(continueTarget(all, { "e6-b": newer, "e6-a": older })?.concept.id).toBe("e6-b");
  });
});

describe("recommend: 오늘의 추천", () => {
  /*
   *  e6-root ──▶ e6-mid ──▶ m1-top
   *  e6-solo               m1-two (e6-root, e6-solo 둘 다 필요)
   */
  const all = [
    concept("e6-root"),
    concept("e6-solo"),
    concept("e6-mid", ["e6-root"]),
    concept("m1-top", ["e6-mid"]),
    concept("m1-two", ["e6-root", "e6-solo"]),
  ];
  const allReady = new Set(all.map((c) => c.id));

  it("처음에는 뿌리가 없는 개념을 권하고, 다음 개념을 더 많이 열어 주는 것이 먼저다", () => {
    const recs = recommend(all, {}, allReady, { limit: 2 });
    expect(ids(recs)).toEqual(["e6-root", "e6-solo"]); // root는 2개(mid, two), solo는 1개(two)를 연다
    expect(recs.map((r) => r.reason)).toEqual(["바로 시작할 수 있어요", "바로 시작할 수 있어요"]);
  });

  it("방금 익힌 개념에서 이어지는 개념을 맨 앞에 권한다", () => {
    const recs = recommend(all, { "e6-root": mastered() }, allReady, { limit: 2 });
    expect(ids(recs)).toEqual(["e6-mid", "e6-solo"]); // 이어지는 mid가 뿌리 없는 solo보다 먼저
    expect(recs[0].reason).toBe("익힌 ‘e6-root’에서 이어져요");
    expect(recs[1].reason).toBe("바로 시작할 수 있어요");
  });

  it("여러 개를 익혔으면 가장 최근에 들른 익힌 개념에서 이어지는 것이 먼저다", () => {
    const g = [concept("e6-a"), concept("e6-b"), concept("e6-a2", ["e6-a"]), concept("e6-b2", ["e6-b"])];
    const ready = new Set(g.map((c) => c.id));
    const older = mastered({ lastVisited: "2026-02-01T00:00:00.000Z" });
    const newer = mastered({ lastVisited: "2026-03-01T00:00:00.000Z" });
    expect(ids(recommend(g, { "e6-a": older, "e6-b": newer }, ready))).toEqual(["e6-b2", "e6-a2"]);
    expect(ids(recommend(g, { "e6-a": newer, "e6-b": older }, ready))).toEqual(["e6-a2", "e6-b2"]);
    // 익힌 것이 아닌 '배우는 중' 기록은 방금 익힌 개념으로 치지 않는다
    expect(latestMastered({ "e6-a": older, "e6-b": progress({ lastVisited: "2026-04-01T00:00:00.000Z" }) })).toBe("e6-a");
  });

  it("이어지는 개념이라도 다른 뿌리가 남아 있으면 바로 할 수 있는 것 뒤에 온다", () => {
    const recs = recommend(all, { "e6-root": mastered() }, allReady, { limit: 4 });
    expect(ids(recs)).toEqual(["e6-mid", "e6-solo", "m1-top", "m1-two"]); // two는 root에서 이어지지만 solo가 남았다
    expect(recs[3].reason).toBe("뿌리 개념 1개를 먼저 보면 좋아요");
  });

  it("선수 개념을 모두 익힌 개념이 열린다", () => {
    const recs = recommend(all, { "e6-root": mastered(), "e6-mid": mastered({ lastVisited: "2026-01-02T00:00:00.000Z" }) }, allReady, { limit: 3 });
    expect(ids(recs)).toEqual(["m1-top", "e6-solo", "m1-two"]);
    expect(recs[0].reason).toBe("익힌 ‘e6-mid’에서 이어져요");
  });

  it("익힌 개념은 다시 권하지 않는다", () => {
    const done = { "e6-root": mastered(), "e6-solo": mastered({ lastVisited: "2026-01-03T00:00:00.000Z" }), "e6-mid": mastered() };
    const recs = recommend(all, done, allReady, { limit: 10 });
    expect(ids(recs)).toEqual(["m1-two", "m1-top"]); // 가장 최근에 익힌 solo에서 이어지는 two가 먼저
    expect(recs.map((r) => r.reason)).toEqual(["익힌 ‘e6-solo’에서 이어져요", "뿌리 개념을 모두 익혔어요"]);
  });

  it("전부 익혔으면 권할 것이 없다", () => {
    const done = Object.fromEntries(all.map((c) => [c.id, mastered()]));
    expect(recommend(all, done, allReady)).toEqual([]);
  });

  it("레슨이 준비되지 않은 개념은 권하지 않는다", () => {
    const recs = recommend(all, {}, setOf("e6-solo", "m1-top"), { limit: 10 });
    expect(ids(recs)).not.toContain("e6-root");
    expect(ids(recs)).not.toContain("e6-mid");
    expect(ids(recs)).not.toContain("m1-two");
    expect(ids(recs)[0]).toBe("e6-solo");
  });

  it("'이어서 하기'에 나온 개념(exclude)은 뺀다", () => {
    const recs = recommend(all, {}, allReady, { limit: 10, exclude: ["e6-root"] });
    expect(ids(recs)).not.toContain("e6-root");
    expect(ids(recs)[0]).toBe("e6-solo");
  });

  it("limit만큼만 돌려주고, 기본은 3개다", () => {
    expect(recommend(all, {}, allReady)).toHaveLength(3);
    expect(recommend(all, {}, allReady, { limit: 1 })).toHaveLength(1);
    expect(recommend(all, {}, allReady, { limit: 0 })).toEqual([]);
    expect(recommend(all, {}, allReady, { limit: 99 })).toHaveLength(all.length);
  });

  it("바로 할 수 있는 것이 모자라면, 선수 개념이 적게 남은 것부터 채운다", () => {
    const recs = recommend(all, {}, allReady, { limit: 5 });
    // 1순위: root, solo / 2순위: mid(1개 남음), top(1개 남음, 더 높은 학년), two(2개 남음)
    expect(ids(recs)).toEqual(["e6-root", "e6-solo", "e6-mid", "m1-top", "m1-two"]);
    expect(recs[2].reason).toBe("뿌리 개념 1개를 먼저 보면 좋아요");
    expect(recs[4].reason).toBe("뿌리 개념 2개를 먼저 보면 좋아요");
  });

  it("바로 할 수 있는 것이 충분하면 선수 개념이 남은 것은 섞지 않는다", () => {
    const recs = recommend(all, {}, allReady, { limit: 2 });
    expect(ids(recs)).not.toContain("e6-mid");
  });

  it("배우다 멈춘 개념을 먼저 권한다", () => {
    const recs = recommend(all, { "e6-solo": progress() }, allReady, { limit: 2 });
    expect(ids(recs)).toEqual(["e6-solo", "e6-root"]);
    expect(recs[0].reason).toBe("배우다 멈춘 개념이에요");
  });

  it("같은 조건이면 얕은 학년이 먼저다", () => {
    const g = [concept("m1-x"), concept("e6-y"), concept("h1-z"), concept("m3-w")];
    expect(ids(recommend(g, {}, new Set(g.map((c) => c.id)), { limit: 4 }))).toEqual(["e6-y", "m1-x", "m3-w", "h1-z"]);
  });

  it("그래프에 없는 선수 개념 id는 막는 것으로 치지 않는다", () => {
    const g = [concept("e6-a", ["e6-ghost"])];
    const recs = recommend(g, {}, setOf("e6-a"));
    expect(ids(recs)).toEqual(["e6-a"]);
    expect(recs[0].reason).not.toMatch(/먼저 보면/);
  });

  it("익히지 않고 손만 댄 선수 개념은 아직 남은 것이다", () => {
    const recs = recommend(all, { "e6-root": progress() }, allReady, { limit: 10, exclude: ["e6-root"] });
    const mid = recs.find((r) => r.concept.id === "e6-mid");
    expect(mid?.reason).toBe("뿌리 개념 1개를 먼저 보면 좋아요");
  });

  it("같은 개념을 두 번 권하지 않는다", () => {
    const recs = ids(recommend(all, { "e6-root": mastered(), "e6-solo": progress() }, allReady, { limit: 99 }));
    expect(new Set(recs).size).toBe(recs.length);
  });

  describe("아이 학년(grade)", () => {
    it("아래 학년 개념은 아는 것으로 보고 권하지 않는다", () => {
      const recs = recommend(all, {}, allReady, { limit: 10, grade: "m1" });
      expect(ids(recs).sort()).toEqual(["m1-top", "m1-two"]);
    });

    it("아래 학년 선수 개념은 익힌 것으로 쳐서 그 학년 개념이 바로 열린다", () => {
      const recs = recommend(all, {}, allReady, { limit: 10, grade: "m1" });
      expect(recs.every((r) => r.reason === "뿌리 개념을 모두 익혔어요")).toBe(true);
    });

    it("아래 학년이라도 손댄(파고들어 내려간) 개념은 예외로 권한다", () => {
      const recs = recommend(all, { "e6-mid": progress() }, allReady, { limit: 10, grade: "m1" });
      expect(ids(recs)[0]).toBe("e6-mid");
      expect(recs[0].reason).toBe("배우다 멈춘 개념이에요");
      // 그 개념에 기대는 위 학년 개념은 아직 뿌리가 남았다
      expect(recs.find((r) => r.concept.id === "m1-top")?.reason).toBe("뿌리 개념 1개를 먼저 보면 좋아요");
    });

    it("아래 학년에서 익힌 개념은 그대로 익힌 것이다", () => {
      const recs = recommend(all, { "e6-mid": mastered() }, allReady, { limit: 10, grade: "m1" });
      expect(ids(recs).sort()).toEqual(["m1-top", "m1-two"]);
    });

    it("초6(가장 아래 학년)이면 학년을 안 준 것과 같다", () => {
      expect(ids(recommend(all, {}, allReady, { limit: 10, grade: "e6" }))).toEqual(
        ids(recommend(all, {}, allReady, { limit: 10 })),
      );
    });

    it("자기 학년보다 위 학년 개념도 뿌리가 열려 있으면 권한다", () => {
      const g = [concept("m1-a"), concept("m2-b", ["m1-a"]), concept("h1-c")];
      const recs = recommend(g, { "m1-a": mastered() }, new Set(g.map((c) => c.id)), { limit: 10, grade: "m1" });
      expect(ids(recs)).toEqual(["m2-b", "h1-c"]);
    });
  });
});

describe("followUps: 익힌 다음에 이어 갈 개념", () => {
  /*
   *  e6-root ──▶ e6-mid
   *     │ ╲
   *     │  ▶ m1-two (e6-solo도 필요)
   *     ▶ m1-far
   */
  const all = [concept("e6-root"), concept("e6-solo"), concept("m1-far", ["e6-root"]), concept("e6-mid", ["e6-root"]), concept("m1-two", ["e6-root", "e6-solo"])];
  const ready = new Set(all.map((c) => c.id));

  it("그 개념을 뿌리로 둔 것만, 다른 뿌리가 안 남은 것 → 얕은 학년 순으로", () => {
    expect(followUps(all, { "e6-root": mastered() }, ready, "e6-root").map((c) => c.id)).toEqual(["e6-mid", "m1-far", "m1-two"]);
  });
  it("아직 '익힘' 표시가 저장되기 전이어도(방금 익히는 순간) 그 개념은 익힌 것으로 친다", () => {
    expect(followUps(all, {}, ready, "e6-root").map((c) => c.id)).toEqual(["e6-mid", "m1-far", "m1-two"]);
  });
  it("이미 익힌 것과 레슨이 없는 것은 뺀다", () => {
    const some = new Set(["e6-root", "e6-mid", "m1-two"]);
    expect(followUps(all, { "e6-root": mastered(), "e6-mid": mastered() }, some, "e6-root").map((c) => c.id)).toEqual(["m1-two"]);
  });
  it("이어질 개념이 없으면 빈 목록", () => {
    expect(followUps(all, {}, ready, "e6-mid")).toEqual([]);
  });
});

describe("startingConcept: 처음 온 아이가 시작할 개념", () => {
  const all = [concept("e6-a"), concept("e6-b"), concept("m1-a"), concept("m2-a"), concept("h1-a")];

  it("학년을 안 주면 초6에서 레슨이 준비된 첫 개념", () => {
    expect(startingConcept(all, setOf("e6-b", "m1-a"))?.id).toBe("e6-b");
    expect(startingConcept(all, setOf("e6-a", "e6-b", "m1-a"))?.id).toBe("e6-a");
  });

  it("아이 학년에 레슨이 있으면 그 학년에서 시작한다", () => {
    expect(startingConcept(all, setOf("e6-a", "m1-a", "m2-a"), "m1")?.id).toBe("m1-a");
    expect(startingConcept(all, setOf("e6-a", "m1-a", "m2-a"), "m2")?.id).toBe("m2-a");
  });

  it("그 학년 레슨이 없으면 레슨이 있는 가장 가까운 아래 학년에서 시작한다", () => {
    expect(startingConcept(all, setOf("e6-a", "m1-a"), "m3")?.id).toBe("m1-a");
    expect(startingConcept(all, setOf("e6-a", "h1-a"), "m3")?.id).toBe("e6-a");
  });

  it("아래로 내려가도 없으면 준비된 아무 개념이라도 준다", () => {
    expect(startingConcept(all, setOf("h1-a"), "m1")?.id).toBe("h1-a");
  });

  it("준비된 레슨이 하나도 없으면 null", () => {
    expect(startingConcept(all, new Set())).toBeNull();
    expect(startingConcept([], setOf("e6-a"))).toBeNull();
  });
});
