// 오답 노트에 들어가는 문제: `npm run e2e:flows -- --only=note`
//
// - 레슨에서 한 번 틀리고 바로 맞힌 문제는 노트에 없고, 두 번 틀리고 맞힌 문제와 틀린 채 둔 문제는 있는가
// - 복습에서 "오답 노트에 담아 둘게요"라는 말과 결과의 문제 수가 실제 노트와 맞는가
// - 전부터 노트에 있던 문제는 한 번 틀리고 맞혀도 남는가
import { lessonLoaders } from "../../../src/content/lessons/registry.gen";
import type { Lesson } from "../../../src/content/types";
import type { QuestionStat } from "../../../src/lib/progress/store";
import { findQuestion } from "../../../src/lib/review/questions";
import { BASE, collectErrors, newContext, settle } from "../lib.mjs";
import type { Locator, Page } from "../recipes";
import { overflowX, type FlowEnv } from "./env";

const LESSON = "e6-ratio";
/** 답을 고르거나 쓰는 도전 과제(퍼즐은 틀리는 일이 없다) */
const [FIRST, SECOND, THIRD, FOURTH] = ["find-base", "puppy-rate", "discount", "which-stronger"].map((id) => `c:${id}`);

/** 기록 칸에 넣을 값: 이 개념을 익혔고 오늘이 복습일이다 */
function seed(qs: Record<string, QuestionStat>) {
  const at = "2026-01-02T03:00:00.000Z";
  const concept = {
    stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered: true, firstVisited: at, lastVisited: at,
    qs, review: { stage: 2, due: "2026-01-03" },
  };
  return JSON.stringify({ state: { version: 1, concepts: { [LESSON]: concept }, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 }, version: 1 });
}

