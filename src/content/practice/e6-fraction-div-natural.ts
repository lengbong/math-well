import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, need, numeric, pickOne, reduce, type Rng } from "@/lib/practice";

const TAIL = " (자연수가 아니면 분수로 답하세요.)";
/** 약분하지 않은 분수 그대로 */
const raw = (n: number, d: number) => `\\frac{${n}}{${d}}`;
/** 대분수 꼴(기약). 자연수면 자연수로 */
function mixed(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return String(a);
  return a < b ? raw(a, b) : `${Math.floor(a / b)}${raw(a % b, b)}`;
}
/** 조사를 고를 때 보는 수: 분수는 분자("b분의 a"), 자연수는 그 수 */
function key(n: number, d: number): number {
  const [a, b] = reduce(n, d);
  return b === 1 ? a : a % b;
}
/** 계산 결과를 차례로: 계산한 그대로 → 약분한 분수 → 대분수(같은 것은 한 번만) */
function steps(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  const parts = [d === 1 ? String(n) : raw(n, d), b === 1 ? String(a) : raw(a, b), mixed(n, d)];
  return parts.filter((x, i) => parts.indexOf(x) === i).join(" = ");
}
/** 기약인 진분수 [분자, 분모] */
function proper(r: Rng, dLo: number, dHi: number): [number, number] {
  const d = r.int(dLo, dHi);
  const n = r.int(1, d - 1);
  need(gcd(n, d) === 1);
  return [n, d];
}
const show = (n: number, d: number) => `$${mixed(n, d)}$`;

/** 단위 뒤의 조사: kg(킬로그램)은 받침이 있고, L·m·km·m² 들은 받침이 없다 */
const uj = (unit: string, pair: `${string}/${string}`) => josaOnly(/^k?g$/.test(unit) ? "램" : /[A-Za-z²]$/.test(unit) ? "터" : unit, pair);

