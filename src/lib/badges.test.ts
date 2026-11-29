import { describe, expect, it } from "vitest";
import type { Concept, GradeId, StrandId } from "@/content/types";
import type { ConceptProgress, ProgressData } from "@/lib/progress/store";
import { computeBadges, longestStreak } from "./badges";

const concept = (id: string, strand: StrandId = "number"): Concept => ({
  id,
  title: id,
  grade: id.split("-")[0] as GradeId,
  strand,
  unit: "단원",
  summary: "",
  prereqs: [],
});

const cp = (over: Partial<ConceptProgress> = {}): ConceptProgress => ({
  stepsDone: [],
  checksDone: [],
  challengesDone: [],
  whysOpened: [],
  mastered: false,
  firstVisited: "2026-01-01T00:00:00.000Z",
  lastVisited: "2026-01-01T00:00:00.000Z",
  ...over,
});

const data = (over: Partial<ProgressData> = {}): ProgressData => ({
  version: 1,
  concepts: {},
  xp: 0,
  days: {},
  widgetsTried: [],
  tutorAsks: 0,
  ...over,
});

const seq = (n: number, prefix: string) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

/** 2026-01-01부터 n일 연속 */
const runOfDays = (n: number, start = new Date(2026, 0, 1)) => {
  const days: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    days[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`] = 5;
  }
  return days;
};

/** 다섯 갈래에 걸친 작은 그래프: 초6 3개, 중1 2개 */
const ALL: Concept[] = [
  concept("e6-n", "number"),
  concept("e6-a", "algebra"),
  concept("e6-g", "geometry"),
  concept("m1-f", "function"),
  concept("m1-d", "data"),
];

const badge = (d: ProgressData, id: string, all: Concept[] = ALL) => {
  const b = computeBadges(d, all).find((x) => x.id === id);
  if (!b) throw new Error(`배지 없음: ${id}`);
  return b;
};

describe("longestStreak: 가장 길게 이어진 연속 학습일", () => {
  it("기록이 없으면 0, 하루면 1", () => {
    expect(longestStreak({})).toBe(0);
    expect(longestStreak({ "2026-03-15": 5 })).toBe(1);
  });

  it("떨어진 날들은 각각 1", () => {
    expect(longestStreak({ "2026-03-01": 5, "2026-03-03": 5, "2026-03-05": 5 })).toBe(1);
  });

  it("여러 구간 가운데 가장 긴 것(지금 이어지고 있지 않아도)", () => {
    expect(
      longestStreak({
        "2026-01-01": 5,
        "2026-01-02": 5,
        "2026-01-10": 5,
        "2026-01-11": 5,
        "2026-01-12": 5,
        "2026-01-13": 5,
        "2026-02-01": 5,
      }),
    ).toBe(4);
  });

  it("달이 바뀌어도 이어진다", () => {
    expect(longestStreak({ "2026-01-30": 5, "2026-01-31": 5, "2026-02-01": 5 })).toBe(3);
    expect(longestStreak({ "2026-04-30": 5, "2026-05-01": 5 })).toBe(2);
  });

  it("해가 바뀌어도 이어진다", () => {
    expect(longestStreak({ "2026-12-31": 5, "2027-01-01": 5 })).toBe(2);
  });

  it("윤년 2월 29일을 안다", () => {
    expect(longestStreak({ "2028-02-28": 5, "2028-02-29": 5, "2028-03-01": 5 })).toBe(3);
    // 평년에는 2월 28일 다음 날이 3월 1일
    expect(longestStreak({ "2027-02-28": 5, "2027-03-01": 5 })).toBe(2);
    // 윤년에 29일을 건너뛰면 끊긴다
    expect(longestStreak({ "2028-02-28": 5, "2028-03-01": 5 })).toBe(1);
  });

  it("적힌 순서와 상관없다", () => {
    expect(longestStreak({ "2026-03-03": 5, "2026-03-01": 5, "2026-03-02": 5 })).toBe(3);
  });

  it("xp가 0인 날은 공부하지 않은 날이다", () => {
    expect(longestStreak({ "2026-03-01": 5, "2026-03-02": 0, "2026-03-03": 5 })).toBe(1);
    expect(longestStreak({ "2026-03-01": 0 })).toBe(0);
  });

  it("날짜가 아닌 키는 무시한다", () => {
    expect(longestStreak({ "2026-03-01": 5, "어제": 5, "2026-3-2": 5, "": 5, "2026-03-02": 5 })).toBe(2);
  });

  it("한 달 내내 이으면 그 날수다", () => {
    expect(longestStreak(runOfDays(30))).toBe(30);
    expect(longestStreak(runOfDays(400))).toBe(400);
  });
});

describe("computeBadges", () => {
  it("빈 기록에서는 아무 배지도 없고 진행은 모두 0", () => {
    const badges = computeBadges(data(), ALL);
    expect(badges.length).toBeGreaterThan(0);
    for (const b of badges) {
      expect(b.earned, b.id).toBe(false);
      expect(b.now, b.id).toBe(0);
    }
  });

  it("배지 id는 서로 다르고, 조건 글은 해요체로 끝난다", () => {
    const badges = computeBadges(data(), ALL);
    expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
    for (const b of badges) expect(b.rule, b.id).toMatch(/요(\([^)]*\))?\.$/);
  });

  it("기록을 고치지 않는다(순수 함수)", () => {
    const d = data({ concepts: { "e6-n": cp({ mastered: true, stepsDone: ["s1"] }) }, days: runOfDays(3) });
    const before = JSON.stringify(d);
    computeBadges(d, ALL);
    expect(JSON.stringify(d)).toBe(before);
  });

  it("첫 걸음: 단계 하나를 끝내면", () => {
    expect(badge(data({ concepts: { "e6-n": cp() } }), "first-step").earned).toBe(false);
    expect(badge(data({ concepts: { "e6-n": cp({ stepsDone: ["s1"] }) } }), "first-step").earned).toBe(true);
  });

  it("첫 우물: 개념 하나를 익히면(배우는 중으로는 안 된다)", () => {
    expect(badge(data({ concepts: { "e6-n": cp({ stepsDone: ["s1", "s2"] }) } }), "first-well").earned).toBe(false);
    expect(badge(data({ concepts: { "e6-n": cp({ mastered: true }) } }), "first-well").earned).toBe(true);
  });

  it.each([
    ["ten-wells", 10],
    ["fifty-wells", 50],
  ])("%s: 개념 %d개를 익혀야 한다", (id, goal) => {
    const masteredN = (n: number) =>
      data({ concepts: Object.fromEntries(seq(n, "e6-x").map((c) => [c, cp({ mastered: true })])) });
    expect(badge(masteredN(goal - 1), id)).toMatchObject({ earned: false, now: goal - 1, goal });
    expect(badge(masteredN(goal), id)).toMatchObject({ earned: true, now: goal, goal });
  });

  it.each([
    ["streak-3", 3],
    ["streak-7", 7],
    ["streak-30", 30],
  ])("%s: %d일 연달아 공부해야 한다", (id, goal) => {
    expect(badge(data({ days: runOfDays(goal - 1) }), id)).toMatchObject({ earned: false, now: goal - 1 });
    expect(badge(data({ days: runOfDays(goal) }), id).earned).toBe(true);
  });

  it("연속 배지는 한 번 얻으면 연속이 끊겨도 남는다", () => {
    // 오래전 7일 연속 + 그 뒤 띄엄띄엄
    const days = { ...runOfDays(7, new Date(2025, 0, 1)), "2026-03-01": 5, "2026-03-09": 5 };
    expect(badge(data({ days }), "streak-7").earned).toBe(true);
    expect(badge(data({ days }), "streak-30").earned).toBe(false);
  });

  it("띄엄띄엄 7일은 일주일 연속이 아니다", () => {
    const days = Object.fromEntries([1, 3, 5, 7, 9, 11, 13].map((d) => [`2026-03-${String(d).padStart(2, "0")}`, 5]));
    expect(badge(data({ days }), "streak-7").earned).toBe(false);
    expect(badge(data({ days }), "streak-3").earned).toBe(false);
  });

  it("깊이 파는 사람: '왜?' 30개(여러 개념에 걸쳐 합친다)", () => {
    const d29 = data({ concepts: { "e6-n": cp({ whysOpened: seq(20, "w") }), "e6-a": cp({ whysOpened: seq(9, "w") }) } });
    const d30 = data({ concepts: { "e6-n": cp({ whysOpened: seq(20, "w") }), "e6-a": cp({ whysOpened: seq(10, "w") }) } });
    expect(badge(d29, "why-30")).toMatchObject({ earned: false, now: 29, goal: 30 });
    expect(badge(d30, "why-30")).toMatchObject({ earned: true, now: 30, goal: 30 });
  });

  it("끈기 있는 탐험가: 도전 과제 20개", () => {
    const d = (n: number) => data({ concepts: { "e6-n": cp({ challengesDone: seq(n, "c") }) } });
    expect(badge(d(19), "challenge-20").earned).toBe(false);
    expect(badge(d(20), "challenge-20").earned).toBe(true);
  });

  it("실험가: 실험실 도구 5개", () => {
    expect(badge(data({ widgetsTried: seq(4, "w") }), "lab-5")).toMatchObject({ earned: false, now: 4 });
    expect(badge(data({ widgetsTried: seq(5, "w") }), "lab-5").earned).toBe(true);
  });

  it("묻는 용기: 튜터에게 10번", () => {
    expect(badge(data({ tutorAsks: 9 }), "tutor-10").earned).toBe(false);
    expect(badge(data({ tutorAsks: 10 }), "tutor-10").earned).toBe(true);
  });

  it("진행 표시는 목표를 넘지 않는다", () => {
    const b = badge(data({ tutorAsks: 250 }), "tutor-10");
    expect(b).toMatchObject({ earned: true, now: 10, goal: 10 });
    for (const x of computeBadges(data({ tutorAsks: 250, widgetsTried: seq(40, "w"), days: runOfDays(100) }), ALL)) {
      expect(x.now, x.id).toBeLessThanOrEqual(x.goal);
    }
  });

  describe("다섯 갈래 탐험가", () => {
    const masteredIds = (...ids: string[]) => data({ concepts: Object.fromEntries(ids.map((id) => [id, cp({ mastered: true })])) });

    it("다섯 갈래에서 하나씩 익혀야 한다", () => {
      expect(badge(masteredIds("e6-n", "e6-a", "e6-g", "m1-f"), "all-strands")).toMatchObject({ earned: false, now: 4, goal: 5 });
      expect(badge(masteredIds("e6-n", "e6-a", "e6-g", "m1-f", "m1-d"), "all-strands").earned).toBe(true);
    });

    it("한 갈래에서 많이 익혀도 한 갈래다", () => {
      const all = [...seq(8, "e6-num").map((id) => concept(id, "number")), ...ALL];
      const d = masteredIds(...seq(8, "e6-num"), "e6-n");
      expect(badge(d, "all-strands", all)).toMatchObject({ earned: false, now: 1 });
    });

    it("손만 댄 갈래는 세지 않는다", () => {
      const d = data({
        concepts: {
          "e6-n": cp({ mastered: true }),
          "e6-a": cp({ mastered: true }),
          "e6-g": cp({ mastered: true }),
          "m1-f": cp({ mastered: true }),
          "m1-d": cp({ stepsDone: ["s1"] }),
        },
      });
      expect(badge(d, "all-strands").earned).toBe(false);
    });

    it("그래프에서 사라진 개념은 갈래로 세지 않는다", () => {
      expect(badge(masteredIds("e6-gone", "e6-n"), "all-strands").now).toBe(1);
    });
  });

  describe("한 학년 완주", () => {
    const masteredIds = (...ids: string[]) => data({ concepts: Object.fromEntries(ids.map((id) => [id, cp({ mastered: true })])) });

    it("한 학년의 개념을 모두 익혀야 한다", () => {
      expect(badge(masteredIds("e6-n", "e6-a"), "grade-complete").earned).toBe(false);
      expect(badge(masteredIds("e6-n", "e6-a", "e6-g"), "grade-complete")).toMatchObject({ earned: true, now: 100, goal: 100 });
    });

    it("어느 학년이든 한 학년이면 된다", () => {
      expect(badge(masteredIds("m1-f", "m1-d"), "grade-complete").earned).toBe(true);
    });

    it("여러 학년에 흩어져 익힌 것으로는 안 되고, 진행은 가장 많이 한 학년 기준이다", () => {
      const b = badge(masteredIds("e6-n", "e6-a", "m1-f"), "grade-complete");
      expect(b.earned).toBe(false);
      expect(b.now).toBe(67); // 초6 3개 중 2개
    });

    it("개념이 하나도 없는 학년은 완주로 치지 않는다", () => {
      // ALL에는 중2~고3 개념이 없다. 빈 학년을 '모두 익힘'으로 보면 처음부터 배지가 생긴다.
      expect(badge(data(), "grade-complete").earned).toBe(false);
      expect(badge(data(), "grade-complete", []).earned).toBe(false);
    });

    it("손만 댄 개념이 섞여 있으면 완주가 아니다", () => {
      const d = data({ concepts: { "m1-f": cp({ mastered: true }), "m1-d": cp({ stepsDone: ["s1"] }) } });
      expect(badge(d, "grade-complete").earned).toBe(false);
    });
  });
});
