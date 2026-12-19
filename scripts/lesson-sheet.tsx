/**
 * 레슨 사진첩: 레슨마다 도입 만화 · 움직이는 그림(장면마다 멈춘 그림) · 마무리 컷과 한 장 정리 카드를
 * 실제 앱 부품(ComicStrip · AnimStill · SummaryCard)과 앱 CSS(Tailwind)로 그려 부분마다 PNG로 찍는다.
 * 개발 서버 없이 react-dom/server로 그리고, 전역 Playwright(Chromium)로 찍는다.
 *
 *   npm run sheet:lesson -- e6-ratio [m2-* …] [--out <폴더>] [--phone]
 *
 * --phone: 폭 390px(휴대폰), 2배로 찍는다 — 글자가 읽히는지 볼 때.
 * 찍는 것: <id>.hook.png(도입 만화) · <id>.anim-1.png …(그림마다, 표지 + 장면마다 멈춘 그림과 자막) · <id>.wrap.png(마무리 컷 + 카드)
 * 함께 알려 주는 것: 가로 넘침, 수식으로 그려지지 않은 $, 없는 그림.
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { CONCEPTS } from "../src/content/concepts";
import { lessonLoaders } from "../src/content/lessons/registry.gen";
import type { Block, ComicPanel, Lesson } from "../src/content/types";
import { AnimStill, cachedAnim, primeAnimsFromRegistry, restTime } from "../src/anims/kit";
import { ComicStrip } from "../src/story";
import { SummaryCard } from "../src/components/cards/SummaryCard";
import { Md } from "../src/components/common/Md";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ───────── 명령줄 ───────── */

const argv = process.argv.slice(2);
const patterns: string[] = [];
let outDir = join(tmpdir(), "lesson-sheet");
let phone = false;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--phone") phone = true;
  else if (a === "--out") outDir = resolve(argv[++i] ?? outDir);
  else if (a.startsWith("--out=")) outDir = resolve(a.slice(6));
  else if (a.startsWith("--")) {
    console.error(`모르는 옵션 ${a} — 쓸 수 있는 것: --out <폴더>, --phone`);
    process.exit(2);
  } else patterns.push(...a.split(",").filter(Boolean));
}
if (!patterns.length) {
  console.error("찍을 레슨 id를 적어 주세요. 예: npm run sheet:lesson -- e6-ratio m2-*");
  process.exit(2);
}
const allIds = Object.keys(lessonLoaders).sort();
const ids = allIds.filter((id) => patterns.some((p) => (p.endsWith("*") ? id.startsWith(p.slice(0, -1)) : id === p)));
if (!ids.length) {
  console.error(`맞는 레슨이 없어요: ${patterns.join(", ")}`);
  process.exit(2);
}
const WIDTH = phone ? 390 : 1280;
const byId = new Map(CONCEPTS.map((c) => [c.id, c]));

/* ───────── 레슨 안의 그림 찾기 ───────── */

type AnimUse = { anim: string; params?: Record<string, unknown>; caption?: string; where: string };

function animsIn(blocks: Block[], where: string, out: AnimUse[]) {
  blocks.forEach((b, i) => {
    const at = `${where}.${i}`;
    if (b.type === "anim") out.push({ anim: b.anim, params: b.params, caption: b.caption, where: at });
    if (b.type === "reveal") animsIn(b.blocks, at, out);
  });
}

function namesIn(lesson: Lesson, uses: AnimUse[]): string[] {
  const names = new Set(uses.map((u) => u.anim));
  if (lesson.summary) names.add(lesson.summary.picture.anim);
  const panels: ComicPanel[] = [...(lesson.hook.comic ?? []), ...(lesson.outro ?? [])];
  for (const p of panels) if (p.prop && "anim" in p.prop) names.add(p.prop.anim);
  return [...names];
}

/* ───────── 그리기 ───────── */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function section(id: string, title: string, inner: string) {
  return `<section id="${id}" class="rounded-3xl border border-line bg-surface p-4 sm:p-6">
  <h2 class="mb-3 text-sm font-semibold text-ink-faint">${esc(title)}</h2>
  ${inner}
</section>`;
}

