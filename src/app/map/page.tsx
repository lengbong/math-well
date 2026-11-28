import type { Metadata } from "next";
import { Suspense } from "react";
import { ConceptMapFromQuery } from "@/components/map/ConceptMap";

export const metadata: Metadata = { title: "개념 지도" };

/** `/map?c=<개념 id>` 로 오면 그 개념을 골라 둔 채로 연다(레슨 화면의 "지도에서 보기"용). */
export default function MapPage() {
  return (
    <main className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col gap-3 px-4 pt-4 pb-4 sm:px-6 sm:pt-5">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">개념 지도</h1>
        <p className="text-sm text-ink-soft">위는 초6, 아래로 내려갈수록 고3이에요. 선은 &ldquo;먼저 알아야 하는&rdquo; 관계예요.</p>
      </div>
      <Suspense fallback={<div className="min-h-[60vh] flex-1 animate-pulse rounded-card bg-sunken" />}>
        <ConceptMapFromQuery />
      </Suspense>
    </main>
  );
}
