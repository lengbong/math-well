// e2e 공용 도구: 정적 서버, 브라우저 준비(로그인해 두기·프로필 심기), 화면 점검.
// Playwright는 전역 설치본을 쓴다(의존성에 넣지 않는다).
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
/** 앱이 놓인 하위 경로. 빌드할 때와 같은 값을 쓴다 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "/math-well";
const OUT = join(ROOT, "out");

export function loadPlaywright() {
  try {
    return require("playwright");
  } catch {
    console.error("Playwright를 찾지 못했어요. 전역으로 설치돼 있어야 해요(npm i -g playwright && npx playwright install chromium).");
    process.exit(2);
  }
}

/* ───────── 명령줄 ───────── */

/** --width=390 --only=a,b --port=3141 --headed --verbose 같은 것을 읽는다 */
export function parseArgs(argv = process.argv.slice(2)) {
  const o = {};
  for (const a of argv) {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    if (m) o[m[1]] = m[2] ?? true;
  }
  return o;
}

/** 레슨 파일 목록 = 점검할 개념 id(이름에 점이 없다 — registry.gen.ts·summaries.test.ts는 레슨이 아니다) */
export function lessonIds(only) {
  const ids = readdirSync(join(ROOT, "src/content/lessons"))
    .filter((f) => /^[^.]+\.ts$/.test(f))
    .map((f) => f.replace(/\.ts$/, ""))
    .sort();
  if (!only || only === true) return ids;
  const want = String(only).split(",").map((s) => s.trim()).filter(Boolean);
  return ids.filter((id) => want.some((w) => id === w || (w.endsWith("*") && id.startsWith(w.slice(0, -1)))));
}

/* ───────── 정적 서버: out/ 을 /math-well/ 아래에 ───────── */

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".map": "application/json",
};

