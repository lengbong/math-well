import type { PracticeSet } from "@/content/types";
import { choice, comma, gcd, josa, josaOnly, need, num, numeric, rawFrac, type Rng } from "@/lib/practice";

type Pair = [number, number];
function coprime(r: Rng, lo = 1, hi = 7): Pair {
  const a = r.int(lo, hi);
  const b = r.int(lo, hi);
  need(a !== b && gcd(a, b) === 1);
  return [a, b];
}
/** 서로 다른 두 이름 */
const two = (r: Rng) => r.sample(["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"], 2);
const THINGS = [
  { name: "구슬", unit: "개" },
  { name: "사탕", unit: "개" },
  { name: "색종이", unit: "장" },
  { name: "붙임딱지", unit: "장" },
  { name: "딱지", unit: "장" },
  { name: "초콜릿", unit: "개" },
];
/** 전체 × (몫의 수 / 합) 계산을 보여 주는 식(달러 포함) */
const share = (total: number, part: number, whole: number) => `$${total} \\times ${rawFrac(part, whole)} = ${(total * part) / whole}$`;

const set: PracticeSet = {
  conceptId: "e6-proportional-distribution",
  templates: [
    {
      id: "one-share",
      title: "비례배분한 몫 구하기",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r);
        const k = r.int(2, 9);
        const total = (a + b) * k;
        const t = r.pick(THINGS);
        const [p, q] = two(r);
        const first = r.bool();
        const part = first ? a : b;
        const who = first ? p : q;
        return numeric({
          prompt: `${t.name} ${josa(`${total}${t.unit}`, "을/를")} ${josa(p, "과/와")} ${josa(q, "이/가")} $${a} : ${b}$의 비로 나누어 가지려고 해요. ${who}의 몫은 몇 ${t.unit}일까요?`,
          answer: part * k,
          unit: t.unit,
          hints: [`전체를 $${a} + ${b} = ${a + b}$(묶음)으로 나눈다고 생각해요.`, `${who}의 몫은 그 가운데 ${part}묶음이에요.`],
          explain: `전체를 $${a} + ${b} = ${a + b}$(묶음)으로 나누면 한 묶음은 $${total} \\div ${a + b} = ${k}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. ${who}의 몫은 ${part}묶음이니 ${share(total, part, a + b)}(${t.unit})${josaOnly(t.unit, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "right-split",
      title: "맞게 나눈 것 고르기",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r);
        const k = r.int(3, 9);
        const total = (a + b) * k;
        const both = (x: number, y: number) => `${x}, ${y}`;
        const cands: Pair[] = [
          [a * (k - 1), b * (k - 1)],
          [a * (k + 1), b * (k + 1)],
          [a * k + 1, b * k - 1],
          [a * k - 1, b * k + 1],
          [a, total - a],
        ];
        if (total % 2 === 0) cands.unshift([total / 2, total / 2]);
        const wrong = cands.filter(([x, y]) => x > 0 && y > 0 && !(x + y === total && x * b === y * a)).map(([x, y]) => both(x, y));
        return choice(r, {
          prompt: `${josa(total, "을/를")} $${a} : ${b}$의 비로 비례배분한 것은 어느 것일까요?`,
          correct: both(a * k, b * k),
          wrong,
          hints: ["나눈 두 몫은 합이 전체와 같아야 해요.", "두 몫의 비도 주어진 비와 같아야 해요."],
          explain: `한 묶음은 $${total} \\div ${a + b} = ${k}$이니 두 몫은 $${k} \\times ${a} = ${a * k}$, $${k} \\times ${b} = ${b * k}$. 두 수를 더하면 ${josa(total, "이/가")} 되고, 비도 $${a} : ${b}$의 비와 같아요.`,
        });
      },
    },
    {
      id: "share-fraction",
      title: "몫은 전체의 얼마일까",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r);
        const t = r.pick(THINGS);
        const [p, q] = two(r);
        const first = r.bool();
        const [mine, other] = first ? [a, b] : [b, a];
        const who = first ? p : q;
        return choice(r, {
          prompt: `${josa(t.name, "을/를")} ${josa(p, "과/와")} ${josa(q, "이/가")} $${a} : ${b}$의 비로 나누어 가져요. ${who}의 몫은 전체의 얼마일까요?`,
          correct: `$${rawFrac(mine, a + b)}$`,
          wrong: [`$${rawFrac(mine, other)}$`, `$${rawFrac(other, a + b)}$`, `$${rawFrac(1, a + b)}$`, `$${rawFrac(other, mine)}$`, `$${rawFrac(1, mine)}$`],
          hints: [`전체는 $${a} + ${b} = ${a + b}$(묶음)이에요.`, `${who}의 몫은 그 가운데 ${mine}묶음이에요.`],
          explain: `전체를 $${a} + ${b} = ${a + b}$(묶음)으로 보면 ${who}의 몫은 ${mine}묶음이에요. 그래서 전체의 $${rawFrac(mine, a + b)}$만큼 가져요. 분모는 언제나 비의 두 수의 합이에요.`,
        });
      },
    },
    {
      id: "simplify-first",
      title: "비를 먼저 간단히 하고 나누기",
      level: 2,
      make: (r) => {
        const [a, b] = coprime(r);
        const k = r.int(2, 8);
        const [p, q] = two(r);
        const first = r.bool();
        const part = first ? a : b;
        const who = first ? p : q;
        if (r.bool()) {
          const u = r.pick([500, 1000, 1500, 2000]);
          const t = r.pick(THINGS);
          const total = (a + b) * k;
          return numeric({
            prompt: `${josa(p, "은/는")} ${comma(a * u)}원, ${josa(q, "은/는")} ${comma(b * u)}원을 내어 ${t.name} ${josa(`${total}${t.unit}`, "을/를")} 샀어요. 낸 돈의 비로 나누면 ${josa(who, "은/는")} 몇 ${josa(t.unit, "을/를")} 가져야 할까요?`,
            answer: part * k,
            unit: t.unit,
            hints: ["낸 돈의 비를 가장 간단한 자연수의 비로 나타내요.", "비의 두 수의 합을 분모로 하는 분수를 전체에 곱해요."],
            explain: `낸 돈의 비를 간단히 하면 $${a * u} : ${b * u} = ${a} : ${b}$. ${who}의 몫은 ${share(total, part, a + b)}(${t.unit})${josaOnly(t.unit, "이에요/예요")}.`,
          });
        }
        const h = r.int(2, 4);
        const unit = r.pick([500, 1000, 2000]);
        const total = (a + b) * k * unit;
        return numeric({
          prompt: `${josa(p, "과/와")} ${josa(q, "이/가")} 벼룩시장에서 함께 일해 ${comma(total)}원을 벌었어요. ${josa(p, "은/는")} ${a * h}시간, ${josa(q, "은/는")} ${b * h}시간 일했어요. 일한 시간의 비로 나누면 ${josa(who, "은/는")} 얼마를 받아야 할까요?`,
          answer: part * k * unit,
          unit: "원",
          hints: ["일한 시간의 비를 가장 간단한 자연수의 비로 나타내요.", "비의 두 수의 합을 분모로 하는 분수를 전체에 곱해요."],
          explain: `일한 시간의 비 $${a * h} : ${b * h}$의 두 항을 ${josa(h, "으로/로")} 나누어 간단히 하면 $${a} : ${b}$의 비가 돼요. ${who}의 몫은 ${share(total, part, a + b)}(원)이에요.`,
        });
      },
    },
    {
      id: "decimal-ratio",
      title: "소수의 비로 섞기",
      level: 2,
      make: (r) => {
        const [a, b] = coprime(r);
        const g = r.int(1, 4);
        const k = r.int(2, 6);
        need((a * g) % 10 !== 0 && (b * g) % 10 !== 0 && a * g < 10 && b * g < 10);
        const total = (a + b) * k * 50;
        const askFirst = r.bool();
        const part = askFirst ? a : b;
        const x = num((a * g) / 10);
        const y = num((b * g) / 10);
        return numeric({
          prompt: `원액과 물을 $${x} : ${y}$의 비로 섞어 주스를 모두 ${comma(total)} mL 만들려고 해요. ${askFirst ? "원액" : "물"}은 몇 mL 넣어야 할까요?`,
          answer: part * k * 50,
          unit: "mL",
          hints: ["소수의 비는 두 항에 10을 곱해 자연수의 비로 바꿔요.", "가장 간단한 자연수의 비로 만든 다음 비례배분해요."],
          explain: `$${x} : ${y}$의 두 항에 10을 곱하고 간단히 하면 $${a} : ${b}$의 비가 돼요. ${askFirst ? "원액" : "물"}의 양은 ${share(total, part, a + b)}(mL)예요.`,
        });
      },
    },
    {
      id: "share-gap",
      title: "두 몫의 차",
      level: 2,
      make: (r) => {
        const [x, y] = coprime(r);
        const [a, b] = [Math.max(x, y), Math.min(x, y)];
        const k = r.int(2, 9);
        const total = (a + b) * k;
        const t = r.pick(THINGS);
        const [p, q] = two(r);
        return numeric({
          prompt: `${t.name} ${josa(`${total}${t.unit}`, "을/를")} ${josa(p, "과/와")} ${josa(q, "이/가")} $${a} : ${b}$의 비로 나누어 가졌어요. ${josa(p, "은/는")} ${q}보다 몇 ${josa(t.unit, "을/를")} 더 가졌을까요?`,
          answer: (a - b) * k,
          unit: t.unit,
          hints: ["두 사람의 몫을 따로 구해 빼요.", `한 묶음의 크기를 구하면, 두 사람의 차는 $${a} - ${b} = ${a - b}$(묶음)이에요.`],
          explain: `한 묶음은 $${total} \\div ${a + b} = ${k}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. ${p}의 몫은 $${k} \\times ${a} = ${a * k}$(${t.unit}), ${q}의 몫은 $${k} \\times ${b} = ${b * k}$(${t.unit})이니 차는 $${a * k} - ${b * k} = ${(a - b) * k}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "whole-from-share",
      title: "한 사람의 몫으로 전체 찾기",
      level: 2,
      make: (r) => {
        const [a, b] = coprime(r);
        const k = r.int(2, 9);
        const t = r.pick(THINGS);
        const [p, q] = two(r);
        need(a >= 2);
        return numeric({
          prompt: `${josa(t.name, "을/를")} ${josa(p, "과/와")} ${josa(q, "이/가")} $${a} : ${b}$의 비로 나누어 가졌더니 ${p}의 몫이 ${josa(`${a * k}${t.unit}`, "이었어요/였어요")}. 나누기 전에 ${josa(t.name, "은/는")} 모두 몇 ${josa(t.unit, "이었을까요/였을까요")}?`,
          answer: (a + b) * k,
          unit: t.unit,
          hints: [`${p}의 몫은 ${a}묶음이에요. 한 묶음은 몇 ${t.unit}일까요?`, `전체는 $${a} + ${b} = ${a + b}$(묶음)이에요.`],
          explain: `${p}의 몫 ${josa(`${a * k}${t.unit}`, "이/가")} ${a}묶음이니 한 묶음은 $${a * k} \\div ${a} = ${k}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. 전체는 ${a + b}묶음이니 $${k} \\times ${a + b} = ${(a + b) * k}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "divisible",
      title: "남김없이 나눌 수 있는 개수",
      level: 2,
      make: (r) => {
        const [a, b] = coprime(r);
        const s = a + b;
        need(s >= 4);
        const k = r.int(3, 9);
        const ok = s * k;
        const cands = [ok + 1, ok - 1, ok + 2, a * b * 2, a * 10, b * 10, ok - 2].filter((v) => v > s && v % s !== 0);
        const t = r.pick(THINGS);
        return choice(r, {
          prompt: `${josa(t.name, "을/를")} 두 사람이 $${a} : ${b}$의 비로 쪼개지 않고 남김없이 나누어 가지려고 해요. ${josa(t.name, "이/가")} 몇 ${t.unit}일 때 그렇게 나눌 수 있을까요?`,
          correct: `${ok}${t.unit}`,
          wrong: cands.map((v) => `${v}${t.unit}`),
          hints: [`전체를 $${a} + ${b} = ${s}$(묶음)으로 나누어요.`, `전체가 ${josa(s, "으로/로")} 나누어떨어져야 한 묶음이 자연수가 돼요.`],
          explain: `전체를 ${s}묶음으로 나누니 전체가 ${s}의 배수여야 해요. $${ok} \\div ${s} = ${k}$(${t.unit})씩 한 묶음이 되어 ${josa(`${a * k}${t.unit}`, "과/와")} ${josa(`${b * k}${t.unit}`, "으로/로")} 나눌 수 있어요. 다른 보기는 ${josa(s, "으로/로")} 나누어떨어지지 않아요.`,
        });
      },
    },
    {
      id: "rectangle",
      title: "둘레와 비로 변의 길이 구하기",
      level: 3,
      make: (r) => {
        const [x, y] = coprime(r);
        const [a, b] = [Math.max(x, y), Math.min(x, y)];
        const k = r.int(2, 9);
        const half = (a + b) * k;
        const askW = r.bool();
        const part = askW ? a : b;
        return numeric({
          prompt: `둘레가 ${2 * half} cm인 직사각형이 있어요. 가로와 세로의 비는 ${josa(`$${a} : ${b}$`, "이에요/예요")}. ${askW ? "가로" : "세로"}는 몇 cm일까요?`,
          answer: part * k,
          unit: "cm",
          hints: ["둘레는 (가로 + 세로)의 2배예요. 먼저 가로와 세로의 합을 구해요.", "가로와 세로의 합을 주어진 비로 비례배분해요."],
          explain: `가로와 세로의 합은 $${2 * half} \\div 2 = ${half}$(cm)예요. 이것을 비례배분하면 ${askW ? "가로" : "세로"}는 ${share(half, part, a + b)}(cm)예요.`,
        });
      },
    },
    {
      id: "whole-from-gap",
      title: "차이로 전체 찾기",
      level: 3,
      make: (r) => {
        const [x, y] = coprime(r);
        const [a, b] = [Math.max(x, y), Math.min(x, y)];
        const k = r.int(2, 9);
        need(a - b >= 2);
        const t = r.pick(THINGS);
        const [p, q] = two(r);
        const gap = (a - b) * k;
        return numeric({
          prompt: `${josa(p, "과/와")} ${josa(q, "이/가")} ${josa(t.name, "을/를")} $${a} : ${b}$의 비로 나누었더니 ${josa(p, "이/가")} ${q}보다 ${gap}${t.unit} 더 많았어요. ${josa(t.name, "은/는")} 모두 몇 ${josa(t.unit, "이었을까요/였을까요")}?`,
          answer: (a + b) * k,
          unit: t.unit,
          hints: [`${p}의 몫은 ${a}묶음, ${q}의 몫은 ${b}묶음이에요. 몇 묶음 차이일까요?`, "한 묶음의 크기를 구한 다음 전체 묶음 수를 곱해요."],
          explain: `두 사람의 차는 $${a} - ${b} = ${a - b}$(묶음)이고 이것이 ${josa(`${gap}${t.unit}`, "이에요/예요")}. 한 묶음은 $${gap} \\div ${a - b} = ${k}$(${t.unit})이니 전체 ${a + b}묶음은 $${k} \\times ${a + b} = ${(a + b) * k}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
