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

/** 페이지를 열고 ProfileGate처럼 boot까지 한다 */
async function open(opts: { newTab?: boolean } = {}): Promise<Page> {
  const page = await openPage(browser, opts);
  await page.useProfiles.getState().boot();
  return page;
}

const addChild = (page: Page, name: string, grade: "e6" | "m1" | "h1" = "e6") =>
  page.useProfiles.getState().add({ name, grade, color: "brand" });

const storedProfiles = () => JSON.parse(browser.local.getItem("mathwell:profiles") ?? "null");
const progressKeys = () => Object.keys(browser.local).filter((k) => k.startsWith("mathwell:progress"));

describe("처음 열었을 때", () => {
  it("프로필이 없으면 '누가 공부하나요?'(pick)로 가고, 아무 기록 칸도 만들지 않는다", async () => {
    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("pick");
    expect(page.useProfiles.getState().profiles).toEqual([]);
    expect(page.useProfiles.getState().activeId).toBeNull();
    expect(progressKeys()).toEqual([]);
  });

  it("boot는 여러 번 불러도 한 번만 동작한다", async () => {
    const page = await open();
    const p = await addChild(page, "하늘");
    await page.useProfiles.getState().choose(p.id);
    await page.useProfiles.getState().boot();
    expect(page.useProfiles.getState().phase).toBe("ready");
    expect(page.useProfiles.getState().activeId).toBe(p.id);
  });
});

describe("프로필 만들기", () => {
  it("만든 프로필은 목록(mathwell:profiles)에 저장된다", async () => {
    const page = await open();
    const p = await addChild(page, "하늘", "m1");
    expect(p).toMatchObject({ name: "하늘", grade: "m1", color: "brand" });
    expect(storedProfiles().profiles).toEqual([p]);
    expect(page.useProfiles.getState().profiles).toEqual([p]);
  });

  it("만들기만 해서는 고른 것이 아니다", async () => {
    const page = await open();
    await addChild(page, "하늘");
    expect(page.useProfiles.getState().phase).toBe("pick");
    expect(page.useProfiles.getState().activeId).toBeNull();
  });

  it("이름은 앞뒤 공백을 떼고 10자까지만, 비어 있으면 '이름 없음'", async () => {
    const page = await open();
    expect((await addChild(page, "  하늘  ")).name).toBe("하늘");
    expect((await addChild(page, "가나다라마바사아자차카타파하")).name).toBe("가나다라마바사아자차");
    expect((await addChild(page, "   ")).name).toBe("이름 없음");
  });

  it("id는 서로 다르다", async () => {
    const page = await open();
    const ids = new Set<string>();
    for (let i = 0; i < page.MAX_PROFILES; i++) ids.add((await addChild(page, `아이${i}`)).id);
    expect(ids.size).toBe(page.MAX_PROFILES);
  });

  it("최대 6명을 넘겨 저장하지 않는다", async () => {
    const page = await open();
    expect(page.MAX_PROFILES).toBe(6);
    for (let i = 0; i < 8; i++) await addChild(page, `아이${i}`);
    expect(page.useProfiles.getState().profiles).toHaveLength(6);
    expect(storedProfiles().profiles).toHaveLength(6);
    expect(storedProfiles().profiles.map((p: { name: string }) => p.name)).toEqual(
      ["아이0", "아이1", "아이2", "아이3", "아이4", "아이5"],
    );
  });
});

