import Link from "next/link";
import { WellMark } from "@/components/shell/WellMark";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <WellMark className="h-16 w-16 opacity-80" />
      <h1 className="text-xl font-bold text-ink">여기에는 아직 우물이 없어요</h1>
      <p className="text-sm leading-relaxed text-ink-soft">
        주소가 바뀌었거나 아직 만들지 않은 곳이에요. 지도에서 가고 싶은 개념을 찾아보세요.
      </p>
      <div className="flex gap-2">
        <Link href="/map" className="flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-surface hover:bg-brand-deep">
          개념 지도로
        </Link>
        <Link href="/" className="flex h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-sunken">
          홈으로
        </Link>
      </div>
    </main>
  );
}
