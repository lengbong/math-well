/** 같은 브라우저의 탭 여러 개, 저장이 안 되는 브라우저, 손님, 남은 기록 이어 하기 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installBrowser, openPage, type Browser } from "@/test/browser";

let browser: Browser;
beforeEach(() => {
  browser = installBrowser();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type Page = Awaited<ReturnType<typeof openPage>>;

async function open(): Promise<Page> {
  const page = await openPage(browser);
  await page.useProfiles.getState().boot();
  return page;
}
const who = (page: Page) => page.useProfiles.getState();
const rec = (page: Page) => page.useProgress.getState();
const steps = (page: Page, id = "a") => rec(page).concepts[id]?.stepsDone ?? [];
const slot = (key: string) => JSON.parse(browser.local.getItem(key) ?? "null");
const child = { name: "하늘", grade: "e6", color: "brand" } as const;

/** 한 아이로 연 탭 두 개 */
async function twoTabs() {
  const a = await open();
  const p = await who(a).add(child);
  await who(a).choose(p.id);
  const b = await open();
  return { a, b, id: p.id, key: `mathwell:progress:${p.id}` };
}
/** 저장 공간이 가득 찬 것처럼. 돌려주는 함수를 부르면 다시 쓸 수 있다 */
function fill() {
  // 저장된 칸으로 세어지지 않게 열거되지 않는 속성으로 덮는다
  const setItem = () => {
    throw new DOMException("quota", "QuotaExceededError");
  };
  Object.defineProperty(browser.local, "setItem", { value: setItem, configurable: true });
  return () => void delete (browser.local as Partial<Browser["local"]>).setItem;
}

