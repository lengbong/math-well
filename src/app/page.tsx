import type { Metadata } from "next";
import { HomeView } from "@/components/shell/home/HomeView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ path: "" });

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-12 sm:px-6">
      <HomeView />
    </main>
  );
}
