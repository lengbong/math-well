import type { Metadata } from "next";
import { MeView } from "@/components/me/MeView";

export const metadata: Metadata = { title: "내 기록" };

export default function MePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">내 기록</h1>
      <MeView />
    </main>
  );
}
