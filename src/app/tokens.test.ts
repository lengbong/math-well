// 색 토큰의 글자 대비. globals.css에서 토큰을 읽어, 글자로 쓰는 색이 올려 두는 바탕에서 4.5:1 이상인지 본다.
// 새 색을 더할 때: 글자색이면 TEXT에, 옅은 바탕(-soft)이면 그 위 글자색(-deep 또는 같은 이름)이 저절로 검사된다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");
const read = (part: string) => new Map([...part.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]));
const darkAt = css.indexOf('html[data-theme="dark"] {');
const darkEnd = css.indexOf("}", darkAt);
const tokens = read(css.slice(0, darkAt));
/** 어두운 화면의 토큰(밝은 화면과 같은 이름을 모두 다시 정한다) */
const dark = read(css.slice(darkAt, darkEnd));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const color = (name: string, from = tokens) => {
  const c = from.get(name);
  if (!c) throw new Error(`globals.css에 --color-${name} 토큰이 없어요`);
  return c;
};

/** 어느 화면 바탕에나 올리는 글자색 */
const TEXT = ["ink", "ink-soft", "ink-faint", "brand", "brand-deep", "bad", ...[...tokens.keys()].filter((k) => k.endsWith("-deep"))];
const BASES = ["surface", "paper", "sunken"];

const softs = [...tokens.keys()].filter((k) => k.endsWith("-soft") && k !== "ink-soft");
const pairs: [string, string][] = [
  ...[...new Set(TEXT)].flatMap((t) => BASES.map((b): [string, string] => [t, b])),
  // 옅은 바탕 위의 라벨·칩: 진한 색이 있으면 그것, 없으면 같은 이름의 색
  ...softs.map((soft): [string, string] => {
    const name = soft.slice(0, -"-soft".length);
    return [tokens.has(`${name}-deep`) ? `${name}-deep` : name, soft];
  }),
  // 옅은 바탕의 설명 글
  ...softs.map((soft): [string, string] => ["ink-soft", soft]),
];

describe("색 토큰 대비", () => {
  it("토큰을 읽었어요", () => {
    expect(softs.length).toBeGreaterThanOrEqual(9);
    expect(TEXT.length).toBeGreaterThanOrEqual(13);
  });
  it.each(pairs)("%s 글자는 %s 바탕에서 4.5:1 이상", (text, bg) => {
    expect(contrast(color(text), color(bg))).toBeGreaterThanOrEqual(4.5);
  });
});

/** 바탕색 위에 text-surface로 글자를 올리는 색(단추·띠·칩) */
const FILLS = ["brand", "brand-deep", "good", "bad", "gold", "ink", ...[...tokens.keys()].filter((k) => /^strand-[a-z]+$/.test(k))];

describe("어두운 화면의 색 토큰", () => {
  it("밝은 화면의 색을 빠짐없이 다시 정했어요", () => {
    expect(darkAt).toBeGreaterThan(0);
    expect([...dark.keys()].sort()).toEqual([...tokens.keys()].sort());
  });
  it.each(pairs)("%s 글자는 %s 바탕에서 4.5:1 이상", (text, bg) => {
    expect(contrast(color(text, dark), color(bg, dark))).toBeGreaterThanOrEqual(4.5);
  });
  it.each(FILLS)("%s 바탕 위의 text-surface 글자는 4.5:1 이상", (fill) => {
    expect(contrast(color("surface", dark), color(fill, dark))).toBeGreaterThanOrEqual(4.5);
  });
});
