// 단원 평가·어두운 화면·한 장 정리 인쇄: `npm run e2e:flows -- --only=extras`
//
// - 단원 평가: 단원을 골라 끝까지 풀면 점수가 나오고, 목록에 최고 점수가 남는가(좁은 폭에서 넘치지 않는가)
// - 어두운 화면: 내 기록에서 고르면 바로 바뀌고, 새로 고쳐도 첫 그림부터 어두운가. 기기 설정도 따르는가
// - 인쇄: 종이에는 메뉴 없이 한 장 정리만 나오고, 어두운 화면에서도 밝게 찍히는가
import { BASE, collectErrors, newContext, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import { overflowX, type FlowEnv } from "./env";

const UNIT = "e6-ratio"; // 초6 "비와 비율" 단원의 첫 개념

export default async function extras({ browser, origin, check, shot, errors }: FlowEnv) {
  await check("단원 평가: 끝까지 풀면 점수가 나오고 목록에 남는다", async (notes) => {
    const { context } = await newContext(browser, { width: 320 });
    const page: Page = await context.newPage();
    collectErrors(page, errors);
    await page.goto(`${origin}${BASE}/review/test/`);
    const link = page.locator(`a[href$="u=${UNIT}"]`);
    await link.waitFor({ timeout: 20000 });
    if ((await overflowX(page)) > 0) notes.push("단원 목록이 옆으로 넘침");
    await link.click();
    const start = page.getByRole("button", { name: "평가 시작하기" });
    await start.waitFor({ timeout: 20000 });
    await start.click();
    let solved = 0;
    for (let i = 0; i < 12; i++) {
      if (await page.locator("#result-h").count()) break;
      await settle(page);
      // 첫 문제는 풀이를 보고 넘기고, 나머지는 고르는 문제면 보기를 차례로 눌러 맞힌다
      const options = page.locator("main button[aria-pressed], main [role=radio]");
      if (i > 0 && (await options.count())) {
        for (let k = 0; k < (await options.count()); k++) {
          if (await page.getByRole("button", { name: /다음 문제|점수 보기/ }).count()) break;
          if (await options.nth(k).isEnabled()) await options.nth(k).click();
        }
      }
      const next = page.getByRole("button", { name: /다음 문제|점수 보기/ });
      if (await next.count()) solved++;
      else await page.getByRole("button", { name: /풀이 볼게요|넘어갈게요/ }).click();
      if ((await overflowX(page)) > 0) notes.push(`${i + 1}번 문제가 옆으로 넘침`);
      await next.click();
    }
    const result = page.locator("#result-h");
    await result.waitFor({ timeout: 10000 }).catch(() => notes.push("점수 화면이 나오지 않음"));
    const text = (await result.textContent().catch(() => "")) ?? "";
    if (!/\d+점/.test(text)) notes.push(`점수가 없음: ${text}`);
    if (/100점/.test(text)) notes.push("풀이를 보고 넘긴 문제가 있는데 100점");
    if ((await overflowX(page)) > 0) notes.push("점수 화면이 옆으로 넘침");
    await shot(page, "test-result");
    const saved = await page.evaluate((u: string) => JSON.parse(localStorage.getItem("mathwell:progress:e2e") ?? "{}").state?.tests?.[u], UNIT);
    if (!saved || saved.n !== 1 || `${saved.last}점` !== text.match(/\d+점/)?.[0]) notes.push(`기록이 다름: ${JSON.stringify(saved)}`);
    await page.goto(`${origin}${BASE}/review/test/`);
    const best = (await page.locator(`a[href$="u=${UNIT}"]`).textContent({ timeout: 20000 })) ?? "";
    if (!best.includes("최고 점수")) notes.push(`목록에 최고 점수가 없음: ${best}`);
    void solved;
    await context.close();
  });

  await check("어두운 화면: 고르면 바로 바뀌고 새로 고쳐도 남는다", async (notes) => {
    const { context } = await newContext(browser, { width: 390 });
    const page: Page = await context.newPage();
    collectErrors(page, errors);
    const theme = () => page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    const paper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.goto(`${origin}${BASE}/me/`);
    const dark = page.getByRole("radio", { name: "어둡게" });
    await dark.waitFor({ timeout: 20000 });
    const light = await paper();
    if ((await theme()) !== "light") notes.push(`처음 표시: ${await theme()}`);
    await dark.click();
    if ((await theme()) !== "dark") notes.push("눌러도 표시가 바뀌지 않음");
    // 색은 다음 프레임에 바뀐다
    await page.waitForFunction((was: string) => getComputedStyle(document.body).backgroundColor !== was, light, { timeout: 5000 }).catch(() => notes.push("눌러도 어두워지지 않음"));
    await page.reload();
    if ((await theme()) !== "dark") notes.push("새로 고치니 밝아짐");
    await shot(page, "dark-me");
    await page.getByRole("radio", { name: "기기 설정 따르기" }).click();
    if ((await theme()) !== "light") notes.push("기기 설정(밝음)을 따르지 않음");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 5000 }).catch(() => notes.push("기기 설정(어두움)을 따르지 않음"));
    await context.close();
  });

  await check("인쇄: 종이에는 한 장 정리만, 늘 밝게", async (notes) => {
    const { context } = await newContext(browser, { width: 1280 });
    await context.addInitScript(() => localStorage.setItem("mathwell:theme", "dark"));
    const page: Page = await context.newPage();
    collectErrors(page, errors);
    await page.goto(`${origin}${BASE}/cards/print/`);
    const cards = page.locator("[data-print-card]");
    await cards.first().waitFor({ timeout: 20000 });
    await settle(page);
    const n = await cards.count();
    if (n < 20) notes.push(`초6 정리가 ${n}장뿐`);
    await page.getByRole("button", { name: "내가 익힌 것만" }).click();
    if (await cards.count()) notes.push("익힌 것이 없는데 정리가 나옴");
    await page.getByRole("button", { name: "이 학년 모두" }).click();
    await page.emulateMedia({ media: "print" });
    // 색은 다음 프레임에 바뀐다
    await page
      .waitForFunction(() => getComputedStyle(document.querySelector("[data-print-card]")!).backgroundColor === "rgb(255, 255, 255)", null, { timeout: 5000 })
      .catch(() => {});
    const seen = await page.evaluate(() => ({
      header: !!document.querySelector("header")?.getClientRects().length,
      button: [...document.querySelectorAll("main button")].some((b) => b.getClientRects().length),
      ink: getComputedStyle(document.querySelector("[data-print-card] h3")!).color,
      card: getComputedStyle(document.querySelector("[data-print-card]")!).backgroundColor,
    }));
    if (seen.header || seen.button) notes.push("종이에 메뉴·단추가 나옴");
    if (seen.card !== "rgb(255, 255, 255)") notes.push(`종이의 카드 바탕: ${seen.card}`);
    if (seen.ink !== "rgb(31, 42, 55)") notes.push(`종이의 글자색: ${seen.ink}`);
    await context.close();
  });
}
