import type { PracticeSet } from "@/content/types";
import { choice, divisors, gcd, josa, josaOnly, lcm, need, numeric, pickOne, range, type Rng } from "@/lib/practice";

/** 분수(약분하지 않은 그대로)를 수식으로 */
const f = (n: number, d: number) => `$\\frac{${n}}{${d}}$`;
/** 분수 뒤에 조사를 붙인다("b분의 a"로 읽으니 분자로 고른다) */
const fj = (n: number, d: number, pair: `${string}/${string}`) => f(n, d) + josaOnly(n, pair);
/** 기약인 진분수 [분자, 분모] */
function properFrac(r: Rng, dLo: number, dHi: number): [number, number] {
  const d = r.int(dLo, dHi);
  const n = r.int(1, d - 1);
  need(gcd(n, d) === 1);
  return [n, d];
}

const set: PracticeSet = {
  conceptId: "e6-reduce-common-denominator",
  templates: [
    {
      id: "equal-fraction",
      title: "크기가 같은 분수 만들기",
      level: 1,
      make: (r) => {
        const [a, b] = properFrac(r, 3, 9);
        const k = r.int(3, 9);
        const askTop = r.bool() || a === 1;
        return numeric({
          prompt: askTop
            ? `${fj(a, b, "과/와")} 크기가 같은 분수 가운데 분모가 ${b * k}인 분수의 분자는 얼마일까요?`
            : `${fj(a, b, "과/와")} 크기가 같은 분수 가운데 분자가 ${a * k}인 분수의 분모는 얼마일까요?`,
          answer: askTop ? a * k : b * k,
          hints: [
            askTop ? `분모 ${b}에 얼마를 곱하면 ${josa(b * k, "이/가")} 되는지 찾아요.` : `분자 ${a}에 얼마를 곱하면 ${josa(a * k, "이/가")} 되는지 찾아요.`,
            "분모와 분자에 같은 수를 곱해야 크기가 같아요.",
          ],
          explain: askTop
            ? `$${b} \\times ${k} = ${b * k}$이니 분자에도 ${josa(k, "을/를")} 곱해요. $\\frac{${a}}{${b}} = \\frac{${a} \\times ${k}}{${b} \\times ${k}} = \\frac{${a * k}}{${b * k}}$이니 분자는 ${josa(a * k, "이에요/예요")}.`
            : `$${a} \\times ${k} = ${a * k}$이니 분모에도 ${josa(k, "을/를")} 곱해요. $\\frac{${a}}{${b}} = \\frac{${a} \\times ${k}}{${b} \\times ${k}} = \\frac{${a * k}}{${b * k}}$이니 분모는 ${josa(b * k, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "simplest-form",
      title: "기약분수로 나타내기",
      level: 1,
      make: (r) => {
        const [a, b] = properFrac(r, 3, 12);
        const g = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 12]);
        const [n, d] = [a * g, b * g];
        need(d <= 96);
        const cands: [number, number][] = [
          [a + 1, b],
          [a, b + 1],
          [a - 1, b],
          [a, b - 1],
          [a + 1, b + 1],
          [a + 2, b + 1],
        ];
        const wrong = cands.filter(([x, y]) => x > 0 && x < y && gcd(x, y) === 1).map(([x, y]) => f(x, y));
        return choice(r, {
          prompt: `${fj(n, d, "을/를")} 기약분수로 나타낸 것은 무엇일까요?`,
          correct: f(a, b),
          wrong,
          hints: [`${n}${josaOnly(n, "과/와")} ${d}의 최대공약수를 구해요.`, "분모와 분자를 최대공약수로 나누면 한 번에 기약분수가 돼요."],
          explain: `${n}${josaOnly(n, "과/와")} ${d}의 최대공약수는 ${josa(g, "이에요/예요")}. 분모와 분자를 ${josa(g, "으로/로")} 나누면 $\\frac{${n} \\div ${g}}{${d} \\div ${g}} = \\frac{${a}}{${b}}$${josaOnly(a, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "pick-irreducible",
      title: "기약분수 고르기",
      level: 1,
      make: (r) => {
        const d0 = r.pick([8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 25]);
        const n0 = r.pick(range(3, d0 - 1).filter((n) => gcd(n, d0) === 1));
        const pool: [number, number][] = [];
        for (const d of range(8, 27)) for (const n of range(3, d - 1)) if (gcd(n, d) > 1 && d !== d0) pool.push([n, d]);
        const bad = r.sample(pool, 3);
        need(new Set(bad.map(([n, d]) => n / d)).size === 3);
        return choice(r, {
          prompt: `${[[n0, d0], ...bad]
            .sort((p, q) => p[1] - q[1] || p[0] - q[0])
            .map(([n, d]) => f(n, d))
            .join(", ")} 가운데 **기약분수**는 무엇일까요?`,
          correct: f(n0, d0),
          wrong: bad.map(([n, d]) => f(n, d)),
          hints: ["기약분수는 분모와 분자의 공약수가 1뿐인 분수예요.", "분모와 분자를 함께 나눌 수 있는 수(2, 3, 5, 7 …)가 있는지 하나씩 살펴봐요."],
          explain: `${n0}${josaOnly(n0, "과/와")} ${d0}의 공약수는 1뿐이라 ${fj(n0, d0, "은/는")} 기약분수예요. ${bad.map(([n, d]) => `${fj(n, d, "은/는")} ${josa(gcd(n, d), "으로/로")}`).join(", ")} 더 약분할 수 있어요.`,
        });
      },
    },
    {
      id: "not-common-denominator",
      title: "공통분모가 될 수 없는 수",
      level: 2,
      make: (r) => {
        const [a, b] = properFrac(r, 3, 10);
        const [c, d] = properFrac(r, 4, 12);
        need(b < d && d % b !== 0);
        const l = lcm(b, d);
        need(l <= 60);
        const one = r.bool() ? b : d;
        const bad = one * r.int(2, 6);
        need(bad % l !== 0 && bad > Math.max(b, d) && bad < 3 * l);
        const other = one === b ? d : b;
        return choice(r, {
          prompt: `${fj(a, b, "과/와")} ${fj(c, d, "을/를")} 통분할 때 공통분모가 **될 수 없는** 수는 무엇일까요?`,
          correct: bad,
          wrong: [l, 2 * l, 3 * l, b * d, 4 * l],
          hints: ["공통분모는 두 분모의 공배수여야 해요.", `보기의 수가 ${b}의 배수이면서 ${d}의 배수인지 하나씩 확인해요.`],
          explain: `공통분모는 ${b}${josaOnly(b, "과/와")} ${d}의 공배수, 곧 최소공배수 ${l}의 배수여야 해요. ${josa(bad, "은/는")} ${one}의 배수지만 ${other}의 배수가 아니라서 공통분모가 될 수 없어요.`,
        });
      },
    },
    {
      id: "lcd-numerator",
      title: "가장 작은 공통분모로 통분하기",
      level: 2,
      make: (r) => {
        const [a, b] = properFrac(r, 4, 12);
        const [c, d] = properFrac(r, 4, 15);
        const l = lcm(b, d);
        need(b !== d && l < b * d && l !== b && l !== d && l <= 72 && a > 1);
        return numeric({
          prompt: `${fj(a, b, "과/와")} ${fj(c, d, "을/를")} 가장 작은 공통분모로 통분했어요. 통분한 뒤 ${f(a, b)}의 분자는 얼마가 될까요?`,
          answer: (a * l) / b,
          hints: [`가장 작은 공통분모는 ${b}${josaOnly(b, "과/와")} ${d}의 최소공배수예요.`, `분모 ${b}에 곱한 수를 분자 ${a}에도 곱해요.`],
          explain: `${b}${josaOnly(b, "과/와")} ${d}의 최소공배수는 ${josa(l, "이에요/예요")}. $${b} \\times ${l / b} = ${l}$이니 $\\frac{${a}}{${b}} = \\frac{${a} \\times ${l / b}}{${b} \\times ${l / b}} = \\frac{${(a * l) / b}}{${l}}$${josaOnly((a * l) / b, "이에요/예요")}. (다른 분수는 $\\frac{${c}}{${d}} = \\frac{${(c * l) / d}}{${l}}$)`,
        });
      },
    },
    {
      id: "compare-two",
      title: "두 분수의 크기 비교",
      level: 2,
      make: (r) => {
        const [a, b] = properFrac(r, 3, 12);
        const [c, d] = properFrac(r, 4, 15);
        const l = lcm(b, d);
        const [x, y] = [(a * l) / b, (c * l) / d];
        need(b < d && a !== c && l <= 72 && x !== y && Math.abs(x - y) * 6 <= l && a > 1);
        const big = x > y ? f(a, b) : f(c, d);
        return pickOne({
          prompt: `${fj(a, b, "과/와")} ${f(c, d)} 가운데 더 큰 분수는 무엇일까요?`,
          choices: [f(a, b), f(c, d)],
          correct: big,
          hints: ["분모가 다르면 조각 크기가 달라 바로 견줄 수 없어요. 통분해요.", `${b}${josaOnly(b, "과/와")} ${d}의 최소공배수 ${josa(l, "으로/로")} 통분해 분자를 비교해요.`],
          explain: `${josa(l, "으로/로")} 통분하면 $\\frac{${a}}{${b}} = \\frac{${x}}{${l}}$, $\\frac{${c}}{${d}} = \\frac{${y}}{${l}}$이에요. 분자를 비교하면 $${Math.max(x, y)} > ${Math.min(x, y)}$이니 ${big} 쪽이 더 커요.`,
        });
      },
    },
    {
      id: "count-reductions",
      title: "약분해서 만들 수 있는 분수",
      level: 2,
      make: (r) => {
        const [a, b] = properFrac(r, 3, 9);
        const g = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]);
        const [n, d] = [a * g, b * g];
        need(d <= 120);
        const ds = divisors(g).filter((k) => k > 1);
        return numeric({
          prompt: `${fj(n, d, "을/를")} 약분하려고 해요. 분모와 분자를 1보다 큰 공약수로 나누어 만들 수 있는 분수는 모두 몇 개일까요?`,
          answer: ds.length,
          unit: "개",
          hints: [`${n}${josaOnly(n, "과/와")} ${d}의 공약수를 모두 찾아요. 공약수는 최대공약수의 약수예요.`, "1로 나누면 분수가 그대로이니 1은 빼고 세요."],
          explain: `${n}${josaOnly(n, "과/와")} ${d}의 최대공약수는 ${g}이고, 1보다 큰 공약수는 ${ds.join(", ")}${josaOnly(ds[ds.length - 1], "으로/로")} ${ds.length}개예요. 이 수들로 나누면 ${ds.map((k) => f(n / k, d / k)).join(", ")}${josaOnly(a, "이/가")} 되어 모두 ${ds.length}개의 분수가 만들어져요.`,
        });
      },
    },
    {
      id: "order-three",
      title: "세 분수의 크기 비교",
      level: 3,
      make: (r) => {
        const l = r.pick([12, 18, 20, 24, 30, 36]);
        const dens = r.sample(
          divisors(l).filter((k) => k >= 3 && k < l),
          3,
        );
        const t = r.int(35, 80) / 100;
        const fr = dens.map((d) => {
          const n = Math.round(d * t) + r.pick([0, 0, 1, -1]);
          need(n > 0 && n < d && gcd(n, d) === 1);
          return { n, d, v: (n * l) / d };
        });
        need(new Set(fr.map((x) => x.v)).size === 3);
        const askBig = r.bool();
        const sorted = [...fr].sort((p, q) => p.v - q.v);
        need(sorted[2].v - sorted[0].v <= l / 3);
        const ans = askBig ? sorted[2] : sorted[0];
        return pickOne({
          prompt: `${fr.map((x) => f(x.n, x.d)).join(", ")} 가운데 가장 ${askBig ? "큰" : "작은"} 분수는 무엇일까요?`,
          choices: fr.map((x) => f(x.n, x.d)),
          correct: f(ans.n, ans.d),
          hints: ["세 분모의 공배수를 공통분모로 삼아 한꺼번에 통분해요.", `세 분모 ${dens.join(", ")}의 최소공배수는 ${josa(l, "이에요/예요")}.`],
          explain: `${josa(l, "으로/로")} 통분하면 ${fr.map((x) => `$\\frac{${x.n}}{${x.d}} = \\frac{${x.v}}{${l}}$`).join(", ")}이에요. 분자가 가장 ${askBig ? "큰" : "작은"} 것은 ${ans.v}이니 가장 ${askBig ? "큰" : "작은"} 분수는 ${fj(ans.n, ans.d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-condition",
      title: "조건에 맞는 크기가 같은 분수",
      level: 3,
      make: (r) => {
        const [a, b] = properFrac(r, 3, 9);
        const k = r.int(3, 9);
        const useSum = r.bool() || b - a === 1;
        const base = useSum ? a + b : b - a;
        const askTop = r.bool();
        const word = useSum ? "합" : "차";
        return numeric({
          prompt: `${fj(a, b, "과/와")} 크기가 같은 분수 가운데 분모와 분자의 ${word}이 ${base * k}인 분수의 ${askTop ? "분자" : "분모"}는 얼마일까요?`,
          answer: askTop ? a * k : b * k,
          hints: [
            `${f(a, b)}에서 분모와 분자의 ${word}은 ${josa(base, "이에요/예요")}.`,
            `분모와 분자에 같은 수를 곱하면 ${word}도 그만큼 배가 돼요. ${josa(base, "이/가")} 몇 배가 되어야 ${base * k}일까요?`,
          ],
          explain: `${f(a, b)}의 분모와 분자의 ${word}은 ${base}이고, $${base * k} \\div ${base} = ${k}$이니 분모와 분자에 ${josa(k, "을/를")} 곱해요. $\\frac{${a} \\times ${k}}{${b} \\times ${k}} = \\frac{${a * k}}{${b * k}}$이니 ${askTop ? "분자" : "분모"}는 ${josa(askTop ? a * k : b * k, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
