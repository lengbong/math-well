import type { PracticeSet } from "@/content/types";
import { choice, frac, josaOnly, need, num, numeric, pickOne, reduce, type Rng } from "@/lib/practice";

type Fn = "sin" | "cos" | "tan";
const FNS: Fn[] = ["sin", "cos", "tan"];
const deg = (x: number) => `${num(x)}^\\circ`;
const f = (fn: Fn, arg = "\\theta") => `\\${fn} ${arg}`;

/** 특수각의 값: [크기, 식, 조사를 고를 때 읽는 마지막 수] */
const TABLE: [number, string, number][] = [
  [0, "0", 0],
  [1 / 2, "\\frac{1}{2}", 1],
  [Math.SQRT2 / 2, "\\frac{\\sqrt{2}}{2}", 2],
  [Math.sqrt(3) / 2, "\\frac{\\sqrt{3}}{2}", 3],
  [1, "1", 1],
  [Math.sqrt(3) / 3, "\\frac{\\sqrt{3}}{3}", 3],
  [Math.sqrt(3), "\\sqrt{3}", 3],
];
interface Exact {
  tex: string;
  read: number;
  value: number;
}
const value = (fn: Fn, d: number) => {
  const t = (d * Math.PI) / 180;
  return fn === "sin" ? Math.sin(t) : fn === "cos" ? Math.cos(t) : Math.tan(t);
};
/** 특수각의 삼각함수 값을 식으로. 정의되지 않거나 표에 없으면 null */
function exact(fn: Fn, d: number): Exact | null {
  if (fn === "tan" && Math.abs(Math.cos((d * Math.PI) / 180)) < 1e-9) return null;
  const v = value(fn, d);
  const hit = TABLE.find(([x]) => Math.abs(Math.abs(v) - x) < 1e-9);
  if (!hit) return null;
  return { tex: `${v < -1e-9 ? "-" : ""}${hit[1]}`, read: hit[2], value: Math.abs(v) < 1e-9 ? 0 : v };
}
const quadrant = (d: number) => Math.floor((((d % 360) + 360) % 360) / 90) + 1;
const QUAD_NAME = ["", "제1사분면", "제2사분면", "제3사분면", "제4사분면"];
/** 사분면 q에서의 부호 */
const signIn = (fn: Fn, q: number) => (fn === "sin" ? (q <= 2 ? 1 : -1) : fn === "cos" ? (q === 1 || q === 4 ? 1 : -1) : q === 1 || q === 3 ? 1 : -1);
const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]];
/** 분수 값과 조사(분자로 읽는다) */
const fracJosa = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
/** 열려 있는 수식 안에서 분수로 끝맺고 조사를 붙인다: `$x = ${fracEnd(...)}` */
const fracEnd = (n: number, d: number, pair: `${string}/${string}`) => fracJosa(n, d, pair).slice(1);
const pickTriple = (r: Rng) => r.pick(TRIPLES);