export async function startServer(preferred) {
  if (!existsSync(join(OUT, "index.html"))) {
    console.error("out/ 이 없어요. 먼저 배포 빌드를 하세요:\n  NEXT_PUBLIC_BASE_PATH=/math-well npm run build");
    process.exit(2);
  }
  // 하위 경로로 빌드됐는지 확인(아니면 _next 파일을 못 찾아 모든 레슨이 실패한다)
  const html = readFileSync(join(OUT, "index.html"), "utf8");
  if (!html.includes(`${BASE}/_next/`)) {
    console.error(`out/ 이 ${BASE} 하위 경로로 빌드되지 않았어요. 다시 빌드하세요:\n  NEXT_PUBLIC_BASE_PATH=${BASE} npm run build`);
    process.exit(2);
  }
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    let p = decodeURIComponent(url.pathname);
    if (p === "/" || p === "") {
      res.writeHead(302, { location: `${BASE}/` });
      return res.end();
    }
    if (!p.startsWith(BASE + "/") && p !== BASE) {
      res.writeHead(404);
      return res.end("not under base path");
    }
    p = p.slice(BASE.length) || "/";
    let file = normalize(join(OUT, p));
    if (!file.startsWith(OUT)) {
      res.writeHead(403);
      return res.end();
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    else if (!existsSync(file) && existsSync(file + ".html")) file = file + ".html";
    if (!existsSync(file)) {
      res.writeHead(404, { "content-type": TYPES[".html"] });
      return res.end(readFileSync(join(OUT, "404.html")));
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  const ports = preferred ? [Number(preferred)] : [3141, 3142, 3143, 3144, 3145, 3146, 3147, 3148, 3149];
  for (const port of ports) {
    const ok = await new Promise((r) => {
      server.once("error", () => r(false));
      server.listen(port, "127.0.0.1", () => r(true));
    });
    if (ok) return { server, origin: `http://127.0.0.1:${port}`, port };
  }
  console.error(`정적 서버를 띄울 포트가 없어요(${ports.join(", ")}).`);
  process.exit(2);
}

/* ───────── 브라우저 ───────── */

const schoolYear = (d = new Date()) => (d.getMonth() >= 2 ? d.getFullYear() : d.getFullYear() - 1);

/** "누가 공부하나요?"를 건너뛰도록 프로필 하나를 심는다(src/lib/progress/profiles.ts 형식). */
export function profileSeed(grade = "e6") {
  const profile = { id: "e2e", name: "점검", grade, gradeYear: schoolYear(), color: "brand", createdAt: new Date().toISOString() };
  return JSON.stringify({ v: 1, profiles: [profile], lastId: "e2e" });
}

/** 점검이 쓰는 가짜 계정 */
export const ACCOUNT = { id: "11111111-1111-4111-8111-111111111111", email: "parent@example.com", password: "well-1234" };

/**
 * 로그인해야 앱이 열린다. 그래서 새 창 묶음(context)마다 로그인해 둔 것처럼 표(src/lib/sync/auth.ts 형식)를 심고,
 * 계정 서버(Supabase)로 가는 요청은 가짜가 받는다 — 진짜 서버에는 가지 않는다. 올린 줄은 기억하지 않는다(늘 빈 서버):
 * 점검이 기기의 기록을 바꿔 써도 서버의 옛 기록과 합쳐지지 않게. 기기끼리 맞추는 것은 flows/account.ts가 제 가짜 서버로 본다.
 * 로그인도 받아 준다(ACCOUNT의 이메일·비밀번호) — 저장이 막혀 표를 심지 못하는 점검은 화면에서 로그인한다(logIn).
 * 표는 한 번만 심는다: 점검이 로그아웃하면 새로 고쳐도 로그아웃된 채다.
 * 로그인하지 않은 채로 시작하려면 browser.newContext({ …, signedOut: true }).
 */
async function signIn(context, signedOut) {
  if (!signedOut) {
    await context.addInitScript((user) => {
      try {
        if (localStorage.getItem("e2e:signed-in")) return;
        localStorage.setItem("e2e:signed-in", "1");
        const session = { userId: user.id, email: user.email, accessToken: "access-0", refreshToken: "refresh-0", expiresAt: Math.floor(Date.now() / 1000) + 86400 };
        localStorage.setItem("mathwell:account", JSON.stringify(session));
      } catch {
        /* 저장이 막힌 브라우저 */
      }
    }, ACCOUNT);
  }
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  let n = 0;
  // 창 묶음을 닫는 중에 받던 요청은 버린다(닫힌 뒤의 오류로 전체가 죽지 않게)
  await context.route(/supabase\.co\//, (route) => answer(route).catch(() => {}));
  async function answer(route) {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();
    const json = (status, body) => route.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
    const empty = (status) => route.fulfill({ status, headers: cors });
    if (method === "OPTIONS") return empty(204);
    let body = null;
    try {
      body = JSON.parse(req.postData() ?? "null");
    } catch {
      /* 본문 없음 */
    }
    if (url.pathname.endsWith("/auth/v1/token")) {
      if (url.searchParams.get("grant_type") !== "refresh_token" && (body?.email !== ACCOUNT.email || body?.password !== ACCOUNT.password)) {
        return json(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
      }
      n++;
      return json(200, { access_token: `access-${n}`, refresh_token: `refresh-${n}`, expires_in: 86400, user: { id: ACCOUNT.id, email: ACCOUNT.email } });
    }
    if (url.pathname.endsWith("/auth/v1/logout")) return empty(204);
    if (url.pathname.endsWith("/rest/v1/mathwell_records")) {
      if (method === "GET") return json(200, []);
      if (method === "POST") return empty(201);
      if (method === "DELETE") return empty(204);
    }
    return json(404, { message: "가짜 계정 서버: 모르는 요청" });
  }
}

/** 로그인 화면(또는 계정 칸)에서 가짜 계정으로 로그인한다 */
export async function logIn(page, password = ACCOUNT.password) {
  const form = page.locator("[data-account-form]");
  await form.waitFor({ timeout: 20000 });
  await form.locator('input[type="email"]').fill(ACCOUNT.email);
  await form.locator('input[type="password"]').fill(password);
  await form.getByRole("button", { name: "로그인", exact: true }).click();
}

export async function newBrowser(args = {}) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ headless: !args.headed });
  const open = browser.newContext.bind(browser);
  browser.newContext = async ({ signedOut = false, ...options } = {}) => {
    const context = await open(options);
    await signIn(context, signedOut);
    return context;
  };
  const { context, width, mobile } = await newContext(browser, args);
  return { browser, context, width, mobile };
}

/** 깨끗한 기록으로 새 창 묶음(context)을 연다. 프로필을 심고 위젯 상태 엿보기를 켠다. args.signedOut이면 로그인하지 않은 채로 */
export async function newContext(browser, args = {}) {
  const width = Number(args.width) || 1280;
  const mobile = width < 640;
  const context = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 900 },
    deviceScaleFactor: 1,
    hasTouch: mobile,
    locale: "ko-KR",
    reducedMotion: "reduce",
    signedOut: !!args.signedOut,
  });
  const seed = profileSeed();
  await context.addInitScript((s) => {
    try {
      if (!localStorage.getItem("mathwell:profiles")) localStorage.setItem("mathwell:profiles", s);
    } catch {
      /* 무시 */
    }
    // 위젯 상태 엿보기(src/widgets/kit/hooks.ts useReportState가 이 함수가 있을 때만 부른다)
    window.__mwStates = [];
    window.__mwProbe = (state) => window.__mwStates.push({ t: Date.now(), state });
  }, seed);
  return { context, width, mobile };
}

