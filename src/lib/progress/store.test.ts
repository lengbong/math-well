import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installBrowser, openPage, type Browser } from "@/test/browser";
import type { ProgressData } from "./store";

let browser: Browser;

beforeEach(() => {
  browser = installBrowser();
  // Date만 가짜로 돌린다(연속 학습일·날짜별 xp 검증용). 낮 12시라 시간대와 상관없이 같은 날이다.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 2, 15, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** 아이 한 명을 만들고 고른 상태의 페이지 */
async function pageWithChild(name = "하늘") {
  const page = await openPage(browser);
  await page.useProfiles.getState().boot();
  const p = await page.useProfiles.getState().add({ name, grade: "e6", color: "brand" });
  await page.useProfiles.getState().choose(p.id);
  return { page, id: p.id, progress: page.useProgress };
}

const saved = (id: string) => JSON.parse(browser.local.getItem(`mathwell:progress:${id}`) ?? "null");

describe("XP (DESIGN 7장: 단계 5, 확인 문제 5, 왜? 2, 도전 10/20/30, 익힘 50)", () => {
  it("활동마다 정해진 xp를 준다", async () => {
    const { progress } = await pageWithChild();
    const s = progress.getState();
    s.completeStep("e6-ratio", "s1");
    expect(progress.getState().xp).toBe(5);
    s.completeCheck("e6-ratio", "s1:0");
    expect(progress.getState().xp).toBe(10);
    s.openWhy("e6-ratio", "w1");
    expect(progress.getState().xp).toBe(12);
    s.completeChallenge("e6-ratio", "c1", 1);
    expect(progress.getState().xp).toBe(22);
    s.completeChallenge("e6-ratio", "c2", 2);
    expect(progress.getState().xp).toBe(42);
    s.completeChallenge("e6-ratio", "c3", 3);
    expect(progress.getState().xp).toBe(72);
    s.markMastered("e6-ratio");
    expect(progress.getState().xp).toBe(122);
  });

  it("같은 것을 다시 해도 xp를 또 주지 않는다", async () => {
    const { progress } = await pageWithChild();
    const s = progress.getState();
    for (let i = 0; i < 3; i++) {
      s.completeStep("a", "s1");
      s.completeCheck("a", "k1");
      s.openWhy("a", "w1");
      s.completeChallenge("a", "c1", 3);
      s.markMastered("a");
    }
    expect(progress.getState().xp).toBe(5 + 5 + 2 + 30 + 50);
    expect(progress.getState().concepts.a.stepsDone).toEqual(["s1"]);
    expect(progress.getState().concepts.a.challengesDone).toEqual(["c1"]);
  });

  it("같은 id라도 개념이 다르면 따로 센다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().completeStep("a", "s1");
    progress.getState().completeStep("b", "s1");
    expect(progress.getState().xp).toBe(10);
  });

  it("들르기만 해서는 xp도 공부한 날도 생기지 않지만, 배우는 중이 된다", async () => {
    const { page, progress } = await pageWithChild();
    progress.getState().visit("a");
    expect(progress.getState().xp).toBe(0);
    expect(progress.getState().days).toEqual({});
    expect(page.statusOf(progress.getState().concepts.a)).toBe("learning");
  });

  it("얻은 xp는 그날 날짜에 쌓이고, 합은 전체 xp와 같다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().completeStep("a", "s1");
    progress.getState().openWhy("a", "w1");
    vi.setSystemTime(new Date(2026, 2, 16, 12, 0, 0));
    progress.getState().completeChallenge("a", "c1", 2);
    progress.getState().markMastered("a");
    const { days, xp } = progress.getState();
    expect(days).toEqual({ "2026-03-15": 7, "2026-03-16": 70 });
    expect(Object.values(days).reduce((a, b) => a + b, 0)).toBe(xp);
  });

  it("실험실 위젯은 한 번씩만 기록하고, 튜터 질문은 셀 때마다 는다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().tryWidget("number-line");
    progress.getState().tryWidget("number-line");
    progress.getState().tryWidget("fraction-bar");
    progress.getState().countTutorAsk();
    progress.getState().countTutorAsk();
    expect(progress.getState().widgetsTried).toEqual(["number-line", "fraction-bar"]);
    expect(progress.getState().tutorAsks).toBe(2);
    expect(progress.getState().xp).toBe(0);
  });
});

