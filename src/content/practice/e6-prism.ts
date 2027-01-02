import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, pickOne, type Rng } from "@/lib/practice";

const KOR: Record<number, string> = { 3: "삼", 4: "사", 5: "오", 6: "육", 7: "칠", 8: "팔", 9: "구", 10: "십", 11: "십일", 12: "십이" };
const prism = (n: number) => `${KOR[n]}각기둥`;
const pickN = (r: Rng, lo = 3, hi = 12) => r.int(lo, hi);
/** 밑면의 변이 n개인 각기둥의 꼭짓점·모서리·면의 수 */
const PARTS = [
  { name: "꼭짓점", count: (n: number) => 2 * n, rule: "(한 밑면의 변의 수) × 2", back: (n: number) => `$${2 * n} \\div 2 = ${n}$` },
  { name: "모서리", count: (n: number) => 3 * n, rule: "(한 밑면의 변의 수) × 3", back: (n: number) => `$${3 * n} \\div 3 = ${n}$` },
  { name: "면", count: (n: number) => n + 2, rule: "(한 밑면의 변의 수) + 2", back: (n: number) => `$${n + 2} - 2 = ${n}$` },
];
type Part = (typeof PARTS)[number];
const calc = (p: Part, n: number) => (p.name === "꼭짓점" ? `$${n} \\times 2 = ${2 * n}$` : p.name === "모서리" ? `$${n} \\times 3 = ${3 * n}$` : `$${n} + 2 = ${n + 2}$`);

const FACTS: { text: string; ok: boolean; why: string }[] = [
  { text: "각기둥의 두 밑면은 서로 평행하고 합동이에요.", ok: true, why: "각기둥은 위와 아래에 서로 평행하고 합동인 다각형이 있는 입체도형이에요. 그 두 면이 밑면이에요." },
  { text: "각기둥의 옆면은 모두 직사각형이에요.", ok: true, why: "각기둥에서 두 밑면을 잇는 옆면은 모두 직사각형이에요." },
  { text: "각기둥의 밑면은 1개예요.", ok: false, why: "각기둥의 밑면은 위와 아래에 하나씩, 모두 2개예요." },
  { text: "각기둥의 이름은 옆면의 모양에 따라 정해요.", ok: false, why: "각기둥의 이름은 밑면의 모양이 정해요. 옆면은 어느 각기둥이나 직사각형이에요." },
  { text: "각기둥의 옆면의 수는 한 밑면의 변의 수와 같아요.", ok: true, why: "밑면의 변 하나마다 옆면이 하나씩 붙어 있어서, 옆면의 수는 한 밑면의 변의 수와 같아요." },
  { text: "원기둥도 각기둥이에요.", ok: false, why: "각기둥의 밑면은 다각형이어야 해요. 원기둥은 밑면이 원이라서 각기둥이 아니에요." },
  { text: "직육면체는 사각기둥이에요.", ok: true, why: "직육면체는 마주 보는 두 면이 평행하고 합동인 직사각형이고 옆면도 직사각형이니 사각기둥이에요." },
  { text: "각기둥의 높이는 두 밑면을 잇는 모서리의 길이로 잴 수 있어요.", ok: true, why: "두 밑면을 잇는 옆면의 모서리는 길이가 높이와 같아요." },
  { text: "각기둥을 옆으로 눕히면 바닥에 닿은 옆면이 밑면이 돼요.", ok: false, why: "눕혀 놓아도 밑면은 '서로 평행하고 합동인 두 면'이에요. 바닥에 닿았다고 밑면이 되는 것은 아니에요." },
  { text: "각기둥의 꼭짓점의 수는 한 밑면의 변의 수의 3배예요.", ok: false, why: "꼭짓점은 두 밑면에 변의 수만큼씩 있어서 2배예요. 3배인 것은 모서리의 수예요." },
  { text: "각기둥의 전개도에서 잘린 모서리는 점선으로 그려요.", ok: false, why: "전개도에서 잘린 모서리는 실선, 접히는 모서리는 점선으로 그려요." },
  { text: "한 각기둥의 전개도는 여러 가지로 그릴 수 있어요.", ok: true, why: "어느 모서리를 자르느냐에 따라 전개도는 여러 가지가 나와요." },
  { text: "각기둥의 전개도에서 두 밑면을 옆면 줄의 같은 쪽에 나란히 붙여도 각기둥이 돼요.", ok: false, why: "두 밑면을 같은 쪽에 붙이면 접었을 때 두 밑면이 겹치고 반대쪽은 뚫려요. 밑면은 옆면 줄의 위와 아래에 하나씩 붙어야 해요." },
];

