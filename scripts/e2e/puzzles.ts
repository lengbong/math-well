// 퍼즐 전수 재검증: `npm run e2e:puzzles` (먼저 `NEXT_PUBLIC_BASE_PATH=/math-well npm run build`)
//
// 모든 puzzle 문제(도전 과제 + 본문 check)를 실제 레슨 화면에서 연 뒤
//   1) 처음 상태가 목표를 만족하지 않는지(위젯이 보고한 첫 상태로 goal을 직접 계산)
//   2) 아무것도 만지지 않으면 저절로 풀리지 않는지
//   3) recipes.ts의 조작(마우스·키보드)으로 "맞았어요"가 뜨는지
// 를 확인한다. 위젯 상태는 kit useReportState가 window.__mwProbe로 건네는 값을 엿본다.
//
// 옵션: --only=e6-ratio,m1-*  --key=c:big-jug  --width=390  --port=3144  --headed  --shots --out=<폴더>
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BASE, collectErrors, newBrowser, newContext, parseArgs, settle, startServer } from "./lib.mjs";
import { allPuzzles, type PuzzleRef } from "./puzzle-list";
import { RECIPES, type Ctx, type Locator, type Page } from "./recipes";

const args = parseArgs() as Record<string, string | boolean | undefined>;
const want = typeof args.only === "string" ? args.only.split(",") : null;
const matchId = (id: string) => !want || want.some((w) => id === w || (w.endsWith("*") && id.startsWith(w.slice(0, -1))));
const shotsDir = args.shots ? String(args.out ?? "e2e-shots") : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

type Result = { ref: PuzzleRef; ok: boolean; notes: string[] };

/* eslint-disable @typescript-eslint/no-explicit-any */
async function statesLen(page: Page): Promise<number> {
  return page.evaluate(() => (window as any).__mwStates.length);
}
async function statesFrom(page: Page, from: number): Promise<unknown[]> {
  return page.evaluate((f: number) => (window as any).__mwStates.slice(f).map((x: any) => x.state), from);
}

function makeCtx(page: Page, card: Locator, from: number): Ctx {
  const latest = async () => {
    const all = await statesFrom(page, from);
    return all[all.length - 1] as any;
  };
  const ctx: Ctx = {
    page,
    card,
    state: latest,
    async waitState(pred, timeout = 3000) {
      const t0 = Date.now();
      for (;;) {
        const s = await latest();
        try {
          if (pred(s)) return s;
        } catch {
          /* 모양이 다르면 아직 */
        }
        if (Date.now() - t0 > timeout) throw new Error(`상태를 기다리다 시간 초과: ${JSON.stringify(s)?.slice(0, 300)}`);
        await page.waitForTimeout(50);
      }
    },
    async until(pred, act, max = 60) {
      for (let i = 0; i < max; i++) {
        const s = await latest();
        let ok = false;
        try {
          ok = !!pred(s);
        } catch {
          ok = false;
        }
        if (ok) return s;
        await act(i);
        await page.waitForTimeout(30);
      }
      const s = await latest();
      if (!pred(s)) throw new Error(`${max}번 조작해도 목표 상태가 안 됨: ${JSON.stringify(s)?.slice(0, 300)}`);
      return s;
    },
    sliders: () => card.getByRole("slider"),
    slider: (name) => card.getByRole("slider", { name, exact: typeof name === "string" }).first(),
    btn: (name) => card.getByRole("button", { name, exact: typeof name === "string" }).first(),
    async click(name, times = 1) {
      const b = ctx.btn(name);
      for (let i = 0; i < times; i++) {
        await b.click();
        await page.waitForTimeout(40);
      }
    },
    async press(target, key, times = 1) {
      await target.focus();
      for (let i = 0; i < times; i++) await page.keyboard.press(key);
      await page.waitForTimeout(40);
    },
    async setSlider(target, value, opts = {}) {
      // 키보드로: aria-valuenow가 value가 될 때까지 ←/→(또는 ↑/↓)
      await target.focus();
      let vertical = !!opts.vertical;
      let up = vertical ? "ArrowUp" : "ArrowRight";
      let down = vertical ? "ArrowDown" : "ArrowLeft";
      let last = NaN;
      let same = 0;
      let swapped = false;
      for (let i = 0; i < (opts.max ?? 400); i++) {
        const now = Number(await target.getAttribute("aria-valuenow"));
        if (Math.abs(now - value) < 1e-9) return;
        if (now === last) {
          // 이 방향키로 안 움직이면 다른 축(↑↓ ↔ ←→)을 한 번 시도한다
          if (!swapped) {
            swapped = true;
            vertical = !vertical;
            up = vertical ? "ArrowUp" : "ArrowRight";
            down = vertical ? "ArrowDown" : "ArrowLeft";
          } else if (++same > 3) throw new Error(`슬라이더가 ${now}에서 더 움직이지 않음(목표 ${value})`);
        } else same = 0;
        last = now;
        await page.keyboard.press(now < value ? up : down);
        await page.waitForTimeout(15);
      }
      throw new Error(`슬라이더를 ${value}로 못 맞춤`);
    },
    async dragBy(target, dx, dy, steps = 12) {
      await target.scrollIntoViewIfNeeded();
      const box = await target.boundingBox();
      if (!box) throw new Error("끌 대상이 화면에 없음");
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps });
      await page.mouse.up();
      await page.waitForTimeout(60);
    },
    async clickAt(target, fx, fy) {
      await target.scrollIntoViewIfNeeded();
      const box = await target.boundingBox();
      if (!box) throw new Error("누를 대상이 화면에 없음");
      await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
      await page.waitForTimeout(60);
    },
    wait: (ms) => page.waitForTimeout(ms),
  };
  return ctx;
}

