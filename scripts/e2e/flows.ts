// 화면 흐름 점검: `npm run e2e:flows` (먼저 `NEXT_PUBLIC_BASE_PATH=/math-well npm run build`)
//
// 레슨 e2e(`npm run e2e`)는 프로필을 심고 레슨 페이지만 본다. 여기서는 그 밖의 흐름을 학생처럼 걸어 본다.
// - 첫 방문(저장소가 빈) 등록 화면이 좁은 휴대폰(320·360·390px)에서 옆으로 넘치지 않는가
// - 지도에서 개념을 누른 뒤의 주소가 배포 하위 경로 안에 있어 새로 고쳐도 열리는가
// - 막힌 문제: 힌트를 다 보고 또 틀리면 "풀이 같이 보기"가 열리고, 열면 풀이가 보이며 맞힌 것으로 세지 않는가
// - 분수가 답인 문제에 소수·퍼센트로 어림해 쓰면 "거의 맞아요"라고 하는가
// - 마지막 단계를 마치면 마무리로 데려가고, 익히는 순간 화면 위에 익힘 알림이 뜨는가
// - 튜터가 연결되지 않은 빌드에서 튜터로 가는 단추·링크가 없는가
// - 휴대폰에서 도입 만화를 한 컷씩 옆으로 넘기는가, 제목 아래 소개(결론)는 단계를 마친 뒤에만 나오는가
// - 움직이는 그림의 "장면마다 멈춤"을 켜면 장면 끝마다 멈추고 "이어서 보기"로 넘어가며, 켠 것을 기억하는가
// - 익힌 뒤 알림과 익힘 구역이 같은 "이어 갈 개념"을 권하는가
// - 실험실이 내 학년 위젯을 먼저 펼치고, 찾기로 다른 학년 위젯도 찾는가
// - 고학년이 휴대폰에서 지도를 열면 내 자리에서 시작하고, "내 자리로" 단추가 그 자리로 데려가는가
// - 그림이 있는 도전 과제에 그림과 글 설명이 나오는가
//
// 그 밖의 흐름은 scripts/e2e/flows/*.ts 에 조각으로 있다(만드는 법은 flows/env.ts).
// main에 올리면 배포 전에 GitHub에서도 모두 돈다(.github/workflows/deploy.yml). 실패하면 배포하지 않는다.
//
// 옵션: --port=3147  --headed  --only=core,이름(이 파일의 흐름은 core, 조각은 파일 이름)
//       --shard=1/3   조각을 셋으로 고르게 나눈 첫째만(GitHub에서 나눠 돌린다)
//       --retry=1     실패한 점검만 한 번 더 해 본다(기본 0). 다시 해서 통과하면 "다시 해서 통과"라고 적는다
//       --shots       실패한 순간의 화면을 찍는다  --out=<스크린샷 폴더>(기본 e2e-shots)
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { lessonLoaders } from "../../src/content/lessons/registry.gen";
import type { Lesson, Question } from "../../src/content/types";
import { BASE, collectErrors, newBrowser, newContext, parseArgs, profileSeed, settle, startServer } from "./lib.mjs";
import { overflowX, type FlowEnv } from "./flows/env";
import type { Page } from "./recipes";

type NumQ = Extract<Question, { kind: "numeric" }>;
const args = parseArgs() as Record<string, string | boolean | undefined>;
const tutorBuilt = !!process.env.NEXT_PUBLIC_TUTOR_URL;

const retries = Number(args.retry ?? 0) || 0;
const shotsDir = args.shots ? String(args.out ?? "e2e-shots") : null;

/** notes: 문제(비어 있으면 통과), before: 다시 해서 통과했을 때 처음에 있던 문제 */
const results: { name: string; notes: string[]; before?: string[] }[] = [];

/** 깃허브에서 돌면 실행 화면 맨 위에도 보이게 한다(로그를 열지 않아도 이유가 보인다) */
function announce(kind: "error" | "warning", name: string, notes: string[]) {
  if (process.env.GITHUB_ACTIONS) console.log(`::${kind} title=${name.replace(/[:,%]/g, " ")}::${notes.join("\n").replaceAll("%", "%25").replaceAll("\n", "%0A")}`);
}

/**
 * 조각 하나를 돌린다. 실패한 점검이 있으면 조각을 처음부터 새로 열되 그 점검만 다시 한다(--retry).
 * 다시 해서 통과한 것은 숨기지 않고 그렇게 적는다.
 */
