import type { Metadata } from "next";
import { NotesView } from "@/components/review/NotesView";
import { ReviewTabs } from "@/components/review/ReviewTabs";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "오답 노트",
  description: "틀렸던 문제를 모아 두고 다시 풀어 보는 곳이에요.",
  path: "review/notes/",
  noindex: true,
});

export default function NotesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">복습</h1>
      <ReviewTabs />
      <NotesView />
    </main>
  );
}