describe("다시 열었을 때 누구로 시작하나", () => {
  it("아이가 한 명이면 묻지 않고 그 아이로 시작한다(새 탭이어도)", async () => {
    const first = await open();
    const p = await addChild(first, "하늘");
    const page = await open({ newTab: true });
    expect(page.useProfiles.getState().phase).toBe("ready");
    expect(page.useProfiles.getState().activeId).toBe(p.id);
  });

  it("둘 이상인데 이 탭에서 아직 안 골랐으면 묻는다", async () => {
    const first = await open();
    const a = await addChild(first, "하늘");
    await addChild(first, "바다");
    await first.useProfiles.getState().choose(a.id);

    const page = await open({ newTab: true });
    expect(page.useProfiles.getState().phase).toBe("pick");
    expect(page.useProfiles.getState().activeId).toBeNull();
    expect(page.useProfiles.getState().profiles).toHaveLength(2);
    // 마지막으로 쓴 아이는 기억해 둔다(고르기 화면에서 앞에 보여 준다)
    expect(page.useProfiles.getState().lastId).toBe(a.id);
  });

  it("같은 탭에서 새로 고치면 고른 아이가 유지된다", async () => {
    const first = await open();
    await addChild(first, "하늘");
    const b = await addChild(first, "바다");
    await first.useProfiles.getState().choose(b.id);

    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("ready");
    expect(page.useProfiles.getState().activeId).toBe(b.id);
  });

  it("'다른 사람'을 누르면 아이가 한 명이어도 고르기 화면이 뜨고, 고르면 풀린다", async () => {
    const first = await open();
    const p = await addChild(first, "하늘");
    await first.useProfiles.getState().choose(p.id);
    first.useProfiles.getState().requestPick();
    expect(browser.reload).toHaveBeenCalledTimes(1);

    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("pick");
    await page.useProfiles.getState().choose(p.id);
    expect(page.useProfiles.getState().phase).toBe("ready");

    const again = await open();
    expect(again.useProfiles.getState().phase).toBe("ready");
  });

  it("없는 아이는 고를 수 없다", async () => {
    const page = await open();
    await addChild(page, "하늘");
    await page.useProfiles.getState().choose("no-such-id");
    expect(page.useProfiles.getState().phase).toBe("pick");
    expect(page.useProfiles.getState().activeId).toBeNull();
    expect(progressKeys()).toEqual([]);
  });

  it("쓰던 중 다른 아이로 바꾸면 새로 고치고, 새로 연 화면은 그 아이다", async () => {
    const first = await open();
    const a = await addChild(first, "하늘");
    const b = await addChild(first, "바다");
    await first.useProfiles.getState().choose(a.id);

    first.useProfiles.getState().switchTo(b.id);
    expect(browser.reload).toHaveBeenCalledTimes(1);
    const page = await open();
    expect(page.useProfiles.getState().activeId).toBe(b.id);
    expect(page.useProfiles.getState().lastId).toBe(b.id);
  });

  it("지금 아이로 '바꾸기'는 아무 일도 하지 않는다", async () => {
    const page = await open();
    const a = await addChild(page, "하늘");
    await page.useProfiles.getState().choose(a.id);
    page.useProfiles.getState().switchTo(a.id);
    expect(browser.reload).not.toHaveBeenCalled();
  });
});

