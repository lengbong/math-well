// 수 입력 문제(numeric) 정답 확인: `npm run e2e:numeric` (먼저 `NEXT_PUBLIC_BASE_PATH=/math-well npm run build`)
//
// 도전 과제의 numeric 문제마다 정답을 학생처럼 입력해("3/4", "1.5", 단위를 붙인 "35%"처럼) "맞았어요"가 뜨는지,
// 그리고 일부러 틀린 값(정답 + 1)에는 맞았다고 하지 않는지 확인한다. 정답 값 자체가 맞는지는 사람이 검토한다(docs/AUTHORING.md).
//
// 옵션: --only=e6-ratio,m1-*  --width=390  --port=3146  --headed
import { lessonLoaders } from "../../src/content/lessons/registry.gen";
import type { Lesson, Question } from "../../src/content/types";
import { BASE, collectErrors, newBrowser, newContext, parseArgs, settle, startServer } from "./lib.mjs";
import type { Page } from "./recipes";

type NumQ = Extract<Question, { kind: "numeric" }>;
const args = parseArgs() as Record<string, string | boolean | undefined>;
const want = typeof args.only === "string" ? args.only.split(",") : null;
const matchId = (id: string) => !want || want.some((w) => id === w || (w.endsWith("*") && id.startsWith(w.slice(0, -1))));

/** 학생이 쓸 법한 글: 정수·유한소수는 그대로, 아니면 분수(분모 1000 이하) */
function asTyped(x: number): string {
  const r = Math.round(x * 1e6) / 1e6;
  if (Math.abs(r - x) < 1e-9 && String(r).length <= 9) return String(r);
  for (let d = 2; d <= 1000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) return `${n}/${d}`;
  }
  return String(x);
}

async function answer(page: Page, card: ReturnType<Page["locator"]>, text: string) {
  const input = card.getByRole("textbox", { name: "답" });
  await input.fill(text);
  await input.press("Enter");
  await page.waitForTimeout(120);
}

async function main() {
  const { server, origin } = await startServer(args.port);
  const { browser, context, width } = await newBrowser(args);
  await context.close();
  let total = 0;
  const bad: string[] = [];
  for (const [id, load] of Object.entries(lessonLoaders).sort(([a], [b]) => a.localeCompare(b))) {
    if (!matchId(id)) continue;
    const lesson = (await load()).default as Lesson;
    const items = lesson.challenges.map((c, i) => ({ c, i })).filter(({ c }) => c.question.kind === "numeric");
    if (!items.length) continue;
    const { context: ctx } = await newContext(browser, args);
    const page = await ctx.newPage();
    const errors: string[] = [];
    collectErrors(page, errors);
    await page.goto(`${origin}${BASE}/concept/${id}/`);
    await page.waitForSelector("#ch-title", { timeout: 20000 });
    await settle(page);
    const ch = page.locator("#ch-title").locator("xpath=..");
    const notes: string[] = [];
    for (const { c, i } of items) {
      total++;
      const q = c.question as NumQ;
      await ch.locator("ul > li > button").nth(i).click();
      await settle(page);
      const card = ch.locator("ul > li").nth(i);
      // 틀린 값은 맞았다고 하지 않아야 한다
      await answer(page, card, asTyped(q.answer + 1 + (q.tolerance ?? 0)));
      if (await card.getByText("맞았어요", { exact: true }).count()) notes.push(`${c.id}: 틀린 값(${q.answer + 1})을 맞았다고 함`);
      // 정답(단위가 있으면 붙여서)
      const typed = asTyped(q.answer) + (q.unit && !q.unit.includes("π") ? q.unit : "");
      await answer(page, card, typed);
      try {
        await card.getByText("맞았어요", { exact: true }).first().waitFor({ timeout: 2000 });
      } catch {
        notes.push(`${c.id}: 정답 "${typed}"을 넣었는데 "맞았어요"가 뜨지 않음`);
      }
    }
    for (const e of errors) notes.push(`오류: ${e}`);
    console.log(`${notes.length ? "✗" : "✓"} ${id}  수 입력 ${items.length}개`);
    for (const n of notes) console.log(`    ${n}`);
    if (notes.length) bad.push(id);
    await ctx.close();
  }
  await browser.close();
  server.close();
  console.log(`\n수 입력 문제 ${total}개 · 레슨 ${bad.length}개에 문제 · 폭 ${width}px`);
  process.exit(bad.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
