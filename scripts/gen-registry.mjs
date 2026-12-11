// src/widgets/*.tsx, src/anims/*.tsx, src/content/lessons/*.ts, src/content/teacher/*.ts 를 훑어 레지스트리를 만든다.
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

// 움직이는 그림(레슨 본문의 ▶ 시범·만화 소품·한 장 정리 그림): src/anims/<이름>.tsx — kit/ 폴더는 제외(파일만 훑는다)
const anims = names("src/anims", ".tsx");
writeFileSync(
  join(root, "src/anims/registry.gen.ts"),
  `${head}import type { AnimModule } from "@/content/types";\n\n` +
    `export const animLoaders: Record<string, () => Promise<AnimModule>> = {\n` +
    anims.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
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

// 선생님 대본(선생님과 함께 수업): src/content/teacher/<개념 id>.ts
const teachers = names("src/content/teacher", ".ts");
writeFileSync(
  join(root, "src/content/teacher/registry.gen.ts"),
  `${head}import type { TeacherScript } from "@/content/types";\n\n` +
    `export const teacherLoaders: Record<string, () => Promise<{ default: TeacherScript }>> = {\n` +
    teachers.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
    `};\n\n/** 선생님 대본이 있는 개념 id */\nexport const TEACHER_IDS: string[] = ${JSON.stringify(teachers)};\n`,
);

console.log(`registry: widgets ${widgets.length}, anims ${anims.length}, lessons ${lessons.length}, teachers ${teachers.length}`);
