import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, linear, need, num, numeric, pickOne, reduce, round } from "@/lib/practice";

const pw = (b: number, e: number) => (e === 1 ? `${b}` : `${b}^{${e}}`);
const lg = (a: number | string, n: number | string) => `\\log_{${a}} ${n}`;
/** x가 a의 거듭제곱(1 포함)인가 */
const isPowerOf = (x: number, a: number) => {
  let v = 1;
  while (v < x) v *= a;
  return v === x;
};

const STATEMENTS: { s: string; ok: boolean; why: string }[] = [
  { s: "$\\log_{2}(4 + 4) = \\log_{2} 4 + \\log_{2} 4$", ok: false, why: "왼쪽은 $\\log_{2} 8 = 3$, 오른쪽은 $2 + 2 = 4$예요. 로그의 덧셈은 진수의 **곱셈**이지 덧셈이 아니에요." },
  { s: "$\\log_{3} 5 + \\log_{3} 2 = \\log_{3} 10$", ok: true, why: "$\\log_{a} M + \\log_{a} N = \\log_{a} MN$이니 $\\log_{3}(5 \\times 2) = \\log_{3} 10$이에요." },
  { s: "$\\log_{2} 12 - \\log_{2} 3 = \\log_{2} 9$", ok: false, why: "로그의 뺄셈은 진수의 **나눗셈**이에요. $\\log_{2} \\frac{12}{3} = \\log_{2} 4 = 2$예요." },
  { s: "$\\log_{5} 2^{3} = 3\\log_{5} 2$", ok: true, why: "$\\log_{a} M^{k} = k\\log_{a} M$이에요. 진수의 지수는 앞으로 나와요." },
  { s: "$(\\log_{2} 3)^{2} = 2\\log_{2} 3$", ok: false, why: "앞으로 나올 수 있는 것은 **진수**의 지수예요. $\\log_{2} 3^{2} = 2\\log_{2} 3$은 맞지만, 로그 전체를 제곱한 것은 달라요." },
  { s: "$\\log_{7} 1 = 0$", ok: true, why: "$7^{0} = 1$이라서 $\\log_{7} 1 = 0$이에요. 밑이 무엇이든 $\\log_{a} 1 = 0$이에요." },
  { s: "$\\log_{4} 4 = 0$", ok: false, why: "$4^{1} = 4$라서 $\\log_{4} 4 = 1$이에요. 0이 되는 것은 $\\log_{4} 1$이에요." },
  { s: "$\\log_{2} \\frac{1}{8}$의 값은 음수예요.", ok: true, why: "$2^{-3} = \\frac{1}{8}$이라서 $\\log_{2} \\frac{1}{8} = -3$이에요. 진수가 1보다 작으면 (밑이 1보다 클 때) 로그는 음수예요." },
  { s: "$\\log_{3} 2 \\times \\log_{3} 5 = \\log_{3} 10$", ok: false, why: "$\\log_{3} 10$은 두 로그의 **합** $\\log_{3} 2 + \\log_{3} 5$예요. 로그끼리 곱한 것은 간단히 할 수 없어요." },
  { s: "$\\log_{2} 6 = 1 + \\log_{2} 3$", ok: true, why: "$\\log_{2} 6 = \\log_{2}(2 \\times 3) = \\log_{2} 2 + \\log_{2} 3 = 1 + \\log_{2} 3$이에요." },
  { s: "$\\dfrac{\\log_{2} 8}{\\log_{2} 4} = \\log_{2} 2$", ok: false, why: "왼쪽은 $\\frac{3}{2}$이고 오른쪽은 1이에요. 로그의 나눗셈은 진수의 나눗셈이 아니에요. 밑 바꾸기로 보면 왼쪽은 $\\log_{4} 8$이에요." },
  { s: "$\\log_{4} 8 = \\dfrac{\\log_{2} 8}{\\log_{2} 4}$", ok: true, why: "밑 바꾸기 $\\log_{a} b = \\dfrac{\\log_{c} b}{\\log_{c} a}$에서 $c = 2$로 놓은 거예요. 값은 $\\frac{3}{2}$이에요." },
  { s: "$\\log_{2}(-4) = -2$", ok: false, why: "진수는 양수여야 해요. 2를 몇 제곱해도 음수가 되지 않으니 $\\log_{2}(-4)$는 정할 수 없어요. ($2^{-2}$는 $\\frac{1}{4}$이에요.)" },
  { s: "$\\log 1000 = 3$", ok: true, why: "밑을 쓰지 않은 $\\log$는 밑이 10인 상용로그예요. $10^{3} = 1000$이라서 3이에요." },
];