/** 페이지 오류 모으기. errors 배열에 사람이 읽을 문장으로 넣는다. */
export function collectErrors(page, errors) {
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() === "error") errors.push(`console.error: ${text}`);
    else if (m.type() === "warning" && /katex|latex|no character metrics/i.test(text)) errors.push(`KaTeX 경고: ${text}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes("favicon")) errors.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  page.on("requestfailed", (r) => {
    const f = r.failure()?.errorText ?? "";
    if (!/ERR_ABORTED/.test(f)) errors.push(`요청 실패: ${r.url()} ${f}`);
  });
}

/** 레슨 화면이 다 그려질 때까지(뼈대·위젯 불러오는 중이 사라질 때까지) */
export async function settle(page, timeout = 15000) {
  await page.waitForFunction(
    () => !document.querySelector('[aria-label="레슨을 불러오는 중"]') && !document.querySelector('main [aria-label="불러오는 중"]'),
    null,
    { timeout },
  );
  await page.waitForTimeout(120);
}

/**
 * 화면 점검. scope(css)는 살펴볼 범위. 문제 목록(문장)을 돌려준다.
 * - KaTeX 오류(.katex-error), 렌더링 안 된 $·\명령, 없는 위젯, 레슨 불러오기 실패
 * - 문서 가로 넘침, 위젯 틀 안에서 잘린 내용(가로)
 */
export async function inspect(page, scope = "main") {
  return page.evaluate((scopeSel) => {
    const out = [];
    const root = document.querySelector(scopeSel) ?? document.body;
    const short = (s) => s.replace(/\s+/g, " ").trim().slice(0, 90);
    for (const el of root.querySelectorAll(".katex-error")) out.push(`KaTeX 오류: ${short(el.getAttribute("title") ?? el.textContent ?? "")}`);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest(".katex, script, style, textarea, input, code, [data-e2e-ignore]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent ?? "";
      if (t.includes("$")) out.push(`렌더링 안 된 $: "${short(t)}"`);
      else if (/\\(frac|times|div|cdot|le|ge|neq|pi|sqrt|text|left|right|quad|dfrac)\b/.test(t)) out.push(`렌더링 안 된 TeX 명령: "${short(t)}"`);
    }
    for (const el of root.querySelectorAll("[data-missing]")) out.push(`없는 위젯·그림: ${el.getAttribute("data-missing")}`);
    for (const el of root.querySelectorAll("[data-fail]:not([data-missing])")) out.push(`위젯·그림을 보여 주지 못함: ${short(el.textContent || el.getAttribute("aria-label") || "")}`);
    if (/레슨을 불러오지 못했어요/.test(root.textContent ?? "")) out.push("레슨을 불러오지 못함");
    const de = document.documentElement;
    if (de.scrollWidth > de.clientWidth + 1) {
      // 범인 찾기: 화면 오른쪽 밖으로 나간 가장 바깥 요소
      const vw = de.clientWidth;
      const culprits = [];
      for (const el of document.body.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        if (r.right > vw + 1 && r.width > 0 && !(el.parentElement && el.parentElement.getBoundingClientRect().right > vw + 1)) {
          culprits.push(`${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(" ").slice(0, 3).join(".")} (오른쪽 ${Math.round(r.right)}px)`);
        }
        if (culprits.length >= 3) break;
      }
      out.push(`문서 가로 넘침: ${de.scrollWidth}px > ${de.clientWidth}px · ${culprits.join(", ")}`);
    }
    for (const fig of root.querySelectorAll("figure.overflow-hidden")) {
      if (fig.scrollWidth > fig.clientWidth + 2) {
        const host = fig.closest("li, section");
        out.push(`위젯 틀 안 가로 잘림: ${fig.scrollWidth}px > ${fig.clientWidth}px · ${short(host?.querySelector("h3, button")?.textContent ?? "")}`);
      }
    }
    return out;
  }, scope);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
