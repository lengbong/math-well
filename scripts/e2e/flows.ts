// 화면 흐름 점검: `npm run e2e:flows` (먼저 `NEXT_PUBLIC_BASE_PATH=/math-well npm run build`)
//
// 레슨 e2e(`npm run e2e`)는 프로필을 심고 레슨 페이지만 본다. 여기서는 그 밖의 흐름을 학생처럼 걸어 본다.
// - 첫 방문(저장소가 빈) 등록 화면이 좁은 휴대폰(320·360·390px)에서 옆으로 넘치지 않는가
// - 지도에서 개념을 누른 뒤의 주소가 배포 하위 경로 안에 있어 새로 고쳐도 열리는가
// - 막힌 문제: 힌트를 다 보고 또 틀리면 "풀이 같이 보기"가 열리고, 열면 풀이가 보이며 맞힌 것으로 세지 않는가
// - 분수가 답인 문제에 소수·퍼센트로 어림해 쓰면 "거의 맞아요"라고 하는가
// - 마지막 단계를 마치면 마무리로 데려가고, 익히는 순간 화면 위에 익힘 알림이 뜨는가
// - 튜터가 연결되지 않은 빌드에서 튜터로 가는 단추·링크가 없는가
//
// 옵션: --port=3147  --headed
import { lessonLoaders } from "../../src/content/lessons/registry.gen";
import type { Lesson, Question } from "../../src/content/types";
import { BASE, collectErrors, newBrowser, newContext, parseArgs, settle, startServer } from "./lib.mjs";
import type { Page } from "./recipes";

type NumQ = Extract<Question, { kind: "numeric" }>;
const args = parseArgs() as Record<string, string | boolean | undefined>;
const tutorBuilt = !!process.env.NEXT_PUBLIC_TUTOR_URL;