/** 상용로그 값(소수 넷째 자리까지) */
const LOGS: Record<number, number> = { 2: 0.301, 3: 0.4771, 5: 0.699, 6: 0.7782, 7: 0.8451 };
const fix4 = (x: number) => x.toFixed(4);

const set: PracticeSet = {
  conceptId: "h2-logarithm",
  templates: [
    {
      id: "log-value",
      title: "로그의 값",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 2, 3, 3, 4, 5, 6, 7, 10]);
        const k = r.int(2, 7);
        const n = a ** k;
        need(n <= (a === 10 ? 100000 : 1100));
        return numeric({
          prompt: `$${lg(a, n)}$의 값을 구하세요.`,
          answer: k,
          hints: [`${josa(a, "을/를")} 몇 번 곱하면 ${josa(n, "이/가")} 되는지 세어 보세요.`],
          explain: `${josa(`$${a}^{${k}} = ${n}$`, "이라서/라서")} ${josa(`$${lg(a, n)} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "log-negative",
      title: "진수가 1보다 작은 로그",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 2, 3, 3, 4, 5, 6, 10, 10]);
        const k = r.int(1, 5);
        const n = a ** k;
        need(n <= (a === 10 ? 10000 : 300));
        const dec = a === 10 && r.bool(0.6);
        const arg = dec ? num(round(1 / n, 6)) : `\\frac{1}{${n}}`;
        const expr = dec ? `\\log ${arg}` : lg(a, arg);
        return numeric({
          prompt: `$${expr}$의 값을 구하세요.`,
          answer: -k,
          hints: [dec ? "밑을 쓰지 않은 $\\log$는 밑이 10인 상용로그예요." : `$\\frac{1}{${n}}$을 ${a}의 거듭제곱으로 나타내 보세요.`, "$\\dfrac{1}{a^{n}} = a^{-n}$이에요."],
          explain: `$${arg} = ${a}^{-${k}}$이라서 ${josa(`$${expr} = -${k}$`, "이에요/예요")}. 진수가 1보다 작아서 로그가 음수예요.`,
        });
      },
    },
    {
      id: "exp-to-log",
      title: "지수를 로그로 바꿔 쓰기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const x = r.int(2, 6);
        const n = a ** x;
        need(a !== x && n <= 1100);
        return choice(r, {
          prompt: `${josa(`$${a}^{${x}} = ${n}$`, "을/를")} 로그로 바르게 나타낸 것은?`,
          correct: `$${lg(a, n)} = ${x}$`,
          wrong: [`$${lg(x, n)} = ${a}$`, `$${lg(a, x)} = ${n}$`, `$${lg(n, a)} = ${x}$`, `$${lg(n, x)} = ${a}$`, `$${lg(x, a)} = ${n}$`],
          hints: ["$a^{x} = N$이면 $x = \\log_{a} N$이에요.", "밑은 그대로 밑이고, 로그의 값이 지수예요."],
          explain: `$a^{x} = N \\iff \\log_{a} N = x$예요. 밑은 ${a}, 진수는 ${n}, 로그의 값은 지수 ${josa(x, "이에요/예요")}. 그래서 ${josa(`$${lg(a, n)} = ${x}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-difference",
      title: "로그의 덧셈과 뺄셈",
      level: 2,
      make: (r) => {
        if (r.bool(0.55)) {
          const c = r.pick([6, 6, 10, 12, 14, 15]);
          const k = r.pick([1, 2, 2, 3]);
          const total = c ** k;
          need(total <= 250);
          const a = r.int(2, total - 1);
          need(total % a === 0);
          const b = total / a;
          need(a !== b && !isPowerOf(a, c) && !isPowerOf(b, c));
          return numeric({
            prompt: `$${lg(c, a)} + ${lg(c, b)}$의 값을 구하세요.`,
            answer: k,
            hints: ["$\\log_{a} M + \\log_{a} N = \\log_{a} MN$이에요.", "진수끼리 곱한 수가 밑의 몇 제곱인지 봐요."],
            explain: `진수끼리 곱하면 ${josa(`$${lg(c, a)} + ${lg(c, b)} = ${lg(c, `(${a} \\times ${b})`)} = ${lg(c, total)} = ${k}$`, "이에요/예요")}. 하나씩은 정수가 아니어도 더하면 정수가 돼요.`,
          });
        }
        const c = r.pick([2, 2, 3, 5]);
        const k = r.int(1, 5);
        const b = r.int(3, 9);
        const a = c ** k * b;
        need(!isPowerOf(b, c) && b % c !== 0 && a <= 500);
        return numeric({
          prompt: `$${lg(c, a)} - ${lg(c, b)}$의 값을 구하세요.`,
          answer: k,
          hints: ["$\\log_{a} M - \\log_{a} N = \\log_{a} \\dfrac{M}{N}$이에요.", "진수끼리 나눈 수가 밑의 몇 제곱인지 봐요."],
          explain: `진수끼리 나누면 ${josa(`$${lg(c, a)} - ${lg(c, b)} = ${lg(c, `\\dfrac{${a}}{${b}}`)} = ${lg(c, c ** k)} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "express-with-letter",
      title: "로그를 문자로 나타내기",
      level: 2,
      make: (r) => {
        const p = r.pick([2, 2, 3, 5]);
        const q = r.pick([2, 3, 5, 7]);
        const [i, j] = [r.int(1, 4), r.int(1, 3)];
        const n = p ** i * q ** j;
        need(p !== q && n <= 400 && !(i === 1 && j === 1 && r.bool(0.7)));
        const A = (c: number, k: number) => linear([[c, "a"], [k, ""]]);
        return choice(r, {
          prompt: `$${lg(p, q)} = a$라 할 때, $${lg(p, n)}$${josaOnly(n, "을/를")} $a$로 나타낸 것은?`,
          correct: `$${A(j, i)}$`,
          wrong: [`$${A(i, j)}$`, `$${A(j * p ** i, 0)}$`, `$${A(j, p ** i)}$`, `$${A(i * j, 0)}$`, `$${A(j, -i)}$`, `$${A(j + i, 0)}$`],
          hints: [`${josa(`$${n}$`, "을/를")} ${josa(p, "과/와")} ${q}의 거듭제곱의 곱으로 나타내요.`, "곱은 로그의 덧셈으로, 지수는 앞으로 꺼내요."],
          explain: `$${n} = ${pw(p, i)} \\times ${pw(q, j)}$이에요. 그래서 ${josa(`$${lg(p, n)} = ${lg(p, pw(p, i))} + ${lg(p, pw(q, j))} = ${i} + ${j === 1 ? "" : j}${lg(p, q)} = ${A(j, i)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "change-base-chain",
      title: "밑 바꾸기로 곱 간단히 하기",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 2, 3, 5]);
        const b = r.pick([3, 5, 6, 7, 10, 2]);
        const k = r.int(2, 6);
        const c = a ** k;
        need(a !== b && !isPowerOf(b, a) && c <= 250);
        return numeric({
          prompt: `$${lg(a, b)} \\times ${lg(b, c)}$의 값을 구하세요.`,
          answer: k,
          hints: [`$${lg(b, c)}$의 밑을 ${josa(a, "으로/로")} 바꿔 보세요.`, "$\\log_{a} b = \\dfrac{\\log_{c} b}{\\log_{c} a}$"],
          explain: `밑을 ${josa(a, "으로/로")} 바꾸면 $${lg(b, c)} = \\dfrac{${lg(a, c)}}{${lg(a, b)}}$이에요. 곱하면 ${josa(`$${lg(a, b)}$`, "이/가")} 약분되어 ${josa(`$${lg(a, c)} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "change-base-power",
      title: "밑과 진수가 같은 수의 거듭제곱일 때",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 2, 3, 5]);
        const m = r.int(2, 6);
        const n = r.int(1, 7);
        need(n % m !== 0 && a ** m <= 300 && a ** n <= 1100);
        const [A, B] = [a ** m, a ** n];
        const [rn, rd] = reduce(n, m);
        return numeric({
          prompt: `$${lg(A, B)}$의 값을 분수로 답하세요.`,
          answer: n / m,
          hints: [`${josa(A, "과/와")} ${B} 모두 ${a}의 거듭제곱이에요. 밑을 ${josa(a, "으로/로")} 바꿔요.`, "$\\log_{a} b = \\dfrac{\\log_{c} b}{\\log_{c} a}$"],
          explain: `밑을 ${josa(a, "으로/로")} 바꾸면 $${lg(A, B)} = \\dfrac{${lg(a, B)}}{${lg(a, A)}} = ${rd === m ? "" : `\\dfrac{${n}}{${m}} = `}${frac(n, m)}$${josaOnly(rn, "이에요/예요")}. ${A} 타일 하나가 ${a} 타일 ${m}장이에요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "로그의 성질 바로 쓰기",
      level: 2,
      make: (r) => {
        const q = r.pick(STATEMENTS);
        return pickOne({
          prompt: `다음 식이나 설명이 옳은지 틀린지 고르세요.\n\n${q.s}`,
          choices: ["옳아요", "틀려요"],
          correct: q.ok ? "옳아요" : "틀려요",
          hints: ["로그의 덧셈은 진수의 곱셈, 뺄셈은 진수의 나눗셈이에요.", "양쪽 값을 직접 구해 비교해 봐도 좋아요."],
          explain: q.why,
        });
      },
    },
    {
      id: "common-log-value",
      title: "상용로그의 값 구하기",
      level: 3,
      make: (r) => {
        // N = 2^i × 3^j × 10^k (i가 음수면 2로 나눈 것: 5 = 10 ÷ 2)
        const [n, i, j, k] = r.pick([
          [4, 2, 0, 0], [6, 1, 1, 0], [8, 3, 0, 0], [9, 0, 2, 0], [12, 2, 1, 0], [16, 4, 0, 0], [18, 1, 2, 0], [24, 3, 1, 0], [27, 0, 3, 0], [36, 2, 2, 0],
          [48, 4, 1, 0], [54, 1, 3, 0], [72, 3, 2, 0], [5, -1, 0, 1], [15, -1, 1, 1], [20, 1, 0, 1], [30, 0, 1, 1], [60, 1, 1, 1], [25, -2, 0, 2], [45, -1, 2, 1],
          [200, 1, 0, 2], [0.2, 1, 0, -1], [0.3, 0, 1, -1], [0.06, 1, 1, -2], [1.5, -1, 1, 0], [1.2, 2, 1, -1],
        ]);
        const ans = round(i * 0.301 + j * 0.4771 + k, 4);
        const form = linear([[i, "\\log 2"], [j, "\\log 3"], [k, ""]]);
        const how =
          n === 1.5
            ? "1.5 = 3 \\div 2"
            : `${num(n)} = ${[i > 0 ? (i === 1 ? "2" : `2^{${i}}`) : "", j > 0 ? (j === 1 ? "3" : `3^{${j}}`) : "", k > 0 ? (k === 1 ? "10" : `10^{${k}}`) : ""].filter(Boolean).join(" \\times ")}${i < 0 ? ` \\div ${i === -1 ? "2" : `2^{${-i}}`}` : ""}${k < 0 ? ` \\div ${k === -1 ? "10" : `10^{${-k}}`}` : ""}`;
        return numeric({
          prompt: `$\\log 2 = 0.3010$, $\\log 3 = 0.4771$일 때, $\\log ${num(n)}$의 값을 소수로 답하세요.`,
          answer: ans,
          tolerance: 0.00005,
          hints: [`${num(n)}${josaOnly(String(n).replace(".", ""), "을/를")} 2, 3, 10의 곱이나 나눗셈으로 나타내 보세요.`, "$\\log 10 = 1$이에요. 곱은 덧셈, 나눗셈은 뺄셈, 지수는 앞으로 꺼내요."],
          explain: `$${how}$이에요. 그래서 $\\log ${num(n)} = ${form}$이고, 값을 넣어 계산하면 ${josa(`$${fix4(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "digits",
      title: "상용로그로 자릿수 구하기",
      level: 3,
      make: (r) => {
        const b = r.pick([2, 2, 3, 3, 5, 6, 7]);
        const n = r.int(11, b === 2 ? 99 : 60);
        const t = n * LOGS[b];
        const whole = Math.floor(t);
        const part = t - whole;
        need(part > 0.04 && part < 0.96 && Math.floor(n * Math.log10(b)) === whole);
        return numeric({
          prompt: `${josa(`$\\log ${b} = ${fix4(LOGS[b])}$`, "으로/로")} 할 때, $${b}^{${n}}$은 몇 자리 정수인가요?`,
          answer: whole + 1,
          unit: "자리",
          hints: [`${josa(`$\\log ${b}^{${n}} = ${n}\\log ${b}$`, "을/를")} 계산해요.`, "$10^{k} \\le N < 10^{k+1}$인 정수 N은 $(k + 1)$자리 수예요."],
          explain: `$\\log ${b}^{${n}} = ${n} \\times ${fix4(LOGS[b])} = ${josa(`${num(round(t, 4))}$`, "이라서/라서")} $10^{${whole}} < ${b}^{${n}} < 10^{${whole + 1}}$이에요. $10^{${whole}}$은 ${whole + 1}자리 수 중 가장 작은 수이니 $${b}^{${n}}$은 **${whole + 1}자리** 정수예요.`,
        });
      },
    },
  ],
};
export default set;
