import type { Metadata } from "next";
import { PrintView } from "@/components/cards/PrintView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "한 장 정리 인쇄",
  description: "한 장 정리를 단원마다 모아 종이나 PDF로 뽑아요.",
  path: "cards/print/",
  noindex: true,
});

export default function CardsPrintPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-8 print:max-w-none print:p-0">
      <h1 className="mb-3 text-xl font-bold tracking-tight text-ink sm:text-2xl print:hidden">한 장 정리 인쇄</h1>
      <PrintView />
    </main>
  );
}