describe("recordAttempt: 오답 노트", () => {
  it("풀이 같이 보기(reveal)는 놓친 것으로 보고 오답 노트에 넣지만, xp도 맞힌 날도 주지 않는다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().recordAttempt("e6-ratio", "c:boss", { t: "reveal" }, { xp: 3 });
    const q = progress.getState().concepts["e6-ratio"].qs?.["c:boss"];
    expect(q).toEqual({ miss: 1, note: 1 });
    expect(progress.getState().xp).toBe(0);
  });

  it("전에 맞힌 문제에서 풀이를 보면 맞힌 날은 남기고 다시 오답 노트로", async () => {
    const { progress } = await pageWithChild();
    const s = progress.getState();
    s.recordAttempt("e6-ratio", "c:a", { t: "solved", wrong: 0, hints: 0 });
    s.recordAttempt("e6-ratio", "c:a", { t: "reveal" });
    const q = progress.getState().concepts["e6-ratio"].qs?.["c:a"];
    expect(q?.ok).toBe("2026-03-15");
    expect(q?.note).toBe(1);
    expect(q?.miss).toBeUndefined();
  });

  it("한 번 틀리고 바로 맞히면 노트에 없고, 두 번 틀리고 맞히면 남는다(xp는 둘 다 준다)", async () => {
    const { id, progress } = await pageWithChild();
    const s = progress.getState();
    s.recordAttempt("a", "c:1", { t: "miss" }, { xp: 3 });
    expect(saved(id).state.concepts.a.qs["c:1"]).toEqual({ miss: 1, note: 1, fresh: 1 });
    s.recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 }, { xp: 3 });
    s.recordAttempt("a", "c:2", { t: "miss" }, { xp: 3 });
    s.recordAttempt("a", "c:2", { t: "solved", wrong: 2, hints: 0 }, { xp: 3 });
    expect(saved(id).state.concepts.a.qs).toEqual({ "c:1": { miss: 1, ok: "2026-03-15" }, "c:2": { miss: 1, ok: "2026-03-15", note: 1 } });
    expect(progress.getState().xp).toBe(6);
  });

  it("틀린 채 나갔다가 다음에 열어 한 번 틀리고 맞히면 노트에 남는다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().recordAttempt("a", "c:1", { t: "miss" });
    const again = await openPage(browser);
    await again.useProfiles.getState().boot();
    const s = again.useProgress.getState();
    s.recordAttempt("a", "c:1", { t: "miss" });
    s.recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(again.useProgress.getState().concepts.a.qs?.["c:1"]).toEqual({ miss: 1, ok: "2026-03-15", note: 1 });
  });

  it("예전 기록(fresh가 없음)의 노트는 그대로 남고, 한 번 틀리고 맞혀도 빠지지 않는다", async () => {
    const { progress } = await pageWithChild();
    const old = { miss: 1, note: 1, run: 1, ok: "2026-02-01" };
    const concepts = { a: { stepsDone: ["s1"], qs: { "c:1": old } } };
    progress.getState().importData({ version: 1, concepts } as unknown as ProgressData);
    expect(progress.getState().exportData().concepts.a.qs).toEqual({ "c:1": old });
    progress.getState().recordAttempt("a", "c:1", { t: "miss" });
    progress.getState().recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(progress.getState().concepts.a.qs?.["c:1"]).toEqual({ miss: 1, note: 1, ok: "2026-03-15" });
  });

  it.each([true, 0, 2, "1", null, {}])("fresh가 이상한 값(%j)이면 그 칸만 버리고 전부터 있던 문제로 본다", async (fresh) => {
    const { progress } = await pageWithChild();
    const concepts = { a: { stepsDone: [], qs: { "c:1": { miss: 1, note: 1, fresh }, "c:2": { ok: "2026-02-01", fresh: 1 } } } };
    progress.getState().importData({ version: 1, concepts } as unknown as ProgressData);
    expect(progress.getState().concepts.a.qs).toEqual({ "c:1": { miss: 1, note: 1 }, "c:2": { ok: "2026-02-01" } });
    progress.getState().recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(progress.getState().concepts.a.qs?.["c:1"].note).toBe(1);
  });

  it("아이를 바꾸면 노트도 따로다: 한 아이가 틀린 채 둔 문제가 다른 아이에게 섞이지 않는다", async () => {
    const { page, id, progress } = await pageWithChild("하늘");
    progress.getState().recordAttempt("a", "c:1", { t: "miss" });
    const other = await page.useProfiles.getState().add({ name: "바다", grade: "e6", color: "data" });
    await page.useProfiles.getState().choose(other.id);
    progress.getState().recordAttempt("a", "c:1", { t: "miss" });
    progress.getState().recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(saved(other.id).state.concepts.a.qs["c:1"]).toEqual({ miss: 1, ok: "2026-03-15" });
    expect(saved(id).state.concepts.a.qs["c:1"]).toEqual({ miss: 1, note: 1, fresh: 1 });
  });

  it("푸는 도중에 내보내고 가져와도 막 들어온 문제인지가 이어진다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().recordAttempt("a", "c:1", { t: "miss" });
    progress.getState().importData(JSON.parse(JSON.stringify(progress.getState().exportData())));
    progress.getState().recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(progress.getState().concepts.a.qs?.["c:1"]).toEqual({ miss: 1, ok: "2026-03-15" });
  });
});

