import type { PracticeSet } from "@/content/types";
import { choice, need, numeric, pickOne } from "@/lib/practice";

const NUM_KO = ["", "", "", "삼", "사", "오", "육", "칠", "팔", "구", "십", "십일", "십이", "십삼", "십사"];
type Kind = "기둥" | "뿔" | "뿔대";
const KINDS: Kind[] = ["기둥", "뿔", "뿔대"];
const solid = (n: number, k: Kind) => `${NUM_KO[n]}각${k}`;
const hedron = (f: number) => `${NUM_KO[f]}면체`;
const F = (n: number, k: Kind) => (k === "뿔" ? n + 1 : n + 2);
const E = (n: number, k: Kind) => (k === "뿔" ? 2 * n : 3 * n);
const V = (n: number, k: Kind) => (k === "뿔" ? n + 1 : 2 * n);
type Part = "면" | "모서리" | "꼭짓점";
const PARTS: Part[] = ["면", "모서리", "꼭짓점"];
const cnt = (n: number, k: Kind, p: Part) => (p === "면" ? F(n, k) : p === "모서리" ? E(n, k) : V(n, k));
/** n으로 나타낸 개수(풀이용) */
const formula = (k: Kind, p: Part) => (p === "면" ? (k === "뿔" ? "n + 1" : "n + 2") : p === "모서리" ? (k === "뿔" ? "2n" : "3n") : k === "뿔" ? "n + 1" : "2n");
const how = (n: number, k: Kind, p: Part) => {
  if (p === "면") return k === "뿔" ? `옆면 ${n}개와 밑면 1개로 $${n} + 1 = ${n + 1}$개` : `옆면 ${n}개와 밑면 2개로 $${n} + 2 = ${n + 2}$개`;
  if (p === "모서리") return k === "뿔" ? `밑면에 ${n}개, 옆에 ${n}개로 $${n} \\times 2 = ${2 * n}$개` : `두 밑면에 ${n}개씩, 옆에 ${n}개로 $${n} \\times 3 = ${3 * n}$개`;
  return k === "뿔" ? `밑면에 ${n}개와 뿔의 꼭짓점 1개로 $${n} + 1 = ${n + 1}$개` : `두 밑면에 ${n}개씩 $${n} \\times 2 = ${2 * n}$개`;
};

interface Regular {
  name: string;
  f: number;
  face: string;
  p: number; // 면 하나의 변의 수
  q: number; // 한 꼭짓점에 모인 면의 수
}
const REGULARS: Regular[] = [
  { name: "정사면체", f: 4, face: "정삼각형", p: 3, q: 3 },
  { name: "정육면체", f: 6, face: "정사각형", p: 4, q: 3 },
  { name: "정팔면체", f: 8, face: "정삼각형", p: 3, q: 4 },
  { name: "정십이면체", f: 12, face: "정오각형", p: 5, q: 3 },
  { name: "정이십면체", f: 20, face: "정삼각형", p: 3, q: 5 },
];
const GATHER: { face: string; angle: number; k: number }[] = [
  { face: "정삼각형", angle: 60, k: 3 },
  { face: "정삼각형", angle: 60, k: 4 },
  { face: "정삼각형", angle: 60, k: 5 },
  { face: "정삼각형", angle: 60, k: 6 },
  { face: "정사각형", angle: 90, k: 3 },
  { face: "정사각형", angle: 90, k: 4 },
  { face: "정오각형", angle: 108, k: 3 },
  { face: "정육각형", angle: 120, k: 3 },
];