const results: { name: string; notes: string[] }[] = [];
async function check(name: string, run: (notes: string[]) => Promise<void>) {
  const notes: string[] = [];
  try {
    await run(notes);
  } catch (e) {
    notes.push(`멈춤: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  }
  results.push({ name, notes });
  console.log(`${notes.length ? "✗" : "✓"} ${name}`);
  for (const n of notes) console.log(`    ${n}`);
}

const load = async (id: string) => (await lessonLoaders[id]()).default as Lesson;

/** e2e 프로필(lib.mjs profileSeed)의 기록 칸에 넣을 값 */
function progressSeed(concepts: Record<string, { stepsDone?: string[]; challengesDone?: string[] }>) {
  const now = new Date().toISOString();
  const full = Object.fromEntries(
    Object.entries(concepts).map(([id, c]) => [
      id,
      { stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered: false, firstVisited: now, lastVisited: now, ...c },
    ]),
  );
  return JSON.stringify({ state: { version: 1, concepts: full, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 }, version: 1 });
}

async function openChallenge(page: Page, i: number) {
  const ch = page.locator("#ch-title").locator("xpath=..");
  await ch.locator("ul > li > button").nth(i).click();
  await settle(page);
  return ch.locator("ul > li").nth(i);
}

async function typeAnswer(page: Page, card: ReturnType<Page["locator"]>, text: string) {
  const input = card.getByRole("textbox", { name: "답" });
  await input.fill(text);
  await input.press("Enter");
  await page.waitForTimeout(150);
}

/** 문서가 화면보다 넓어 옆으로 밀리는지(px) */
const overflowX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function main() {
  const { server, origin } = await startServer(args.port);
  const { browser, context } = await newBrowser({ ...args, width: 390 });
  await context.close();
  const errors: string[] = [];

  /* ── 첫 방문 등록 화면 ── */
  await check("첫 방문 등록 화면이 좁은 폭에서 넘치지 않고, 등록하면 홈이 열린다", async (notes) => {
    for (const width of [320, 360, 390]) {
      // 프로필을 심지 않은 빈 저장소
      const ctx = await browser.newContext({ viewport: { width, height: 760 }, hasTouch: true, locale: "ko-KR", reducedMotion: "reduce" });
      const page = await ctx.newPage();
      collectErrors(page, errors);
      await page.goto(`${origin}${BASE}/`);
      await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 20000 });
      const over = await overflowX(page);
      if (over > 0) notes.push(`${width}px: 문서가 ${over}px 옆으로 넘침`);
      const sticks = await page.evaluate(() => {
        const input = document.querySelector("main input:not([type])") as HTMLElement | null;
        const card = input?.closest(".rounded-card") as HTMLElement | null;
        if (!input || !card) return "이름 칸을 찾지 못함";
        const a = input.getBoundingClientRect();
        const b = card.getBoundingClientRect();
        return a.right > b.right + 0.5 ? `이름 칸이 카드 밖으로 ${Math.round(a.right - b.right)}px` : "";
      });
      if (sticks) notes.push(`${width}px: ${sticks}`);
      if (width === 390) {
        await page.getByRole("textbox").first().fill("하늘");
        await page.getByRole("button", { name: "시작하기" }).click();
        await page.getByRole("link", { name: /첫 우물|시작|파/ }).first().waitFor({ timeout: 15000 });
        const body = await page.locator("main").innerText();
        if (!tutorBuilt && body.includes("AI 튜터가 기다려요")) notes.push("튜터가 연결되지 않았는데 홈이 'AI 튜터가 기다려요'라고 함");
      }
      await ctx.close();
    }
  });

  const { context: ctx } = await newContext(browser, { width: 390 });
  const page = await ctx.newPage();
  collectErrors(page, errors);

  /* ── 지도 주소 ── */
  await check("지도에서 개념을 누른 주소가 하위 경로 안에 있어 새로 고쳐도 열린다", async (notes) => {
    await page.goto(`${origin}${BASE}/map/`);
    await page.locator('[aria-label^="비와 비율,"]').first().click();
    await page.waitForTimeout(300);
    const url = new URL(page.url());
    if (!url.pathname.startsWith(`${BASE}/map`)) notes.push(`주소가 하위 경로 밖으로 바뀜: ${url.pathname}${url.search}`);
    if (url.searchParams.get("c") !== "e6-ratio") notes.push(`주소에 ?c=e6-ratio가 없음: ${url.search}`);
    const res = await page.reload();
    if (!res || res.status() !== 200) notes.push(`새로 고치니 HTTP ${res?.status()}`);
    await page.getByRole("link", { name: /배우러 가기/ }).first().waitFor({ timeout: 10000 });
  });

  /* ── 막힌 문제: 풀이 같이 보기 ── */
  const ratio = await load("e6-ratio");
  await check("힌트를 다 보고 또 틀리면 '풀이 같이 보기'가 열리고, 열면 풀이가 보이며 맞힌 것으로 세지 않는다", async (notes) => {
    const i = ratio.challenges.findIndex((c) => c.question.kind === "numeric" && (c.question.hints?.length ?? 0) >= 1);
    if (i < 0) return void notes.push("e6-ratio에 힌트가 있는 수 입력 도전 과제가 없음");
    const q = ratio.challenges[i].question as NumQ;
    await page.goto(`${origin}${BASE}/concept/e6-ratio/`);
    await page.waitForSelector("#ch-title", { timeout: 20000 });
    await settle(page);
    const card = await openChallenge(page, i);
    const reveal = card.getByRole("button", { name: "풀이 같이 보기" });
    await typeAnswer(page, card, String(q.answer + 7));
    if (await reveal.count()) notes.push("힌트를 열기 전에 '풀이 같이 보기'가 나옴");
    const said = await card.innerText();
    if (said.includes("나누는지")) notes.push("틀렸을 때 문제와 상관없는 '나누는지' 말이 나옴");
    for (let n = 0; n < 5; n++) {
      const more = card.getByRole("button", { name: /^힌트 (보기|하나 더)/ });
      if (!(await more.count())) break;
      await more.first().click();
      await page.waitForTimeout(80);
    }
    if (await reveal.count()) notes.push("힌트를 다 열기만 했는데(다시 틀리기 전) '풀이 같이 보기'가 나옴");
    await typeAnswer(page, card, String(q.answer + 9));
    if (!(await reveal.count())) return void notes.push("힌트를 다 보고 또 틀렸는데 '풀이 같이 보기'가 없음");
    await reveal.click();
    await card.getByText("같이 보는 풀이").waitFor({ timeout: 3000 });
    if (!(await card.getByText("풀이를 봤어요").count())) notes.push("'풀이를 봤어요' 표시가 없음");
    if (!(await card.getByRole("textbox", { name: "답" }).isDisabled())) notes.push("풀이를 연 뒤에도 답을 쓸 수 있음");
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("mathwell:progress:e2e") ?? "null"));
    const c = saved?.state?.concepts?.["e6-ratio"];
    if (c?.challengesDone?.includes(ratio.challenges[i].id)) notes.push("풀이를 본 문제가 푼 도전 과제로 기록됨");
    if (c?.qs?.[`c:${ratio.challenges[i].id}`]?.note !== 1) notes.push("풀이를 본 문제가 오답 노트에 들어가지 않음");
  });

  /* ── 어림한 값 ── */
  await check("분수가 답인 문제에 소수·퍼센트로 어림해 쓰면 '거의 맞아요'", async (notes) => {
    const cond = await load("h2-conditional-probability");
    const i = cond.challenges.findIndex((c) => c.id === "test-positive");
    if (i < 0) return void notes.push("h2-conditional-probability에 test-positive가 없음");
    await page.goto(`${origin}${BASE}/concept/h2-conditional-probability/`);
    await page.waitForSelector("#ch-title", { timeout: 20000 });
    await settle(page);
    const card = await openChallenge(page, i);
    for (const typed of ["0.27", "27%"]) {
      await typeAnswer(page, card, typed);
      if (!(await card.getByText(/거의 맞아요/).count())) notes.push(`"${typed}"에 '거의 맞아요'가 없음`);
    }
    await typeAnswer(page, card, "18/67");
    if (!(await card.getByText("맞았어요", { exact: true }).count())) notes.push(`"18/67"을 맞았다고 하지 않음`);
  });

  /* ── 마지막 단계 → 마무리, 익힘 알림 ── */
  await check("마지막 단계를 마치면 마무리로 가고, 익히는 순간 화면 위에 익힘 알림이 뜬다", async (notes) => {
    const need = Math.ceil(ratio.challenges.length / 2);
    const target = ratio.challenges.findIndex((c) => c.question.kind === "numeric");
    const others = ratio.challenges.filter((_, k) => k !== target).slice(0, need - 1);
    const { context: c2 } = await newContext(browser, { width: 390 });
    await c2.addInitScript(
      (s: string) => {
        if (!localStorage.getItem("mathwell:progress:e2e")) localStorage.setItem("mathwell:progress:e2e", s);
      },
      progressSeed({ "e6-ratio": { stepsDone: ratio.steps.slice(0, -1).map((s) => s.id), challengesDone: others.map((c) => c.id) } }),
    );
    const p2 = await c2.newPage();
    collectErrors(p2, errors);
    await p2.goto(`${origin}${BASE}/concept/e6-ratio/`);
    await p2.waitForSelector("#steps-title", { timeout: 20000 });
    await settle(p2);
    await p2.getByRole("button", { name: /단계 모두 마치기/ }).click();
    await p2.waitForTimeout(1200);
    const top = await p2.evaluate(() => document.getElementById("wrap-title")?.getBoundingClientRect().top ?? null);
    if (top === null) notes.push("마무리 제목이 없음");
    else if (top < 0 || top > 844 * 0.5) notes.push(`마지막 단계를 마쳤는데 마무리 제목이 화면 위쪽에 오지 않음(top ${Math.round(top)}px)`);

    const q = ratio.challenges[target].question as NumQ;
    const card = await openChallenge(p2, target);
    await typeAnswer(p2, card, String(Math.round(q.answer * 1e6) / 1e6) + (q.unit && !q.unit.includes("π") ? q.unit : ""));
    const toast = p2.locator("[data-mastery-toast]");
    try {
      await toast.getByText("개념을 익혔어요", { exact: false }).waitFor({ timeout: 3000 });
    } catch {
      notes.push("익혔는데 화면 위 익힘 알림이 뜨지 않음");
    }
    if (await toast.count()) {
      const box = await toast.locator(".rounded-card").first().boundingBox();
      if (!box || box.y < 0 || box.y + box.height > 844) notes.push("익힘 알림이 화면 안에 다 들어오지 않음");
      const lvlToasts = await p2.getByText("레벨이 올랐어요", { exact: true }).count();
      if (lvlToasts) notes.push("레벨 알림이 익힘 알림과 따로 겹쳐 뜸");
      if (!(await toast.getByRole("link", { name: /다음:|지도 보기/ }).count())) notes.push("익힘 알림에 다음 개념 단추가 없음");
      await toast.getByRole("link", { name: "도감 보기" }).click();
      await p2.waitForURL(/\/cards\/#e6-ratio$/, { timeout: 10000 }).catch(() => notes.push(`도감 보기가 /cards/#e6-ratio로 가지 않음: ${p2.url()}`));
    }
    await c2.close();
  });

  /* ── 튜터 ── */
  await check("튜터가 연결되지 않은 빌드에서는 튜터로 가는 단추·링크가 없다", async (notes) => {
    if (tutorBuilt) return; // 중계 주소를 넣은 빌드면 단추가 있어야 맞다
    await page.goto(`${origin}${BASE}/concept/e6-ratio/`);
    await page.waitForSelector("#whys-title", { timeout: 20000 });
    await settle(page);
    if (await page.getByRole("button", { name: "튜터에게 묻기" }).count()) notes.push("떠 있는 '튜터에게 묻기' 단추가 있음");
    const why = page.locator("#whys-title").locator("xpath=..").locator("li > button").first();
    await why.click();
    await page.waitForTimeout(200);
    if (await page.getByText(/튜터에게 묻기/).count()) notes.push("왜? 나무에 '튜터에게 묻기'가 있음");
  });

  await ctx.close();
  await browser.close();
  server.close();
  if (errors.length) results.push({ name: "콘솔·네트워크 오류", notes: [...new Set(errors)] });
  const bad = results.filter((r) => r.notes.length);
  if (errors.length) for (const e of new Set(errors)) console.log(`    오류: ${e}`);
  console.log(`\n흐름 ${results.length}개 중 ${bad.length}개에 문제`);
  process.exit(bad.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
