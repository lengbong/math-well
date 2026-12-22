import { describe, expect, it } from "vitest";
import { mergeProgress } from "./merge";
import { emptyProgress, type ConceptProgress, type ProgressData } from "./store";

const concept = (patch: Partial<ConceptProgress> = {}): ConceptProgress => ({
  stepsDone: [],
  checksDone: [],
  challengesDone: [],
  whysOpened: [],
  mastered: false,
  firstVisited: "2026-03-10T03:00:00.000Z",
  lastVisited: "2026-03-15T03:00:00.000Z",
  ...patch,
});
const progress = (concepts: ProgressData["concepts"], rest: Partial<ProgressData> = {}): ProgressData => ({ ...emptyProgress(), concepts, ...rest });

/** 저장된 쪽에 이미 다 있을 때: 아무것도 만들지 않는다(다시 쓰면 탭끼리 끝없이 주고받는다) */
describe("채울 것이 없으면 저장된 쪽을 그대로 돌려준다", () => {
  const base = progress({ a: concept({ stepsDone: ["s1"], qs: { "c:1": { ok: "2026-03-15" } } }) }, { xp: 5, days: { "2026-03-15": 5 } });

  it("같은 기록", () => {
    const same = structuredClone(base);
    expect(mergeProgress(base, same)).toBe(same);
  });

  it("저장된 쪽이 더 나아간 기록", () => {
    const more = progress(
      {
        a: concept({
          stepsDone: ["s1", "s2"],
          mastered: true,
          review: { stage: 0, due: "2026-03-16" },
          lastVisited: "2026-03-15T04:00:00.000Z",
          qs: { "c:1": { ok: "2026-03-15", note: 1 }, "c:2": { miss: 1 } },
        }),
        b: concept(),
      },
      { xp: 60, days: { "2026-03-15": 60 }, widgetsTried: ["w"], tutorAsks: 2 },
    );
    expect(mergeProgress(base, more)).toBe(more);
  });

  it("빈 기록에서 온 탭", () => {
    expect(mergeProgress(emptyProgress(), base)).toBe(base);
  });
});

describe("저장된 쪽에 빠진 것을 채운다", () => {
  it("두 탭이 같은 기록에서 갈라져 서로 다른 단계를 마쳤으면 둘 다 남고, xp도 둘 다 센다", () => {
    const day = "2026-03-15";
    const mine = progress({ a: concept({ stepsDone: ["s1", "s2"] }) }, { xp: 10, days: { [day]: 10 } });
    const theirs = progress({ a: concept({ stepsDone: ["s1"], checksDone: ["s1.0"] }) }, { xp: 10, days: { [day]: 10 } });
    const both = mergeProgress(mine, theirs);
    expect(both.concepts.a.stepsDone).toEqual(["s1", "s2"]);
    expect(both.concepts.a.checksDone).toEqual(["s1.0"]);
    expect(both.xp).toBe(15);
    expect(both.days).toEqual({ [day]: 15 });
  });

  it("같은 단계를 두 탭에서 마쳤으면 한 번만 남고 xp도 한 번", () => {
    const a = progress({ a: concept({ stepsDone: ["s1"] }) }, { xp: 5, days: { "2026-03-15": 5 } });
    const b = structuredClone(a);
    expect(mergeProgress(a, b)).toEqual(a);
  });

  it("예전 화면이 옛 기록을 덮어썼으면 그동안 한 것을 모두 되살린다", () => {
    const old = progress({ a: concept({ stepsDone: ["s1"], lastVisited: "2026-03-01T03:00:00.000Z" }) }, { xp: 5, days: { "2026-03-01": 5 } });
    const mine = progress(
      {
        a: concept({
          stepsDone: ["s1", "s2"],
          challengesDone: ["c1", "c2"],
          whysOpened: ["w1"],
          mastered: true,
          review: { stage: 2, due: "2026-03-22", last: "2026-03-15", log: ["2026-03-15"] },
          qs: { "c:c1": { ok: "2026-03-15" } },
        }),
        b: concept({ stepsDone: ["t1"] }),
      },
      { xp: 122, days: { "2026-03-01": 5, "2026-03-15": 117 }, widgetsTried: ["w1", "w2"], tutorAsks: 3 },
    );
    expect(mergeProgress(mine, old)).toEqual(mine);
  });

  it("도전의 난이도는 기록에 없어도 내가 보던 xp보다 줄지 않는다", () => {
    const mine = progress({ a: concept({ challengesDone: ["boss"] }) }, { xp: 30, days: { "2026-03-15": 30 } });
    const theirs = progress({}, {});
    const both = mergeProgress(mine, theirs);
    expect(both.xp).toBe(30);
    expect(both.days).toEqual({ "2026-03-15": 30 });
  });

  it("써 본 위젯은 모으고, 튜터에게 물은 횟수는 큰 쪽", () => {
    const both = mergeProgress(progress({}, { widgetsTried: ["a", "b"], tutorAsks: 1 }), progress({}, { widgetsTried: ["b", "c"], tutorAsks: 4 }));
    expect(both.widgetsTried).toEqual(["b", "c", "a"]);
    expect(both.tutorAsks).toBe(4);
  });

  it("받은 값을 고치지 않는다", () => {
    const mine = progress({ a: concept({ stepsDone: ["s2"], qs: { "k:1": { miss: 1 } } }) }, { xp: 5, days: { "2026-03-15": 5 } });
    const theirs = progress({ a: concept({ stepsDone: ["s1"] }) }, { xp: 5, days: { "2026-03-15": 5 } });
    const before = structuredClone([mine, theirs]);
    mergeProgress(mine, theirs);
    expect([mine, theirs]).toEqual(before);
  });
});