async function runPiece(piece: string, run: (env: FlowEnv) => Promise<void>, env: Pick<FlowEnv, "browser" | "origin" | "shot">, camera: Camera | null) {
  let again: Map<string, string[]> | null = null;
  for (let round = 0; ; round++) {
    const failed = new Map<string, string[]>();
    const errors: string[] = [];
    const newErrors = () => [...new Set(errors.splice(0))].map((e) => `콘솔·네트워크 오류: ${e}`);
    const check: FlowEnv["check"] = async (name, go) => {
      if (again && !again.has(name)) return;
      const notes: string[] = [];
      const others = new Set(env.browser.contexts());
      camera?.watch(notes, name);
      try {
        await go(notes);
      } catch (e) {
        notes.push(`멈춤: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
      }
      notes.push(...newErrors());
      await camera?.done();
      // 멈춘 점검이 열어 둔 창은 닫는다(다음 점검을 느리게 하지 않게)
      for (const c of env.browser.contexts()) if (!others.has(c)) await c.close();
      if (notes.length && round < retries) {
        failed.set(name, notes);
        console.log(`↻ ${name} — 실패해서 한 번 더 해 본다`);
      } else {
        const before = again?.get(name);
        results.push({ name, notes, before });
        console.log(`${notes.length ? "✗" : "✓"} ${name}${before && !notes.length ? " — 다시 해서 통과(처음에는 실패)" : ""}`);
        if (notes.length) announce("error", name, notes);
        else if (before) announce("warning", `다시 해서 통과: ${name}`, before);
      }
      for (const n of notes) console.log(`    ${n}`);
    };
    await run({ ...env, check, errors });
    const late = newErrors();
    if (late.length) {
      results.push({ name: `${piece}: 점검 사이에 난 오류`, notes: late });
      for (const e of late) console.log(`    ${e}`);
    }
    if (!failed.size) return;
    again = failed;
  }
}

/**
 * 창 묶음(context)을 닫기 전에 할 일을 붙인다: 찍던 화면을 마저 찍고, 아직 조각을 받고 있는 route 처리는 버린다.
 * 버리지 않으면 닫힌 뒤에 난 오류("Response has been disposed")로 전체가 죽는다 — 느린 컴퓨터에서 실제로 그랬다.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Playwright는 전역 설치라 타입이 없다(env.ts와 같다)
function closeGently(browser: any, camera: Camera | null) {
  const open = browser.newContext.bind(browser);
  browser.newContext = async (options: unknown) => {
    const context = await open(options);
    const close = context.close.bind(context);
    context.close = async () => {
      await camera?.done();
      await Promise.all(context.pages().map((p: Page) => p.unrouteAll({ behavior: "ignoreErrors" })));
      await close();
    };
    return context;
  };
}

/** 실패한 순간의 화면을 찍는다(--shots): 문제를 적는 순간 열려 있는 화면을 모두 찍는다 */
class Camera {
  private taking: Promise<unknown>[] = [];
  private n = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Playwright는 전역 설치라 타입이 없다(env.ts와 같다)
  constructor(private browser: any, private dir: string) {
    mkdirSync(dir, { recursive: true });
  }
  shot(page: Page, name: string): Promise<unknown> {
    const file = `${String(++this.n).padStart(3, "0")}-${name.replace(/[^가-힣\w]+/g, "-").slice(0, 50)}.png`;
    const taking = page.screenshot({ path: join(this.dir, file), timeout: 5000 }).catch(() => {});
    this.taking.push(taking);
    return taking;
  }
  watch(notes: string[], name: string) {
    let left = 8; // 점검 하나가 폴더를 채우지 않게
    notes.push = (...more: string[]) => {
      if (more.length) for (const c of this.browser.contexts()) for (const page of c.pages()) if (left-- > 0) this.shot(page, name);
      return Array.prototype.push.apply(notes, more);
    };
  }
  async done() {
    await Promise.all(this.taking.splice(0));
  }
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

const FLOWS_DIR = join(dirname(fileURLToPath(import.meta.url)), "flows");
/** core와 flows/ 안의 조각 이름(env는 도구라 뺀다) */
const pieces = () => [
  "core",
  ...readdirSync(FLOWS_DIR)
    .filter((f) => f.endsWith(".ts") && f !== "env.ts")
    .map((f) => f.slice(0, -3))
    .sort(),
];

/** 조각마다 걸리는 시간(초, 어림). --shard가 묶음을 고르게 나누는 데만 쓴다. 여기 없는 새 조각은 20초로 친다 */
const SECONDS: Record<string, number> = { narrow: 60, core: 25, header: 24, speed: 23, record: 17, cards: 12, guard: 11, share: 2 };

/** "2/3" = 셋으로 나눈 것 가운데 둘째. 오래 걸리는 조각부터 덜 찬 묶음에 넣는다 */
function shard(names: string[], spec: string): string[] {
  const [k, n] = spec.split("/").map(Number);
  if (!(Number.isInteger(k) && Number.isInteger(n) && k >= 1 && k <= n)) {
    console.error(`--shard는 1/3처럼 적어요: ${spec}`);
    process.exit(2);
  }
  const cost = (name: string) => SECONDS[name] ?? 20;
  const boxes = Array.from({ length: n }, () => ({ sum: 0, names: [] as string[] }));
  for (const name of [...names].sort((a, b) => cost(b) - cost(a))) {
    const box = boxes.reduce((a, b) => (b.sum < a.sum ? b : a));
    box.names.push(name);
    box.sum += cost(name);
  }
  return names.filter((name) => boxes[k - 1].names.includes(name));
}

async function main() {
  const all = pieces();
  const only = typeof args.only === "string" ? args.only.split(",").map((s) => s.trim()) : null;
  const unknown = (only ?? []).filter((n) => !all.includes(n));
  if (unknown.length) {
    console.error(`없는 흐름: ${unknown.join(", ")} (있는 것: ${all.join(", ")})`);
    process.exit(2);
  }
  let names = only ? all.filter((n) => only.includes(n)) : all;
  if (typeof args.shard === "string") names = shard(names, args.shard);

  const { server, origin } = await startServer(args.port);
  const { browser, context } = await newBrowser({ ...args, width: 390 });
  await context.close();
  const camera = shotsDir ? new Camera(browser, shotsDir) : null;
  closeGently(browser, camera);

  for (const name of names) {
    const t = Date.now();
    const run =
      name === "core" ? core : ((await import(pathToFileURL(join(FLOWS_DIR, `${name}.ts`)).href)) as { default: (env: FlowEnv) => Promise<void> }).default;
    await runPiece(name, run, { browser, origin, shot: async (page, label) => void (await camera?.shot(page, label)) }, camera);
    console.log(`  (${name} ${Math.round((Date.now() - t) / 1000)}초)`);
  }

  await browser.close();
  server.close();
  const bad = results.filter((r) => r.notes.length);
  const second = results.filter((r) => r.before && !r.notes.length);
  console.log(`\n흐름 ${results.length}개 중 ${bad.length}개에 문제${second.length ? ` · 다시 해서 통과 ${second.length}개` : ""}`);
  for (const r of second) console.log(`  다시 해서 통과: ${r.name}\n${r.before!.map((n) => `    처음에는: ${n}`).join("\n")}`);
  process.exit(bad.length ? 1 : 0);
}

async function core({ browser, origin, check, errors }: FlowEnv) {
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

  /* ── 지도: 내 자리 ── */
  await check("고학년이 휴대폰에서 지도를 열면 내 자리에서 시작하고, '내 자리로' 단추가 그 자리로 데려간다", async (notes) => {
    const c4 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "ko-KR", reducedMotion: "reduce" });
    await c4.addInitScript((seed: string) => {
      if (!localStorage.getItem("mathwell:profiles")) localStorage.setItem("mathwell:profiles", seed);
    }, profileSeed("h2"));
    const p4 = await c4.newPage();
    collectErrors(p4, errors);
    await p4.goto(`${origin}${BASE}/map/`);
    const pago = p4.locator("[data-pago]").first();
    await pago.waitFor({ timeout: 20000 });
    await p4.waitForTimeout(600);
    const inView = () =>
      pago.evaluate((el: Element) => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= window.innerHeight;
      });
    if (!(await inView())) notes.push(`처음 열었을 때 내 자리(파고)가 화면 안에 없음(스크롤 ${await p4.evaluate(() => Math.round(window.scrollY))}px)`);
    const label = (await pago.getAttribute("aria-label")) ?? "";
    if (!label.includes("파고가 고른")) notes.push(`내 자리 칩의 이름에 '파고가 고른'이 없음: ${label}`);
    await p4.evaluate(() => window.scrollTo(0, 0));
    await p4.waitForTimeout(200);
    const btn = p4.getByRole("button", { name: "내 자리로", exact: true });
    if ((await btn.count()) !== 1) notes.push(`'내 자리로' 단추가 ${await btn.count()}개`);
    else {
      await btn.click();
      await p4.waitForTimeout(600);
      if (!(await inView())) notes.push("'내 자리로'를 눌러도 내 자리가 화면 안에 오지 않음");
      if (!(await pago.evaluate((el: Element) => el === document.activeElement))) notes.push("'내 자리로'를 누른 뒤 초점이 내 자리 칩에 없음");
    }
    const over = await p4.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) notes.push(`문서가 ${over}px 옆으로 넘침`);
    await c4.close();
  });

  /* ── 휴대폰 도입 만화 · 머리말 ── */
  await check("휴대폰에서 도입 만화는 한 컷씩 옆으로 넘기고, 제목 아래 소개는 단계를 마치기 전에는 나오지 않는다", async (notes) => {
    await page.goto(`${origin}${BASE}/concept/e6-ratio/`);
    await page.waitForSelector("#steps-title", { timeout: 20000 });
    await settle(page);
    if (await page.locator("[data-lesson-summary]").count()) notes.push("단계를 마치기 전인데 제목 아래에 개념 소개(결론)가 나옴");
    const comic = page.locator("[data-comic]").first();
    const list = comic.locator("ol");
    const m = await list.evaluate((el: HTMLElement) => ({
      sw: el.scrollWidth,
      cw: el.clientWidth,
      h: el.getBoundingClientRect().height,
      n: el.children.length,
    }));
    if (m.n > 1 && m.sw <= m.cw + 1) notes.push("만화가 옆으로 넘어가지 않음(칸이 세로로 쌓였을 수 있음)");
    if (m.h > 520) notes.push(`만화 높이가 ${Math.round(m.h)}px — 한 화면에 한 컷이 아님`);
    const dots = comic.locator("[data-comic-dots] button");
    if ((await dots.count()) !== m.n) notes.push(`자리 점이 ${await dots.count()}개(칸은 ${m.n}개)`);
    else if (m.n > 1) {
      await dots.nth(1).click();
      await page.waitForTimeout(400);
      if ((await list.evaluate((el: HTMLElement) => el.scrollLeft)) < 50) notes.push("둘째 점을 눌러도 만화가 넘어가지 않음");
      if ((await dots.nth(1).getAttribute("aria-current")) !== "true") notes.push("넘긴 뒤 둘째 점이 지금 자리로 표시되지 않음");
    }
    const over = await overflowX(page);
    if (over > 0) notes.push(`문서가 ${over}px 옆으로 넘침`);
    // 도입에서 처음 만질 것(위젯)이 한 화면 반 안에 온다(만화가 세로로 쌓이던 때는 1.7~1.9화면이었다)
    const widgetTop = await page.evaluate(() => {
      const box = document.querySelector('[data-teacher-at="hook"]');
      return box ? box.getBoundingClientRect().top + window.scrollY : null;
    });
    if (widgetTop === null) notes.push("도입 위젯을 찾지 못함");
    else if (widgetTop > 844 * 1.5) notes.push(`도입 위젯이 ${Math.round(widgetTop)}px 아래에서 시작함(한 화면 반 넘음)`);
  });

  /* ── 움직이는 그림: 장면마다 멈춤 ── */
  await check("움직이는 그림에서 '장면마다 멈춤'을 켜면 장면 끝마다 멈추고 '이어서 보기'로 넘어가며, 켠 것을 기억한다", async (notes) => {
    // 움직임을 줄이지 않은 창(줄인 창에서는 그림이 장면 끝 그림만 차례로 보여 준다)
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "ko-KR" });
    await c3.addInitScript((seed: string) => {
      if (!localStorage.getItem("mathwell:profiles")) localStorage.setItem("mathwell:profiles", seed);
    }, profileSeed());
    const p3 = await c3.newPage();
    collectErrors(p3, errors);
    // 느린 기기처럼: 재생 시계가 거꾸로 가면 '이어서 보기'가 앞 장면에서 다시 멈춘다
    await (await c3.newCDPSession(p3)).send("Emulation.setCPUThrottlingRate", { rate: 6 });
    // e6-proportion: 첫 단계의 첫 블록이 움직이는 그림이다
    await p3.goto(`${origin}${BASE}/concept/e6-proportion/`);
    await p3.waitForSelector("#steps-title", { timeout: 20000 });
    await settle(p3);
    const player = p3.locator("[data-anim-player][data-anim-state]").first();
    if (!(await player.count())) {
      await c3.close();
      return void notes.push("e6-proportion 첫 단계에서 움직이는 그림을 찾지 못함");
    }
    await player.scrollIntoViewIfNeeded();
    const toggle = player.getByRole("button", { name: "장면마다 멈춤" });
    if (!(await toggle.count())) {
      await c3.close();
      return void notes.push("'장면마다 멈춤' 단추가 없음");
    }
    await toggle.click();
    if ((await toggle.getAttribute("aria-pressed")) !== "true") notes.push("'장면마다 멈춤'을 눌러도 켜진 표시(aria-pressed)가 없음");
    await player.locator("[data-anim-cover]").click();
    const handle = await player.elementHandle();
    const stopped = () => p3.waitForFunction((el: Element | null) => el?.getAttribute("data-anim-state") !== "playing", handle, { timeout: 30000 });
    await stopped();
    const first = { state: await player.getAttribute("data-anim-state"), ch: await player.getAttribute("data-anim-chapter") };
    if (first.state === "ended") notes.push("장면마다 멈춤을 켰는데 끝까지 이어서 재생함");
    else {
      if (first.ch !== "0") notes.push(`첫 장면 끝에서 멈추지 않음(장면 ${first.ch}에서 멈춤)`);
      const go = player.getByRole("button", { name: "이어서 보기" });
      if (!(await go.count())) notes.push("멈춘 뒤 '이어서 보기' 단추가 없음");
      else {
        await go.click();
        await p3.waitForTimeout(200);
        await stopped();
        const ch = await player.getAttribute("data-anim-chapter");
        if (ch !== "1" && (await player.getAttribute("data-anim-state")) !== "ended") notes.push(`'이어서 보기' 뒤 다음 장면 끝에서 멈추지 않음(장면 ${ch})`);
      }
    }
    if ((await p3.evaluate(() => localStorage.getItem("mathwell:anim-step"))) !== "1") notes.push("'장면마다 멈춤'을 켠 것이 저장되지 않음");
    await p3.reload();
    await p3.waitForSelector("#steps-title", { timeout: 20000 });
    await settle(p3);
    const again = p3.locator("[data-anim-player][data-anim-state]").first().getByRole("button", { name: "장면마다 멈춤" });
    if ((await again.getAttribute("aria-pressed")) !== "true") notes.push("새로 고치니 '장면마다 멈춤'이 꺼져 있음");
    await c3.close();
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
    if (!(await p2.locator("[data-lesson-summary]").count())) notes.push("단계를 모두 마쳤는데 제목 아래 개념 소개가 나오지 않음");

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
      // 알림의 "다음"과 익힘 구역의 "이어서 … 파기"가 같은 개념을 가리킨다(비와 비율 → 백분율)
      const nextInToast = ((await toast.getByRole("link", { name: /다음:/ }).first().innerText().catch(() => "")) ?? "").replace(/^[\s\S]*다음:\s*/, "").replace(/→/g, "").trim();
      const lead = p2.locator("[data-mastery-next] a").first();
      const leadText = (await lead.count()) ? (await lead.innerText()).trim() : "";
      if (!leadText) notes.push("익힘 구역에 이어 갈 개념 단추가 없음");
      else if (nextInToast && !leadText.includes(nextInToast)) notes.push(`알림은 '${nextInToast}', 익힘 구역은 '${leadText}'를 권함`);
      if (nextInToast && nextInToast !== "백분율") notes.push(`비와 비율을 익힌 뒤 '백분율'이 아니라 '${nextInToast}'를 권함`);
      await toast.getByRole("link", { name: "도감 보기" }).click();
      await p2.waitForURL(/\/cards\/#e6-ratio$/, { timeout: 10000 }).catch(() => notes.push(`도감 보기가 /cards/#e6-ratio로 가지 않음: ${p2.url()}`));
    }
    await c2.close();
  });

  /* ── 문제 그림 ── */
  await check("그림이 있는 도전 과제는 글 아래에 그림이 보이고, 그림에 글 설명이 붙어 있다", async (notes) => {
    const inscribed = await load("m3-inscribed-angle");
    const i = inscribed.challenges.findIndex((c) => c.question.kind !== "puzzle" && !!c.question.figure);
    if (i < 0) return void notes.push("m3-inscribed-angle에 그림이 있는 도전 과제가 없음");
    await page.goto(`${origin}${BASE}/concept/m3-inscribed-angle/`);
    await page.waitForSelector("#ch-title", { timeout: 20000 });
    await settle(page);
    const card = await openChallenge(page, i);
    const fig = card.locator("[data-question-figure]");
    try {
      await fig.locator('svg[role="img"]').waitFor({ timeout: 10000 });
    } catch {
      return void notes.push("문제 그림이 그려지지 않음");
    }
    const alt = (await fig.locator('svg[role="img"]').getAttribute("aria-label")) ?? "";
    if (alt.length < 10) notes.push(`그림의 글 설명이 없거나 너무 짧음: "${alt}"`);
    const box = await fig.boundingBox();
    if (!box || box.width < 200 || box.height < 120) notes.push(`그림 크기가 이상함: ${box ? `${Math.round(box.width)}×${Math.round(box.height)}` : "없음"}`);
    const over = await overflowX(page);
    if (over > 0) notes.push(`문서가 ${over}px 옆으로 넘침`);
  });

  /* ── 실험실 ── */
  await check("실험실은 내 학년 위젯을 먼저 펼치고(한 줄 목록이 아님), 찾기로 다른 학년 위젯도 찾는다", async (notes) => {
    await page.goto(`${origin}${BASE}/lab/`);
    const groups = page.locator("main h2 > button");
    await groups.first().waitFor({ timeout: 20000 });
    await settle(page);
    const mine = groups.filter({ hasText: "내 학년" });
    if ((await mine.count()) !== 1) notes.push(`'내 학년' 묶음이 ${await mine.count()}개`);
    else {
      if (!(await mine.innerText()).includes("초등 6학년")) notes.push(`내 학년 묶음이 초등 6학년이 아님: ${(await mine.innerText()).replace(/\s+/g, " ")}`);
      if ((await mine.getAttribute("aria-expanded")) !== "true") notes.push("내 학년 묶음이 처음에 접혀 있음");
      if ((await groups.first().innerText()) !== (await mine.innerText())) notes.push("내 학년 묶음이 맨 위가 아님");
    }
    const open = await groups.evaluateAll((els: Element[]) => els.filter((e) => e.getAttribute("aria-expanded") === "true").length);
    if (open !== 1) notes.push(`처음에 펼쳐진 학년 묶음이 ${open}개(내 학년 하나여야 함)`);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    if (height > 844 * 8) notes.push(`실험실 처음 화면이 ${Math.round(height / 844)}화면 길이`);
    const over = await overflowX(page);
    if (over > 0) notes.push(`문서가 ${over}px 옆으로 넘침`);
    if (await page.getByText("위젯이 기억하는 값 보기").count()) notes.push("디버그용 '위젯이 기억하는 값 보기'가 보임");

    const box = page.getByRole("searchbox", { name: "위젯 찾기" });
    await box.fill("복소수");
    await page.waitForTimeout(300);
    const status = (await page.locator("main p[role=status]").first().innerText().catch(() => "")).trim();
    if (!/찾았어요/.test(status)) notes.push(`'복소수'를 찾았다는 말이 없음: "${status}"`);
    const tiles = page.locator("main ul > li button");
    if (!(await tiles.count())) notes.push("'복소수' 찾기 결과가 없음(다른 학년 위젯을 못 찾음)");
    else {
      await tiles.first().click();
      try {
        await page.locator("dialog[open]").waitFor({ timeout: 10000 });
        await page.getByRole("button", { name: "닫기" }).first().click();
      } catch {
        notes.push("찾은 위젯을 눌러도 무대가 열리지 않음");
      }
    }
    await box.fill("없는말없는말");
    await page.waitForTimeout(300);
    if (!(await page.getByRole("button", { name: "모든 위젯 보기" }).count())) notes.push("찾는 것이 없을 때 '모든 위젯 보기'가 없음");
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
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