export default async function note({ browser, origin, check, errors }: FlowEnv) {
  const url = (path: string) => `${origin}${BASE}/${path}`;
  const lesson = (await lessonLoaders[LESSON]()).default as Lesson;
  const question = (key: string) => findQuestion(lesson, key)!.question;

  const start = async (progress?: string) => {
    const { context } = await newContext(browser, { width: 390 });
    if (progress)
      await context.addInitScript((v: string) => {
        if (!localStorage.getItem("mathwell:progress:e2e")) localStorage.setItem("mathwell:progress:e2e", v);
      }, progress);
    const page: Page = await context.newPage();
    collectErrors(page, errors);
    return { context, page };
  };
  const go = async (page: Page, path: string) => {
    await page.goto(url(path));
    await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 20000 });
    await settle(page);
  };

  /** card 안의 문제에 답한다. wrong번 틀린 뒤 맞힌다(solve가 false면 틀리기만) */
  const answer = async (card: Locator, key: string, wrong: number, solve = true) => {
    const q = question(key);
    const give = async (value: number) => {
      if (q.kind === "choice") return card.getByRole("group").getByRole("button").nth(value).click();
      const input = card.getByRole("textbox", { name: "답" });
      await input.fill(String(value));
      await input.press("Enter");
    };
    if (q.kind === "puzzle") throw new Error(`${key}는 퍼즐이라 틀릴 수 없음`);
    const others = q.kind === "choice" ? q.choices.map((_, i) => i).filter((i) => i !== q.answer) : [q.answer + 7, q.answer + 9];
    for (let i = 0; i < wrong; i++) await give(others[i]);
    if (!solve) return;
    await give(q.answer);
    await card.getByText("맞았어요", { exact: true }).waitFor({ timeout: 3000 });
  };

  /** 레슨의 도전 과제를 펼친다 */
  const challenge = async (page: Page, key: string): Promise<Locator> => {
    const i = lesson.challenges.findIndex((c) => `c:${c.id}` === key);
    const card = page.locator("#ch-title").locator("xpath=..").locator("ul > li").nth(i);
    await card.locator("button").first().click();
    return card;
  };

  /** 오답 노트에 보이는 문제의 제목들 */
  const titles = async (page: Page): Promise<string[]> => {
    await go(page, "review/notes/");
    await page.getByText(/^남은 문제|오답 노트가 비어 있어요/).first().waitFor({ timeout: 10000 });
    return page.locator("main section ul > li > button > span:first-child").allInnerTexts();
  };
  const title = (key: string) => lesson.challenges.find((c) => `c:${c.id}` === key)!.title;
  const same = (got: string[], want: string[]) => got.length === want.length && want.every((k) => got.some((t) => t.includes(title(k))));

  await check("레슨에서 한 번 틀리고 바로 맞힌 문제는 오답 노트에 없고, 두 번 틀리고 맞힌 문제·틀린 채 둔 문제는 있다", async (notes) => {
    const { context, page } = await start();
    await go(page, `concept/${LESSON}/`);
    // 같은 오답을 두 번 눌러도 한 번 틀린 것이다(잘못 눌러 두 번 닿음)
    const first = await challenge(page, FIRST);
    await answer(first, FIRST, 1, false);
    await answer(first, FIRST, 1);
    let got = await titles(page);
    if (got.length) notes.push(`같은 오답을 두 번 누르고 바로 맞혔는데 노트에 있음: ${got.join(" / ")}`);

    await go(page, `concept/${LESSON}/`);
    await answer(await challenge(page, SECOND), SECOND, 2);
    await answer(await challenge(page, THIRD), THIRD, 1, false);
    got = await titles(page);
    if (!same(got, [SECOND, THIRD])) notes.push(`노트에 두 문제가 있어야 하는데: ${got.join(" / ") || "없음"}`);
    if ((await overflowX(page)) > 0) notes.push("오답 노트가 옆으로 넘침");

    // 틀린 채 둔 문제를 다시 만나면 전부터 있던 문제다: 한 번 틀리고 맞혀도 남는다
    await go(page, `concept/${LESSON}/`);
    await answer(await challenge(page, THIRD), THIRD, 1);
    got = await titles(page);
    if (!same(got, [SECOND, THIRD])) notes.push(`전부터 있던 문제를 한 번 틀리고 맞힌 뒤: ${got.join(" / ") || "없음"}`);
    await context.close();
  });

  /** 복습을 시작해 문제마다 정한 만큼 틀리고 맞힌다. 문제 아래에 뜬 말을 키마다 돌려준다 */
  const review = async (page: Page, wrong: Record<string, number>) => {
    await page.goto(url("review/?start=1"));
    const said: Record<string, string> = {};
    const total = Object.keys(wrong).length;
    for (let n = 0; n < total; n++) {
      await page.getByText(`${n + 1}/${total}`, { exact: true }).waitFor({ timeout: 20000 });
      const source = await page.locator("main .mw-fade > p").first().innerText();
      const key = Object.keys(wrong).find((k) => source.includes(title(k)));
      if (!key) throw new Error(`복습에 뜻밖의 문제가 나옴: ${source}`);
      const card = page.locator("main .mw-fade");
      await answer(card, key, wrong[key]);
      said[key] = await card.locator("p[role=status]").innerText();
      await page.getByRole("button", { name: /^(다음 문제|결과 보기)/ }).click();
    }
    await page.locator("#sum-h").waitFor({ timeout: 5000 });
    return { said, summary: (await page.locator("section[aria-labelledby=sum-h]").innerText()) as string };
  };
  // 처음에 틀렸던 문제를 먼저 고르므로 세 문제가 이것으로 정해진다
  const missed: QuestionStat = { miss: 1, ok: "2026-01-02" };

  await check("복습에서 '오답 노트에 담아 둘게요'는 실제로 담긴 문제에만 말하고, 결과의 문제 수도 노트와 맞다", async (notes) => {
    const { context, page } = await start(seed({ [FIRST]: missed, [SECOND]: missed, [FOURTH]: missed }));
    const { said, summary } = await review(page, { [FIRST]: 1, [SECOND]: 2, [FOURTH]: 0 });
    if (!said[FIRST].includes("바로 고쳐서 맞혔어요") || said[FIRST].includes("오답 노트")) notes.push(`한 번 틀리고 맞힌 문제에: ${said[FIRST]}`);
    if (!said[SECOND].includes("오답 노트에 담아 둘게요")) notes.push(`두 번 틀리고 맞힌 문제에: ${said[SECOND]}`);
    if (!said[FOURTH].includes("잘 기억하고 있어요")) notes.push(`바로 맞힌 문제에: ${said[FOURTH]}`);
    if (!summary.includes("헷갈렸던 1문제는 오답 노트에")) notes.push(`결과의 말이 노트와 다름: ${summary.replace(/\s+/g, " ").slice(0, 120)}`);
    if ((await overflowX(page)) > 0) notes.push("복습 결과가 옆으로 넘침");
    const got = await titles(page);
    if (!same(got, [SECOND])) notes.push(`노트에는: ${got.join(" / ") || "없음"}`);
    await context.close();
  });

  await check("복습에서 한 번씩만 틀리고 모두 바로 고치면 노트에 담았다고 하지 않는다. 복습은 내일 다시 온다", async (notes) => {
    const { context, page } = await start(seed({ [FIRST]: missed, [SECOND]: missed, [FOURTH]: missed }));
    const { summary } = await review(page, { [FIRST]: 1, [SECOND]: 0, [FOURTH]: 1 });
    if (summary.includes("오답 노트")) notes.push(`담지 않았는데 노트 이야기를 함: ${summary.replace(/\s+/g, " ").slice(0, 160)}`);
    if (!summary.includes("바로 고쳐서 맞혔어요")) notes.push("바로 고친 문제에 어울리는 말이 없음");
    if (!summary.includes("(내일)")) notes.push("틀린 문제가 있는데 복습 간격이 처음으로 돌아가지 않음");
    if ((await titles(page)).length) notes.push("노트가 비어 있지 않음");
    await context.close();
  });

  await check("전부터 노트에 있던 문제는 노트에서 한 번 틀리고 맞혀도 남고, 깨끗하게 두 번 연달아 맞히면 빠진다", async (notes) => {
    const { context, page } = await start(seed({ [SECOND]: { miss: 1, note: 1, run: 1, ok: "2026-01-02" } }));
    if (!same(await titles(page), [SECOND])) return void notes.push("예전 기록의 노트가 보이지 않음");
    const row = page.locator("main section ul > li").first();
    await row.locator("button").first().click();
    await answer(row, SECOND, 1);
    if (!(await row.getByLabel("연달아 0번 맞힘").count())) notes.push("한 번 틀렸는데 연달아 맞힌 수가 0이 아님");
    for (let i = 0; i < 2; i++) {
      await row.getByRole("button", { name: "다시 풀기" }).click();
      await answer(row, SECOND, 0);
    }
    if (!(await row.getByText("정복했어요").count())) notes.push("두 번 연달아 맞혔는데 정복했다고 하지 않음");
    if (!(await page.getByText("지금까지 1문제 정복").count())) notes.push("정복한 수가 1이 아님");
    if ((await titles(page)).length) notes.push("정복한 문제가 노트에 남음");
    await context.close();
  });
}