function animSection(use: AnimUse, k: number, stepTitle: string): string {
  const mod = cachedAnim(use.anim);
  if (!mod) return section(`anim-${k}`, `움직이는 그림 ${k} · ${use.anim}`, `<p class="text-bad">그림 "${esc(use.anim)}"을 찾지 못했어요.</p>`);
  const { meta } = mod;
  const frames: { t: number; label: string; caption?: string }[] = [{ t: 0, label: "표지(t=0)" }];
  if (meta.duration > 0)
    meta.chapters.forEach((c, i) =>
      frames.push({ t: restTime(meta, i), label: `${i + 1}/${meta.chapters.length} 멈춘 그림 · ${restTime(meta, i).toFixed(2)}초`, caption: c.caption }),
    );
  const cell = (f: (typeof frames)[number]) => `<figure class="m-0 rounded-2xl border border-line bg-paper p-2">
  ${renderToStaticMarkup(<AnimStill anim={use.anim} t={f.t} params={use.params} className="block h-auto w-full" />)}
  <figcaption class="mt-1 px-1 text-[13px] text-ink-faint">${esc(f.label)}</figcaption>
  ${f.caption ? `<div class="px-1 pb-1 text-[15px] leading-relaxed text-ink">${renderToStaticMarkup(<Md>{f.caption}</Md>)}</div>` : ""}
</figure>`;
  // 휴대폰은 길어지니 4칸씩 나눠 찍는다(읽을 수 있는 크기로)
  const per = phone ? 4 : 8;
  const groups: string[] = [];
  for (let g = 0; g * per < frames.length; g++)
    groups.push(
      `<div id="anim-${k}-${g + 1}" class="grid gap-3 ${phone ? "grid-cols-1" : "grid-cols-2"}">${frames.slice(g * per, (g + 1) * per).map(cell).join("")}</div>`,
    );
  const head = `<p class="mb-1 text-[15px] font-semibold text-ink">${esc(meta.title)}</p>
<p class="mb-3 text-[13px] text-ink-faint">${esc(use.anim)} · ${esc(use.where)} (${esc(stepTitle)}) · ${meta.duration}초 · 장면 ${meta.chapters.length}개</p>
${use.caption ? `<div class="mb-3 text-[15px] text-ink-soft">블록 설명: ${renderToStaticMarkup(<Md>{use.caption}</Md>)}</div>` : ""}`;
  return section(`anim-${k}`, `움직이는 그림 ${k}`, `${head}<div class="space-y-3">${groups.join("")}</div>`);
}

/** 찍을 부분: 휴대폰에서 그림이 여러 묶음이면 첫 묶음은 머리글과 함께(section), 나머지는 묶음만 */
const animShots = (k: number, frames: number) => {
  const per = phone ? 4 : 8;
  const n = Math.max(1, Math.ceil(frames / per));
  return n === 1 ? [`anim-${k}`] : Array.from({ length: n }, (_, g) => (g === 0 ? `anim-${k}` : `anim-${k}-${g + 1}`));
};

