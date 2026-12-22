// 위젯·그림이 잘못돼도 레슨이 살아 있는가: 그리다 오류가 나는 경우와, 조각을 못 받았다가 돌아오는 경우.
// 일부러 오류를 내므로 collectErrors를 쓰지 않는다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BASE, ROOT, profileSeed, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import type { FlowEnv } from "./env";

const CHUNKS = join(ROOT, "out/_next/static/chunks");

/** 빌드된 조각 가운데 이 글이 든 파일 이름 */
function chunkWith(text: string): string {
  const hit = readdirSync(CHUNKS).find((f) => f.endsWith(".js") && readFileSync(join(CHUNKS, f), "utf8").includes(text));
  if (!hit) throw new Error(`조각을 찾지 못함: ${text}`);
  return hit;
}

/** window.__boom이 켜져 있는 동안, 이 조각의 코드가 Math·map을 부르면 예외(= 그리다가 오류) */
const boomScript = (chunk: string) => `(() => {
  const trap = (obj, key) => {
    const f = obj[key];
    obj[key] = function (...a) {
      if (window.__boom && new Error().stack.includes(${JSON.stringify(chunk)})) throw new Error("일부러 낸 오류");
      return f.apply(this, a);
    };
  };
  for (const k of ["max", "min", "round", "floor", "ceil", "abs"]) trap(Math, k);
  trap(Array.prototype, "map");
  trap(Array, "from");
  window.__boom = true;
})();`;

