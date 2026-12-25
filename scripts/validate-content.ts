// 콘텐츠 무결성 검사: `npm run validate`
import { CONCEPTS } from "../src/content/concepts";
import { GRADES, STRANDS, gradeIndex } from "../src/content/curriculum";
import { lessonLoaders } from "../src/content/lessons/registry.gen";
import { teacherLoaders } from "../src/content/teacher/registry.gen";
import { checkTeacherScript } from "../src/lib/teacher/plan";
import { LESSON_VIDEOS } from "../src/content/videos";
import { widgetLoaders } from "../src/widgets/registry.gen";
import type { Block, Question, WhyNode } from "../src/content/types";
import { lessonQuestions } from "../src/lib/review/questions";
import { closeEnough, parseNumeric } from "../src/components/lesson/answer";
import { lessonIds, lostIds, readBaseline } from "./keys-baseline";
import { checkLessonVisuals, checkQuestionFigure, loadAnims } from "./validate-visuals";

// 기본(엄격): 모든 레슨에 도입 만화·마무리 컷·움직이는 그림·한 장 정리가 있어야 한다 — 212레슨 모두 갖췄다.
// --strict=e6-ratio,m2-*: 적은 레슨만 엄격하게(작가가 맡은 묶음만 확인할 때). *는 앞부분이 같은 모든 id.
// --loose: 그림 장치가 빠져도 넘어간다(새 레슨 초안을 쓰는 중에만).
const strictArg = process.argv.find((a) => a === "--strict" || a.startsWith("--strict="));
const strictPatterns = strictArg?.startsWith("--strict=") ? strictArg.slice("--strict=".length).split(",").filter(Boolean) : null;
const STRICT = !process.argv.includes("--loose");
const isStrict = (id: string) =>
  STRICT && (!strictPatterns || strictPatterns.some((p) => (p.endsWith("*") ? id.startsWith(p.slice(0, -1)) : id === p)));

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
  // 문제 그림(figure): 등록된 그림·글 설명·시각 — 그림 모듈은 main()이 먼저 불러 둔다
  checkQuestionFigure(where, q, err);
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

/**
 * 분수 뒤 조사: `$\\frac{a}{b}$`는 "b분의 a"로 읽으므로 조사는 분자 a의 받침을 따른다.
 * (영·일·삼·육·칠·팔은 받침 있음 → 을/은/과, 그중 일·칠·팔은 ㄹ받침이라 "로". 이·사·오·구는 를/는/와/로)
 */
const FRAC_JOSA = /\\d?frac\{(\d+)\}\{\d+\}\s*\$(으로|로|을|를|은|는|과|와)(?![가-힣])/g;
function checkFractionJosa(where: string, text: string) {
  for (const m of text.matchAll(FRAC_JOSA)) {
    const d = m[1].slice(-1);
    const bat = "013678".includes(d);
    const want: Record<string, string> = {
      을: bat ? "을" : "를", 를: bat ? "을" : "를",
      은: bat ? "은" : "는", 는: bat ? "은" : "는",
      과: bat ? "과" : "와", 와: bat ? "과" : "와",
      으로: bat && !"178".includes(d) ? "으로" : "로", 로: bat && !"178".includes(d) ? "으로" : "로",
    };
    if (want[m[2]] !== m[2]) err(`${where}: 분수 뒤 조사 "${m[0].slice(-12)}" → "${want[m[2]]}" (분자 ${m[1]}의 받침을 따름)`);
  }
}

/** 학생이 쓸 법한 글: 정수·유한소수는 그대로, 아니면 분수(분모 1000 이하). e2e:numeric과 같은 규칙. */
function asTyped(x: number): string {
  const r = Math.round(x * 1e6) / 1e6;
  if (Math.abs(r - x) < 1e-9 && String(r).length <= 9) return String(r);
  for (let d = 2; d <= 1000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) return `${n}/${d}`;
  }
  return String(Math.round(x * 100) / 100);
}
/**
 * 수 입력 문제(도전 과제 + 본문·왜? 속 확인 문제 모두): 정답을 학생이 칠 수 있는 꼴로 넣으면 맞고,
 * 정답 + 1은 틀려야 한다. 화면 점검(e2e:numeric)은 도전 과제만 눌러 보므로, 나머지는 여기서 같은 판정 함수로 본다.
 */