describe("문제 기록(qs)과 복습 일정", () => {
  const withQs = (qs: ConceptProgress["qs"], review?: ConceptProgress["review"]) => progress({ a: concept({ ...(qs ? { qs } : {}), ...(review ? { review } : {}) }) });

  it("한쪽에만 있는 문제는 모두 남는다", () => {
    const both = mergeProgress(withQs({ "c:1": { miss: 1, note: 1 } }), withQs({ "c:2": { ok: "2026-03-15" } }));
    expect(both.concepts.a.qs).toEqual({ "c:1": { miss: 1, note: 1 }, "c:2": { ok: "2026-03-15" } });
  });

  it("같은 문제면 나중에 맞힌 쪽, 같은 날이면 저장된 쪽", () => {
    const older = { ok: "2026-03-10", note: 1 as const };
    const newer = { ok: "2026-03-15" };
    expect(mergeProgress(withQs({ "c:1": newer }), withQs({ "c:1": older })).concepts.a.qs).toEqual({ "c:1": newer });
    expect(mergeProgress(withQs({ "c:1": older }), withQs({ "c:1": newer })).concepts.a.qs).toEqual({ "c:1": newer });
    expect(mergeProgress(withQs({ "c:1": { ok: "2026-03-15", hints: 1 } }), withQs({ "c:1": newer })).concepts.a.qs).toEqual({ "c:1": newer });
  });

  it("막 틀린 문제(fresh)는 빠진 쪽에 그대로 채워지고, 바로 고쳐 노트에서 뺀 것이 나중이면 되살아나지 않는다", () => {
    const missed = { miss: 1, note: 1, fresh: 1 } as const;
    const fixed = { miss: 1, ok: "2026-03-15" } as const;
    expect(mergeProgress(withQs({ "c:1": missed }), withQs({})).concepts.a.qs).toEqual({ "c:1": missed });
    expect(mergeProgress(withQs({ "c:1": fixed }), withQs({ "c:1": missed })).concepts.a.qs).toEqual({ "c:1": fixed });
    const theirs = withQs({ "c:1": fixed });
    expect(mergeProgress(withQs({ "c:1": missed }), theirs)).toBe(theirs);
  });

  it("두 탭이 거의 동시에 틀렸을 때 한쪽이라도 전부터 노트에 있던 문제로 보았으면 그렇게 남는다", () => {
    const fresh = { miss: 1, note: 1, fresh: 1 } as const;
    const old = { miss: 1, note: 1 } as const;
    for (const both of [mergeProgress(withQs({ "c:1": old }), withQs({ "c:1": fresh })), mergeProgress(withQs({ "c:1": fresh }), withQs({ "c:1": old }))]) {
      expect(both.concepts.a.qs).toEqual({ "c:1": old });
    }
    // 그 사이 정복했다가 다시 막 틀린 것이면 저장된 쪽이 나중이다
    const again = withQs({ "c:1": { ...fresh, cleared: "2026-03-15", ok: "2026-03-15" } });
    expect(mergeProgress(withQs({ "c:1": { ...old, ok: "2026-03-15" } }), again)).toBe(again);
  });

  it("복습 일정은 나중에 복습한 쪽", () => {
    const first = { stage: 0, due: "2026-03-11" };
    const later = { stage: 1, due: "2026-03-14", last: "2026-03-11", log: ["2026-03-11"] };
    expect(mergeProgress(withQs(undefined, later), withQs(undefined, first)).concepts.a.review).toEqual(later);
    expect(mergeProgress(withQs(undefined, first), withQs(undefined, later)).concepts.a.review).toEqual(later);
    expect(mergeProgress(withQs(undefined, first), withQs(undefined)).concepts.a.review).toEqual(first);
  });

  it("예전 기록에 없는 칸은 만들지 않는다", () => {
    const both = mergeProgress(progress({ a: concept({ stepsDone: ["s1"] }) }), progress({ a: concept() }));
    expect(both.concepts.a).not.toHaveProperty("qs");
    expect(both.concepts.a).not.toHaveProperty("review");
  });

  it("처음 온 날은 이른 쪽, 마지막으로 온 날은 늦은 쪽", () => {
    const a = progress({ a: concept({ firstVisited: "2026-01-01T00:00:00.000Z", lastVisited: "2026-01-02T00:00:00.000Z" }) });
    const b = progress({ a: concept({ firstVisited: "2026-02-01T00:00:00.000Z", lastVisited: "2026-02-02T00:00:00.000Z" }) });
    for (const both of [mergeProgress(a, b), mergeProgress(b, a)]) {
      expect(both.concepts.a).toMatchObject({ firstVisited: "2026-01-01T00:00:00.000Z", lastVisited: "2026-02-02T00:00:00.000Z" });
    }
  });
});