const set: PracticeSet = {
  conceptId: "e6-prism",
  templates: [
    {
      id: "name",
      title: "각기둥의 이름",
      level: 1,
      make: (r) => {
        const n = pickN(r);
        const byBase = r.bool();
        const others = [n + 1, n - 1, n + 2, n * 2, n - 2, n - 3].filter((k) => k >= 3 && k <= 12 && k !== n);
        return choice(r, {
          prompt: byBase ? `밑면이 ${KOR[n]}각형인 각기둥의 이름은 무엇일까요?` : `옆면이 직사각형 ${n}개로 이루어진 각기둥의 이름은 무엇일까요?`,
          correct: prism(n),
          wrong: [`${KOR[n]}각뿔`, ...others.map(prism)],
          hints: [byBase ? "각기둥의 이름은 밑면의 모양을 따라 붙여요." : "옆면의 수는 한 밑면의 변의 수와 같아요."],
          explain: byBase
            ? `각기둥의 이름은 밑면의 모양이 정해요. 밑면이 ${KOR[n]}각형이니 ${prism(n)}이에요.`
            : `옆면은 밑면의 변마다 하나씩 있어요. 옆면이 ${n}개이면 밑면은 변이 ${n}개인 ${KOR[n]}각형이니 ${prism(n)}이에요.`,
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
          prompt: `${prism(n)}의 ${josa(p.name, "은/는")} 모두 몇 개일까요?`,
          answer: p.count(n),
          unit: "개",
          hints: [`${prism(n)}의 한 밑면은 변이 ${n}개예요.`, `각기둥의 ${p.name}의 수는 ${josa(p.rule, "이에요/예요")}.`],
          explain: `${prism(n)}의 한 밑면의 변은 ${n}개예요. ${p.name}의 수는 ${p.rule}이니 ${calc(p, n)}(개)예요.`,
        });
      },
    },
    {
      id: "facts",
      title: "각기둥의 성질 가려내기",
      level: 1,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `각기둥에 대한 설명이에요. 옳은지 옳지 않은지 골라 보세요.\n\n"${f.text}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["같은 다각형 종이를 똑바로 쌓아 올린 탑을 떠올려 봐요."],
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
        return numeric({
          prompt: `${josa(given.name, "이/가")} ${given.count(n)}개인 각기둥이 있어요. 이 각기둥의 ${josa(ask.name, "은/는")} 몇 개일까요?`,
          answer: ask.count(n),
          unit: "개",
          hints: [`먼저 한 밑면의 변의 수를 구해요. 각기둥의 ${given.name}의 수는 ${josa(given.rule, "이에요/예요")}.`, `${ask.name}의 수는 ${josa(ask.rule, "이에요/예요")}.`],
          explain: `${given.name}의 수가 ${given.rule}이니 한 밑면의 변은 ${given.back(n)}(개)예요. ${prism(n)}이니 ${ask.name}의 수는 ${calc(ask, n)}(개)예요.`,
        });
      },
    },
    {
      id: "net-width",
      title: "전개도의 큰 직사각형",
      level: 2,
      make: (r) => {
        const n = pickN(r, 3, 10);
        const a = r.int(2, 9);
        const h = r.int(4, 15);
        need(a !== h && n * a !== h);
        return numeric({
          prompt: `밑면이 한 변 ${a} cm인 정${KOR[n]}각형이고 높이가 ${h} cm인 ${prism(n)}이 있어요. 전개도에서 옆면이 이어져 만든 큰 직사각형의 가로는 몇 cm일까요?`,
          answer: n * a,
          unit: "cm",
          hints: [`큰 직사각형의 가로는 옆면 ${n}개의 가로를 이은 길이예요.`, "옆면의 가로는 밑면의 한 변과 같아요."],
          explain: `옆면 ${n}개의 가로가 밑면의 변과 하나씩 맞닿아요. 그래서 큰 직사각형의 가로는 밑면의 둘레 $${a} \\times ${n} = ${a * n}$(cm)이고, 세로는 높이 ${h} cm예요.`,
        });
      },
    },
    {
      id: "combine-counts",
      title: "두 수의 합과 차",
      level: 2,
      make: (r) => {
        const n = pickN(r);
        const [p, q] = r.sample(PARTS, 2);
        const add = r.bool();
        const [a, b] = [p.count(n), q.count(n)];
        need(a !== b);
        return numeric({
          prompt: `${prism(n)}에서 ${p.name}의 수와 ${q.name}의 수의 ${add ? "합은" : "차는"} 몇 개일까요?`,
          answer: add ? a + b : Math.abs(a - b),
          unit: "개",
          hints: [`${prism(n)}의 한 밑면의 변은 ${n}개예요.`, `${p.name}의 수와 ${q.name}의 수를 따로 구한 다음 ${add ? "더해요" : "큰 수에서 작은 수를 빼요"}.`],
          explain: `${p.name}의 수는 ${calc(p, n)}(개), ${q.name}의 수는 ${calc(q, n)}(개)예요. 그래서 ${add ? `합은 $${a} + ${b} = ${a + b}$` : `차는 $${Math.max(a, b)} - ${Math.min(a, b)} = ${Math.abs(a - b)}$`}(개)예요.`,
        });
      },
    },
    {
      id: "side-edges",
      title: "높이와 같은 모서리",
      level: 2,
      make: (r) => {
        const n = pickN(r);
        const h = r.int(3, 15);
        need(h !== n);
        return numeric({
          prompt: `높이가 ${h} cm인 ${prism(n)}이 있어요. 두 밑면을 잇는 모서리의 길이를 모두 더하면 몇 cm일까요?`,
          answer: n * h,
          unit: "cm",
          hints: ["두 밑면을 잇는 모서리는 길이가 높이와 같아요.", `두 밑면을 잇는 모서리는 한 밑면의 꼭짓점마다 하나씩, 모두 ${n}개예요.`],
          explain: `두 밑면을 잇는 모서리는 ${n}개이고 길이는 모두 높이와 같은 ${h} cm예요. 그래서 $${h} \\times ${n} = ${h * n}$(cm)예요.`,
        });
      },
    },
    {
      id: "edge-sum",
      title: "모든 모서리 길이의 합",
      level: 3,
      make: (r) => {
        const n = pickN(r, 3, 10);
        const a = r.int(2, 9);
        const h = r.int(4, 15);
        need(a !== h);
        return numeric({
          prompt: `밑면이 한 변 ${a} cm인 정${KOR[n]}각형이고 높이가 ${h} cm인 ${prism(n)}이 있어요. 모든 모서리의 길이를 더하면 몇 cm일까요?`,
          answer: 2 * n * a + n * h,
          unit: "cm",
          hints: ["모서리를 세 무리로 나눠요: 위 밑면의 둘레, 아래 밑면의 둘레, 두 밑면을 잇는 모서리.", `길이가 ${a} cm인 모서리는 ${2 * n}개, 길이가 ${h} cm인 모서리는 ${n}개예요.`],
          explain: `두 밑면의 둘레에 ${a} cm인 모서리가 $${n} \\times 2 = ${2 * n}$(개), 두 밑면을 잇는 ${h} cm인 모서리가 ${n}개 있어요. $${a} \\times ${2 * n} + ${h} \\times ${n} = ${2 * n * a} + ${n * h} = ${2 * n * a + n * h}$(cm)예요.`,
        });
      },
    },
    {
      id: "height-from-edge-sum",
      title: "모서리 길이의 합으로 높이 구하기",
      level: 3,
      make: (r) => {
        const n = pickN(r, 3, 10);
        const a = r.int(2, 9);
        const h = r.int(4, 15);
        need(a !== h);
        const S = 2 * n * a + n * h;
        return numeric({
          prompt: `밑면이 한 변 ${a} cm인 정${KOR[n]}각형인 ${prism(n)}이 있어요. 모든 모서리의 길이의 합이 ${S} cm일 때, 이 각기둥의 높이는 몇 cm일까요?`,
          answer: h,
          unit: "cm",
          hints: [`두 밑면의 둘레에 있는 모서리 ${2 * n}개의 길이의 합을 먼저 구해요.`, `남은 길이는 두 밑면을 잇는 모서리 ${n}개의 길이의 합이에요.`],
          explain: `두 밑면의 둘레에 있는 모서리의 합은 $${a} \\times ${2 * n} = ${2 * n * a}$(cm)예요. 남은 $${S} - ${2 * n * a} = ${n * h}$(cm)가 두 밑면을 잇는 모서리 ${n}개의 합이니, 높이는 $${n * h} \\div ${n} = ${h}$(cm)예요.`,
        });
      },
    },
    {
      id: "total-to-name",
      title: "수의 합으로 각기둥 찾기",
      level: 3,
      make: (r) => {
        const n = pickN(r);
        const total = 6 * n + 2;
        const others = [n + 1, n - 1, n + 2, n - 2, n * 2, n - 3].filter((k) => k >= 3 && k <= 12 && k !== n);
        return choice(r, {
          prompt: `꼭짓점, 모서리, 면의 수를 모두 더하면 ${total}개인 각기둥이 있어요. 이 각기둥의 이름은 무엇일까요?`,
          correct: prism(n),
          wrong: others.map(prism),
          hints: ["한 밑면의 변의 수를 □라 하면 꼭짓점은 □ × 2, 모서리는 □ × 3, 면은 □ + 2예요.", `모두 더하면 □ × 6 + 2예요. 이것이 ${josa(total, "이/가")} 되는 □를 찾아요.`],
          explain: `한 밑면의 변의 수를 □라 하면 세 수의 합은 □ × 6 + 2예요. $${total} - 2 = ${total - 2}$, $${total - 2} \\div 6 = ${n}$이니 밑면은 ${KOR[n]}각형이고, 이 각기둥은 ${prism(n)}이에요. (꼭짓점 ${2 * n}개, 모서리 ${3 * n}개, 면 ${n + 2}개)`,
        });
      },
    },
  ],
};
export default set;
