// 머리줄이 좁은 화면에서 넘치지 않는가, 손가락으로 누르는 곳이 44px 이상인가, 그려진 글자의 대비가 4.5:1 이상인가.
import { BASE, collectErrors, profileSeed, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import type { FlowEnv } from "./env";

const WIDTHS = [195, 260, 320, 344, 360, 375, 390, 640];
/** 레벨 1·11·35가 되는 XP(src/lib/progress/store.ts levelOf) */
const XP = [0, 5500, 60000];
const STREAKS = [0, 14, 365];

const dateKey = (ago: number) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function progress(xp: number, streak: number, concepts: Record<string, boolean> = {}) {
  const now = new Date().toISOString();
  return JSON.stringify({
    state: {
      version: 1,
      concepts: Object.fromEntries(
        Object.entries(concepts).map(([id, mastered]) => [
          id,
          { stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered, firstVisited: now, lastVisited: now },
        ]),
      ),
      xp,
      days: Object.fromEntries(Array.from({ length: streak }, (_, i) => [dateKey(i), 5])),
      widgetsTried: [],
      tutorAsks: 0,
    },
    version: 1,
  });
}

/** 열 글자 이름의 프로필(가장 긴 머리줄) */
const longName = () => {
  const s = JSON.parse(profileSeed());
  s.profiles[0].name = "가나다라마바사아자차";
  return JSON.stringify(s);
};

/**
 * 화면 안에서: 44px 미만의 누름 대상과 4.5:1 미만의 글자.
 * 글 속 링크, 그림·위젯(SVG·figure·움직이는 그림·만화 칸), 못 누르는 것은 뺀다. 보이지 않는 ::after로 넓힌 누름 영역은 센다.
 */
function measure() {
  const skip = "svg, figure, [data-anim-player], [data-comic] li, .katex, .sr-only";
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width >= 1 && r.height >= 1 && cs.visibility !== "hidden" && !el.closest(".sr-only");
  };
  const name = (el: Element) => (el.getAttribute("aria-label") || el.textContent || el.tagName).replace(/\s+/g, " ").trim().slice(0, 24);

  const small: string[] = [];
  for (const el of document.querySelectorAll("a[href], button, input:not([type=hidden]), summary, [role=tab]")) {
    if (!shown(el) || el.closest(skip) || (el as HTMLButtonElement).disabled) continue;
    if (el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p, li")) {
      // 지나온 길처럼 글 속에 섞인 링크
      continue;
    }
    let { width, height } = (el.closest("label") ?? el).getBoundingClientRect();
    const after = getComputedStyle(el, "::after");
    if (after.content !== "none" && after.position === "absolute") {
      width = Math.max(width, parseFloat(after.width) || 0);
      height = Math.max(height, parseFloat(after.height) || 0);
    }
    if (width < 43.5 || height < 43.5) small.push(`${name(el)} ${Math.round(width)}x${Math.round(height)}`);
  }

  // color-mix()는 oklab(...)으로 돌아오므로 캔버스에 칠해 RGB를 읽는다
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const rgba = (css: string) => {
    g.clearRect(0, 0, 1, 1);
    g.fillStyle = css;
    g.fillRect(0, 0, 1, 1);
    const [r, gr, b, a] = g.getImageData(0, 0, 1, 1).data;
    return [r, gr, b, a / 255];
  };
  const over = (f: number[], b: number[]) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c: number[]) => {
    const [r, gr, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * gr + 0.0722 * b;
  };

  const faint: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.textContent ?? "").trim();
    const el = n.parentElement;
    if (!text || !el || el.closest(`${skip}, script, style, :disabled, [aria-disabled=true], [aria-hidden=true]`) || !shown(el)) continue;
    const layers: number[][] = [];
    let dim = false;
    for (let e: Element | null = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (+cs.opacity < 1) dim = true; // 일부러 흐리게 한 것(잠긴 카드, 꺼진 설정)
      const c = rgba(cs.backgroundColor);
      if (c[3] > 0 && !layers.some((l) => l[3] >= 1)) layers.push(c);
    }
    if (dim) continue;
    const bg = layers.reverse().reduce((base, layer) => over(layer, base), [250, 248, 243, 1]);
    const cs = getComputedStyle(el);
    const fg = over(rgba(cs.color), bg);
    const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(cs.fontSize);
    const large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) faint.push(`"${text.slice(0, 20)}" ${ratio.toFixed(2)}:1`);
  }
  return { small: [...new Set(small)], faint: [...new Set(faint)] };
}

