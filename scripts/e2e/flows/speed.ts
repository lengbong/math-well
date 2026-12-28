// 느린 망에서도 빈 종이를 보지 않는가: `npm run e2e:flows -- --only=speed`
//
// - 레슨 주소의 HTML만 받아도(자바스크립트 없이) 제목·왜 배워요·도입 이야기·수식이 보이는가
// - 코드가 늦게 와도, 이 레슨을 하던 학생에게는 접힌 도입이, 처음 온 학생에게는 펼친 도입이 보이는가
// - 레슨 글을 못 받으면 [다시 시도]가 나오고, 누르거나 다시 연결되면 열리는가
// - 도입과 단계가 같은 위젯을 써도 '불러오는 중'에 멈추지 않는가
// - KaTeX가 늦게 와도 수식 자리에 원문(\frac, $)이 보이는 순간이 없는가
// - 기록이 있는 학생에게 홈의 첫 방문 화면이나 0일·0 XP가 번쩍이지 않는가
// - 공용 조각에 KaTeX가 없는가, 다음 화면 미리 받기가 첫 화면을 다 그린 뒤에 시작하는가
import { BASE, collectErrors, newContext, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import type { FlowEnv } from "./env";

const CHUNKS = "**/_next/static/chunks/**";
/** 조각 이름은 빌드마다 바뀌므로 내용으로 알아본다 */
const KATEX_MARK = "KaTeX parse error";
const lessonMark = (id: string) => `conceptId:"${id}"`;

/** 단계 하나를 마친 기록(이 레슨을 하던 학생) */
function progressOf(id: string, stepsDone: string[]) {
  const now = new Date();
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const at = now.toISOString();
  const c = { stepsDone, checksDone: [], challengesDone: [], whysOpened: [], mastered: false, firstVisited: at, lastVisited: at };
  return JSON.stringify({ state: { version: 1, concepts: { [id]: c }, xp: 120, days: { [day]: 120 }, widgetsTried: [], tutorAsks: 0 }, version: 1 });
}

const seedProgress = (page: Page, value: string) =>
  page.addInitScript((v: string) => {
    if (!localStorage.getItem("mathwell:progress:e2e")) localStorage.setItem("mathwell:progress:e2e", v);
  }, value);

/** 내용에 mark가 든 조각만 골라 on()에 맡긴다(true면 못 받은 것으로 한다) */
async function watchChunk(page: Page, mark: string, on: () => boolean | Promise<boolean>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Playwright는 전역 설치라 타입이 없다
  await page.route(CHUNKS, async (route: any) => {
    const res = await route.fetch();
    const body = await res.text();
    if (body.includes(mark) && (await on())) return route.abort("connectionreset");
    return route.fulfill({ response: res, body });
  });
}

/** 화면이 바뀔 때마다 글을 훑어 정규식에 걸린 것을 window.__seen에 모은다(수식 안의 숨은 원문은 뺀다) */
const watchText = (page: Page, pattern: string) =>
  page.addInitScript((src: string) => {
    const re = new RegExp(src);
    const seen: string[] = [];
    (window as unknown as { __seen: string[] }).__seen = seen;
    // (이름 붙인 함수를 두지 않는다 — tsx가 덧붙이는 __name은 페이지 안에 없다)
    new MutationObserver(() => {
      const main = document.getElementById("main");
      if (!main) return;
      const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const t = n.textContent ?? "";
        if (re.test(t) && !n.parentElement?.closest("annotation, script, style") && seen.length < 5) seen.push(t.trim().slice(0, 60));
      }
    }).observe(document, { childList: true, subtree: true, characterData: true });
  }, pattern);
const seenText = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);