describe("같은 아이의 탭 두 개: 기록", () => {
  it("번갈아 해도 둘 다 남는다(알림이 아직 오지 않아도)", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    rec(b).completeStep("a", "s2");
    rec(a).completeCheck("b", "s1.0");
    rec(b).openWhy("a", "w1");
    expect(slot(key).state).toMatchObject({ xp: 17, concepts: { a: { stepsDone: ["s1", "s2"], whysOpened: ["w1"] }, b: { checksDone: ["s1.0"] } } });
    expect(rec(b).xp).toBe(17);
    const again = await open();
    expect(rec(again).exportData()).toEqual(rec(b).exportData());
  });

  it("다른 탭이 저장하면 이 탭의 화면도 바로 바뀐다. 다른 탭에서 온 것임을 구독자가 알 수 있다", async () => {
    const { a, b, key } = await twoTabs();
    const heard: [number, boolean][] = [];
    a.useProgress.subscribe((s) => heard.push([s.xp, a.isFromElsewhere()]));
    rec(b).completeStep("a", "s1");
    expect(rec(a).xp).toBe(0);
    browser.fire("storage", { key });
    expect(rec(a).xp).toBe(5);
    rec(a).completeStep("a", "s2");
    expect(heard).toEqual([[5, true], [10, false]]);
  });

  it("알림을 못 받은 탭도(뒤로 가기로 되살아난 화면, 얼려 둔 탭) 돌아오면 다시 읽는다", async () => {
    const { a, b } = await twoTabs();
    rec(b).completeStep("a", "s1");
    browser.fire("pageshow", { persisted: false });
    expect(rec(a).xp).toBe(0);
    browser.fire("pageshow", { persisted: true });
    expect(rec(a).xp).toBe(5);
    rec(b).completeStep("a", "s2");
    browser.fire("visibilitychange");
    expect(rec(a).xp).toBe(10);
  });

  it("같은 단계·도전을 두 탭에서 하면 xp는 한 번만", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    rec(b).completeStep("a", "s1");
    rec(a).completeChallenge("a", "c1", 3);
    rec(b).completeChallenge("a", "c1", 3);
    rec(a).markMastered("a");
    rec(b).markMastered("a");
    expect(slot(key).state.xp).toBe(85);
  });

  it("오답 노트의 연속 정답은 다른 탭에서 푼 것부터 이어 센다", async () => {
    const { a, b } = await twoTabs();
    rec(a).recordAttempt("a", "c:1", { t: "miss" });
    rec(b).recordAttempt("a", "c:1", { t: "solved", wrong: 0, hints: 0 });
    rec(a).recordAttempt("a", "c:1", { t: "solved", wrong: 0, hints: 0 });
    expect(rec(a).concepts.a.qs!["c:1"]).toMatchObject({ miss: 1, cleared: expect.any(String) });
    expect(rec(a).concepts.a.qs!["c:1"].note).toBeUndefined();
  });

  it("푸는 사이 다른 탭이 저장해도 한 번 틀리고 바로 맞힌 문제는 노트에서 빠진다", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).recordAttempt("a", "c:1", { t: "miss" });
    rec(b).completeStep("a", "s1");
    browser.fire("storage", { key });
    rec(a).recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(slot(key).state.concepts.a.qs["c:1"]).toEqual({ miss: 1, ok: expect.any(String) });
    browser.fire("storage", { key });
    expect(rec(b).concepts.a.qs!["c:1"].note).toBeUndefined();
  });

  it("같은 문제를 두 탭에서 한 번씩 틀리면 두 번 틀린 것이라 노트에 남는다", async () => {
    const { a, b } = await twoTabs();
    rec(a).recordAttempt("a", "c:1", { t: "miss" });
    rec(b).recordAttempt("a", "c:1", { t: "miss" });
    rec(a).recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(rec(a).concepts.a.qs!["c:1"]).toMatchObject({ miss: 1, note: 1 });
  });

  it("같은 복습을 두 탭에서 마쳐도 간격은 한 칸만 는다", async () => {
    const { a, b } = await twoTabs();
    rec(a).markMastered("a");
    rec(a).finishReview("a", true);
    rec(b).finishReview("a", true);
    expect(rec(b).concepts.a.review!.stage).toBe(1);
    rec(b).finishReview("a", false);
    expect(rec(b).concepts.a.review!.stage).toBe(0);
  });

  it("주고받기가 끝없이 이어지지 않는다(받기만 한 탭은 쓰지 않는다)", async () => {
    const { b, key } = await twoTabs();
    rec(b).completeStep("a", "s1");
    const write = vi.spyOn(browser.local, "setItem");
    browser.fire("storage", { key });
    browser.fire("storage", { key });
    expect(write).not.toHaveBeenCalled();
  });

  it("새로 고치지 않은 예전 화면이 옛 기록을 통째로 덮어써도 되살린다", async () => {
    const { a, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    const old = browser.local.getItem(key)!;
    rec(a).completeStep("a", "s2");
    rec(a).completeStep("b", "s1");
    browser.local.setItem(key, old);
    browser.fire("storage", { key });
    expect(steps(a)).toEqual(["s1", "s2"]);
    expect(slot(key).state).toMatchObject({ xp: 15, concepts: { a: { stepsDone: ["s1", "s2"] }, b: { stepsDone: ["s1"] } } });
  });

  it("다른 탭이 깨진 값을 써도 내 화면의 기록은 남고, 다음에 쓸 때 되살아난다", async () => {
    const { a, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    browser.local.setItem(key, "{oops");
    browser.fire("storage", { key });
    expect(rec(a).xp).toBe(5);
    rec(a).completeStep("a", "s2");
    expect(slot(key).state.concepts.a.stepsDone).toEqual(["s1", "s2"]);
  });
});

