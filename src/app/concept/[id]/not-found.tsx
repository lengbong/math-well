import Link from "next/link";

export default function ConceptNotFound() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16 text-center">
      <p className="text-sm font-semibold text-brand">길을 잃었어요</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">그런 개념은 지도에 없어요</h1>
      <p className="mt-2 text-ink-soft">주소가 바뀌었거나 잘못 들어온 것 같아요. 개념 지도에서 다시 찾아볼까요?</p>
      <Link
        href="/map"
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand px-5 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        개념 지도로 가기
      </Link>
    </main>
  );
}
