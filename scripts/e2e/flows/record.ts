// 학생의 기록이 말없이 사라지지 않는가: `npm run e2e:flows -- --only=record`
//
// - 같은 아이로 탭 두 개를 열어 번갈아 공부해도 둘 다 남고, 다른 탭에서 오른 레벨은 이 탭에서 축하하지 않는가
// - 한 탭에서 초기화하면 다른 탭의 옛 기록 때문에 되살아나지 않는가
// - 한 탭에서 쓰는 아이를 지우면 다른 탭도 알고, 지운 기록을 다시 쓰지 않는가
// - 저장이 막히거나 가득 찬 브라우저에서 저장되지 않는다고 알려 주는가
// - 프로필 목록이 깨져도 남은 기록을 이어 할 수 있는가
// - 처음 온 사람이 레슨 링크를 열면 레슨부터 보이고, 한 단계를 마치면 이름을 묻고, 정하면 한 것이 이어지는가
import { BASE, collectErrors, newContext, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import { overflowX, type FlowEnv } from "./env";

const LESSON = "e6-ratio";
const OTHER = "e6-proportion";

/** 그 칸의 기록에서 개념마다 마친 단계 수 */
const stepsIn = (page: Page, key: string): Promise<Record<string, number>> =>
  page.evaluate((k: string) => {
    const d = JSON.parse(localStorage.getItem(k) ?? "null");
    return Object.fromEntries(Object.entries(d?.state?.concepts ?? {}).map(([id, c]) => [id, (c as { stepsDone: string[] }).stepsDone.length]));
  }, key);

const next = async (page: Page) => {
  await page.getByRole("button", { name: /^(다음 단계|단계 모두 마치기)/ }).click();
  await page.waitForTimeout(150);
};

const stepNow = (page: Page): Promise<string> => page.locator("ol h3").first().innerText();

export default async function record({ browser, origin, check, errors }: FlowEnv) {
  const url = (path: string) => `${origin}${BASE}/${path}`;
  const lesson = (id: string) => url(`concept/${id}/`);
  const open = async (ctx: { newPage: () => Promise<Page> }, address: string, watch = true) => {
    const page = await ctx.newPage();
    if (watch) collectErrors(page, errors);
    await page.goto(address);
    await settle(page);
    return page;
  };
  /** 프로필도 기록도 없는 새 브라우저 */
  const fresh = (width = 390) =>
    browser.newContext({ viewport: { width, height: 844 }, hasTouch: true, locale: "ko-KR", reducedMotion: "reduce" });

  await check("같은 아이로 탭 두 개에서 번갈아 공부해도 둘 다 남고, 다른 탭의 레벨 업은 축하하지 않는다", async (notes) => {
    const { context } = await newContext(browser, { width: 1280 });
    // 한 단계(5)만 마치면 레벨 2(100)가 되는 기록
    await context.addInitScript(() => {
      if (!localStorage.getItem("mathwell:progress:e2e"))
        localStorage.setItem(
          "mathwell:progress:e2e",
          JSON.stringify({ state: { version: 1, concepts: {}, xp: 95, days: { "2026-01-02": 95 }, widgetsTried: [], tutorAsks: 0 }, version: 1 }),
        );
    });
    const a = await open(context, lesson(LESSON));
    const b = await open(context, lesson(OTHER));
    await next(b);
    await b.getByText("레벨이 올랐어요", { exact: true }).waitFor({ timeout: 3000 });
    await a.getByRole("link", { name: /^레벨 2,/ }).waitFor({ timeout: 3000 }).catch(() => notes.push("다른 탭에서 오른 레벨이 이 탭 머리줄에 나타나지 않음"));
    if (await a.locator(".mw-lvl").count()) notes.push("다른 탭에서 오른 레벨을 이 탭에서 축하함");
    await next(a);
    await next(b);
    await next(a);
    const got = await stepsIn(a, "mathwell:progress:e2e");
    if (got[LESSON] !== 2 || got[OTHER] !== 2) notes.push(`번갈아 두 단계씩 마쳤는데 남은 단계가 ${JSON.stringify(got)}`);
    await a.reload();
    await settle(a);
    if (!(await a.getByRole("link", { name: /^레벨 2,/ }).count())) notes.push("새로 고치니 레벨이 되돌아감");
    await context.close();
  });

  await check("한 탭에서 초기화하면 다른 탭의 옛 기록이 되살아나지 않는다", async (notes) => {
    const { context } = await newContext(browser, { width: 1280 });
    const a = await open(context, lesson(LESSON));
    await next(a);
    await next(a);
    const b = await open(context, url("me/"));
    await b.getByRole("button", { name: "기록 초기화" }).click();
    await b.getByRole("button", { name: "모두 지우기" }).click();
    await next(a);
    const got = await stepsIn(b, "mathwell:progress:e2e");
    if (got[LESSON] !== 1) notes.push(`초기화한 뒤 한 단계만 마쳤는데 ${JSON.stringify(got)}`);
    const xp = await b.getByRole("link", { name: /^레벨 1, 다음 레벨까지 5%/ }).count();
    if (!xp) notes.push("초기화한 탭에 다른 탭에서 새로 한 것이 보이지 않음");
    await context.close();
  });

  await check("쓰고 있는 아이를 다른 탭에서 지우면 알려 주고, 지운 기록을 다시 쓰지 않는다", async (notes) => {
    const { context } = await newContext(browser, { width: 1280 });
    const a = await open(context, lesson(LESSON));
    await next(a);
    const b = await open(context, url("me/"));
    await b.getByRole("button", { name: "지우기", exact: true }).click();
    await b.getByRole("button", { name: "지울게요" }).click();
    await a.getByText("기록이 다른 창에서 지워졌어요").waitFor({ timeout: 4000 });
    if (Object.keys(await stepsIn(a, "mathwell:progress:e2e")).length) notes.push("지운 기록이 되살아남");
    await context.close();
  });

  await check("저장이 막힌 브라우저는 등록 화면과 띠로 알려 주고, 띠를 닫으면 다시 나오지 않는다", async (notes) => {
    const ctx = await fresh();
    await ctx.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("denied", "SecurityError");
        },
      });
    });
    const page = await open(ctx, url(""));
    await page.getByText("이 브라우저에는 공부한 기록이 저장되지 않아요").waitFor({ timeout: 8000 });
    await page.getByRole("textbox", { name: "이름" }).fill("하늘");
    await page.getByRole("button", { name: "시작하기" }).click();
    const band = page.locator("[data-storage-notice]");
    await band.waitFor({ timeout: 8000 });
    if ((await band.getAttribute("role")) !== "status") notes.push("띠를 화면 읽기 프로그램이 읽지 못함");
    if ((await overflowX(page)) > 0) notes.push("띠 때문에 옆으로 넘침");
    await band.getByRole("button", { name: "알겠어요" }).click();
    if (await band.count()) notes.push("띠가 닫히지 않음");
    await page.getByRole("link", { name: "실험실" }).last().click();
    await page.waitForURL("**/lab/");
    if (await band.count()) notes.push("닫은 띠가 다른 화면에서 또 나옴");
    await ctx.close();
  });

  await check("저장할 자리가 가득 차면 알려 주고, 화면의 기록은 이어진다", async (notes) => {
    const { context } = await newContext(browser, { width: 390 });
    const page = await open(context, lesson(LESSON));
    await page.evaluate(() => {
      for (let size = 1 << 20; size >= 1; size = Math.floor(size / 2)) {
        try {
          for (let i = 0; ; i++) localStorage.setItem(`fill:${size}:${i}`, "x".repeat(size));
        } catch {
          /* 이 크기로는 더 들어가지 않는다 */
        }
      }
    });
    await next(page);
    await page.locator("[data-storage-notice=full]").waitFor({ timeout: 4000 });
    if (!/^레벨 1, 다음 레벨까지 5%/.test((await page.getByRole("link", { name: /^레벨/ }).getAttribute("aria-label")) ?? "")) notes.push("화면의 기록이 이어지지 않음");
    // 자리가 나면 밀린 것까지 저장된다
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("fill:")).forEach((k) => localStorage.removeItem(k)));
    await next(page);
    const got = await stepsIn(page, "mathwell:progress:e2e");
    if (got[LESSON] !== 2) notes.push(`자리가 난 뒤에도 밀린 단계가 저장되지 않음 ${JSON.stringify(got)}`);
    if (await page.locator("[data-storage-notice]").count()) notes.push("저장이 되는데도 띠가 남음");
    await context.close();
  });

  await check("프로필 목록이 깨져도 남은 기록을 알려 주고, 이름만 다시 정해 이어 할 수 있다", async (notes) => {
    const ctx = await fresh();
    const page = await open(ctx, url(""));
    await page.getByRole("textbox", { name: "이름" }).fill("하늘");
    await page.getByRole("button", { name: "시작하기" }).click();
    await page.getByRole("button", { name: /지금 공부하는 사람/ }).waitFor();
    await page.goto(lesson(LESSON));
    await settle(page);
    await next(page);
    const id = await page.evaluate(() => {
      const kid = JSON.parse(localStorage.getItem("mathwell:profiles")!).lastId;
      localStorage.setItem("mathwell:profiles", '{"v":1,"profi');
      return kid as string;
    });
    // 누구 것인지 모르는 기록이 있으면 레슨 주소여도 먼저 묻는다
    await page.reload();
    await page.getByRole("heading", { name: "전에 하던 기록이 있어요" }).waitFor({ timeout: 8000 });
    await page.getByRole("button", { name: "이어 하기" }).click();
    await page.getByRole("textbox", { name: "이름" }).fill("하늘");
    await page.getByRole("button", { name: "이어 하기" }).click();
    await settle(page);
    const back = await page.evaluate(() => JSON.parse(localStorage.getItem("mathwell:profiles")!).profiles.map((p: { id: string }) => p.id));
    if (back.join() !== id) notes.push("이어 하기를 골랐는데 다른 기록 칸을 씀");
    if (!(await page.evaluate(() => localStorage.getItem("mathwell:broken:profiles")))) notes.push("깨진 목록을 남겨 두지 않음");
    await next(page);
    const got = await stepsIn(page, `mathwell:progress:${id}`);
    if (got[LESSON] !== 2) notes.push(`이어 한 기록의 단계가 ${JSON.stringify(got)}`);
    await ctx.close();
  });

  await check("처음 온 사람이 레슨 링크를 열면 레슨부터 보이고, 한 단계를 마치면 이름을 묻고, 정하면 그 자리에서 이어진다", async (notes) => {
    const ctx = await fresh();
    const page = await open(ctx, lesson(LESSON));
    if (await page.getByRole("textbox", { name: "이름" }).count()) notes.push("레슨 대신 이름부터 물음");
    await next(page);
    const dialog = page.getByRole("dialog", { name: /이름을 알려 줄래요/ });
    await dialog.waitFor({ timeout: 4000 });
    if ((await overflowX(page)) > 0) notes.push("이름을 묻는 창이 옆으로 넘침");
    await dialog.getByRole("button", { name: "나중에" }).click();
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    if (focused !== "H3") notes.push(`[나중에] 뒤 초점이 보던 단계가 아니라 ${focused}에 있음`);
    await next(page);
    await page.waitForTimeout(1200);
    if (await dialog.count()) notes.push("[나중에]를 눌렀는데 다음 단계에서 또 물음");

    // 새로 고쳐도, 다른 레슨으로 옮겨도 손님의 기록이 남는다
    await page.reload();
    await settle(page);
    if ((await stepsIn(page, "mathwell:progress"))[LESSON] !== 2) notes.push("새로 고치니 손님으로 한 것이 사라짐");
    await page.goto(lesson(OTHER));
    await settle(page);
    if (await page.getByRole("textbox", { name: "이름" }).count()) notes.push("다른 레슨에서 이름부터 물음");
    await page.goto(lesson(LESSON));
    await settle(page);

    // 머리줄에서 이름을 정한다: 새로 고치지 않고, 보던 단계와 자리가 그대로여야 한다
    await page.locator("ol h3").first().scrollIntoViewIfNeeded();
    await page.evaluate(() => ((window as unknown as { __same: boolean }).__same = true));
    const before = [await stepNow(page), await page.evaluate(() => Math.round(window.scrollY))];
    await page.getByRole("button", { name: "이름과 학년 정하기" }).click();
    const form = page.getByRole("dialog");
    await form.getByRole("textbox", { name: "이름" }).fill("하늘");
    await form.getByRole("radio", { name: "중1" }).check({ force: true });
    await form.getByRole("button", { name: "이 이름으로 계속하기" }).click();
    await page.getByRole("button", { name: /지금 공부하는 사람: 하늘/ }).waitFor({ timeout: 4000 });
    const after = [await stepNow(page), await page.evaluate(() => Math.round(window.scrollY))];
    if (before.join() !== after.join()) notes.push(`이름을 정하니 보던 자리가 바뀜: ${before.join()} → ${after.join()}`);
    if (!(await page.evaluate(() => (window as unknown as { __same?: boolean }).__same))) notes.push("이름을 정하니 화면을 새로 고침");
    await next(page);
    const saved = await page.evaluate(() => {
      const kid = JSON.parse(localStorage.getItem("mathwell:profiles")!).profiles[0];
      return { id: kid.id as string, grade: kid.grade as string, guest: localStorage.getItem("mathwell:progress") };
    });
    const got = await stepsIn(page, `mathwell:progress:${saved.id}`);
    if (got[LESSON] !== 3 || saved.grade !== "m1" || saved.guest) notes.push(`이름을 정한 뒤의 기록이 ${JSON.stringify({ got, ...saved })}`);
    await ctx.close();
  });

  await check("손님이 홈으로 나가면 등록부터이고, 등록하면 레슨에서 한 것이 남아 있다", async (notes) => {
    const ctx = await fresh();
    const page = await open(ctx, lesson(LESSON));
    await next(page);
    await page.getByRole("dialog").getByRole("button", { name: "나중에" }).click();
    await page.getByRole("link", { name: "수학우물 홈" }).click();
    await page.getByText("방금 레슨에서 한 것도 그대로 이어져요").waitFor({ timeout: 8000 });
    await page.getByRole("textbox", { name: "이름" }).fill("하늘");
    await page.getByRole("button", { name: "시작하기" }).click();
    await page.getByRole("link", { name: /^레벨 1, 다음 레벨까지 5%/ }).waitFor({ timeout: 8000 });
    const id = await page.evaluate(() => JSON.parse(localStorage.getItem("mathwell:profiles")!).lastId as string);
    if ((await stepsIn(page, `mathwell:progress:${id}`))[LESSON] !== 1) notes.push("등록하니 레슨에서 한 것이 사라짐");
    // 처음 온 것이 아니면 지금처럼: 홈으로 바로 들어오면 등록부터
    const plain = await fresh();
    const home = await open(plain, url(""));
    if (!(await home.getByRole("textbox", { name: "이름" }).count())) notes.push("홈으로 들어왔는데 등록 화면이 아님");
    await plain.close();
    await ctx.close();
  });
}
