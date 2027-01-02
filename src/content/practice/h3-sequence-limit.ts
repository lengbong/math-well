import type { PracticeSet } from "@/content/types";
import { divisors, frac, josa, linear, need, num, numeric, paren, pickOne, poly, signed, term } from "@/lib/practice";

const LIM = "\\lim_{n \\to \\infty}";
const pn = (c: number[]) => poly(c, "n");
/** "a + b/n" 꼴 (den은 n 또는 n^2) */
const withInv = (a: number, b: number, den: string) => `${num(a)} ${b > 0 ? "+" : "-"} \\frac{${Math.abs(b)}}{${den}}`;
/** 자연수 n에서 다항식이 0이 되지 않는지 */
const neverZero = (c: number[]) => {
  for (let n = 1; n <= 40; n++) if (c.reduce((acc, x) => acc * n + x, 0) === 0) return false;
  return true;
};
const SHAPES = ["수렴", "양의 무한대로 발산", "음의 무한대로 발산", "진동"];

const set: PracticeSet = {
  conceptId: "h3-sequence-limit",
  templates: [
    {
      id: "basic-properties",
      title: "극한의 기본 성질",
      level: 1,
      make: (r) => {
        const [a, c] = [r.nonzero(-6, 7), r.nonzero(-6, 7)];
        const [b, d] = [r.nonzero(-9, 9), r.nonzero(-9, 9)];
        need(Math.abs(a) !== 1 || Math.abs(c) !== 1);
        const second = r.bool();
        const f1 = withInv(a, b, "n");
        const f2 = withInv(c, d, second ? "n^2" : "n");
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\left(${f1}\\right)\\left(${f2}\\right)$$`,
          answer: a * c,
          hints: [`$n$이 한없이 커지면 $\\frac{1}{n}$${second ? "과 $\\frac{1}{n^2}$" : ""}은 0에 가까워져요.`, "괄호마다 극한값을 구해서 곱해요."],
          explain: `$${LIM} \\left(${f1}\\right) = ${num(a)}$, ${josa(`$${LIM} \\left(${f2}\\right) = ${num(c)}$`, "이에요/예요")}. 두 수열이 모두 수렴하니 극한값끼리 곱해서 ${josa(`$${paren(a)} \\times ${paren(c)} = ${a * c}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rational-same-degree",
      title: "∞/∞ 꼴(차수가 같을 때)",
      level: 1,
      make: (r) => {
        const d = r.int(1, 4);
        const k = r.nonzero(-5, 6);
        const deg = r.pick([1, 2, 2]);
        const top = [k * d, ...Array.from({ length: deg }, () => r.int(-7, 7))];
        const bot = [d, ...Array.from({ length: deg }, () => r.int(-7, 7))];
        need(top[deg] !== 0 && bot[deg] !== 0 && neverZero(bot));
        need(top.join() !== bot.map((x) => x * k).join());
        const v = deg === 1 ? "n" : "n^2";
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\frac{${pn(top)}}{${pn(bot)}}$$`,
          answer: k,
          hints: [`분모의 최고차항 $${v}$으로 분모와 분자를 나눠요.`, "$\\frac{1}{n}$, $\\frac{1}{n^2}$ 꼴은 모두 0에 가까워져요."],
          explain: `분모와 분자를 $${v}$으로 나누면 나머지 항은 모두 0에 가까워지고 최고차항의 계수만 남아요. 그래서 극한값은 ${josa(`$\\frac{${k * d}}{${d}} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "converge-or-diverge",
      title: "수렴일까 발산일까",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 8);
        let tex = "";
        let ans = "";
        let why = "";
        if (kind === 0) {
          const [a, b] = [r.nonzero(-5, 5), r.int(-9, 9)];
          tex = linear([[a, "n"], [b, ""]]);
          ans = a > 0 ? SHAPES[1] : SHAPES[2];
          why = a > 0 ? "$n$이 커지면 값이 한없이 커져요" : "$n$이 커지면 값은 음수이면서 절댓값이 한없이 커져요";
        } else if (kind === 1) {
          const [a, b] = [r.int(1, 4), r.int(1, 20)];
          tex = `${b} ${a === 1 ? "- n^2" : `- ${a}n^2`}`;
          ans = SHAPES[2];
          why = "$n^2$이 한없이 커지니 값은 음수이면서 절댓값이 한없이 커져요";
        } else if (kind === 2) {
          const [c, k] = [r.nonzero(-9, 9), r.int(1, 3)];
          tex = `${c < 0 ? "-" : ""}\\frac{${Math.abs(c)}}{${k === 1 ? "n" : `n^${k}`}}`;
          ans = SHAPES[0];
          why = "분모만 한없이 커지니 0에 한없이 가까워져요";
        } else if (kind === 3) {
          const [a, b, c, d] = [r.nonzero(-6, 6), r.nonzero(-6, 6), r.int(1, 5), r.int(1, 6)];
          tex = `\\frac{${linear([[a, "n"], [b, ""]])}}{${linear([[c, "n"], [d, ""]])}}`;
          ans = SHAPES[0];
          why = `분모와 분자를 $n$으로 나누면 $${frac(a, c)}$에 한없이 가까워져요`;
        } else if (kind === 4) {
          const c = r.int(1, 9);
          tex = c === 1 ? "(-1)^n" : `${c} \\times (-1)^n`;
          ans = SHAPES[3];
          why = `${josa(`$-${c}$`, "과/와")} $${c}$ 사이를 끝없이 오가서 어느 한 값에 가까워지지 않아요`;
        } else if (kind === 5) {
          const [c, k] = [r.int(1, 9), r.int(1, 3)];
          tex = `\\frac{${c === 1 ? "" : `${c} \\times `}(-1)^n}{${k === 1 ? "n" : `n^${k}`}}`;
          ans = SHAPES[0];
          why = "부호는 번갈아 바뀌지만 절댓값이 0에 한없이 가까워져요. 그래서 0에 수렴해요";
        } else if (kind === 6) {
          const c = r.int(1, 6);
          tex = `(-1)^n \\times ${c === 1 ? "n" : `${c}n`}`;
          ans = SHAPES[3];
          why = "절댓값은 한없이 커지지만 부호가 번갈아 바뀌어서, 양의 무한대로도 음의 무한대로도 발산하지 않아요";
        } else if (kind === 7) {
          const [a, b] = [r.int(1, 4), r.int(1, 9)];
          tex = `\\frac{n^2}{${linear([[a, "n"], [b, ""]])}}`;
          ans = SHAPES[1];
          why = "분자의 차수가 더 높아서 값이 한없이 커져요";
        } else {
          const a = r.nonzero(-9, 9);
          tex = `${a} + (-1)^n`;
          ans = SHAPES[3];
          why = `${josa(`$${a - 1}$`, "과/와")} $${a + 1}$ 두 값을 끝없이 오가요`;
        }
        return pickOne({
          prompt: `수열 $\\{a_n\\}$의 일반항이 $a_n = ${tex}$일 때, 이 수열은 어떻게 될까요?`,
          choices: SHAPES,
          correct: ans,
          hints: ["$n$에 큰 수를 몇 개 넣어 값이 어디로 가는지 살펴봐요.", "한 값에 가까워지면 수렴, 한없이 커지거나 작아지거나 오가기만 하면 발산이에요."],
          explain: `${why}. 그래서 이 수열은 ${ans === "수렴" ? "수렴해요" : ans === "진동" ? "진동해요(발산)" : `${ans}해요`}.`,
        });
      },
    },
    {
      id: "product-leading",
      title: "곱으로 된 ∞/∞ 꼴",
      level: 2,
      make: (r) => {
        const [a, c] = [r.nonzero(-5, 6), r.nonzero(-5, 6)];
        const e = r.pick(divisors(Math.abs(a * c)).filter((x) => x <= 4));
        const [b, d] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const f = r.int(1, 9);
        need(Math.abs(a) !== 1 || Math.abs(c) !== 1);
        const u = linear([[a, "n"], [b, ""]]);
        const v = linear([[c, "n"], [d, ""]]);
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\frac{(${u})(${v})}{${pn([e, 0, f])}}$$`,
          answer: (a * c) / e,
          hints: ["분자를 모두 전개하지 않아도 돼요. $n^2$의 계수만 알면 돼요.", `분자의 $n^2$의 계수는 ${josa(`$${paren(a)} \\times ${paren(c)}$`, "이에요/예요")}.`],
          explain: `분자를 전개하면 $n^2$의 계수는 ${josa(`$${paren(a)} \\times ${paren(c)} = ${a * c}$`, "이에요/예요")}. 분모와 분자를 $n^2$으로 나누면 최고차항의 계수만 남아서 극한값은 ${josa(`$\\frac{${a * c}}{${e}} = ${(a * c) / e}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "degree-compare",
      title: "차수가 다른 ∞/∞ 꼴",
      level: 2,
      make: (r) => {
        const [p, q] = r.sample([1, 2, 3], 2);
        const top = [r.nonzero(-6, 6), ...Array.from({ length: p }, () => r.int(-6, 6))];
        const bot = [r.int(1, 5), ...Array.from({ length: q }, () => r.int(0, 6))];
        need(top[0] !== bot[0]);
        const ratio = `$${frac(top[0], bot[0])}$에 수렴해요`;
        const choices = ["0에 수렴해요", ratio, "양의 무한대로 발산해요", "음의 무한대로 발산해요"];
        const correct = p < q ? choices[0] : top[0] > 0 ? choices[2] : choices[3];
        const v = q === 1 ? "n" : `n^${q}`;
        return pickOne({
          prompt: `수열 $\\{a_n\\}$의 일반항이 다음과 같을 때, 이 수열은 어떻게 될까요?\n\n$$a_n = \\frac{${pn(top)}}{${pn(bot)}}$$`,
          choices,
          correct,
          hints: ["분자와 분모의 차수를 먼저 비교해요.", `분모의 최고차항 $${v}$으로 분모와 분자를 나눠 봐요.`],
          explain:
            p < q
              ? `분모의 차수(${q})가 분자의 차수(${p})보다 높아요. 분모와 분자를 $${v}$으로 나누면 분자는 0에, 분모는 $${bot[0]}$에 가까워지니 0에 수렴해요. 최고차항의 계수끼리 나누는 것은 차수가 같을 때만이에요.`
              : `분자의 차수(${p})가 분모의 차수(${q})보다 높아요. 분모와 분자를 $${v}$으로 나누면 분모는 $${bot[0]}$에 가까워지는데 분자는 ${top[0] > 0 ? "한없이 커져요" : "음수이면서 절댓값이 한없이 커져요"}. 그래서 ${top[0] > 0 ? "양" : "음"}의 무한대로 발산해요.`,
        });
      },
    },
    {
      id: "sqrt-rationalize",
      title: "∞ − ∞ 꼴(유리화)",
      level: 2,
      make: (r) => {
        const p = r.pick([1, 1, 1, 2, 3]);
        const k = r.int(1, 8);
        const a = 2 * p * k;
        const b = r.int(0, 9);
        const c = r.int(-3, 3);
        need(k !== c);
        const root = `\\sqrt{${pn([p * p, a, b])}}`;
        const lin = linear([[p, "n"], [c, ""]]);
        const sub = c === 0 ? lin : `(${lin})`;
        const topN = linear([[a - 2 * p * c, "n"], [b - c * c, ""]]);
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\left\\{${root} - ${sub}\\right\\}$$`,
          answer: k - c,
          hints: [`${josa(`$${root} + ${sub}$`, "을/를")} 분모와 분자에 곱해서 유리화해요.`, "유리화한 뒤 분모와 분자를 $n$으로 나눠요."],
          explain: `분모를 1로 보고 ${josa(`$${root} + ${sub}$`, "을/를")} 분모와 분자에 곱하면 $\\frac{${topN}}{${root} + ${lin}}$이 돼요. 분모와 분자를 $n$으로 나누면 극한값은 ${josa(`$\\frac{${a - 2 * p * c}}{${p} + ${p}} = ${k - c}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "limit-laws-reverse",
      title: "극한의 성질로 거꾸로 구하기",
      level: 2,
      make: (r) => {
        const [A, B] = [r.nonzero(-6, 7), r.nonzero(-6, 7)];
        const [p, q] = [r.nonzero(-4, 5), r.nonzero(-4, 5)];
        need(A !== B && Math.abs(q) !== 1);
        const M = p * A + q * B;
        const expr = linear([[p, "a_n"], [q, "b_n"]]);
        return numeric({
          prompt: `수렴하는 두 수열 $\\{a_n\\}$, $\\{b_n\\}$에 대하여 $${LIM} a_n = ${num(A)}$, $${LIM} (${expr}) = ${num(M)}$일 때, $${LIM} b_n$의 값을 구하세요.`,
          answer: B,
          hints: [`$${LIM} b_n = \\beta$로 놓아요.`, "두 수열이 모두 수렴하니 극한 기호를 항마다 나누어 쓸 수 있어요."],
          explain: `$${LIM} b_n = \\beta$라 하면 ${josa(`$${LIM} (${expr}) = ${paren(p)} \\times ${paren(A)} ${q > 0 ? "+" : "-"} ${Math.abs(q)}\\beta = ${num(M)}$`, "이에요/예요")}. 여기서 $${term(q, "\\beta")} = ${num(q * B)}$이므로 ${josa(`$\\beta = ${num(B)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sandwich",
      title: "부등식으로 조이기",
      level: 2,
      make: (r) => {
        const m = r.int(1, 4);
        const k = r.nonzero(-6, 9);
        const A = m * k;
        const [p, q] = [r.int(1, 9), r.int(1, 9)];
        const mid = term(m, "n a_n");
        const den = term(m, "n");
        return numeric({
          prompt: `수열 $\\{a_n\\}$이 모든 자연수 $n$에 대하여 $${linear([[A, "n"], [-p, ""]])} < ${mid} < ${linear([[A, "n"], [q, ""]])}$${"013678".includes(String(q)) ? "을" : "를"} 만족해요. $${LIM} a_n$의 값을 구하세요.`,
          answer: k,
          hints: [`부등식의 각 변을 $${den}$으로 나눠 $a_n$만 가운데에 남겨요.`, "양쪽 수열의 극한값이 같으면 가운데 수열도 그 값에 수렴해요."],
          explain: `각 변을 $${den}$으로 나누면 $\\frac{${linear([[A, "n"], [-p, ""]])}}{${den}} < a_n < \\frac{${linear([[A, "n"], [q, ""]])}}{${den}}$이에요. 양쪽 수열이 모두 $\\frac{${A}}{${m}} = ${k}$에 수렴하니 ${josa(`$${LIM} a_n = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-constants",
      title: "극한값으로 상수 정하기",
      level: 3,
      make: (r) => {
        const d = r.int(2, 5);
        const e = r.int(1, 7);
        const L = r.nonzero(-6, 6);
        const c = r.nonzero(-8, 8);
        const bot = linear([[d, "n"], [e, ""]]);
        return numeric({
          prompt: `상수 $a$, $b$에 대하여 다음이 성립할 때, $a + b$의 값을 구하세요.\n\n$$${LIM} \\frac{an^2 + bn ${signed(c)}}{${bot}} = ${num(L)}$$`,
          answer: L * d,
          hints: ["분자의 차수가 분모보다 높으면 수렴할 수 없어요. $a$는 얼마여야 할까요?", "$a = 0$이면 분모와 분자의 차수가 같아져요. 최고차항의 계수를 비교해요."],
          explain: `$a \\ne 0$이면 분자의 차수가 더 높아 발산하니 $a = 0$이에요. 그러면 극한값은 $\\frac{b}{${d}} = ${num(L)}$이므로 $b = ${num(L * d)}$이고, ${josa(`$a + b = ${num(L * d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rationalize-denominator",
      title: "분모에 근호가 있는 극한",
      level: 3,
      make: (r) => {
        const a = r.pick([1, 3, 4, 5, 6, 8]);
        const m = r.int(1, 9);
        need((m * a) % 2 === 0);
        const c = (m * a) / 2;
        need(c !== m);
        const root = `\\sqrt{${pn([1, a, 0])}}`;
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\frac{${c}}{${root} - n}$$`,
          answer: m,
          hints: [`분모와 분자에 $${root} + n$을 곱해서 분모를 유리화해요.`, `분모는 $(${pn([1, a, 0])}) - n^2 = ${term(a, "n")}$이 돼요.`],
          explain: `분모와 분자에 $${root} + n$을 곱하면 $\\frac{${c}(${root} + n)}{${term(a, "n")}}$이에요. $\\frac{${root} + n}{n}$은 $1 + 1 = 2$에 가까워지니 극한값은 ${josa(`$\\frac{${c} \\times 2}{${a}} = ${m}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