function lessonHtml(id: string, lesson: Lesson, uses: AnimUse[], css: string): { html: string; sections: string[] } {
  const concept = byId.get(id)!;
  const parts: string[] = [];
  const sections: string[] = [];

  const hookInner = `<p class="mb-1 text-xs font-semibold text-brand">도입</p>
<h3 class="mb-3 text-xl font-bold text-ink">${esc(lesson.hook.title)}</h3>
${lesson.hook.comic?.length ? renderToStaticMarkup(<ComicStrip panels={lesson.hook.comic} grade={concept.grade} label="도입 만화" stack />) : `<p class="text-bad">도입 만화(hook.comic)가 없어요.</p>`}
<div class="mt-3 text-[15px] leading-relaxed text-ink-soft">${renderToStaticMarkup(<Md>{lesson.hook.md}</Md>)}</div>`;
  parts.push(section("hook", "도입 만화 · hook.md", hookInner));
  sections.push("hook");

  uses.forEach((u, i) => {
    const stepId = u.where.split(".")[0];
    const step = lesson.steps.find((s) => s.id === stepId);
    parts.push(animSection(u, i + 1, step?.title ?? stepId));
    const meta = cachedAnim(u.anim)?.meta;
    sections.push(...animShots(i + 1, meta ? 1 + (meta.duration > 0 ? meta.chapters.length : 0) : 1));
  });
  if (!uses.length) {
    parts.push(section("anim-0", "움직이는 그림", `<p class="text-bad">단계 본문에 움직이는 그림(anim 블록)이 없어요.</p>`));
    sections.push("anim-0");
  }

  const wrapInner = `${lesson.outro?.length ? renderToStaticMarkup(<ComicStrip panels={lesson.outro} grade={concept.grade} label="마무리 컷" stack />) : `<p class="text-bad">마무리 컷(outro)이 없어요.</p>`}
<div class="mt-5 flex flex-wrap items-start gap-5">
  ${lesson.summary ? renderToStaticMarkup(<SummaryCard concept={concept} summary={lesson.summary} collected />) : `<p class="text-bad">한 장 정리(summary)가 없어요.</p>`}
  ${lesson.summary ? `<div class="w-[200px]">${renderToStaticMarkup(<SummaryCard concept={concept} summary={lesson.summary} collected variant="mini" />)}</div>` : ""}
</div>`;
  parts.push(section("wrap", "마무리 컷 · 한 장 정리", wrapInner));
  sections.push("wrap");

  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(id)}</title><style>${css}</style></head>