/** 레슨을 열고 퍼즐이 있는 곳까지 간다. 돌려주는 값 = 그 퍼즐이 그려지기 직전의 상태 기록 길이 */
async function openLesson(page: Page, origin: string, ref: PuzzleRef): Promise<number> {
  await page.goto(`${origin}${BASE}/concept/${ref.lesson}/`, { waitUntil: "load" });
  await page.waitForSelector("#steps-title", { timeout: 20000 });
  await settle(page);
  // 본문 퍼즐이면 그 단계까지, 도전 과제면 단계를 모두 넘겨 본문 위젯이 상태를 보내지 않게 한다
  const target = ref.where === "step" ? ref.stepIndex : 99;
  let mark = 0;
  const progress = page.locator("#steps-title ~ div > div span.tabular-nums").first(); // "n/전체"
  for (let i = 0; i < target; i++) {
    const next = page.locator("#steps-title ~ div li button", { hasText: /다음 단계 →|단계 모두 마치기 ✓/ });
    if (!(await next.count())) break;
    mark = await statesLen(page);
    await next.first().click();
    // 눌림이 반영될 때까지(마친 단계 수가 i+1이 될 때까지) 기다린다
    await page.waitForFunction(
      ([el, n]: [unknown, number]) => (el as HTMLElement).textContent?.trim().startsWith(`${n}/`),
      [await progress.elementHandle(), i + 1] as const,
      { timeout: 5000 },
    );
  }
  if (ref.where === "step") {
    const h3 = (await page.locator("#steps-title ~ div li.ring-1 h3").textContent())?.trim();
    if (h3 !== ref.title) throw new Error(`단계를 찾지 못함: 지금 "${h3}", 찾는 "${ref.title}"`);
  }
  await settle(page);
  return ref.where === "step" ? mark : await statesLen(page);
}

/** 퍼즐 카드(QuestionCard)를 찾아 표시해 둔다 */
async function findCard(page: Page, ref: PuzzleRef): Promise<Locator> {
  if (ref.where === "challenge") {
    const ch = page.locator("#ch-title").locator("xpath=..");
    const idx = ref.challengeIndex;
    const btn = ch.locator("ul > li > button").nth(idx);
    await btn.click();
    await settle(page);
    return ch.locator("ul > li").nth(idx);
  }
  const step = page.locator("#steps-title ~ div li.ring-1");
  // reveal 안 퍼즐이면 펼친다
  if (ref.inReveal) {
    const closed = step.locator('button[aria-expanded="false"]');
    while (await closed.count()) await closed.first().click();
    await settle(page);
  }
  await page.evaluate(() => {
    const step = document.querySelector("#steps-title ~ div li.ring-1");
    let k = 0;
    step?.querySelectorAll("span").forEach((s) => {
      if (s.textContent === "퍼즐" && s.parentElement?.parentElement?.classList.contains("rounded-card")) {
        s.parentElement.parentElement.setAttribute("data-e2e-puzzle", String(k++));
      }
    });
  });
  return step.locator(`[data-e2e-puzzle="${ref.orderInStep}"]`);
}