describe("statusOf", () => {
  it("기록이 없으면 new, 있으면 learning, 익히면 mastered", async () => {
    const { page, progress } = await pageWithChild();
    expect(page.statusOf(undefined)).toBe("new");
    progress.getState().completeStep("a", "s1");
    expect(page.statusOf(progress.getState().concepts.a)).toBe("learning");
    progress.getState().markMastered("a");
    expect(page.statusOf(progress.getState().concepts.a)).toBe("mastered");
  });
});

describe("저장", () => {
  it("기록은 그 아이의 칸(mathwell:progress:<id>)에 남고, 다시 열면 돌아온다", async () => {
    const { id, progress } = await pageWithChild();
    progress.getState().completeStep("e6-ratio", "s1");
    progress.getState().completeChallenge("e6-ratio", "c1", 2);
    expect(saved(id).state.xp).toBe(25);

    const again = await openPage(browser);
    await again.useProfiles.getState().boot();
    expect(again.useProfiles.getState().phase).toBe("ready");
    const s = again.useProgress.getState();
    expect(s.xp).toBe(25);
    expect(s.concepts["e6-ratio"].stepsDone).toEqual(["s1"]);
    expect(s.concepts["e6-ratio"].challengesDone).toEqual(["c1"]);
    expect(s.days).toEqual({ "2026-03-15": 25 });
  });

  it("reset은 기록을 비우고, 비운 것이 저장된다", async () => {
    const { id, progress } = await pageWithChild();
    progress.getState().completeStep("a", "s1");
    progress.getState().tryWidget("w");
    progress.getState().reset();
    expect(progress.getState().exportData()).toEqual({
      version: 1,
      concepts: {},
      xp: 0,
      days: {},
      widgetsTried: [],
      tutorAsks: 0,
    });
    expect(saved(id).state.concepts).toEqual({});
    expect(saved(id).state.xp).toBe(0);
  });

  it("저장 공간이 꽉 차 쓰기가 실패해도 기록 동작은 죽지 않고 화면의 상태는 바뀐다", async () => {
    const { progress } = await pageWithChild();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    browser.local.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
    expect(() => progress.getState().completeStep("a", "s1")).not.toThrow();
    expect(progress.getState().xp).toBe(5);
  });
});

describe("손상된 저장 기록 읽기", () => {
  it("JSON으로는 읽히지만 모양이 망가진 칸은 아는 칸만 형을 맞춰 읽는다", async () => {
    const first = await pageWithChild();
    browser.local.setItem(
      `mathwell:progress:${first.id}`,
      JSON.stringify({
        version: 1,
        state: {
          concepts: { ok: { stepsDone: ["s1", 3], mastered: "yes" }, bad: null },
          xp: "많이",
          days: { "2026-03-14": 10, x: "y" },
          widgetsTried: null,
          completeStep: "덮어쓰기",
        },
      }),
    );
    const again = await openPage(browser);
    await again.useProfiles.getState().boot();
    const s = again.useProgress.getState();
    expect(typeof s.completeStep).toBe("function");
    expect(s.xp).toBe(0);
    expect(s.days).toEqual({ "2026-03-14": 10 });
    expect(s.widgetsTried).toEqual([]);
    expect(Object.keys(s.concepts)).toEqual(["ok"]);
    expect(s.concepts.ok.stepsDone).toEqual(["s1"]);
    expect(s.concepts.ok.checksDone).toEqual([]);
    expect(s.concepts.ok.mastered).toBe(false);
    expect(() => s.completeStep("ok", "s2")).not.toThrow();
  });

  it("concepts가 null인 저장 칸도 빈 기록처럼 열린다", async () => {
    const first = await pageWithChild();
    browser.local.setItem(`mathwell:progress:${first.id}`, JSON.stringify({ version: 1, state: { concepts: null, xp: 7 } }));
    const again = await openPage(browser);
    await again.useProfiles.getState().boot();
    expect(again.useProgress.getState().concepts).toEqual({});
    expect(again.useProgress.getState().xp).toBe(7);
  });
});

