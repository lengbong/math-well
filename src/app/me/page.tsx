import type { Metadata } from "next";
import { MeView } from "@/components/me/MeView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "내 기록",
  description: "익힌 개념과 학습 달력, 배지를 모아 보는 곳이에요.",
  path: "me/",
  noindex: true,
});

export default function MePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">내 기록</h1>
      <MeView />
    </main>
  );
}
