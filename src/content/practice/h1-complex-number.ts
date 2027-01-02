import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, pickOne, signed, term } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("3 + 2i", "을/를") → "$3 + 2i$를" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
/** 복소수 a + bi 표기 */
const cx = (a: number, b: number) => linear([[a, ""], [b, "i"]]);
/** 보기용 */
const opt = (a: number, b: number) => `$${cx(a, b)}$`;
/** i의 거듭제곱: [실수부분, 허수부분] */
const I_POW: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

const set: PracticeSet = {
  conceptId: "h1-complex-number",
  templates: [
    {
      id: "parts",
      title: "실수부분과 허수부분",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const b = r.nonzero(-9, 9);
        need(a !== b);
        const flipped = r.bool(0.5);
        const z = flipped ? linear([[b, "i"], [a, ""]]) : cx(a, b);
        const askIm = r.bool(0.6);
        return numeric({
          prompt: `복소수 $${z}$의 ${askIm ? "허수부분" : "실수부분"}을 구하세요.`,
          answer: askIm ? b : a,
          hints: [askIm ? "허수부분은 $i$ 앞에 곱해진 실수예요. $i$는 빼고 수만 답해요." : "실수부분은 $i$가 붙지 않은 수예요.", "부호까지 함께 읽어요."],
          explain: `${flipped ? `$a + bi$ 꼴로 쓰면 ${J(cx(a, b))}. ` : ""}실수부분은 $${num(a)}$, 허수부분은 ${J(num(b))}. ${Math.abs(b) === 1 ? `$${term(b, "i")}$는 $${num(b)} \\times i$라는 뜻이에요. ` : ""}허수부분은 $${term(b, "i")}$가 아니라 $i$를 뺀 실수예요.`,
        });
      },
    },
    {
      id: "power-of-i",
      title: "i의 거듭제곱",
      level: 1,
      make: (r) => {
        const n = r.int(5, 99);
        const k = n % 4;
        const vals = ["$1$", "$i$", "$-1$", "$-i$"];
        return pickOne({
          prompt: `$i^{${n}}$의 값은?`,
          choices: vals,
          correct: vals[k],
          hints: ["$i^{4} = 1$이라서 지수가 4만큼 늘 때마다 제자리로 돌아와요.", `${josa(n, "을/를")} 4로 나눈 나머지를 구해요.`],
          explain: `${J(`${n} = 4 \\times ${Math.floor(n / 4)} + ${k}`, "이고/이고")} $i^{4} = 1$이므로 ${J(`i^{${n}} = ${k === 0 ? "" : `i^{${k}} = `}${["1", "i", "-1", "-i"][k]}`)}. 네 번 곱할 때마다 한 바퀴 돌아 제자리예요.`,
        });
      },
    },
    {
      id: "add-sub",
      title: "복소수의 덧셈과 뺄셈",
      level: 1,
      make: (r) => {
        const [a, b, c, d] = [r.nonzero(-7, 7), r.nonzero(-7, 7), r.nonzero(-7, 7), r.nonzero(-7, 7)];
        const minus = r.bool(0.65);
        const s = minus ? -1 : 1;
        const [re, im] = [a + s * c, b + s * d];
        need(re !== 0 && im !== 0 && re !== im && a - s * c !== 0 && b - s * d !== 0);
        return choice(r, {
          prompt: `$(${cx(a, b)}) ${minus ? "-" : "+"} (${cx(c, d)})$를 계산하면?`,
          correct: opt(re, im),
          wrong: [opt(a + s * c, b - s * d), opt(a - s * c, b + s * d), opt(a - s * c, b - s * d), opt(im, re), opt(re, -im)],
          hints: ["실수부분은 실수부분끼리, 허수부분은 허수부분끼리 계산해요.", minus ? "빼는 수의 실수부분과 허수부분 부호를 모두 바꿔요." : "$i$를 문자처럼 생각하고 동류항을 모아요."],
          explain: `실수부분: $${num(a)} ${minus ? "-" : "+"} ${paren(c)} = ${num(re)}$, 허수부분: $${num(b)} ${minus ? "-" : "+"} ${paren(d)} = ${num(im)}$. 그래서 답은 ${J(cx(re, im))}.`,
        });
      },
    },
    {
      id: "multiply",
      title: "복소수의 곱셈",
      level: 2,
      make: (r) => {
        const [a, b, c, d] = [r.nonzero(-5, 5), r.nonzero(-5, 5), r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const [re, im] = [a * c - b * d, a * d + b * c];
        need(re !== 0 && im !== 0);
        return choice(r, {
          prompt: `$(${cx(a, b)})(${cx(c, d)})$를 계산하면?`,
          correct: opt(re, im),
          wrong: [opt(a * c + b * d, im), opt(a * c, b * d), opt(re, a * d - b * c), opt(a * c + b * d, -im), opt(-re, im)],
          hints: ["다항식처럼 네 칸을 모두 곱해요.", "$i \\times i = i^{2} = -1$이라서 그 칸은 부호가 뒤집힌 실수가 돼요."],
          explain: `전개하면 $${linear([[a * c, ""], [a * d, "i"], [b * c, "i"], [b * d, "i^{2}"]])}$. $i^{2} = -1$이므로 $${term(b * d, "i^{2}")} = ${num(-b * d)}$. 실수끼리, $i$끼리 모으면 ${J(cx(re, im))}.`,
        });
      },
    },
    {
      id: "equal-complex",
      title: "서로 같은 복소수",
      level: 2,
      make: (r) => {
        if (r.bool(0.55)) {
          const [x, y] = [r.nonzero(-7, 7), r.nonzero(-7, 7)];
          const [p, q] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
          const [m, n] = [x + p, y + q];
          need(m !== 0 && n !== 0 && x + y !== 0);
          return numeric({
            prompt: `실수 $x$, $y$가 $(x ${signed(p)}) + (y ${signed(q)})i = ${cx(m, n)}$를 만족할 때, $x + y$의 값을 구하세요.`,
            answer: x + y,
            hints: ["두 복소수가 같으면 실수부분끼리, 허수부분끼리 같아요.", `$x ${signed(p)} = ${num(m)}$, $y ${signed(q)} = ${num(n)}$`],
            explain: `실수부분에서 $x ${signed(p)} = ${num(m)}$, 곧 $x = ${num(x)}$. 허수부분에서 $y ${signed(q)} = ${num(n)}$, 곧 $y = ${num(y)}$. 그래서 ${J(`x + y = ${num(x + y)}`)}.`,
          });
        }
        const [x, y] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const [m, n] = [x + y, x - y];
        need(m !== 0 && n !== 0);
        return numeric({
          prompt: `실수 $x$, $y$가 $(x + y) + (x - y)i = ${cx(m, n)}$를 만족할 때, $xy$의 값을 구하세요.`,
          answer: x * y,
          hints: ["두 복소수가 같으면 실수부분끼리, 허수부분끼리 같아요.", `$x + y = ${num(m)}$, $x - y = ${num(n)}$ 두 식을 연립해요.`],
          explain: `$x + y = ${num(m)}$, $x - y = ${num(n)}$. 두 식을 더하면 $2x = ${num(m + n)}$, 곧 $x = ${num(x)}$, $y = ${num(y)}$. 그래서 ${J(`xy = ${num(x * y)}`)}.`,
        });
      },
    },
    {
      id: "conjugate",
      title: "켤레복소수",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-7, 7);
        const b = r.nonzero(-7, 7);
        const prod = r.bool(0.6);
        const ans = prod ? a * a + b * b : 2 * a;
        return numeric({
          prompt: `복소수 $z = ${cx(a, b)}$의 켤레복소수를 $\\overline{z}$라 할 때, $${prod ? "z\\overline{z}" : "z + \\overline{z}"}$의 값을 구하세요.`,
          answer: ans,
          hints: ["켤레복소수는 허수부분의 부호만 바꾼 수예요.", prod ? "$(a + bi)(a - bi) = a^{2} + b^{2}$이에요. $i^{2} = -1$ 때문에 가운데가 더하기가 돼요." : "더하면 허수부분이 서로 지워져요."],
          explain: prod
            ? `$\\overline{z} = ${cx(a, -b)}$. ${J(`z\\overline{z} = ${paren(a)}^{2} + ${paren(b)}^{2} = ${a * a} + ${b * b} = ${ans}`)}.`
            : `$\\overline{z} = ${cx(a, -b)}$. 더하면 허수부분이 지워져 ${J(`z + \\overline{z} = ${num(a)} ${signed(a)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "divide",
      title: "복소수의 나눗셈",
      level: 2,
      make: (r) => {
        const [a, b] = [r.nonzero(-4, 4), r.nonzero(-4, 4)];
        const c = r.nonzero(-3, 3);
        const d = r.pick([-3, -2, -1, 1, 2, 3]);
        const [p, q] = [a * c - b * d, a * d + b * c];
        const den = c * c + d * d;
        need(a !== b && Math.abs(p) <= 20 && Math.abs(q) <= 20 && (p !== 0 || q !== 0));
        const numer = cx(p, q);
        return choice(r, {
          prompt: `$\\dfrac{${numer}}{${cx(c, d)}}$${josaOnly(`$${numer}$`, "을/를")} $a + bi$ 꼴로 나타내면?`,
          correct: opt(a, b),
          wrong: [opt(a, -b), opt(-a, b), opt(b, a), opt(-a, -b), opt(a + 1, b)],
          hints: [`분모의 켤레복소수 $${cx(c, -d)}$를 분모와 분자에 똑같이 곱해요.`, `분모는 ${J(`(${cx(c, d)})(${cx(c, -d)}) = ${c * c} + ${d * d} = ${den}`, "이/가")} 돼요.`],
          explain: `분모와 분자에 $${cx(c, -d)}$를 곱하면 분모는 $${c * c} + ${d * d} = ${den}$, 분자는 $(${numer})(${cx(c, -d)}) = ${cx(a * den, b * den)}$. ${josa(den, "으로/로")} 나누면 ${J(cx(a, b))}.`,
        });
      },
    },
    {
      id: "sum-of-powers",
      title: "i의 거듭제곱의 합",
      level: 2,
      make: (r) => {
        const n = r.int(5, 70);
        const k = n % 4;
        const vals = ["$0$", "$i$", "$-1 + i$", "$-1$"];
        const left = ["", "i", "i + i^{2} = i - 1", "i + i^{2} + i^{3} = i - 1 - i = -1"][k];
        return pickOne({
          prompt: `$i + i^{2} + i^{3} + \\cdots + i^{${n}}$의 값은?`,
          choices: vals,
          correct: vals[k],
          hints: ["$i + i^{2} + i^{3} + i^{4} = i - 1 - i + 1 = 0$이에요.", "앞에서부터 네 개씩 묶으면 묶음마다 0이에요. 남는 항만 계산해요."],
          explain:
            `네 개씩 묶으면 묶음마다 $i - 1 - i + 1 = 0$이에요. $${n} = 4 \\times ${Math.floor(n / 4)} + ${k}$이므로 ` +
            (k === 0 ? "남는 항이 없어서 답은 $0$이에요." : `마지막 ${k}개 항이 남고, 그 값은 맨 앞의 ${k}개 항과 같아요. 그래서 답은 ${J(left)}.`),
        });
      },
    },
    {
      id: "power-binomial",
      title: "(1 ± i)의 거듭제곱",
      level: 3,
      make: (r) => {
        const n = r.pick([4, 6, 8, 10, 12, 14, 16]);
        const plus = r.bool();
        const k = n / 2;
        const size = 2 ** k;
        const [u, v] = I_POW[(plus ? k : 3 * k) % 4];
        const [re, im] = [u * size, v * size];
        const base = plus ? "1 + i" : "1 - i";
        const sq = plus ? "2i" : "-2i";
        return choice(r, {
          prompt: `${J(`(${base})^{${n}}`, "을/를")} 간단히 하면?`,
          correct: opt(re, im),
          wrong: [opt(-re, -im), opt(im, re), opt(-im, -re), opt(re * size, im * size), opt(size, size)],
          hints: [`먼저 $(${base})^{2}$을 계산해요. 아주 간단해져요.`, `$(${base})^{${n}} = \\{(${base})^{2}\\}^{${k}}$`],
          explain: `$(${base})^{2} = 1 ${plus ? "+" : "-"} 2i + i^{2} = ${sq}$. 그래서 $(${base})^{${n}} = (${sq})^{${k}} = ${paren(plus ? size : (-2) ** k)} \\times i^{${k}}$. 여기서 $i^{${k}} = ${cx(...I_POW[k % 4])}$. 답은 ${J(cx(re, im))}.`,
        });
      },
    },
    {
      id: "real-condition",
      title: "곱이 실수가 될 조건",
      level: 3,
      make: (r) => {
        const x0 = r.nonzero(-5, 5);
        const k = r.nonzero(-3, 3);
        const c = r.pick([-2, -1, 1, 1, 2, 3]);
        const [a, b] = [-k * x0, c * k];
        need(Math.abs(a) <= 12);
        const first = linear([[1, "x"], [c, "i"]]);
        return numeric({
          prompt: `${J(`(${first})(${cx(a, b)})`, "이/가")} 실수가 되도록 하는 실수 $x$의 값을 구하세요.`,
          answer: x0,
          hints: ["먼저 전개해서 $(\\text{실수부분}) + (\\text{허수부분})i$ 꼴로 정리해요.", "실수가 되려면 허수부분이 0이어야 해요."],
          explain: `전개하면 $(${linear([[a, "x"], [-b * c, ""]])}) + (${linear([[b, "x"], [a * c, ""]])})i$. 실수가 되려면 허수부분이 0이어야 하므로 $${linear([[b, "x"], [a * c, ""]])} = 0$에서 ${J(`x = ${num(x0)}`)}.`,
        });
      },
    },
  ],
};
export default set;