describe("아이마다 기록이 따로다", () => {
  it("한 아이의 기록이 다른 아이에게 보이지 않고, 돌아오면 그대로 있다", async () => {
    let page = await open();
    const a = await addChild(page, "하늘");
    const b = await addChild(page, "바다");
    await page.useProfiles.getState().choose(a.id);
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    page.useProgress.getState().markMastered("e6-ratio");
    page.useProgress.getState().tryWidget("number-line");
    expect(page.useProgress.getState().xp).toBe(55);

    // 바다로 바꾼다(새로 고침)
    page.useProfiles.getState().switchTo(b.id);
    page = await open();
    expect(page.useProfiles.getState().activeId).toBe(b.id);
    expect(page.useProgress.getState().xp).toBe(0);
    expect(page.useProgress.getState().concepts).toEqual({});
    expect(page.useProgress.getState().widgetsTried).toEqual([]);
    page.useProgress.getState().openWhy("m1-integer", "w1");
    expect(page.useProgress.getState().xp).toBe(2);

    // 하늘로 돌아온다
    page.useProfiles.getState().switchTo(a.id);
    page = await open();
    expect(page.useProgress.getState().xp).toBe(55);
    expect(Object.keys(page.useProgress.getState().concepts)).toEqual(["e6-ratio"]);
    expect(page.useProgress.getState().widgetsTried).toEqual(["number-line"]);

    expect(JSON.parse(browser.local.getItem(page.progressKey(a.id))!).state.xp).toBe(55);
    expect(JSON.parse(browser.local.getItem(page.progressKey(b.id))!).state.xp).toBe(2);
  });

  it("고르기 화면에서 새 아이를 만들어 고르면 빈 기록으로 시작하고, 먼저 있던 아이의 칸은 그대로다", async () => {
    let page = await open();
    const a = await addChild(page, "하늘");
    await page.useProfiles.getState().choose(a.id);
    page.useProgress.getState().completeChallenge("e6-ratio", "c1", 3);
    const before = browser.local.getItem(page.progressKey(a.id));

    page.useProfiles.getState().requestPick();
    page = await open();
    const b = await addChild(page, "바다");
    await page.useProfiles.getState().choose(b.id);
    expect(page.useProgress.getState().xp).toBe(0);
    page.useProgress.getState().completeStep("e6-ratio", "s1");

    expect(browser.local.getItem(page.progressKey(a.id))).toBe(before);
    expect(JSON.parse(browser.local.getItem(page.progressKey(b.id))!).state.xp).toBe(5);
  });

  it("peekXp는 고르지 않고도 그 아이의 xp를 읽는다", async () => {
    const page = await open();
    const a = await addChild(page, "하늘");
    const b = await addChild(page, "바다");
    await page.useProfiles.getState().choose(a.id);
    page.useProgress.getState().completeChallenge("x", "c1", 2);
    expect(page.peekXp(a.id)).toBe(20);
    expect(page.peekXp(b.id)).toBe(0);
    expect(page.peekXp("no-such-id")).toBe(0);
  });

  it("키 이름은 문서(DESIGN 7장)와 같다", async () => {
    const page = await open();
    expect(page.progressKey("abc")).toBe("mathwell:progress:abc");
    expect(page.tutorKey("abc", "e6-ratio")).toBe("mathwell:tutor:abc:e6-ratio");
  });
});