<body class="bg-paper text-ink antialiased">
<div class="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6">
<h1 class="text-lg font-semibold">${esc(id)} · ${esc(concept.title)} <span class="text-sm font-normal text-ink-faint">${phone ? "휴대폰 390px" : "데스크톱 1280px"}</span></h1>
${parts.join("\n")}
</div></body></html>`;
  return { html, sections };
}

/* ───────── 앱 CSS(Tailwind) ───────── */

async function appCss(): Promise<string> {
  const req = createRequire(join(ROOT, "package.json"));
  const { compile } = (await import(pathToFileURL(req.resolve("@tailwindcss/node")).href)) as typeof import("@tailwindcss/node");
  const { Scanner } = req("@tailwindcss/oxide") as typeof import("@tailwindcss/oxide");
  const cssPath = join(ROOT, "src/app/globals.css");
  const compiler = await compile(readFileSync(cssPath, "utf8"), { base: dirname(cssPath), onDependency: () => {} });
  const sources =
    compiler.root === "none" ? [] : compiler.root === null ? [{ base: ROOT, pattern: "**/*", negated: false }] : [{ ...compiler.root, negated: false }];
  const scanner = new Scanner({ sources: [...sources, ...compiler.sources] });
  const katexFonts = pathToFileURL(join(ROOT, "node_modules/katex/dist/fonts")).href;
  return compiler
    .build(scanner.scan())
    .replace(/url\((['"]?)fonts\//g, `url($1${katexFonts}/`)
    .concat(`\nbody{font-family:var(--font-sans),"Noto Sans CJK KR","Noto Sans KR","WenQuanYi Zen Hei",sans-serif}`);
}

/* ───────── Playwright(전역 설치본) ───────── */

type PwLocator = { screenshot(o: { path: string }): Promise<unknown>; count(): Promise<number> };
type PwPage = {
  goto(url: string): Promise<unknown>;
  evaluate<T, A>(fn: (arg: A) => Promise<T> | T, arg: A): Promise<T>;
  locator(sel: string): PwLocator;
};
type PwBrowser = { newPage(o: { viewport: { width: number; height: number }; deviceScaleFactor: number }): Promise<PwPage>; close(): Promise<void> };
type Pw = { chromium: { launch(o?: object): Promise<PwBrowser> } };

function loadPlaywright(): Pw {
  const req = createRequire(import.meta.url);
  try {
    return req("playwright") as Pw;
  } catch {
    try {
      const root = execSync("npm root -g", { encoding: "utf8" }).trim();
      return req(join(root, "playwright")) as Pw;
    } catch {
      console.error("Playwright를 찾지 못했어요. 전역으로 설치돼 있어야 해요.");
      process.exit(2);
    }
  }
}

/* ───────── 실행 ───────── */

async function main() {
  mkdirSync(outDir, { recursive: true });
  const css = await appCss();
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 }, deviceScaleFactor: phone ? 2 : 1 });
  let failed = false;
  for (const id of ids) {
    const lesson = (await lessonLoaders[id]()).default as Lesson;
    const uses: AnimUse[] = [];
    for (const s of lesson.steps) animsIn(s.blocks, s.id, uses);
    const missing = await primeAnimsFromRegistry(namesIn(lesson, uses));
    const problems: string[] = missing.map((m) => `없는 그림: ${m} (src/anims/${m}.tsx를 만들고 npm run gen 했나요?)`);
    const { html, sections } = lessonHtml(id, lesson, uses, css);
    const base = join(outDir, phone ? `${id}.phone` : id);
    writeFileSync(`${base}.html`, html);
    await page.goto(pathToFileURL(`${base}.html`).href);
    const found = await page.evaluate(async (w: number) => {
      await Promise.all(["20px KaTeX_Main", "italic 20px KaTeX_Math", "bold 20px KaTeX_Main"].map((f) => document.fonts.load(f)));
      await document.fonts.ready;
      const out: string[] = [];
      if (document.documentElement.scrollWidth > w + 1) out.push(`가로 넘침 ${document.documentElement.scrollWidth}px > ${w}px`);
      // 조상이 잘라 내는(overflow가 visible이 아닌) 요소와 수식·그림 속 조각은 넘쳐도 보이지 않으니 빼고 본다
      // (이 함수는 브라우저에서 돈다 — 안에 이름 붙은 함수를 만들지 않는다: 번들러가 붙이는 __name이 브라우저에 없다)
      for (const el of Array.from(document.querySelectorAll("section *"))) {
        if (el.closest(".katex") || el.closest("svg")) continue;
        const r = el.getBoundingClientRect();
        if (r.right <= w + 1 || getComputedStyle(el).overflow !== "visible") continue;
        let clipped = false;
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement)
          if (getComputedStyle(a).overflow !== "visible") clipped = true;
        if (!clipped) {
          out.push(`화면 밖으로 나감: <${el.tagName.toLowerCase()}> ${(el.textContent ?? "").trim().slice(0, 30)}`);
          break;
        }
      }
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.parentElement?.closest(".katex, style, h1")) continue;
        if ((n.textContent ?? "").includes("$")) out.push(`수식으로 그려지지 않은 $: "${(n.textContent ?? "").trim().slice(0, 40)}"`);
      }
      return out;
    }, WIDTH);
    problems.push(...found);
    const shots: string[] = [];
    for (const s of sections) {
      const png = `${base}.${s}.png`;
      // 여러 묶음인 그림의 첫 장은 머리글 + 첫 묶음만 보이게 나머지 묶음을 잠시 숨긴다
      const multi = /^anim-\d+$/.test(s) && sections.includes(`${s}-2`);
      if (multi) await page.evaluate((sel: string) => document.querySelectorAll(`[id^="${sel}-"]`).forEach((el, i) => i > 0 && ((el as HTMLElement).style.display = "none")), s);
      await page.locator(`#${s}`).screenshot({ path: png });
      if (multi) await page.evaluate((sel: string) => document.querySelectorAll(`[id^="${sel}-"]`).forEach((el) => ((el as HTMLElement).style.display = "")), s);
      shots.push(png);
    }
    console.log(`${id}${phone ? " (휴대폰)" : ""}`);
    for (const s of shots) console.log(`  ${s}`);
    for (const p of problems) console.log(`  ⚠ ${p}`);
    if (problems.length) failed = true;
  }
  await browser.close();
  if (failed) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
