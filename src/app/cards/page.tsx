import type { Metadata } from "next";
import { DexView } from "@/components/cards/DexView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "한 장 정리 도감",
  description: "개념 하나를 익힐 때마다 한 장 정리 카드가 도감에 모여요.",
  path: "cards/",
});

export default function CardsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">한 장 정리 도감</h1>
      <DexView />
    </main>
  );
}
