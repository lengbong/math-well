// 계정과 기기 간 맞추기: `npm run e2e:flows -- --only=account`
//
// 진짜 서버에는 가지 않는다. 두 기기(브라우저 창 묶음 둘)가 같은 가짜 서버(아래 fakeServer)를 본다.
// - 기기 A에서 로그인하면 아이와 기록이 서버에 올라가는가
// - 기록이 없는 기기 B에서 로그인하면 그 아이가 나타나고 기록이 이어지는가
// - B에서 이름을 고치면 A에도 반영되는가, A에서 아이를 지우면 B에서도 사라지는가
// - 틀린 비밀번호·가입 확인 안내가 나오는가, 좁은 폭에서 넘치지 않는가
// - 로그인하지 않으면 어느 주소든 로그인 화면만 나오는가(코드가 오기 전에도, 자바스크립트를 꺼도 내용이 보이지 않는가),
//   로그인하면 열려던 주소가 열리고, 로그아웃하면 다시 막히는가
import { ACCOUNT, BASE, collectErrors, logIn, newContext, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import { overflowX, type FlowEnv } from "./env";

const { email: EMAIL, password: PASSWORD, id: USER } = ACCOUNT;

interface Row {
  user_id: string;
  profile_id: string;
  profile: Record<string, unknown>;
  data: Record<string, unknown>;
  replaced_at: number;
  deleted: boolean;
}

/** Supabase의 Auth·REST를 흉내 낸다(이 흐름이 쓰는 만큼만). rows는 두 기기가 함께 본다 */
function fakeServer() {
  const rows: Row[] = [];
  const log: string[] = [];
  let n = 0;
  const session = () => ({
    access_token: `access-${++n}`,
    refresh_token: `refresh-${n}`,
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: USER, email: EMAIL },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Playwright는 전역 설치라 타입이 없다
  const attach = (context: any) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    context.route(/supabase\.co\//, async (route: any) => {
      const req = route.request();
      const url = new URL(req.url());
      const method: string = req.method();
      const json = (status: number, body: unknown) =>
        route.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
      if (method === "OPTIONS") {
        return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
      }
      const body = (() => {
        try {
          return JSON.parse(req.postData() ?? "null");
        } catch {
          return null;
        }
      })();
      log.push(`${method} ${url.pathname}${url.search}`);
      if (url.pathname.endsWith("/auth/v1/signup")) return json(200, { id: USER, email: body?.email });
      if (url.pathname.endsWith("/auth/v1/token")) {
        if (url.searchParams.get("grant_type") === "refresh_token") return json(200, session());
        if (body?.email === EMAIL && body?.password === PASSWORD) return json(200, session());
        return json(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
      }
      if (url.pathname.endsWith("/auth/v1/logout")) return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } });
      if (url.pathname.endsWith("/rest/v1/mathwell_records")) {
        if (!/^Bearer access-/.test(req.headers().authorization ?? "")) return json(401, { message: "JWT" });
        if (method === "GET") return json(200, rows.filter((r) => r.user_id === USER));
        if (method === "POST") {
          for (const r of body as Row[]) {
            if (r.user_id !== USER) return json(403, { message: "rls" });
            const at = rows.findIndex((x) => x.profile_id === r.profile_id);
            if (at >= 0) rows[at] = r;
            else rows.push(r);
          }
          return route.fulfill({ status: 201, headers: { "access-control-allow-origin": "*" } });
        }
        if (method === "DELETE") {
          rows.length = 0;
          return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } });
        }
      }
      return json(404, { message: "fake server: 모르는 요청" });
    });
  return { rows, log, attach };
}

const synced = (page: Page) => page.locator('[data-sync-state="ok"]').waitFor({ timeout: 15000 });

