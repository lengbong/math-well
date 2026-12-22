import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewTabs } from "@/components/review/ReviewTabs";
import { ReviewView } from "@/components/review/ReviewView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "복습",
  description: "익힌 개념을 잊기 전에 몇 문제로 다시 떠올려 봐요.",
  path: "review/",
  noindex: true,
});

/** `/review?start=1`(홈의 "바로 시작")이면 세트를 곧바로 시작한다. 쿼리는 브라우저에서 읽는다. */
export default function ReviewPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">복습</h1>
      <ReviewTabs />
      <Suspense fallback={<div className="h-56 animate-pulse rounded-card bg-sunken" />}>
        <ReviewView />
      </Suspense>
    </main>
  );
}
