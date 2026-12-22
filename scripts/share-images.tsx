/**
 * 링크 미리보기 그림(1200×630)과 앱 아이콘을 만들어 public/에 넣는다. 로고·파고를 바꿨을 때만 다시 돌린다.
 *
 *   npx tsx scripts/share-images.tsx
 *
 * 우리 부품(WellMark · Pago)을 react-dom/server로 그리고 전역 Playwright(Chromium)로 찍는다.
 * 글꼴은 돌리는 컴퓨터의 것을 쓰므로(Pretendard가 있으면 그것) 다시 만들면 눈으로 확인한다.
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { GRADES } from "../src/content/curriculum";
import { WellMark } from "../src/components/shell/WellMark";
import { Pago } from "../src/story/Pago";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");

// 색 토큰을 globals.css에서 그대로 가져온다(@theme 안의 --color-*)
const css = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");
const tokens = [...css.matchAll(/(--color-[\w-]+):\s*(#[0-9a-fA-F]+);/g)].map((m) => `${m[1]}:${m[2]};`).join("");
const FONT = `"Pretendard Variable",Pretendard,"Noto Sans CJK KR","Noto Sans KR","Apple SD Gothic Neo","WenQuanYi Zen Hei",sans-serif`;

const shell = (body: string, style = "") =>
  `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>:root{${tokens}}*{margin:0;padding:0;box-sizing:border-box}body{font-family:${FONT};word-break:keep-all}${style}</style></head><body>${body}</body></html>`;

/**
 * 글은 가운데 630×630 안에 둔다(네모로 잘라 보여 주는 곳이 있다).
 * 카카오톡에서 폭 300px쯤(1/4)으로 보여도 읽히게 가장 작은 글도 58px.
 */
function preview(grade?: string) {
  const mark = renderToStaticMarkup(<WellMark className="mark" />);
  const pago = renderToStaticMarkup(<Pago size={236} mood="happy" pose={grade ? "point" : "cheer"} />);
  return shell(
    `<div class="card"><div class="name">${mark}<span>수학우물</span></div>
<p class="line">만지고, 보고,<br>끝까지 파고드는 수학</p>
${grade ? `<p class="grade">${grade}</p>` : ""}
<div class="pago">${pago}</div></div>`,
    `.card{position:relative;width:1200px;height:630px;background:var(--color-paper);color:var(--color-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;border-bottom:28px solid var(--color-brand)}
.name{display:flex;align-items:center;gap:20px;font-size:112px;font-weight:700;color:var(--color-brand-deep);-webkit-text-stroke:3px currentColor;line-height:1.1}
.mark{width:128px;height:128px}
.line{font-size:60px;line-height:1.3;text-align:center;-webkit-text-stroke:1.2px currentColor}
.grade{font-size:58px;line-height:1;padding:18px 40px 20px;border-radius:999px;background:var(--color-brand);color:var(--color-surface);-webkit-text-stroke:1.5px currentColor}
.pago{position:absolute;right:26px;bottom:6px}`,
  );
}

/** 아이콘: 종이색 바탕에 로고. scale은 로고가 차지할 비율(maskable은 가장자리가 잘리므로 작게) */
function icon(size: number, scale: number) {
  const mark = renderToStaticMarkup(<WellMark className="mark" />);
  return shell(
    `<div class="box">${mark}</div>`,
    `.box{width:${size}px;height:${size}px;background:var(--color-paper);display:flex;align-items:center;justify-content:center}.mark{width:${size * scale}px;height:${size * scale}px}`,
  );
}

const jobs: { file: string; width: number; height: number; html: string }[] = [
  { file: "share/og.png", width: 1200, height: 630, html: preview() },
  ...GRADES.map((g) => ({ file: `share/og-${g.id}.png`, width: 1200, height: 630, html: preview(`${g.label} 수학`) })),
  { file: "apple-touch-icon.png", width: 180, height: 180, html: icon(180, 0.82) },
  { file: "icons/icon-192.png", width: 192, height: 192, html: icon(192, 0.9) },
  { file: "icons/icon-512.png", width: 512, height: 512, html: icon(512, 0.9) },
  { file: "icons/maskable-512.png", width: 512, height: 512, html: icon(512, 0.66) },
];

/** 그림을 그리는 데 필요한 조각만 남긴다(만든 도구·시각 같은 글 조각이 섞이지 않게) */
function strip(png: Buffer): Buffer {
  const keep = new Set(["IHDR", "PLTE", "tRNS", "IDAT", "IEND"]);
  const parts = [png.subarray(0, 8)];
  for (let at = 8; at < png.length; ) {
    const end = at + 12 + png.readUInt32BE(at);
    if (keep.has(png.toString("latin1", at + 4, at + 8))) parts.push(png.subarray(at, end));
    at = end;
  }
  return Buffer.concat(parts);
}

type Page = {
  setViewportSize(s: { width: number; height: number }): Promise<void>;
  setContent(html: string): Promise<void>;
  evaluate(fn: () => Promise<unknown>): Promise<unknown>;
  screenshot(): Promise<Buffer>;
};
type Pw = { chromium: { launch(): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }> } };

function loadPlaywright(): Pw {
  const req = createRequire(import.meta.url);
  try {
    return req("playwright") as Pw;
  } catch {
    return req(join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright")) as Pw;
  }
}

async function main() {
  mkdirSync(join(PUBLIC, "share"), { recursive: true });
  mkdirSync(join(PUBLIC, "icons"), { recursive: true });
  const browser = await loadPlaywright().chromium.launch();
  const page = await browser.newPage();
  for (const job of jobs) {
    await page.setViewportSize({ width: job.width, height: job.height });
    await page.setContent(job.html);
    await page.evaluate(() => document.fonts.ready);
    const png = strip(await page.screenshot());
    writeFileSync(join(PUBLIC, job.file), png);
    console.log(`public/${job.file}  ${(png.length / 1024).toFixed(1)}KB`);
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
