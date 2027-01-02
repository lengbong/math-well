import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, linear, need, num, numeric, paren, reduce, signed, term } from "@/lib/practice";

const FR = " (정수가 아니면 분수로 답하세요.)";
/** 분수(또는 정수) 값 뒤에 조사를 붙인다 */
const fj = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
/** nπ/d 꼴의 각 */
const ang = (n: number, d: number) => (d === 1 ? (n === 1 ? "\\pi" : `${n}\\pi`) : `\\frac{${n === 1 ? "" : n}\\pi}{${d}}`);
const L0 = "\\lim_{x \\to 0}";
/** x = 0, π/2, π, 3π/2에서 [각, sin, cos] */
const AXIS: [string, number, number][] = [["0", 0, 1], [ang(1, 2), 1, 0], [ang(1, 1), 0, -1], [ang(3, 2), -1, 0]];
/** 도함수의 값이 ±1/2인 점: [각, cos 값의 2배] (sin x의 기울기) */
const SIN_HALF: [string, number][] = [[ang(1, 3), 1], [ang(2, 3), -1], [ang(4, 3), -1], [ang(5, 3), 1]];
/** [각, −sin 값의 2배] (cos x의 기울기) */
const COS_HALF: [string, number][] = [[ang(1, 6), -1], [ang(5, 6), -1], [ang(7, 6), 1], [ang(11, 6), 1]];
const K = (k: number) => (k === 1 ? "" : String(k));
/** f′(x) = 0이 되는 곳: k배 한 함수, 도함수, 푸는 과정, 두 해(0 < x < 2π) */
const FLAT: { f: (k: number) => string; df: (k: number) => string; how: string; roots: [string, string] }[] = [
  { f: (k) => `${K(k)}x + ${2 * k}\\sin x`, df: (k) => `${k} + ${2 * k}\\cos x`, how: "\\cos x = -\\frac{1}{2}", roots: [ang(2, 3), ang(4, 3)] },
  { f: (k) => `${K(k)}x - ${2 * k}\\sin x`, df: (k) => `${k} - ${2 * k}\\cos x`, how: "\\cos x = \\frac{1}{2}", roots: [ang(1, 3), ang(5, 3)] },
  { f: (k) => `${K(k)}\\sin x + ${K(k)}\\cos x`, df: (k) => `${K(k)}\\cos x - ${K(k)}\\sin x`, how: "\\tan x = 1", roots: [ang(1, 4), ang(5, 4)] },
  { f: (k) => `${K(k)}\\sin x - ${K(k)}\\cos x`, df: (k) => `${K(k)}\\cos x + ${K(k)}\\sin x`, how: "\\tan x = -1", roots: [ang(3, 4), ang(7, 4)] },
  { f: (k) => `${K(k)}\\sqrt{3}\\sin x + ${K(k)}\\cos x`, df: (k) => `${K(k)}\\sqrt{3}\\cos x - ${K(k)}\\sin x`, how: "\\tan x = \\sqrt{3}", roots: [ang(1, 3), ang(4, 3)] },
  { f: (k) => `${K(k)}\\sin x + ${K(k)}\\sqrt{3}\\cos x`, df: (k) => `${K(k)}\\cos x - ${K(k)}\\sqrt{3}\\sin x`, how: "\\tan x = \\frac{1}{\\sqrt{3}}", roots: [ang(1, 6), ang(7, 6)] },
  { f: (k) => `${K(k)}\\sqrt{3}x + ${2 * k}\\sin x`, df: (k) => `${K(k)}\\sqrt{3} + ${2 * k}\\cos x`, how: "\\cos x = -\\frac{\\sqrt{3}}{2}", roots: [ang(5, 6), ang(7, 6)] },
  { f: (k) => `${K(k)}\\sqrt{3}x - ${2 * k}\\sin x`, df: (k) => `${K(k)}\\sqrt{3} - ${2 * k}\\cos x`, how: "\\cos x = \\frac{\\sqrt{3}}{2}", roots: [ang(1, 6), ang(11, 6)] },
  { f: (k) => `${K(k)}x + ${2 * k}\\cos x`, df: (k) => `${k} - ${2 * k}\\sin x`, how: "\\sin x = \\frac{1}{2}", roots: [ang(1, 6), ang(5, 6)] },
  { f: (k) => `${K(k)}x - ${2 * k}\\cos x`, df: (k) => `${k} + ${2 * k}\\sin x`, how: "\\sin x = -\\frac{1}{2}", roots: [ang(7, 6), ang(11, 6)] },
];
const ANGLES = [ang(1, 6), ang(1, 4), ang(1, 3), ang(2, 3), ang(3, 4), ang(5, 6), ang(7, 6), ang(5, 4), ang(4, 3), ang(5, 3), ang(7, 4), ang(11, 6)];

