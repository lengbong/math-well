import type { PracticeQuestion, PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, lcm, need, num, numeric, pickOne, rawFrac, reduce, type Rng } from "@/lib/practice";

type Pair = [number, number];
const rt = (a: number | string, b: number | string) => `$${a} : ${b}$`;
/** 서로소인 서로 다른 두 수 */
function coprime(r: Rng, lo = 1, hi = 9): Pair {
  const a = r.int(lo, hi);
  const b = r.int(lo, hi);
  need(a !== b && gcd(a, b) === 1);
  return [a, b];
}
/** 비를 고르는 문제. 정답과 비율이 같은 오답(표기만 다른 것)은 뺀다 */
function ratioChoice(r: Rng, q: { prompt: string; hints: string[]; explain: string; correct: Pair; wrong: Pair[] }): PracticeQuestion {
  const [p, s] = q.correct;
  const wrong = q.wrong.filter(([x, y]) => x > 0 && y > 0 && x * s !== y * p).map(([x, y]) => rt(x, y));
  return choice(r, { prompt: q.prompt, hints: q.hints, explain: q.explain, correct: rt(p, s), wrong });
}
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];

const set: PracticeSet = {
  conceptId: "e6-ratio-properties",
  templates: [
    {
      id: "same-ratio",
      title: "비율이 같은 비",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r, 2, 9);
        const k = r.int(2, 6);
        return ratioChoice(r, {
          prompt: `${rt(a, b)}의 전항과 후항에 ${josa(k, "을/를")} 곱해서 만든, 비율이 같은 비는 어느 것일까요?`,
          correct: [a * k, b * k],
          wrong: [
            [a + k, b + k],
            [a * k, b],
            [a, b * k],
            [b * k, a * k],
          ],
          hints: ["전항은 기호 : 의 앞에 있는 수, 후항은 뒤에 있는 수예요.", "두 항 모두에 같은 수를 곱해야 비율이 그대로예요."],
          explain: `$${a} \\times ${k} = ${a * k}$, $${b} \\times ${k} = ${b * k}$이니 ${josa(rt(a * k, b * k), "이에요/예요")}. 한쪽에만 곱하거나 같은 수를 더하면 비율이 달라져요.`,
        });
      },
    },
    {
      id: "simplify",
      title: "가장 간단한 자연수의 비",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r);
        const g = r.int(2, 12);
        return ratioChoice(r, {
          prompt: `${rt(a * g, b * g)}${josaOnly(b * g, "을/를")} 가장 간단한 자연수의 비로 나타낸 것은 어느 것일까요?`,
          correct: [a, b],
          wrong: [
            [b, a],
            [a, b * g],
            [a * g, b],
            [a, b + 1],
            [a + 1, b],
          ],
          hints: [`${josa(a * g, "과/와")} ${b * g}의 최대공약수를 찾아요.`, "두 항을 최대공약수로 나눠요."],
          explain: `${josa(a * g, "과/와")} ${b * g}의 최대공약수는 ${josa(g, "이에요/예요")}. 두 항을 ${josa(g, "으로/로")} 나누면 $${a * g} \\div ${g} = ${a}$, $${b * g} \\div ${g} = ${b}$이니 ${josa(rt(a, b), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-divisor",
      title: "어떤 수로 나누었을까",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r);
        const g = r.int(2, 12);
        return numeric({
          prompt: `${rt(a * g, b * g)}의 전항과 후항을 같은 수로 나누었더니 ${josa(rt(a, b), "이/가")} 되었어요. 어떤 수로 나누었을까요?`,
          answer: g,
          hints: [`전항 ${josa(a * g, "이/가")} ${josa(a, "이/가")} 되려면 얼마로 나누어야 할까요?`, "후항도 같은 수로 나누어지는지 확인해요."],
          explain: `$${a * g} \\div ${g} = ${a}$, $${b * g} \\div ${g} = ${b}$. 두 항을 똑같이 ${josa(g, "으로/로")} 나누었어요.`,
        });
      },
    },
    {
      id: "decimal-ratio",
      title: "소수의 비를 자연수의 비로",
      level: 2,
      make: (r) => {
        const [a, b] = coprime(r);
        const g = r.int(1, 9);
        const [x, y] = [a * g, b * g];
        need(x % 10 !== 0 && y % 10 !== 0 && x < 60 && y < 60);
        return ratioChoice(r, {
          prompt: `${rt(num(x / 10), num(y / 10))}${josaOnly(y, "을/를")} 가장 간단한 자연수의 비로 나타낸 것은 어느 것일까요?`,
          correct: [a, b],
          wrong: [
            [b, a],
            [x, b],
            [a, y],
            [a + b, b],
            [a, a + b],
            [a + 1, b + 1],
          ],
          hints: ["두 항에 10을 곱하면 소수점이 사라져요.", "자연수의 비가 되면 두 항의 최대공약수로 나눠요."],
          explain:
            `두 항에 10을 곱하면 ${josa(rt(x, y), "이에요/예요")}. ` + (g === 1 ? `${josa(x, "과/와")} ${y}의 공약수는 1뿐이니 이것이 가장 간단한 자연수의 비예요.` : `다시 두 항을 최대공약수 ${josa(g, "으로/로")} 나누면 ${josa(rt(a, b), "이에요/예요")}.`),
        });
      },
    },
    {
      id: "fraction-ratio",
      title: "분수의 비를 자연수의 비로",
      level: 2,
      make: (r) => {
        const d1 = r.int(2, 9);
        const d2 = r.int(2, 9);
        const n1 = r.int(1, d1 - 1);
        const n2 = r.int(1, d2 - 1);
        need(d1 !== d2 && gcd(n1, d1) === 1 && gcd(n2, d2) === 1);
        const l = lcm(d1, d2);
        const [x, y] = [(n1 * l) / d1, (n2 * l) / d2];
        const [a, b] = reduce(x, y);
        need(a !== b);
        const g = gcd(x, y);
        return ratioChoice(r, {
          prompt: `$${rawFrac(n1, d1)} : ${rawFrac(n2, d2)}$의 비를 가장 간단한 자연수의 비로 나타낸 것은 어느 것일까요?`,
          correct: [a, b],
          wrong: [
            [n1, n2],
            [d1, d2],
            [b, a],
            [d2, d1],
            [n1 * d1, n2 * d2],
            [a + 1, b],
          ],
          hints: [`두 분모 ${josa(d1, "과/와")} ${d2}의 공배수를 두 항에 곱하면 분모가 함께 사라져요.`, `가장 작은 공배수는 ${josa(l, "이에요/예요")}.`],
          explain:
            `두 항에 ${josa(d1, "과/와")} ${d2}의 최소공배수 ${josa(l, "을/를")} 곱하면 $${rawFrac(n1, d1)} \\times ${l} = ${x}$, $${rawFrac(n2, d2)} \\times ${l} = ${y}$이니 ${josa(rt(x, y), "이에요/예요")}.` +
            (g === 1 ? " 더 나눌 수 없으니 가장 간단한 자연수의 비예요." : ` 두 항을 ${josa(g, "으로/로")} 나누면 ${josa(rt(a, b), "이에요/예요")}.`),
        });
      },
    },
    {
      id: "which-changes",
      title: "비율이 달라지는 것 찾기",
      level: 2,
      make: (r) => {
        const [p, q] = coprime(r, 1, 6);
        const g = r.pick([2, 3, 4, 6]);
        const [a, b] = [p * g, q * g];
        const k = r.int(2, 5);
        const m = r.pick([2, 3, 5, 10].filter((v) => v !== k));
        const d = r.pick([2, 3, 4, 6].filter((v) => g % v === 0));
        const correct = `전항과 후항에 ${josa(k, "을/를")} 더해요`;
        const choices = r.shuffle([correct, `전항과 후항에 ${josa(k, "을/를")} 곱해요`, `전항과 후항을 ${josa(d, "으로/로")} 나눠요`, `전항과 후항에 ${josa(m, "을/를")} 곱해요`]);
        return pickOne({
          prompt: `비 ${rt(a, b)}의 두 항을 다음과 같이 바꿀 때, 비율이 달라지는 것은 어느 것일까요?`,
          choices,
          correct,
          hints: ["비의 성질은 곱하기와 나누기에만 성립해요.", `${josa(k, "을/를")} 더한 비 ${rt(a + k, b + k)}의 비율을 처음 비와 견주어 보세요.`],
          explain: `두 항에 0이 아닌 같은 수를 곱하거나 나누면 비율이 그대로예요. 하지만 ${josa(k, "을/를")} 더하면 ${josa(rt(a + k, b + k), "이/가")} 되는데, $${a} \\times ${b + k} = ${a * (b + k)}$, $${b} \\times ${a + k} = ${b * (a + k)}$. 두 곱이 서로 달라서 처음 비와 비율이 달라요.`,
        });
      },
    },
    {
      id: "match-by-simplifying",
      title: "간단히 해서 같은 비 찾기",
      level: 2,
      make: (r) => {
        const [a, b] = coprime(r, 1, 7);
        const g = r.int(2, 9);
        const h = r.int(2, 9);
        need(g !== h && h % g !== 0 && g % h !== 0);
        const diff = a * h - a * g;
        return ratioChoice(r, {
          prompt: `${rt(a * g, b * g)}${josaOnly(b * g, "과/와")} 비율이 같은 비는 어느 것일까요?`,
          correct: [a * h, b * h],
          wrong: [
            [a * h, b * g + diff],
            [b * h, a * h],
            [a * h, b * (h + 1)],
            [a * (h + 1), b * h],
            [a * h + 1, b * h + 1],
          ],
          hints: [`먼저 ${rt(a * g, b * g)}${josaOnly(b * g, "을/를")} 가장 간단한 자연수의 비로 나타내요.`, "보기의 비도 간단히 해서 같은 것을 찾아요."],
          explain: `${rt(a * g, b * g)}의 두 항을 ${josa(g, "으로/로")} 나누면 ${josa(rt(a, b), "이에요/예요")}. ${rt(a * h, b * h)}의 두 항을 ${josa(h, "으로/로")} 나누어도 ${rt(a, b)}이니 두 비의 비율이 같아요.`,
        });
      },
    },
    {
      id: "mixed-ratio",
      title: "소수와 분수가 섞인 비",
      level: 3,
      make: (r) => {
        const m = r.int(1, 19);
        const d = r.pick([2, 4, 5, 8]);
        const n = r.int(1, d - 1);
        need(m % 10 !== 0 && gcd(n, d) === 1);
        const decFirst = r.bool();
        // 소수 m/10, 분수 n/d. 두 항에 10d를 곱하면 (m × d) : (10 × n)
        const raw: Pair = decFirst ? [m * d, 10 * n] : [10 * n, m * d];
        const [a, b] = reduce(raw[0], raw[1]);
        need(a !== b && a <= 40 && b <= 40);
        const dec = num(m / 10);
        const fr = rawFrac(n, d);
        const fracAsDec = num(n / d);
        // 소수로 맞춘 두 항에 10, 100, 1000 가운데 하나를 곱해 자연수로 만든다
        const scale = d === 8 ? 1000 : d === 4 ? 100 : 10;
        const big: Pair = decFirst ? [(m * scale) / 10, (n * scale) / d] : [(n * scale) / d, (m * scale) / 10];
        const bigG = gcd(big[0], big[1]);
        return ratioChoice(r, {
          prompt: `$${decFirst ? `${dec} : ${fr}` : `${fr} : ${dec}`}$의 비를 가장 간단한 자연수의 비로 나타낸 것은 어느 것일까요?`,
          correct: [a, b],
          wrong: [
            [b, a],
            decFirst ? [m, n] : [n, m],
            decFirst ? [m, d] : [d, m],
            decFirst ? [m, 10 * n] : [10 * n, m],
            [a + 1, b],
            [a, b + 1],
          ],
          hints: ["소수와 분수가 섞여 있으면 먼저 한 가지로 맞춰요.", `$${fr} = ${fracAsDec}$임을 써서 소수의 비로 바꿔요.`],
          explain:
            `$${fr} = ${fracAsDec}$이니 $${decFirst ? `${dec} : ${fracAsDec}` : `${fracAsDec} : ${dec}`}$의 비와 같아요. 두 항에 ${josa(scale, "을/를")} 곱하면 ${josa(rt(big[0], big[1]), "이에요/예요")}.` +
            (bigG === 1 ? " 더 나눌 수 없으니 가장 간단한 자연수의 비예요." : ` 두 항을 최대공약수 ${josa(bigG, "으로/로")} 나누면 ${josa(rt(a, b), "이에요/예요")}.`),
        });
      },
    },
    {
      id: "rectangle-side",
      title: "비로 직사각형의 변 구하기",
      level: 3,
      make: (r) => {
        const [a, b] = coprime(r, 2, 9);
        const g = r.int(1, 4);
        const k = r.int(2, 9);
        need((a * g) % 10 !== 0 && (b * g) % 10 !== 0 && a * g < 20 && b * g < 20 && k !== g);
        const askH = r.bool();
        const [w, h] = [a * k, b * k];
        const x = num((a * g) / 10);
        const y = num((b * g) / 10);
        const who = r.pick(NAMES);
        return numeric({
          prompt: `${who}네 모둠이 그린 직사각형은 가로와 세로의 비가 ${josa(`$${x} : ${y}$`, "이에요/예요")}. ${askH ? `가로가 ${w} cm라면 세로는` : `세로가 ${h} cm라면 가로는`} 몇 cm일까요?`,
          answer: askH ? h : w,
          unit: "cm",
          hints: ["먼저 소수의 비를 가장 간단한 자연수의 비로 나타내요.", askH ? `전항이 ${josa(w, "이/가")} 되려면 몇 배 해야 하는지 찾고, 후항도 똑같이 곱해요.` : `후항이 ${josa(h, "이/가")} 되려면 몇 배 해야 하는지 찾고, 전항도 똑같이 곱해요.`],
          explain: `$${x} : ${y}$의 두 항에 10을 곱하고 간단히 하면 ${josa(rt(a, b), "이에요/예요")}. ${askH ? `전항 ${a}에 ${josa(k, "을/를")} 곱하면 ${w}이니 후항도 $${b} \\times ${k} = ${h}$` : `후항 ${b}에 ${josa(k, "을/를")} 곱하면 ${h}이니 전항도 $${a} \\times ${k} = ${w}$`}. 답은 ${askH ? h : w} cm예요.`,
        });
      },
    },
  ],
};
export default set;
