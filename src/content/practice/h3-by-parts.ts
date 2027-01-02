import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, linear, need, num, numeric, paren, poly, reduce, signed, term } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
/** 분수(또는 정수) 값 뒤에 조사 붙이기. 분수는 분자로 읽는다 */
const FJ = (lhs: string, n: number, d: number, pair: `${string}/${string}`) => {
  const [a, b] = reduce(n, d);
  return b === 1 ? J(`${lhs}${a}`, pair) : `$${lhs}${frac(a, b)}$${josaOnly(Math.abs(a), pair)}`;
};
/** 분수 계수 × 식. 계수 1은 숨긴다 */
const cf = (n: number, d: number, body: string) => {
  const [a, b] = reduce(n, d);
  return b === 1 ? term(a, body) : `${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${b}}${body}`;
};
const ePow = (n: number) => (n === 0 ? "1" : n === 1 ? "e" : `e^{${n}}`);
/** (일차식) × 뒤의 식. 상수항이 없으면 괄호를 뺀다 */
const lin = (a: number, b: number, tail: string) => (b === 0 ? `${term(a, "x")}${tail}` : a === 0 ? term(b, tail) : `(${linear([[a, "x"], [b, ""]])})${tail}`);
/** (pn/pd)π + c */
const piExpr = (pn: number, pd: number, c: number) => (pn === 0 ? num(c) : `${cf(pn, pd, "\\pi")} ${signed(c)}`.trim());
const FRAC_NOTE = "(정수가 아니면 분수로 답하세요.)";