async function runOne(page: Page, origin: string, ref: PuzzleRef): Promise<Result> {
  const notes: string[] = [];
  const errors: string[] = [];
  collectErrors(page, errors);
  let ok = false;
  try {
    const mark = await openLesson(page, origin, ref);
    const card = await findCard(page, ref);
    await card.waitFor({ state: "visible", timeout: 10000 });
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    // 처음 상태: 퍼즐이 그려진 뒤 만지기 전까지 보고된 상태 가운데 어느 것도 목표를 만족하면 안 된다
    // (본문 퍼즐은 같은 단계의 다른 퍼즐 상태도 섞여 있지만, goal이 모양을 확인하므로 보수적인 검사다)
    const initial = await statesFrom(page, mark);
    if (!initial.length) notes.push("위젯이 처음 상태를 보고하지 않음");
    for (const st of initial) {
      let g = false;
      try {
        g = !!ref.q.goal(st);
      } catch {
        g = false;
      }
      if (g) {
        notes.push(`처음 상태가 이미 목표를 만족함: ${JSON.stringify(st).slice(0, 200)}`);
        break;
      }
    }
    // 만지지 않으면 풀리지 않아야 한다
    await page.waitForTimeout(900);
    if (await card.getByText("맞았어요", { exact: true }).count()) notes.push("만지지 않았는데 풀림");

    const recipe = RECIPES[`${ref.lesson} ${ref.key}`];
    if (!recipe) notes.push("조작 방법(recipe)이 없음");
    else {
      const ctx = makeCtx(page, card, mark);
      await recipe(ctx);
      try {
        await card.getByText("맞았어요", { exact: true }).first().waitFor({ timeout: 4000 });
        ok = true;
      } catch {
        const s = await ctx.state();
        let g = false;
        try {
          g = !!ref.q.goal(s);
        } catch {
          /* */
        }
        notes.push(`"맞았어요"가 뜨지 않음 · goal(마지막 상태)=${g} · ${JSON.stringify(s)?.slice(0, 300)}`);
      }
    }
    if (shotsDir) await card.screenshot({ path: join(shotsDir, `${ref.lesson}-${ref.key.replace(/[:.]/g, "_")}.png`) }).catch(() => {});
  } catch (e) {
    notes.push(`진행 중단: ${String((e as Error)?.message ?? e).split("\n")[0]}`);
  }
  for (const e of errors) notes.push(`오류: ${e}`);
  return { ref, ok: ok && notes.length === 0, notes };
}

/** scripts/e2e/recipes/*.ts 의 default export(조작 목록)도 합친다. 여러 작가가 파일을 나눠 쓰게 한다. */
async function loadExtraRecipes() {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "recipes");
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".ts")).sort();
  } catch {
    return;
  }
  // 폴더 파일끼리 키가 겹치면 멈춘다. recipes.ts의 키는 폴더 파일이 덮어쓴다(레슨을 고쳐 쓸 때 조작도 바꿀 수 있게).
  const fromFolder = new Map<string, string>();
  for (const f of files) {
    const mod = (await import(pathToFileURL(join(dir, f)).href)) as { default?: Record<string, unknown> };
    for (const [k, v] of Object.entries(mod.default ?? {})) {
      if (fromFolder.has(k)) throw new Error(`조작 목록 키가 겹쳐요: ${k} (${fromFolder.get(k)}, ${f})`);
      fromFolder.set(k, f);
      (RECIPES as Record<string, unknown>)[k] = v;
    }
  }
}

async function main() {
  await loadExtraRecipes();
  const list = (await allPuzzles(matchId)).filter((p) => !args.key || p.key === args.key);
  const { server, origin } = await startServer(args.port);
  const { browser, context, width } = await newBrowser(args);
  console.log(`퍼즐 ${list.length}개 · 폭 ${width}px · ${origin}${BASE}/`);
  const results: Result[] = [];
  await context.close();
  for (const ref of list) {
    // 퍼즐마다 깨끗한 기록에서 시작한다(앞 퍼즐에서 넘긴 단계가 남지 않게)
    const { context: ctx } = await newContext(browser, args);
    const page = await ctx.newPage();
    const r = await runOne(page, origin, ref);
    results.push(r);
    console.log(`${r.ok ? "✓" : "✗"} ${ref.lesson} ${ref.key} [${ref.q.widget}]`);
    for (const n of r.notes) console.log(`    ${n}`);
    await ctx.close();
  }
  await browser.close();
  server.close();
  const bad = results.filter((r) => !r.ok);
  console.log(`\n퍼즐 ${results.length}개 중 ${results.length - bad.length}개 통과, ${bad.length}개 실패`);
  process.exit(bad.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