export default async function guard({ browser, origin, check }: FlowEnv) {
  const widgetChunk = chunkWith("원액과 물의 양을 바꾸며"); // RatioMixer(도입 위젯·도전 퍼즐)
  const animChunk = chunkWith("같은 배로 늘리면 색이 그대로"); // E6RatioSameTaste(4단계)

  const open = async (path: string, setup?: (page: Page) => Promise<void>, seed?: string) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "ko-KR", reducedMotion: "reduce" });
    await ctx.addInitScript(
      ({ p, s }: { p: string; s?: string }) => {
        if (!localStorage.getItem("mathwell:profiles")) localStorage.setItem("mathwell:profiles", p);
        if (s && !localStorage.getItem("mathwell:progress:e2e")) localStorage.setItem("mathwell:progress:e2e", s);
      },
      { p: profileSeed(), s: seed },
    );
    const page = await ctx.newPage();
    await setup?.(page);
    await page.goto(`${origin}${BASE}${path}`);
    return { ctx, page };
  };
  const hook = (page: Page) => page.locator("main [data-fail]").first();
  const block = (chunk: string) => (page: Page) => page.route(`**/${chunk}`, (r: { abort: () => Promise<void> }) => r.abort());

  /** 1~3단계를 마친 기록 → 4단계(맛이 같은 짝)가 열린다 */
  const step4 = JSON.stringify({
    state: {
      version: 1,
      concepts: {
        "e6-ratio": {
          stepsDone: ["compare-two-ways", "ratio-notation", "ratio-value"],
          checksDone: [],
          challengesDone: [],
          whysOpened: [],
          mastered: false,
          firstVisited: new Date().toISOString(),
          lastVisited: new Date().toISOString(),
        },
      },
      xp: 0,
      days: {},
      widgetsTried: [],
      tutorAsks: 0,
    },
    version: 1,
  });

  await check("위젯이 그리다 오류를 내도 머리줄·다음 단계가 남고, [다시 시도]로 돌아온다", async (notes) => {
    const { ctx, page } = await open("/concept/e6-ratio/", (p) => p.addInitScript(boomScript(widgetChunk)));
    await page.getByText("이 그림을 보여 주지 못했어요").first().waitFor({ timeout: 20000 });
    if (!(await page.locator("header").first().isVisible())) notes.push("머리줄이 사라짐");
    if (!(await page.getByRole("button", { name: /다음 단계/ }).first().isVisible())) notes.push("다음 단계 단추가 없음");
    const button = hook(page).getByRole("button", { name: "다시 시도" });
    const box = await button.boundingBox();
    if (!box || box.height < 44) notes.push("[다시 시도]가 44px보다 작음");
    await page.evaluate(() => ((window as unknown as { __boom: boolean }).__boom = false));
    // 같은 위젯이 두 곳(도입·1단계)에 있다 — 누른 자리만 새로 그려야 한다
    const before = await page.locator("main [data-fail]").count();
    await button.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    const after = await page.locator("main [data-fail]").count();
    if (after !== before - 1) notes.push(`[다시 시도] 뒤 안내 ${before} → ${after}곳(누른 곳만 풀려야 함)`);
    const lost = await page.evaluate(() => document.activeElement === document.body);
    if (lost) notes.push("[다시 시도] 뒤 초점이 사라짐");
    await ctx.close();
  });

  await check("위젯 조각을 못 받으면 안내가 뜨고, 다시 받을 수 있게 되면 [다시 시도]로 돌아온다", async (notes) => {
    const { ctx, page } = await open("/concept/e6-ratio/", block(widgetChunk));
    await page.getByText("불러오지 못했어요").first().waitFor({ timeout: 20000 });
    // 아직 끊긴 채로 눌러도 안내와 단추가 그대로여야 한다
    await hook(page).getByRole("button", { name: "다시 시도" }).click();
    await hook(page).getByRole("button", { name: "다시 시도" }).waitFor({ timeout: 10000 });
    await page.unroute(`**/${widgetChunk}`);
    await hook(page).getByRole("button", { name: "다시 시도" }).click();
    await page.locator("main [data-fail]").first().waitFor({ state: "detached", timeout: 10000 });
    await settle(page);
    if (/불러오지 못했어요/.test(await page.locator("main").innerText())) notes.push("돌아오지 않음");
    await ctx.close();
  });

  await check("그림 조각을 못 받았다가 [다시 시도]로 돌아온다(파일 이름은 보이지 않는다)", async (notes) => {
    const { ctx, page } = await open("/concept/e6-ratio/", block(animChunk), step4);
    const fail = page.locator('[data-fail][data-anim-player="E6RatioSameTaste"]');
    await fail.waitFor({ timeout: 20000 });
    if (/E6Ratio/.test(await page.locator("main").innerText())) notes.push("학생 화면에 파일 이름이 보임");
    await page.unroute(`**/${animChunk}`);
    await fail.getByRole("button", { name: "다시 시도" }).click();
    await page.locator('figure[data-anim-player="E6RatioSameTaste"]').waitFor({ timeout: 10000 });
    await ctx.close();
  });

  await check("다시 연결되면 누르지 않아도 위젯과 그림이 돌아온다", async (notes) => {
    const { ctx, page } = await open(
      "/concept/e6-ratio/",
      async (p) => {
        await block(widgetChunk)(p);
        await block(animChunk)(p);
      },
      step4,
    );
    await page.locator('[data-fail][data-anim-player="E6RatioSameTaste"]').waitFor({ timeout: 20000 });
    await page.getByText("불러오지 못했어요").nth(1).waitFor({ timeout: 20000 });
    await page.unroute(`**/${widgetChunk}`);
    await page.unroute(`**/${animChunk}`);
    await ctx.setOffline(true);
    await ctx.setOffline(false);
    await page.locator('figure[data-anim-player="E6RatioSameTaste"]').waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
    const left = await page.locator("main [data-fail]").count();
    if (left) notes.push(`안내가 ${left}곳에 남음`);
    await ctx.close();
  });

  await check("퍼즐 위젯이 안 나와도 힌트를 열고 풀이까지 볼 수 있다", async (notes) => {
    const { ctx, page } = await open("/concept/e6-ratio/", block(widgetChunk));
    await page.locator("#ch-title").waitFor({ timeout: 20000 });
    const challenges = page.locator("#ch-title").locator("xpath=..").locator("ul > li");
    const card = challenges.filter({ hasText: "16컵짜리 큰 통" });
    await card.locator("> button").click();
    await card.locator("[data-fail]").waitFor({ timeout: 10000 });
    await card.getByRole("button", { name: /힌트 보기/ }).click();
    await card.getByRole("button", { name: /힌트 하나 더/ }).click();
    const reveal = card.getByRole("button", { name: "풀이 같이 보기" });
    if (!(await reveal.isVisible())) notes.push("'풀이 같이 보기'가 없음");
    else {
      await reveal.click();
      await card.locator("[data-revealed]").waitFor({ timeout: 5000 });
    }
    await ctx.close();
  });

  await check("실험실은 못 받은 위젯이 있으면 몇 개인지 알리고, 다시 받는다", async (notes) => {
    const { ctx, page } = await open("/lab/", block(widgetChunk));
    const note = page.locator("main [data-fail]");
    await note.waitFor({ timeout: 30000 });
    if (!/위젯 1개를 불러오지 못했어요/.test(await note.innerText())) notes.push(`안내가 다름: ${await note.innerText()}`);
    await page.unroute(`**/${widgetChunk}`);
    await note.getByRole("button", { name: "다시 시도" }).click();
    await note.waitFor({ state: "detached", timeout: 20000 });
    await page.locator("#lab-q").fill("원액");
    await page.getByRole("region", { name: "찾은 위젯" }).locator("li").first().waitFor({ timeout: 5000 });
    await ctx.close();
  });
}