const set: PracticeSet = {
  conceptId: "e6-fraction-div-natural",
  templates: [
    {
      id: "quotient-as-fraction",
      title: "몫을 분수로 나타내기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 12);
        const b = r.int(2, 12);
        need(gcd(a, b) === 1);
        return choice(r, {
          prompt: `$${a} \\div ${b}$의 몫을 분수로 나타낸 것은 무엇일까요?`,
          correct: show(a, b),
          wrong: [show(b, a), show(1, b), show(1, a), show(a, a + b), show(b, a + b)],
          hints: [`$1 \\div ${b} = ${raw(1, b)}$이에요. $${a} \\div ${b}$${josaOnly(b, "은/는")} 그것이 ${a}개예요.`, "나누어지는 수가 분자, 나누는 수가 분모가 돼요."],
          explain: `나누어지는 수 ${josa(a, "이/가")} 분자, 나누는 수 ${josa(b, "이/가")} 분모가 돼요. $${a} \\div ${b} = ${steps(a, b)}$${josaOnly(key(a, b), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "divide-numerator",
      title: "분자를 나누어 계산하기",
      level: 1,
      make: (r) => {
        const n = r.int(2, 6);
        const k = r.int(1, 5);
        const a = n * k;
        const b = r.int(a + 1, 19);
        need(gcd(a, b) === 1);
        return numeric({
          prompt: `$${raw(a, b)} \\div ${n}$${josaOnly(n, "을/를")} 계산해 보세요. 분수로 답하세요.`,
          answer: k / b,
          hints: [`$${raw(1, b)}$짜리 조각 ${a}개를 ${n}명이 똑같이 나눈다고 생각해요.`, "분자가 자연수로 나누어떨어지면 분자를 그 자연수로 나누면 돼요."],
          explain: `$${raw(1, b)}$짜리 조각 ${a}개를 ${josa(n, "으로/로")} 나누면 ${k}개씩이에요. $${raw(a, b)} \\div ${n} = \\frac{${a} \\div ${n}}{${b}} = ${raw(k, b)}$${josaOnly(k, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "times-unit-fraction",
      title: "÷(자연수)를 ×(단위분수)로",
      level: 1,
      make: (r) => {
        const [a, b] = proper(r, 2, 9);
        const n = r.int(2, 9);
        need(gcd(a, n) === 1 && n !== b);
        return choice(r, {
          prompt: `$${raw(a, b)} \\div ${n}$${josaOnly(n, "을/를")} 계산한 것은 무엇일까요?`,
          correct: show(a, b * n),
          wrong: [show(a * n, b), show(a, b + n), show(a + n, b * n), show(a, b * (n + 1)), show(a + 1, b * n)],
          hints: [`$\\div ${n}$${josaOnly(n, "은/는")} $\\times ${raw(1, n)}$${josaOnly(1, "과/와")} 같아요.`, "자연수를 분자에 곱하면 안 돼요. 나누면 작아져야 해요."],
          explain: `$${raw(a, b)} \\div ${n} = ${raw(a, b)} \\times ${raw(1, n)} = \\frac{${a}}{${b} \\times ${n}} = ${raw(a, b * n)}$${josaOnly(a, "이에요/예요")}. 분자에 ${josa(n, "을/를")} 곱한 $${mixed(a * n, b)}$${josaOnly(key(a * n, b), "은/는")} 처음보다 커져서 틀려요.`,
        });
      },
    },
    {
      id: "make-equal-fraction",
      title: "크기가 같은 분수로 바꿔 나누기",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 9);
        const n = r.int(2, 7);
        need(gcd(a, n) === 1 && a > 1);
        return numeric({
          prompt: `$${raw(a, b)} \\div ${n}$${josaOnly(n, "을/를")} 분자를 나누는 방법으로 계산하려고, $${raw(a, b)}$${josaOnly(a, "을/를")} 크기가 같은 분수 $\\frac{\\square}{${b * n}}$로 바꿨어요. □에 알맞은 수는 얼마일까요?`,
          answer: a * n,
          hints: [`분자 ${josa(a, "은/는")} ${josa(n, "으로/로")} 나누어떨어지지 않아요. 그래서 조각을 더 잘게 잘라요.`, `분모에 ${josa(n, "을/를")} 곱했으니 분자에도 ${josa(n, "을/를")} 곱해요.`],
          explain: `분모와 분자에 ${josa(n, "을/를")} 곱하면 $${raw(a, b)} = ${raw(a * n, b * n)}$${josaOnly(a * n, "이에요/예요")}. 그러면 분자가 ${josa(n, "으로/로")} 나누어떨어져서 $${raw(a * n, b * n)} \\div ${n} = ${raw(a, b * n)}$${josaOnly(a, "이/가")} 돼요.`,
        });
      },
    },
    {
      id: "mixed-div-natural",
      title: "(대분수) ÷ (자연수)",
      level: 2,
      make: (r) => {
        const [n, d] = proper(r, 2, 8);
        const w = r.int(1, 5);
        const m = r.int(2, 8);
        const p = w * d + n;
        need(m !== d);
        return numeric({
          prompt: `$${w}${raw(n, d)} \\div ${m}$${josaOnly(m, "을/를")} 계산해 보세요.${TAIL}`,
          answer: p / (d * m),
          hints: ["대분수를 먼저 가분수로 바꿔요.", "자연수 부분만 나누면 안 돼요. 가분수로 바꾼 다음 통째로 나눠요."],
          explain: `$${w}${raw(n, d)} = ${raw(p, d)}$${josaOnly(p, "이에요/예요")}. $${raw(p, d)} \\div ${m} = ${raw(p, d)} \\times ${raw(1, m)} = ${steps(p, d * m)}$${josaOnly(key(p, d * m), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "bigger-quotient",
      title: "몫이 더 큰 나눗셈",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 10);
        const [c, d] = proper(r, 3, 10);
        need(b !== d && a !== c && a > 1 && c > 1);
        const l = (b * d) / gcd(b, d);
        const [x, y] = [(a * l) / b, (c * l) / d];
        need(l <= 60 && Math.abs(x - y) * 5 <= l);
        const [A, B] = [`$${a} \\div ${b}$`, `$${c} \\div ${d}$`];
        return pickOne({
          prompt: `${A}${josaOnly(b, "과/와")} ${B} 가운데 몫이 더 큰 것은 무엇일까요?`,
          choices: [A, B],
          correct: x > y ? A : B,
          hints: ["두 나눗셈의 몫을 분수로 나타내요.", "두 분수를 통분해서 크기를 견줘요."],
          explain: `몫을 분수로 나타내면 $${a} \\div ${b} = ${raw(a, b)}$, $${c} \\div ${d} = ${raw(c, d)}$예요. ${josa(l, "으로/로")} 통분하면 $${raw(x, l)}$${josaOnly(x, "과/와")} $${raw(y, l)}$이니 ${x > y ? A : B}의 몫이 더 커요.`,
        });
      },
    },
    {
      id: "find-box",
      title: "□ 구하기",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 12);
        const n = r.int(2, 9);
        need(a > 1);
        return numeric({
          prompt: `$\\square \\times ${n} = ${raw(a, b)}$일 때, □에 알맞은 수는 얼마일까요? 분수로 답하세요.`,
          answer: a / (b * n),
          hints: [`어떤 수에 ${josa(n, "을/를")} 곱해서 $${raw(a, b)}$${josaOnly(a, "이/가")} 되었으니, 거꾸로 ${josa(n, "으로/로")} 나눠요.`, `$\\square = ${raw(a, b)} \\div ${n}$`],
          explain: `$\\square = ${raw(a, b)} \\div ${n} = ${raw(a, b)} \\times ${raw(1, n)} = ${steps(a, b * n)}$${josaOnly(key(a, b * n), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "wrong-calculation",
      title: "잘못 계산한 수 바로잡기",
      level: 3,
      make: (r) => {
        const [a, b] = proper(r, 2, 9);
        const n = r.int(2, 6);
        need(gcd(a, n) === 1 && gcd(b, n) === 1);
        return numeric({
          prompt: `어떤 수를 ${josa(n, "으로/로")} 나누어야 할 것을 잘못하여 ${josa(n, "을/를")} 곱했더니 $${mixed(a * n, b)}$${josaOnly(key(a * n, b), "이/가")} 되었어요. 바르게 계산한 값은 얼마일까요? 분수로 답하세요.`,
          answer: a / (b * n),
          hints: [`먼저 어떤 수를 구해요. ${josa(n, "을/를")} 곱해서 나온 값을 다시 ${josa(n, "으로/로")} 나누면 돼요.`, `구한 어떤 수를 ${josa(n, "으로/로")} 나눠요.`],
          explain: `어떤 수는 $${raw(a * n, b)} \\div ${n} = ${raw(a, b)}$${josaOnly(a, "이에요/예요")}. 바르게 계산하면 $${raw(a, b)} \\div ${n} = ${raw(a, b)} \\times ${raw(1, n)} = ${raw(a, b * n)}$${josaOnly(a, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "share-twice",
      title: "두 번 똑같이 나누기",
      level: 3,
      make: (r) => {
        const [a, b] = proper(r, 2, 9);
        const n = r.int(2, 5);
        const m = r.int(2, 5);
        const t = r.pick([
          { text: (x: string) => `주스 ${x} L를 병 ${n}개에 똑같이 나누어 담았어요. 그중 한 병을 ${m}명이 똑같이 나누어 마시면 한 명이 마시는 주스는 몇 L일까요?`, unit: "L", first: "한 병", second: "한 명" },
          { text: (x: string) => `리본 ${x} m를 똑같이 ${n}도막으로 잘랐어요. 그중 한 도막을 다시 똑같이 ${m}도막으로 자르면 가장 작은 한 도막은 몇 m일까요?`, unit: "m", first: "처음 한 도막", second: "작은 한 도막" },
          { text: (x: string) => `밭 ${x} km²를 ${n}가족이 똑같이 나누어 가졌어요. 한 가족이 자기 밭을 똑같이 ${m}칸으로 나누면 한 칸은 몇 km²일까요?`, unit: "km²", first: "한 가족의 밭", second: "한 칸" },
          { text: (x: string) => `찰흙 ${x} kg을 ${n}모둠이 똑같이 나누어 가졌어요. 한 모둠의 찰흙을 ${m}명이 똑같이 나누면 한 명이 갖는 찰흙은 몇 kg일까요?`, unit: "kg", first: "한 모둠", second: "한 명" },
        ]);
        const w = r.int(0, 2);
        const p = w * b + a;
        const x = `$${w === 0 ? "" : w}${raw(a, b)}$`;
        return numeric({
          prompt: `${t.text(x)} 분수로 답하세요.`,
          answer: p / (b * n * m),
          unit: t.unit,
          hints: [`먼저 ${josa(t.first, "이/가")} 얼마인지 구해요. ${josa(n, "으로/로")} 나눠요.`, `그것을 다시 ${josa(m, "으로/로")} 나눠요. 나눌 때마다 분모에 곱해요.`],
          explain: `${josa(t.first, "은/는")} $${raw(p, b)} \\div ${n} = ${raw(p, b * n)}$(${t.unit})${uj(t.unit, "이에요/예요")}. ${josa(t.second, "은/는")} $${raw(p, b * n)} \\div ${m} = ${steps(p, b * n * m)}$(${t.unit})${uj(t.unit, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
