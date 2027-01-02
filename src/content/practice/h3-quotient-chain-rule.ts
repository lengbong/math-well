import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, poly, signed, term } from "@/lib/practice";

const xp = (e: number) => (e === 1 ? "x" : `x^{${e}}`);
const sfrac = (n: number, den: string) => `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${den}}`;

const set: PracticeSet = {
  conceptId: "h3-quotient-chain-rule",
  templates: [
    {
      id: "chain-linear-power",
      title: "(ax + b)ⁿ의 미분계수",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const k = r.int(-2, 3);
        const s = r.pick([-2, -1, 1, 2, 3]);
        const b = s - a * k;
        const n = r.int(2, 5);
        need(b !== 0);
        const g = linear([[a, "x"], [b, ""]]);
        const ans = n * a * s ** (n - 1);
        return numeric({
          prompt: `함수 $f(x) = (${g})^{${n}}$에 대하여 $f'(${k})$의 값을 구하세요.`,
          answer: ans,
          hints: ["겉미분 × 속미분이에요. 괄호 안을 한 덩어리로 보고 미분한 다음, 괄호 안을 미분한 것을 곱해요.", `속 함수 $${g}$의 도함수는 ${josa(`$${a}$`, "이에요/예요")}.`],
          explain: `$f'(x) = ${n}(${g})${n === 2 ? "" : `^{${n - 1}}`} \\times ${paren(a)}$예요. ${josa(`$x = ${k}$`, "을/를")} 넣으면 괄호 안이 $${s}$이므로 ${josa(`$f'(${k}) = ${n} \\times ${paren(s)}${n === 2 ? "" : `^{${n - 1}}`} \\times ${paren(a)} = ${ans}$`, "이에요/예요")}.`.replace(`\\times ${paren(a)}$예요`, `\\times ${paren(a)}$${"013678".includes(String(Math.abs(a))) ? "이에요" : "예요"}`),
        });
      },
    },
    {
      id: "negative-power",
      title: "1/xⁿ 꼴의 도함수",
      level: 1,
      make: (r) => {
        const n = r.int(2, 7);
        const c = r.int(1, 6);
        return choice(r, {
          prompt: `함수 $y = \\frac{${c}}{${xp(n)}}$의 도함수는 무엇일까요?`,
          correct: `$${sfrac(-c * n, xp(n + 1))}$`,
          wrong: [`$${sfrac(c * n, xp(n + 1))}$`, `$${sfrac(-c * n, xp(n - 1))}$`, `$\\frac{${c}}{${n}${xp(n - 1)}}$`, `$${sfrac(-c, xp(n + 1))}$`, `$${sfrac(c * n, xp(n - 1))}$`],
          hints: [`$\\frac{1}{${xp(n)}} = x^{-${n}}$으로 보면 $(x^n)' = nx^{n-1}$을 그대로 쓸 수 있어요.`, `지수 $-${n}$에서 1을 빼면 $-${n + 1}$이에요. 지수의 절댓값은 커져요.`],
          explain: `$y = ${c === 1 ? "" : c}x^{-${n}}$이므로 $y' = ${c === 1 ? "" : `${c} \\times `}(-${n})x^{-${n + 1}} = ${sfrac(-c * n, xp(n + 1))}$이에요. 부호가 음수가 되고 분모의 지수는 1 커져요.`,
        });
      },
    },
    {
      id: "quotient-linear",
      title: "일차식 ÷ 일차식의 미분계수",
      level: 1,
      make: (r) => {
        const c = r.nonzero(-3, 3);
        const k = r.int(-2, 2);
        const e = r.pick([1, -1]);
        const d = e - c * k;
        const [a, b] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const ans = a * d - b * c;
        need(d !== 0 && ans !== 0);
        const u = linear([[a, "x"], [b, ""]]);
        const v = linear([[c, "x"], [d, ""]]);
        return numeric({
          prompt: `함수 $f(x) = \\frac{${u}}{${v}}$에 대하여 $f'(${k})$의 값을 구하세요.`,
          answer: ans,
          hints: ["몫의 미분법: $\\left\\{\\frac{g(x)}{h(x)}\\right\\}' = \\frac{g'(x)h(x) - g(x)h'(x)}{\\{h(x)\\}^2}$", "분자는 (분자의 미분) × (분모) − (분자) × (분모의 미분) 순서예요."],
          explain: `몫의 미분법으로 $f'(x) = \\frac{${term(a, `(${v})`)} - (${u}) \\times ${paren(c)}}{(${v})^2} = \\frac{${ans}}{(${v})^2}$이에요. ${josa(`$x = ${k}$`, "을/를")} 넣으면 분모가 $${paren(e)}^2 = 1$이므로 ${josa(`$f'(${k}) = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "chain-expression",
      title: "합성함수의 도함수",
      level: 2,
      make: (r) => {
        const p = r.pick([1, 1, 2, 3]);
        const q = r.nonzero(-5, 5);
        const s = r.nonzero(-6, 6);
        const n = r.int(3, 6);
        const g = poly([p, q, s]).replace("x^{2}", "x^2");
        const dg = poly([2 * p, q]);
        return choice(r, {
          prompt: `함수 $y = (${g})^{${n}}$의 도함수는 무엇일까요?`,
          correct: `$${n}(${g})^{${n - 1}}(${dg})$`,
          wrong: [`$${n}(${g})^{${n - 1}}$`, `$${n}(${dg})^{${n - 1}}$`, `$(${g})^{${n - 1}}(${dg})$`, `$${n}(${g})^{${n}}(${dg})$`],
          hints: [`${josa(`$u = ${g}$`, "으로/로")} 놓으면 $y = u^{${n}}$이에요.`, "$\\frac{dy}{dx} = \\frac{dy}{du} \\times \\frac{du}{dx}$, 곧 겉미분 × 속미분이에요."],
          explain: `${josa(`$u = ${g}$`, "으로/로")} 놓으면 $\\frac{dy}{du} = ${n}u^{${n - 1}}$, $\\frac{du}{dx} = ${dg}$${"013678".includes(String(Math.abs(q)).slice(-1)) ? "이에요" : "예요"}. 둘을 곱하면 $y' = ${n}(${g})^{${n - 1}}(${dg})$로, 속 함수의 도함수를 빠뜨리지 않아야 해요.`,
        });
      },
    },
    {
      id: "chain-table",
      title: "함숫값으로 합성함수 미분하기",
      level: 2,
      make: (r) => {
        const [a, b] = r.sample([-3, -2, -1, 1, 2, 3, 4, 5], 2);
        const [p, q, s] = [r.nonzero(-5, 6), r.nonzero(-5, 6), r.nonzero(-5, 6)];
        need(s !== q && Math.abs(p) !== 1 && p * q !== p * s);
        const facts = r.shuffle([`g(${a}) = ${b}`, `g'(${a}) = ${p}`, `f'(${a}) = ${s}`, `f'(${b}) = ${q}`]);
        return numeric({
          prompt: `미분가능한 두 함수 $f(x)$, $g(x)$에 대하여 ${facts.map((t) => `$${t}$`).join(", ")}${"013678".includes(facts[3].slice(-1)) ? "이에요" : "예요"}. $h(x) = f(g(x))$일 때, $h'(${a})$의 값을 구하세요.`,
          answer: p * q,
          hints: ["$h'(x) = f'(g(x)) \\times g'(x)$예요.", `$f'$에는 $${a}$가 아니라 $g(${a})$의 값을 넣어야 해요.`.replace(`$${a}$가`, josa(`$${a}$`, "이/가"))],
          explain: `$h'(${a}) = f'(g(${a})) \\times g'(${a})$예요. $g(${a}) = ${b}$이므로 ${josa(`$h'(${a}) = f'(${b}) \\times g'(${a}) = ${paren(q)} \\times ${paren(p)} = ${p * q}$`, "이에요/예요")}. $f'(${a})$의 값은 쓰이지 않아요.`,
        });
      },
    },
    {
      id: "quotient-zero",
      title: "분수 함수의 도함수가 0인 곳",
      level: 2,
      make: (r) => {
        const p = -r.int(1, 7);
        const q = r.int(1, 7);
        need((p + q) % 2 === 0);
        const b = -(p + q) / 2;
        const c = -p * q;
        const u = linear([[1, "x"], [b, ""]]);
        const v = poly([1, 0, c]).replace("x^{2}", "x^2");
        const top = poly([-1, -2 * b, c]).replace("x^{2}", "x^2");
        return numeric({
          prompt: `함수 $f(x) = \\frac{${u}}{${v}}$에 대하여 $f'(x) = 0$을 만족시키는 양수 $x$의 값을 구하세요.`,
          answer: q,
          hints: ["몫의 미분법을 쓰면 분모는 제곱이라 늘 양수예요. 분자가 0이 되는 $x$를 찾아요.", `분자는 $1 \\times (${v}) - (${u}) \\times 2x$예요.`],
          explain: `몫의 미분법으로 $f'(x) = \\frac{(${v}) - ${b === 0 ? "x" : `(${u})`} \\times 2x}{(${v})^2} = \\frac{${top}}{(${v})^2}$이에요. 분자가 0이려면 $${poly([1, 2 * b, -c]).replace("x^{2}", "x^2")} = 0$, 곧 $(x ${signed(-p)})(x ${signed(-q)}) = 0$이에요. 양수인 해는 ${josa(`$x = ${q}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "reciprocal-chain",
      title: "1/(ax + b)ⁿ 꼴의 도함수",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5, -2, -3]);
        const b = r.nonzero(-6, 6);
        const n = r.int(1, 4);
        const c = r.int(1, 4);
        const g = linear([[a, "x"], [b, ""]]);
        const den = (e: number) => (e === 1 ? g : `(${g})^{${e}}`);
        const K = -c * n * a;
        return choice(r, {
          prompt: `함수 $y = \\frac{${c}}{${den(n)}}$의 도함수는 무엇일까요?`,
          correct: `$${sfrac(K, den(n + 1))}$`,
          wrong: [`$${sfrac(-c * n, den(n + 1))}$`, `$${sfrac(-K, den(n + 1))}$`, `$${sfrac(K, den(n))}$`, `$${sfrac(c * n, den(n + 1))}$`, `$${sfrac(c * a, den(n + 1))}$`],
          hints: [`$y = ${c === 1 ? "" : c}(${g})^{-${n}}$으로 보고 겉미분 × 속미분을 해요.`, `속 함수 $${g}$를 미분한 $${a}$를 곱하는 것을 잊지 않아요.`.replace(`$${g}$를`, josa(`$${g}$`, "을/를")).replace(`$${a}$를`, josa(`$${a}$`, "을/를"))],
          explain: `$y = ${c === 1 ? "" : c}(${g})^{-${n}}$이므로 $y' = ${c === 1 ? "" : `${c} \\times `}(-${n})(${g})^{-${n + 1}} \\times ${paren(a)} = ${sfrac(K, den(n + 1))}$이에요. 겉을 미분한 다음 속 함수의 도함수 $${a}$를 곱했어요.`.replace(`$${a}$를`, josa(`$${a}$`, "을/를")),
        });
      },
    },
    {
      id: "quotient-with-chain",
      title: "몫 안에 합성함수",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-3, 4);
        const k = r.pick([1, -1]);
        const s = r.pick([-2, -1, 1, 2, 3]);
        const b = s - a * k;
        const n = r.pick([2, 3]);
        need(b !== 0);
        const g = linear([[a, "x"], [b, ""]]);
        const ans = n * a * s ** (n - 1) * k - s ** n;
        need(ans !== 0);
        return numeric({
          prompt: `함수 $f(x) = \\frac{(${g})^{${n}}}{x}$에 대하여 $f'(${k})$의 값을 구하세요.`,
          answer: ans,
          hints: ["먼저 몫의 미분법의 틀을 쓰고, 분자를 미분할 때 합성함수의 미분법을 써요.", `분자의 도함수는 $${n}(${g})${n === 2 ? "" : `^{${n - 1}}`} \\times ${paren(a)}$예요.`.replace(/\$예요\.$/, `$${"013678".includes(String(Math.abs(a))) ? "이에요" : "예요"}.`)],
          explain: `$f'(x) = \\frac{${n * a}(${g})${n === 2 ? "" : `^{${n - 1}}`} \\times x - (${g})^{${n}}}{x^2}$이에요. ${josa(`$x = ${k}$`, "을/를")} 넣으면 괄호 안이 $${s}$이고 분모는 1이므로 ${josa(`$f'(${k}) = ${paren(n * a)} \\times ${paren(s ** (n - 1))} \\times ${paren(k)} - ${paren(s ** n)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "chain-reverse",
      title: "미분계수로 상수 정하기",
      level: 3,
      make: (r) => {
        const k = r.pick([1, 2, 3, -1, -2]);
        const a = r.nonzero(-6, 9);
        const inner = k * k + a;
        need(inner !== 0);
        const M = 4 * k * inner;
        return numeric({
          prompt: `함수 $f(x) = (x^2 + a)^2$에 대하여 $f'(${k}) = ${num(M)}$일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: ["겉미분 × 속미분으로 $f'(x)$를 $a$가 들어간 식으로 구해요.", "$f'(x) = 2(x^2 + a) \\times 2x$예요."],
          explain: `$f'(x) = 2(x^2 + a) \\times 2x = 4x(x^2 + a)$예요. $f'(${k}) = ${4 * k}(${k * k} + a) = ${num(M)}$에서 $${k * k} + a = ${inner}$이므로 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
