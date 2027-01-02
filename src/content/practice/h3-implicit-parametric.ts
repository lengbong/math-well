import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, linear, need, num, numeric, reduce, signed, term } from "@/lib/practice";

const FR = " (정수가 아니면 분수로 답하세요.)";
/** 분수(또는 정수) 값 뒤에 조사를 붙인다 */
const fj = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
const ang = (n: number, d: number) => `\\frac{${n === 1 ? "" : n}\\pi}{${d}}`;

const set: PracticeSet = {
  conceptId: "h3-implicit-parametric",
  templates: [
    {
      id: "circle-slope",
      title: "원 위의 점에서 접선의 기울기",
      level: 1,
      make: (r) => {
        const [a, b, h] = r.pick([...TRIPLES, [6, 8, 10] as [number, number, number]]);
        const [u, v] = r.bool() ? [a, b] : [b, a];
        const [x0, y0] = [u * r.pick([1, -1]), v * r.pick([1, -1])];
        return numeric({
          prompt: `원 $x^2 + y^2 = ${h * h}$ 위의 점 $(${x0}, ${y0})$에서 접선의 기울기를 분수로 답하세요.`,
          answer: -x0 / y0,
          hints: ["$y$를 $x$의 함수로 보고 양변을 $x$에 대해 미분해요. $(y^2)' = 2y \\frac{dy}{dx}$예요.", "$2x + 2y\\frac{dy}{dx} = 0$에서 $\\frac{dy}{dx}$를 구해요."],
          explain: `양변을 $x$에 대해 미분하면 $2x + 2y\\frac{dy}{dx} = 0$이므로 $\\frac{dy}{dx} = -\\frac{x}{y}$예요. 점 $(${x0}, ${y0})$을 넣으면 $-\\frac{${x0}}{${y0}}$, 곧 ${fj(-x0, y0, "이에요/예요")}.`.replace(`, ${y0})$을`, `, ${y0})$${josaOnly(y0, "을/를")}`),
        });
      },
    },
    {
      id: "param-poly",
      title: "매개변수로 나타낸 곡선의 기울기",
      level: 1,
      make: (r) => {
        const a = r.int(-4, 4);
        const b = r.nonzero(-6, 6);
        const k = r.nonzero(-2, 3);
        const dx = 2 * k + a;
        const dy = 3 * k * k + b;
        need(dx !== 0 && dy !== 0);
        const x = linear([[1, "t^2"], [a, "t"]]);
        const y = linear([[1, "t^3"], [b, "t"]]);
        return numeric({
          prompt: `매개변수 $t$로 나타낸 곡선 $x = ${x}$, $y = ${y}$에서 $t = ${k}$일 때 접선의 기울기 $\\frac{dy}{dx}$를 구하세요.${FR}`,
          answer: dy / dx,
          hints: ["$\\frac{dy}{dx} = \\frac{dy}{dt} \\div \\frac{dx}{dt}$예요(세로 빠르기 ÷ 가로 빠르기).", `$\\frac{dx}{dt} = ${linear([[2, "t"], [a, ""]])}$, $\\frac{dy}{dt} = ${linear([[3, "t^2"], [b, ""]])}$`],
          explain: `$\\frac{dx}{dt} = ${linear([[2, "t"], [a, ""]])}$, $\\frac{dy}{dt} = ${linear([[3, "t^2"], [b, ""]])}$${josaOnly(b, "이에요/예요")}. ${josa(`$t = ${k}$`, "을/를")} 넣으면 각각 $${dx}$, $${dy}$이므로 $\\frac{dy}{dx} = \\frac{${dy}}{${dx}}$, 곧 ${fj(dy, dx, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "inverse-basic",
      title: "역함수의 미분계수",
      level: 1,
      make: (r) => {
        const [a, b] = r.sample([-3, -2, -1, 1, 2, 3, 4, 5, 6], 2);
        const m = r.pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]);
        const s = r.pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]);
        need(m !== s);
        const facts = r.shuffle([`f(${a}) = ${b}`, `f'(${a}) = ${m}`, `f'(${b}) = ${s}`]);
        return numeric({
          prompt: `미분가능한 함수 $f(x)$의 역함수 $f^{-1}(x)$가 있고, ${facts.map((t) => `$${t}$`).join(", ")}${josaOnly(facts[2].slice(-1), "이에요/예요")}. $(f^{-1})'(${b})$의 값을 분수로 답하세요.`,
          answer: 1 / m,
          hints: [`$f(${a}) = ${b}$이면 $f^{-1}(${b}) = ${a}$${josaOnly(a, "이에요/예요")}.`, "역함수의 기울기는 원래 함수의 기울기의 역수예요. 어느 점에서의 기울기를 써야 할까요?"],
          explain: `$f(${a}) = ${b}$이므로 $f^{-1}(${b}) = ${a}$이고, $(f^{-1})'(${b}) = \\frac{1}{f'(${a})} = ${frac(1, m)}$이에요. ${josa(`$f'(${b})$`, "이/가")} 아니라 ${josa(`$f'(${a})$`, "을/를")} 써야 해요.`,
        });
      },
    },
    {
      id: "param-trig",
      title: "타원을 그리는 점의 기울기",
      level: 2,
      make: (r) => {
        const [a, b] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
        const [tn, sign] = r.pick([[1, -1], [3, 1], [5, -1], [7, 1]]);
        const t = ang(tn, 4);
        const swap = r.bool();
        const x = swap ? term(a, "\\sin t") : term(a, "\\cos t");
        const y = swap ? term(b, "\\cos t") : term(b, "\\sin t");
        const dx = swap ? term(a, "\\cos t") : term(-a, "\\sin t");
        const dy = swap ? term(-b, "\\sin t") : term(b, "\\cos t");
        const ratio = swap ? `-\\frac{${term(b, "\\sin t")}}{${term(a, "\\cos t")}}` : `-\\frac{${term(b, "\\cos t")}}{${term(a, "\\sin t")}}`;
        return numeric({
          prompt: `매개변수 $t$로 나타낸 곡선 $x = ${x}$, $y = ${y}$에서 $t = ${t}$일 때 접선의 기울기 $\\frac{dy}{dx}$를 구하세요.${FR}`,
          answer: (sign * b) / a,
          hints: [`$\\frac{dx}{dt} = ${dx}$, $\\frac{dy}{dt} = ${dy}$`, `$t = ${t}$일 때 $\\sin t$와 $\\cos t$는 절댓값이 같아요. 부호만 잘 따져요.`],
          explain: `$\\frac{dy}{dx} = \\frac{${dy}}{${dx}} = ${ratio}$예요. $t = ${t}$일 때 $${swap ? "\\tan t" : "\\frac{\\cos t}{\\sin t}"} = ${-sign}$이므로 기울기는 ${fj(sign * b, a, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "implicit-expression",
      title: "음함수의 미분법으로 dy/dx 구하기",
      level: 2,
      make: (r) => {
        const [a, b] = r.sample([1, 2, 3, 4, 5, 6, 7], 2);
        const c = r.int(2, 30);
        const minus = r.bool(0.4);
        const g = gcd(a, b);
        const [p, q] = [a / g, b / g];
        const f = (neg: boolean, n: string, d: string) => `$${neg ? "-" : ""}\\frac{${n}}{${d}}$`;
        const px = term(p, "x");
        const qy = term(q, "y");
        return choice(r, {
          prompt: `곡선 $${term(a, "x^2")} ${minus ? "-" : "+"} ${term(b, "y^2")} = ${c}$에서 $\\frac{dy}{dx}$를 구하면 무엇일까요? (단, $y \\ne 0$)`,
          correct: f(!minus, px, qy),
          wrong: [f(minus, px, qy), f(!minus, qy, px), f(!minus, "x", "y"), f(minus, qy, px), f(minus, "x", "y")],
          hints: ["$y$를 $x$의 함수로 보고 양변을 $x$에 대해 미분해요.", `$(y^2)' = 2y\\frac{dy}{dx}$예요. $y$가 들어간 항에는 $\\frac{dy}{dx}$가 붙어요.`],
          explain: `양변을 $x$에 대해 미분하면 $${term(2 * a, "x")} ${minus ? "-" : "+"} ${term(2 * b, "y")}\\frac{dy}{dx} = 0$이에요. $\\frac{dy}{dx}$에 대해 풀면 $\\frac{dy}{dx} = ${!minus ? "-" : ""}\\frac{${term(2 * a, "x")}}{${term(2 * b, "y")}} = ${!minus ? "-" : ""}\\frac{${px}}{${qy}}$예요.`,
        });
      },
    },
    {
      id: "implicit-general",
      title: "xy가 섞인 곡선의 접선의 기울기",
      level: 2,
      make: (r) => {
        const [a, c] = [r.int(1, 3), r.int(1, 3)];
        const b = r.nonzero(-3, 3);
        const [p, q] = [r.nonzero(-3, 3), r.nonzero(-3, 3)];
        const k = a * p * p + b * p * q + c * q * q;
        const N = -(2 * a * p + b * q);
        const D = b * p + 2 * c * q;
        need(k !== 0 && N !== 0 && D !== 0);
        const lhs = linear([[a, "x^2"], [b, "xy"], [c, "y^2"]]);
        return numeric({
          prompt: `곡선 $${lhs} = ${k}$ 위의 점 $(${p}, ${q})$에서 접선의 기울기를 구하세요.${FR}`,
          answer: N / D,
          hints: ["양변을 $x$에 대해 미분해요. $xy$는 곱의 미분법으로 $y + x\\frac{dy}{dx}$가 돼요.", "미분한 식에 점의 좌표를 먼저 넣으면 계산이 쉬워요."],
          explain: `양변을 $x$에 대해 미분하면 $${term(2 * a, "x")} ${b > 0 ? "+" : "-"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}\\left(y + x\\frac{dy}{dx}\\right) + ${term(2 * c, "y")}\\frac{dy}{dx} = 0$이에요. $x = ${p}$, $y = ${q}$를 넣고 정리하면 $${term(D, "\\frac{dy}{dx}")} = ${N}$이므로 기울기는 ${fj(N, D, "이에요/예요")}.`.replace(`$y = ${q}$를`, josa(`$y = ${q}$`, "을/를")),
        });
      },
    },
    {
      id: "inverse-cubic",
      title: "삼차함수의 역함수의 미분계수",
      level: 2,
      make: (r) => {
        const a = r.int(1, 6);
        const b = r.int(-5, 5);
        const p = r.pick([-2, -1, 0, 1, 2]);
        const c = p ** 3 + a * p + b;
        const m = 3 * p * p + a;
        need(m > 1);
        const f = linear([[1, "x^3"], [a, "x"], [b, ""]]);
        return numeric({
          prompt: `함수 $f(x) = ${f}$의 역함수 $f^{-1}(x)$에 대하여 $(f^{-1})'(${c})$의 값을 분수로 답하세요.`,
          answer: 1 / m,
          hints: [`먼저 $f(a) = ${c}$인 $a$를 찾아요. 작은 정수를 넣어 봐요.`, "$(f^{-1})'(b) = \\frac{1}{f'(a)}$ (단, $f(a) = b$)"],
          explain: `$f(${p}) = ${c}$이므로 $f^{-1}(${c}) = ${p}$${josaOnly(p, "이에요/예요")}. $f'(x) = ${linear([[3, "x^2"], [a, ""]])}$에서 $f'(${p}) = ${m}$이므로 $(f^{-1})'(${c}) = \\frac{1}{f'(${p})} = \\frac{1}{${m}}$이에요.`,
        });
      },
    },
    {
      id: "circle-reverse",
      title: "기울기가 주어진 원 위의 점",
      level: 3,
      make: (r) => {
        const [a, b, h] = r.pick(TRIPLES);
        const [u, v] = r.bool() ? [a, b] : [b, a];
        const m = r.int(1, 3);
        const second = r.bool();
        const R = h * m;
        need(R <= 39);
        const x0 = (second ? -1 : 1) * u * m;
        const y0 = v * m;
        const slope = `${second ? "" : "-"}\\frac{${u}}{${v}}`;
        return numeric({
          prompt: `원 $x^2 + y^2 = ${R * R}$ 위의 제${second ? 2 : 1}사분면의 점에서 그은 접선의 기울기가 $${slope}$일 때, 이 점의 $x$좌표를 구하세요.`,
          answer: x0,
          hints: ["원 위의 점 $(x, y)$에서 접선의 기울기는 $-\\frac{x}{y}$예요.", `$-\\frac{x}{y} = ${slope}$에서 $x$와 $y$의 비를 구하고, 원의 식에 넣어요.`],
          explain: `$\\frac{dy}{dx} = -\\frac{x}{y} = ${slope}$이므로 $x = ${second ? "-" : ""}${u}k$, $y = ${v}k$ ($k > 0$)로 놓을 수 있어요. 원의 식에 넣으면 $${u * u + v * v}k^2 = ${R * R}$에서 $k = ${m}$이고, ${josa(`$x = ${x0}$`, "이에요/예요")}. 이 점은 $(${x0}, ${y0})$이에요.`.replace(`, ${y0})$이에요`, `, ${y0})$${josaOnly(y0, "이에요/예요")}`),
        });
      },
    },
    {
      id: "param-tangent-intercept",
      title: "매개변수 곡선의 접선의 y절편",
      level: 3,
      make: (r) => {
        const k = r.pick([1, -1]);
        const b = r.pick([-7, -5, -1, 1, 3, 5, 7, 9]);
        const a = r.nonzero(-5, 6);
        const m = (3 + b) / (2 * k);
        const x0 = 1 + a;
        const y0 = k * (1 + b);
        const ans = y0 - m * x0;
        need(x0 !== 0);
        const x = `t^2 ${signed(a)}`;
        const y = linear([[1, "t^3"], [b, "t"]]);
        return numeric({
          prompt: `매개변수 $t$로 나타낸 곡선 $x = ${x}$, $y = ${y}$ 위의 $t = ${k}$에 대응하는 점에서 그은 접선의 $y$절편을 구하세요.`,
          answer: ans,
          hints: ["접점의 좌표와 접선의 기울기 $\\frac{dy}{dx} = \\frac{dy}{dt} \\div \\frac{dx}{dt}$를 먼저 구해요.", "접선의 방정식을 세우고 $x = 0$을 넣어요."],
          explain: `$t = ${k}$일 때 접점은 $(${x0}, ${y0})$이고, $\\frac{dx}{dt} = 2t = ${2 * k}$, $\\frac{dy}{dt} = ${linear([[3, "t^2"], [b, ""]])} = ${3 + b}$이므로 기울기는 ${josa(`$${m}$`, "이에요/예요")}. 접선 $y = ${m === 1 ? "" : m === -1 ? "-" : m}(x ${signed(-x0)}) ${signed(y0)}$에 $x = 0$을 넣으면 $y$절편은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
