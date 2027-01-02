import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, linear, need, num, numeric, reduce, round, signed, term } from "@/lib/practice";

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
const FRAC_NOTE = "(정수가 아니면 분수로 답하세요.)";

const set: PracticeSet = {
  conceptId: "h3-substitution",
  templates: [
    {
      id: "dt-form",
      title: "dt 구하기",
      level: 1,
      make: (r) => {
        const kind = r.pick(["lin", "lin", "quad", "quad", "cube", "sin", "ln", "exp"] as const);
        const a = r.int(2, 7);
        const b = r.nonzero(-6, 6);
        const q = r.int(1, 4);
        const table = {
          lin: { t: linear([[a, "x"], [b, ""]]), dt: `${a}\\,dx`, wrong: ["dx", `${a}x\\,dx`, `(${linear([[a, "x"], [b, ""]])})\\,dx`, `\\frac{1}{${a}}\\,dx`], d: `${a}` },
          quad: {
            t: linear([[q, "x^{2}"], [b, ""]]),
            dt: `${2 * q}x\\,dx`,
            wrong: [`${2 * q}\\,dx`, `${term(q, "x")}\\,dx`, "dx", `${term(q, "x^{2}")}\\,dx`],
            d: `${2 * q}x`,
          },
          cube: { t: linear([[1, "x^{3}"], [b, ""]]), dt: "3x^{2}\\,dx", wrong: ["3x\\,dx", "x^{2}\\,dx", "3\\,dx", "dx"], d: "3x^{2}" },
          sin: { t: linear([[1, "\\sin x"], [b, ""]]), dt: "\\cos x\\,dx", wrong: ["-\\cos x\\,dx", "\\sin x\\,dx", "dx", "-\\sin x\\,dx"], d: "\\cos x" },
          ln: { t: linear([[1, "\\ln x"], [b, ""]]), dt: "\\frac{1}{x}\\,dx", wrong: ["x\\,dx", "\\ln x\\,dx", "dx", "-\\frac{1}{x^{2}}\\,dx"], d: "\\frac{1}{x}" },
          exp: { t: linear([[1, "e^{x}"], [b, ""]]), dt: "e^{x}\\,dx", wrong: ["dx", "xe^{x-1}\\,dx", `(${linear([[1, "e^{x}"], [b, ""]])})\\,dx`, "\\frac{1}{e^{x}}\\,dx"], d: "e^{x}" },
        }[kind];
        return choice(r, {
          prompt: `${J(`t = ${table.t}`, "으로/로")} 놓을 때 $dt$는 무엇일까요?`,
          correct: `$dt = ${table.dt}$`,
          wrong: table.wrong.map((w) => `$dt = ${w}$`),
          hints: ["$t$를 $x$에 대하여 미분해요.", "$\\frac{dt}{dx} = g'(x)$이면 $dt = g'(x)\\,dx$예요."],
          explain: `$\\frac{dt}{dx} = ${table.d}$이니 ${J(`dt = ${table.dt}`, "이에요/예요")}. $x$ 밭의 폭 $dx$가 $t$ 밭에서는 $g'(x)$배가 된다는 뜻이에요.`,
        });
      },
    },
    {
      id: "bar-width",
      title: "옮겨 심은 막대의 폭",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.nonzero(-5, 5);
        const w = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.05]);
        const ans = round(a * w);
        need(!Number.isInteger(ans));
        const t = linear([[a, "x"], [b, ""]]);
        return numeric({
          prompt: `${J(`t = ${t}`, "으로/로")} 옮겨 심어요. $x$ 밭에서 폭이 $${w}$인 막대는 $t$ 밭에서 폭이 얼마가 될까요? 소수로 답하세요.`,
          answer: ans,
          hints: [`$t = ${t}$의 기울기를 봐요.`, `폭은 기울기만큼 곱해져요. ${J(`dt = ${a}\\,dx`, "이에요/예요")}.`],
          explain: `$t = ${t}$의 기울기가 ${a}이어서 폭이 ${a}배가 돼요. ${J(`${w} \\times ${a} = ${ans}`, "이에요/예요")}. 이것이 ${J(`dt = ${a}\\,dx`, "이에요/예요")}.`.replace(`${a}이어서`, josa(a, "이어서/여서")),
        });
      },
    },
    {
      id: "endpoints",
      title: "끝값도 옮겨 심기",
      level: 1,
      make: (r) => {
        const p = r.int(0, 2);
        const q = r.int(p + 1, 3);
        const c = r.int(1, 6);
        const n = r.int(2, 5);
        const [lo, hi] = [p * p + c, q * q + c];
        const g = `x^{2} + ${c}`;
        return choice(r, {
          prompt: `$\\int_{${p}}^{${q}} 2x(${g})^{${n}}\\,dx$에서 $t = ${g}$${josaOnly(c, "으로/로")} 치환하면 어떤 정적분이 될까요?`,
          correct: `$\\int_{${lo}}^{${hi}} t^{${n}}\\,dt$`,
          wrong: [`$\\int_{${p}}^{${q}} t^{${n}}\\,dt$`, `$\\int_{${lo}}^{${hi}} 2t^{${n}}\\,dt$`, `$\\int_{${p}}^{${q}} 2t^{${n}}\\,dt$`, `$\\int_{${p * p}}^{${q * q}} t^{${n}}\\,dt$`, `$\\int_{${lo}}^{${hi}} 2x\\,t^{${n}}\\,dt$`],
          hints: ["$dt = 2x\\,dx$이니 $2x\\,dx$가 통째로 $dt$가 돼요.", `끝값도 바꿔요. ${josa(`$x = ${p}$`, "이면/면")} $t = ${lo}$, ${josa(`$x = ${q}$`, "이면/면")} ${J(`t = ${hi}`, "이에요/예요")}.`],
          explain: `$dt = 2x\\,dx$라서 식은 $t^{${n}}\\,dt$가 돼요. 끝값은 $x = ${p} \\to t = ${lo}$, $x = ${q} \\to t = ${hi}$${josaOnly(hi, "으로/로")} 옮겨져요. 끝값을 그대로 두면 엉뚱한 곳의 넓이가 돼요.`,
        });
      },
    },
    {
      id: "power-chain",
      title: "(x² + c)ⁿ 꼴의 부정적분",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const c = r.nonzero(-5, 5);
        const n = r.int(2, 5);
        const g = `x^{2} ${signed(c)}`;
        const body = `(${g})^{${n + 1}}`;
        return choice(r, {
          prompt: `부정적분 $\\int ${term(k, "x")}(${g})^{${n}}\\,dx$는 무엇일까요?`,
          correct: `$${cf(k, 2 * (n + 1), body)} + C$`,
          wrong: [`$${cf(k, n + 1, body)} + C$`, `$${cf(2 * k, n + 1, body)} + C$`, `$${cf(k, 2 * (n + 1), `x^{2}${body}`)} + C$`, `$${cf(k, 2, body)} + C$`],
          hints: [`$t = ${g}$${josaOnly(Math.abs(c), "으로/로")} 놓으면 $dt = 2x\\,dx$예요.`, "식에는 $2x$가 아니라 $x$만 있어요. $x\\,dx = \\frac{1}{2}dt$로 모자란 2를 채워요."],
          explain: `$t = ${g}$이면 $x\\,dx = \\frac{1}{2}dt$예요. $${cf(k, 2, "")}\\int t^{${n}}\\,dt = ${cf(k, 2, "")} \\cdot \\frac{t^{${n + 1}}}{${n + 1}} + C$이니 답은 $${cf(k, 2 * (n + 1), body)} + C$예요. 미분하면 처음 식으로 되돌아와요.`.replace(/\$1\\int/, "$\\int").replace("= 1 \\cdot ", "= "),
        });
      },
    },
    {
      id: "log-form",
      title: "분모의 미분이 분자에",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const c = r.int(1, 9);
        const g = `x^{2} + ${c}`;
        const ln = `\\ln(${g})`;
        return choice(r, {
          prompt: `부정적분 $\\int \\frac{${term(k, "x")}}{${g}}\\,dx$는 무엇일까요?`,
          correct: `$${cf(k, 2, ln)} + C$`,
          wrong: [`$${cf(k, 1, ln)} + C$`, `$${cf(2 * k, 1, ln)} + C$`, `$-\\frac{${k}}{2(${g})^{2}} + C$`, `$${cf(k, 2, "\\ln|x|")} + C$`],
          hints: [`분모 $${g}$${josaOnly(c, "을/를")} 미분하면 $2x$예요.`, `$t = ${g}$${josaOnly(c, "으로/로")} 놓으면 $x\\,dx = \\frac{1}{2}dt$예요.`],
          explain: `$t = ${g}$이면 $dt = 2x\\,dx$예요. $\\int \\frac{${term(k, "x")}}{${g}}\\,dx = ${cf(k, 2, "")}\\int \\frac{1}{t}\\,dt = ${cf(k, 2, "\\ln|t|")} + C$이고, $${g} > 0$이니 답은 $${cf(k, 2, ln)} + C$예요.`.replace("= 1\\int", "= \\int"),
        });
      },
    },
    {
      id: "linear-definite",
      title: "(ax + b)ⁿ의 정적분",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 4]);
        const p = r.int(-1, 1);
        const q = p + r.int(1, 2);
        const t0 = r.int(-1, 1);
        const b = t0 - a * p;
        const t1 = a * q + b;
        const n = r.pick([2, 3]);
        need(b !== 0);
        const top = t1 ** (n + 1) - t0 ** (n + 1);
        need(top !== 0);
        const g = linear([[a, "x"], [b, ""]]);
        return numeric({
          prompt: `정적분 $\\int_{${p}}^{${q}} (${g})^{${n}}\\,dx$의 값을 구하세요. ${FRAC_NOTE}`,
          answer: top / (a * (n + 1)),
          hints: [`${J(`t = ${g}`, "으로/로")} 놓으면 $dt = ${a}\\,dx$, 곧 $dx = \\frac{1}{${a}}dt$예요.`, `끝값은 $x = ${p} \\to t = ${t0}$, $x = ${q} \\to t = ${t1}$${josaOnly(t1, "으로/로")} 바뀌어요.`],
          explain: `$t = ${g}$이면 $dx = \\frac{1}{${a}}dt$이고 끝값은 $${t0}$에서 $${t1}$까지예요. $\\frac{1}{${a}}\\int_{${t0}}^{${t1}} t^{${n}}\\,dt = \\frac{1}{${a}}\\Big[\\frac{t^{${n + 1}}}{${n + 1}}\\Big]_{${t0}}^{${t1}}$이니 값은 ${FJ("", top, a * (n + 1), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "trig-definite",
      title: "삼각함수 밭 옮기기",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const n = r.int(1, 5);
        const bySin = r.bool();
        const [u, du] = bySin ? ["\\sin", "\\cos"] : ["\\cos", "\\sin"];
        const pw = n === 1 ? `${u} x` : `${u}^{${n}} x`;
        need(k !== n + 1);
        return numeric({
          prompt: `정적분 $\\int_{0}^{\\frac{\\pi}{2}} ${k === 1 ? "" : k}${pw}${du} x\\,dx$의 값을 구하세요. ${FRAC_NOTE}`,
          answer: k / (n + 1),
          hints: [
            `$t = ${u} x$로 놓으면 $dt = ${bySin ? "" : "-"}${du} x\\,dx$예요.`,
            bySin ? "끝값은 $x = 0 \\to t = 0$, $x = \\frac{\\pi}{2} \\to t = 1$로 바뀌어요." : "끝값은 $x = 0 \\to t = 1$, $x = \\frac{\\pi}{2} \\to t = 0$으로 바뀌어요. 음의 부호가 위아래 끝을 뒤집어 줘요.",
          ],
          explain:
            (bySin
              ? `$t = \\sin x$이면 $dt = \\cos x\\,dx$이고 끝값은 $0 \\to 0$, $\\frac{\\pi}{2} \\to 1$이에요. `
              : `$t = \\cos x$이면 $dt = -\\sin x\\,dx$이고 끝값은 $0 \\to 1$, $\\frac{\\pi}{2} \\to 0$이에요. 음의 부호로 위아래 끝을 바꾸면 0부터 1까지의 적분이 돼요. `) +
            `$${k === 1 ? "" : k}\\int_{0}^{1} ${n === 1 ? "t" : `t^{${n}}`}\\,dt =${k === 1 ? "" : `${k} \\times `}\\frac{1}{${n + 1}}$이니 값은 ${FJ("", k, n + 1, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exp-square",
      title: "지수에 x²이 든 적분",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const a = r.pick([1, 1, 2, 3, -1, -2]);
        const E = `e^{${term(a, "x^{2}")}}`;
        need(k !== 2 * a);
        return choice(r, {
          prompt: `부정적분 $\\int ${term(k, "x")}${E}\\,dx$는 무엇일까요?`,
          correct: `$${cf(k, 2 * a, E)} + C$`,
          wrong: [`$${cf(k, 1, E)} + C$`, `$${cf(2 * k * a, 1, E)} + C$`, `$${cf(k, 2 * a, `x^{2}${E}`)} + C$`, `$${cf(k, a, E)} + C$`, `$${cf(-k, 2 * a, E)} + C$`],
          hints: [`$t = ${term(a, "x^{2}")}$으로 놓으면 $dt = ${term(2 * a, "x")}\\,dx$예요.`, `식에 있는 $x\\,dx$를 $dt$로 나타내요. $x\\,dx = ${cf(1, 2 * a, "dt")}$예요.`],
          explain: `$t = ${term(a, "x^{2}")}$이면 $x\\,dx = ${cf(1, 2 * a, "dt")}$예요. $\\int ${a < 0 ? `\\left(${cf(k, 2 * a, "e^{t}")}\\right)` : cf(k, 2 * a, "e^{t}")}\\,dt = ${cf(k, 2 * a, "e^{t}")} + C$이니 답은 $${cf(k, 2 * a, E)} + C$예요. 미분하면 $${cf(k, 2 * a, E)} \\cdot ${a < 0 ? `(${term(2 * a, "x")})` : term(2 * a, "x")} = ${term(k, "x")}${E}$로 되돌아와요.`,
        });
      },
    },
    {
      id: "ln-over-x",
      title: "로그를 t로 놓기",
      level: 3,
      make: (r) => {
        const k = r.int(1, 4);
        const n = r.int(1, 3);
        const p = r.int(0, 2);
        const q = r.int(p + 1, 3);
        const top = k * (q ** (n + 1) - p ** (n + 1));
        const lnp = n === 1 ? "\\ln x" : `(\\ln x)^{${n}}`;
        return numeric({
          prompt: `정적분 $\\int_{${ePow(p)}}^{${ePow(q)}} \\frac{${k === 1 ? "" : k}${lnp}}{x}\\,dx$의 값을 구하세요. ${FRAC_NOTE}`,
          answer: top / (n + 1),
          hints: ["$t = \\ln x$로 놓으면 $dt = \\frac{1}{x}\\,dx$예요.", `끝값은 $x = ${ePow(p)} \\to t = ${p}$, $x = ${ePow(q)} \\to t = ${q}$${josaOnly(q, "으로/로")} 바뀌어요.`],
          explain: `$t = \\ln x$이면 $dt = \\frac{1}{x}\\,dx$이고 끝값은 $${ePow(p)} \\to ${p}$, ${J(`${ePow(q)} \\to ${q}`, "이에요/예요")}. $${k === 1 ? "" : k}\\int_{${p}}^{${q}} ${n === 1 ? "t" : `t^{${n}}`}\\,dt = ${k === 1 ? "" : `${k} \\times `}\\frac{${q ** (n + 1)} - ${p ** (n + 1)}}{${n + 1}}$이니 값은 ${FJ("", top, n + 1, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "unknown-f",
      title: "식을 모르는 함수의 치환",
      level: 3,
      make: (r) => {
        if (r.bool()) {
          const p = r.int(0, 2);
          const q = r.int(p + 1, 4);
          const A = 2 * r.nonzero(-6, 9);
          return numeric({
            prompt: `연속함수 $f(x)$에 대하여 ${J(`\\int_{${p * p}}^{${q * q}} f(t)\\,dt = ${A}`, "이에요/예요")}. $\\int_{${p}}^{${q}} x\\,f(x^{2})\\,dx$의 값을 구하세요.`,
            answer: A / 2,
            hints: ["$t = x^{2}$으로 놓으면 $dt = 2x\\,dx$예요.", `끝값은 $x = ${p} \\to t = ${p * p}$, $x = ${q} \\to t = ${q * q}$${josaOnly(q * q, "으로/로")} 바뀌어요.`],
            explain: `$t = x^{2}$이면 $x\\,dx = \\frac{1}{2}dt$이고 끝값은 $${p * p}$에서 $${q * q}$까지예요. 그래서 ${J(`\\int_{${p}}^{${q}} x\\,f(x^{2})\\,dx = \\frac{1}{2}\\int_{${p * p}}^{${q * q}} f(t)\\,dt = \\frac{1}{2} \\times ${A < 0 ? `(${A})` : A} = ${num(A / 2)}`, "이에요/예요")}.`,
          });
        }
        const a = r.int(2, 5);
        const b = r.nonzero(-4, 4);
        const p = r.int(0, 2);
        const q = r.int(p + 1, 3);
        const m = r.nonzero(-5, 8);
        const A = a * m;
        const g = linear([[a, "x"], [b, ""]]);
        const [lo, hi] = [a * p + b, a * q + b];
        return numeric({
          prompt: `연속함수 $f(x)$에 대하여 ${J(`\\int_{${lo}}^{${hi}} f(t)\\,dt = ${A}`, "이에요/예요")}. $\\int_{${p}}^{${q}} f(${g})\\,dx$의 값을 구하세요.`,
          answer: m,
          hints: [`${J(`t = ${g}`, "으로/로")} 놓으면 $dt = ${a}\\,dx$예요.`, `끝값은 $x = ${p} \\to t = ${lo}$, $x = ${q} \\to t = ${hi}$${josaOnly(hi, "으로/로")} 바뀌어요.`],
          explain: `$t = ${g}$이면 $dx = \\frac{1}{${a}}dt$이고 끝값은 $${lo}$에서 $${hi}$까지예요. 그래서 ${J(`\\int_{${p}}^{${q}} f(${g})\\,dx = \\frac{1}{${a}}\\int_{${lo}}^{${hi}} f(t)\\,dt = \\frac{1}{${a}} \\times ${A < 0 ? `(${A})` : A} = ${num(m)}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