describe("프로필 고치기·지우기", () => {
  it("이름·학년·색을 고치면 저장되고, 빈 이름으로는 바뀌지 않는다", async () => {
    const page = await open();
    const a = await addChild(page, "하늘");
    page.useProfiles.getState().update(a.id, { name: "  새 이름  ", grade: "m1", color: "data" });
    expect(storedProfiles().profiles[0]).toMatchObject({ id: a.id, name: "새 이름", grade: "m1", color: "data" });
    page.useProfiles.getState().update(a.id, { name: "   " });
    expect(storedProfiles().profiles[0].name).toBe("새 이름");
    page.useProfiles.getState().update(a.id, { grade: "h1" });
    expect(storedProfiles().profiles[0]).toMatchObject({ name: "새 이름", grade: "h1", color: "data" });
  });

  it("고친 이름도 10자를 넘지 않는다", async () => {
    const page = await open();
    const a = await addChild(page, "하늘");
    page.useProfiles.getState().update(a.id, { name: "0123456789ABCDEF" });
    expect(page.useProfiles.getState().profiles[0].name).toBe("0123456789");
  });

  it("지우면 그 아이의 기록과 튜터 대화만 사라진다", async () => {
    let page = await open();
    const a = await addChild(page, "하늘");
    const b = await addChild(page, "바다");
    await page.useProfiles.getState().choose(b.id);
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    page.useProfiles.getState().switchTo(a.id);
    page = await open();
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    browser.local.setItem(page.tutorKey(a.id, "e6-ratio"), '{"v":1,"messages":[]}');
    browser.local.setItem(page.tutorKey(b.id, "e6-ratio"), '{"v":1,"messages":[]}');
    browser.local.setItem(page.tutorKey(b.id, "e6-percent"), '{"v":1,"messages":[]}');
    browser.local.setItem("other-app:key", "keep");
    browser.reload.mockClear();

    page.useProfiles.getState().remove(b.id);

    expect(storedProfiles().profiles.map((p: { id: string }) => p.id)).toEqual([a.id]);
    expect(browser.local.getItem(page.progressKey(b.id))).toBeNull();
    expect(browser.local.getItem(page.tutorKey(b.id, "e6-ratio"))).toBeNull();
    expect(browser.local.getItem(page.tutorKey(b.id, "e6-percent"))).toBeNull();
    expect(browser.local.getItem(page.progressKey(a.id))).not.toBeNull();
    expect(browser.local.getItem(page.tutorKey(a.id, "e6-ratio"))).not.toBeNull();
    expect(browser.local.getItem("other-app:key")).toBe("keep");
    // 다른 아이를 지웠으니 지금 화면은 그대로다
    expect(browser.reload).not.toHaveBeenCalled();
    expect(page.useProfiles.getState().activeId).toBe(a.id);
    expect(page.useProgress.getState().xp).toBe(5);
  });

  it("id가 다른 아이 id의 앞부분과 같아도 그 아이 것은 지우지 않는다", async () => {
    browser.local.setItem(
      "mathwell:profiles",
      JSON.stringify({
        v: 1,
        lastId: null,
        profiles: [
          { id: "ab", name: "하늘", grade: "e6", color: "brand", createdAt: "" },
          { id: "abc", name: "바다", grade: "e6", color: "data", createdAt: "" },
        ],
      }),
    );
    browser.local.setItem("mathwell:progress:abc", '{"state":{"xp":9},"version":1}');
    browser.local.setItem("mathwell:tutor:abc:e6-ratio", "t");
    browser.local.setItem("mathwell:tutor:ab:e6-ratio", "t");
    const page = await open();
    page.useProfiles.getState().remove("ab");
    expect(browser.local.getItem("mathwell:tutor:ab:e6-ratio")).toBeNull();
    expect(browser.local.getItem("mathwell:tutor:abc:e6-ratio")).toBe("t");
    expect(browser.local.getItem("mathwell:progress:abc")).not.toBeNull();
  });

  it("쓰고 있는 아이를 지우면 새로 고쳐 고르기 화면으로 간다", async () => {
    let page = await open();
    const a = await addChild(page, "하늘");
    await addChild(page, "바다");
    await addChild(page, "구름");
    await page.useProfiles.getState().choose(a.id);
    page.useProfiles.getState().remove(a.id);
    expect(browser.reload).toHaveBeenCalledTimes(1);

    page = await open();
    expect(page.useProfiles.getState().phase).toBe("pick");
    expect(page.useProfiles.getState().profiles.map((p) => p.name)).toEqual(["바다", "구름"]);
    expect(page.useProfiles.getState().lastId).toBeNull();
  });
});

describe("프로필 기능 전의 기록 물려받기", () => {
  const legacyProgress = JSON.stringify({
    state: { version: 1, concepts: {}, xp: 40, days: { "2026-01-01": 40 }, widgetsTried: [], tutorAsks: 0 },
    version: 1,
  });

  it("처음 만든 프로필이 예전 기록과 튜터 대화를 물려받는다", async () => {
    browser.local.setItem("mathwell:progress", legacyProgress);
    browser.local.setItem("mathwell:tutor:e6-ratio", '{"v":1,"messages":[{"role":"user","content":"왜요?"}]}');
    const page = await open();
    const a = await addChild(page, "하늘");
    await page.useProfiles.getState().choose(a.id);

    expect(page.useProgress.getState().xp).toBe(40);
    expect(page.useProgress.getState().days).toEqual({ "2026-01-01": 40 });
    expect(browser.local.getItem("mathwell:progress")).toBeNull();
    expect(browser.local.getItem("mathwell:tutor:e6-ratio")).toBeNull();
    expect(JSON.parse(browser.local.getItem(page.tutorKey(a.id, "e6-ratio"))!).messages[0].content).toBe("왜요?");
  });

  it("두 번째 프로필은 물려받지 않는다", async () => {
    browser.local.setItem("mathwell:progress", legacyProgress);
    const page = await open();
    await addChild(page, "하늘");
    const b = await addChild(page, "바다");
    await page.useProfiles.getState().choose(b.id);
    expect(page.useProgress.getState().xp).toBe(0);
    expect(page.peekXp(b.id)).toBe(0);
  });
});

