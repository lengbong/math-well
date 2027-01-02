import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, pickOne, type Rng } from "@/lib/practice";

const KOR: Record<number, string> = { 3: "삼", 4: "사", 5: "오", 6: "육", 7: "칠", 8: "팔", 9: "구", 10: "십", 11: "십일", 12: "십이" };
const pyramid = (n: number) => `${KOR[n]}각뿔`;
const prism = (n: number) => `${KOR[n]}각기둥`;
const pickN = (r: Rng, lo = 3, hi = 12) => r.int(lo, hi);
/** 밑면의 변이 n개인 각뿔의 꼭짓점·모서리·면의 수 */
const PARTS = [
  { name: "꼭짓점", count: (n: number) => n + 1, rule: "(밑면의 변의 수) + 1", calc: (n: number) => `$${n} + 1 = ${n + 1}$`, back: (n: number) => `$${n + 1} - 1 = ${n}$` },
  { name: "모서리", count: (n: number) => 2 * n, rule: "(밑면의 변의 수) × 2", calc: (n: number) => `$${n} \\times 2 = ${2 * n}$`, back: (n: number) => `$${2 * n} \\div 2 = ${n}$` },
  { name: "면", count: (n: number) => n + 1, rule: "(밑면의 변의 수) + 1", calc: (n: number) => `$${n} + 1 = ${n + 1}$`, back: (n: number) => `$${n + 1} - 1 = ${n}$` },
];
/** 밑면의 변이 n개인 각기둥 */
const PRISM: Record<string, { count: (n: number) => number; calc: (n: number) => string }> = {
  꼭짓점: { count: (n) => 2 * n, calc: (n) => `$${n} \\times 2 = ${2 * n}$` },
  모서리: { count: (n) => 3 * n, calc: (n) => `$${n} \\times 3 = ${3 * n}$` },
  면: { count: (n) => n + 2, calc: (n) => `$${n} + 2 = ${n + 2}$` },
};

const FACTS: { text: string; ok: boolean; why: string }[] = [
  { text: "각뿔의 밑면은 1개예요.", ok: true, why: "각뿔은 아래에 다각형 밑면이 하나만 있어요. 위쪽은 한 점으로 모여요." },
  { text: "각뿔의 옆면은 모두 삼각형이에요.", ok: true, why: "각뿔의 옆면은 밑면의 변 하나와 각뿔의 꼭짓점으로 만들어져서 모두 삼각형이에요." },
  { text: "각뿔의 옆면은 모두 직사각형이에요.", ok: false, why: "옆면이 직사각형인 것은 각기둥이에요. 각뿔의 옆면은 모두 삼각형이에요." },
  { text: "각뿔의 밑면은 2개예요.", ok: false, why: "밑면이 2개인 것은 각기둥이에요. 각뿔의 밑면은 1개예요." },
  { text: "각뿔의 이름은 밑면의 모양에 따라 정해요.", ok: true, why: "각뿔도 각기둥처럼 밑면의 모양을 따라 삼각뿔, 사각뿔, 오각뿔처럼 이름을 붙여요." },
  { text: "각뿔의 높이는 옆 모서리 하나의 길이와 같아요.", ok: false, why: "각뿔의 옆 모서리는 비스듬히 기울어 있어서 높이보다 길어요. 높이는 각뿔의 꼭짓점에서 밑면에 수직으로 내린 선분의 길이예요." },
  { text: "각뿔의 높이는 각뿔의 꼭짓점에서 밑면에 수직으로 내린 선분의 길이예요.", ok: true, why: "각뿔의 꼭짓점에서 밑면에 수직으로 내린 선분의 길이가 각뿔의 높이예요." },
  { text: "각뿔에서 꼭짓점의 수와 면의 수는 같아요.", ok: true, why: "꼭짓점의 수도 면의 수도 (밑면의 변의 수) + 1이라서 서로 같아요." },
  { text: "각뿔의 옆면은 모두 한 점에서 만나요.", ok: true, why: "옆면이 모두 만나는 꼭대기의 점이 각뿔의 꼭짓점이에요." },
  { text: "각뿔의 모서리의 수는 밑면의 변의 수의 3배예요.", ok: false, why: "각뿔의 모서리는 밑면의 둘레에 변의 수만큼, 각뿔의 꼭짓점으로 올라가는 것이 변의 수만큼 있어서 2배예요. 3배인 것은 각기둥이에요." },
  { text: "삼각뿔의 면은 모두 삼각형이에요.", ok: true, why: "삼각뿔은 밑면도 삼각형이고 옆면도 삼각형이라 네 면이 모두 삼각형이에요." },
  { text: "각뿔의 옆면의 수는 밑면의 변의 수보다 1만큼 커요.", ok: false, why: "옆면은 밑면의 변마다 하나씩 있어서 옆면의 수는 밑면의 변의 수와 같아요. 1만큼 큰 것은 밑면까지 센 면의 수예요." },
  { text: "밑면의 모양이 같으면 각뿔의 면이 각기둥의 면보다 1개 많아요.", ok: false, why: "각기둥의 면은 (변의 수) + 2, 각뿔의 면은 (변의 수) + 1이에요. 밑면이 하나 더 있는 각기둥이 1개 많아요." },
];