describe("초기화·가져오기는 합치지 않는다", () => {
  it("초기화한 기록이 다른 탭 때문에 되살아나지 않고, 다른 탭도 비워진다", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    browser.fire("storage", { key });
    rec(b).reset();
    expect(slot(key).state).toMatchObject({ xp: 0, concepts: {} });
    // 알림이 오기 전에 옛 기록을 든 탭이 또 공부한다
    rec(a).completeStep("a", "s2");
    expect(steps(a)).toEqual(["s2"]);
    expect(slot(key).state).toMatchObject({ xp: 5, concepts: { a: { stepsDone: ["s2"] } } });
    browser.fire("storage", { key });
    expect(steps(b)).toEqual(["s2"]);
  });

  it("초기화한 뒤 더 공부했어도 늦게 돌아온 탭의 옛 기록이 섞이지 않는다", async () => {
    const { a, b } = await twoTabs();
    rec(a).completeStep("a", "s1");
    rec(b).reset();
    rec(b).completeStep("b", "s9");
    browser.fire("visibilitychange");
    expect(Object.keys(rec(a).concepts)).toEqual(["b"]);
    expect(rec(a).xp).toBe(5);
  });

  it("가져온 기록도 그대로 바뀐다", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    rec(b).importData({ ...b.emptyProgress(), xp: 300, days: { "2026-01-01": 300 } });
    browser.fire("storage", { key });
    expect(rec(a).xp).toBe(300);
    expect(rec(a).concepts).toEqual({});
  });

  it("새로 고치지 않은 예전 화면에서 초기화해도 따른다", async () => {
    const { a, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    browser.local.setItem(key, JSON.stringify({ state: a.emptyProgress(), version: 1 }));
    browser.fire("storage", { key });
    expect(rec(a).xp).toBe(0);
  });

  it("내보낸 파일에는 저장용 표시가 섞이지 않는다", async () => {
    const { a } = await twoTabs();
    rec(a).reset();
    rec(a).completeStep("a", "s1");
    expect(Object.keys(rec(a).exportData()).sort()).toEqual(["concepts", "days", "tutorAsks", "version", "widgetsTried", "xp"]);
  });
});

describe("탭 두 개: 프로필 목록", () => {
  const names = () => slot("mathwell:profiles").profiles.map((p: { name: string }) => p.name);

  it("한 탭에서 아이를 더하고 이름을 고친 뒤 다른 탭이 목록을 써도 그대로다", async () => {
    const { a, b, id } = await twoTabs();
    await who(a).add({ ...child, name: "바다" });
    who(b).update(id, { name: "새 하늘" });
    await who(a).add({ ...child, name: "구름" });
    expect(names()).toEqual(["새 하늘", "바다", "구름"]);
    expect(who(a).profiles.map((p) => p.name)).toEqual(["새 하늘", "바다", "구름"]);
    browser.fire("storage", { key: "mathwell:profiles" });
    expect(who(b).profiles.map((p) => p.name)).toEqual(["새 하늘", "바다", "구름"]);
  });

  it("지운 아이가 다른 탭의 옛 목록 때문에 되살아나지 않는다", async () => {
    const { a, b, id } = await twoTabs();
    const p = await who(a).add({ ...child, name: "바다" });
    browser.fire("storage", { key: "mathwell:profiles" });
    who(a).remove(p.id);
    who(b).update(id, { color: "data" });
    expect(names()).toEqual(["하늘"]);
  });

  it("쓰고 있는 아이가 다른 탭에서 지워지면 고르기 화면으로 가고, 지운 기록을 다시 쓰지 않는다", async () => {
    const { a, b, id, key } = await twoTabs();
    const other = await who(a).add({ ...child, name: "바다" });
    rec(b).completeStep("a", "s1");
    who(a).remove(id);
    // 알림이 오기 전에 한 단계를 더 마쳤다
    rec(b).completeStep("a", "s2");
    expect(browser.local.getItem(key)).toBeNull();
    expect(who(b)).toMatchObject({ phase: "pick", activeId: null, removed: "하늘", leftovers: [] });
    expect(names()).toEqual(["바다"]);
    await who(b).choose(other.id);
    expect(rec(b).xp).toBe(0);
    expect(who(b).removed).toBeNull();
  });

  it("하나뿐인 아이가 지워졌을 때 손님으로 들이지 않고 등록부터 다시 한다", async () => {
    const { a, b, id } = await twoTabs();
    who(a).remove(id);
    browser.fire("storage", { key: "mathwell:profiles" });
    expect(who(b).phase).toBe("pick");
    expect(b.canBeGuest(who(b))).toBe(false);
  });

  it("예전 화면이 옛 목록을 덮어써 쓰고 있는 아이가 빠졌으면 다시 넣는다(기록 칸이 남아 있다)", async () => {
    const { a, id } = await twoTabs();
    rec(a).completeStep("a", "s1");
    const other = { ...who(a).profiles[0], id: "other", name: "바다" };
    browser.local.setItem("mathwell:profiles", JSON.stringify({ v: 1, profiles: [other], lastId: "other" }));
    browser.fire("storage", { key: "mathwell:profiles" });
    expect(who(a)).toMatchObject({ phase: "ready", activeId: id });
    expect(names()).toEqual(["바다", "하늘"]);
  });

  it("목록 칸이 통째로 사라졌으면 다음에 기록을 쓸 때 함께 되살린다", async () => {
    const { a } = await twoTabs();
    browser.local.clear();
    browser.fire("storage", { key: null });
    expect(browser.local.length).toBe(0);
    rec(a).completeStep("a", "s1");
    expect(names()).toEqual(["하늘"]);
  });
});

