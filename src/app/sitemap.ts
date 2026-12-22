import type { MetadataRoute } from "next";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { siteUrl } from "@/lib/site";

/** 정적 내보내기: 빌드 때 out/sitemap.xml 파일로 만든다 */
export const dynamic = "force-static";

/** 검색에 올릴 화면만. 내 기록·복습·오답 노트(noindex)는 뺀다 */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "map/", "lab/", "cards/", ...READY_IDS.map((id) => `concept/${id}/`)].map((path) => ({ url: siteUrl(path) }));
}
