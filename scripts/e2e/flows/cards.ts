// 도감·홈·지도의 카드: 카드를 많이 모아도 가벼운가
// - 카드를 그리려고 레슨 파일을 받지 않는다(한 장 정리는 빌드 전에 뽑은 색인에서 읽는다)
// - 도감을 끝까지 훑어도 지나간 그림이 쌓이지 않고, 돌아오면 다시 보이며 자리·초점·카드 이름은 그대로다
// - #<개념 id> 주소, 카드 크게 보기
import { READY_IDS } from "../../../src/content/lessons/registry.gen";
import { LESSON_SUMMARIES } from "../../../src/content/lessons/summaries.gen";
import { BASE, collectErrors, newContext, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import type { FlowEnv } from "./env";

/** 묶인 레슨 모듈은 `conceptId:"…",hook:` 으로 시작한다(색인·개념 그래프에는 없는 꼴) */
const LESSON_CODE = /conceptId:"[a-z0-9-]+",hook:/;

/** 레슨 모듈이 담긴 조각을 받으면 주소를 모은다. done()은 받던 것을 마저 읽고 돌려준다 */
function watchLessonChunks(page: Page) {
  const reading: Promise<void>[] = [];
  const hits: string[] = [];
  page.on("response", (r: { url: () => string; text: () => Promise<string> }) => {
    if (!r.url().endsWith(".js")) return;
    reading.push(
      r.text().then(
        (body) => void (LESSON_CODE.test(body) && hits.push(r.url().split("/").pop()!)),
        () => {},
      ),
    );
  });
  return async () => {
    await Promise.all(reading);
    return hits;
  };
}

async function open({ browser, origin, errors }: FlowEnv, path: string) {
  const { context } = await newContext(browser, { width: 390 });
  const now = new Date().toISOString();
  const concepts = Object.fromEntries(
    READY_IDS.map((id) => [id, { stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered: true, firstVisited: now, lastVisited: now }]),
  );
  await context.addInitScript(
    (p: string) => localStorage.setItem("mathwell:progress:e2e", p),
    JSON.stringify({ state: { version: 1, concepts, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 }, version: 1 }),
  );
  const page = await context.newPage();
  collectErrors(page, errors);
  const lessons = watchLessonChunks(page);
  await page.goto(`${origin}${BASE}${path}`);
  return { context, page, lessons };
}

const art = (id: string) => `#${id} svg[data-anim-still]`;
const domCount = (page: Page) => page.evaluate(() => document.querySelectorAll("*").length);
const height = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight);

async function scrollThrough(page: Page) {
  for (let y = 0; y < (await height(page)); y += 700) {
    await page.evaluate((top: number) => window.scrollTo(0, top), y);
    await page.waitForTimeout(100);
  }
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
}

export default async function cards(env: FlowEnv) {
  const { check } = env;
  const first = READY_IDS.includes("e6-ratio") ? "e6-ratio" : READY_IDS[0];

  await check("많이 모은 도감을 끝까지 훑어도 레슨 파일을 받지 않고, 지나간 그림은 쌓이지 않는다", async (notes) => {
    // 가려내는 식이 낡지 않았는지: 레슨 화면에서는 잡혀야 한다
    const probe = await open(env, `/concept/${first}/`);
    await settle(probe.page);
    if (!(await probe.lessons()).length) notes.push("레슨 화면에서 레슨 조각을 알아보지 못함(가려내는 식을 고쳐야 해요)");
    await probe.context.close();

    const { context, page, lessons } = await open(env, "/cards/");
    const top = page.locator("[data-dex-open]").first();
    const topId = (await top.getAttribute("data-dex-open"))!;
    await page.waitForSelector(art(topId));
    await top.focus();
    const before = await height(page);
    await scrollThrough(page);

    const dom = await domCount(page);
    if (dom > 8000) notes.push(`끝까지 훑은 뒤 DOM ${dom}개(8,000개 넘음)`);
    if (await page.locator(art(topId)).count()) notes.push("멀어진 첫 카드의 그림이 그대로 남아 있음");
    if (Math.abs((await height(page)) - before) > 2) notes.push(`훑는 동안 화면 높이가 ${before} → ${await height(page)}로 바뀜`);
    const titles = await page.locator("[data-dex-slot] p.line-clamp-2").count();
    if (titles !== READY_IDS.length) notes.push(`카드 이름 글이 ${titles}개(${READY_IDS.length}개여야 함)`);
    const focused = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.dexOpen ?? "");
    if (focused !== topId) notes.push("훑고 나니 골라 둔 카드의 초점이 사라짐");

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForSelector(art(topId), { timeout: 3000 }).catch(() => notes.push("위로 돌아와도 첫 카드 그림이 다시 안 보임"));
    const got = await lessons();
    if (got.length) notes.push(`도감이 레슨 조각 ${got.length}개를 받음`);
    await context.close();
  });

  await check("도감의 #개념 주소가 그 카드로 가고, 누르면 한 줄 정리와 식이 보인다", async (notes) => {
    const id = "m2-pythagorean";
    const { context, page, lessons } = await open(env, `/cards/#${id}`);
    await page.waitForSelector(art(id), { timeout: 15000 });
    await page.waitForTimeout(300);
    const box = await page.locator(`#${id}`).boundingBox();
    if (!box || box.y < 0 || box.y + box.height > 844) notes.push(`카드가 화면 안에 없음(y=${box && Math.round(box.y)})`);

    await page.locator(`[data-dex-open="${id}"]`).click();
    const card = page.locator(`dialog [data-summary-card="${id}"]`);
    await card.waitFor({ timeout: 10000 });
    const summary = LESSON_SUMMARIES[id]!;
    // 수식을 뺀 가장 긴 글 토막이 보이면 그 레슨의 한 줄 정리다
    const piece = summary.line.split(/\$[^$]*\$|\*+/).sort((a, b) => b.length - a.length)[0].trim();
    if (!(await card.innerText()).includes(piece)) notes.push(`크게 본 카드에 한 줄 정리가 없음("${piece}")`);
    if (summary.tex && !(await card.locator(".katex").count())) notes.push("크게 본 카드에 식이 없음");
    const got = await lessons();
    if (got.length) notes.push(`카드를 크게 볼 때 레슨 조각 ${got.length}개를 받음`);
    await context.close();
  });

  await check("홈과 지도의 작은 카드는 레슨 파일 없이 그림이 보인다", async (notes) => {
    for (const [name, path] of [
      ["홈", "/"],
      ["지도", "/map/?c=m2-pythagorean"],
    ]) {
      const { context, page, lessons } = await open(env, path);
      await page
        .locator('[data-summary-card][data-variant="mini"] svg[data-anim-still]')
        .first()
        .waitFor({ state: "attached", timeout: 15000 })
        .catch(() => notes.push(`${name}: 작은 카드 그림이 안 보임`));
      await page.waitForLoadState("networkidle");
      const got = await lessons();
      if (got.length) notes.push(`${name}: 레슨 조각 ${got.length}개를 받음`);
      await context.close();
    }
  });
}
