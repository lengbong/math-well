import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, signed, term } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
/** k/x 꼴(음수면 부호를 앞으로) */
const over = (k: number, den: string) => `${k < 0 ? "-" : ""}\\frac{${Math.abs(k)}}{${den}}`;
/** e의 거듭제곱: e^0 = 1, e^1 = e */
const ePow = (n: number) => (n === 0 ? "1" : n === 1 ? "e" : `e^{${n}}`);
const PI_AT = ["0", "\\frac{\\pi}{2}", "\\pi", "\\frac{3\\pi}{2}", "2\\pi"];
const COS_AT = [1, 0, -1, 0, 1];
const SIN_AT = [0, 1, 0, -1, 0];

const set: PracticeSet = {
  conceptId: "h3-integration-techniques",
  templates: [
    {
      id: "basic-antiderivative",
      title: "기본 함수의 부정적분",
      level: 1,
      make: (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 7, 8, -2, -3, -4, -5]);
        const kind = r.pick(["exp", "sin", "cos", "recip", "sec2"] as const);
        const table = {
          exp: {
            f: term(k, "e^{x}"),
            F: term(k, "e^{x}"),
            wrong: [term(k, "xe^{x-1}"), `${k < 0 ? "-" : ""}\\frac{${Math.abs(k)}e^{x+1}}{x+1}`, term(-k, "e^{x}"), term(k, "e^{-x}")],
            why: "$(e^{x})' = e^{x}$",
          },
          sin: {
            f: term(k, "\\sin x"),
            F: term(-k, "\\cos x"),
            wrong: [term(k, "\\cos x"), term(k, "\\sin x"), term(-k, "\\sin x")],
            why: "$(\\cos x)' = -\\sin x$, 곧 $(-\\cos x)' = \\sin x$",
          },
          cos: {
            f: term(k, "\\cos x"),
            F: term(k, "\\sin x"),
            wrong: [term(-k, "\\sin x"), term(k, "\\cos x"), term(-k, "\\cos x")],
            why: "$(\\sin x)' = \\cos x$",
          },
          recip: {
            f: over(k, "x"),
            F: term(k, "\\ln|x|"),
            wrong: [over(-k, "x^{2}"), over(k, "\\ln|x|"), term(k, "x\\ln|x|"), over(k, "2x^{2}")],
            why: "$(\\ln|x|)' = \\frac{1}{x}$",
          },
          sec2: {
            f: term(k, "\\sec^{2} x"),
            F: term(k, "\\tan x"),
            wrong: [term(-k, "\\tan x"), term(k, "\\sec x"), term(-k, "\\cot x"), term(k, "\\sec^{2} x")],
            why: "$(\\tan x)' = \\sec^{2} x$",
          },
        }[kind];
        return choice(r, {
          prompt: `부정적분 $\\int ${k < 0 ? `\\left(${table.f}\\right)` : table.f}\\,dx$는 무엇일까요?`,
          correct: `$${table.F} + C$`,
          wrong: table.wrong.map((w) => `$${w} + C$`),
          hints: ["미분 공식을 거꾸로 읽어요. 미분해서 적분할 함수가 되는 것을 찾아요.", "앞에 곱해진 수는 그대로 두고, 고른 보기를 미분해서 확인해요."],
          explain: `미분 공식 ${table.why}에서 출발해요. 상수배는 그대로 따라가니 $(${table.F})' = ${table.f}$이고, 답은 ${J(`${table.F} + C`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exp-base-a",
      title: "aˣ의 부정적분",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 3, 5, 6, 7, 10]);
        const k = r.pick([1, 1, 2, 3, 4, 5]);
        const kk = k === 1 ? "" : `${k} \\cdot `;
        return choice(r, {
          prompt: `부정적분 $\\int ${kk}${a}^{x}\\,dx$는 무엇일까요?`,
          correct: `$\\frac{${kk}${a}^{x}}{\\ln ${a}} + C$`,
          wrong: [`$${kk}${a}^{x}\\ln ${a} + C$`, `$${kk}${a}^{x} + C$`, `$\\frac{${kk}${a}^{x+1}}{x+1} + C$`, `$\\frac{${kk}${a}^{x}}{${a}} + C$`],
          hints: [`${J(`(${a}^{x})' = ${a}^{x}\\ln ${a}`, "이에요/예요")}.`, `미분했을 때 로그 $\\ln ${a}$ 값이 남지 않도록 미리 나눠 둬요.`],
          explain: `$(${a}^{x})' = ${a}^{x}\\ln ${a}$에서 $\\left(\\frac{${a}^{x}}{\\ln ${a}}\\right)' = ${a}^{x}$예요. 그래서 답은 $\\frac{${kk}${a}^{x}}{\\ln ${a}} + C$예요. $x$가 지수 자리에 있으니 $x^{\\alpha}$ 공식은 쓸 수 없어요.`,
        });
      },
    },
    {
      id: "log-definite",
      title: "1/x의 정적분",
      level: 1,
      make: (r) => {
        const k = r.pick([1, 2, 3, 4, 5, 6]);
        const p = r.int(0, 3);
        const q = r.int(p + 1, 5);
        const f = over(k, "x");
        return numeric({
          prompt: `정적분 $\\int_{${ePow(p)}}^{${ePow(q)}} ${f}\\,dx$의 값을 구하세요.`,
          answer: k * (q - p),
          hints: ["$\\frac{1}{x}$의 부정적분은 $\\ln|x|$예요.", `$\\ln ${ePow(q)} = ${q}$, ${J(`\\ln ${ePow(p)} = ${p}`, "이에요/예요")}.`],
          explain: `${J(`\\Big[${term(k, "\\ln|x|")}\\Big]_{${ePow(p)}}^{${ePow(q)}} = ${k === 1 ? "" : `${k} \\times `}(${q} - ${p}) = ${k * (q - p)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "power-definite",
      title: "xᵅ 꼴의 정적분",
      level: 2,
      make: (r) => {
        const kind = r.pick(["sqrt", "invsqrt", "invsq"] as const);
        if (kind === "sqrt") {
          const p = r.int(0, 2);
          const q = r.int(p + 1, 3);
          const m = r.int(1, 3);
          const k = 3 * m;
          const ans = 2 * m * (q ** 3 - p ** 3);
          return numeric({
            prompt: `정적분 $\\int_{${p * p}}^{${q * q}} ${k}\\sqrt{x}\\,dx$의 값을 구하세요.`,
            answer: ans,
            hints: ["$\\sqrt{x} = x^{\\frac{1}{2}}$으로 보고 $\\int x^{\\alpha}\\,dx = \\frac{x^{\\alpha+1}}{\\alpha+1} + C$를 써요.", `$${q * q}^{\\frac{3}{2}} = ${q ** 3}$이에요.`],
            explain: `$\\int ${k}x^{\\frac{1}{2}}\\,dx = ${k} \\times \\frac{2}{3}x^{\\frac{3}{2}} + C = ${2 * m}x^{\\frac{3}{2}} + C$예요. ${J(`\\Big[${2 * m}x^{\\frac{3}{2}}\\Big]_{${p * p}}^{${q * q}} = ${2 * m} \\times (${q ** 3} - ${p ** 3}) = ${ans}`, "이에요/예요")}.`,
          });
        }
        if (kind === "invsqrt") {
          const p = r.int(1, 3);
          const q = r.int(p + 1, 5);
          const k = r.int(1, 5);
          const ans = 2 * k * (q - p);
          return numeric({
            prompt: `정적분 $\\int_{${p * p}}^{${q * q}} \\frac{${k}}{\\sqrt{x}}\\,dx$의 값을 구하세요.`,
            answer: ans,
            hints: ["$\\frac{1}{\\sqrt{x}} = x^{-\\frac{1}{2}}$이에요.", "$\\int x^{-\\frac{1}{2}}\\,dx = 2x^{\\frac{1}{2}} + C = 2\\sqrt{x} + C$예요."],
            explain: `$\\int ${k === 1 ? "" : k}x^{-\\frac{1}{2}}\\,dx = ${2 * k}\\sqrt{x} + C$예요. ${J(`\\Big[${2 * k}\\sqrt{x}\\Big]_{${p * p}}^{${q * q}} = ${2 * k} \\times (${q} - ${p}) = ${ans}`, "이에요/예요")}.`,
          });
        }
        const b = r.int(2, 6);
        const m = r.int(1, 4);
        const k = b * m;
        const ans = m * (b - 1);
        return numeric({
          prompt: `정적분 $\\int_{1}^{${b}} \\frac{${k}}{x^{2}}\\,dx$의 값을 구하세요.`,
          answer: ans,
          hints: ["$\\frac{1}{x^{2}} = x^{-2}$이에요. 지수가 $-1$이 아니니 로그가 아니에요.", "$\\int x^{-2}\\,dx = -x^{-1} + C = -\\frac{1}{x} + C$예요."],
          explain: `$\\int ${k}x^{-2}\\,dx = -\\frac{${k}}{x} + C$예요. ${J(`\\Big[-\\frac{${k}}{x}\\Big]_{1}^{${b}} = -${m} + ${k} = ${ans}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "trig-definite",
      title: "삼각함수의 정적분",
      level: 2,
      make: (r) => {
        const a = r.int(-4, 5);
        const b = r.int(-4, 5);
        need((a !== 0 || b !== 0) && !(a !== 0 && b !== 0 && r.bool(0.3)));
        const lo = r.int(0, 3);
        const hi = r.int(lo + 1, 4);
        const f = linear([[a, "\\sin x"], [b, "\\cos x"]]);
        const F = linear([[-a, "\\cos x"], [b, "\\sin x"]]);
        const at = (i: number) => -a * COS_AT[i] + b * SIN_AT[i];
        const ans = at(hi) - at(lo);
        need(ans !== 0);
        return numeric({
          prompt: `정적분 $\\int_{${PI_AT[lo]}}^{${PI_AT[hi]}} ${a !== 0 && b !== 0 ? `(${f})` : f}\\,dx$의 값을 구하세요.`,
          answer: ans,
          hints: ["$\\int \\sin x\\,dx = -\\cos x + C$, $\\int \\cos x\\,dx = \\sin x + C$예요. 부호를 조심해요.", `부정적분 $${F}$에 위끝과 아래끝을 넣어 빼요.`],
          explain: `부정적분은 ${J(F, "이에요/예요")}. ${josa(`$x = ${PI_AT[hi]}$`, "을/를")} 넣으면 $${num(at(hi))}$, ${josa(`$x = ${PI_AT[lo]}$`, "을/를")} 넣으면 $${num(at(lo))}$이니 값은 ${J(`${num(at(hi))} - ${paren(at(lo))} = ${ans}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "trig-recover",
      title: "도함수와 한 점으로 함수 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-5, 5);
        const v = r.int(-5, 5);
        const atPi = r.bool();
        const f = linear([[a, "\\cos x"], [b, "\\sin x"]]);
        const F = linear([[a, "\\sin x"], [-b, "\\cos x"]]);
        const c = v + b;
        const ans = atPi ? b + c : a + c;
        const where = atPi ? "\\pi" : "\\frac{\\pi}{2}";
        need(ans !== v && c !== 0 && ans !== 0);
        return numeric({
          prompt: `함수 $F(x)$에 대하여 $F'(x) = ${f}$이고 ${J(`F(0) = ${num(v)}`, "이에요/예요")}. $F\\left(${where}\\right)$의 값을 구하세요.`,
          answer: ans,
          hints: [`$F(x) = ${F} + C$예요. 미분해서 부호를 확인해요.`, `$F(0) = ${num(-b)} + C$에서 $C$를 먼저 구해요.`],
          explain: `$F(x) = ${F} + C$예요. $F(0) = ${num(-b)} + C = ${num(v)}$에서 ${J(`C = ${num(c)}`, "이에요/예요")}. 그래서 ${J(`F\\left(${where}\\right) = ${num(atPi ? b : a)} ${signed(c)} = ${num(ans)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exp-definite",
      title: "eˣ이 든 정적분",
      level: 2,
      make: (r) => {
        const a = r.int(1, 5);
        const b = r.nonzero(-4, 4);
        const n = r.pick([1, 2, 3]);
        const c = b * n - a;
        need(c !== 0);
        const fmt = (k: number) => `$${`${term(a, ePow(n))} ${signed(k)}`.trim()}$`;
        const f = linear([[a, "e^{x}"], [b, ""]]);
        const F = linear([[a, "e^{x}"], [b, "x"]]);
        return choice(r, {
          prompt: `정적분 $\\int_{0}^{${n}} (${f})\\,dx$의 값은 무엇일까요?`,
          correct: fmt(c),
          wrong: [fmt(b * n), fmt(b * n + a), fmt(-a), fmt(b - a), fmt(-c)],
          hints: [`부정적분은 ${J(F, "이에요/예요")}.`, "아래끝 0을 넣을 때 $e^{0} = 1$이에요. 0이 아니에요."],
          explain: `$\\Big[${F}\\Big]_{0}^{${n}} = (${term(a, ePow(n))} ${signed(b * n)}) - ${a}$ 꼴이 돼요. $e^{0} = 1$이라 아래끝에서도 값이 빠져요. 답은 ${J(`${term(a, ePow(n))} ${signed(c)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "log-recover",
      title: "로그 길의 높이",
      level: 3,
      make: (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const m = r.int(0, 2);
        const n = r.int(0, 4);
        const v = r.int(-5, 6);
        const left = r.bool(0.4);
        need(n !== m);
        const sg = left ? "-" : "";
        const ans = v + a * (n - m);
        need(ans !== 0);
        const c = v - a * m;
        need(c !== 0);
        return numeric({
          prompt: `$x ${left ? "<" : ">"} 0$에서 $f'(x) = ${over(a, "x")}$이고 ${J(`f(${sg}${ePow(m)}) = ${num(v)}`, "이에요/예요")}. $f(${sg}${ePow(n)})$의 값을 구하세요.`,
          answer: ans,
          hints: [left ? `$x < 0$이니 $\\ln x$는 쓸 수 없어요. $f(x) = ${term(a, "\\ln|x|")} + C$예요.` : `$f(x) = ${term(a, "\\ln x")} + C$예요.`, `${J(`\\ln ${ePow(m)} = ${m}`, "을/를")} 써서 $C$를 먼저 구해요.`],
          explain: `$f(x) = ${term(a, "\\ln|x|")} + C$예요. $f(${sg}${ePow(m)}) = ${num(a * m)} + C = ${num(v)}$에서 ${J(`C = ${num(c)}`, "이에요/예요")}. $\\ln|${sg}${ePow(n)}| = ${n}$이니 ${J(`f(${sg}${ePow(n)}) = ${num(a * n)} ${signed(c)} = ${num(ans)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "recover-extreme",
      title: "되찾은 함수의 최댓값·최솟값",
      level: 3,
      make: (r) => {
        const a = r.int(1, 4);
        const b = r.int(2, 5);
        const c = r.nonzero(-4, 6);
        const useSin = r.bool();
        const askMax = r.bool();
        // useSin: f' = a e^x − b sin x → f = a e^x + b cos x + C, f(0) = a + b + C
        // else:   f' = a e^x + b cos x → f = a e^x + b sin x + C, f(0) = a + C
        const fp = useSin ? linear([[a, "e^{x}"], [-b, "\\sin x"]]) : linear([[a, "e^{x}"], [b, "\\cos x"]]);
        const trig = useSin ? "\\cos x" : "\\sin x";
        const f0 = useSin ? a + b + c : a + c;
        const ans = askMax ? b + c : -b + c;
        need(ans !== 0 && ans !== f0);
        const ae = term(a, "e^{x}");
        const word = askMax ? "최댓값" : "최솟값";
        return numeric({
          prompt: `함수 $f(x)$에 대하여 $f'(x) = ${fp}$이고 ${J(`f(0) = ${num(f0)}`, "이에요/예요")}. 함수 $g(x) = f(x) - ${ae}$의 ${word}을 구하세요.`,
          answer: ans,
          hints: [`$f(x) = ${ae} + ${term(b, trig)} + C$예요. 미분해서 부호를 확인해요.`, `$f(0)$으로 $C$를 구하면 $g(x) = ${term(b, trig)} + C$ 꼴이에요.`],
          explain: `$f(x) = ${ae} + ${term(b, trig)} + C$이고 $f(0) = ${useSin ? a + b : a} + C = ${num(f0)}$에서 ${J(`C = ${num(c)}`, "이에요/예요")}. $g(x) = ${term(b, trig)} ${signed(c)}$이고 $${trig}$의 ${word}은 $${askMax ? 1 : -1}$이니 $g(x)$의 ${word}은 ${J(`${num(askMax ? b : -b)} ${signed(c)} = ${num(ans)}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
