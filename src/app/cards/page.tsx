import type { Metadata } from "next";
import { DexView } from "@/components/cards/DexView";

export const metadata: Metadata = { title: "한 장 정리 도감" };

export default function CardsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">한 장 정리 도감</h1>
      <DexView />
    </main>
  );
}