describe("exportData / importData", () => {
  it("내보낸 것은 기록 데이터뿐이고(함수 없음) JSON으로 오갈 수 있다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().completeStep("a", "s1");
    progress.getState().tryWidget("w");
    progress.getState().countTutorAsk();
    const data = progress.getState().exportData();
    expect(Object.keys(data).sort()).toEqual(["concepts", "days", "tutorAsks", "version", "widgetsTried", "xp"]);
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
    expect(data.version).toBe(1);
  });

  it("내보내고 → 다른 아이가 가져오면 같은 기록이 된다", async () => {
    const { page, progress } = await pageWithChild("하늘");
    const s = progress.getState();
    s.completeStep("a", "s1");
    s.completeCheck("a", "k1");
    s.openWhy("a", "w1");
    s.completeChallenge("a", "c1", 3);
    s.markMastered("a");
    s.tryWidget("w");
    s.countTutorAsk();
    const file = JSON.stringify(progress.getState().exportData());

    const other = await page.useProfiles.getState().add({ name: "바다", grade: "m1", color: "data" });
    await page.useProfiles.getState().choose(other.id);
    expect(progress.getState().xp).toBe(0);

    progress.getState().importData(JSON.parse(file));
    expect(JSON.stringify(progress.getState().exportData())).toBe(file);
    expect(saved(other.id).state.xp).toBe(92);
    expect(saved(other.id).state.concepts.a.mastered).toBe(true);
  });

  it("가져오면 지금 기록에 더하지 않고 통째로 바꾼다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().completeStep("old", "s1");
    progress.getState().tryWidget("old-widget");
    progress.getState().countTutorAsk();
    progress.getState().importData({ version: 1, concepts: {}, xp: 7, days: { "2026-01-01": 7 }, widgetsTried: [], tutorAsks: 0 });
    expect(progress.getState().exportData()).toEqual({
      version: 1,
      concepts: {},
      xp: 7,
      days: { "2026-01-01": 7 },
      widgetsTried: [],
      tutorAsks: 0,
    });
  });

  it("가져온 뒤에도 기록 동작이 그대로 된다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().importData({ version: 1, concepts: {}, xp: 100, days: {}, widgetsTried: [], tutorAsks: 0 });
    progress.getState().completeStep("a", "s1");
    expect(progress.getState().xp).toBe(105);
  });

  it.each([
    ["null", null],
    ["문자열", "기록"],
    ["버전 없음", { concepts: {} }],
    ["다른 버전", { version: 2, concepts: {}, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 }],
    ["concepts 없음", { version: 1, xp: 3 }],
    ["concepts가 null", { version: 1, concepts: null, xp: 3 }],
    ["concepts가 배열", { version: 1, concepts: [], xp: 3 }],
    ["concepts가 문자열", { version: 1, concepts: "x" }],
  ])("알 수 없는 형식(%s)은 거절하고 지금 기록을 건드리지 않는다", async (_label, bad) => {
    const { progress } = await pageWithChild();
    progress.getState().completeStep("a", "s1");
    const before = JSON.stringify(progress.getState().exportData());
    expect(() => progress.getState().importData(bad as unknown as ProgressData)).toThrow();
    expect(JSON.stringify(progress.getState().exportData())).toBe(before);
  });

  it("빠진 칸은 빈 값으로 채운다(예전에 내보낸 파일)", async () => {
    const { progress } = await pageWithChild();
    progress.getState().importData({ version: 1, concepts: {} } as unknown as ProgressData);
    expect(progress.getState().exportData()).toEqual({
      version: 1,
      concepts: {},
      xp: 0,
      days: {},
      widgetsTried: [],
      tutorAsks: 0,
    });
  });

  it("형이 틀린 칸은 빈 값으로 바꿔 화면이 죽지 않게 한다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().importData({
      version: 1,
      concepts: {},
      xp: "많이",
      days: null,
      widgetsTried: "all",
      tutorAsks: null,
    } as unknown as ProgressData);
    const d = progress.getState().exportData();
    expect(d.xp).toBe(0);
    expect(d.days).toEqual({});
    expect(d.widgetsTried).toEqual([]);
    expect(d.tutorAsks).toBe(0);
  });

  it("파일에 든 모르는 키가 스토어의 동작(함수)을 덮어쓰지 못한다", async () => {
    const { progress } = await pageWithChild();
    progress.getState().importData({
      version: 1,
      concepts: {},
      xp: 0,
      days: {},
      widgetsTried: [],
      tutorAsks: 0,
      completeStep: "깨뜨리기",
      reset: null,
      extra: 1,
    } as unknown as ProgressData);
    expect(typeof progress.getState().completeStep).toBe("function");
    expect(typeof progress.getState().reset).toBe("function");
    progress.getState().completeStep("a", "s1");
    expect(progress.getState().xp).toBe(5);
    expect(progress.getState().exportData()).not.toHaveProperty("extra");
  });
});