export default async function account({ browser, origin, check, shot, errors }: FlowEnv) {
  await check("계정: 기기 A에서 로그인한 아이와 기록이 기기 B에서 이어지고, 고친 것·지운 것이 서로 반영된다", async (notes) => {
    const server = fakeServer();

    // ── 기기 A: 아이(점검)가 있고 공부한 기록이 있다
    const { context: a } = await newContext(browser, { width: 320, signedOut: true });
    await server.attach(a);
    await a.addInitScript(() => {
      // 한 번만 심는다: 아이를 지운 뒤 새로 고칠 때 다시 심으면 "목록에서만 사라진 기록"으로 보여 되살아난다
      if (localStorage.getItem("e2e:seeded")) return;
      localStorage.setItem("e2e:seeded", "1");
      const at = "2026-03-02T01:00:00.000Z";
      const concept = { stepsDone: ["a", "b"], checksDone: [], challengesDone: ["c1"], whysOpened: [], mastered: true, firstVisited: at, lastVisited: at };
      const state = { version: 1, concepts: { "e6-ratio": concept }, xp: 70, days: { "2026-03-02": 70 }, widgetsTried: [], tutorAsks: 0, tests: { "e6-ratio": { best: 80, last: 80, day: "2026-03-02", n: 1 } } };
      localStorage.setItem("mathwell:progress:e2e", JSON.stringify({ state, version: 1 }));
    });
    const pa: Page = await a.newPage();
    await pa.goto(`${origin}${BASE}/me/#account`);
    // 일부러 틀린 비밀번호를 넣는다(이때의 400은 오류로 세지 않는다)
    await logIn(pa, "wrong-password");
    await pa.getByText("이메일이나 비밀번호가 맞지 않아요.").waitFor({ timeout: 10000 }).catch(() => notes.push("틀린 비밀번호 안내가 없음"));
    collectErrors(pa, errors);
    if ((await overflowX(pa)) > 0) notes.push("A: 계정 화면이 옆으로 넘침");
    // 가입하면 메일 확인 안내가 나온다
    await pa.getByRole("tab", { name: "처음이에요(가입)" }).click();
    await pa.locator('[data-account-form] input[type="password"]').fill(PASSWORD);
    await pa.getByRole("button", { name: "가입하기" }).click();
    await pa.getByText("확인 메일을 보냈어요").waitFor({ timeout: 10000 }).catch(() => notes.push("가입 확인 안내가 없음"));
    await logIn(pa);
    await synced(pa).catch(() => notes.push("A: 맞췄다는 표시가 없음"));
    if ((await overflowX(pa)) > 0) notes.push("A: 로그인한 계정 화면이 옆으로 넘침");
    await shot(pa, "account-in");
    const up = server.rows.find((r) => r.profile_id === "e2e");
    if (!up || up.deleted || up.profile.name !== "점검" || (up.data as { xp?: number }).xp !== 70) notes.push(`서버에 올라간 줄이 다름: ${JSON.stringify(up)?.slice(0, 200)}`);

    // ── 기기 B: 아무 기록도 없다. 로그인하면 그 아이가 나타난다
    const b = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ko-KR", reducedMotion: "reduce", signedOut: true });
    await server.attach(b);
    const pb: Page = await b.newPage();
    collectErrors(pb, errors);
    await pb.goto(`${origin}${BASE}/`);
    await logIn(pb);
    const child = pb.getByRole("button", { name: /점검/ });
    await child.waitFor({ timeout: 15000 }).catch(() => notes.push("B: 로그인해도 아이가 나타나지 않음"));
    await shot(pb, "account-picker");
    await child.click();
    await pb.waitForFunction(() => JSON.parse(localStorage.getItem("mathwell:progress:e2e") ?? "{}").state?.xp === 70, null, { timeout: 10000 }).catch(() => notes.push("B: 기록이 이어지지 않음"));
    const got = await pb.evaluate(() => JSON.parse(localStorage.getItem("mathwell:progress:e2e") ?? "{}").state);
    if (!got?.concepts?.["e6-ratio"]?.mastered || got?.tests?.["e6-ratio"]?.best !== 80) notes.push("B: 익힌 개념·단원 평가 점수가 오지 않음");

    // ── B에서 이름을 고치면 A에도 반영된다
    await pb.goto(`${origin}${BASE}/me/`);
    await pb.getByRole("button", { name: "고치기" }).first().click({ timeout: 20000 });
    const name = pb.locator('input[maxlength="10"]').first();
    await name.fill("새이름");
    await pb.getByRole("button", { name: "저장", exact: true }).click();
    for (let i = 0; i < 40 && server.rows.find((r) => r.profile_id === "e2e")?.profile.name !== "새이름"; i++) await pb.waitForTimeout(250);
    if (server.rows.find((r) => r.profile_id === "e2e")?.profile.name !== "새이름") notes.push("B에서 고친 이름이 서버에 올라가지 않음");
    await pa.getByRole("button", { name: "지금 맞추기" }).click();
    await pa.locator("main").getByText("새이름").first().waitFor({ timeout: 10000 }).catch(() => notes.push("A: B에서 고친 이름이 반영되지 않음"));

    // ── A에서 아이를 지우면 서버에 지움 표시가 남고, B에서도 사라진다
    await pa.getByRole("button", { name: "지우기", exact: true }).first().click();
    await pa.getByRole("button", { name: "지울게요" }).click();
    for (let i = 0; i < 60 && !server.rows.find((r) => r.profile_id === "e2e")?.deleted; i++) await pa.waitForTimeout(250);
    const tomb = server.rows.find((r) => r.profile_id === "e2e");
    if (!tomb?.deleted) notes.push("A에서 지운 아이에 지움 표시가 남지 않음");
    else if (Object.keys(tomb.data).length) notes.push("지운 아이의 기록이 서버에 남음");
    await pb.getByRole("button", { name: "지금 맞추기" }).click().catch(() => {});
    await pb.waitForFunction(() => !localStorage.getItem("mathwell:progress:e2e"), null, { timeout: 15000 }).catch(() => notes.push("B: A에서 지운 아이가 그대로 있음"));
    if (server.rows.some((r) => !r.deleted)) notes.push("지운 아이가 서버에 되살아남");
    await a.close();
    await b.close();
  });

  await check("프로필 목록이 깨져도 서버에 맞춰 둔 아이는 지워지지 않고, 이름과 기록이 그대로 돌아온다", async (notes) => {
    const server = fakeServer();
    const { context } = await newContext(browser, { width: 390 });
    await server.attach(context);
    const page: Page = await context.newPage();
    collectErrors(page, errors);
    await page.goto(`${origin}${BASE}/concept/e6-ratio/`);
    await page.locator("#steps-title").waitFor({ timeout: 20000 });
    await settle(page);
    await page.getByRole("button", { name: /^다음 단계/ }).click();
    for (let i = 0; i < 80 && !((server.rows.find((r) => r.profile_id === "e2e")?.data as { xp?: number })?.xp); i++) await page.waitForTimeout(250);
    if (!server.rows.some((r) => r.profile_id === "e2e")) notes.push("기록이 서버에 올라가지 않음");
    await page.evaluate(() => localStorage.setItem("mathwell:profiles", '{"v":1,"profi'));
    await page.reload();
    await page.getByRole("button", { name: /점검/ }).click({ timeout: 15000 }).catch(() => notes.push("목록이 깨진 뒤 아이가 돌아오지 않음"));
    await page.locator("#steps-title").waitFor({ timeout: 20000 }).catch(() => notes.push("돌아온 아이로 레슨이 열리지 않음"));
    const got = await page.evaluate(() => ({
      ids: (JSON.parse(localStorage.getItem("mathwell:profiles") ?? "{}").profiles ?? []).map((p: { id: string }) => p.id).join(),
      steps: JSON.parse(localStorage.getItem("mathwell:progress:e2e") ?? "{}").state?.concepts?.["e6-ratio"]?.stepsDone?.length,
    }));
    if (got.ids !== "e2e" || got.steps !== 1) notes.push(`돌아온 목록·기록이 ${JSON.stringify(got)}`);
    await page.getByRole("button", { name: /지금 공부하는 사람/ }).waitFor({ timeout: 10000 });
    await page.waitForTimeout(1500);
    if (server.rows.some((r) => r.deleted)) notes.push("목록이 깨졌을 뿐인데 서버에 지움 표시가 올라감");
    await context.close();
  });

  await check("로그인하지 않으면 어느 주소든 로그인 화면만 나오고, 로그인하면 열려던 레슨이 열리며, 로그아웃하면 다시 막힌다", async (notes) => {
    const LESSON = "/concept/e6-ratio/";
    const ctx = await browser.newContext({ viewport: { width: 320, height: 760 }, hasTouch: true, locale: "ko-KR", reducedMotion: "reduce", signedOut: true });
    const page: Page = await ctx.newPage();
    collectErrors(page, errors);
    for (const path of ["/", LESSON, "/map/", "/cards/", "/cards/print/", "/review/", "/review/notes/", "/review/test/", "/lab/", "/me/"]) {
      await page.goto(`${origin}${BASE}${path}`);
      await page.locator("[data-login-screen]").waitFor({ timeout: 20000 }).catch(() => notes.push(`${path}: 로그인 화면이 나오지 않음`));
      const inside = await page.locator("#main main").count();
      if (inside !== 1) notes.push(`${path}: 로그인 화면 말고 다른 화면이 ${inside - 1}개 그려짐`);
      if ((await overflowX(page)) > 0) notes.push(`${path}: 로그인 화면이 옆으로 넘침`);
    }
    await shot(page, "login-screen");

    // 로그인하면 열려던 레슨이 열린다(처음이라 이름부터 정한다)
    await page.goto(`${origin}${BASE}${LESSON}`);
    await logIn(page);
    await page.getByRole("textbox", { name: "이름" }).fill("하늘");
    await page.getByRole("button", { name: "시작하기" }).click();
    await page.locator("#steps-title").waitFor({ timeout: 20000 }).catch(() => notes.push("로그인하고 이름을 정해도 레슨이 열리지 않음"));
    await settle(page);
    if (!new URL(page.url()).pathname.endsWith(LESSON)) notes.push(`로그인한 뒤의 주소가 ${page.url()}`);

    // 새로 고쳐도 로그인해 있다
    await page.reload();
    await page.locator("#steps-title").waitFor({ timeout: 20000 }).catch(() => notes.push("새로 고치니 레슨이 열리지 않음"));
    if (await page.locator("[data-login-screen]").count()) notes.push("새로 고치니 다시 로그인하라고 함");

    // 로그아웃하면 다시 막힌다. 이 기기의 기록은 남는다
    await page.goto(`${origin}${BASE}/me/#account`);
    await page.locator("[data-account-in]").getByRole("button", { name: "로그아웃" }).click({ timeout: 20000 });
    await page.locator("[data-login-screen]").waitFor({ timeout: 10000 }).catch(() => notes.push("로그아웃해도 내 기록 화면이 그대로 있음"));
    await page.goto(`${origin}${BASE}${LESSON}`);
    await page.locator("[data-login-screen]").waitFor({ timeout: 20000 }).catch(() => notes.push("로그아웃한 뒤에도 레슨이 열림"));
    if (await page.locator("#steps-title").count()) notes.push("로그아웃한 뒤에도 레슨이 그려짐");
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("mathwell:profiles") ?? "{}").profiles?.length);
    if (kept !== 1) notes.push("로그아웃하니 이 기기의 아이가 사라짐");
    await ctx.close();
  });

  await check("로그인하지 않은 사람에게는 코드가 오기 전에도, 자바스크립트를 꺼도 화면의 내용이 보이지 않는다", async (notes) => {
    const shown = async (page: Page) => (await page.locator("main h1").isVisible()) || (await page.locator("#main").innerText()).trim().length > 0;
    // 코드(조각)를 받지 못한 채: HTML과 첫 그림 전 스크립트뿐이다
    for (const signedOut of [true, false]) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ko-KR", signedOut });
      const page: Page = await ctx.newPage();
      await page.route("**/_next/static/chunks/**", (route: { request: () => { url: () => string }; abort: () => Promise<void>; continue: () => Promise<void> }) =>
        route.request().url().endsWith(".js") ? route.abort() : route.continue(),
      );
      for (const path of ["/concept/e6-ratio/", "/", "/map/"]) {
        await page.goto(`${origin}${BASE}${path}`);
        if ((await shown(page)) === signedOut) notes.push(`${path}: 코드가 오기 전에 ${signedOut ? "로그인하지 않았는데 내용이 보임" : "로그인했는데 내용이 보이지 않음"}`);
      }
      await ctx.close();
    }
    const off = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, locale: "ko-KR" });
    const page: Page = await off.newPage();
    for (const path of ["/concept/e6-ratio/", "/", "/map/"]) {
      await page.goto(`${origin}${BASE}${path}`);
      if (await shown(page)) notes.push(`${path}: 자바스크립트를 끈 브라우저에 내용이 보임`);
    }
    await off.close();
  });
}
