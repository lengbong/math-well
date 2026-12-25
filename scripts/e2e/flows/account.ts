// 계정과 기기 간 맞추기: `npm run e2e:flows -- --only=account`
//
// 진짜 서버에는 가지 않는다. 두 기기(브라우저 창 묶음 둘)가 같은 가짜 서버(아래 fakeServer)를 본다.
// - 기기 A에서 로그인하면 아이와 기록이 서버에 올라가는가
// - 기록이 없는 기기 B에서 로그인하면 그 아이가 나타나고 기록이 이어지는가
// - B에서 이름을 고치면 A에도 반영되는가, A에서 아이를 지우면 B에서도 사라지는가
// - 틀린 비밀번호·가입 확인 안내가 나오는가, 좁은 폭에서 넘치지 않는가
import { BASE, collectErrors, newContext } from "../lib.mjs";
import type { Page } from "../recipes";
import { overflowX, type FlowEnv } from "./env";

const EMAIL = "parent@example.com";
const PASSWORD = "well-1234";
const USER = "11111111-1111-4111-8111-111111111111";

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

async function logIn(page: Page, password = PASSWORD) {
  const form = page.locator("[data-account-form]");
  await form.waitFor({ timeout: 20000 });
  await form.locator('input[type="email"]').fill(EMAIL);
  await form.locator('input[type="password"]').fill(password);
  await form.getByRole("button", { name: "로그인", exact: true }).click();
}

const synced = (page: Page) => page.locator('[data-sync-state="ok"]').waitFor({ timeout: 15000 });

export default async function account({ browser, origin, check, shot, errors }: FlowEnv) {
  await check("계정: 기기 A에서 로그인한 아이와 기록이 기기 B에서 이어지고, 고친 것·지운 것이 서로 반영된다", async (notes) => {
    const server = fakeServer();

    // ── 기기 A: 아이(점검)가 있고 공부한 기록이 있다
    const { context: a } = await newContext(browser, { width: 320 });
    await server.attach(a);
    await a.addInitScript(() => {
      if (localStorage.getItem("mathwell:progress:e2e")) return;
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
    const b = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ko-KR", reducedMotion: "reduce" });
    await server.attach(b);
    const pb: Page = await b.newPage();
    collectErrors(pb, errors);
    await pb.goto(`${origin}${BASE}/`);
    await pb.getByRole("button", { name: /다른 기기에서 하던 기록이 있어요/ }).click({ timeout: 20000 });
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
}