describe("저장하지 못할 때", () => {
  it("가득 차면 알리고, 자리가 나면 그동안 한 것과 다른 탭이 한 것을 함께 저장한다", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    const { useStorageProblem } = await import("./storage"); // 마지막에 연 탭(b)의 것
    const free = fill();
    rec(b).completeStep("a", "s2");
    rec(b).recordAttempt("a", "c:1", { t: "solved", wrong: 0, hints: 0 }, { xp: 3 });
    expect(useStorageProblem.getState().problem).toBe("full");
    expect(rec(b).xp).toBe(13);
    expect(slot(key).state.xp).toBe(5);
    free();
    rec(a).completeStep("a", "s3");
    browser.fire("storage", { key });
    expect(slot(key).state).toMatchObject({ xp: 18, concepts: { a: { stepsDone: ["s1", "s3", "s2"] } } });
    expect(useStorageProblem.getState().problem).toBeNull();
  });

  it("저장하지 못한 채 한 번 틀리고 바로 맞힌 문제도, 다른 탭의 기록 위에 다시 하면 노트에 없다", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    const free = fill();
    rec(b).recordAttempt("a", "c:1", { t: "miss" });
    rec(b).recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    free();
    rec(a).completeStep("a", "s2");
    browser.fire("storage", { key });
    expect(slot(key).state.concepts.a.qs["c:1"]).toEqual({ miss: 1, ok: expect.any(String) });
  });

  it("그 사이 다른 탭에서 노트에 들어간 문제면, 다시 해도 노트에 남는다", async () => {
    const { a, b, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    const free = fill();
    rec(b).recordAttempt("a", "c:1", { t: "miss" });
    rec(b).recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    free();
    rec(a).recordAttempt("a", "c:1", { t: "skip" });
    browser.fire("storage", { key });
    expect(slot(key).state.concepts.a.qs["c:1"]).toMatchObject({ miss: 1, note: 1 });
  });

  it("막힌 브라우저는 열자마자 안다", async () => {
    for (const k of ["getItem", "setItem", "removeItem"] as const) {
      browser.local[k] = () => {
        throw new DOMException("denied", "SecurityError");
      };
    }
    await open();
    const { useStorageProblem } = await import("./storage");
    expect(useStorageProblem.getState().problem).toBe("blocked");
  });

  it("아무것도 넣지 못하는 저장소는 가득 찬 것이 아니라 막힌 것이다", async () => {
    fill();
    await open();
    const { useStorageProblem } = await import("./storage");
    expect(useStorageProblem.getState().problem).toBe("blocked");
  });

  it("시험으로 쓴 것을 남기지 않는다", async () => {
    await open();
    expect(browser.local.length).toBe(0);
  });
});

