import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { pageMetadata, SITE_URL, siteUrl } from "./site";

describe("링크 미리보기", () => {
  it("화면마다 그림·주소를 완성된 주소로 채운다", () => {
    const m = pageMetadata({ title: "개념 지도", path: "map/" });
    expect(m.alternates?.canonical).toBe(`${SITE_URL}map/`);
    expect(m.openGraph).toMatchObject({ title: "개념 지도 · 수학우물", url: siteUrl("map/"), locale: "ko_KR" });
    expect(m.openGraph?.images).toMatchObject([{ url: siteUrl("share/og.png"), width: 1200, height: 630 }]);
  });
  it("검색에서 뺄 화면은 대표 주소 없이 noindex", () => {
    const m = pageMetadata({ title: "복습", path: "review/", noindex: true });
    expect(m.alternates).toBeUndefined();
    expect(m.robots).toMatchObject({ index: false });
  });
  it("manifest 색은 종이색 토큰과 같다", () => {
    const paper = readFileSync("src/app/globals.css", "utf8").match(/--color-paper:\s*(#\w+)/)![1];
    expect(manifest().background_color).toBe(paper);
    expect(manifest().theme_color).toBe(paper);
  });
});
