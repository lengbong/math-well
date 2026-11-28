import type { Metadata } from "next";
import { KitDemo } from "./KitDemo";

export const metadata: Metadata = { title: "위젯 kit 갤러리" };

/** 개발용 갤러리: 위젯 kit의 모든 도구와 본보기 위젯. */
export default function Page() {
  return <KitDemo />;
}
