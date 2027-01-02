// src/widgets/*.tsx, src/content/lessons/*.ts, src/content/practice/*.ts 를 훑어 레지스트리를 만든다.
// 파일만 추가하면 등록되므로 여러 사람이 동시에 작업해도 충돌하지 않는다.
import { readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const names = (dir, ext) =>
  readdirSync(join(root, dir), { withFileTypes: true })
    .filter((f) => f.isFile() && f.name.endsWith(ext) && !f.name.includes(".gen.") && !f.name.includes(".test."))
    .map((f) => f.name.slice(0, -ext.length))
    .sort();

const head = "// 자동 생성 파일. 고치지 말 것 — `npm run gen`\n";

const widgets = names("src/widgets", ".tsx");
writeFileSync(
  join(root, "src/widgets/registry.gen.ts"),
  `${head}import type { WidgetModule } from "@/content/types";\n\n` +
    `export const widgetLoaders: Record<string, () => Promise<WidgetModule>> = {\n` +
    widgets.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
    `};\n`,
);

const lessons = names("src/content/lessons", ".ts");
writeFileSync(
  join(root, "src/content/lessons/registry.gen.ts"),
  `${head}import type { Lesson } from "@/content/types";\n\n` +
    `export const lessonLoaders: Record<string, () => Promise<{ default: Lesson }>> = {\n` +
    lessons.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
    `};\n\n/** 레슨이 준비된 개념 id */\nexport const READY_IDS: string[] = ${JSON.stringify(lessons)};\n`,
);

const practice = names("src/content/practice", ".ts");
writeFileSync(
  join(root, "src/content/practice/registry.gen.ts"),
  `${head}import type { PracticeSet } from "@/content/types";\n\n` +
    `export const practiceLoaders: Record<string, () => Promise<{ default: PracticeSet }>> = {\n` +
    practice.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
    `};\n\n/** 문제 풀이가 준비된 개념 id */\nexport const PRACTICE_IDS: string[] = ${JSON.stringify(practice)};\n`,
);

console.log(`registry: widgets ${widgets.length}, lessons ${lessons.length}, practice ${practice.length}`);
