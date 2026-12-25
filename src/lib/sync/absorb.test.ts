// 다른 기기의 기록을 받아들이기(store.absorbRecord). 규칙은 탭 사이와 같다(DESIGN 7장):
// 한 번 한 것은 없어지지 않고, 통째로 바꾼(초기화·가져오기) 때가 더 나중인 쪽이 이긴다.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installBrowser, openPage, type Browser } from "@/test/browser";

let browser: Browser;

beforeEach(() => {
  browser = installBrowser();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 2, 15, 12, 0, 0));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function device(name = "하늘") {
  const page = await openPage(browser);
  await page.useProfiles.getState().boot();
  const p = await page.useProfiles.getState().add({ name, grade: "e6", color: "brand" });
  await page.useProfiles.getState().choose(p.id);
  return { page, id: p.id, key: page.progressKey(p.id) };
}

/** 다른 기기에서 온 것처럼: 한 번 저장했다 읽은 JSON */
const wire = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

describe("다른 기기의 기록 받아들이기", () => {
  it("서버에 아무것도 없으면 이 기기의 기록을 올리라고 한다", async () => {
    const { page, key } = await device();
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    const got = page.absorbRecord(key, null);
    expect(got.push).toBe(true);
    expect(got.mine?.data.xp).toBe(5);
  });

  it("두 기기에서 따로 한 것이 모두 남고, 화면에도 바로 보인다", async () => {
    const { page, key } = await device();
    const s = page.useProgress.getState();
    s.completeStep("e6-ratio", "s1");
    const other = wire(page.absorbRecord(key, null).mine!);
    // 다른 기기: 같은 데서 출발해 다른 단계를 하고 단원 평가를 봤다
    other.data.concepts["e6-ratio"].stepsDone.push("s2");
    other.data.xp += 5;
    other.data.tests = { "e6-ratio": { best: 90, last: 90, day: "2026-03-14", n: 1 } };
    // 이 기기: 그 사이 다른 개념을 했다
    s.completeStep("m1-sector", "a");

    const got = page.absorbRecord(key, page.parseSaved(other.data, other.replacedAt));
    const now = page.useProgress.getState();
    expect(now.concepts["e6-ratio"].stepsDone.sort()).toEqual(["s1", "s2"]);
    expect(now.concepts["m1-sector"].stepsDone).toEqual(["a"]);
    expect(now.xp).toBe(15);
    expect(now.tests?.["e6-ratio"].best).toBe(90);
    // 이 기기에만 있던 것(m1-sector)이 있으니 다시 올린다
    expect(got.push).toBe(true);
    expect(JSON.parse(browser.local.getItem(key)!).state.xp).toBe(15);
  });

  it("서버의 기록이 이 기기 것을 다 품고 있으면 다시 올리지 않는다", async () => {
    const { page, key } = await device();
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    const other = wire(page.absorbRecord(key, null).mine!);
    other.data.concepts["e6-ratio"].stepsDone.push("s2");
    other.data.xp += 5;
    other.data.days["2026-03-15"] += 5;
    const got = page.absorbRecord(key, page.parseSaved(other.data, other.replacedAt));
    expect(got.push).toBe(false);
    expect(page.useProgress.getState().xp).toBe(10);
    // 한 번 더 받아도 그대로다
    expect(page.absorbRecord(key, page.parseSaved(other.data, other.replacedAt)).push).toBe(false);
  });

  it("이 기기에서 초기화했으면 서버의 옛 기록이 되살아나지 않고, 초기화한 것이 올라간다", async () => {
    const { page, key } = await device();
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    const old = wire(page.absorbRecord(key, null).mine!);
    page.useProgress.getState().reset();
    const got = page.absorbRecord(key, page.parseSaved(old.data, old.replacedAt));
    expect(page.useProgress.getState().xp).toBe(0);
    expect(got.push).toBe(true);
    expect(got.mine!.replacedAt).toBeGreaterThan(old.replacedAt);
  });

  it("다른 기기에서 초기화했으면 이 기기도 따라간다", async () => {
    const { page, key } = await device();
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    const got = page.absorbRecord(key, page.parseSaved(page.emptyProgress(), Date.now() + 1000));
    expect(page.useProgress.getState().xp).toBe(0);
    expect(got.push).toBe(false);
  });

  it("열려 있지 않은 아이의 칸에도 받아 쓴다(새 기기에 처음 내려받을 때)", async () => {
    const { page } = await device();
    const key = page.progressKey("other-child");
    const data = { ...page.emptyProgress(), xp: 40, days: { "2026-03-01": 40 } };
    const got = page.absorbRecord(key, page.parseSaved(wire(data), 0));
    expect(got.push).toBe(false);
    expect(page.peekRecord(key)?.xp).toBe(40);
    // 지금 쓰는 아이의 화면은 그대로다
    expect(page.useProgress.getState().xp).toBe(0);
  });

  it("모양이 이상한 것은 기록으로 받지 않는다", async () => {
    const { page } = await device();
    expect(page.parseSaved(null, 0)).toBeNull();
    expect(page.parseSaved({ concepts: null }, 0)).toBeNull();
    expect(page.parseSaved({ concepts: {}, xp: "12", evil: 1 }, "x")).toEqual({ data: { ...page.emptyProgress(), xp: 12 }, replacedAt: 0 });
  });
});
