import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, linear, need, num, numeric, paren, reduce, signed, term } from "@/lib/practice";

const FR = " (정수가 아니면 분수로 답하세요.)";
/** 분수(또는 정수) 값 뒤에 조사를 붙인다 */
const fj = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
/** e의 거듭제곱 */
const ePow = (k: number) => (k === 0 ? "1" : k === 1 ? "e" : `e^{${k}}`);

const set: PracticeSet = {
  conceptId: "h3-exp-log-derivative",
  templates: [
    {
      id: "exp-poly-value",
      title: "eˣ이 들어간 함수의 미분계수",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-5, 6);
        const [b, c] = [r.nonzero(-4, 4), r.nonzero(-6, 6)];
        const d = r.int(-5, 5);
        need(a + c !== 0);
        const f = linear([[a, "e^x"], [b, "x^2"], [c, "x"], [d, ""]]);
        const df = linear([[a, "e^x"], [2 * b, "x"], [c, ""]]);
        return numeric({
          prompt: `함수 $f(x) = ${f}$에 대하여 $f'(0)$의 값을 구하세요.`,
          answer: a + c,
          hints: ["$(e^x)' = e^x$예요. 미분해도 모양이 그대로예요.", "$e^0 = 1$이에요."],
          explain: `${josa(`$f'(x) = ${df}$`, "이에요/예요")}. $e^0 = 1$이므로 ${josa(`$f'(0) = ${num(a)} ${signed(c)} = ${a + c}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ln-slope",
      title: "ln x가 들어간 곡선의 접선의 기울기",
      level: 1,
      make: (r) => {
        const k = r.int(2, 6);
        const m = r.nonzero(-4, 5);
        const b = r.nonzero(-5, 5);
        need(m + b !== 0);
        const a = m * k;
        return numeric({
          prompt: `곡선 $y = ${linear([[a, "\\ln x"], [b, "x"]])}$ 위의 $x = ${k}$인 점에서 접선의 기울기를 구하세요.`,
          answer: m + b,
          hints: ["$(\\ln x)' = \\frac{1}{x}$이에요.", `도함수를 구한 다음 ${josa(`$x = ${k}$`, "을/를")} 넣어요.`],
          explain: `${josa(`$y' = ${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{x} ${signed(b)}$`, "이에요/예요")}. ${josa(`$x = ${k}$`, "을/를")} 넣으면 ${josa(`$${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${k}} ${signed(b)} = ${m + b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ax-logax-derivative",
      title: "aˣ과 logₐx의 도함수",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]);
        const c = r.pick([1, 1, 2, 3, 4, 5]);
        const cs = c === 1 ? "" : `${c} \\times `;
        if (r.bool()) {
          return choice(r, {
            prompt: `함수 $y = ${cs}${a}^x$의 도함수는 무엇일까요?`,
            correct: `$${cs}${a}^x \\ln ${a}$`,
            wrong: [`$${c === 1 ? "" : c}x \\times ${a}^{x-1}$`, `$${cs}${a}^x$`, `$\\frac{${cs}${a}^x}{\\ln ${a}}$`, `$${cs}${a}^{x-1} \\ln ${a}$`],
            hints: ["$(a^x)' = a^x \\ln a$예요.", "$x^n$을 미분할 때처럼 지수를 앞으로 내리면 안 돼요. 지수에 $x$가 있는 지수함수예요."],
            explain: `지수함수의 도함수는 $(a^x)' = a^x \\ln a$예요. ${josa(`$a = ${a}$`, "을/를")} 넣으면 ${josa(`$y' = ${cs}${a}^x \\ln ${a}$`, "이에요/예요")}. 지수를 앞으로 내리는 것은 $x^n$의 미분법이라 여기에는 쓸 수 없어요.`,
          });
        }
        return choice(r, {
          prompt: `함수 $y = ${c === 1 ? "" : c}\\log_{${a}} x$의 도함수는 무엇일까요?`,
          correct: `$\\frac{${c}}{x \\ln ${a}}$`,
          wrong: [`$\\frac{${c}}{x}$`, `$\\frac{${c === 1 ? "" : c}\\ln ${a}}{x}$`, `$\\frac{${c}}{${a}x}$`, `$\\frac{${c}}{\\ln ${a}}$`],
          hints: ["$\\log_a x = \\frac{\\ln x}{\\ln a}$로 바꿔 생각해요.", "$(\\log_a x)' = \\frac{1}{x \\ln a}$예요."],
          explain: `$\\log_{${a}} x = \\frac{\\ln x}{\\ln ${a}}$이고, 분모는 $x$가 없는 상수예요. $(\\ln x)' = \\frac{1}{x}$이므로 도함수는 $y' = \\frac{${c}}{x \\ln ${a}}$로 구해져요.`,
        });
      },
    },
    {
      id: "product-exp-zero",
      title: "(일차식) × eˣ의 도함수가 0인 곳",
      level: 2,
      make: (r) => {
        const x0 = r.nonzero(-6, 6);
        const a = r.nonzero(-4, 4);
        const b = -a * x0 - a;
        need(b !== 0);
        const g = linear([[a, "x"], [b, ""]]);
        const dg = linear([[a, "x"], [a + b, ""]]);
        return numeric({
          prompt: `함수 $f(x) = (${g})e^x$에 대하여 $f'(x) = 0$을 만족시키는 $x$의 값을 구하세요.`,
          answer: x0,
          hints: ["곱의 미분법: $\\{g(x)e^x\\}' = g'(x)e^x + g(x)e^x$", "$e^x$은 언제나 양수라서 0이 될 수 없어요. 괄호 안이 0이 되는 $x$를 찾아요."],
          explain: `곱의 미분법으로 $f'(x) = ${term(a, "e^x")} + (${g})e^x = (${dg})e^x$예요. $e^x > 0$이므로 $${dg} = 0$에서 ${josa(`$x = ${x0}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-xlnx",
      title: "x ln x 꼴의 미분계수",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-4, 5);
        const b = r.nonzero(-6, 6);
        const j = r.int(0, 2);
        const pt = ["1", "e", "e^2"][j];
        const ans = a * j + a + b;
        need(ans !== 0);
        const f = linear([[a, "x \\ln x"], [b, "x"]]);
        return numeric({
          prompt: `함수 $f(x) = ${f}$에 대하여 $f'(${pt})$의 값을 구하세요.`,
          answer: ans,
          hints: ["$(x \\ln x)' = 1 \\times \\ln x + x \\times \\frac{1}{x} = \\ln x + 1$이에요.", `${josa(`$\\ln ${pt} = ${j}$`, "이에요/예요")}.`],
          explain: `곱의 미분법으로 $(x \\ln x)' = \\ln x + 1$이니 ${josa(`$f'(x) = ${linear([[a, "(\\ln x + 1)"], [b, ""]])}$`, "이에요/예요")}. $\\ln ${pt} = ${j}$이므로 ${josa(`$f'(${pt}) = ${paren(a)} \\times ${j + 1} ${signed(b)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "limit-e-ln",
      title: "e와 ln의 극한",
      level: 2,
      make: (r) => {
        const [a, b] = [r.int(1, 9), r.int(1, 9)];
        need(a !== b);
        const kind = r.int(0, 3);
        const [ax, bx] = [term(a, "x"), term(b, "x")];
        const top = kind === 0 || kind === 2 ? `\\ln(1 + ${ax})` : `e^{${ax}} - 1`;
        const bot = kind <= 1 ? bx : kind === 2 ? `e^{${bx}} - 1` : `\\ln(1 + ${bx})`;
        const topUnit = kind === 0 || kind === 2 ? `\\frac{\\ln(1 + ${ax})}{${ax}}` : `\\frac{e^{${ax}} - 1}{${ax}}`;
        const botUnit = kind === 2 ? `\\frac{e^{${bx}} - 1}{${bx}}` : `\\frac{\\ln(1 + ${bx})}{${bx}}`;
        return numeric({
          prompt: `다음 극한값을 구하세요.${FR}\n\n$$\\lim_{x \\to 0} \\frac{${top}}{${bot}}$$`,
          answer: a / b,
          hints: ["$\\lim_{t \\to 0} \\frac{\\ln(1 + t)}{t} = 1$, $\\lim_{t \\to 0} \\frac{e^t - 1}{t} = 1$을 써요.", `분자 아래에 ${josa(`$${ax}$`, "이/가")} 오도록 식을 맞춰요.`],
          explain:
            (kind <= 1
              ? `식을 $${topUnit} \\times \\frac{${ax}}{${bx}}$로 고쳐 쓰면 앞부분은 1에 수렴해요. `
              : `식을 $${topUnit} \\times \\frac{${bx}}{${bot}} \\times \\frac{${ax}}{${bx}}$로 고쳐 쓰면 앞의 두 부분은 모두 1에 수렴해요($${botUnit}$의 극한값이 1이니 그 역수도 1에 수렴해요). `) + `그래서 극한값은 ${fj(a, b, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "e-definition",
      title: "e의 정의를 이용한 극한",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const c = r.int(1, 3);
        need(Math.abs(a) * c !== 1);
        const ax = term(Math.abs(a), "x");
        const k = a * c;
        const wrongs = [a + c, a, c, -k, k + 1, k - 1].filter((v) => v !== k);
        return choice(r, {
          prompt: `다음 극한값은 무엇일까요?\n\n$$\\lim_{x \\to 0} \\left(1 ${a > 0 ? "+" : "-"} ${ax}\\right)^{\\frac{${c}}{x}}$$`,
          correct: `$${ePow(k)}$`,
          wrong: wrongs.map((v) => `$${ePow(v)}$`),
          hints: ["$\\lim_{t \\to 0} (1 + t)^{\\frac{1}{t}} = e$를 써요.", `$t = ${term(a, "x")}$로 놓으면 지수 $\\frac{${c}}{x}$는 $t$로 어떻게 쓸 수 있을까요?`],
          explain: `$t = ${term(a, "x")}$로 놓으면 $x \\to 0$일 때 $t \\to 0$이고, $\\frac{${c}}{x} = \\frac{${k}}{t}$예요. 그래서 식은 $\\left\\{(1 + t)^{\\frac{1}{t}}\\right\\}^{${k}}$이 되고 극한값은 $${ePow(k)}$${k === 1 ? "예요" : "이에요"}.`,
        });
      },
    },
    {
      id: "tangent-intercept",
      title: "접선이 축과 만나는 곳",
      level: 3,
      make: (r) => {
        const c = r.pick([1, 1, 2, 3]);
        if (r.bool()) {
          const a = r.pick([-5, -4, -3, -2, -1, 0, 2, 3, 4, 5, 6, 7]);
          const y0 = a === 0 ? String(c) : `${c === 1 ? "" : c}${ePow(a)}`;
          const line = a === 0 ? `y = ${term(c, "x")} + ${c}` : `y = ${y0}(x ${signed(-a)}) + ${y0}`;
          return numeric({
            prompt: `곡선 $y = ${term(c, "e^x")}$ 위의 점 $(${a}, ${y0})$에서 그은 접선이 $x$축과 만나는 점의 $x$좌표를 구하세요.`,
            answer: a - 1,
            hints: [`$y' = ${term(c, "e^x")}$이라서 접선의 기울기는 그 점의 높이와 같아요.`, "접선의 방정식에 $y = 0$을 넣어요."],
            explain: `$y' = ${term(c, "e^x")}$이므로 이 점에서 접선의 기울기는 높이와 같은 $${y0}$이고, 접선은 $${line}$${a === 0 ? josaOnly(c, "이에요/예요") : "이에요"}. $y = 0$을 넣으면 ${a === 0 ? "" : `$x ${signed(-a)} = -1$이므로 `}${josa(`$x = ${a - 1}$`, "이에요/예요")}. 높이와 기울기가 같아서 밑변이 늘 1이에요.`,
          });
        }
        const k = r.pick([-4, -3, -2, -1, 0, 2, 3, 4, 5, 6]);
        const x0 = ePow(k);
        const slope = k === 0 ? "" : `\\frac{${c}}{${x0}}`;
        const line = k === 0 ? `y = ${term(c, "(x - 1)")}` : `y = ${slope}(x - ${x0}) ${signed(c * k)}`;
        return numeric({
          prompt: `곡선 $y = ${term(c, "\\ln x")}$ 위의 점 $(${x0}, ${c * k})$에서 그은 접선의 $y$절편을 구하세요.`,
          answer: c * (k - 1),
          hints: [`$y' = \\frac{${c}}{x}$에 $x = ${x0}$을 넣어 접선의 기울기를 구해요.`, "접선의 방정식에 $x = 0$을 넣어요."],
          explain: `$y' = \\frac{${c}}{x}$이므로 접선은 ${josa(`$${line}$`, "이에요/예요")}. $x = 0$을 넣으면 ${josa(`$y = -${c} ${signed(c * k)} = ${c * (k - 1)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-a-from-slope",
      title: "미분계수로 상수 정하기",
      level: 3,
      make: (r) => {
        const k = r.int(2, 5);
        const j = r.nonzero(-4, 5);
        const b = r.pick([1, 1, 2, 3]);
        const a = k * j;
        const m = j + 2 * b * k;
        const bx2 = term(b, "x^2");
        return numeric({
          prompt: `함수 $f(x) = a\\ln x + ${bx2}$에 대하여 $f'(${k}) = ${num(m)}$일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`$f'(x) = \\frac{a}{x} + ${term(2 * b, "x")}$예요.`, `${josa(`$x = ${k}$`, "을/를")} 넣어 $a$에 대한 방정식을 만들어요.`],
          explain: `$f'(x) = \\frac{a}{x} + ${term(2 * b, "x")}$이므로 $f'(${k}) = \\frac{a}{${k}} + ${2 * b * k} = ${num(m)}$${josaOnly(m, "이에요/예요")}. $\\frac{a}{${k}} = ${num(j)}$에서 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
