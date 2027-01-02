import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, linear, need, num, numeric, poly, reduce, signed } from "@/lib/practice";

const LIM = "\\lim_{n \\to \\infty}";
const SUM = "\\sum_{n=1}^{\\infty}";
const FR = " (정수가 아니면 분수로 답하세요.)";
/** 분수(또는 정수) 값 뒤에 조사를 붙인다 */
const fj = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
/** 등비급수 Σ a r^(n-1)의 항 (r = rn/rd) */
const geoTerm = (a: number, rn: number, rd: number) => `${a === 1 ? "" : a === -1 ? "-" : num(a)}\\left(${frac(rn, rd)}\\right)^{n-1}`;

const set: PracticeSet = {
  conceptId: "h3-series",
  templates: [
    {
      id: "geo-sum",
      title: "등비급수의 합",
      level: 1,
      make: (r) => {
        const q = r.int(2, 6);
        const p = r.int(1, q - 1);
        need(gcd(p, q) === 1);
        const neg = r.bool(0.3);
        const m = r.int(1, 6);
        const den = neg ? q + p : q - p;
        const a = m * den;
        const rn = neg ? -p : p;
        return numeric({
          prompt: `다음 등비급수의 합을 구하세요.\n\n$$${SUM} ${geoTerm(a, rn, q)}$$`,
          answer: m * q,
          hints: ["첫째항과 공비를 먼저 찾아요.", "공비 $r$이 $-1 < r < 1$이면 합은 $\\frac{a}{1 - r}$예요."],
          explain: `첫째항이 $${a}$, 공비가 $${frac(rn, q)}$인 등비급수예요. 공비의 절댓값이 1보다 작으니 수렴하고, 합은 ${josa(`$\\frac{${a}}{1 ${neg ? "+" : "-"} \\frac{${p}}{${q}}} = ${a} \\times \\frac{${q}}{${den}} = ${m * q}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "partial-sum-limit",
      title: "부분합으로 급수의 합 구하기",
      level: 1,
      make: (r) => {
        const c = r.int(1, 5);
        const k = r.nonzero(-6, 7);
        const deg = r.pick([1, 1, 2]);
        const top = deg === 1 ? [k * c, r.nonzero(-8, 8)] : [k * c, r.int(-6, 6), r.int(-6, 6)];
        const bot = deg === 1 ? [c, r.int(1, 8)] : [c, r.int(0, 5), r.int(1, 8)];
        need(top.join() !== bot.map((x) => x * k).join());
        return numeric({
          prompt: `급수 $${SUM} a_n$의 첫째항부터 제$n$항까지의 부분합 $S_n$이 다음과 같을 때, 이 급수의 합을 구하세요.\n\n$$S_n = \\frac{${poly(top, "n")}}{${poly(bot, "n")}}$$`,
          answer: k,
          hints: ["급수의 합은 부분합의 극한 $\\lim_{n \\to \\infty} S_n$이에요.", `분모의 최고차항으로 분모와 분자를 나눠요.`],
          explain: `급수의 합은 부분합 $S_n$의 극한값이에요. 분모와 분자를 $${deg === 1 ? "n" : "n^2"}$으로 나누면 ${josa(`$${LIM} S_n = \\frac{${k * c}}{${c}} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "geo-converge-judge",
      title: "수렴하면 합, 아니면 발산",
      level: 1,
      make: (r) => {
        const conv = r.bool();
        const [x, y] = r.sample([1, 2, 3, 4, 5], 2);
        need(gcd(x, y) === 1);
        const [p, q] = conv ? [Math.min(x, y), Math.max(x, y)] : [Math.max(x, y), Math.min(x, y)];
        const s = r.pick([1, 1, -1]);
        const rn = s * p;
        const a = r.int(1, 9);
        const sumTex = `$${frac(a * q, q - rn)}$`;
        const wrong = [`$${frac(a * q, q + rn)}$`, `$${frac(a * rn, q - rn)}$`, `$${frac(a * q, rn - q)}$`, `$${num(a)}$`, `$${frac(a * (q - rn), q)}$`];
        return choice(r, {
          prompt: `등비급수 $${SUM} ${geoTerm(a, rn, q)}$의 합은 무엇일까요? 발산하면 '발산'을 고르세요.`,
          correct: conv ? sumTex : "발산",
          wrong: conv ? ["발산", ...wrong] : [sumTex, ...wrong],
          hints: ["합의 공식을 쓰기 전에 공비부터 확인해요.", "등비급수는 공비 $r$이 $-1 < r < 1$일 때만 수렴해요."],
          explain: conv
            ? `공비가 ${fj(rn, q, "으로/로")} 절댓값이 1보다 작으니 수렴해요. 합은 $\\frac{a}{1 - r}$에 첫째항 ${josa(`$${a}$`, "과/와")} 공비를 넣어 ${fj(a * q, q - rn, "이에요/예요")}.`
            : `공비가 ${fj(rn, q, "으로/로")} 절댓값이 1 이상이에요. 이때는 항이 0으로 가지 않아서 급수가 발산해요. 합의 공식 $\\frac{a}{1 - r}$는 $-1 < r < 1$일 때만 쓸 수 있어요.`,
        });
      },
    },
    {
      id: "telescoping",
      title: "부분분수로 나누어 더하기",
      level: 2,
      make: (r) => {
        const a = r.int(0, 5);
        const c = r.int(1, 9);
        const f = (k: number) => (k === 0 ? "n" : `(n + ${k})`);
        const g = (k: number) => (k === 0 ? "n" : `n + ${k}`);
        return numeric({
          prompt: `다음 급수의 합을 구하세요.${FR}\n\n$$${SUM} \\frac{${c}}{${f(a)}${f(a + 1)}}$$`,
          answer: c / (a + 1),
          hints: [`$\\frac{1}{${f(a)}${f(a + 1)}} = \\frac{1}{${g(a)}} - \\frac{1}{${g(a + 1)}}$로 나눠요.`, "부분합 $S_n$을 쓰면 가운데 항들이 서로 지워져요."],
          explain: `항을 $${c === 1 ? "" : c}\\left(\\frac{1}{${g(a)}} - \\frac{1}{${g(a + 1)}}\\right)$로 쓰면 부분합에서 가운데 항이 모두 지워져 $S_n = ${c === 1 ? "" : c}\\left(\\frac{1}{${a + 1}} - \\frac{1}{${g(a + 1)}}\\right)$이에요. $n$이 커지면 $\\frac{1}{${g(a + 1)}}$은 0에 가까워지니 합은 ${fj(c, a + 1, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "term-test",
      title: "수렴하는 급수의 항",
      level: 2,
      make: (r) => {
        const k = r.nonzero(-7, 7);
        const p = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const q = r.int(-9, 9);
        const ans = p * k + q;
        const expr = linear([[p, "a_n"], [q, ""]]);
        return numeric({
          prompt: `수열 $\\{a_n\\}$에 대하여 급수 $${SUM} \\left(a_n ${signed(-k)}\\right)$가 수렴할 때, $${LIM} (${expr})$의 값을 구하세요.`,
          answer: ans,
          hints: ["급수가 수렴하면 더하는 항은 0에 수렴해요.", `$${LIM} \\left(a_n ${signed(-k)}\\right) = 0$에서 $${LIM} a_n$을 구해요.`],
          explain: `급수가 수렴하니 $${LIM} \\left(a_n ${signed(-k)}\\right) = 0$이고, ${josa(`$${LIM} a_n = ${num(k)}$`, "이에요/예요")}. 그래서 ${josa(`$${LIM} (${expr}) = ${num(p)} \\times ${k < 0 ? `(${k})` : k} ${signed(q)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "repeating-decimal",
      title: "순환소수를 등비급수로",
      level: 2,
      make: (r) => {
        if (r.bool(0.2)) {
          const d = r.int(1, 8);
          return numeric({
            prompt: `순환소수 $0.\\dot{${d}} = 0.${d}${d}${d}\\cdots$를 등비급수로 보고 분수로 나타내세요.`,
            answer: d / 9,
            hints: [`$0.${d} + 0.0${d} + 0.00${d} + \\cdots$로 써요.`, "첫째항과 공비를 찾아 $\\frac{a}{1 - r}$에 넣어요."],
            explain: `첫째항이 $\\frac{${d}}{10}$, 공비가 $\\frac{1}{10}$인 등비급수예요. 합은 ${josa(`$\\frac{\\frac{${d}}{10}}{1 - \\frac{1}{10}} = \\frac{${d}}{9}$`, "이에요/예요")}${gcd(d, 9) > 1 ? `. 약분하면 ${fj(d, 9, "이에요/예요")}` : ""}.`,
          });
        }
        const [a, b] = [r.int(1, 9), r.int(0, 9)];
        need(a !== b);
        const v = 10 * a + b;
        const s = `${a}${b}`;
        return numeric({
          prompt: `순환소수 $0.\\dot{${a}}\\dot{${b}} = 0.${s}${s}${s}\\cdots$를 등비급수로 보고 분수로 나타내세요.`,
          answer: v / 99,
          hints: [`$0.${s} + 0.00${s} + 0.0000${s} + \\cdots$로 써요.`, "첫째항과 공비를 찾아 $\\frac{a}{1 - r}$에 넣어요."],
          explain: `첫째항이 $\\frac{${v}}{100}$, 공비가 $\\frac{1}{100}$인 등비급수예요. 합은 ${josa(`$\\frac{\\frac{${v}}{100}}{1 - \\frac{1}{100}} = \\frac{${v}}{99}$`, "이에요/예요")}${gcd(v, 99) > 1 ? `. 약분하면 ${fj(v, 99, "이에요/예요")}` : ""}.`,
        });
      },
    },
    {
      id: "sum-to-ratio",
      title: "합에서 공비 구하기",
      level: 2,
      make: (r) => {
        const q = r.int(2, 7);
        const p = r.int(1, q - 1);
        need(gcd(p, q) === 1);
        const neg = r.bool(0.35);
        const m = r.int(1, 5);
        const S = m * q;
        const a = m * (neg ? q + p : q - p);
        const rn = neg ? -p : p;
        return numeric({
          prompt: `첫째항이 ${a}인 등비급수의 합이 ${S}일 때, 공비를 분수로 답하세요.`,
          answer: rn / q,
          hints: ["공비를 $r$이라 하면 합은 $\\frac{a}{1 - r}$예요.", `${josa(`$\\frac{${a}}{1 - r} = ${S}$`, "을/를")} $r$에 대해 풀어요.`],
          explain: `공비를 $r$이라 하면 ${josa(`$\\frac{${a}}{1 - r} = ${S}$`, "이에요/예요")}. $1 - r = \\frac{${a}}{${S}} = ${frac(a, S)}$이므로 ${fj(rn, q, "이에요/예요").replace("$", "$r = ")}. 이 값은 $-1 < r < 1$을 만족해요.`,
        });
      },
    },
    {
      id: "two-geo",
      title: "두 등비급수의 합과 차",
      level: 3,
      make: (r) => {
        const m = r.int(4, 9);
        const [p, q] = r.sample([2, 3, 4, 5, 6, 7, 8].filter((x) => x < m), 2).sort((x, y) => x - y);
        const plus = r.bool(0.6);
        // Σ(q/m)^n ± Σ(p/m)^n
        const [n1, d1] = reduce(q, m - q);
        const [n2, d2] = reduce(p, m - p);
        const sgn = plus ? 1 : -1;
        const N = n1 * d2 + sgn * n2 * d1;
        const D = d1 * d2;
        need(N !== 0);
        return numeric({
          prompt: `다음 급수의 합을 구하세요.${FR}\n\n$$${SUM} \\frac{${q}^n ${plus ? "+" : "-"} ${p}^n}{${m}^n}$$`,
          answer: N / D,
          hints: [`$\\left(\\frac{${q}}{${m}}\\right)^n$과 $\\left(\\frac{${p}}{${m}}\\right)^n$의 두 등비급수로 나눠요.`, "첫째항이 공비와 같다는 점에 주의해요($n = 1$부터 시작)."],
          explain: `$${SUM} \\left(\\frac{${q}}{${m}}\\right)^n = \\frac{\\frac{${q}}{${m}}}{1 - \\frac{${q}}{${m}}} = ${frac(q, m - q)}$, $${SUM} \\left(\\frac{${p}}{${m}}\\right)^n = \\frac{\\frac{${p}}{${m}}}{1 - \\frac{${p}}{${m}}} = ${frac(p, m - p)}$${josaOnly(reduce(p, m - p)[0], "이에요/예요")}. 두 급수가 모두 수렴하니 ${plus ? "더해서" : "빼서"} 합은 ${fj(N, D, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "bouncing-ball",
      title: "튀어 오르는 공이 움직인 거리",
      level: 3,
      make: (r) => {
        const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]]);
        const m = r.int(1, 6);
        const h = m * (q - p);
        need(h >= 2 && h <= 15);
        const up = m * p;
        return numeric({
          prompt: `공을 ${h} m 높이에서 떨어뜨렸더니, 바닥에 닿을 때마다 직전에 떨어진 높이의 $\\frac{${p}}{${q}}$만큼 튀어 올라요. 공이 멈출 때까지 위아래로 움직인 거리는 모두 몇 m일까요?`,
          answer: h + 2 * up,
          unit: "m",
          hints: ["처음 떨어진 거리에, 튀어 올랐다가 다시 떨어지는 거리를 차례로 더해요.", `튀어 오르는 높이는 첫째항이 $${h} \\times \\frac{${p}}{${q}}$, 공비가 $\\frac{${p}}{${q}}$인 등비급수를 이뤄요.`],
          explain: `튀어 오르는 높이의 합은 첫째항이 $${frac(h * p, q)}$, 공비가 $\\frac{${p}}{${q}}$인 등비급수라서 $\\frac{${frac(h * p, q)}}{1 - \\frac{${p}}{${q}}} = ${up}$(m)예요. 올라간 만큼 다시 내려오니 움직인 거리는 $${h} + 2 \\times ${up} = ${h + 2 * up}$(m)예요.`,
        });
      },
    },
  ],
};
export default set;