const set: PracticeSet = {
  conceptId: "h3-trig-derivative",
  templates: [
    {
      id: "sin-ax-over-bx",
      title: "sin ax / bx의 극한",
      level: 1,
      make: (r) => {
        const [a, b] = [r.int(1, 9), r.int(1, 9)];
        need(a !== b);
        const [ax, bx] = [term(a, "x"), term(b, "x")];
        return numeric({
          prompt: `다음 극한값을 구하세요.${FR}\n\n$$${L0} \\frac{\\sin ${ax}}{${bx}}$$`,
          answer: a / b,
          hints: ["$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$을 써요. sin 안의 식과 분모를 같게 맞춰요.", `분모에 ${josa(`$${ax}$`, "이/가")} 오도록 고쳐 써요.`],
          explain: `식을 $\\frac{\\sin ${ax}}{${ax}} \\times \\frac{${ax}}{${bx}}$로 고쳐 쓰면 앞부분은 1에 수렴해요. 그래서 극한값은 ${fj(a, b, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "deriv-value-axis",
      title: "sin, cos의 미분계수",
      level: 1,
      make: (r) => {
        const [a, b] = [r.nonzero(-7, 8), r.nonzero(-7, 8)];
        need(a !== b);
        const [x0, s, c] = r.pick(AXIS);
        const ans = a * c - b * s;
        const f = linear([[a, "\\sin x"], [b, "\\cos x"]]);
        const df = linear([[a, "\\cos x"], [-b, "\\sin x"]]);
        return numeric({
          prompt: `함수 $f(x) = ${f}$에 대하여 $f'\\left(${x0}\\right)$의 값을 구하세요.`,
          answer: ans,
          hints: ["$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$예요.", `$\\sin ${x0} = ${s}$, $\\cos ${x0} = ${c}$${josaOnly(c, "이에요/예요")}.`],
          explain: `$f'(x) = ${df}$예요. $\\sin ${x0} = ${s}$, $\\cos ${x0} = ${c}$이므로 ${josa(`$f'\\left(${x0}\\right) = ${paren(a)} \\times ${paren(c)} ${signed(-b)} \\times ${paren(s)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "deriv-expression",
      title: "삼각함수가 섞인 함수의 도함수",
      level: 1,
      make: (r) => {
        const [a, b, c] = [r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const y = linear([[a, "\\sin x"], [b, "\\cos x"], [c, "x"]]);
        const t = (p: number, q: number, tail: [number, string]) => `$${linear([[p, "\\cos x"], [q, "\\sin x"], tail])}$`;
        return choice(r, {
          prompt: `함수 $y = ${y}$의 도함수는 무엇일까요?`,
          correct: t(a, -b, [c, ""]),
          wrong: [t(a, b, [c, ""]), t(-a, -b, [c, ""]), t(a, -b, [c, "x"]), t(a, -b, [0, ""]), t(-a, b, [c, ""])],
          hints: ["$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$예요.", "cos을 미분할 때만 부호가 바뀌어요."],
          explain: `항마다 미분해요. $(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$, $(x)' = 1$이므로 $y' = ${linear([[a, "\\cos x"], [-b, "\\sin x"], [c, ""]])}$${josaOnly(c, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed-limit",
      title: "sin, tan이 섞인 극한",
      level: 2,
      make: (r) => {
        const [a, b] = [r.int(1, 9), r.int(1, 9)];
        need(a !== b);
        const [ax, bx] = [term(a, "x"), term(b, "x")];
        const kind = r.int(0, 3);
        if (kind === 3) {
          const c = r.int(2, 9);
          const cx = term(c, "x");
          return numeric({
            prompt: `다음 극한값을 구하세요.${FR}\n\n$$${L0} \\frac{\\sin ${ax} + \\sin ${bx}}{${cx}}$$`,
            answer: (a + b) / c,
            hints: ["분수를 둘로 나눠 각각의 극한을 구해요.", "$\\lim_{x \\to 0} \\frac{\\sin kx}{x} = k$예요."],
            explain: `$\\frac{\\sin ${ax}}{${cx}} + \\frac{\\sin ${bx}}{${cx}}$로 나누면 각각 $${frac(a, c)}$, $${frac(b, c)}$에 수렴해요. 그래서 극한값은 ${fj(a + b, c, "이에요/예요")}.`,
          });
        }
        const top = kind === 0 ? `\\sin ${ax}` : `\\tan ${ax}`;
        const bot = kind === 1 ? bx : `\\sin ${bx}`;
        return numeric({
          prompt: `다음 극한값을 구하세요.${FR}\n\n$$${L0} \\frac{${top}}{${bot}}$$`,
          answer: a / b,
          hints: ["$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$, $\\lim_{x \\to 0} \\frac{\\tan x}{x} = 1$을 써요.", `분자는 $${ax}$로, 분모는 $${bx}$로 나눈 꼴을 만들어요.`],
          explain:
            kind === 1
              ? `식을 $\\frac{${top}}{${ax}} \\times \\frac{${ax}}{${bx}}$로 고쳐 쓰면 앞부분은 1에 수렴해요. 그래서 극한값은 ${fj(a, b, "이에요/예요")}.`
              : `식을 $\\frac{${top}}{${ax}} \\times \\frac{${bx}}{${bot}} \\times \\frac{${ax}}{${bx}}$로 고쳐 쓰면 앞의 두 부분은 모두 1에 수렴해요. 그래서 극한값은 ${fj(a, b, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "slope-special",
      title: "특수각에서 접선의 기울기",
      level: 2,
      make: (r) => {
        const a = 2 * r.nonzero(-4, 4);
        const c = r.nonzero(-5, 5);
        const isSin = r.bool();
        const [x0, twice] = r.pick(isSin ? SIN_HALF : COS_HALF);
        const ans = (a * twice) / 2 + c;
        need(ans !== 0);
        const y = linear([[a, isSin ? "\\sin x" : "\\cos x"], [c, "x"]]);
        const dy = linear([[isSin ? a : -a, isSin ? "\\cos x" : "\\sin x"], [c, ""]]);
        const val = `${isSin ? "\\cos" : "\\sin"} ${x0} = ${isSin ? frac(twice, 2) : frac(-twice, 2)}`;
        return numeric({
          prompt: `곡선 $y = ${y}$ 위의 $x = ${x0}$인 점에서 접선의 기울기를 구하세요.`,
          answer: ans,
          hints: [isSin ? "$(\\sin x)' = \\cos x$예요." : "$(\\cos x)' = -\\sin x$예요. 부호에 주의해요.", `$${val}$이에요.`],
          explain: `${josa(`$y' = ${dy}$`, "이에요/예요")}. $${val}$이므로 기울기는 ${josa(`$${num(isSin ? a : -a)} \\times ${(isSin ? twice : -twice) > 0 ? "\\frac{1}{2}" : "\\left(-\\frac{1}{2}\\right)"} ${signed(c)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-rule-zero",
      title: "곱의 미분법과 삼각함수",
      level: 2,
      make: (r) => {
        const [a, b] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const [c, d] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const ans = a * d + b * c;
        need(ans !== 0);
        const u = linear([[a, "x"], [b, ""]]);
        const v = linear([[c, "\\sin x"], [d, "\\cos x"]]);
        const dv = linear([[c, "\\cos x"], [-d, "\\sin x"]]);
        return numeric({
          prompt: `함수 $f(x) = (${u})(${v})$에 대하여 $f'(0)$의 값을 구하세요.`,
          answer: ans,
          hints: ["곱의 미분법: $\\{g(x)h(x)\\}' = g'(x)h(x) + g(x)h'(x)$", `$(${v})' = ${dv}$`],
          explain: `곱의 미분법으로 $f'(x) = ${term(a, `(${v})`)} + (${u})(${dv})$예요. $\\sin 0 = 0$, $\\cos 0 = 1$을 넣으면 ${josa(`$f'(0) = ${paren(a)} \\times ${paren(d)} + ${paren(b)} \\times ${paren(c)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "derivative-definition",
      title: "극한으로 나타낸 미분계수",
      level: 2,
      make: (r) => {
        const k = 2 * r.int(1, 6);
        const isSin = r.bool();
        const pts: [string, number][] = isSin ? [...SIN_HALF, ["0", 2], [ang(1, 1), -2]] : [...COS_HALF, [ang(1, 2), -2], [ang(3, 2), 2]];
        const [p, twice] = r.pick(pts);
        const ans = (k * twice) / 2;
        const fn = isSin ? "\\sin" : "\\cos";
        const arg = p === "0" ? "h" : `${p} + h`;
        return numeric({
          prompt: `함수 $f(x) = ${k}${fn} x$에 대하여 다음 극한값을 구하세요.\n\n$$\\lim_{h \\to 0} \\frac{f\\left(${arg}\\right) - f\\left(${p}\\right)}{h}$$`,
          answer: ans,
          hints: ["$\\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h} = f'(a)$를 떠올려요.", `극한을 직접 계산하지 말고 $f'(x)$를 구해 $x = ${p}$를 넣어요.`.replace(/\$를 넣어요\.$/, `$${p === "0" ? "을" : "를"} 넣어요.`)],
          explain: `이 극한은 미분계수 $f'\\left(${p}\\right)$의 정의예요. $f'(x) = ${isSin ? `${k}\\cos x` : `-${k}\\sin x`}$이고 $${isSin ? "\\cos" : "\\sin"} ${p} = ${frac(isSin ? twice : -twice, 2)}$이므로 답은 ${josa(`$${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "one-minus-cos",
      title: "1 − cos kx의 극한",
      level: 3,
      make: (r) => {
        const [k, c] = [r.int(1, 6), r.int(1, 6)];
        need(k !== 1 || c !== 1);
        const kx = term(k, "x");
        const cx2 = term(c, "x^2");
        return numeric({
          prompt: `다음 극한값을 구하세요.${FR}\n\n$$${L0} \\frac{1 - \\cos ${kx}}{${cx2}}$$`,
          answer: (k * k) / (2 * c),
          hints: [`분모와 분자에 $1 + \\cos ${kx}$를 곱해요.`, `$1 - \\cos^2 ${kx} = \\sin^2 ${kx}$로 바꾸면 $\\frac{\\sin ${kx}}{x}$ 꼴이 보여요.`],
          explain: `분모와 분자에 $1 + \\cos ${kx}$를 곱하면 $\\frac{\\sin^2 ${kx}}{${cx2}(1 + \\cos ${kx})}$예요. $\\frac{\\sin ${kx}}{x}$는 $${k}$에, $1 + \\cos ${kx}$는 2에 수렴하니 극한값은 $\\frac{${k}^2}{${c} \\times 2}$, 곧 ${fj(k * k, 2 * c, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "horizontal-tangent",
      title: "접선이 x축과 평행한 곳",
      level: 3,
      make: (r) => {
        const item = r.pick(FLAT);
        const k = r.pick([1, 2, 3]);
        const big = r.bool();
        const correct = item.roots[big ? 1 : 0];
        const other = item.roots[big ? 0 : 1];
        return choice(r, {
          prompt: `$0 < x < 2\\pi$에서 함수 $f(x) = ${item.f(k)}$의 그래프 위의 점에서 그은 접선이 $x$축과 평행한 $x$의 값은 두 개예요. 그중 ${big ? "큰" : "작은"} 것은 무엇일까요?`,
          correct: `$${correct}$`,
          wrong: [`$${other}$`, ...r.shuffle(ANGLES.filter((t) => !item.roots.includes(t))).map((t) => `$${t}$`)],
          hints: ["접선이 $x$축과 평행하면 기울기가 0이에요. $f'(x) = 0$을 풀어요.", `$f'(x) = ${item.df(k)}$`],
          explain: `$f'(x) = ${item.df(k)}$이고, $f'(x) = 0$을 정리하면 $${item.how}$ 꼴이 돼요. $0 < x < 2\\pi$에서 이것을 만족하는 각은 $${item.roots[0]}$, $${item.roots[1]}$ 두 개이고, 그중 ${big ? "큰" : "작은"} 것이 답이에요.`,
        });
      },
    },
  ],
};
export default set;