const CLAIMS: { s: string; ok: boolean; why: string }[] = [
  { s: "각뿔대의 두 밑면은 서로 합동이에요.", ok: false, why: "각뿔대의 두 밑면은 평행하지만 크기가 달라서 합동이 아니에요. 두 밑면이 평행하고 합동인 것은 각기둥이에요." },
  { s: "각뿔대의 옆면은 모두 사다리꼴이에요.", ok: true, why: "각뿔을 밑면에 평행하게 자르면 옆면의 위아래 두 변이 평행해져요. 그래서 옆면은 모두 사다리꼴이에요." },
  { s: "원기둥은 다면체예요.", ok: false, why: "다면체는 평평한 다각형 면으로만 둘러싸인 입체예요. 원기둥은 옆면이 굽어 있고 밑면이 원이라서 다면체가 아니에요." },
  { s: "정다면체는 모두 다섯 가지뿐이에요.", ok: true, why: "정사면체, 정육면체, 정팔면체, 정십이면체, 정이십면체의 다섯 가지뿐이에요. 한 꼭짓점에 3개 이상 모이고 각의 합이 360°보다 작은 조합이 이것밖에 없어요." },
  { s: "모든 면이 합동인 정다각형이면 언제나 정다면체예요.", ok: false, why: "꼭짓점마다 모인 면의 개수도 같아야 정다면체예요. 정삼각형 6개로 둘러싸인 입체처럼, 꼭짓점마다 모인 면의 수가 다르면 정다면체가 아니에요." },
  { s: "면의 모양이 정육각형인 정다면체가 있어요.", ok: false, why: "정육각형은 한 내각이 120°라서 3개만 모아도 360°가 되어 평평하게 깔려요. 뾰족한 꼭짓점을 만들 수 없으니 그런 정다면체는 없어요." },
  { s: "밑면의 모양이 같은 각기둥과 각뿔대는 면의 개수가 같아요.", ok: true, why: "밑면이 n각형이면 각기둥도 각뿔대도 옆면 n개와 밑면 2개로 면이 $n + 2$개예요." },
  { s: "각뿔은 면의 개수와 꼭짓점의 개수가 같아요.", ok: true, why: "n각뿔의 면은 옆면 n개와 밑면 1개로 $n + 1$개, 꼭짓점은 밑면의 n개와 뿔의 꼭짓점 1개로 $n + 1$개예요." },
  { s: "정팔면체의 한 꼭짓점에 모인 면은 3개예요.", ok: false, why: "정팔면체는 한 꼭짓점에 정삼각형이 4개 모여요. 정삼각형이 3개 모이는 것은 정사면체예요." },
  { s: "정십이면체의 면은 모두 정오각형이에요.", ok: true, why: "정오각형 3개를 한 꼭짓점에 모으면 각의 합이 324°라서 접을 수 있고, 이렇게 만든 것이 정십이면체예요." },
  { s: "정오각형과 정육각형으로 이루어진 축구공 모양은 정다면체예요.", ok: false, why: "정다면체는 모든 면이 합동인 정다각형이어야 해요. 축구공 모양은 면이 두 종류라서 정다면체가 아니에요." },
  { s: "한 꼭짓점에 모인 각의 크기의 합이 360°이면 뾰족한 꼭짓점을 만들 수 있어요.", ok: false, why: "각의 합이 딱 360°이면 틈이 없어서 평평하게 깔려요. 접어 올리려면 합이 360°보다 작아야 해요." },
  { s: "정이십면체의 면은 모두 정삼각형이에요.", ok: true, why: "정이십면체는 한 꼭짓점에 정삼각형이 5개씩 모인 정다면체예요. 면은 정삼각형 20개예요." },
  { s: "각기둥의 두 밑면은 서로 평행하고 합동이에요.", ok: true, why: "각기둥은 두 밑면이 평행하고 합동인 다각형이에요. 평행하지만 합동이 아닌 것은 각뿔대예요." },
  { s: "정다면체의 한 꼭짓점에는 면이 적어도 3개 모여요.", ok: true, why: "면이 2개만 만나면 책장처럼 펼쳐질 뿐 공간을 둘러쌀 수 없어요. 뾰족한 꼭짓점을 만들려면 적어도 3개의 면이 필요해요." },
  { s: "n각뿔의 모서리는 3n개예요.", ok: false, why: "n각뿔의 모서리는 밑면에 n개, 옆에 n개로 2n개예요. 3n개인 것은 n각기둥과 n각뿔대예요." },
];

