import type { PracticeSet } from "@/content/types";
import { choice, comma, frac, josa, josaOnly, need, num, numeric, paren, range, sum } from "@/lib/practice";

/** 첫째항 a, 공비 r인 등비수열의 제n항 */
const at = (a: number, r: number, n: number) => a * r ** (n - 1);
/** 첫째항부터 제n항까지 실제로 더한 값 */
const total = (a: number, r: number, n: number) => sum(range(1, n).map((k) => at(a, r, k)));

const set: PracticeSet = {
  conceptId: "h2-geometric-sequence",
  templates: [
    {
      id: "nth-term",
      title: "제n항 구하기",
      level: 1,
      make: (r) => {
        const q = r.pick([2, 2, 3, -2, -3, 4]);
        const n = Math.abs(q) === 2 ? r.int(5, 9) : Math.abs(q) === 3 ? r.int(4, 6) : r.int(4, 5);
        const a = r.int(1, 6);
        const ans = at(a, q, n);
        return numeric({
          prompt: `첫째항이 ${a}, 공비가 $${q}$인 등비수열의 제${n}항을 구하세요.`,
          answer: ans,
          hints: [`제${n}항까지 공비를 몇 번 곱하나요? ${n}번이 아니에요.`, "$a_n = ar^{n-1}$"],
          explain: `첫째항에 공비를 $${n} - 1 = ${n - 1}$번 곱해요. ${josa(`$a_{${n}} = ${a} \\times ${paren(q)}^{${n - 1}} = ${a} \\times ${paren(q ** (n - 1))} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "common-ratio",
      title: "공비 찾기",
      level: 1,
      make: (r) => {
        const [p, q] = r.pick([
          [2, 1],
          [3, 1],
          [-2, 1],
          [-3, 1],
          [1, 2],
          [1, 3],
          [-1, 2],
          [-1, 3],
          [2, 3],
          [3, 2],
          [-2, 3],
          [-3, 2],
        ]);
        const a = r.int(1, 6) * q * q * q;
        const xs = range(0, 3).map((k) => (a * p ** k) / q ** k);
        const f = (n: number, d: number) => `$${frac(n, d)}$`;
        return choice(r, {
          prompt: `등비수열 $${xs.map(num).join(", ")}, \\dots$의 공비는?`,
          correct: f(p, q),
          wrong: [f(q, p), f(-p, q), f(xs[1] - xs[0], 1), f(-q, p), f(xs[0], 1), f(p * p, q * q)],
          hints: ["공비는 이웃한 두 항을 나눈 값이에요. (뒤의 항) ÷ (앞의 항)을 계산해요.", "부호가 번갈아 바뀌면 공비는 음수예요."],
          explain: `(뒤의 항) ÷ (앞의 항)을 계산하면 $${num(xs[1])} \\div ${paren(xs[0])} = ${frac(p, q)}$${josaOnly(Math.abs(p), "이에요/예요")}. $${num(xs[2])} \\div ${paren(xs[1])}$도 같은 값이에요. 두 항의 차가 아니라 비를 구해야 해요.`,
        });
      },
    },
    {
      id: "shrinking-term",
      title: "공비가 분수인 등비수열",
      level: 1,
      make: (r) => {
        const q = r.pick([2, 2, 3]);
        const neg = r.bool(0.35);
        const n = q === 2 ? r.int(4, 7) : r.int(4, 5);
        const c = r.int(1, 5);
        const a = c * q ** (n - 1);
        const sign = neg && (n - 1) % 2 === 1 ? -1 : 1;
        const ratio = `${neg ? "-" : ""}\\frac{1}{${q}}`;
        const shown = range(1, n)
          .map((k) => num((neg && (k - 1) % 2 === 1 ? -1 : 1) * c * q ** (n - k)))
          .join(", ");
        return numeric({
          prompt: `첫째항이 ${a}, 공비가 $${ratio}$인 등비수열의 제${n}항을 구하세요.`,
          answer: sign * c,
          hints: [`${a}에 $${ratio}$${josaOnly(1, "을/를")} ${n - 1}번 곱해요.`, neg ? `${josa(q, "으로/로")} 나눌 때마다 부호가 바뀌어요.` : `${josa(q, "으로/로")} ${n - 1}번 나누는 것과 같아요.`],
          explain: `$a_{${n}} = ${a} \\times \\left(${ratio}\\right)^{${n - 1}} = ${num(sign * c)}$${josaOnly(sign * c, "이에요/예요")}. 수열을 차례로 쓰면 ${josa(`$${shown}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-terms",
      title: "두 항으로 다른 항 구하기",
      level: 2,
      make: (r) => {
        const q = r.pick([2, 3]);
        const a = r.int(1, 5);
        const i = r.int(2, 3);
        const j = i + 2;
        const askFirst = r.bool(0.35);
        const k = askFirst ? 1 : j + r.int(1, 2);
        need(at(a, q, k) <= 5000);
        const [ai, aj, ak] = [at(a, q, i), at(a, q, j), at(a, q, k)];
        return numeric({
          prompt: `공비가 양수인 등비수열에서 제${i}항이 ${ai}, 제${j}항이 ${aj}일 때, ${askFirst ? "첫째항" : `제${k}항`}을 구하세요.`,
          answer: ak,
          hints: [`제${i}항에서 제${j}항까지 공비를 2번 곱해요.`, `$${ai} \\times r^2 = ${aj}$에서 $r^2$을 구해요.`],
          explain:
            `$a_{${j}} = a_{${i}} \\times r^2$이니 $r^2 = ${aj} \\div ${ai} = ${q * q}$이고, 공비가 양수라 ${josa(`$r = ${q}$`, "이에요/예요")}. ` +
            (askFirst
              ? `첫째항은 제${i}항을 공비로 ${i - 1}번 나눈 ${josa(`$${ai} \\div ${q ** (i - 1)} = ${ak}$`, "이에요/예요")}.`
              : `제${k}항은 제${j}항에 공비를 ${k - j}번 곱한 ${josa(`$${aj} \\times ${q ** (k - j)} = ${ak}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "geometric-mean",
      title: "가운데 수 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(1, 9);
        const q = r.int(2, 6);
        const [p, x, s] = r.bool() ? [a, a * q, a * q * q] : [a * q * q, a * q, a];
        return numeric({
          prompt: `세 양수 $${p}, x, ${s}$${josaOnly(s, "이/가")} 이 순서대로 등비수열을 이룰 때, $x$의 값을 구하세요.`,
          answer: x,
          hints: [`이웃한 두 항의 비가 같아요: $\\frac{x}{${p}} = \\frac{${s}}{x}$`, `$x^2 = ${p} \\times ${s}$`],
          explain: `공비가 같으니 $\\frac{x}{${p}} = \\frac{${s}}{x}$, 곧 ${josa(`$x^2 = ${p} \\times ${s} = ${p * s}$`, "이에요/예요")}. $x > 0$이니 ${josa(`$x = ${x}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum",
      title: "등비수열의 합",
      level: 2,
      make: (r) => {
        const q = r.pick([2, 2, 3, 3, -2, 4]);
        const n = Math.abs(q) === 2 ? r.int(5, 10) : q === 3 ? r.int(4, 6) : r.int(4, 5);
        const a = r.int(1, 5);
        const s = total(a, q, n);
        return numeric({
          prompt: `첫째항이 ${a}, 공비가 $${q}$인 등비수열의 첫째항부터 제${n}항까지의 합을 구하세요.`,
          answer: s,
          hints: ["$S_n = \\frac{a(r^n - 1)}{r - 1}$", `$${paren(q)}^{${n}} = ${q ** n}$`],
          explain: `${josa(`$S_{${n}} = \\frac{${a}\\{${paren(q)}^{${n}} - 1\\}}{${q} - 1} = \\frac{${a} \\times ${paren(q ** n - 1)}}{${num(q - 1)}} = ${num(s)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-term",
      title: "몇째 항인지 찾기",
      level: 2,
      make: (r) => {
        const q = r.pick([2, 2, 3, 4, 5]);
        const n = q === 2 ? r.int(6, 11) : q === 3 ? r.int(5, 7) : r.int(4, 5);
        const a = r.int(1, 7);
        need(a % q !== 0);
        const v = at(a, q, n);
        return numeric({
          prompt: `첫째항이 ${a}, 공비가 ${q}인 등비수열에서 ${comma(v)}${josaOnly(v, "은/는")} 제몇 항일까요?`,
          answer: n,
          hints: [`${josa(`$${a} \\times ${q}^{n-1} = ${v}$`, "을/를")} 만족하는 $n$을 찾아요.`, `$${v} \\div ${a} = ${v / a}$${josaOnly(v / a, "은/는")} ${q}의 몇 제곱일까요?`],
          explain: `$${a} \\times ${q}^{n-1} = ${v}$에서 $${q}^{n-1} = ${v / a} = ${q}^{${n - 1}}$이에요. $n - 1 = ${n - 1}$이니 제${n}항이에요.`,
        });
      },
    },
    {
      id: "growth",
      title: "배로 불어나는 수",
      level: 2,
      make: (r) => {
        const q = r.pick([2, 2, 3]);
        const n = q === 2 ? r.int(5, 10) : r.int(4, 6);
        const a = r.pick([1, 2, 3, 5, 10, 20]);
        const ctx = r.pick([
          { what: "세균", unit: "마리", per: "한 시간", after: "시간 뒤" },
          { what: "세포", unit: "개", per: "하루", after: "일 뒤" },
          { what: "효모", unit: "개", per: "한 시간", after: "시간 뒤" },
        ]);
        const u = (x: number) => `${comma(x)}${ctx.unit}`;
        const ans = a * q ** n;
        return choice(r, {
          prompt: `어떤 ${ctx.what}의 수는 ${ctx.per}마다 ${q}배가 돼요. 처음에 ${a}${ctx.unit}였다면 ${n}${ctx.after}에는 몇 ${ctx.unit}일까요?`,
          correct: u(ans),
          wrong: [u(a * q ** (n - 1)), u(a * q * n), u(a * q ** (n + 1)), u(a + q * n), u(q ** n + a)],
          hints: [`${ctx.per}마다 ${josa(q, "을/를")} 한 번씩 곱해요.`, `처음이 첫째항이에요. ${n}${ctx.after}는 ${josa(q, "을/를")} 몇 번 곱한 때일까요?`],
          explain: `${n}${ctx.after}에는 ${josa(q, "을/를")} ${n}번 곱했으니 $${a} \\times ${q}^{${n}} = ${a} \\times ${q ** n} = ${ans}$(${ctx.unit})예요. 처음을 첫째항으로 보면 제${n + 1}항이라, $${q}^{${n - 1}}$을 곱하면 한 번 덜 곱한 셈이에요.`,
        });
      },
    },
    {
      id: "sum-exceeds",
      title: "합이 처음으로 넘는 때",
      level: 3,
      make: (r) => {
        const q = r.pick([2, 2, 3]);
        const a = r.int(1, 5);
        const T = r.pick([100, 200, 500, 1000, 2000, 3000, 5000]);
        let n = 1;
        while (total(a, q, n) <= T) n++;
        need(n >= 4 && total(a, q, n - 1) !== T);
        const sn = q === 2 ? `${a === 1 ? "" : a}(2^n - 1)` : `\\frac{${a === 1 ? "" : a}(3^n - 1)}{2}`;
        return numeric({
          prompt: `첫째항이 ${a}, 공비가 ${q}인 등비수열의 첫째항부터 제$n$항까지의 합이 처음으로 ${comma(T)}보다 커지는 자연수 $n$의 값을 구하세요.`,
          answer: n,
          hints: [`합의 공식으로 $S_n = ${sn}$ 꼴이 돼요.`, `$n$에 수를 차례로 넣어 $S_n > ${T}$${josaOnly(T, "이/가")} 되는 가장 작은 $n$을 찾아요.`],
          explain: `$S_n = \\frac{${a}(${q}^n - 1)}{${q} - 1} = ${sn}$ 꼴이에요. ${josa(`$S_{${n - 1}} = ${total(a, q, n - 1)}$`, "은/는")} ${comma(T)}보다 크지 않고 ${josa(`$S_{${n}} = ${total(a, q, n)}$`, "은/는")} ${comma(T)}보다 크니 ${josa(`$n = ${n}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "grouped-sums",
      title: "세 항씩 묶은 합",
      level: 3,
      make: (r) => {
        const q = r.pick([2, 3, -2, -3]);
        const a = r.int(1, 6);
        const s1 = total(a, q, 3);
        const s2 = total(a, q, 6) - s1;
        const askFirst = r.bool(0.3);
        const ans = askFirst ? a : at(a, q, 7);
        return numeric({
          prompt: `공비가 실수인 등비수열에서 첫째항부터 제3항까지의 합이 $${num(s1)}$, 제4항부터 제6항까지의 합이 $${num(s2)}$일 때, ${askFirst ? "첫째항" : "제7항"}을 구하세요.`,
          answer: ans,
          hints: ["제4항, 제5항, 제6항은 제1항, 제2항, 제3항에 각각 $r^3$을 곱한 것이에요.", `$${num(s1)} \\times r^3 = ${num(s2)}$에서 $r^3$을 구해요.`],
          explain:
            `$a_4 + a_5 + a_6 = r^3(a_1 + a_2 + a_3)$이니 $r^3 = ${num(s2)} \\div ${paren(s1)} = ${num(q ** 3)}$, ${josa(`$r = ${num(q)}$`, "이에요/예요")}. ` +
            `$a(1 + r + r^2) = ${num(1 + q + q * q)}a = ${num(s1)}$에서 ${josa(`$a = ${a}$`, "이에요/예요")}.` +
            (askFirst ? "" : ` 그래서 ${josa(`$a_7 = ${a} \\times ${paren(q)}^6 = ${num(ans)}$`, "이에요/예요")}.`),
        });
      },
    },
  ],
};
export default set;
