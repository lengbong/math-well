import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewTabs } from "@/components/review/ReviewTabs";
import { TestView } from "@/components/review/TestView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "단원 평가",
  description: "단원의 문제를 섞어 시험처럼 풀고, 점수와 다시 볼 개념을 확인해요.",
  path: "review/test/",
  noindex: true,
});

/** 어느 단원인지는 `?u=<단원 id>`로 받는다(브라우저에서 읽는다) */
export default function TestPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">복습</h1>
      <ReviewTabs />
      <Suspense fallback={<div className="h-56 animate-pulse rounded-card bg-sunken" />}>
        <TestView />
      </Suspense>
    </main>
  );
}
