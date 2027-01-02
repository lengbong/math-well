// 문제 풀이 미리 보기: `npx tsx scripts/practice-preview.ts <개념 id> [틀마다 보일 문제 수(기본 전부)]`
// 찍혀 나온 문제·정답·풀이를 글로 보여 준다. 문제 틀을 쓴 뒤 수학이 맞는지 눈으로 확인할 때 쓴다.
import { buildPractice } from "../src/lib/practice/build";

/** 소수 답을 분수로도 보여 준다(분모 1000 이하) */
function asFraction(x: number): string {
  for (let d = 2; d <= 1000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) return `${n}/${d}`;
  }
  return "분수로 안 떨어짐";
}

async function main() {
  const [id, per] = process.argv.slice(2);
  if (!id) throw new Error("개념 id를 주세요");
  const set = (await import(`../src/content/practice/${id}.ts`)).default;
  const built = buildPractice(set);
  const shown = new Map<string, number>();
  for (const { n, template, question: q } of built) {
    const k = (shown.get(template.id) ?? 0) + 1;
    shown.set(template.id, k);
    if (per && k > Number(per)) continue;
    console.log(`\n[${n + 1}] ${template.id} · L${template.level} · ${template.title}`);
    console.log(`  Q: ${q.prompt.replace(/\n/g, "\n     ")}`);
    if (q.kind === "choice") console.log(`  보기: ${q.choices.map((c, i) => (i === q.answer ? `【${c}】` : c)).join("  |  ")}`);
    else console.log(`  정답: ${q.answer}${Number.isInteger(q.answer) ? "" : ` (= ${asFraction(q.answer)})`}${q.unit ?? ""}${q.tolerance ? ` (±${q.tolerance})` : ""}`);
    for (const h of q.hints ?? []) console.log(`  힌트: ${h}`);
    console.log(`  풀이: ${q.explain.replace(/\n/g, "\n     ")}`);
  }
  console.log(`\n${id}: 틀 ${set.templates.length}개 → ${built.length}문제`);
}
main().catch((e) => {
  console.error(String(e.message ?? e));
  process.exit(1);
});
