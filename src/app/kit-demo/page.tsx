import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "위젯 kit 갤러리", robots: { index: false, follow: false } };

/**
 * 개발용 갤러리: 위젯 kit의 모든 도구와 본보기 위젯.
 * `next dev`에서만 보인다. 배포 빌드(정적 내보내기)에서는 안내만 나오고, 갤러리 코드는 불러오지 않는다.
 */
export default async function Page() {
  if (process.env.NODE_ENV !== "development") {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <h1 className="text-xl font-bold text-ink">개발할 때만 여는 곳이에요</h1>
        <p className="text-sm leading-relaxed text-ink-soft">위젯을 자유롭게 만져 보고 싶다면 실험실로 가 보세요.</p>
        <div className="flex gap-2">
          <Link href="/lab" className="flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-surface hover:bg-brand-deep">
            실험실로
          </Link>
          <Link href="/" className="flex h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-sunken">
            홈으로
          </Link>
        </div>
      </main>
    );
  }
  const { KitDemo } = await import("./KitDemo");
  return <KitDemo />;
}
