// 링크 미리보기와 공개 사이트 정리.
// 미리보기를 만드는 곳(카카오톡·밴드·문자)은 스크립트를 돌리지 않으므로, 화면이 아니라 내려온 HTML을 그대로 읽는다.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BASE, ROOT } from "../lib.mjs";
import type { FlowEnv } from "./env";

/** <head>의 meta(property·name → content)와 link(rel → href) */
async function head(origin: string, path: string) {
  const res = await fetch(`${origin}${BASE}/${path}`);
  const html = (await res.text()).split("</head>")[0];
  const tags = new Map<string, string>();
  for (const [tag] of html.matchAll(/<(?:meta|link)\b[^>]*>/g)) {
    const attr = (n: string) => tag.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
    const key = attr("property") ?? attr("name") ?? attr("rel");
    const value = attr("content") ?? attr("href");
    if (key && value !== undefined) tags.set(key, value);
  }
  return tags;
}

export default async function share({ origin, check }: FlowEnv) {
  /** 배포 주소(또는 하위 경로부터 적은 주소)를 정적 서버 주소로 바꿔 받아 본다 */
  async function load(url: string, notes: string[]) {
    const { pathname } = new URL(url, origin);
    if (!pathname.startsWith(`${BASE}/`)) notes.push(`하위 경로가 빠졌거나 틀림: ${url}`);
    if (pathname.startsWith(`${BASE}${BASE}/`)) notes.push(`하위 경로가 두 번 붙음: ${url}`);
    const res = await fetch(`${origin}${pathname}`);
    if (res.status !== 200) notes.push(`${res.status}: ${url}`);
    return Buffer.from(await res.arrayBuffer());
  }
  const pngSize = (b: Buffer) => (b.length > 24 && b.toString("latin1", 1, 4) === "PNG" ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : "PNG 아님");

  await check("홈·레슨·지도의 링크 미리보기가 채워져 있고 서로 다르다", async (notes) => {
    const paths = ["", "concept/e6-ratio/", "map/"];
    const pages = await Promise.all(paths.map((p) => head(origin, p)));
    const need = ["og:title", "og:description", "og:image", "og:url", "og:locale", "og:site_name", "og:image:alt", "twitter:card", "canonical"];
    for (const [i, tags] of pages.entries()) {
      const where = paths[i] || "홈";
      for (const k of need) if (!tags.get(k)) notes.push(`${where}: ${k} 없음`);
      if (tags.get("og:locale") !== "ko_KR") notes.push(`${where}: og:locale = ${tags.get("og:locale")}`);
      if (tags.get("twitter:card") !== "summary_large_image") notes.push(`${where}: twitter:card = ${tags.get("twitter:card")}`);
      for (const k of ["og:url", "canonical"]) {
        const u = tags.get(k) ?? "";
        if (!u.startsWith("https://") || !u.endsWith(`${BASE}/${paths[i]}`)) notes.push(`${where}: ${k} = ${u}`);
      }
      const image = tags.get("og:image");
      if (!image) continue;
      if (!image.startsWith("https://")) notes.push(`${where}: 그림 주소가 완성된 주소가 아님 ${image}`);
      const size = pngSize(await load(image, notes));
      if (size !== "1200x630" || tags.get("og:image:width") !== "1200" || tags.get("og:image:height") !== "630") notes.push(`${where}: 그림 크기 ${size}`);
    }
    for (const k of ["og:title", "og:description", "og:url"]) {
      if (new Set(pages.map((t) => t.get(k))).size !== pages.length) notes.push(`${k}가 화면끼리 같음`);
    }
  });

  await check("화면마다 설명이 다르고, 내 기록·복습·오답 노트는 검색에서 뺀다", async (notes) => {
    const paths = ["", "map/", "lab/", "cards/", "me/", "review/", "review/notes/"];
    const pages = await Promise.all(paths.map((p) => head(origin, p)));
    if (new Set(pages.map((t) => t.get("description"))).size !== paths.length) notes.push("설명이 겹치는 화면이 있음");
    for (const [i, tags] of pages.entries()) {
      const personal = paths[i] === "me/" || paths[i].startsWith("review/");
      const noindex = (tags.get("robots") ?? "").includes("noindex");
      if (personal !== noindex) notes.push(`${paths[i] || "홈"}: noindex = ${noindex}`);
    }
  });

  await check("홈 화면에 더할 때 쓰는 아이콘과 manifest가 받아진다", async (notes) => {
    const tags = await head(origin, "");
    for (const rel of ["icon", "apple-touch-icon", "manifest"]) if (!tags.get(rel)) notes.push(`${rel} 링크 없음`);
    const apple = tags.get("apple-touch-icon");
    if (apple && pngSize(await load(apple, notes)) !== "180x180") notes.push("apple-touch-icon이 180x180이 아님");
    if (tags.get("icon")) await load(tags.get("icon")!, notes);
    await load(`${BASE}/favicon.ico`, notes);
    if (!tags.get("manifest")) return;
    const m = JSON.parse((await load(tags.get("manifest")!, notes)).toString("utf8")) as {
      name: string;
      start_url: string;
      scope: string;
      icons: { src: string; sizes: string; purpose: string }[];
    };
    if (m.name !== "수학우물") notes.push(`이름 ${m.name}`);
    if (m.start_url !== `${BASE}/` || m.scope !== `${BASE}/`) notes.push(`start_url ${m.start_url} · scope ${m.scope}`);
    for (const i of m.icons) if (pngSize(await load(i.src, notes)) !== i.sizes) notes.push(`${i.src}: 크기가 ${i.sizes}가 아님`);
    for (const want of ["192x192 any", "512x512 any", "512x512 maskable"]) if (!m.icons.some((i) => `${i.sizes} ${i.purpose}` === want)) notes.push(`아이콘 ${want} 없음`);
  });

  await check("sitemap의 주소가 모두 열린다", async (notes) => {
    const xml = (await load(`${BASE}/sitemap.xml`, notes)).toString("utf8");
    const urls = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    if (urls.length < 200) notes.push(`주소가 ${urls.length}개뿐`);
    const bad: string[] = [];
    for (const u of urls) {
      if (!u.startsWith("https://") || /[?#]|\/(me|review|kit-demo)\//.test(u)) bad.push(`넣으면 안 되는 주소: ${u}`);
      await load(u, bad);
    }
    notes.push(...bad.slice(0, 5));
  });

  await check("개발용 kit-demo는 배포본에 없다", async (notes) => {
    if (existsSync(join(ROOT, "out/kit-demo"))) notes.push("out/kit-demo가 있음");
    const res = await fetch(`${origin}${BASE}/kit-demo/`);
    if (res.status !== 404) notes.push(`/kit-demo/ 응답 ${res.status}`);
  });
}