export default async function speed({ browser, origin, check, errors }: FlowEnv) {
  const url = (path: string) => `${origin}${BASE}${path}`;

  await check("로그인해 둔 기기는 HTML만 받아도(코드가 오기 전에) 레슨의 제목·왜 배워요·도입 이야기가 보인다", async (notes) => {
    // 첫 그림 전 스크립트(HTML 안)는 돈다 — 로그인해 둔 기기인지 그것이 알아본다. 나머지 코드는 받지 못한다
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ko-KR" });
    const page = await ctx.newPage();
    await page.route(CHUNKS, (route: { request: () => { url: () => string }; abort: () => Promise<void>; continue: () => Promise<void> }) =>
      route.request().url().endsWith(".js") ? route.abort() : route.continue(),
    );
    for (const id of ["e6-ratio", "m3-quadratic-formula", "h2-sigma"]) {
      await page.goto(url(`/concept/${id}/`));
      const want: [string, ReturnType<Page["locator"]>][] = [
        ["제목", page.locator("main h1")],
        ["이걸 왜 배워요?", page.getByText("이걸 왜 배워요?")],
        ["도입 제목", page.locator("#hook-title")],
        ["도입 만화", page.getByRole("group", { name: "도입 만화" }).locator("svg").first()],
      ];
      for (const [name, el] of want) if (!(await el.isVisible())) notes.push(`${id}: ${name}이(가) 보이지 않음`);
      const body = await page.locator("main").innerText();
      if (/\$|\\[a-z]+\{/.test(body)) notes.push(`${id}: 수식 원문이 보임`);
    }
    // 다른 화면도 빈 종이가 아니다(뼈대라도 있다)
    for (const path of ["/", "/map/", "/cards/", "/me/", "/review/", "/lab/"]) {
      await page.goto(url(path));
      const box = await page.locator("#main main > *").last().boundingBox();
      const parts = await page.locator("#main main *").count();
      if (!box || box.height < 100 || parts < 5) notes.push(`${path}: 거의 빈 화면(요소 ${parts}개)`);
    }
    await ctx.close();
  });

  await check("코드가 오기 전에도 하던 학생은 접힌 도입, 처음 온 학생은 펼친 도입을 본다", async (notes) => {
    for (const began of [true, false]) {
      const { context } = await newContext(browser, { width: 390 });
      const page = await context.newPage();
      if (began) await seedProgress(page, progressOf("e6-ratio", ["compare-two-ways"]));
      await page.route(CHUNKS, (route: { request: () => { url: () => string }; abort: () => Promise<void>; continue: () => Promise<void> }) =>
        route.request().url().endsWith(".js") ? route.abort() : route.continue(),
      );
      await page.goto(url("/concept/e6-ratio/"));
      const comic = await page.getByRole("group", { name: "도입 만화" }).isVisible();
      const folded = await page.getByRole("button", { name: "다시 보기" }).isVisible();
      if (comic === began || folded !== began) notes.push(`${began ? "하던" : "처음 온"} 학생: 만화 ${comic}, 접힌 줄 ${folded}`);
      await context.close();
    }
  });

  await check("레슨 글을 못 받으면 [다시 시도]로 열고, 다시 연결되면 저절로 열린다", async (notes) => {
    const id = "e6-proportion";
    // 레슨 글이든 KaTeX든, 하나라도 못 받으면 같은 안내가 나온다
    for (const [mark, how] of [[lessonMark(id), "단추"], [lessonMark(id), "연결"], [KATEX_MARK, "단추"]]) {
      const { context } = await newContext(browser, { width: 390 });
      const page = await context.newPage();
      let blocked = true;
      let tries = 0;
      await watchChunk(page, mark, () => (tries++, blocked));
      await page.goto(url(`/concept/${id}/`));
      await page.getByText("레슨을 불러오지 못했어요").waitFor({ timeout: 15000 });
      if (!(await page.locator("main h1").isVisible())) notes.push("실패했을 때 제목이 사라짐");
      if (!(await page.getByRole("group", { name: "도입 만화" }).isVisible())) notes.push("실패했을 때 도입이 사라짐");
      const button = page.getByRole("button", { name: "다시 시도" });
      const box = await button.boundingBox();
      if (!box || box.height < 44) notes.push(`[다시 시도] 단추 높이 ${box?.height ?? "없음"}`);
      // 아직 막힌 채로 눌러도 안내가 다시 나온다
      const before = tries;
      await button.click();
      await page.getByText("레슨을 불러오지 못했어요").waitFor({ timeout: 15000 });
      if (tries <= before) notes.push("눌러도 다시 받지 않음");
      blocked = false;
      if (how === "단추") await button.click();
      else await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await page.locator("#steps-title").waitFor({ timeout: 15000 });
      if (await page.getByText("레슨을 불러오지 못했어요").count()) notes.push("열렸는데 안내가 남아 있음");
      await context.close();
    }
  });

  await check("도입과 단계가 같은 위젯을 써도 '불러오는 중'에 멈추지 않는다", async (notes) => {
    // 레슨 글과 도입 위젯이 거의 함께 올 때만 어긋나던 문제라 여러 번 열어 본다
    let stuck = 0;
    for (let i = 0; i < 10; i++) {
      const { context } = await newContext(browser, { width: 390 });
      const page = await context.newPage();
      collectErrors(page, errors);
      await page.goto(url("/concept/e6-ratio/"));
      await page
        .waitForFunction(() => document.querySelector("#steps-title") && !document.querySelector('main [aria-label="불러오는 중"]'), null, { timeout: 5000 })
        .catch(() => stuck++);
      await context.close();
    }
    if (stuck) notes.push(`10번 가운데 ${stuck}번 멈춤`);
  });

  await check("KaTeX가 늦게 와도 수식 원문이 보이지 않고, 받은 뒤에는 모두 그려진다", async (notes) => {
    const id = "m3-quadratic-formula";
    for (const from of ["주소", "지도"]) {
      const { context } = await newContext(browser, { width: 390 });
      const page = await context.newPage();
      collectErrors(page, errors);
      await watchText(page, "\\$|\\\\(d?frac|sqrt|times|pm|ge|le)\\b");
      await watchChunk(page, KATEX_MARK, async () => {
        await page.waitForTimeout(1500);
        return false;
      });
      if (from === "주소") await page.goto(url(`/concept/${id}/`));
      else {
        await page.goto(url(`/map/?c=${id}`));
        await page.locator(`a[href*="/concept/${id}"]`).first().click();
      }
      await page.locator("#hook-title").waitFor({ timeout: 15000 });
      // 처음부터 레슨 주소로 왔으면 HTML에 그려 온 식이 KaTeX를 기다리는 동안에도 남아 있다
      if (from === "주소" && !(await page.locator("section[aria-labelledby='hook-title'] .katex").count())) notes.push("HTML의 수식이 사라짐");
      await page.locator("#steps-title").waitFor({ timeout: 15000 });
      await settle(page);
      const raw = await seenText(page);
      if (raw.length) notes.push(`${from}: 원문이 보임 — ${raw.join(" / ")}`);
      if (!(await page.locator("main .katex").count())) notes.push(`${from}: 그려진 수식이 없음`);
      await context.close();
    }
  });

  await check("파고들어 온 길이 나타날 때 레슨이 아래로 밀리지 않는다", async (notes) => {
    // 손가락 화면(두 줄, 누름 대상이 크다)과 마우스 화면(한 줄)
    for (const width of [390, 1280]) {
      const { context } = await newContext(browser, { width });
      const page = await context.newPage();
      collectErrors(page, errors);
      let release = () => {};
      const gate = new Promise<void>((r) => (release = r));
      await page.route(CHUNKS, async (route: { request: () => { url: () => string }; continue: () => Promise<void> }) => {
        if (route.request().url().endsWith(".js")) await gate;
        await route.continue();
      });
      // 코드가 오기 전 제목의 자리와 다 온 뒤의 자리를 견준다
      await page.goto(url("/concept/e6-ratio/?from=e6-proportion"), { waitUntil: "domcontentloaded" });
      const top = async () => (await page.locator("main h1").boundingBox())?.y ?? -1;
      const early = await top();
      release();
      await page.getByRole("navigation", { name: "지나온 길" }).waitFor({ timeout: 15000 });
      await settle(page);
      const late = await top();
      if (Math.abs(late - early) > 6) notes.push(`${width}px 화면: 제목이 ${Math.round(early)}px에서 ${Math.round(late)}px로 밀림`);
      const back = await page.getByRole("link", { name: /로 돌아가기/ }).getAttribute("href");
      if (!back?.includes("/concept/e6-proportion")) notes.push(`돌아가기 주소가 ${back}`);
      await context.close();
    }
  });

  await check("기록이 있는 학생에게 홈의 첫 방문 화면이나 0이 번쩍이지 않는다", async (notes) => {
    const { context } = await newContext(browser, { width: 390 });
    const page = await context.newPage();
    collectErrors(page, errors);
    await seedProgress(page, progressOf("e6-ratio", ["compare-two-ways"]));
    await watchText(page, "길잡이 파고예요|파고들어요|^0 ?(일|XP)$");
    for (const path of ["/", "/me/"]) {
      await page.goto(url(path));
      await page.getByText(path === "/" ? "다시 만나서 반가워요" : "120 XP").first().waitFor({ timeout: 15000 });
      const seen = await seenText(page);
      if (seen.length) notes.push(`${path}: ${seen.join(" / ")}`);
    }
    await context.close();
  });

  await check("모든 화면이 함께 받는 조각에 KaTeX가 없다", async (notes) => {
    for (const path of ["/", "/map/", "/lab/", "/me/", "/concept/e6-ratio/"]) {
      const html = await (await fetch(url(path))).text();
      const files = [...new Set([...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]))];
      if (files.length < 5) notes.push(`${path}: 조각을 ${files.length}개밖에 못 찾음`);
      for (const f of files) if ((await (await fetch(origin + f)).text()).includes(KATEX_MARK)) notes.push(`${path}: ${f}`);
    }
  });

  await check("다음 화면은 이 화면을 다 그린 뒤에, 또는 손이 닿은 링크만 미리 받는다", async (notes) => {
    const { context } = await newContext(browser, { width: 1280 });
    const page = await context.newPage();
    const ahead: string[] = [];
    page.on("request", (r: { url: () => string }) => {
      if (/__next\.|_rsc=/.test(r.url())) ahead.push(r.url());
    });
    await page.goto(url("/concept/e6-ratio/"));
    await page.locator("#steps-title").waitFor({ timeout: 15000 });
    await settle(page);
    if (ahead.length) notes.push(`레슨이 열리기 전에 미리 받음: ${ahead.length}건`);
    await page.locator('header a[href$="/lab/"], header a[href$="/lab"]').first().hover();
    await page.waitForTimeout(400);
    if (!ahead.some((u) => u.includes("/lab/"))) notes.push("마우스를 올려도 그 화면을 미리 받지 않음");
    if (ahead.some((u) => u.includes("/map/"))) notes.push("손대지 않은 화면까지 미리 받음");
    await page.waitForTimeout(3000);
    if (!ahead.some((u) => u.includes("/map/"))) notes.push("잠잠해진 뒤에도 보이는 링크를 미리 받지 않음");
    await context.close();
  });
}
