import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, need, numeric, paren, reduce } from "@/lib/practice";

/** 거듭제곱근 기호. n = 2면 지수를 쓰지 않는다 */
const rt = (n: number, a: number | string) => (n === 2 ? `\\sqrt{${a}}` : `\\sqrt[${n}]{${a}}`);

const set: PracticeSet = {
  conceptId: "h2-rational-exponent",
  templates: [
    {
      id: "negative-exponent",
      title: "음의 정수 지수",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const n = r.int(2, 4);
        const v = a ** n;
        need(v <= 256);
        return choice(r, {
          prompt: `$${a}^{-${n}}$의 값은?`,
          correct: `$\\frac{1}{${v}}$`,
          wrong: [`$-${v}$`, `$-\\frac{1}{${v}}$`, `$${v}$`, `$-${a * n}$`, `$\\frac{1}{${a * n}}$`, `$${a - n}$`],
          hints: ["$a^{-n} = \\dfrac{1}{a^{n}}$이에요.", "지수의 −는 '곱하기 대신 나누기'라는 뜻이에요. 값이 음수가 되지는 않아요."],
          explain: `$${a}^{-${n}} = \\dfrac{1}{${a}^{${n}}} = \\dfrac{1}{${v}}$이에요. 지수의 −는 1을 ${josa(a, "으로/로")} ${n}번 나눈다는 뜻이지, 값을 음수로 만들지 않아요.`,
        });
      },
    },
    {
      id: "rational-value",
      title: "유리수 지수의 값",
      level: 1,
      make: (r) => {
        const n = r.int(2, 5);
        const m = r.int(1, 4);
        const b = r.int(2, 6);
        need(gcd(m, n) === 1 && m !== n && b ** n <= 1024 && b ** m <= 250);
        const a = b ** n;
        return numeric({
          prompt: `$${a}^{${frac(m, n)}}$의 값을 구하세요.`,
          answer: b ** m,
          hints: [`${josa(a, "을/를")} 어떤 수의 ${n}제곱으로 나타내 보세요.`, "$(a^{m})^{n} = a^{mn}$을 써서 지수끼리 곱해요."],
          explain: `$${a} = ${b}^{${n}}$이니 ${josa(`$${a}^{${frac(m, n)}} = (${b}^{${n}})^{${frac(m, n)}} = ${m === 1 ? "" : `${b}^{${m}} = `}${b ** m}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "root-to-exponent",
      title: "거듭제곱근을 지수로",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 3, 5, 6, 7]);
        const n = r.int(2, 6);
        const m = r.int(1, 5);
        need(gcd(m, n) === 1 && m !== n);
        const inner = m === 1 ? `${a}` : `${a}^{${m}}`;
        return choice(r, {
          prompt: `$${rt(n, inner)}$${m === 1 ? josaOnly(a, "을/를") : "을"} $${a}^{k}$ 꼴로 나타낸 것은?`,
          correct: `$${a}^{${frac(m, n)}}$`,
          wrong: [`$${a}^{${frac(n, m)}}$`, `$${a}^{${m * n}}$`, `$${a}^{${frac(-m, n)}}$`, `$${a}^{${m + n}}$`, `$${a}^{${frac(1, m * n)}}$`],
          hints: ["$\\sqrt[n]{a^{m}} = a^{\\frac{m}{n}}$이에요.", "근호의 n이 분모로, 안쪽 지수 m이 분자로 가요."],
          explain: `$\\sqrt[n]{a^{m}} = a^{\\frac{m}{n}}$에서 $n = ${n}$, ${josa(`$m = ${m}$`, "이에요/예요")}. 그래서 $${rt(n, inner)} = ${a}^{${frac(m, n)}}$이에요. 묶음 수 ${josa(n, "이/가")} 분모예요.`,
        });
      },
    },
    {
      id: "integer-laws",
      title: "정수 지수의 지수법칙",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 2, 3, 5]);
        const [p, q, s] = [r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const e = p + q - s;
        need(e >= 1 && e <= (a === 2 ? 5 : a === 3 ? 4 : 3));
        need([p, q, s].some((x) => x < 0) && new Set([p, q, s]).size === 3 && ![p, q, s].includes(1));
        return numeric({
          prompt: `$${a}^{${p}} \\times ${a}^{${q}} \\div ${a}^{${s}}$의 값을 구하세요.`,
          answer: a ** e,
          hints: ["밑이 같으면 곱셈은 지수의 덧셈, 나눗셈은 지수의 뺄셈이에요.", "지수가 음수여도 지수법칙은 그대로 성립해요."],
          explain: `지수끼리 계산하면 ${josa(`$${p} + ${paren(q)} - ${paren(s)} = ${e}$`, "이에요/예요")}. 그래서 ${josa(`$${a}^{${e}} = ${a ** e}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "negative-rational",
      title: "음의 유리수 지수",
      level: 2,
      make: (r) => {
        const n = r.int(2, 4);
        const m = r.int(1, 3);
        const b = r.int(2, 6);
        need(gcd(m, n) === 1 && b ** n <= 700 && b ** m <= 130);
        const a = b ** n;
        const v = b ** m;
        return choice(r, {
          prompt: `$${a}^{${frac(-m, n)}}$의 값은?`,
          correct: `$\\frac{1}{${v}}$`,
          wrong: [`$-${v}$`, `$${v}$`, `$-\\frac{1}{${v}}$`, `$${frac(-m * a, n)}$`, `$\\frac{1}{${a}}$`, `$\\frac{1}{${v * b}}$`],
          hints: [`$${a} = ${b}^{${n}}$으로 바꿔 지수끼리 곱해요.`, "음의 지수는 역수예요. $a^{-x} = \\dfrac{1}{a^{x}}$"],
          explain: `$${a}^{${frac(-m, n)}} = (${b}^{${n}})^{${frac(-m, n)}} = ${b}^{-${m}} = \\dfrac{1}{${v}}$이에요. 지수가 음수여도 값은 양수예요.`,
        });
      },
    },
    {
      id: "mixed-base-product",
      title: "밑을 맞춰 곱하기",
      level: 2,
      make: (r) => {
        const p = r.pick([2, 2, 3]);
        const maxI = p === 2 ? 5 : 4;
        const [i, j] = [r.int(2, maxI), r.int(2, maxI)];
        const [e1, e2] = [r.nonzero(-4, 6), r.nonzero(-4, 6)];
        const t = e1 + e2;
        need(i !== j && e1 % i !== 0 && e2 % j !== 0 && t >= 1 && t <= (p === 2 ? 5 : 4));
        const [A, B] = [p ** i, p ** j];
        return numeric({
          prompt: `$${A}^{${frac(e1, i)}} \\times ${B}^{${frac(e2, j)}}$의 값을 구하세요.`,
          answer: p ** t,
          hints: [`${josa(A, "과/와")} ${B} 모두 ${p}의 거듭제곱이에요.`, "밑을 같게 만든 다음 지수끼리 더해요."],
          explain: `$${A}^{${frac(e1, i)}} = (${p}^{${i}})^{${frac(e1, i)}} = ${p}^{${e1}}$, $${B}^{${frac(e2, j)}} = (${p}^{${j}})^{${frac(e2, j)}} = ${p}^{${e2}}$이에요. 곱하면 ${josa(`$${p}^{${e1} + ${paren(e2)}} = ${p}^{${t}} = ${p ** t}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "roots-to-single-power",
      title: "거듭제곱근의 곱을 한 지수로",
      level: 2,
      make: (r) => {
        const [m, n] = [r.int(2, 6), r.int(2, 6)];
        const [p, q] = [r.pick([1, 1, 2, 3]), r.pick([1, 1, 2])];
        const mul = r.bool(0.55);
        need(m !== n && gcd(p, m) === 1 && gcd(q, n) === 1 && p < m + 2 && q < n);
        const kn = mul ? p * n + q * m : p * n - q * m;
        const kd = m * n;
        need(kn % kd !== 0);
        const left = rt(m, p === 1 ? "a" : `a^{${p}}`);
        const right = rt(n, q === 1 ? "a" : `a^{${q}}`);
        return numeric({
          prompt: `$a > 0$일 때 $${left} ${mul ? "\\times" : "\\div"} ${right} = a^{k}$이에요. $k$의 값을 분수로 답하세요.`,
          answer: kn / kd,
          hints: ["거듭제곱근을 먼저 유리수 지수로 바꿔요. $\\sqrt[n]{a^{m}} = a^{\\frac{m}{n}}$", mul ? "곱셈은 지수의 덧셈이에요. 분수를 통분해 더해요." : "나눗셈은 지수의 뺄셈이에요. 분수를 통분해 빼요."],
          explain: `$${left} = a^{${frac(p, m)}}$, $${right} = a^{${frac(q, n)}}$이에요. 지수를 ${mul ? "더하면" : "빼면"} $k = ${frac(p, m)} ${mul ? "+" : "-"} ${frac(q, n)} = ${frac(kn, kd)}$${josaOnly(Math.abs(reduce(kn, kd)[0]), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "symmetric-square",
      title: "제곱해서 구하는 식의 값",
      level: 3,
      make: (r) => {
        const kind = r.pick(["half-sum", "half-diff", "one-sum", "third-sum"] as const);
        const k = kind === "half-diff" ? r.int(1, 7) : r.int(3, 9);
        const [x, xi, big, bigi] = {
          "half-sum": ["a^{\\frac{1}{2}}", "a^{-\\frac{1}{2}}", "a", "a^{-1}"],
          "half-diff": ["a^{\\frac{1}{2}}", "a^{-\\frac{1}{2}}", "a", "a^{-1}"],
          "one-sum": ["a", "a^{-1}", "a^{2}", "a^{-2}"],
          "third-sum": ["a^{\\frac{1}{3}}", "a^{-\\frac{1}{3}}", "a^{\\frac{2}{3}}", "a^{-\\frac{2}{3}}"],
        }[kind];
        const minus = kind === "half-diff";
        const ans = minus ? k * k + 2 : k * k - 2;
        return numeric({
          prompt: `양수 $a$에 대해 $${x} ${minus ? "-" : "+"} ${xi} = ${k}$일 때, $${big} + ${bigi}$의 값을 구하세요.`,
          answer: ans,
          hints: ["주어진 식의 양변을 제곱해 보세요.", `가운데 항은 $2 \\times ${x} \\times ${xi} = 2a^{0} = 2$예요.`],
          explain: `$${x} \\times ${xi} = a^{0} = 1$이니, 양변을 제곱하면 ${josa(`$${big} ${minus ? "-" : "+"} 2 + ${bigi} = ${k * k}$`, "이에요/예요")}. 그래서 ${josa(`$${big} + ${bigi} = ${k * k} ${minus ? "+" : "-"} 2 = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "real-exponent",
      title: "실수 지수의 지수법칙",
      level: 3,
      make: (r) => {
        const [s, t, e] = r.pick([[2, 2, 2], [3, 3, 3], [2, 8, 4], [8, 2, 4], [5, 5, 5], [3, 12, 6], [12, 3, 6], [2, 18, 6], [18, 2, 6], [6, 6, 6], [3, 27, 9], [27, 3, 9]]);
        // (b^√s)^√t = b^e. inv면 뒤에 × b^{-c}를 붙여 지수법칙을 한 번 더 쓴다
        const inv = r.bool(0.35);
        const b = r.pick([2, 3, 5, 10]);
        need(b ** e <= 1000);
        const c = inv ? r.pick([1, 2, 4]) : 0;
        need(e - c >= 1 && b ** c <= 100);
        const tail = inv ? ` \\times ${b}^{-${c}}` : "";
        const ans = b ** (e - (inv ? c : 0));
        return numeric({
          prompt: `$\\left(${b}^{\\sqrt{${s}}}\\right)^{\\sqrt{${t}}}${tail}$의 값을 구하세요.`,
          answer: ans,
          hints: ["지수가 무리수여도 $(a^{x})^{y} = a^{xy}$가 성립해요.", `$\\sqrt{${s}} \\times \\sqrt{${t}}$를 먼저 계산해요.`],
          explain:
            `$\\sqrt{${s}} \\times \\sqrt{${t}} = \\sqrt{${s * t}} = ${e}$이니 $\\left(${b}^{\\sqrt{${s}}}\\right)^{\\sqrt{${t}}} = ${b}^{${e}}$이에요. ` +
            (inv ? `여기에 ${josa(`$${b}^{-${c}}$`, "을/를")} 곱하면 ${josa(`$${b}^{${e} - ${c}} = ${b}^{${e - c}} = ${ans}$`, "이에요/예요")}.` : `그래서 값은 ${josa(`$${b}^{${e}} = ${ans}$`, "이에요/예요")}.`),
        });
      },
    },
  ],
};
export default set;
