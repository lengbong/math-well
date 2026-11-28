import type { NextConfig } from "next";

/**
 * GitHub Pages에 올리는 정적 사이트. `npm run build` → out/
 * 저장소 이름 하위 경로(예: /math-well)는 NEXT_PUBLIC_BASE_PATH로 받는다(배포 워크플로가 넣어 줌).
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
