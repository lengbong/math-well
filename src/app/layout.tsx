import type { Metadata, Viewport } from "next";
import { AccountBridge } from "@/components/account/AccountBridge";
import { ProfileGate } from "@/components/profile/ProfileGate";
import { LevelUpCelebration } from "@/components/shell/LevelUpCelebration";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SoundBridge } from "@/components/shell/SoundBridge";
import { ThemeBridge } from "@/components/shell/ThemeBridge";
import { TabBar, TabBarSpacer } from "@/components/shell/TabBar";
import { BEFORE_PAINT } from "@/lib/beforePaint";
import { assetPath, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // 여기 값은 따로 정하지 않은 화면(없는 주소 등)이 물려받는다. 대표 주소는 화면마다 적는다
  ...pageMetadata(),
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  icons: { icon: assetPath("icon.svg"), apple: assetPath("apple-touch-icon.png") },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#faf8f3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // BEFORE_PAINT가 <html>에 표시를 더해 서버의 HTML과 달라진다
    <html lang="ko" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-surface focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        <SoundBridge />
        <ThemeBridge />
        <AccountBridge />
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
