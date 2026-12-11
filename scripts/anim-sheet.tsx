/**
 * 움직이는 그림 사진첩: 장면마다 시작·가운데·끝(멈춘 그림)과 정지 그림(still) 시각을 한 장에 모아 PNG로 찍는다.
 * 개발 서버 없이 react-dom/server로 그리고, 전역 Playwright(Chromium)로 찍는다.
 *
 *   npm run sheet -- E6RatioSameTaste [이름…] [--out <폴더>] [--phone] [--at 1.5,3.2]
 *   npm run sheet                      # 이름을 안 주면 모든 그림
 *
 * --phone: 칸 너비 326px(휴대폰 레슨 화면의 그림 너비) — 글자가 읽히는지 볼 때.
 * --at: 이 시각(초, 쉼표로 여럿)도 함께 찍는다 — 장면 사이 움직임을 볼 때.
 * 함께 알려 주는 것: 그리다 난 오류, NaN·Infinity, 같은 시각을 두 번 그렸는데 다른 그림(순수하지 않음),
 * 멈춘 그림 직전까지 움직이는 장면(동작 줄이기를 켠 사람은 덜 끝난 그림을 본다).
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import { renderToStaticMarkup } from "react-dom/server";
import { animLoaders } from "../src/anims/registry.gen";
import { chapterAt, restTime } from "../src/anims/kit/time";
import type { AnimMeta, AnimModule } from "../src/content/types";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ───────── 명령줄 ───────── */

const argv = process.argv.slice(2);
const names: string[] = [];
let outDir = join(tmpdir(), "anim-sheet");
let phone = false;
let extraTimes: number[] = [];
const parseTimes = (v: string | undefined) => {
  const ts = (v ?? "").split(",").map(Number);
  if (!ts.length || ts.some((t) => !Number.isFinite(t) || t < 0)) {
    console.error(`--at 시각을 읽지 못했어요: "${v ?? ""}" — 예: --at 1.5,3.2`);
    process.exit(2);
  }
  return ts;
};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--phone") phone = true;
  else if (a === "--out") outDir = resolve(argv[++i] ?? outDir);
  else if (a.startsWith("--out=")) outDir = resolve(a.slice(6));
  else if (a === "--at") extraTimes = parseTimes(argv[++i]);
  else if (a.startsWith("--at=")) extraTimes = parseTimes(a.slice(5));
  else if (a.startsWith("--")) {
    console.error(`모르는 옵션 ${a} — 쓸 수 있는 것: --out <폴더>, --phone, --at <초,초…>`);
    process.exit(2);
  } else names.push(a);
}
const targets = names.length ? names : Object.keys(animLoaders).sort();
const FRAME_W = phone ? 326 : 480;
const COLS = 3;

/* ───────── 시각 고르기 ───────── */

type Frame = { t: number; chapter: number; kinds: string[] };

function framesOf(meta: AnimMeta): Frame[] {
  if (meta.duration === 0 || !meta.chapters.length) return [{ t: 0, chapter: -1, kinds: ["정지 그림"] }];
  const list: Frame[] = [];
  const add = (t: number, kind: string) => {
    const hit = list.find((f) => Math.abs(f.t - t) < 1e-6);
    if (hit) hit.kinds.push(kind);
    else list.push({ t, chapter: chapterAt(meta.chapters, t), kinds: [kind] });
  };
  meta.chapters.forEach((c, i) => {
    const end = meta.chapters[i + 1]?.at ?? meta.duration;
    add(c.at, "시작");
    add((c.at + end) / 2, "가운데");
    add(restTime(meta, i), "멈춘 그림");
  });
  add(meta.still ?? meta.duration, "정지 그림(still)");
  for (const t of extraTimes) if (t <= meta.duration) add(t, "지정 시각");
  return list.sort((a, b) => a.t - b.t);
}

/* ───────── 그리기 ───────── */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 자막(md): $수식$ · **굵게** · *기울임* 만 */
function captionHtml(md: string): string {
  return md
    .split(/(\$[^$]+\$)/)
    .map((part) =>
      part.startsWith("$") && part.endsWith("$") && part.length > 2
        ? katex.renderToString(part.slice(1, -1), { throwOnError: false })
        : esc(part)
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
            .replace(/\*([^*]+)\*/g, "<em>$1</em>"),
    )
    .join("");
}

