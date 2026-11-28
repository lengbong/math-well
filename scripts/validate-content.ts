// 콘텐츠 무결성 검사: `npm run validate`
import { CONCEPTS } from "../src/content/concepts";
import { GRADES, STRANDS, gradeIndex } from "../src/content/curriculum";
import { lessonLoaders } from "../src/content/lessons/registry.gen";
import { widgetLoaders } from "../src/widgets/registry.gen";
import type { Block, Question, WhyNode } from "../src/content/types";

const errors: string[] = [];
const err = (m: string) => errors.push(m);
const ids = new Set<string>();
const byId = new Map(CONCEPTS.map((c) => [c.id, c]));

for (const c of CONCEPTS) {
  if (ids.has(c.id)) err(`중복 id: ${c.id}`);
  ids.add(c.id);
  if (!c.id.startsWith(c.grade + "-")) err(`${c.id}: id가 학년(${c.grade}-)으로 시작해야 함`);
  if (!GRADES.some((g) => g.id === c.grade)) err(`${c.id}: 알 수 없는 학년`);
  if (!STRANDS.some((s) => s.id === c.strand)) err(`${c.id}: 알 수 없는 갈래`);
  for (const p of c.prereqs) {
    const pc = byId.get(p);
    if (!pc) err(`${c.id}: 없는 선수 개념 ${p}`);
    else if (gradeIndex(pc.grade) > gradeIndex(c.grade)) err(`${c.id}: 선수 개념 ${p}가 더 높은 학년`);
  }
}

// 순환 검사
const state = new Map<string, 1 | 2>();
const visit = (id: string, path: string[]) => {
  if (state.get(id) === 2) return;
  if (state.get(id) === 1) return err(`순환: ${[...path, id].join(" → ")}`);
  state.set(id, 1);
  for (const p of byId.get(id)?.prereqs ?? []) visit(p, [...path, id]);
  state.set(id, 2);
};
for (const c of CONCEPTS) visit(c.id, []);

const widgetNames = new Set(Object.keys(widgetLoaders));
const needWidget = (where: string, w: string) => {
  if (!widgetNames.has(w)) err(`${where}: 없는 위젯 ${w}`);
};
const checkQ = (where: string, q: Question) => {
  if (q.kind === "choice" && (q.answer < 0 || q.answer >= q.choices.length)) err(`${where}: 정답 번호가 범위 밖`);
  if (q.kind === "puzzle") needWidget(where, q.widget);
  if (!q.explain) err(`${where}: 풀이 없음`);
};
const checkBlocks = (where: string, blocks: Block[]) => {
  for (const b of blocks) {
    if (b.type === "widget") needWidget(where, b.widget);
    if (b.type === "check") checkQ(where, b.question);
    if (b.type === "reveal") checkBlocks(where, b.blocks);
  }
};
const checkWhy = (where: string, n: WhyNode) => {
  checkBlocks(`${where}/${n.id}`, n.answer);
  if (n.leadsTo && !byId.has(n.leadsTo)) err(`${where}/${n.id}: 없는 leadsTo ${n.leadsTo}`);
  n.children?.forEach((c) => checkWhy(where, c));
};

async function main() {
  for (const [id, load] of Object.entries(lessonLoaders)) {
    if (!byId.has(id)) err(`레슨 ${id}: 개념 그래프에 없음`);
    const lesson = (await load()).default;
    if (lesson.conceptId !== id) err(`레슨 ${id}: conceptId 불일치(${lesson.conceptId})`);
    if (lesson.hook.widget) needWidget(`${id}/hook`, lesson.hook.widget.widget);
    const stepIds = new Set<string>();
    for (const s of lesson.steps) {
      if (stepIds.has(s.id)) err(`${id}: 중복 단계 id ${s.id}`);
      stepIds.add(s.id);
      checkBlocks(`${id}/${s.id}`, s.blocks);
    }
    const chIds = new Set<string>();
    for (const ch of lesson.challenges) {
      if (chIds.has(ch.id)) err(`${id}: 중복 도전 id ${ch.id}`);
      chIds.add(ch.id);
      checkQ(`${id}/challenge/${ch.id}`, ch.question);
    }
    lesson.whys.forEach((w) => checkWhy(id, w));
  }
  console.log(`개념 ${CONCEPTS.length}개, 레슨 ${Object.keys(lessonLoaders).length}개, 위젯 ${widgetNames.size}개`);
  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exit(1);
  }
  console.log("✓ 콘텐츠 검사 통과");
}
main();