describe("streakOf: 오늘까지 이어진 연속 학습일", () => {
  it("기록이 없으면 0", async () => {
    const { page } = await pageWithChild();
    expect(page.streakOf({})).toBe(0);
  });

  it("오늘만 했으면 1", async () => {
    const { page } = await pageWithChild();
    expect(page.streakOf({ "2026-03-15": 5 })).toBe(1);
  });

  it("오늘까지 사흘 이어졌으면 3", async () => {
    const { page } = await pageWithChild();
    expect(page.streakOf({ "2026-03-13": 5, "2026-03-14": 5, "2026-03-15": 5 })).toBe(3);
  });

  it("오늘 아직 안 했으면 어제까지를 센다", async () => {
    const { page } = await pageWithChild();
    expect(page.streakOf({ "2026-03-13": 5, "2026-03-14": 5 })).toBe(2);
  });

  it("어제도 오늘도 안 했으면 끊긴 것이다", async () => {
    const { page } = await pageWithChild();
    expect(page.streakOf({ "2026-03-11": 5, "2026-03-12": 5, "2026-03-13": 5 })).toBe(0);
  });

  it("중간에 하루 빠지면 그 뒤부터만 센다", async () => {
    const { page } = await pageWithChild();
    expect(page.streakOf({ "2026-03-10": 5, "2026-03-11": 5, "2026-03-13": 5, "2026-03-14": 5, "2026-03-15": 5 })).toBe(3);
  });

  it("달과 해가 바뀌어도 이어진다", async () => {
    const { page } = await pageWithChild();
    vi.setSystemTime(new Date(2026, 2, 2, 12));
    expect(page.streakOf({ "2026-02-27": 5, "2026-02-28": 5, "2026-03-01": 5, "2026-03-02": 5 })).toBe(4);
    vi.setSystemTime(new Date(2027, 0, 1, 12));
    expect(page.streakOf({ "2026-12-30": 5, "2026-12-31": 5, "2027-01-01": 5 })).toBe(3);
  });

  it("실제로 며칠 이어 공부하면 그만큼 는다", async () => {
    const { page, progress } = await pageWithChild();
    for (let d = 15; d <= 18; d++) {
      vi.setSystemTime(new Date(2026, 2, d, 12));
      progress.getState().completeStep("a", `s${d}`);
    }
    expect(page.streakOf(progress.getState().days)).toBe(4);
    vi.setSystemTime(new Date(2026, 2, 19, 12)); // 다음 날, 아직 안 함
    expect(page.streakOf(progress.getState().days)).toBe(4);
    vi.setSystemTime(new Date(2026, 2, 20, 12)); // 하루를 건너뜀
    expect(page.streakOf(progress.getState().days)).toBe(0);
  });
});

describe("levelOf: 레벨 n에 도달하려면 50·n·(n-1) xp", () => {
  it("0 xp는 레벨 1", async () => {
    const { page } = await pageWithChild();
    expect(page.levelOf(0)).toEqual({ level: 1, into: 0, span: 100 });
  });

  it("문턱 바로 앞과 문턱", async () => {
    const { page } = await pageWithChild();
    expect(page.levelOf(99)).toEqual({ level: 1, into: 99, span: 100 });
    expect(page.levelOf(100)).toEqual({ level: 2, into: 0, span: 200 });
    expect(page.levelOf(299)).toEqual({ level: 2, into: 199, span: 200 });
    expect(page.levelOf(300)).toEqual({ level: 3, into: 0, span: 300 });
    expect(page.levelOf(600).level).toBe(4);
  });

  it("모든 문턱에서 정확히 오르고, 문턱 1 xp 앞에서는 아직 아니다", async () => {
    const { page } = await pageWithChild();
    for (let n = 2; n <= 300; n++) {
      const need = 50 * n * (n - 1);
      expect(page.levelOf(need).level, `xp ${need}`).toBe(n);
      expect(page.levelOf(need - 1).level, `xp ${need - 1}`).toBe(n - 1);
    }
  });

  it("into는 0 이상 span 미만이고, 레벨은 xp가 늘면 줄지 않는다", async () => {
    const { page } = await pageWithChild();
    let prev = 1;
    for (let xp = 0; xp <= 5000; xp += 7) {
      const { level, into, span } = page.levelOf(xp);
      expect(into).toBeGreaterThanOrEqual(0);
      expect(into).toBeLessThan(span);
      expect(level).toBeGreaterThanOrEqual(prev);
      prev = level;
    }
  });
});