const visibleLength = (md: string) => md.replace(/\$[^$]*\$/g, "□").replace(/\*\*|\*/g, "").length;

function draw(mod: AnimModule, t: number): string {
  const [w, h] = mod.meta.size ?? [480, 300];
  const Scene = mod.default;
  return renderToStaticMarkup(
    <svg viewBox={`0 0 ${w} ${h}`} xmlns="http://www.w3.org/2000/svg">
      <Scene t={t} />
    </svg>,
  );
}

type Problem = string;

function sheetHtml(name: string, mod: AnimModule, problems: Problem[]): string {
  const { meta } = mod;
  const frames = framesOf(meta);
  const cells = frames.map((f) => {
    let svg: string;
    let bad = "";
    try {
      svg = draw(mod, f.t);
      if (/NaN|Infinity/.test(svg)) {
        bad = "NaN·Infinity가 나왔어요";
        problems.push(`${f.t.toFixed(2)}초: ${bad}`);
      } else if (draw(mod, f.t) !== svg) {
        bad = "같은 시각인데 그림이 달라요(순수하지 않음)";
        problems.push(`${f.t.toFixed(2)}초: ${bad}`);
      }
    } catch (e) {
      svg = "";
      bad = String((e as Error)?.message ?? e);
      problems.push(`${f.t.toFixed(2)}초: ${bad}`);
    }
    const cap = f.chapter >= 0 ? meta.chapters[f.chapter].caption : "";
    const no = f.chapter >= 0 ? `${f.chapter + 1}/${meta.chapters.length} ` : "";
    return `<figure class="f">
  <div class="pic">${svg}${bad ? `<p class="err">${esc(bad)}</p>` : ""}</div>
  <figcaption><div class="t">${no}${esc(f.kinds.join(" · "))} · ${f.t.toFixed(2)}초</div>${cap ? `<div class="c">${captionHtml(cap)}</div>` : ""}</figcaption>
</figure>`;
  });

  // 멈춘 그림 직전에도 움직이면 알린다(다음 장면 시작 0.25초 전부터는 가만히 있어야 한다)
  if (meta.duration > 0)
    meta.chapters.forEach((_, i) => {
      const rest = restTime(meta, i);
      try {
        if (rest - 0.2 >= meta.chapters[i].at && draw(mod, rest - 0.2) !== draw(mod, rest))
          problems.push(`${i + 1}번째 장면: 멈춘 그림(${rest.toFixed(2)}초) 직전 0.2초 안에도 움직여요 — 움직임을 다음 장면 0.25초 전까지 끝내요`);
      } catch {
        /* 위에서 이미 알림 */
      }
    });

  const caps = meta.chapters
    .map((c) => `<li><span class="n">${c.at.toFixed(2)}초</span> ${captionHtml(c.caption)} <span class="len${visibleLength(c.caption) > 70 ? " over" : ""}">${visibleLength(c.caption)}자</span></li>`)
    .join("");
  const [w, h] = meta.size ?? [480, 300];
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${esc(name)}</title><style>${baseCss()}</style></head><body>
<header><h1>${esc(name)} <small>${esc(meta.title)}</small></h1>
<p class="meta">${meta.duration}초 · 장면 ${meta.chapters.length}개 · 논리 크기 ${w}×${h} · 정지 그림 ${(meta.still ?? meta.duration).toFixed(2)}초 · 칸 너비 ${FRAME_W}px${phone ? "(휴대폰)" : ""}</p>
${caps ? `<ol class="caps">${caps}</ol>` : ""}
${problems.length ? `<ul class="problems">${problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
</header>
<main class="grid">${cells.join("")}</main></body></html>`;
}

let cssCache = "";
function baseCss(): string {
  if (cssCache) return cssCache;
  const globals = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");
  const vars = [...globals.matchAll(/(--(?:color|font|radius|shadow)-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => `${m[1]}:${m[2]};`).join("");
  const katexDir = join(ROOT, "node_modules/katex/dist");
  const katexCss = readFileSync(join(katexDir, "katex.min.css"), "utf8").replace(/url\(fonts\//g, `url(${pathToFileURL(katexDir).href}/fonts/`);
  cssCache = `:root{${vars}}
${katexCss}
*{box-sizing:border-box}
body{margin:0;padding:24px;background:var(--color-paper);color:var(--color-ink);font-family:var(--font-sans),"Noto Sans CJK KR","Noto Sans KR","WenQuanYi Zen Hei",sans-serif;width:${COLS * FRAME_W + (COLS - 1) * 16 + 48 + COLS * 22}px}
h1{font-size:22px;margin:0 0 4px;font-weight:600}h1 small{font-size:15px;font-weight:400;color:var(--color-ink-soft);margin-left:8px}
.meta{margin:0 0 8px;color:var(--color-ink-soft);font-size:14px}
.caps{margin:0 0 12px;padding-left:22px;font-size:15px;line-height:1.7}.caps .n{color:var(--color-ink-faint);font-size:13px;margin-right:4px}
.len{color:var(--color-ink-faint);font-size:12px}.len.over{color:var(--color-bad);font-weight:600}
.problems{margin:0 0 14px;padding:10px 14px 10px 30px;border-radius:12px;background:var(--color-bad-soft);color:var(--color-bad);font-size:14px}
.grid{display:grid;grid-template-columns:repeat(${COLS},${FRAME_W + 22}px);gap:16px}
.f{margin:0;background:var(--color-surface);border:1px solid var(--color-line);border-radius:16px;padding:10px}
.pic{background:var(--color-paper);border-radius:10px;overflow:hidden}
.pic svg{display:block;width:100%;height:auto}
.err{margin:0;padding:12px;color:var(--color-bad);font-size:13px;white-space:pre-wrap}
.t{margin-top:8px;font-size:13px;color:var(--color-ink-faint)}
.c{margin-top:2px;font-size:${phone ? 14 : 15}px;line-height:1.55}`;
  return cssCache;
}

/* ───────── Playwright(전역 설치본) ───────── */

type PwPage = {
  goto(url: string): Promise<unknown>;
  evaluate<T>(fn: () => Promise<T> | T): Promise<T>;
  screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>;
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
      console.error("Playwright를 찾지 못했어요. 전역으로 설치돼 있어야 해요(npm i -g playwright && npx playwright install chromium).");
      process.exit(2);
    }
  }
}

/* ───────── 실행 ───────── */

async function main() {
  mkdirSync(outDir, { recursive: true });
  const pages: { name: string; html: string; png: string; problems: Problem[] }[] = [];
  let failed = false;
  for (const name of targets) {
    const load = animLoaders[name];
    if (!load) {
      console.error(`그림 "${name}"이 없어요. src/anims/${name}.tsx를 만들고 npm run gen 했나요?`);
      failed = true;
      continue;
    }
    const mod = await load();
    const problems: Problem[] = [];
    const html = sheetHtml(name, mod, problems);
    const base = join(outDir, phone ? `${name}.phone` : name);
    writeFileSync(`${base}.html`, html);
    pages.push({ name, html: `${base}.html`, png: `${base}.png`, problems });
  }
  if (pages.length) {
    const { chromium } = loadPlaywright();
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: COLS * (FRAME_W + 22) + (COLS - 1) * 16 + 48, height: 800 }, deviceScaleFactor: 1 });
    for (const p of pages) {
      await page.goto(pathToFileURL(p.html).href);
      await page.evaluate(async () => {
        await Promise.all(["20px KaTeX_Main", "italic 20px KaTeX_Math", "bold 20px KaTeX_Main"].map((f) => document.fonts.load(f)));
        await document.fonts.ready;
      });
      await page.screenshot({ path: p.png, fullPage: true });
    }
    await browser.close();
  }
  for (const p of pages) {
    console.log(p.png);
    for (const pr of p.problems) console.log(`  ⚠ ${p.name} ${pr}`);
    if (p.problems.length) failed = true;
  }
  if (failed) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
