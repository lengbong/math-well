// 가장 좁은 휴대폰에서 옆으로 밀리는 화면이 없는가: `npm run e2e:flows -- --only=narrow`
//
// - 폭 320px에서 레슨을 모두 열어 첫 화면(머리말·도입·1단계·왜? 질문·도전 과제 제목)을 본다. 넘치면 어느 레슨의 무엇이 몇 px인지 적는다
// - 폭 320·360px에서 홈·지도·도감·내 기록·복습·오답 노트·실험실을 빈 기록과 많이 배운 기록으로 본다
//   (첫 등록 화면은 core, 머리줄은 header가 본다)
//
// 단계·왜?·도전 과제를 펼친 뒤의 넘침은 레슨 점검의 몫이다: `npm run e2e -- --width=320`(모두 보면 20분쯤)
import { lessonLoaders } from "../../../src/content/lessons/registry.gen";
import { widgetLoaders } from "../../../src/widgets/registry.gen";
import type { ConceptProgress, ProgressData } from "../../../src/lib/progress/store";
import { addDays, todayKey } from "../../../src/lib/review/dates";
import { lessonQuestions } from "../../../src/lib/review/questions";
import { BASE, collectErrors, lessonIds, profileSeed } from "../lib.mjs";
import type { Page } from "../recipes";
import type { FlowEnv } from "./env";

/** 함께 여는 탭 수 */
const TABS = 4;

const SCREENS: [name: string, path: string][] = [
  ["홈", "/"],
  ["지도", "/map/"],
  ["도감", "/cards/"],
  ["내 기록", "/me/"],
  ["복습", "/review/"],
  ["오답 노트", "/review/notes/"],
  ["실험실", "/lab/"],
];

/** mark가 보이고 "불러오는 중"인 자리가 하나도 없는가 */
const isReady = (mark: string) =>
  !!document.querySelector(mark) &&
  !document.querySelector('#main [aria-busy="true"], #main [aria-label$="불러오는 중"], #main .animate-pulse');

const fits = () => document.documentElement.scrollWidth <= document.documentElement.clientWidth;

/** 화면 안에서: 옆으로 넘친 px와, 가장 멀리 나간 것(어느 구역의 어느 줄에 있는 무엇인지). 안 넘치면 null */
async function measure(): Promise<{ px: number; what: string } | null> {
  const de = document.documentElement;
  // 자리를 잡아 봐야 글꼴(KaTeX)을 받기 시작한다. 글꼴이 오고, 제 폭을 재는 위젯이 다시 그린 다음에 잰다
  void de.scrollWidth;
  await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const px = de.scrollWidth - de.clientWidth;
  if (px <= 0) return null;

  // 문서를 넓히지 않는 것: 화면에 붙인 것(fixed), 옆으로 미는 상자나 넘침을 자르는 상자 안에 있는 것.
  // absolute는 제 기준 상자보다 안쪽에 있는 그런 상자에는 잡히지 않는다(그래서 눈에 안 보이는 글이 문서를 넓히곤 한다)
  const held = (el: Element) => {
    let at = getComputedStyle(el).position;
    for (let p = el.parentElement; p && p !== document.body && at !== "fixed"; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (at === "absolute" && cs.position === "static" && cs.transform === "none") continue;
      if (cs.overflowX !== "visible") return true;
      at = cs.position;
    }
    return at === "fixed";
  };
  let worst: Element | null = null;
  let far = de.clientWidth;
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    const right = r.right + window.scrollX;
    if (r.width && r.height && right > far + 0.5 && !held(el)) [worst, far] = [el, right];
  }
  if (!worst) return { px, what: "무엇인지 찾지 못함" };
  worst.scrollIntoView({ block: "center" }); // 찍을 때 보이게

  /** 보이는 글(KaTeX의 숨은 원문은 뺀다) */
  const say = (el: Element | null | undefined, max: number) => {
    const copy = el?.cloneNode(true) as Element | undefined;
    copy?.querySelectorAll(".katex-mathml, .sr-only, style").forEach((x) => x.remove());
    const t = (copy?.textContent ?? "").replace(/\s+/g, " ").trim();
    return t.length > max ? `${t.slice(0, max)}…` : t;
  };
  const part = worst.closest("section, nav, header, main");
  const title = part?.getAttribute("aria-label") || say(document.getElementById(part?.getAttribute("aria-labelledby") ?? ""), 20);
  const row = worst.closest("button, a, li, p, h1, h2, h3, h4, figure, td");
  const name = [worst.tagName.toLowerCase(), ...[...worst.classList].slice(0, 2)].join(".");
  return { px, what: `${title ? `${title} · ` : ""}${row ? `"${say(row, 60)}" 줄의 ` : ""}${name} "${say(worst, 30)}"` };
}

