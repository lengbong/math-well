/**
 * 모든 장면(src/anims/*.tsx)을 여러 시각에 그려 본다 — README "꼭 지킬 것"의 ✔ 규칙.
 * (meta 규칙은 npm run validate가, 레슨이 쓰는 장면의 그리기는 validate도 본다. 여기서는 레슨에 아직 안 넣은 장면까지 모두.)
 *  - 그리다가 오류가 나지 않는다(글자 18 미만·모르는 수식 명령은 개발 중 오류)
 *  - NaN·Infinity가 없다, 같은 t는 늘 같은 그림(순수 함수)
 *  - 장면마다 쉬는 그림 직전 0.2초 안에는 움직이지 않는다(동작 줄이기에서 반쯤 움직인 그림이 보이지 않게)
 *  - id·class·defs·그라디언트·필터·바깥 그림·색 코드를 쓰지 않는다
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AnimModule } from "@/content/types";
import { restTime } from "./time";

// 장면은 kit 전체(@/anims/kit)를 불러오고, kit의 불러오기(load.ts)는 레지스트리(npm run gen이 만든다)를 불러온다.
// 장면은 불러오기를 쓰지 않으므로 바꿔 끼워, 레지스트리 없이도 돌게 한다.
vi.mock("./load", () => ({
  useAnimModule: () => undefined,
  animSize: (m: AnimModule) => m.meta.size ?? [480, 300],
  stillTime: (m: AnimModule) => m.meta.still ?? m.meta.duration,
  primeAnim: () => {},
  primeAnims: () => {},
  primeAnimsFromRegistry: async () => [],
  loadAnim: async () => null,
  cachedAnim: () => undefined,
}));

const DIR = fileURLToPath(new URL("..", import.meta.url));
const NAMES = readdirSync(DIR)
  .filter((f) => /^[A-Z][A-Za-z0-9]*\.tsx$/.test(f))
  .map((f) => f.slice(0, -4))
  .sort();

const FORBIDDEN: [RegExp, string][] = [
  [/\sid="/, "id 속성(같은 장면이 한 페이지에 두 번 나오면 부딪친다)"],
  [/\sclass="/, "className(Tailwind) — 색은 style과 팔레트 C로"],
  [/<(defs|filter|linearGradient|radialGradient|pattern|clipPath|mask|image|foreignObject)\b/, "defs·그라디언트·필터·잘라내기·바깥 그림"],
  [/(?::\s*|=")#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/, "색 코드 — 팔레트 C(디자인 토큰)만"],
];

function draw(mod: AnimModule, t: number) {
  return renderToStaticMarkup(createElement(mod.default, { t }));
}

describe.each(NAMES)("%s", (name) => {
  it("여러 시각에 그려도 오류·NaN 없이 같은 그림", async () => {
    const mod = (await import(join(DIR, `${name}.tsx`))) as AnimModule;
    const { meta } = mod;
    expect(meta?.title, "meta.title").toBeTruthy();
    const times = new Set<number>([0, meta.duration, meta.still ?? meta.duration]);
    meta.chapters.forEach((c, i) => {
      const end = meta.chapters[i + 1]?.at ?? meta.duration;
      times.add(c.at);
      times.add((c.at + end) / 2);
      times.add(restTime(meta, i));
    });
    for (const t of [...times].sort((a, b) => a - b)) {
      let a = "";
      expect(() => (a = draw(mod, t)), `${t}초에 그리기`).not.toThrow();
      expect(a, `${t}초에 NaN·Infinity`).not.toMatch(/NaN|Infinity/);
      expect(draw(mod, t), `${t}초를 다시 그리면 다른 그림(t만으로 그려요)`).toBe(a);
      for (const [re, what] of FORBIDDEN) expect(re.test(a), `${t}초: ${what}`).toBe(false);
    }
  });

  it("장면마다 쉬는 그림 직전 0.2초 안에는 움직이지 않는다", async () => {
    const mod = (await import(join(DIR, `${name}.tsx`))) as AnimModule;
    const { meta } = mod;
    meta.chapters.forEach((c, i) => {
      const rest = restTime(meta, i);
      const before = rest - 0.2;
      if (before < c.at) return;
      expect(draw(mod, before), `${i + 1}번째 장면: 쉬는 그림(${rest.toFixed(2)}초) 직전에도 움직여요 — 움직임을 다음 장면 0.25초 전까지 끝내요`).toBe(
        draw(mod, rest),
      );
    });
  });
});
