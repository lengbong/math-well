import type { Metadata } from "next";
import { KitDemo } from "./KitDemo";

export const metadata: Metadata = { title: "위젯 kit 갤러리", robots: { index: false, follow: false } };

/**
 * 개발용 갤러리: 위젯 kit의 모든 도구와 본보기 위젯.
 * 파일 이름이 `page.dev.tsx`라 `next dev`에서만 화면이 된다(next.config.ts의 pageExtensions). 배포본에는 주소가 없다.
 */
export default function Page() {
  return <KitDemo />;
}
