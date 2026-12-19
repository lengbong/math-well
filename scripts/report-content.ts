// 콘텐츠 보고: `npm run report` (자세한 목록은 `npm run report -- --list`)
// 검사(validate)와 달리 실패시키지 않는다. 작가 규칙(docs/VISUALS.md §2·§3) 가운데 "한 레슨만 봐서는 모르는 것"을 센다.
//   1) 움직이는 그림 바로 뒤에 확인 문제가 있는지
//   2) 한 단원 안에서 도입 만화의 틀이 얼마나 되풀이되는지
//   3) 마무리 컷이 말한 수를 도전 과제가 그대로 다시 묻는지
// 다시 쓸 레슨을 고를 때, 새 묶음을 쓴 뒤 틀이 한쪽으로 쏠리지 않았는지 볼 때 쓴다.
import { CONCEPTS } from "../src/content/concepts";
import { gradeOf } from "../src/content/curriculum";
import { lessonLoaders } from "../src/content/lessons/registry.gen";
import type { ComicPanel, Lesson } from "../src/content/types";

const LIST = process.argv.includes("--list");
const byId = new Map(CONCEPTS.map((c) => [c.id, c]));

const inc = (o: Map<string, number>, k: string) => o.set(k, (o.get(k) ?? 0) + 1);
const top = (o: Map<string, number>) =>
  [...o.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k} ${v}`)
    .join(" · ");
const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "-");

/** 글 속의 수(쉼표·소수점 포함)를 낱개로 뽑는다. 식($…$) 안의 수도 센다 */
const numbersIn = (s: string): number[] =>
  (s.replace(/\u00a0/g, " ").match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((x) => Number(x.replace(/,/g, ""))).filter((x) => Number.isFinite(x));

const linesOf = (panels: ComicPanel[] | undefined) => (panels ?? []).flatMap((p) => p.lines ?? []);

async function main() {
  const lessons: Lesson[] = [];
  for (const [, load] of Object.entries(lessonLoaders)) lessons.push((await load()).default);
  lessons.sort((a, b) => a.conceptId.localeCompare(b.conceptId));
  console.log(`레슨 ${lessons.length}개를 읽었어요.\n`);

  /* ── 1) 움직이는 그림 뒤 확인 문제 ── */
  let anims = 0;
  let rightAfter = 0;
  let laterInStep = 0;
  const noCheck: string[] = [];
  for (const l of lessons) {
    for (const s of l.steps) {
      s.blocks.forEach((b, i) => {
        if (b.type !== "anim") return;
        anims++;
        if (s.blocks[i + 1]?.type === "check") rightAfter++;
        else if (s.blocks.slice(i + 1).some((x) => x.type === "check")) laterInStep++;
        else noCheck.push(`${l.conceptId} · ${s.id} · ${b.anim}`);
      });
    }
  }
  console.log("■ 움직이는 그림 뒤 확인 문제 (규칙: 그림에서 본 것을 바로 묻는다)");
  console.log(`  그림 ${anims}개 가운데 바로 뒤에 확인 문제 ${rightAfter}개(${pct(rightAfter, anims)}), 같은 단계 뒤쪽에 ${laterInStep}개, 같은 단계에 없음 ${noCheck.length}개`);
  if (LIST) for (const x of noCheck) console.log(`    - ${x}`);
  console.log("");

  /* ── 2) 도입 만화의 틀 ── */
  const panelCount = new Map<string, number>();
  const middleFirst = new Map<string, number>();
  const lastSpeaker = new Map<string, number>();
  const kinds = new Map<string, number>();
  const outroFirst = new Map<string, number>();
  let oneScene = 0;
  let hooks = 0;
  /** 단원 → 그 단원 레슨들의 "가운데 컷에서 먼저 말하는 사람" */
  const unitFirst = new Map<string, string[]>();
  for (const l of lessons) {
    const comic = l.hook?.comic;
    if (!comic?.length) continue;
    hooks++;
    inc(panelCount, `${comic.length}컷`);
    if (new Set(comic.map((p) => p.scene ?? "plain")).size === 1) oneScene++;
    // 가운데 컷(마지막 컷 바로 앞)에서 먼저 말하는 사람 — 대개 그럴듯한 틀린 생각을 내는 사람이다
    const mid = comic[Math.max(0, comic.length - 2)];
    const who = mid.lines?.[0]?.who ?? "(말 없음)";
    inc(middleFirst, who);
    const all = linesOf(comic);
    inc(lastSpeaker, all[all.length - 1]?.who ?? "(말 없음)");
    for (const ln of all) inc(kinds, ln.kind ?? "say");
    inc(outroFirst, linesOf(l.outro)[0]?.who ?? "(말 없음)");
    const c = byId.get(l.conceptId);
    const unit = c ? `${gradeOf(c.grade).short} ${c.unit}` : "(단원 모름)";
    unitFirst.set(unit, [...(unitFirst.get(unit) ?? []), who]);
  }
  console.log("■ 도입 만화의 틀 (규칙: 한 단원 안에서 틀리는 사람·컷 수·말풍선을 돌려 쓴다)");
  console.log(`  컷 수: ${top(panelCount)}`);
  console.log(`  가운데 컷에서 먼저 말하는 사람: ${top(middleFirst)}`);
  console.log(`  마지막 말: ${top(lastSpeaker)}`);
  console.log(`  말풍선 종류: ${top(kinds)}`);
  console.log(`  배경이 한 곳뿐인 만화: ${oneScene}/${hooks}`);
  console.log(`  마무리 컷 첫 말: ${top(outroFirst)}`);
  const stuck: string[] = [];
  let bigUnits = 0;
  for (const [unit, whos] of [...unitFirst.entries()].sort()) {
    if (whos.length < 3) continue;
    bigUnits++;
    const count = new Map<string, number>();
    for (const w of whos) inc(count, w);
    const [w, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
    // 레슨이 셋 이상인 단원에서 한 사람이 넷 가운데 셋 넘게 맡으면 쏠린 것으로 본다
    if (n / whos.length > 0.75) stuck.push(`${unit}: ${w} ${n}/${whos.length}`);
  }
  console.log(`  레슨이 3개 이상인 단원 ${bigUnits}개 가운데 한 사람에게 쏠린 단원(75% 넘게) ${stuck.length}개`);
  if (LIST) for (const x of stuck) console.log(`    - ${x}`);
  console.log("");

  /* ── 3) 마무리 컷이 말한 수를 다시 묻는 도전 과제 ── */
  const repeats: string[] = [];
  for (const l of lessons) {
    // 한 자리 수는 우연히 겹치기 쉬워 두 자리 이상(또는 소수)만 본다
    const said = new Set(numbersIn(linesOf(l.outro).map((x) => x.text).join(" ")).filter((n) => n >= 10 || !Number.isInteger(n)));
    if (!said.size) continue;
    for (const ch of l.challenges) {
      const q = ch.question;
      if (q.kind === "numeric" && typeof q.answer === "number" && said.has(q.answer)) {
        repeats.push(`${l.conceptId} · ${ch.id}(${ch.title}) — 답 ${q.answer}을(를) 마무리 컷이 먼저 말해요`);
      }
    }
  }
  console.log("■ 마무리 컷이 말한 수를 다시 묻는 도전 과제 (규칙: 겹치면 도전 과제의 수를 바꾼다)");
  console.log(`  수 입력 도전 과제 가운데 ${repeats.length}개`);
  for (const x of repeats) console.log(`    - ${x}`);
  console.log("  (수만 같고 묻는 것은 다를 수 있어요. 읽어서 확인해요. 고르기·퍼즐 과제는 수로 가릴 수 없어 세지 않아요.)");
}

main();