/** 많이 배운 기록: 모두 익히고(몇 개는 배우는 중) 복습이 밀려 있고, 모든 문제가 오답 노트에 있다 */
async function heavyRecord(): Promise<string> {
  const today = todayKey();
  const at = new Date().toISOString();
  const concepts: Record<string, ConceptProgress> = {};
  for (const [i, id] of lessonIds().entries()) {
    const lesson = (await lessonLoaders[id]()).default;
    const learning = i % 9 === 4;
    concepts[id] = {
      stepsDone: lesson.steps.slice(0, learning ? 1 : undefined).map((s) => s.id),
      checksDone: [],
      challengesDone: learning ? [] : lesson.challenges.map((c) => c.id),
      whysOpened: [],
      mastered: !learning,
      firstVisited: at,
      lastVisited: at,
      qs: Object.fromEntries(lessonQuestions(lesson).map((q, k) => [q.key, { note: 1, ...(k % 3 ? { miss: 1 } : { hints: 3 }) }])),
      ...(learning ? {} : { review: { stage: i % 5, due: addDays(today, (i % 4) - 2), log: [addDays(today, -(i % 60))] } }),
    };
  }
  const data: ProgressData = {
    version: 1,
    concepts,
    xp: 60000,
    days: Object.fromEntries(Array.from({ length: 365 }, (_, i) => [addDays(today, -i), 5 + ((i * 37) % 120)])),
    widgetsTried: Object.keys(widgetLoaders),
    tutorAsks: 12,
  };
  return JSON.stringify({ state: data, version: 1 });
}

/** 가장 긴 이름의 고3 */
const seniorProfile = () => {
  const s = JSON.parse(profileSeed("h3"));
  s.profiles[0].name = "가나다라마바사아자차";
  return JSON.stringify(s);
};

export default async function narrow({ browser, origin, check, shot, errors }: FlowEnv) {
  /** 탭 여러 개로 나눠 열어, 옆으로 넘치면 notes에 적는다 */
  async function sweep(
    notes: string[],
    width: number,
    seed: { profiles: string; progress?: string },
    list: { name: string; path: string; mark: string }[],
  ) {
    // isMobile은 켜지 않는다: 켜면 넘친 만큼 화면을 줄여 보여 줘서 학생이 겪는 것과 다르다
    const ctx = await browser.newContext({ viewport: { width, height: 760 }, hasTouch: true, locale: "ko-KR", reducedMotion: "reduce" });
    await ctx.addInitScript((s: { profiles: string; progress?: string }) => {
      if (localStorage.getItem("mathwell:profiles")) return;
      localStorage.setItem("mathwell:profiles", s.profiles);
      if (s.progress) localStorage.setItem("mathwell:progress:e2e", s.progress);
    }, seed);
    // tsx가 함수에 붙이는 __name이 화면 안(evaluate)에는 없다
    await ctx.addInitScript("window.__name = (f) => f");

    const left = list.entries();
    const found: [at: number, note: string][] = [];
    const tab = async () => {
      const page: Page = await ctx.newPage();
      const mine: string[] = [];
      collectErrors(page, mine);
      for (const [at, { name, path, mark }] of left) {
        try {
          await page.goto(`${origin}${BASE}${path}`, { waitUntil: "commit" });
          await page.waitForFunction(isReady, mark, { timeout: 20000 });
          let over = await page.evaluate(measure);
          if (over) {
            // 그리는 사이에 잠깐 넓었던 것이 아니라 그대로 남아 있을 때만 적는다
            await page.waitForFunction(fits, null, { timeout: 1000 }).catch(() => {});
            over = await page.evaluate(measure);
          }
          if (over) {
            found.push([at, `${name}: ${over.px}px 넘침 — ${over.what}`]);
            await shot(page, name);
          }
        } catch (e) {
          found.push([at, `${name}: 열리지 않음 — ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`]);
        }
        errors.push(...mine.splice(0).map((m) => `${name}: ${m}`));
      }
      await page.close();
    };
    await Promise.all(Array.from({ length: TABS }, tab));
    await ctx.close();
    notes.push(...found.sort((a, b) => a[0] - b[0]).map(([, note]) => note));
  }

  await check("폭 320px에서 어느 레슨도 첫 화면이 옆으로 넘치지 않는다", async (notes) => {
    const lessons = lessonIds().map((id) => ({ name: id, path: `/concept/${id}/`, mark: "#ch-title" }));
    await sweep(notes, 320, { profiles: profileSeed() }, lessons);
  });

  await check("폭 320·360px에서 홈·지도·도감·내 기록·복습·오답 노트·실험실이 옆으로 넘치지 않는다(빈 기록·많이 배운 기록)", async (notes) => {
    const seeds = [
      { who: "빈 기록", profiles: profileSeed() },
      { who: "많이 배운 기록", profiles: seniorProfile(), progress: await heavyRecord() },
    ];
    for (const width of [320, 360]) {
      for (const { who, ...seed } of seeds) {
        const list = SCREENS.map(([name, path]) => ({ name: `${name} ${width}px(${who})`, path, mark: 'header a[aria-label^="레벨"]' }));
        await sweep(notes, width, seed, list);
      }
    }
  });
}
