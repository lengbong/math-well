// 학생의 기록이 말없이 사라지지 않는가: `npm run e2e:flows -- --only=record`
//
// - 같은 아이로 탭 두 개를 열어 번갈아 공부해도 둘 다 남고, 다른 탭에서 오른 레벨은 이 탭에서 축하하지 않는가
// - 한 탭에서 초기화하면 다른 탭의 옛 기록 때문에 되살아나지 않는가
// - 한 탭에서 쓰는 아이를 지우면 다른 탭도 알고, 지운 기록을 다시 쓰지 않는가
// - 저장이 막히거나 가득 찬 브라우저에서 저장되지 않는다고 알려 주는가
// - 프로필 목록이 깨져도 남은 기록을 이어 할 수 있는가
// (로그인하지 않은 사람이 레슨 링크를 열었을 때는 flows/account.ts가 본다)
import { BASE, collectErrors, logIn, newContext, settle } from "../lib.mjs";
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
    // 로그인해 둔 표도 저장되지 않으니 화면에서 로그인한다(이번 방문 동안만 이어진다)
    const page = await open(ctx, url(""));
    await logIn(page);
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
}