export default async function header({ browser, origin, check, errors }: FlowEnv) {
  const open = async (width: number, seeds: { profiles: string; progress: string }) => {
    const ctx = await browser.newContext({
      viewport: { width, height: 844 },
      hasTouch: width < 640,
      isMobile: width < 640,
      locale: "ko-KR",
      reducedMotion: "reduce",
    });
    await ctx.addInitScript((s: { profiles: string; progress: string }) => {
      if (!localStorage.getItem("mathwell:profiles")) {
        localStorage.setItem("mathwell:profiles", s.profiles);
        localStorage.setItem("mathwell:progress:e2e", s.progress);
      }
    }, seeds);
    // tsx가 함수에 붙이는 __name이 화면 안(evaluate)에는 없다
    await ctx.addInitScript("window.__name = (f) => f");
    const page: Page = await ctx.newPage();
    collectErrors(page, errors);
    return { ctx, page };
  };

  await check("머리줄: 좁은 폭·높은 레벨·긴 연속일에도 옆으로 넘치지 않고 프로필 단추가 눌린다", async (notes) => {
    for (const width of WIDTHS) {
      const { ctx, page } = await open(width, { profiles: longName(), progress: progress(0, 0) });
      await page.goto(`${origin}${BASE}/review/notes/`);
      for (const xp of XP) {
        for (const streak of STREAKS) {
          await page.evaluate((v: string) => localStorage.setItem("mathwell:progress:e2e", v), progress(xp, streak));
          await page.reload();
          const chip = page.locator('header a[aria-label^="레벨"]');
          await chip.waitFor({ timeout: 15000 });
          const what = `${width}px XP ${xp}·${streak}일`;
          // 이 폭에서 본문이 넘치는지는 여기서 보지 않는다(narrow가 320px부터 본다)
          const over = await page.locator("header").first().evaluate((h: Element) => h.scrollWidth - document.documentElement.clientWidth);
          if (over > 0) notes.push(`${what}: 머리줄이 ${over}px 넘침`);
          const hit = await page.locator('header [aria-haspopup="menu"]').evaluate((b: Element) => {
            const r = b.getBoundingClientRect();
            return r.right <= document.documentElement.clientWidth && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          });
          if (!hit) notes.push(`${what}: 프로필 단추가 화면 밖이거나 가려짐`);
          // 좁아서 접은 정보도 이름에는 남는다
          if (!(await chip.getAttribute("aria-label"))?.includes(`연속 학습 ${streak}일`)) notes.push(`${what}: 칩 이름에 연속일이 없음`);
        }
      }
      await ctx.close();
    }
  });

  // 다음 두 점검이 함께 쓴다(하나만 다시 해도 되게, 먼저 하는 쪽이 잰다)
  const screens = ["/", "/map/", "/concept/e6-ratio/?from=e6-percent", "/review/", "/me/", "/cards/", "/lab/"];
  const found: { path: string; small: string[]; faint: string[] }[] = [];
  const measureAll = async () => {
    if (found.length) return;
    const { ctx, page } = await open(390, {
      profiles: profileSeed(),
      progress: progress(640, 4, { "e6-percent": true, "e6-average": false }),
    });
    for (const path of screens) {
      await page.goto(`${origin}${BASE}${path}`);
      await page.locator('header a[aria-label^="레벨"]').waitFor({ timeout: 15000 });
      if (path.startsWith("/concept/")) await page.waitForSelector("#steps-title", { timeout: 20000 });
      await settle(page);
      await page.waitForTimeout(400);
      found.push({ path, ...(await page.evaluate(measure)) });
    }
    await ctx.close();
  };
  await check("390px 손가락 화면: 머리줄·아래 탭·대표 화면의 누름 대상이 44px 이상", async (notes) => {
    await measureAll();
    for (const f of found) if (f.small.length) notes.push(`${f.path}: ${f.small.slice(0, 5).join(" / ")}${f.small.length > 5 ? ` 외 ${f.small.length - 5}` : ""}`);
  });

  await check("대표 화면에 그려진 글자의 대비가 4.5:1 이상(그림·위젯 제외)", async (notes) => {
    await measureAll();
    if (found.length !== screens.length) notes.push("화면을 다 재지 못함");
    for (const f of found) if (f.faint.length) notes.push(`${f.path}: ${f.faint.slice(0, 4).join(" / ")}${f.faint.length > 4 ? ` 외 ${f.faint.length - 4}` : ""}`);
  });
}