describe("손님(이름을 정하지 않고 공유받은 레슨 보기)", () => {
  async function guest() {
    const page = await open();
    expect(page.canBeGuest(who(page))).toBe(true);
    who(page).startGuest();
    return page;
  }

  it("한 것이 새로 고쳐도 남고, 이름을 정하면 그 아이의 기록이 된다", async () => {
    let page = await guest();
    expect(who(page)).toMatchObject({ phase: "ready", activeId: null });
    rec(page).completeStep("a", "s1");
    browser.local.setItem(page.tutorKey(page.GUEST_ID, "a"), "대화");
    page = await guest();
    expect(steps(page)).toEqual(["s1"]);

    const p = await who(page).add(child);
    await who(page).choose(p.id);
    expect(who(page)).toMatchObject({ phase: "ready", activeId: p.id, guestWork: false });
    rec(page).completeStep("a", "s2");
    expect(slot(page.progressKey(p.id)).state).toMatchObject({ xp: 10, concepts: { a: { stepsDone: ["s1", "s2"] } } });
    expect(browser.local.getItem("mathwell:progress")).toBeNull();
    expect(browser.local.getItem(page.tutorKey(p.id, "a"))).toBe("대화");
    expect(browser.local.getItem(page.tutorKey(page.GUEST_ID, "a"))).toBeNull();
  });

  it("한 번 틀린 뒤 이름을 정하고 바로 맞혀도 그 문제는 오답 노트에 없다", async () => {
    const page = await guest();
    rec(page).completeStep("a", "s1");
    rec(page).recordAttempt("a", "c:1", { t: "miss" });
    const p = await who(page).add(child);
    await who(page).choose(p.id);
    rec(page).recordAttempt("a", "c:1", { t: "solved", wrong: 1, hints: 0 });
    expect(slot(page.progressKey(p.id)).state.concepts.a.qs["c:1"]).toEqual({ miss: 1, ok: expect.any(String) });
  });

  it("레슨 밖으로 나가면 등록부터지만 한 것은 그대로 이어진다", async () => {
    const page = await guest();
    rec(page).completeStep("a", "s1");
    who(page).stopGuest();
    expect(who(page)).toMatchObject({ phase: "pick", guestWork: true });
    who(page).startGuest();
    expect(steps(page)).toEqual(["s1"]);
    who(page).stopGuest();
    const p = await who(page).add(child);
    await who(page).choose(p.id);
    expect(steps(page)).toEqual(["s1"]);
    // 새로 연 홈에서도 안다
    const home = await open();
    expect(who(home).activeId).toBe(p.id);
  });

  it("홈으로 새로 들어와도 이어질 기록이 있는지 안다", async () => {
    const page = await guest();
    rec(page).completeStep("a", "s1");
    const home = await open();
    expect(who(home)).toMatchObject({ phase: "pick", guestWork: true });
  });

  it("저장이 막힌 브라우저에서도 이름을 정하면 화면의 기록이 이어진다", async () => {
    for (const k of ["getItem", "setItem", "removeItem"] as const) {
      browser.local[k] = () => {
        throw new DOMException("denied", "SecurityError");
      };
    }
    const page = await guest();
    rec(page).completeStep("a", "s1");
    const p = await who(page).add(child);
    await who(page).choose(p.id);
    rec(page).completeStep("a", "s2");
    expect(steps(page)).toEqual(["s1", "s2"]);
  });

  it("가득 차서 옮겨 쓰지 못하면 원래 칸을 지우지 않는다", async () => {
    const page = await guest();
    rec(page).completeStep("a", "s1");
    fill();
    const p = await who(page).add(child);
    await who(page).choose(p.id);
    expect(steps(page)).toEqual(["s1"]);
    expect(slot("mathwell:progress").state.xp).toBe(5);
  });

  it("이름만 저장되고 기록은 옮기지 못했으면 다음에 열 때 옮긴다", async () => {
    const page = await guest();
    rec(page).completeStep("a", "s1");
    const p = await who(page).add(child);
    // 목록은 들어갔는데 기록은 원래 칸에 남은 상태
    const key = page.progressKey(p.id);
    browser.local.setItem("mathwell:progress", browser.local.getItem(key)!);
    browser.local.removeItem(key);
    const again = await open();
    expect(who(again).activeId).toBe(p.id);
    expect(steps(again)).toEqual(["s1"]);
    expect(slot(key).state.xp).toBe(5);
    expect(browser.local.getItem("mathwell:progress")).toBeNull();
  });

  it("다른 탭에서 이름을 정하면 이 탭도 그 아이로 이어 간다", async () => {
    const a = await guest();
    rec(a).completeStep("a", "s1");
    const b = await guest();
    const p = await who(b).add(child);
    await who(b).choose(p.id);
    rec(b).completeStep("a", "s2");
    // 알림이 오기 전에 이 탭에서 또 한 단계
    rec(a).completeStep("a", "s3");
    expect(who(a)).toMatchObject({ phase: "ready", activeId: p.id });
    expect(slot(a.progressKey(p.id)).state).toMatchObject({ xp: 15, concepts: { a: { stepsDone: ["s1", "s2", "s3"] } } });
    expect(browser.local.getItem("mathwell:progress")).toBeNull();
  });

  it("이미 아이가 있으면 손님으로 들어오지 않는다", async () => {
    const page = await open();
    await who(page).add(child);
    await who(page).add({ ...child, name: "바다" });
    who(page).startGuest();
    expect(who(page).phase).toBe("pick");
  });
});