const set: PracticeSet = {
  conceptId: "h3-by-parts",
  templates: [
    {
      id: "remaining-integral",
      title: "남은 적분 찾기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(-5, 5);
        const kind = r.pick(["exp", "cos", "sin"] as const);
        const f = linear([[a, "x"], [b, ""]]);
        const t = {
          exp: { gp: "e^{x}", g: "e^{x}", fg: lin(a, b, "e^{x}"), box: term(a, "e^{x}"), wrong: [lin(a, b, "e^{x}"), "e^{x}", term(a, "xe^{x}"), `${a}`] },
          cos: { gp: "\\cos x", g: "\\sin x", fg: lin(a, b, "\\sin x"), box: term(a, "\\sin x"), wrong: [term(-a, "\\sin x"), term(a, "\\cos x"), lin(a, b, "\\sin x"), lin(a, b, "\\cos x")] },
          sin: { gp: "\\sin x", g: "-\\cos x", fg: `-${lin(a, b, "\\cos x")}`, box: term(-a, "\\cos x"), wrong: [term(a, "\\cos x"), term(-a, "\\sin x"), term(a, "\\sin x"), `-${lin(a, b, "\\cos x")}`] },
        }[kind];
        return choice(r, {
          prompt: `$\\int ${lin(a, b, t.gp)}\\,dx$에서 $f(x) = ${f}$, $g'(x) = ${t.gp}$로 놓으면 $${t.fg} - \\int \\square\\,dx$가 돼요. $\\square$에 알맞은 식은 무엇일까요?`,
          correct: `$${t.box}$`,
          wrong: t.wrong.map((w) => `$${w}$`),
          hints: ["부분적분법: $\\int f(x)g'(x)\\,dx = f(x)g(x) - \\int f'(x)g(x)\\,dx$", `$f'(x) = ${a}$, $g(x) = ${t.g}$예요.`],
          explain: `$f'(x) = ${a}$, $g(x) = ${t.g}$이니 남은 적분의 식은 $f'(x)g(x) = ${t.box}$예요. $x$가 미분되어 사라져서 처음보다 쉬운 적분이 남아요.`,
        });
      },
    },
    {
      id: "poly-exp-indef",
      title: "(일차식) × eˣ의 부정적분",
      level: 1,
      make: (r) => {
        const a = r.int(1, 4);
        const b = r.int(-5, 5);
        need(b !== a);
        const E = "e^{x}";
        return choice(r, {
          prompt: `부정적분 $\\int ${lin(a, b, E)}\\,dx$는 무엇일까요?`,
          correct: `$${lin(a, b - a, E)} + C$`,
          wrong: [`$${lin(a, b + a, E)} + C$`, `$${lin(a, b, E)} + C$`, `$${term(a, E)} + C$`, `$${lin(a, a - b, E)} + C$`, `$${lin(a, b - 1, E)} + C$`],
          hints: [`$f(x) = ${linear([[a, "x"], [b, ""]])}$, $g'(x) = e^{x}$으로 놓아요.`, `$${lin(a, b, E)} - \\int ${term(a, E)}\\,dx$를 계산해요.`],
          explain: `$f = ${linear([[a, "x"], [b, ""]])}$, $g' = e^{x}$이면 $f' = ${a}$, $g = e^{x}$예요. $${lin(a, b, E)} - \\int ${term(a, E)}\\,dx = ${lin(a, b, E)} - ${term(a, E)} + C = ${lin(a, b - a, E)} + C$예요.`,
        });
      },
    },
    {
      id: "x-trig-indef",
      title: "x × 삼각함수의 부정적분",
      level: 1,
      make: (r) => {
        const k = r.int(1, 7);
        const isCos = r.bool();
        const xs = "x\\sin x";
        const xc = "x\\cos x";
        const correct = isCos ? linear([[k, xs], [k, "\\cos x"]]) : linear([[-k, xc], [k, "\\sin x"]]);
        const wrong = isCos
          ? [linear([[k, xs], [-k, "\\cos x"]]), linear([[-k, xs], [k, "\\cos x"]]), linear([[k, xc], [-k, "\\sin x"]]), cf(k, 2, "x^{2}\\sin x")]
          : [linear([[k, xc], [-k, "\\sin x"]]), linear([[-k, xc], [-k, "\\sin x"]]), linear([[k, xs], [k, "\\cos x"]]), cf(-k, 2, "x^{2}\\cos x")];
        const trig = isCos ? "\\cos x" : "\\sin x";
        return choice(r, {
          prompt: `부정적분 $\\int ${term(k, "x")}${trig}\\,dx$는 무엇일까요?`,
          correct: `$${correct} + C$`,
          wrong: wrong.map((w) => `$${w} + C$`),
          hints: [`$f(x) = ${term(k, "x")}$, $g'(x) = ${trig}$로 놓아요.`, isCos ? "$g(x) = \\sin x$예요. 남은 적분은 $\\int \\sin x\\,dx = -\\cos x + C$예요." : "$g(x) = -\\cos x$예요. 부호를 조심해요."],
          explain: isCos
            ? `$f = ${term(k, "x")}$, $g' = \\cos x$이면 $f' = ${k}$, $g = \\sin x$예요. $${term(k, xs)} - \\int ${term(k, "\\sin x")}\\,dx = ${correct} + C$예요. 미분하면 $${term(k, xc)}$로 되돌아와요.`
            : `$f = ${term(k, "x")}$, $g' = \\sin x$이면 $f' = ${k}$, $g = -\\cos x$예요. $${term(-k, xc)} + \\int ${term(k, "\\cos x")}\\,dx = ${correct} + C$예요. 미분하면 $${term(k, xs)}$로 되돌아와요.`,
        });
      },
    },
    {
      id: "ln-indef",
      title: "ln x가 든 부정적분",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const n = r.int(0, 3);
        need(!(k === 1 && n === 0));
        const xp = n === 0 ? "x" : `x^{${n + 1}}`;
        const xn = n === 0 ? "" : n === 1 ? "x" : `x^{${n}}`;
        const first = cf(k, n + 1, `${xp}\\ln x`);
        const correct = `${first} - ${cf(k, (n + 1) ** 2, xp)}`;
        return choice(r, {
          prompt: `$x > 0$일 때, 부정적분 $\\int ${term(k, `${xn}\\ln x`)}\\,dx$는 무엇일까요?`,
          correct: `$${correct} + C$`,
          wrong: [`$${first} + ${cf(k, (n + 1) ** 2, xp)} + C$`, `$${first} + C$`, `$${first} - ${cf(k, n + 1, xp)} + C$`, `$${term(k, `${xp}\\ln x`)} - ${term(k, xp)} + C$`, `$\\frac{${k}}{x} + C$`],
          hints: ["$\\ln x$를 미분할 쪽 $f$로, 나머지를 적분할 쪽 $g'$으로 놓아요.", `$f' = \\frac{1}{x}$, ${J(`g = ${cf(k, n + 1, xp)}`, "이에요/예요")}. 곱하면 $x$가 약분돼요.`],
          explain: `$f = \\ln x$, $g' = ${term(k, xn)}$이면 $f' = \\frac{1}{x}$, ${J(`g = ${cf(k, n + 1, xp)}`, "이에요/예요")}. $${first} - \\int ${cf(k, n + 1, xn)}\\,dx = ${correct} + C$예요.`,
        });
      },
    },
    {
      id: "poly-exp-definite",
      title: "(일차식) × eˣ의 정적분",
      level: 2,
      make: (r) => {
        const a = r.int(1, 4);
        const b = r.int(-4, 5);
        const n = r.pick([1, 2, 3]);
        const top = a * n + b - a;
        need(top !== 0 && b !== 0);
        const fmt = (ce: number, c0: number) => `$${`${term(ce, ePow(n))} ${signed(c0)}`.trim()}$`;
        const E = "e^{x}";
        const cands: [number, number][] = [
          [a * n + b, -b],
          [top, b - a],
          [a * n + b + a, -(b + a)],
          [top, 0],
          [a * n + b, 0],
        ];
        return choice(r, {
          prompt: `정적분 $\\int_{0}^{${n}} ${lin(a, b, E)}\\,dx$의 값은 무엇일까요?`,
          correct: fmt(top, -(b - a)),
          wrong: cands.filter(([ce]) => ce !== 0).map(([ce, c0]) => fmt(ce, c0)),
          hints: [`부정적분은 $${lin(a, b, E)} - ${term(a, E)} = ${lin(a, b - a, E)}$예요.`, "위끝과 아래끝을 넣어 빼요. $e^{0} = 1$이에요."],
          explain: `부분적분법으로 부정적분은 ${J(lin(a, b - a, E), "이에요/예요")}. ${josa(`$x = ${n}$`, "을/를")} 넣으면 $${term(top, ePow(n))}$, $x = 0$을 넣으면 $${num(b - a)}$이니 값은 ${J(`${term(top, ePow(n))} ${signed(-(b - a))}`.trim(), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "x-trig-definite",
      title: "x × 삼각함수의 정적분",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const kind = r.pick(["A", "B", "C", "D"] as const);
        const t = {
          A: { up: "\\frac{\\pi}{2}", trig: "\\cos x", ans: piExpr(k, 2, -k), F: linear([[k, "x\\sin x"], [k, "\\cos x"]]), hi: piExpr(k, 2, 0), lo: num(k) },
          B: { up: "\\pi", trig: "\\sin x", ans: piExpr(k, 1, 0), F: linear([[-k, "x\\cos x"], [k, "\\sin x"]]), hi: piExpr(k, 1, 0), lo: "0" },
          C: { up: "\\frac{\\pi}{2}", trig: "\\sin x", ans: piExpr(0, 1, k), F: linear([[-k, "x\\cos x"], [k, "\\sin x"]]), hi: num(k), lo: "0" },
          D: { up: "\\pi", trig: "\\cos x", ans: piExpr(0, 1, -2 * k), F: linear([[k, "x\\sin x"], [k, "\\cos x"]]), hi: num(-k), lo: num(k) },
        }[kind];
        const pool = [piExpr(k, 2, k), piExpr(k, 2, 0), piExpr(k, 2, -k), piExpr(k, 1, 0), piExpr(-k, 1, 0), piExpr(0, 1, k), piExpr(0, 1, -2 * k), piExpr(0, 1, 2 * k), piExpr(0, 1, -k)];
        return choice(r, {
          prompt: `정적분 $\\int_{0}^{${t.up}} ${term(k, "x")}${t.trig}\\,dx$의 값은 무엇일까요?`,
          correct: `$${t.ans}$`,
          wrong: r.shuffle(pool).map((w) => `$${w}$`),
          hints: [`$f(x) = ${term(k, "x")}$, $g'(x) = ${t.trig}$로 놓고 부정적분부터 구해요.`, "정적분에서는 $f(x)g(x)$ 부분에도 끝값을 넣어요."],
          explain: `부분적분법으로 부정적분은 ${J(t.F, "이에요/예요")}. ${josa(`$x = ${t.up}$`, "을/를")} 넣으면 $${t.hi}$, $x = 0$을 넣으면 $${t.lo}$이니 값은 ${J(t.ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rect-minus",
      title: "식 없이 사각형으로",
      level: 2,
      make: (r) => {
        const p = r.int(0, 2);
        const q = r.int(p + 1, 4);
        const [fp, fq, gp, gq] = [r.int(-2, 3), r.nonzero(-4, 5), r.int(-3, 4), r.nonzero(-4, 5)];
        const A = r.nonzero(-6, 9);
        const ans = fq * gq - fp * gp - A;
        need(ans !== 0 && fp !== fq);
        return numeric({
          prompt: `미분 가능한 두 함수 $f(x)$, $g(x)$에 대하여 $f(${p}) = ${fp}$, $f(${q}) = ${fq}$, $g(${p}) = ${gp}$, $g(${q}) = ${gq}$이고 ${J(`\\int_{${p}}^{${q}} f'(x)g(x)\\,dx = ${A}`, "이에요/예요")}. $\\int_{${p}}^{${q}} f(x)g'(x)\\,dx$의 값을 구하세요. (단, $f'$, $g'$은 연속)`,
          answer: ans,
          hints: [`$\\int_{${p}}^{${q}} f(x)g'(x)\\,dx = \\Big[f(x)g(x)\\Big]_{${p}}^{${q}} - \\int_{${p}}^{${q}} f'(x)g(x)\\,dx$`, `$\\Big[f(x)g(x)\\Big]_{${p}}^{${q}} = f(${q})g(${q}) - f(${p})g(${p})$를 먼저 계산해요.`],
          explain: `${J(`\\Big[f(x)g(x)\\Big]_{${p}}^{${q}} = ${paren(fq)} \\times ${paren(gq)} - ${paren(fp)} \\times ${paren(gp)} = ${num(fq * gq - fp * gp)}`, "이에요/예요")}. 여기서 $${num(A)}$${josaOnly(A, "을/를")} 빼면 ${J(`${num(fq * gq - fp * gp)} - ${paren(A)} = ${num(ans)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "poly-exp-ax",
      title: "x × eᵃˣ의 부정적분",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3, 4, -2, -3]);
        const k = r.int(1, 6);
        const E = `e^{${term(a, "x")}}`;
        const top = k * (a - 1);
        return numeric({
          prompt: `$\\int ${term(k, "x")}${E}\\,dx = (ax + b)${E} + C$일 때, 상수 $a$, $b$에 대하여 $a + b$의 값을 구하세요. ${FRAC_NOTE}`,
          answer: top / (a * a),
          hints: [`$f(x) = ${term(k, "x")}$, $g'(x) = ${E}$으로 놓으면 $g(x) = ${cf(1, a, E)}$이에요.`, `남은 적분 $\\int ${cf(k, a, E)}\\,dx$에서 $${E}$을 한 번 더 적분해요.`],
          explain: `$g = ${cf(1, a, E)}$이니 $\\int ${term(k, "x")}${E}\\,dx = ${cf(k, a, `x${E}`)} - \\int ${a < 0 ? `\\left(${cf(k, a, E)}\\right)` : cf(k, a, E)}\\,dx = ${cf(k, a, `x${E}`)} ${-k / (a * a) < 0 ? "-" : "+"} ${cf(k, a * a, E)} + C$예요. $a = ${frac(k, a)}$, $b = ${frac(-k, a * a)}$이니 ${FJ("a + b = ", top, a * a, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quad-exp",
      title: "두 번 나누기",
      level: 3,
      make: (r) => {
        const a = r.int(1, 3);
        const b = r.int(-4, 4);
        const c = r.int(-3, 4);
        const p = a + c;
        const q = -(c - b + 2 * a);
        need(p !== 0 && q !== 0 && p + q !== 0 && [b, c].filter((x) => x === 0).length <= 1);
        const f = poly([a, b, c]);
        const F = poly([a, b - 2 * a, c - b + 2 * a]);
        return numeric({
          prompt: `$\\int_{0}^{1} (${f})e^{x}\\,dx = pe + q$일 때, 유리수 $p$, $q$에 대하여 $p + q$의 값을 구하세요.`,
          answer: p + q,
          hints: ["부분적분법을 두 번 써요. 다항식을 미분할 쪽으로 놓으면 차수가 하나씩 내려가요.", `부정적분은 $(${F})e^{x}$ 꼴이에요. 미분해서 확인한 뒤 끝값을 넣어요.`],
          explain: `부분적분법을 두 번 쓰면 부정적분은 $(${F})e^{x}$이에요(미분하면 $(${f})e^{x}$). $x = 1$을 넣으면 $${term(p, "e")}$, $x = 0$을 넣으면 $${num(-q)}$이니 값은 ${J(`${term(p, "e")} ${signed(q)}`, "이에요/예요")}. $p = ${num(p)}$, $q = ${num(q)}$에서 ${J(`p + q = ${num(p + q)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ln-definite",
      title: "ln x의 정적분",
      level: 3,
      make: (r) => {
        const k = r.int(1, 5);
        const n = r.int(2, 4);
        const e = ePow(n);
        const kk = k === 1 ? "" : `${k}`;
        return choice(r, {
          prompt: `정적분 $\\int_{1}^{${e}} ${kk}\\ln x\\,dx$의 값은 무엇일까요?`,
          correct: `$${term(k * (n - 1), e)} + ${k}$`,
          wrong: [`$${term(k * n, e)}$`, `$${term(k * (n - 1), e)} - ${k}$`, `$${term(k * (n - 1), e)}$`, `$${term(k * n, e)} - ${k}$`, `$${term(k * n, e)} + ${k}$`],
          hints: ["$\\ln x = \\ln x \\times 1$로 보고 $f = \\ln x$, $g' = 1$로 놓아요.", "$\\int \\ln x\\,dx = x\\ln x - x + C$예요. 끝값을 넣을 때 $\\ln 1 = 0$이에요."],
          explain: `$\\int \\ln x\\,dx = x\\ln x - x + C$예요. $\\Big[x\\ln x - x\\Big]_{1}^{${e}} = (${n}${e} - ${e}) - (0 - 1) = ${term(n - 1, e)} + 1$이니${k === 1 ? "" : ` ${k}배 하면`} 답은 ${J(`${term(k * (n - 1), e)} + ${k}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
