import type { MetadataRoute } from "next";
import { assetPath, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

/**
 * 홈 화면에 더했을 때의 이름·아이콘. 서비스 워커는 두지 않는다.
 * display는 minimal-ui: 안드로이드에서는 뒤로 가기가 있는 앱 창으로 열리고, 아이폰은 이 값을 몰라 Safari로 열어
 * 지금까지의 기록이 그대로 보인다(standalone이면 아이폰이 기록을 따로 두는 새 창으로 열 수 있다).
 */
export default function manifest(): MetadataRoute.Manifest {
  const icon = (file: string, size: number, purpose: "any" | "maskable") => ({
    src: assetPath(`icons/${file}`),
    sizes: `${size}x${size}`,
    type: "image/png",
    purpose,
  });
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    lang: "ko",
    start_url: assetPath(""),
    scope: assetPath(""),
    display: "minimal-ui",
    // globals.css의 --color-paper (site.test.ts가 맞는지 본다)
    background_color: "#faf8f3",
    theme_color: "#faf8f3",
    icons: [icon("icon-192.png", 192, "any"), icon("icon-512.png", 512, "any"), icon("maskable-512.png", 512, "maskable")],
  };
}