function checkNumericTypable(where: string, q: Extract<Question, { kind: "numeric" }>) {
  if (!Number.isFinite(q.answer)) return err(`${where}: 수 입력 정답이 수가 아님`);
  const typed = asTyped(q.answer) + (q.unit && !q.unit.includes("π") ? q.unit : "");
  const v = parseNumeric(typed, q.unit);
  if (v === null || !closeEnough(v, q.answer, q.tolerance))
    err(`${where}: 수 입력 정답 ${q.answer}을(를) "${typed}"로 넣어도 맞지 않음(소수로만 쓸 수 있는 값이면 tolerance가 필요)`);
  const wrong = parseNumeric(asTyped(q.answer + 1 + (q.tolerance ?? 0)), q.unit);
  if (wrong !== null && closeEnough(wrong, q.answer, q.tolerance)) err(`${where}: 수 입력이 틀린 값도 맞다고 함(tolerance ${q.tolerance})`);
}

async function main() {
  const anims = await loadAnims(err);
  const baseline = readBaseline();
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
    // 기록 키(도전 id, 확인 문제 자리 또는 key)가 레슨 안에서 겹치면 서로의 기록을 덮어쓴다.
    const keys = new Set<string>();
    for (const q of lessonQuestions(lesson)) {
      if (keys.has(q.key)) err(`${id}: 기록 키 중복 ${q.key}`);
      keys.add(q.key);
      if (q.question.kind === "numeric") checkNumericTypable(`${id}/${q.key}`, q.question);
    }
    checkFractionJosa(id, JSON.stringify(lesson));
    checkLessonVisuals(id, lesson, err, isStrict(id));
    // 아이들 기록이 붙은 id(단계·왜?·문제 키)가 사라지면 기록이 끊긴다 — 블록을 넣었으면 확인 문제에 key로 옛 자리를
    if (baseline[id]) for (const lost of lostIds(baseline[id], lessonIds(lesson))) err(`${id}: 기록이 붙은 ${lost}이(가) 사라짐(docs/VISUALS.md "기록 키")`);
  }
  // 함께 볼 영상: 레슨마다 3개, 영상 id 꼴, 레슨 안에서 겹치지 않게(영상이 살아 있는지는 npm run check:videos)
  for (const id of Object.keys(LESSON_VIDEOS)) if (!byId.has(id)) err(`영상 ${id}: 개념 그래프에 없음`);
  for (const id of Object.keys(lessonLoaders)) {
    const vs = LESSON_VIDEOS[id] ?? [];
    if (vs.length !== 3) err(`영상 ${id}: 3개여야 함(${vs.length}개)`);
    if (new Set(vs.map((v) => v.id)).size !== vs.length) err(`영상 ${id}: 같은 영상이 겹침`);
    for (const v of vs) if (!/^[\w-]{11}$/.test(v.id) || !v.title || !v.channel || !(v.seconds > 0)) err(`영상 ${id}: 값이 잘못됨 ${v.id}`);
  }
  // 선생님 대본(src/content/teacher): 짝이 되는 레슨이 있고, 단계·블록 번호·말이 레슨과 맞는지
  for (const [id, load] of Object.entries(teacherLoaders)) {
    const script = (await load()).default;
    if (script.conceptId !== id) err(`선생님 대본 ${id}: conceptId 불일치(${script.conceptId})`);
    const loadLesson = lessonLoaders[id];
    if (!loadLesson) {
      err(`선생님 대본 ${id}: 레슨이 없음`);
      continue;
    }
    for (const m of checkTeacherScript((await loadLesson()).default, script)) err(`선생님 대본 ${id}: ${m}`);
  }
  console.log(
    `개념 ${CONCEPTS.length}개, 레슨 ${Object.keys(lessonLoaders).length}개, 위젯 ${widgetNames.size}개, 움직이는 그림 ${anims.size}개, 선생님 대본 ${Object.keys(teacherLoaders).length}개${STRICT ? (strictPatterns ? ` (엄격: ${strictPatterns.join(",")})` : " (엄격)") : ""}`,
  );
  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exit(1);
  }
  console.log("✓ 콘텐츠 검사 통과");
}
main();