describe("손상된 저장소", () => {
  it.each([
    ["JSON이 아님", "{not json"],
    ["빈 문자열", ""],
    ["null", "null"],
    ["숫자", "42"],
    ["버전이 다름", '{"v":2,"profiles":[{"id":"a","name":"하늘"}]}'],
    ["profiles가 배열이 아님", '{"v":1,"profiles":"하늘"}'],
  ])("프로필 목록이 깨졌으면(%s) 빈 목록으로 시작한다", async (_label, raw) => {
    browser.local.setItem("mathwell:profiles", raw);
    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("pick");
    expect(page.useProfiles.getState().profiles).toEqual([]);
  });

  it("목록 안의 깨진 항목만 버리고, 없는 아이를 가리키는 lastId도 버린다", async () => {
    const good = { id: "a1", name: "하늘", grade: "e6", color: "brand", createdAt: "2026-01-01T00:00:00.000Z" };
    browser.local.setItem(
      "mathwell:profiles",
      JSON.stringify({ v: 1, lastId: "gone", profiles: [null, 3, { id: 7, name: "숫자 id" }, { id: "x" }, good] }),
    );
    const page = await open();
    // 예전 프로필에는 학년을 정한 학년도(gradeYear)가 없어서, 읽을 때 올해 학년도로 채운다
    expect(page.useProfiles.getState().profiles).toEqual([{ ...good, gradeYear: 2026 }]);
    expect(page.useProfiles.getState().lastId).not.toBe("gone");
    // 한 명만 남았으니 그 아이로 시작한다
    expect(page.useProfiles.getState().phase).toBe("ready");
    expect(page.useProfiles.getState().activeId).toBe("a1");
  });

  it.each([
    ["JSON이 아님", "{{{"],
    ["JSON이지만 기록이 아님", '"hello"'],
    ["state가 없음", '{"version":1}'],
    ["모르는 저장 버전", '{"state":{"xp":999},"version":7}'],
  ])("기록 칸이 깨졌으면(%s) 빈 기록으로 시작하고, 그 뒤 기록은 정상으로 저장된다", async (_label, raw) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const first = await open();
    const a = await addChild(first, "하늘");
    browser.local.setItem(first.progressKey(a.id), raw);

    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("ready");
    expect(page.useProgress.getState().exportData()).toEqual(page.emptyProgress());

    page.useProgress.getState().completeStep("e6-ratio", "s1");
    expect(JSON.parse(browser.local.getItem(page.progressKey(a.id))!).state.xp).toBe(5);
    const again = await open();
    expect(again.useProgress.getState().xp).toBe(5);
  });

  it("세션에 남은 '고른 아이'가 지워진 아이면 다시 묻는다", async () => {
    const first = await open();
    await addChild(first, "하늘");
    await addChild(first, "바다");
    browser.session.setItem("mathwell:picked", "gone");
    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("pick");
  });
});

describe("저장소가 막힌 브라우저", () => {
  const block = (s: Browser["local"]) => {
    const fail = () => {
      throw new DOMException("denied", "SecurityError");
    };
    s.getItem = fail;
    s.setItem = fail;
    s.removeItem = fail;
  };

  it("읽기·쓰기가 모두 실패해도 프로필을 만들고 골라 이번 화면에서는 공부할 수 있다", async () => {
    block(browser.local);
    block(browser.session);
    const page = await open();
    expect(page.useProfiles.getState().phase).toBe("pick");
    const a = await addChild(page, "하늘");
    await page.useProfiles.getState().choose(a.id);
    expect(page.useProfiles.getState().phase).toBe("ready");
    expect(page.useProfiles.getState().activeId).toBe(a.id);
    page.useProgress.getState().completeStep("e6-ratio", "s1");
    expect(page.useProgress.getState().xp).toBe(5);
    expect(page.peekXp(a.id)).toBe(0);
  });

  it("저장 공간이 꽉 차 쓰기만 실패해도 새 아이를 고를 수 있다", async () => {
    const page = await open();
    const a = await addChild(page, "하늘");
    browser.local.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
    await expect(page.useProfiles.getState().choose(a.id)).resolves.toBeUndefined();
    expect(page.useProfiles.getState().phase).toBe("ready");
  });
});