describe("목록이 깨지거나 사라졌을 때 이어 하기", () => {
  it.each([["깨짐", "{not json"], ["사라짐", null]])("남은 기록을 알려 주고, 고르면 그 기록 그대로 이어 간다(%s)", async (_label, raw) => {
    const { a, id, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    rec(a).markMastered("a");
    if (raw) browser.local.setItem("mathwell:profiles", raw);
    else browser.local.removeItem("mathwell:profiles");

    const page = await open();
    expect(who(page).phase).toBe("pick");
    expect(who(page).leftovers).toEqual([{ id, xp: 55, mastered: 1, lastDay: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) }]);
    // 누구의 기록인지 모르니 손님으로 들이지 않는다
    expect(page.canBeGuest(who(page))).toBe(false);
    expect(browser.local.getItem("mathwell:broken:profiles")).toBe(raw);

    const p = await who(page).add({ ...child, name: "다시 하늘", recordId: id });
    await who(page).choose(p.id);
    expect(p.id).toBe(id);
    expect(rec(page).xp).toBe(55);
    expect(who(page).leftovers).toEqual([]);
    rec(page).completeStep("a", "s2");
    expect(slot(key).state.xp).toBe(60);
  });

  it("새로 시작해도 남은 기록은 지워지지 않는다", async () => {
    const { a, id, key } = await twoTabs();
    rec(a).completeStep("a", "s1");
    browser.local.removeItem("mathwell:profiles");
    const page = await open();
    const p = await who(page).add(child);
    await who(page).choose(p.id);
    expect(p.id).not.toBe(id);
    expect(rec(page).xp).toBe(0);
    expect(slot(key).state.xp).toBe(5);
    expect(who(page).leftovers.map((l) => l.id)).toEqual([id]);
  });

  it("비었거나 읽을 수 없거나 이름표가 다른 칸은 권하지 않는다", async () => {
    browser.local.setItem("mathwell:progress:empty", JSON.stringify({ state: { version: 1, concepts: {}, xp: 0 }, version: 1 }));
    browser.local.setItem("mathwell:progress:bad", "{{{");
    browser.local.setItem("mathwell:progress:_none", JSON.stringify({ state: { version: 1, concepts: {}, xp: 9 }, version: 1 }));
    browser.local.setItem("mathwell:progress", JSON.stringify({ state: { version: 1, concepts: {}, xp: 9 }, version: 1 }));
    const page = await open();
    expect(who(page).leftovers).toEqual([]);
  });

  it("깨진 기록 칸도 버리지 않고 다른 이름으로 남겨 둔다", async () => {
    const { key } = await twoTabs();
    browser.local.setItem(key, "{oops");
    const page = await open();
    rec(page).completeStep("a", "s1");
    expect(browser.local.getItem(key.replace("mathwell:", "mathwell:broken:"))).toBe("{oops");
    expect(slot(key).state.xp).toBe(5);
  });
});
