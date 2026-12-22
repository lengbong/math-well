/**
 * 링크 미리보기·검색에 쓰는 "바깥에서 본 주소"와 공통 메타데이터.
 * 저장소 이름이 바뀌어도 되게 경로는 NEXT_PUBLIC_BASE_PATH를 따르고, 도메인은 여기 한곳에서만 정한다.
 */
import type { Metadata } from "next";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_ORIGIN || "https://lengbong.github.io";

export const SITE_NAME = "수학우물";
export const SITE_DESCRIPTION = "만지고, 보고, 끝까지 파고드는 수학. 초6부터 고3까지.";
/** 끝에 "/"가 붙은 사이트의 맨 위 주소 */
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}/`;

/**
 * 완성된 주소. path는 "" 이거나 "map/"처럼 앞에 "/"가 없는 사이트 안 경로.
 * Next의 metadataBase에 맡기면 basePath가 겹치거나 빠지기 쉬워 직접 붙인다.
 */
export const siteUrl = (path = "") => `${SITE_URL}${path}`;

/** public/ 아래의 파일 주소(브라우저가 쓰는 것: 아이콘·manifest) */
export const assetPath = (path: string) => `${BASE_PATH}/${path}`;

interface PageMetaInput {
  /** 없으면 사이트 이름(홈) */
  title?: string;
  description?: string;
  /** 대표 주소로 삼을 사이트 안 경로. 없으면 주소를 적지 않는다(없는 화면 등) */
  path?: string;
  /** public/share/ 안의 1200×630 그림 */
  image?: { file: string; alt: string };
  /** 학생마다 내용이 다른 화면은 검색에 올리지 않는다(링크 미리보기는 그대로 나온다) */
  noindex?: boolean;
}

/**
 * Next는 openGraph·twitter를 통째로 덮어쓰므로(얕은 합치기) 화면마다 빠짐없이 채워 돌려준다.
 * title은 레이아웃의 template을 타도록 그대로 두고, 미리보기 제목에만 사이트 이름을 붙인다.
 */
export function pageMetadata({ title, description = SITE_DESCRIPTION, path, image, noindex }: PageMetaInput = {}): Metadata {
  const shareTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  const images = [
    {
      url: siteUrl(`share/${image?.file ?? "og.png"}`),
      width: 1200,
      height: 630,
      alt: image?.alt ?? `${SITE_NAME} — 만지고, 보고, 끝까지 파고드는 수학`,
    },
  ];
  const url = path === undefined ? undefined : siteUrl(path);
  return {
    ...(title ? { title } : {}),
    description,
    // 검색에서 뺄 화면에는 대표 주소를 같이 적지 않는다(서로 다른 신호가 된다)
    ...(url && !noindex ? { alternates: { canonical: url } } : {}),
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "website", locale: "ko_KR", siteName: SITE_NAME, title: shareTitle, description, ...(url ? { url } : {}), images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