const set: PracticeSet = {
  conceptId: "h2-trig-function",
  templates: [
    {
      id: "special-values",
      title: "90°를 넘는 각의 삼각함수 값",
      level: 1,
      make: (r) => {
        const fn = r.pick(FNS);
        const d = r.pick([120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]);
        const ans = exact(fn, d);
        need(ans !== null);
        const co = exact(fn === "sin" ? "cos" : fn === "cos" ? "sin" : "tan", fn === "tan" ? 90 - (d % 180) : d);
        const neg = (t: string) => (t === "0" ? "0" : t.startsWith("-") ? t.slice(1) : `-${t}`);
        const wrong = [neg(ans.tex), ...(co ? [co.tex, neg(co.tex)] : []), "\\frac{1}{2}", "-\\frac{1}{2}", "1", "-1", "0"].map((t) => `$${t}$`);
        const q = quadrant(d);
        const ref = d % 180 > 90 ? 180 - (d % 180) : d % 180;
        const refVal = exact(fn, ref);
        const onAxis = d % 90 === 0;
        const [cx, sy] = [Math.round(value("cos", d)), Math.round(value("sin", d))];
        return choice(r, {
          prompt: `$${f(fn, deg(d))}$의 값은?`,
          correct: `$${ans.tex}$`,
          wrong,
          hints: onAxis
            ? ["반지름이 1인 원 위에서 이 각만큼 돈 점의 좌표를 생각해요.", "sin은 점의 $y$좌표, cos은 $x$좌표, tan는 $\\dfrac{y}{x}$예요."]
            : [`$${deg(d)}$의 동경은 ${QUAD_NAME[q]}에 있어요. 부호부터 정해요.`, `동경이 $x$축과 이루는 각은 $${deg(ref)}$예요.`],
          explain: onAxis
            ? `$${deg(d)}$만큼 돈 점은 $(${cx},\\ ${sy})$이에요. ${fn === "sin" ? "sin은 $y$좌표" : fn === "cos" ? "cos은 $x$좌표" : "tan는 $\\dfrac{y}{x}$"}이니 $${f(fn, deg(d))} = ${ans.tex}$${josaOnly(ans.read, "이에요/예요")}.`
            : `$${deg(d)}$의 동경은 ${QUAD_NAME[q]}에 있고 $x$축과 이루는 각이 $${deg(ref)}$예요. 크기는 $${f(fn, deg(ref))} = ${refVal?.tex}$${josaOnly(refVal?.read ?? 0, "과/와")} 같고, ${QUAD_NAME[q]}에서 ${fn}의 부호는 ${signIn(fn, q) > 0 ? "양" : "음"}이에요. 그래서 $${f(fn, deg(d))} = ${ans.tex}$${josaOnly(ans.read, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sign-quadrant",
      title: "부호로 사분면 찾기",
      level: 1,
      make: (r) => {
        const q = r.int(1, 4);
        const [a, b] = r.sample(FNS, 2);
        const c = FNS.find((x) => x !== a && x !== b)!;
        const ineq = (s: number) => (s > 0 ? "> 0" : "< 0");
        const product = r.bool(0.45);
        // 곱의 부호는 나머지 한 함수의 부호와 같다(sin·cos ↔ tan, sin·tan ↔ cos, cos·tan ↔ sin)
        const cond1 = product ? `${f(a)}${f(b)} ${ineq(signIn(a, q) * signIn(b, q))}` : `${f(a)} ${ineq(signIn(a, q))}`;
        const cond2 = product ? `${f(a)} ${ineq(signIn(a, q))}` : `${f(b)} ${ineq(signIn(b, q))}`;
        const word = (fn: Fn, s: number) => (fn === "sin" ? (s > 0 ? "$x$축보다 위" : "$x$축보다 아래") : fn === "cos" ? (s > 0 ? "$y$축보다 오른쪽" : "$y$축보다 왼쪽") : s > 0 ? "제1사분면이나 제3사분면" : "제2사분면이나 제4사분면");
        return pickOne({
          prompt: `$${cond1}$이고 $${cond2}$일 때, 각 $\\theta$의 동경은 어느 사분면에 있을까요?`,
          choices: QUAD_NAME.slice(1),
          correct: QUAD_NAME[q],
          hints: ["sin의 부호는 점의 $y$좌표, cos의 부호는 $x$좌표의 부호예요.", "tan는 sin과 cos의 부호가 같으면 양수, 다르면 음수예요."],
          explain:
            (product ? `$${f(a)} ${ineq(signIn(a, q))}$인데 곱이 ${signIn(a, q) * signIn(b, q) > 0 ? "양수" : "음수"}이니 $${f(b)} ${ineq(signIn(b, q))}$이에요. ` : "") +
            `$${f(a)} ${ineq(signIn(a, q))}$이면 동경은 ${word(a, signIn(a, q))}, $${f(b)} ${ineq(signIn(b, q))}$이면 ${word(b, signIn(b, q))}에 있어요. 둘 다 맞는 곳은 **${QUAD_NAME[q]}**이에요. (이때 $${f(c)} ${ineq(signIn(c, q))}$이에요.)`,
        });
      },
    },
    {
      id: "point-definition",
      title: "동경 위의 점으로 값 구하기",
      level: 1,
      make: (r) => {
        const [a, b, c] = pickTriple(r);
        const [x, y] = [a * r.pick([1, -1]), b * r.pick([1, -1])];
        const fn = r.pick(FNS);
        need(!(x > 0 && y > 0 && r.bool(0.7)));
        const [n, d] = fn === "sin" ? [y, c] : fn === "cos" ? [x, c] : [y, x];
        const how = fn === "sin" ? "\\dfrac{y}{r}" : fn === "cos" ? "\\dfrac{x}{r}" : "\\dfrac{y}{x}";
        return numeric({
          prompt: `원점 O와 점 $\\mathrm{P}(${num(x)},\\ ${num(y)})$${josaOnly(b, "을/를")} 지나는 동경 OP가 나타내는 각을 $\\theta$라 할 때, $${f(fn)}$의 값을 분수로 답하세요.`,
          answer: n / d,
          hints: ["원점에서 점 P까지의 거리 $r = \\sqrt{x^{2} + y^{2}}$부터 구해요.", "$\\sin\\theta = \\dfrac{y}{r}$, $\\cos\\theta = \\dfrac{x}{r}$, $\\tan\\theta = \\dfrac{y}{x}$"],
          explain: `$r = \\sqrt{${a}^{2} + ${b}^{2}} = ${c}$${josaOnly(c, "이에요/예요")}. 그래서 $${f(fn)} = ${how} = ${fracEnd(n, d, "이에요/예요")}. 큰 원에서도 비율은 반지름 1인 원과 같아요.`,
        });
      },
    },
    {
      id: "pythagorean-identity",
      title: "sin²θ + cos²θ = 1 쓰기",
      level: 2,
      make: (r) => {
        const [a, b, c] = pickTriple(r);
        const q = r.int(2, 4);
        const given = r.pick<Fn>(["sin", "cos"]);
        const ask = r.pick(FNS.filter((x) => x !== given));
        const other: Fn = given === "sin" ? "cos" : "sin";
        // 주어진 값 = ±a/c, 나머지 = ±b/c
        const gv = signIn(given, q) * a;
        const ov = signIn(other, q) * b;
        const [sinN, cosN] = given === "sin" ? [gv, ov] : [ov, gv];
        const [n, d] = ask === "tan" ? [sinN, cosN] : [ov, c];
        return numeric({
          prompt: `$\\theta$가 ${QUAD_NAME[q]}의 각이고 $${f(given)} = ${frac(gv, c)}$일 때, $${f(ask)}$의 값을 분수로 답하세요.`,
          answer: n / d,
          hints: ["$\\sin^{2}\\theta + \\cos^{2}\\theta = 1$에 아는 값을 넣어요.", `제곱근을 구할 때 부호는 ${QUAD_NAME[q]}에서의 부호로 정해요.`],
          explain:
            `$\\${other}^{2}\\theta = 1 - \\left(${frac(gv, c)}\\right)^{2} = \\dfrac{${b * b}}{${c * c}}$이니 $${f(other)} = \\pm\\dfrac{${b}}{${c}}$예요. ${QUAD_NAME[q]}에서 ${other}의 부호는 ${signIn(other, q) > 0 ? "양" : "음"}이라 $${f(other)} = ${fracEnd(ov, c, "이에요/예요")}.` +
            (ask === "tan" ? ` 그래서 $\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta} = ${fracEnd(sinN, cosN, "이에요/예요")}.` : ""),
        });
      },
    },
    {
      id: "sum-to-product",
      title: "합(차)으로 곱 구하기",
      level: 2,
      make: (r) => {
        const q = r.int(2, 5);
        const p = r.nonzero(-q - 1, q + 1);
        const plus = r.bool(0.6);
        need(Math.abs(p) !== q && p * p < 2 * q * q && reduce(p, q)[1] === q);
        // (sin ± cos)² = 1 ± 2 sin cos
        const [n, d] = plus ? [p * p - q * q, 2 * q * q] : [q * q - p * p, 2 * q * q];
        const op = plus ? "+" : "-";
        return numeric({
          prompt: `$\\sin\\theta ${op} \\cos\\theta = ${frac(p, q)}$일 때, $\\sin\\theta\\cos\\theta$의 값을 분수로 답하세요.`,
          answer: n / d,
          hints: ["주어진 식의 양변을 제곱해요.", "$\\sin^{2}\\theta + \\cos^{2}\\theta = 1$을 써서 정리해요."],
          explain: `양변을 제곱하면 $\\sin^{2}\\theta ${op} 2\\sin\\theta\\cos\\theta + \\cos^{2}\\theta = ${frac(p * p, q * q)}$, 곧 $1 ${op} 2\\sin\\theta\\cos\\theta = ${fracEnd(p * p, q * q, "이에요/예요")}. 그래서 $2\\sin\\theta\\cos\\theta = ${frac(2 * n, d)}$이고 $\\sin\\theta\\cos\\theta = ${fracEnd(n, d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "tan-given",
      title: "tan θ로 식의 값 구하기",
      level: 2,
      make: (r) => {
        const [p, q] = r.pick([[2, 1], [3, 1], [4, 1], [5, 1], [-2, 1], [-3, 1], [-4, 1], [1, 2], [1, 3], [-1, 2], [-1, 3], [2, 3], [3, 2], [-2, 3], [-3, 2], [3, 4], [4, 3]]);
        const t = frac(p, q);
        if (r.bool()) {
          const [n, d] = [p * q, p * p + q * q];
          return numeric({
            prompt: `$\\tan\\theta = ${t}$일 때, $\\sin\\theta\\cos\\theta$의 값을 분수로 답하세요.`,
            answer: n / d,
            hints: ["$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$이니 $\\sin\\theta$를 $\\cos\\theta$로 나타낼 수 있어요.", "$\\sin^{2}\\theta + \\cos^{2}\\theta = 1$에 넣어 $\\cos^{2}\\theta$를 구해요."],
            explain: `$\\sin\\theta = ${t}\\cos\\theta$를 $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$에 넣으면 $${frac(p * p + q * q, q * q)}\\cos^{2}\\theta = 1$, 곧 $\\cos^{2}\\theta = ${fracEnd(q * q, p * p + q * q, "이에요/예요")}. 그래서 $\\sin\\theta\\cos\\theta = ${t.startsWith("-") ? `\\left(${t}\\right)` : t} \\times \\cos^{2}\\theta = ${fracEnd(n, d, "이에요/예요")}.`,
          });
        }
        const [n, d] = [p + q, p - q];
        return numeric({
          prompt: `$\\tan\\theta = ${t}$일 때, $\\dfrac{\\sin\\theta + \\cos\\theta}{\\sin\\theta - \\cos\\theta}$의 값을 구하세요. (정수가 아니면 분수로 답하세요.)`,
          answer: n / d,
          hints: ["분자와 분모를 모두 $\\cos\\theta$로 나눠 보세요.", "$\\dfrac{\\sin\\theta}{\\cos\\theta} = \\tan\\theta$예요."],
          explain: `분자와 분모를 $\\cos\\theta$로 나누면 $\\dfrac{\\tan\\theta + 1}{\\tan\\theta - 1}$이에요. $\\tan\\theta = ${t}$${josaOnly(Math.abs(p), "을/를")} 넣으면 $${q === 1 && d > 0 && reduce(n, d)[1] === d ? "" : `\\dfrac{${frac(p + q, q)}}{${frac(p - q, q)}} = `}${fracEnd(n, d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "same-value-angle",
      title: "값이 같은 또 다른 각",
      level: 2,
      make: (r) => {
        const fn = r.pick(FNS);
        const a = r.int(1, 17) * 10;
        need(a !== 90);
        const ans = fn === "sin" ? 180 - a : fn === "cos" ? 360 - a : 180 + a;
        const why =
          fn === "sin"
            ? `sin은 점의 높이($y$좌표)예요. 높이가 같은 점은 $y$축에 대하여 대칭인 자리에 있어서 $180^\\circ - ${deg(a)} = ${deg(ans)}$예요.`
            : fn === "cos"
              ? `cos은 점의 가로 위치($x$좌표)예요. $x$좌표가 같은 점은 $x$축에 대하여 대칭인 자리에 있어서 $360^\\circ - ${deg(a)} = ${deg(ans)}$예요.`
              : `tan는 동경의 기울기예요. 기울기가 같은 동경은 반대쪽으로 뻗은 것이라 $${deg(a)} + 180^\\circ = ${deg(ans)}$예요.`;
        return numeric({
          prompt: `$0^\\circ \\le \\theta < 360^\\circ$에서 $${f(fn)} = ${f(fn, deg(a))}$를 만족하는 각 $\\theta$ 중 $${deg(a)}$가 아닌 것은 몇 도일까요?`,
          answer: ans,
          unit: "°",
          hints: [fn === "sin" ? "원 위에서 높이가 같은 점이 하나 더 있어요." : fn === "cos" ? "원 위에서 $x$좌표가 같은 점이 하나 더 있어요." : "기울기가 같은 동경이 하나 더 있어요.", "그 점이 어느 사분면에 있는지 먼저 생각해요."],
          explain: why,
        });
      },
    },
    {
      id: "solve-angle",
      title: "조건에 맞는 각 찾기",
      level: 3,
      make: (r) => {
        const a = r.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]);
        const fn = r.pick(FNS);
        const other = (((fn === "sin" ? 180 - a : fn === "cos" ? 360 - a : a + 180) % 360) + 360) % 360;
        const g = r.pick(FNS.filter((x) => x !== fn && signIn(x, quadrant(a)) !== signIn(x, quadrant(other))));
        const v = exact(fn, a);
        need(v !== null);
        const s = signIn(g, quadrant(a));
        const [lo, hi] = [Math.min(a, other), Math.max(a, other)];
        return numeric({
          prompt: `$0^\\circ \\le \\theta < 360^\\circ$이고 $${f(fn)} = ${v.tex}$, $${f(g)} ${s > 0 ? ">" : "<"} 0$일 때, $\\theta$는 몇 도일까요?`,
          answer: a,
          unit: "°",
          hints: [`먼저 $${f(fn)} = ${v.tex}$인 각을 모두 찾아요. 두 개 있어요.`, `그중 $${f(g)}$의 부호가 맞는 사분면의 각을 골라요.`],
          explain: `$${f(fn)} = ${v.tex}$인 각은 $${deg(lo)}$와 $${deg(hi)}$예요. $${deg(a)}$는 ${QUAD_NAME[quadrant(a)]}, $${deg(other)}$는 ${QUAD_NAME[quadrant(other)]}의 각인데, $${f(g)} ${s > 0 ? ">" : "<"} 0$인 곳은 ${QUAD_NAME[quadrant(a)]}이에요. 그래서 $\\theta = ${deg(a)}$예요.`,
        });
      },
    },
    {
      id: "product-to-sum",
      title: "곱으로 합(차) 구하기",
      level: 3,
      make: (r) => {
        const [a, b, c] = r.pick<[number, number, number]>([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25]]);
        const q = r.int(1, 4);
        const same = q === 1 || q === 3; // sin과 cos의 부호가 같다
        const prodN = (same ? 1 : -1) * a * b;
        const sign = q === 1 || q === 2 ? 1 : -1; // 제1: 합 > 0, 제2: sin − cos > 0
        const op = same ? "+" : "-";
        return numeric({
          prompt: `$\\theta$가 ${QUAD_NAME[q]}의 각이고 $\\sin\\theta\\cos\\theta = ${frac(prodN, c * c)}$일 때, $\\sin\\theta ${op} \\cos\\theta$의 값을 분수로 답하세요.`,
          answer: (sign * (a + b)) / c,
          hints: [`$(\\sin\\theta ${op} \\cos\\theta)^{2}$을 전개해 보세요.`, `${QUAD_NAME[q]}에서 sin과 cos의 부호를 보고 $\\sin\\theta ${op} \\cos\\theta$의 부호를 정해요.`],
          explain:
            `$(\\sin\\theta ${op} \\cos\\theta)^{2} = 1 ${op} 2\\sin\\theta\\cos\\theta = 1 + \\dfrac{${2 * a * b}}{${c * c}} = ${fracEnd((a + b) * (a + b), c * c, "이에요/예요")}. ` +
            `${QUAD_NAME[q]}에서는 ${q === 1 ? "sin과 cos이 모두 양수" : q === 3 ? "sin과 cos이 모두 음수" : q === 2 ? "sin은 양수, cos은 음수" : "sin은 음수, cos은 양수"}라서 $\\sin\\theta ${op} \\cos\\theta$는 ${sign > 0 ? "양수" : "음수"}예요. 그래서 값은 ${fracJosa(sign * (a + b), c, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
