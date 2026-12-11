import type { Metadata, Viewport } from "next";
import { ProfileGate } from "@/components/profile/ProfileGate";
import { LevelUpCelebration } from "@/components/shell/LevelUpCelebration";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SoundBridge } from "@/components/shell/SoundBridge";
import { TabBar, TabBarSpacer } from "@/components/shell/TabBar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "수학우물", template: "%s · 수학우물" },
  description: "만지고, 보고, 끝까지 파고드는 수학. 초6부터 고3까지.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon.svg` },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#faf8f3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        <SoundBridge />
        <LevelUpCelebration />
        <div id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          <ProfileGate>{children}</ProfileGate>
        </div>
        <TabBarSpacer />
        <TabBar />
      </body>
    </html>
  );
}
