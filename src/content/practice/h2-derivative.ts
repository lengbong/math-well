import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, linear, need, num, numeric, paren, poly, type Rng } from "@/lib/practice";

/** 다항식(높은 차수부터의 계수)의 도함수 계수 */
const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
/** 차수 deg인 다항식의 계수. 최고차 계수는 0이 아니고, 나머지는 가끔 0 */
function coeffs(r: Rng, deg: number, lo = -5, hi = 5): number[] {
  const c = [r.nonzero(lo, hi), ...Array.from({ length: deg }, () => (r.bool(0.25) ? 0 : r.nonzero(lo, hi)))];
  need(c.filter((x) => x !== 0).length >= 2);
  return c;
}

const set: PracticeSet = {
  conceptId: "h2-derivative",
  templates: [
    {
      id: "power-rule",
      title: "xⁿ의 도함수",
      level: 1,
      make: (r) => {
        const n = r.int(2, 9);
        const a = r.pick([1, 1, 2, 3, 4, 5, -1, -2, -3]);
        const f = poly([a, ...Array(n).fill(0)]);
        return choice(r, {
          prompt: `함수 $f(x) = ${f}$의 도함수 $f'(x)$는?`,
          correct: `$${poly([a * n, ...Array(n - 1).fill(0)])}$`,
          wrong: [
            `$${poly([a * n, ...Array(n).fill(0)])}$`,
            `$${poly([a, ...Array(n - 1).fill(0)])}$`,
            `$${poly([a * (n - 1), ...Array(n - 1).fill(0)])}$`,
            `$${poly([a * n, ...Array(n - 2).fill(0)])}$`,
          ],
          hints: ["$(x^n)' = nx^{n-1}$이에요. 지수를 앞으로 내리고 지수는 1 줄여요.", "앞에 곱해진 수는 그대로 두고 곱해요."],
          explain:
            `$(x^{${n}})' = ${n}x^{${n - 1}}$이에요. ` +
            (a === 1
              ? `그래서 $f'(x) = ${n}x^{${n - 1}}$이에요.`
              : `앞에 곱해진 $${num(a)}$에 그대로 곱해서 $f'(x) = ${paren(a)} \\times ${n}x^{${n - 1}} = ${poly([a * n, ...Array(n - 1).fill(0)])}$이에요.`),
        });
      },
    },
    {
      id: "poly-derivative",
      title: "다항함수의 도함수",
      level: 1,
      make: (r) => {
        const c = coeffs(r, r.pick([2, 3]));
        const d = diff(c);
        const noDrop = c.slice(0, -1).map((a, i) => a * (c.length - 1 - i)).concat(c[c.length - 1]);
        need(c[c.length - 1] !== 0);
        return choice(r, {
          prompt: `함수 $f(x) = ${poly(c)}$의 도함수 $f'(x)$는?`,
          correct: `$${poly(d)}$`,
          wrong: [`$${poly(noDrop)}$`, `$${poly(c.slice(0, -1))}$`, `$${poly(d.map((x, i) => (i === 0 ? x : -x)))}$`, `$${poly([...d, 0])}$`, `$${poly(d.map((x, i) => (i === 0 ? x + 1 : x)))}$`],
          hints: ["항마다 따로 미분해서 더해요.", "상수항을 미분하면 0이에요."],
          explain: `항마다 $(x^n)' = nx^{n-1}$을 쓰고, 상수 $${num(c[c.length - 1])}$의 미분은 0이에요. 그래서 ${josa(`$f'(x) = ${poly(d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "value-at-point",
      title: "미분계수 f′(a) 구하기",
      level: 1,
      make: (r) => {
        const c = coeffs(r, r.pick([2, 3]), -4, 4);
        const d = diff(c);
        const a = r.nonzero(-2, 3);
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에 대하여 $f'(${num(a)})$의 값을 구하세요.`,
          answer: evalPoly(d, a),
          hints: ["먼저 도함수 $f'(x)$를 구해요.", `구한 $f'(x)$에 ${josa(`$x = ${num(a)}$`, "을/를")} 넣어요.`],
          explain: `$f'(x) = ${poly(d)}$이므로 ${josa(`$f'(${num(a)}) = ${evalPoly(d, a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-rule",
      title: "곱의 미분법",
      level: 2,
      make: (r) => {
        const [a, c] = [r.nonzero(-3, 4), r.nonzero(-3, 4)];
        const [b, d] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const k = r.int(-2, 2);
        const u = linear([[a, "x"], [b, ""]]);
        const v = linear([[c, "x"], [d, ""]]);
        const ans = a * (c * k + d) + (a * k + b) * c;
        return numeric({
          prompt: `함수 $f(x) = (${u})(${v})$에 대하여 $f'(${num(k)})$의 값을 구하세요.`,
          answer: ans,
          hints: ["곱의 미분법: $\\{g(x)h(x)\\}' = g'(x)h(x) + g(x)h'(x)$", `두 일차식을 각각 미분하면 $(${u})' = ${num(a)}$, $(${v})' = ${num(c)}$`],
          explain: `곱의 미분법으로 $f'(x) = ${paren(a)}(${v}) + (${u}) \\times ${paren(c)}$. ${josa(`$x = ${num(k)}$`, "을/를")} 넣으면 ${josa(`$${paren(a)} \\times ${paren(c * k + d)} + ${paren(a * k + b)} \\times ${paren(c)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-quadratic",
      title: "곱의 미분법(이차식 × 일차식)",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-4, 4);
        const [c, d] = [r.nonzero(-3, 3), r.nonzero(-4, 4)];
        const k = r.pick([-1, 1, 2]);
        const g = poly([1, 0, p]);
        const h = linear([[c, "x"], [d, ""]]);
        const ans = 2 * k * (c * k + d) + (k * k + p) * c;
        return numeric({
          prompt: `함수 $f(x) = (${g})(${h})$에 대하여 $f'(${num(k)})$의 값을 구하세요.`,
          answer: ans,
          hints: ["전개하지 않아도 돼요. 곱의 미분법을 써요.", `$(${g})' = 2x$, $(${h})' = ${num(c)}$`],
          explain: `곱의 미분법으로 $f'(x) = 2x(${h}) + (${g}) \\times ${paren(c)}$. ${josa(`$x = ${num(k)}$`, "을/를")} 넣으면 ${josa(`$${paren(2 * k)} \\times ${paren(c * k + d)} + ${paren(k * k + p)} \\times ${paren(c)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-coefficient",
      title: "미분계수로 계수 정하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.int(-5, 5);
        const k = r.nonzero(-3, 3);
        const lead = r.pick([1, 2, 3]);
        const m = 2 * lead * k + a;
        return numeric({
          prompt: `함수 $f(x) = ${poly([lead, 0, 0]).replace("x^{2}", "x^2")} + ax ${b === 0 ? "" : b > 0 ? `+ ${b}` : `- ${-b}`}$에 대하여 $f'(${num(k)}) = ${num(m)}$일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`$f'(x) = ${num(2 * lead)}x + a$예요.`, `${josa(`$x = ${num(k)}$`, "을/를")} 넣은 값이 ${josa(`$${num(m)}$`, "이/가")} 되는 $a$를 찾아요.`],
          explain: `$f'(x) = ${num(2 * lead)}x + a$이므로 $f'(${num(k)}) = ${num(2 * lead * k)} + a = ${num(m)}$에서 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "slope-to-x",
      title: "접선의 기울기가 주어진 점",
      level: 2,
      make: (r) => {
        const lead = r.pick([1, 2, -1, -2]);
        const x0 = r.int(-4, 4);
        const b = r.int(-6, 6);
        const c = r.int(-5, 5);
        const m = 2 * lead * x0 + b;
        return numeric({
          prompt: `곡선 $y = ${poly([lead, b, c])}$ 위의 점에서 그은 접선의 기울기가 $${num(m)}$일 때, 이 점의 $x$좌표를 구하세요.`,
          answer: x0,
          hints: ["접선의 기울기는 그 점에서의 미분계수예요.", `$y' = ${poly([2 * lead, b])}$의 값이 ${josa(`$${num(m)}$`, "이/가")} 되는 $x$를 찾아요.`],
          explain: `도함수는 $y' = ${poly([2 * lead, b])}$. 방정식 $${poly([2 * lead, b])} = ${num(m)}$의 해는 ${josa(`$x = ${num(x0)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "limit-form",
      title: "극한으로 나타낸 미분계수",
      level: 3,
      make: (r) => {
        const c = coeffs(r, r.pick([2, 3]), -3, 3);
        const d = diff(c);
        const a = r.pick([-1, 1, 2]);
        const mult = r.pick([1, 2, 3]);
        const fa = `f(${num(a)})`;
        const inner = mult === 1 ? `${num(a)} + h` : `${num(a)} + ${mult}h`;
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에 대하여 다음 극한값을 구하세요.\n\n$$\\lim_{h \\to 0} \\frac{f(${inner}) - ${fa}}{h}$$`,
          answer: mult * evalPoly(d, a),
          hints: [
            `$\\lim_{h \\to 0} \\frac{f(a+h) - f(a)}{h} = f'(a)$를 떠올려요.`,
            mult === 1 ? `극한을 직접 계산하지 말고 $f'(${num(a)})$를 구해요.` : `분모를 $${mult}h$로 맞추면 $${mult} \\times f'(${num(a)})$가 돼요.`,
          ],
          explain:
            (mult === 1
              ? `이 극한은 미분계수의 정의 그대로 $f'(${num(a)})$예요. `
              : `분모와 분자에 맞춰 $${mult}h$를 한 덩어리로 보면 이 극한은 $${mult} f'(${num(a)})$예요. `) +
            `$f'(x) = ${poly(d)}$에서 $f'(${num(a)}) = ${evalPoly(d, a)}$이므로 답은 ${josa(`$${mult === 1 ? "" : `${mult} \\times ${paren(evalPoly(d, a))} = `}${mult * evalPoly(d, a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "horizontal-tangent",
      title: "f′(x) = 0이 되는 x",
      level: 3,
      make: (r) => {
        const p = r.int(-4, 4);
        const q = r.int(-4, 4);
        need(p < q);
        // f'(x) = 3(x - p)(x - q) = 3x^2 - 3(p+q)x + 3pq 가 되도록 f를 만든다(계수가 정수가 되게 p+q는 짝수)
        need((p + q) % 2 === 0);
        const c = [1, (-3 * (p + q)) / 2, 3 * p * q, r.int(-5, 5)];
        const askBig = r.bool();
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에 대하여 $f'(x) = 0$을 만족시키는 $x$의 값 중 ${askBig ? "큰" : "작은"} 것을 구하세요.`,
          answer: askBig ? q : p,
          hints: ["$f'(x)$를 구한 다음 인수분해해요.", `$f'(x) = ${poly(diff(c))}$`],
          explain: `$f'(x) = ${poly(diff(c))} = 3(x ${p === 0 ? "" : p > 0 ? `- ${p}` : `+ ${-p}`})(x ${q === 0 ? "" : q > 0 ? `- ${q}` : `+ ${-q}`})$이므로 $f'(x) = 0$인 $x$는 $${num(p)}$ 또는 $${num(q)}$일 때예요. ${askBig ? "큰" : "작은"} 것은 ${josa(`$${num(askBig ? q : p)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
