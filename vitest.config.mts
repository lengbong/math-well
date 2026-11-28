import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 단위 테스트: `npm test`. 테스트 파일은 대상 옆에 `*.test.ts`로 둔다.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