const set: PracticeSet = {
  conceptId: "m1-polyhedron",
  templates: [
    {
      id: "count",
      title: "면·모서리·꼭짓점의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(3, 12);
        const k = r.pick(KINDS);
        const p = r.pick(PARTS);
        return numeric({
          prompt: `${solid(n, k)}의 ${p}${p === "모서리" ? "는" : "은"} 몇 개일까요?`,
          answer: cnt(n, k, p),
          unit: "개",
          hints: [`${solid(n, k)}의 밑면은 ${NUM_KO[n]}각형이에요.`, "밑면에 있는 것과 옆에 있는 것을 나누어 세어요."],
          explain: `${solid(n, k)}의 ${p}${p === "모서리" ? "는" : "은"} ${how(n, k, p)}예요.`,
        });
      },
    },
    {
      id: "side-face",
      title: "옆면의 모양",
      level: 1,
      make: (r) => {
        const n = r.int(5, 12);
        const k = r.pick(KINDS);
        const ok = k === "기둥" ? "직사각형" : k === "뿔" ? "삼각형" : "사다리꼴";
        const why =
          k === "기둥"
            ? "각기둥은 합동인 두 밑면이 평행하게 마주 보고, 옆면은 모두 직사각형이에요."
            : k === "뿔"
              ? "각뿔의 옆면은 밑면의 한 변과 뿔의 꼭짓점을 이은 삼각형이에요."
              : "각뿔대는 각뿔을 밑면에 평행하게 잘라 만들어서, 옆면은 위아래 두 변이 평행한 사다리꼴이에요.";
        return choice(r, {
          prompt: `${solid(n, k)}의 옆면은 어떤 모양일까요?`,
          correct: ok,
          wrong: ["직사각형", "삼각형", "사다리꼴", `${NUM_KO[n]}각형`],
          hints: ["밑면의 모양과 옆면의 모양을 헷갈리지 않게 나누어 생각해요.", "각기둥, 각뿔, 각뿔대는 옆면의 모양이 서로 달라요."],
          explain: `${why} ${NUM_KO[n]}각형은 밑면의 모양이에요.`,
        });
      },
    },
    {
      id: "regular-basic",
      title: "정다면체의 면과 꼭짓점",
      level: 1,
      make: (r) => {
        const s = r.pick(REGULARS);
        const v = r.pick(["face", "gather", "name"] as const);
        const fact = `${s.name}는 ${s.face} ${s.f}개로 둘러싸여 있고, 한 꼭짓점에 면이 ${s.q}개씩 모여요.`;
        if (v === "face") {
          return choice(r, {
            prompt: `${s.name}의 면은 어떤 모양일까요?`,
            correct: s.face,
            wrong: ["정삼각형", "정사각형", "정오각형", "정육각형"],
            hints: ["정다면체의 면은 정삼각형, 정사각형, 정오각형 중 하나예요.", "면이 정삼각형인 정다면체가 세 가지예요."],
            explain: fact,
          });
        }
        if (v === "gather") {
          return choice(r, {
            prompt: `${s.name}의 한 꼭짓점에 모인 면은 몇 개일까요?`,
            correct: `${s.q}개`,
            wrong: ["3개", "4개", "5개", "6개"],
            hints: [`${s.name}의 면은 ${s.face}이에요.`, "한 꼭짓점에 모인 각의 합은 360°보다 작아야 해요."],
            explain: fact,
          });
        }
        return choice(r, {
          prompt: `면이 모두 ${s.face}이고 한 꼭짓점에 면이 ${s.q}개씩 모인 정다면체는 무엇일까요?`,
          correct: s.name,
          wrong: r.shuffle(REGULARS.filter((x) => x !== s).map((x) => x.name)),
          hints: ["정삼각형이 3개, 4개, 5개 모이면 차례로 정사면체, 정팔면체, 정이십면체예요.", "정사각형 3개는 정육면체, 정오각형 3개는 정십이면체예요."],
          explain: fact,
        });
      },
    },
    {
      id: "reverse-count",
      title: "개수로 다른 개수 구하기",
      level: 2,
      make: (r) => {
        const n = r.int(4, 12);
        const k = r.pick(KINDS);
        const [given, ask] = r.sample(PARTS, 2);
        need(!(k === "뿔" && given !== "모서리" && ask !== "모서리"));
        const g = cnt(n, k, given);
        return numeric({
          prompt: `${given}의 개수가 ${g}개인 각${k}${k === "뿔대" ? "가" : "이"} 있어요. 이 각${k}의 ${ask}${ask === "모서리" ? "는" : "은"} 몇 개일까요?`,
          answer: cnt(n, k, ask),
          unit: "개",
          hints: [`밑면을 n각형이라 하면 각${k}의 ${given}의 개수는 $${formula(k, given)}$개예요.`, "n을 구한 다음 묻는 개수를 세어요."],
          explain: `밑면을 n각형이라 하면 ${given}의 개수는 $${formula(k, given)} = ${g}$에서 $n = ${n}$, 곧 ${solid(n, k)}${k === "뿔대" ? "예요" : "이에요"}. ${ask}${ask === "모서리" ? "는" : "은"} ${how(n, k, ask)}예요.`,
        });
      },
    },
    {
      id: "identify",
      title: "설명에 맞는 다면체",
      level: 2,
      make: (r) => {
        const f = r.int(5, 12);
        const k = r.pick(KINDS);
        const nOf = (kk: Kind) => (kk === "뿔" ? f - 1 : f - 2);
        const n = nOf(k);
        const desc =
          k === "기둥"
            ? "두 밑면이 서로 평행하고 합동이며, 옆면이 모두 직사각형"
            : k === "뿔"
              ? "밑면이 한 개이고, 옆면이 모두 삼각형"
              : "두 밑면이 서로 평행하지만 합동은 아니고, 옆면이 모두 사다리꼴";
        const otherKinds = KINDS.filter((x) => x !== k);
        return choice(r, {
          prompt: `${desc}인 ${hedron(f)}의 이름은 무엇일까요?`,
          correct: solid(n, k),
          wrong: [solid(nOf(otherKinds[0]), otherKinds[0]), solid(nOf(otherKinds[1]), otherKinds[1]), solid(f, k), solid(n + 1, k)],
          hints: ["옆면의 모양으로 각기둥, 각뿔, 각뿔대 중 무엇인지 먼저 정해요.", `면이 ${f}개가 되려면 밑면이 몇 각형이어야 하는지 찾아요.`],
          explain: `옆면이 ${k === "기둥" ? "직사각형" : k === "뿔" ? "삼각형" : "사다리꼴"}이니 각${k}${k === "뿔대" ? "예요" : "이에요"}. 밑면이 n각형인 각${k}의 면은 $${formula(k, "면")}$개이므로 $${formula(k, "면")} = ${f}$에서 $n = ${n}$, 곧 ${solid(n, k)}${k === "뿔대" ? "예요" : "이에요"}.`,
        });
      },
    },
    {
      id: "vertex-angle-sum",
      title: "한 꼭짓점에 모인 각",
      level: 2,
      make: (r) => {
        const g = r.pick(GATHER);
        const total = g.angle * g.k;
        const askGap = total < 360 && r.bool(0.45);
        const verdict =
          total < 360 ? "합이 360°보다 작아서 접어 올리면 뾰족한 꼭짓점이 돼요." : "합이 딱 360°라서 틈 없이 평평하게 깔리고, 꼭짓점을 만들 수 없어요.";
        return numeric({
          prompt: `${g.face} ${g.k}개를 한 점에 모아 평평하게 놓았어요. ${askGap ? "이때 남는 틈의 각의 크기는 몇 도일까요?" : "그 점에 모인 각의 크기의 합은 몇 도일까요?"}`,
          answer: askGap ? 360 - total : total,
          unit: "°",
          hints: [`${g.face}의 한 내각의 크기는 ${g.angle}°예요.`, askGap ? "한 점을 빙 둘러싼 각은 360°예요. 모인 각의 합을 빼요." : `${g.angle}°가 ${g.k}개 모였어요.`],
          explain: `${g.face}의 한 내각은 ${g.angle}°이니 모인 각의 합은 $${g.angle}° \\times ${g.k} = ${total}°$예요.${askGap ? ` 남는 틈은 $360° - ${total}° = ${360 - total}°$예요.` : ""} ${verdict}`,
        });
      },
    },
    {
      id: "claims",
      title: "옳은 설명일까?",
      level: 2,
      make: (r) => {
        const c = r.pick(CLAIMS);
        return pickOne({
          prompt: `다면체에 대한 다음 설명은 옳을까요?\n\n${c.s}`,
          choices: ["옳아요", "옳지 않아요"],
          correct: c.ok ? "옳아요" : "옳지 않아요",
          hints: ["각기둥, 각뿔, 각뿔대의 밑면과 옆면을 떠올려 보세요.", "정다면체는 두 조건을 모두 만족해야 해요: 면이 모두 합동인 정다각형이고, 꼭짓점마다 모인 면의 개수가 같아요."],
          explain: c.why,
        });
      },
    },
    {
      id: "sum-condition",
      title: "개수의 합으로 다면체 찾기",
      level: 3,
      make: (r) => {
        const n = r.int(4, 12);
        const k = r.pick(KINDS);
        const [a, b, ask] = r.shuffle(PARTS);
        const total = cnt(n, k, a) + cnt(n, k, b);
        const per = { "n + 1": [1, 1], "n + 2": [1, 2], "2n": [2, 0], "3n": [3, 0] } as Record<string, [number, number]>;
        const [ca, da] = per[formula(k, a)];
        const [cb, db] = per[formula(k, b)];
        const lhs = `${ca + cb}n${da + db ? ` + ${da + db}` : ""}`;
        return numeric({
          prompt: `${a}의 개수와 ${b}의 개수의 합이 ${total}인 각${k}${k === "뿔대" ? "가" : "이"} 있어요. 이 각${k}의 ${ask}${ask === "모서리" ? "는" : "은"} 몇 개일까요?`,
          answer: cnt(n, k, ask),
          unit: "개",
          hints: [`밑면을 n각형이라 하면 각${k}의 ${a}의 개수는 $${formula(k, a)}$개, ${b}의 개수는 $${formula(k, b)}$개예요.`, "두 식을 더한 값이 주어진 합과 같다는 식을 세워 n을 구해요."],
          explain: `밑면을 n각형이라 하면 ${a}의 개수와 ${b}의 개수의 합은 $(${formula(k, a)}) + (${formula(k, b)}) = ${lhs}$개예요. $${lhs} = ${total}$에서 $n = ${n}$, 곧 ${solid(n, k)}${k === "뿔대" ? "예요" : "이에요"}. ${ask}${ask === "모서리" ? "는" : "은"} ${how(n, k, ask)}예요.`,
        });
      },
    },
    {
      id: "regular-by-calc",
      title: "정다면체의 모서리와 꼭짓점 계산하기",
      level: 3,
      make: (r) => {
        const s = r.pick(REGULARS);
        const sides = s.f * s.p;
        const edge = r.bool();
        return numeric({
          prompt: `${s.name}는 ${s.face} ${s.f}개로 둘러싸여 있고, 한 꼭짓점에 면이 ${s.q}개씩 모여요. ${s.name}의 ${edge ? "모서리는" : "꼭짓점은"} 몇 개일까요? (하나하나 세지 말고 계산으로 구해 보세요.)`,
          answer: edge ? sides / 2 : sides / s.q,
          unit: "개",
          hints: [
            `${s.face} ${s.f}개의 ${edge ? "변" : "꼭짓점"}을 모두 세면 $${s.f} \\times ${s.p}$개예요.`,
            edge ? "모서리 하나에서 면 두 개가 만나니, 변을 두 번씩 센 셈이에요." : `꼭짓점 하나에 면이 ${s.q}개 모이니, 꼭짓점을 ${s.q}번씩 센 셈이에요.`,
          ],
          explain: edge
            ? `${s.face} ${s.f}개의 변은 $${s.f} \\times ${s.p} = ${sides}$개예요. 모서리 하나에서 두 면이 만나 변을 두 번씩 센 셈이라, 모서리는 $${sides} \\div 2 = ${sides / 2}$개예요.`
            : `${s.face} ${s.f}개의 꼭짓점은 $${s.f} \\times ${s.p} = ${sides}$개예요. 꼭짓점 하나에 면이 ${s.q}개 모여 ${s.q}번씩 센 셈이라, 꼭짓점은 $${sides} \\div ${s.q} = ${sides / s.q}$개예요.`,
        });
      },
    },
  ],
};
export default set;
