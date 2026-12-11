// 모든 레슨 자동 점검: `npm run e2e` (먼저 `NEXT_PUBLIC_BASE_PATH=/math-well npm run build`)
//
// out/ 을 /math-well/ 아래에 띄우고 레슨마다
//   (a) 단계를 끝까지 넘기고(단계 안의 "더 알아보기"도 펼치고, 움직이는 그림은 [다음 장면]으로 끝까지 넘김)
//   (b) 왜? 나무를 모두 펼치고
//   (c) 도전 과제를 하나씩 모두 연다.
// 매 순간 콘솔 오류·페이지 오류·KaTeX 오류·렌더링 안 된 $·가로 넘침·없는 위젯을 잡는다.
//
// 옵션: --width=390(기본 1280) --only=e6-ratio,m1-*  --port=3141  --headed  --shots(단계마다 스크린샷)
//       --out=<스크린샷 폴더>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { BASE, collectErrors, inspect, lessonIds, newBrowser, parseArgs, settle, startServer } from "./lib.mjs";

const args = parseArgs();
const ids = lessonIds(args.only);
if (!ids.length) {
  console.error("점검할 레슨이 없어요(--only 확인).");
  process.exit(2);
}
const shotsDir = args.shots ? String(args.out ?? "e2e-shots") : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const { server, origin } = await startServer(args.port);
const { browser, context, width } = await newBrowser(args);
console.log(`레슨 ${ids.length}개 점검 · 폭 ${width}px · ${origin}${BASE}/`);

const report = [];
const t0 = Date.now();

for (const id of ids) {
  const page = await context.newPage();
  const errors = [];
  const problems = [];
  collectErrors(page, errors);
  // 같은 문제는 처음 보인 곳에서 한 번만 적는다(화면에 남아 있으면 단계마다 또 잡히므로)
  const seen = new Set();
  const note = (where, list) => {
    for (const p of list) {
      if (seen.has(p)) continue;
      seen.add(p);
      problems.push(`[${where}] ${p}`);
    }
  };
  const counts = { steps: 0, whys: 0, challenges: 0, reveals: 0, scenes: 0 };
  try {
    await page.goto(`${origin}${BASE}/concept/${id}/`, { waitUntil: "load" });
    await page.waitForSelector("#steps-title", { timeout: 20000 });
    await settle(page);
    if (await page.getByText("누가 공부하나요?").count()) throw new Error("프로필 고르기 화면에서 멈춤");
    note("도입", await inspect(page));

    // (a) 단계
    for (let guard = 0; guard < 12; guard++) {
      const next = page.locator("#steps-title ~ div li button", { hasText: /다음 단계 →|단계 모두 마치기 ✓/ });
      if (!(await next.count())) break;
      const card = page.locator("#steps-title ~ div li.ring-1");
      const title = (await card.locator("h3").textContent())?.trim() ?? `단계 ${guard + 1}`;
      await settle(page);
      // 단계 안의 "더 알아보기"(reveal) 모두 펼치기
      for (let r = 0; r < 10; r++) {
        const closed = card.locator('button[aria-expanded="false"]');
        if (!(await closed.count())) break;
        await closed.first().click();
        counts.reveals++;
        await settle(page);
      }
      // 단계 안의 움직이는 그림: [다음 장면]이 꺼질 때까지 눌러 장면(자막)을 모두 넘겨 본다
      const players = card.locator("[data-anim-player]");
      const playerCount = await players.count();
      for (let p = 0; p < playerCount; p++) {
        const nextScene = players.nth(p).getByRole("button", { name: "다음 장면", exact: true });
        if (!(await nextScene.count())) continue; // 정지 그림·없는 그림
        for (let k = 0; k < 12; k++) {
          if ((await nextScene.getAttribute("aria-disabled")) === "true") break;
          await nextScene.click();
          counts.scenes++;
          await page.waitForTimeout(60);
        }
        if ((await nextScene.getAttribute("aria-disabled")) !== "true") problems.push(`[단계 ${guard + 1} ${title}] 그림의 마지막 장면까지 가지 못함`);
      }
      if (playerCount) await settle(page);
      note(`단계 ${guard + 1} ${title}`, await inspect(page));
      if (shotsDir) await card.screenshot({ path: join(shotsDir, `${id}-${width}-s${guard + 1}.png`) });
      await next.first().click();
      counts.steps++;
      await page.waitForTimeout(80);
    }
    if (!(await page.getByText("단계를 모두 마쳤어요").count())) problems.push("[단계] 끝까지 넘기지 못함");

    // (b) 왜? 나무: 닫힌 질문이 없을 때까지 연다(새로 생긴 깊은 질문도)
    const whys = page.locator("#whys-title").locator("xpath=..");
    if (await whys.count()) {
      for (let guard = 0; guard < 80; guard++) {
        const closed = whys.locator('button[aria-expanded="false"]');
        if (!(await closed.count())) break;
        await closed.first().click();
        counts.whys++;
      }
      await settle(page);
      note("왜?", await inspect(page));
    }

    // (c) 도전 과제: 하나씩 연다(한 번에 하나만 열린다)
    const ch = page.locator("#ch-title").locator("xpath=..");
    const n = await ch.locator("ul > li > button").count();
    for (let i = 0; i < n; i++) {
      const btn = ch.locator("ul > li > button").nth(i);
      const label = ((await btn.textContent()) ?? "").replace(/\s+/g, " ").trim();
      if ((await btn.getAttribute("aria-expanded")) !== "true") await btn.click();
      counts.challenges++;
      await settle(page);
      note(`도전 ${i + 1} ${label.slice(0, 30)}`, await inspect(page));
      if (shotsDir) await ch.locator("ul > li").nth(i).screenshot({ path: join(shotsDir, `${id}-${width}-c${i + 1}.png`) });
    }
    if (!n) problems.push("[도전] 도전 과제가 없음");
  } catch (e) {
    problems.push(`[진행 중단] ${String(e?.message ?? e).split("\n")[0]}`);
  }
  for (const e of errors) problems.push(`[오류] ${e}`);
  const uniq = [...new Set(problems)];
  report.push({ id, problems: uniq, counts });
  const mark = uniq.length ? "✗" : "✓";
  console.log(
    `${mark} ${id}  단계 ${counts.steps} · 왜? ${counts.whys} · 도전 ${counts.challenges}${counts.reveals ? ` · 펼침 ${counts.reveals}` : ""}${counts.scenes ? ` · 그림 장면 ${counts.scenes}` : ""}`,
  );
  for (const p of uniq) console.log(`    ${p}`);
  await page.close();
}

await browser.close();
server.close();

const bad = report.filter((r) => r.problems.length);
console.log(`\n${report.length}개 중 ${report.length - bad.length}개 통과, ${bad.length}개 문제 · ${((Date.now() - t0) / 1000).toFixed(0)}초 · 폭 ${width}px`);
process.exit(bad.length ? 1 : 0);
