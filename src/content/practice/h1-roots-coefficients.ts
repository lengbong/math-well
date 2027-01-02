import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, pickOne, poly, signed } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x = 3", "을/를") → "$x = 3$을" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const eq = (c: number[]) => `${poly(c)} = 0`;
/** 합 s, 곱 p, x²의 계수 a인 이차방정식의 계수 */
const fromSP = (a: number, s: number, p: number) => [a, -a * s, a * p];
const AB = "\\alpha, \\beta";
const isSquare = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;

const set: PracticeSet = {
  conceptId: "h1-roots-coefficients",
  templates: [
    {
      id: "sum-product",
      title: "두 근의 합과 곱",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3, -1, -2]);
        const s = r.nonzero(-7, 7);
        const p = r.nonzero(-8, 8);
        need(s !== p && s !== -p);
        const c = fromSP(a, s, p);
        const opt = (x: number, y: number) => `합 $${num(x)}$, 곱 $${num(y)}$`;
        return choice(r, {
          prompt: `이차방정식 $${eq(c)}$의 두 근의 합과 곱을 바르게 쓴 것은?`,
          correct: opt(s, p),
          wrong: [opt(-s, p), opt(c[1], c[2]), opt(s, -p), opt(-s, -p), opt(p, s)],
          hints: ["$ax^{2} + bx + c = 0$의 두 근의 합은 $-\\dfrac{b}{a}$, 곱은 $\\dfrac{c}{a}$예요.", "합에는 마이너스가 붙고, 곱에는 붙지 않아요."],
          explain: `합은 $-\\dfrac{b}{a} = -\\dfrac{${num(c[1])}}{${num(a)}} = ${num(s)}$, 곱은 ${J(`\\dfrac{c}{a} = \\dfrac{${num(c[2])}}{${num(a)}} = ${num(p)}`)}.`,
        });
      },
    },
    {
      id: "make-equation",
      title: "두 근으로 방정식 만들기",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-6, 6);
        const q = r.nonzero(-6, 6);
        need(p < q && p + q !== 0 && p + q !== p * q && p + q !== -p * q);
        const [s, m] = [p + q, p * q];
        const e = (b: number, c: number) => `$${eq([1, b, c])}$`;
        return choice(r, {
          prompt: `두 수 $${num(p)}$, ${J(num(q), "을/를")} 근으로 하고 $x^{2}$의 계수가 1인 이차방정식은?`,
          correct: e(-s, m),
          wrong: [e(s, m), e(-s, -m), e(s, -m), e(-m, s), e(m, s)],
          hints: ["두 근의 합과 곱을 먼저 구해요.", "$x^{2} - (\\text{합})x + (\\text{곱}) = 0$이에요. 합 앞의 부호에 주의해요."],
          explain: `합은 $${num(p)} + ${paren(q)} = ${num(s)}$, 곱은 $${num(p)} \\times ${paren(q)} = ${num(m)}$. $x^{2} - (\\text{합})x + (\\text{곱}) = 0$에 넣으면 ${J(eq([1, -s, m]))}.`,
        });
      },
    },
    {
      id: "other-root",
      title: "한 근으로 다른 근 찾기",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-6, 6);
        const o = r.nonzero(-7, 7);
        need(p !== o && p + o !== 0);
        if (r.bool()) {
          const s = p + o;
          const lhs = linear([[1, "x^{2}"], [-s, "x"], [1, "k"]]);
          return numeric({
            prompt: `이차방정식 $${lhs} = 0$의 한 근이 $${num(p)}$일 때, 다른 한 근을 구하세요. (단, $k$는 상수)`,
            answer: o,
            hints: ["$k$를 몰라도 돼요. 두 근의 합은 $x$의 계수만으로 정해져요.", `두 근의 합은 ${J(num(s))}.`],
            explain: `두 근의 합은 $${num(s)}$. 한 근이 $${num(p)}$이므로 다른 근은 ${J(`${num(s)} - ${paren(p)} = ${num(o)}`)}.`,
          });
        }
        const c = p * o;
        return numeric({
          prompt: `이차방정식 $x^{2} + kx ${signed(c)} = 0$의 한 근이 $${num(p)}$일 때, 다른 한 근을 구하세요. (단, $k$는 상수)`,
          answer: o,
          hints: ["$k$를 몰라도 돼요. 두 근의 곱은 상수항만으로 정해져요.", `두 근의 곱은 ${J(num(c))}.`],
          explain: `두 근의 곱은 $${num(c)}$. 한 근이 $${num(p)}$이므로 다른 근은 ${J(`${num(c)} \\div ${paren(p)} = ${num(o)}`)}.`,
        });
      },
    },
    {
      id: "sum-of-squares",
      title: "두 근의 제곱의 합",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, 1, 2, 3]);
        const s = r.nonzero(-6, 6);
        const p = r.nonzero(-6, 6);
        const ans = s * s - 2 * p;
        return numeric({
          prompt: `이차방정식 $${eq(fromSP(a, s, p))}$의 두 근을 $${AB}$라 할 때, $\\alpha^{2} + \\beta^{2}$의 값을 구하세요.`,
          answer: ans,
          hints: ["근을 직접 구하지 않아요. $\\alpha + \\beta$와 $\\alpha\\beta$부터 구해요.", "$\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta$"],
          explain: `$\\alpha + \\beta = ${num(s)}$, $\\alpha\\beta = ${num(p)}$. ${J(`\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta = ${paren(s)}^{2} - 2 \\times ${paren(p)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "reciprocal-sum",
      title: "두 근의 역수의 합",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, 2]);
        const s = r.nonzero(-9, 9);
        const p = r.nonzero(-9, 9);
        need(Math.abs(p) !== 1 && s !== p);
        const raw = `\\dfrac{${num(s)}}{${num(p)}}`;
        const red = frac(s, p).replace("\\frac", "\\dfrac");
        return numeric({
          prompt: `이차방정식 $${eq(fromSP(a, s, p))}$의 두 근을 $${AB}$라 할 때, $\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta}$의 값을 구하세요. (정수가 아니면 분수로 답하세요.)`,
          answer: s / p,
          hints: ["통분하면 $\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta} = \\dfrac{\\alpha + \\beta}{\\alpha\\beta}$", "두 근의 합과 곱을 계수에서 읽어요."],
          explain: `$\\alpha + \\beta = ${num(s)}$, $\\alpha\\beta = ${num(p)}$. 통분하면 $\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta} = \\dfrac{\\alpha + \\beta}{\\alpha\\beta} = ${p > 0 && red !== raw ? `${raw} = ${red}` : red}$.`,
        });
      },
    },
    {
      id: "sign-of-roots",
      title: "두 근의 부호",
      level: 2,
      make: (r) => {
        const s = r.nonzero(-9, 9);
        const p = r.nonzero(-9, 9);
        const D = s * s - 4 * p;
        need(D > 0 && !isSquare(D));
        const choices = ["두 근 모두 양수", "두 근 모두 음수", "양수 하나, 음수 하나"];
        const k = p < 0 ? 2 : s > 0 ? 0 : 1;
        return pickOne({
          prompt: `이차방정식 ${J(eq(fromSP(1, s, p)), "은/는")} 서로 다른 두 실근을 가져요. 두 근의 부호는?`,
          choices,
          correct: choices[k],
          hints: ["근을 구하지 않아요. 먼저 두 근의 곱의 부호를 봐요.", "곱이 양수이면 두 근의 부호가 같아요. 그때는 합의 부호로 양수인지 음수인지 정해요."],
          explain:
            `두 근의 곱은 $${num(p)}$, 합은 $${num(s)}$. ` +
            (p < 0 ? "곱이 음수이므로 두 근의 부호가 서로 달라요." : `곱이 양수이므로 두 근의 부호가 같고, 합이 ${s > 0 ? "양수" : "음수"}이므로 두 근 모두 ${s > 0 ? "양수" : "음수"}예요.`),
        });
      },
    },
    {
      id: "complex-roots",
      title: "켤레인 두 허근으로 방정식 만들기",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-5, 5);
        const q = r.int(1, 5);
        const z = (sg: number) => linear([[p, ""], [sg * q, "i"]]);
        const askC = r.bool();
        const [b, c] = [-2 * p, p * p + q * q];
        return numeric({
          prompt: `두 수 $${z(1)}$, ${J(z(-1), "을/를")} 근으로 하고 $x^{2}$의 계수가 1인 이차방정식을 $x^{2} + bx + c = 0$이라 할 때, $${askC ? "c" : "b"}$의 값을 구하세요.`,
          answer: askC ? c : b,
          hints: [askC ? "$c$는 두 근의 곱이에요." : "$b$는 두 근의 합에 마이너스를 붙인 값이에요.", askC ? "$(p + qi)(p - qi) = p^{2} + q^{2}$" : "두 근을 더하면 허수부분이 지워져요."],
          explain: askC
            ? `두 근의 곱은 $(${z(1)})(${z(-1)}) = ${paren(p)}^{2} + ${q}^{2} = ${c}$. 상수항이 두 근의 곱이므로 ${J(`c = ${c}`)}.`
            : `두 근의 합은 $(${z(1)}) + (${z(-1)}) = ${num(2 * p)}$. $x$의 계수는 합에 마이너스를 붙인 값이므로 ${J(`b = ${num(b)}`)}.`,
        });
      },
    },
    {
      id: "sum-of-cubes",
      title: "두 근의 세제곱의 합",
      level: 3,
      make: (r) => {
        const s = r.nonzero(-4, 4);
        const p = r.nonzero(-5, 5);
        const ans = s ** 3 - 3 * p * s;
        need(ans !== 0);
        return numeric({
          prompt: `이차방정식 $${eq(fromSP(1, s, p))}$의 두 근을 $${AB}$라 할 때, $\\alpha^{3} + \\beta^{3}$의 값을 구하세요.`,
          answer: ans,
          hints: ["$\\alpha + \\beta$와 $\\alpha\\beta$를 먼저 구해요.", "$\\alpha^{3} + \\beta^{3} = (\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta)$"],
          explain: `$\\alpha + \\beta = ${num(s)}$, $\\alpha\\beta = ${num(p)}$. ${J(`\\alpha^{3} + \\beta^{3} = (\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta) = ${paren(s)}^{3} - 3 \\times ${paren(p)} \\times ${paren(s)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "ratio",
      title: "두 근의 비가 주어질 때",
      level: 3,
      make: (r) => {
        const m = r.int(2, 5);
        const t = r.int(1, 5);
        const c = m * t * t;
        const k = (m + 1) * t;
        const plus = r.bool();
        const root = plus ? -t : t;
        return numeric({
          prompt: `이차방정식 $x^{2} ${plus ? "+" : "-"} kx + ${c} = 0$의 두 근의 비가 $1 : ${m}$일 때, 양수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`두 근을 $\\alpha$, $${m}\\alpha$로 놓아요.`, `곱에서 $${m}\\alpha^{2} = ${c}$, 합에서 $${m + 1}\\alpha = ${plus ? "-k" : "k"}$`],
          explain: `두 근을 $\\alpha$, $${m}\\alpha$라 하면 곱에서 $${m}\\alpha^{2} = ${c}$, 곧 $\\alpha = \\pm ${t}$. 합에서 $${m + 1}\\alpha = ${plus ? "-k" : "k"}$인데 $k$가 양수이므로 $\\alpha = ${num(root)}$. 그래서 ${J(`k = ${k}`)}.`,
        });
      },
    },
    {
      id: "shifted-roots",
      title: "옮긴 두 근으로 새 방정식 만들기",
      level: 3,
      make: (r) => {
        const s = r.nonzero(-6, 6);
        const p = r.nonzero(-6, 6);
        const k = r.pick([-2, -1, 1, 2]);
        const [s2, p2] = [s + 2 * k, p + k * s + k * k];
        need(s2 !== 0 && p2 !== 0 && Math.abs(s2) !== Math.abs(p2));
        const e = (b: number, c: number) => `$${eq([1, b, c])}$`;
        const sh = (v: string) => `${v} ${signed(k)}`;
        return choice(r, {
          prompt: `이차방정식 $${eq(fromSP(1, s, p))}$의 두 근을 $${AB}$라 할 때, $${sh("\\alpha")}$, ${J(sh("\\beta"), "을/를")} 두 근으로 하고 $x^{2}$의 계수가 1인 이차방정식은?`,
          correct: e(-s2, p2),
          wrong: [e(s2, p2), e(-s2, p + k * k), e(-(s + k), p + k), e(-s2, -p2), e(-s2, p + k)],
          hints: ["새 두 근의 합과 곱을 $\\alpha + \\beta$, $\\alpha\\beta$로 나타내요.", `곱은 $(${sh("\\alpha")})(${sh("\\beta")}) = ${linear([[1, "\\alpha\\beta"], [k, "(\\alpha + \\beta)"], [k * k, ""]])}$`],
          explain: `$\\alpha + \\beta = ${num(s)}$, $\\alpha\\beta = ${num(p)}$. 새 두 근의 합은 $${num(s)} ${signed(2 * k)} = ${num(s2)}$, 곱은 $${num(p)} ${signed(k * s)} + ${k * k} = ${num(p2)}$. 그래서 ${J(eq([1, -s2, p2]))}.`,
        });
      },
    },
  ],
};
export default set;
