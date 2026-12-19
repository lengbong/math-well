// src/widgets/*.tsx, src/anims/*.tsx, src/content/lessons/*.ts, src/content/teacher/*.ts 를 훑어 레지스트리를 만든다.
// 파일만 추가하면 등록되므로 여러 사람이 동시에 작업해도 충돌하지 않는다.
// 언제 돌려도 같은 결과가 나온다(목록은 모두 정렬하고, 내용이 그대로면 파일을 다시 쓰지 않는다).
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ───────── 위젯 → 학년 (순수 함수 — src/components/lab/widgetGrades.test.ts 가 검사한다) ───────── */

/** 낮은 학년부터. src/content/curriculum.ts 의 GRADES 와 같은 순서 */
export const GRADE_ORDER = ["e6", "m1", "m2", "m3", "h1", "h2", "h3"];

/** 레슨 파일 이름(개념 id)의 앞머리가 학년이다. 모르는 앞머리면 null */
export function gradeOfLessonId(id) {
  const g = String(id).split("-", 1)[0];
  return GRADE_ORDER.includes(g) ? g : null;
}

/**
 * 레슨 소스에 쓰인 위젯 이름(정렬, 겹침 없음).
 * 도입(hook.widget)·단계 블록·퍼즐 문제(확인·도전 과제)·왜? 모두 `widget: "이름"` 꼴로 적는다.
 * 줄 전체가 `//` 주석이면 건너뛴다.
 */
export function widgetNamesIn(source) {
  const code = String(source).replace(/^[ \t]*\/\/.*$/gm, "");
  const out = new Set();
  for (const m of code.matchAll(/\bwidget\s*:\s*(["'`])([A-Za-z0-9_]+)\1/g)) out.add(m[2]);
  return [...out].sort();
}

/**
 * 위젯마다 그 위젯을 쓰는 레슨 가운데 가장 낮은 학년. lessons: [{ id, source }]
 * 어느 레슨도 쓰지 않는 위젯은 결과에 없다. 열쇠는 이름순.
 */
export function lowestWidgetGrades(lessons) {
  const best = new Map();
  for (const { id, source } of lessons) {
    const g = gradeOfLessonId(id);
    if (!g) continue;
    for (const w of widgetNamesIn(source)) {
      const prev = best.get(w);
      if (prev === undefined || GRADE_ORDER.indexOf(g) < GRADE_ORDER.indexOf(prev)) best.set(w, g);
    }
  }
  return Object.fromEntries([...best].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/* ───────── 파일 쓰기 ───────── */

const names = (dir, ext) =>
  readdirSync(join(root, dir), { withFileTypes: true })
    .filter((f) => f.isFile() && f.name.endsWith(ext) && !f.name.includes(".gen.") && !f.name.includes(".test."))
    .map((f) => f.name.slice(0, -ext.length))
    .sort();

const head = "// 자동 생성 파일. 고치지 말 것 — `npm run gen`\n";

/** 내용이 그대로면 쓰지 않는다(개발 서버가 괜히 다시 묶지 않게) */
function write(file, text) {
  const path = join(root, file);
  if (existsSync(path) && readFileSync(path, "utf8") === text) return;
  writeFileSync(path, text);
}

function main() {
  const widgets = names("src/widgets", ".tsx");
  write(
    "src/widgets/registry.gen.ts",
    `${head}import type { WidgetModule } from "@/content/types";\n\n` +
      `export const widgetLoaders: Record<string, () => Promise<WidgetModule>> = {\n` +
      widgets.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
      `};\n`,
  );

  // 움직이는 그림(레슨 본문의 ▶ 시범·만화 소품·한 장 정리 그림): src/anims/<이름>.tsx — kit/ 폴더는 제외(파일만 훑는다)
  const anims = names("src/anims", ".tsx");
  write(
    "src/anims/registry.gen.ts",
    `${head}import type { AnimModule } from "@/content/types";\n\n` +
      `export const animLoaders: Record<string, () => Promise<AnimModule>> = {\n` +
      anims.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
      `};\n`,
  );

  const lessons = names("src/content/lessons", ".ts");
  write(
    "src/content/lessons/registry.gen.ts",
    `${head}import type { Lesson } from "@/content/types";\n\n` +
      `export const lessonLoaders: Record<string, () => Promise<{ default: Lesson }>> = {\n` +
      lessons.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
      `};\n\n/** 레슨이 준비된 개념 id */\nexport const READY_IDS: string[] = ${JSON.stringify(lessons)};\n`,
  );

  // 위젯 → 학년(실험실이 내 학년 위젯을 먼저 보여 주는 데 쓴다): 레슨 파일을 훑어 그 위젯을 쓰는 가장 낮은 학년을 적는다
  const exists = new Set(widgets);
  const grades = Object.entries(
    lowestWidgetGrades(lessons.map((id) => ({ id, source: readFileSync(join(root, "src/content/lessons", `${id}.ts`), "utf8") }))),
  ).filter(([w]) => exists.has(w));
  write(
    "src/widgets/grades.gen.ts",
    `${head}import type { GradeId } from "@/content/types";\n\n` +
      `/** 위젯 → 그 위젯을 쓰는 레슨 가운데 가장 낮은 학년. 어느 레슨도 쓰지 않는 위젯은 없다 */\n` +
      `export const WIDGET_GRADE: Partial<Record<string, GradeId>> = {\n` +
      grades.map(([w, g]) => `  ${JSON.stringify(w)}: ${JSON.stringify(g)},\n`).join("") +
      `};\n`,
  );

  // 선생님 대본(선생님과 함께 수업): src/content/teacher/<개념 id>.ts
  const teachers = names("src/content/teacher", ".ts");
  write(
    "src/content/teacher/registry.gen.ts",
    `${head}import type { TeacherScript } from "@/content/types";\n\n` +
      `export const teacherLoaders: Record<string, () => Promise<{ default: TeacherScript }>> = {\n` +
      teachers.map((n) => `  ${JSON.stringify(n)}: () => import("./${n}"),\n`).join("") +
      `};\n\n/** 선생님 대본이 있는 개념 id */\nexport const TEACHER_IDS: string[] = ${JSON.stringify(teachers)};\n`,
  );

  console.log(
    `registry: widgets ${widgets.length} (학년 ${grades.length}), anims ${anims.length}, lessons ${lessons.length}, teachers ${teachers.length}`,
  );
}

// `node scripts/gen-registry.mjs` 로 직접 돌릴 때만 파일을 쓴다(테스트가 위 함수만 불러 쓸 수 있게)
if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) main();