const set: PracticeSet = {
  conceptId: "e6-pyramid",
  templates: [
    {
      id: "name",
      title: "각뿔의 이름",
      level: 1,
      make: (r) => {
        const n = pickN(r);
        const byBase = r.bool();
        const others = [n + 1, n - 1, n + 2, n - 2, n - 3].filter((k) => k >= 3 && k <= 12);
        return choice(r, {
          prompt: byBase ? `밑면이 ${KOR[n]}각형이고 옆면이 모두 삼각형인 입체도형의 이름은 무엇일까요?` : `옆면이 삼각형 ${n}개로 이루어진 각뿔의 이름은 무엇일까요?`,
          correct: pyramid(n),
          wrong: [prism(n), ...others.map(pyramid)],
          hints: [byBase ? "옆면이 모두 삼각형이면 각뿔이에요. 이름은 밑면의 모양을 따라 붙여요." : "옆면의 수는 밑면의 변의 수와 같아요."],
          explain: byBase
            ? `옆면이 모두 삼각형이니 각뿔이에요. 밑면이 ${KOR[n]}각형이니 ${pyramid(n)}이에요.`
            : `옆면은 밑면의 변마다 하나씩 있어요. 옆면이 ${n}개이면 밑면은 변이 ${n}개인 ${KOR[n]}각형이니 ${pyramid(n)}이에요.`,
        });
      },
    },
    {
      id: "count",
      title: "꼭짓점·모서리·면의 수",
      level: 1,
      make: (r) => {
        const n = pickN(r);
        const p = r.pick(PARTS);
        return numeric({
          prompt: `${pyramid(n)}의 ${josa(p.name, "은/는")} 모두 몇 개일까요?`,
          answer: p.count(n),
          unit: "개",
          hints: [`${pyramid(n)}의 밑면은 변이 ${n}개예요.`, `각뿔의 ${p.name}의 수는 ${josa(p.rule, "이에요/예요")}.`],
          explain: `${pyramid(n)}의 밑면의 변은 ${n}개예요. ${p.name}의 수는 ${p.rule}이니 ${p.calc(n)}(개)예요.`,
        });
      },
    },
    {
      id: "facts",
      title: "각뿔의 성질 가려내기",
      level: 1,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `각뿔에 대한 설명이에요. 옳은지 옳지 않은지 골라 보세요.\n\n"${f.text}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["각기둥의 위 밑면을 한 점으로 오므린 모양을 떠올려 봐요."],
          explain: f.why,
        });
      },
    },
    {
      id: "one-to-another",
      title: "하나를 알면 다른 것도",
      level: 2,
      make: (r) => {
        const n = pickN(r);
        const [given, ask] = r.sample(PARTS, 2);
        need(given.name === "모서리" || ask.name === "모서리");
        return numeric({
          prompt: `${josa(given.name, "이/가")} ${given.count(n)}개인 각뿔이 있어요. 이 각뿔의 ${josa(ask.name, "은/는")} 몇 개일까요?`,
          answer: ask.count(n),
          unit: "개",
          hints: [`먼저 밑면의 변의 수를 구해요. 각뿔의 ${given.name}의 수는 ${josa(given.rule, "이에요/예요")}.`, `${ask.name}의 수는 ${josa(ask.rule, "이에요/예요")}.`],
          explain: `${given.name}의 수가 ${given.rule}이니 밑면의 변은 ${given.back(n)}(개)예요. ${pyramid(n)}이니 ${ask.name}의 수는 ${ask.calc(n)}(개)예요.`,
        });
      },
    },
    {
      id: "prism-vs-pyramid",
      title: "각기둥과 각뿔 견주기",
      level: 2,
      make: (r) => {
        const n = pickN(r);
        const p = r.pick(PARTS.slice(0, 2));
        const a = PRISM[p.name].count(n);
        const b = p.count(n);
        return numeric({
          prompt: `밑면이 ${KOR[n]}각형인 각기둥과 각뿔이 있어요. 두 입체도형의 ${p.name}의 수의 차는 몇 개일까요?`,
          answer: a - b,
          unit: "개",
          hints: [`${prism(n)}의 ${p.name}의 수와 ${pyramid(n)}의 ${p.name}의 수를 따로 구해요.`, "큰 수에서 작은 수를 빼요."],
          explain: `${prism(n)}의 ${josa(p.name, "은/는")} ${PRISM[p.name].calc(n)}(개), ${pyramid(n)}의 ${josa(p.name, "은/는")} ${p.calc(n)}(개)예요. 차는 $${a} - ${b} = ${a - b}$(개)예요.`,
        });
      },
    },
    {
      id: "side-faces",
      title: "옆면의 모양과 수",
      level: 2,
      make: (r) => {
        const n = pickN(r);
        const isPyramid = r.bool(0.65);
        const solid = isPyramid ? pyramid(n) : prism(n);
        const good = isPyramid ? "삼각형" : "직사각형";
        const bad = isPyramid ? "직사각형" : "삼각형";
        return choice(r, {
          prompt: `${solid}의 옆면은 어떤 도형이 몇 개일까요?`,
          correct: `${good} ${n}개`,
          wrong: [`${bad} ${n}개`, `${good} ${n + 1}개`, `${good} ${n * 2}개`, `${KOR[n]}각형 ${isPyramid ? 1 : 2}개`.replace(/^삼각형 1개$/, "사각형 1개")],
          hints: [isPyramid ? "각뿔의 옆면은 밑면의 변 하나와 각뿔의 꼭짓점으로 만들어져요." : "각기둥의 옆면은 두 밑면의 짝인 변을 이어서 만들어져요.", "옆면은 밑면의 변마다 하나씩 있어요."],
          explain: `${isPyramid ? "각뿔의 옆면은 모두 삼각형" : "각기둥의 옆면은 모두 직사각형"}이고, 밑면의 변마다 하나씩 있어요. ${solid}의 밑면은 변이 ${n}개이니 옆면은 ${good} ${n}개예요.`,
        });
      },
    },
    {
      id: "same-base-diff",
      title: "같은 밑면, 다른 입체",
      level: 3,
      make: (r) => {
        const n = pickN(r);
        const byEdge = r.bool(0.6);
        const ask = r.pick([
          { what: "각기둥의 꼭짓점은", val: 2 * n, how: `${prism(n)}의 꼭짓점은 $${n} \\times 2 = ${2 * n}$(개)예요.` },
          { what: "각기둥의 면은", val: n + 2, how: `${prism(n)}의 면은 $${n} + 2 = ${n + 2}$(개)예요.` },
          { what: "각뿔의 모서리는", val: 2 * n, how: `${pyramid(n)}의 모서리는 $${n} \\times 2 = ${2 * n}$(개)예요.` },
          { what: "각뿔의 면은", val: n + 1, how: `${pyramid(n)}의 면은 $${n} + 1 = ${n + 1}$(개)예요.` },
        ]);
        const diff = byEdge ? n : n - 1;
        const part = byEdge ? "모서리" : "꼭짓점";
        return numeric({
          prompt: `밑면의 모양이 같은 각기둥과 각뿔이 있어요. 각기둥의 ${josa(part, "은/는")} 각뿔의 ${part}보다 ${diff}개 많아요. 이 ${ask.what} 몇 개일까요?`,
          answer: ask.val,
          unit: "개",
          hints: [
            byEdge ? "밑면의 변의 수를 □라 하면 각기둥의 모서리는 □ × 3, 각뿔의 모서리는 □ × 2예요." : "밑면의 변의 수를 □라 하면 각기둥의 꼭짓점은 □ × 2, 각뿔의 꼭짓점은 □ + 1이에요.",
            byEdge ? "두 수의 차는 □와 같아요." : "두 수의 차는 □ − 1이에요.",
          ],
          explain: byEdge
            ? `밑면의 변의 수를 □라 하면 모서리는 각기둥이 □ × 3, 각뿔이 □ × 2라서 차가 □예요. 그래서 밑면의 변은 ${n}개이고, ${ask.how}`
            : `밑면의 변의 수를 □라 하면 꼭짓점은 각기둥이 □ × 2, 각뿔이 □ + 1이라서 차가 □ − 1이에요. $${diff} + 1 = ${n}$이니 밑면의 변은 ${n}개이고, ${ask.how}`,
        });
      },
    },
    {
      id: "edge-length-sum",
      title: "모든 모서리 길이의 합",
      level: 3,
      make: (r) => {
        const n = pickN(r, 3, 8);
        const a = r.int(2, 9);
        const b = r.int(4, 20);
        // 옆 모서리는 밑면의 중심에서 꼭짓점까지의 거리보다 넉넉히 길어야 각뿔이 선다
        need(a !== b && b > a / (2 * Math.sin(Math.PI / n)) + 1);
        return numeric({
          prompt: `밑면이 한 변 ${a} cm인 정${KOR[n]}각형이고, 옆면끼리 만나는 모서리의 길이가 모두 ${b} cm인 ${pyramid(n)}이 있어요. 모든 모서리의 길이를 더하면 몇 cm일까요?`,
          answer: n * (a + b),
          unit: "cm",
          hints: ["모서리를 두 무리로 나눠요: 밑면의 둘레에 있는 모서리, 각뿔의 꼭짓점으로 올라가는 모서리.", `두 무리 모두 모서리가 ${n}개씩이에요.`],
          explain: `밑면의 둘레에 ${a} cm인 모서리가 ${n}개, 각뿔의 꼭짓점으로 올라가는 ${b} cm인 모서리가 ${n}개 있어요. $${a} \\times ${n} + ${b} \\times ${n} = ${a * n} + ${b * n} = ${n * (a + b)}$(cm)예요.`,
        });
      },
    },
    {
      id: "total-to-name",
      title: "수의 합으로 각뿔 찾기",
      level: 3,
      make: (r) => {
        const n = pickN(r);
        const [p, q] = r.sample(PARTS, 2);
        const total = p.count(n) + q.count(n);
        const others = [n + 1, n - 1, n + 2, n - 2, n * 2, n - 3].filter((k) => k >= 3 && k <= 12 && k !== n);
        return choice(r, {
          prompt: `${p.name}의 수와 ${q.name}의 수를 더하면 ${total}개인 각뿔이 있어요. 이 각뿔의 이름은 무엇일까요?`,
          correct: pyramid(n),
          wrong: others.map(pyramid),
          hints: [`각뿔의 ${p.name}의 수는 ${p.rule}, ${q.name}의 수는 ${josa(q.rule, "이에요/예요")}.`, "보기의 각뿔마다 두 수를 구해 더해 보아도 좋아요."],
          explain: `${pyramid(n)}의 ${josa(p.name, "은/는")} ${p.calc(n)}(개), ${josa(q.name, "은/는")} ${q.calc(n)}(개)이고, 더하면 $${p.count(n)} + ${q.count(n)} = ${total}$(개)예요. 그래서 이 각뿔은 ${pyramid(n)}이에요.`,
        });
      },
    },
  ],
};
export default set;
