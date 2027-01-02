import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, need, num, numeric, reduce, signed, term } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
type Axis = "x" | "y";
const other = (a: Axis): Axis => (a === "x" ? "y" : "x");
/** 꼭짓점이 원점인 포물선. axis가 x이면 y² = 4px, y이면 x² = 4py */
const eq = (axis: Axis, p: number, mult = 4) => `${other(axis)}^{2} = ${term(mult * p, axis)}`;
const pt = (a: number, b: number) => `(${num(a)},\\ ${num(b)})`;
/** (v − c), c가 0이면 v */
const sh = (v: string, c: number) => (c === 0 ? v : `(${v} ${signed(-c)})`);
const sq = (v: string, c: number) => (c === 0 ? `${v}^{2}` : `(${v} ${signed(-c)})^{2}`);
/** 꼭짓점 (m, n)인 포물선 */
const shifted = (axis: Axis, p: number, m: number, n: number, mult = 4) =>
  axis === "x" ? `${sq("y", n)} = ${term(mult * p, sh("x", m))}` : `${sq("x", m)} = ${term(mult * p, sh("y", n))}`;
const dirWord = (axis: Axis, p: number) => (axis === "x" ? (p > 0 ? "오른쪽" : "왼쪽") : p > 0 ? "위" : "아래");

const set: PracticeSet = {
  conceptId: "h3-parabola",
  templates: [
    {
      id: "focus-from-eq",
      title: "식에서 초점 찾기",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-8, 8);
        const axis = r.pick<Axis>(["x", "x", "y"]);
        const focus = axis === "x" ? pt(p, 0) : pt(0, p);
        return numeric({
          prompt: `포물선 $${eq(axis, p)}$의 초점의 $${axis}$좌표를 구하세요.`,
          answer: p,
          hints: [`$${other(axis)}^{2} = 4p${axis}$ 꼴과 비교해요.`, `$${axis}$ 앞의 수를 4로 나누면 $p$예요.`],
          explain: `$4p = ${4 * p}$에서 ${J(`p = ${p}`, "이에요/예요")}. 초점은 $${focus}$이고 포물선은 ${dirWord(axis, p)}${axis === "x" ? "으로" : "로"} 열려요.`,
        });
      },
    },
    {
      id: "directrix",
      title: "준선의 방정식",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-7, 7);
        const axis = r.pick<Axis>(["x", "x", "y"]);
        const o = other(axis);
        return choice(r, {
          prompt: `포물선 $${eq(axis, p)}$의 준선은 어느 것일까요?`,
          correct: `$${axis} = ${num(-p)}$`,
          wrong: [`$${axis} = ${num(p)}$`, `$${axis} = ${num(-4 * p)}$`, `$${o} = ${num(-p)}$`, `$${o} = ${num(p)}$`],
          hints: [`$4p = ${4 * p}$에서 $p$를 구해요.`, "준선은 꼭짓점을 사이에 두고 초점의 반대쪽에 있어요."],
          explain: `$4p = ${4 * p}$에서 ${J(`p = ${p}`, "이에요/예요")}. 초점은 $${axis === "x" ? pt(p, 0) : pt(0, p)}$, 준선은 꼭짓점(원점)의 반대쪽 ${J(`${axis} = ${num(-p)}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "focal-distance",
      title: "초점까지의 거리",
      level: 1,
      make: (r) => {
        const p = r.int(1, 6);
        const c = r.int(1, 9);
        const axis = r.pick<Axis>(["x", "x", "y"]);
        need(c !== p);
        return numeric({
          prompt: `포물선 $${eq(axis, p)}$ 위의 점 P의 $${axis}$좌표가 ${c}일 때, P에서 초점까지의 거리를 구하세요.`,
          answer: c + p,
          hints: ["포물선 위의 점은 초점까지의 거리와 준선까지의 거리가 같아요.", `준선은 ${J(`${axis} = ${num(-p)}`, "이에요/예요")}. P에서 준선까지의 거리를 재요.`],
          explain: `$4p = ${4 * p}$에서 $p = ${p}$이니 준선은 ${J(`${axis} = ${num(-p)}`, "이에요/예요")}. P에서 준선까지의 거리는 $${c} - (${-p}) = ${c + p}$이고, 포물선 위에서는 초점까지의 거리도 같아서 답은 ${josa(c + p, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "eq-from-focus",
      title: "초점으로 식 세우기",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-6, 6);
        const axis = r.pick<Axis>(["x", "y"]);
        const o = other(axis);
        return choice(r, {
          prompt: `꼭짓점이 원점이고 초점이 $${axis === "x" ? pt(p, 0) : pt(0, p)}$인 포물선의 방정식은 무엇일까요?`,
          correct: `$${eq(axis, p)}$`,
          wrong: [`$${eq(axis, -p)}$`, `$${eq(o, p)}$`, `$${eq(axis, p, 1)}$`, `$${eq(o, -p)}$`, `$${eq(axis, p, 2)}$`],
          hints: [`초점이 $${axis}$축 위에 있으니 $${o}^{2} = 4p${axis}$ 꼴이에요.`, `$p = ${p}$${josaOnly(Math.abs(p), "을/를")} 넣어요. $${axis}$ 앞의 수는 $4p$예요.`],
          explain: `초점이 $${axis}$축 위에 있고 $p = ${p}$이니 $${o}^{2} = 4 \\times ${p < 0 ? `(${p})` : p} \\times ${axis}$, 곧 ${J(eq(axis, p), "이에요/예요")}. ${dirWord(axis, p)}${axis === "x" ? "으로" : "로"} 열린 포물선이에요.`,
        });
      },
    },
    {
      id: "quadratic-focus",
      title: "이차함수 그래프의 초점",
      level: 2,
      make: (r) => {
        const byP = r.bool(0.6);
        const p = r.nonzero(-6, 6);
        const a = r.pick([1, 2, 3, 4, -1, -2, -3]);
        // byP: y = x²/(4p), 초점 (0, p). 아니면 y = a x², 초점 (0, 1/(4a))
        const [cn, cd] = byP ? reduce(1, 4 * p) : [a, 1];
        const coef = cd === 1 ? term(cn, "x^{2}") : `${cn < 0 ? "-" : ""}\\frac{1}{${cd}}x^{2}`;
        const [an, ad] = byP ? [p, 1] : reduce(1, 4 * a);
        const inv = byP ? `${4 * p}` : frac(1, a);
        return numeric({
          prompt: `이차함수 $y = ${coef}$의 그래프는 포물선이에요. 이 포물선의 초점의 $y$좌표를 구하세요. (정수가 아니면 분수로 답하세요.)`,
          answer: an / ad,
          hints: ["식을 $x^{2} = 4py$ 꼴로 고쳐요.", `$x^{2} = ${term(1, inv === "1" ? "y" : inv === "-1" ? "-y" : `${inv}y`)}$예요. $y$ 앞의 수가 $4p$예요.`],
          explain: `$x^{2} = ${inv === "1" ? "y" : inv === "-1" ? "-y" : `${inv}y`}$이니 $4p = ${inv}$에서 $p = ${frac(an, ad)}$${josaOnly(Math.abs(an), "이에요/예요")}. 초점은 $\\left(0,\\ ${frac(an, ad)}\\right)$이고 준선은 $y = ${frac(-an, ad)}$${josaOnly(Math.abs(an), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "shifted-focus",
      title: "꼭짓점을 옮긴 포물선의 초점",
      level: 2,
      make: (r) => {
        const p = r.pick([-3, -2, -1, 1, 2, 3]);
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-5, 5);
        const axis = r.pick<Axis>(["x", "x", "y"]);
        const f = axis === "x" ? [m + p, n] : [m, n + p];
        const wrong = axis === "x" ? [pt(-m + p, -n), pt(m, n + p), pt(m + 4 * p, n), pt(m - p, n), pt(p, 0)] : [pt(-m, -n + p), pt(m + p, n), pt(m, n + 4 * p), pt(m, n - p), pt(0, p)];
        return choice(r, {
          prompt: `포물선 $${shifted(axis, p, m, n)}$의 초점의 좌표는 무엇일까요?`,
          correct: `$${pt(f[0], f[1])}$`,
          wrong: wrong.map((w) => `$${w}$`),
          hints: ["괄호 안이 0이 되는 $x$, $y$의 값이 꼭짓점의 좌표예요. 부호를 조심해요.", `$4p = ${4 * p}$에서 $p$를 구하고, 꼭짓점에서 $${axis}$축 방향으로 $p$만큼 옮겨요.`],
          explain: `꼭짓점은 $${pt(m, n)}$이고 $4p = ${4 * p}$에서 ${J(`p = ${p}`, "이에요/예요")}. 초점은 꼭짓점에서 ${dirWord(axis, p)}${axis === "x" ? "으로" : "로"} ${Math.abs(p)}만큼 간 ${J(pt(f[0], f[1]), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "point-at-distance",
      title: "초점에서 거리가 주어진 점",
      level: 2,
      make: (r) => {
        const p = r.int(1, 4);
        const k = r.int(1, 3);
        const x0 = p * k * k;
        const y0 = 2 * p * k;
        const d = x0 + p;
        return numeric({
          prompt: `초점이 $${pt(p, 0)}$, 준선이 $x = ${-p}$인 포물선 위의 점 중 초점까지의 거리가 ${d}인 점이 있어요. 이 점의 $y$좌표가 양수일 때, 그 값을 구하세요.`,
          answer: y0,
          hints: [`초점까지의 거리는 준선까지의 거리 $x + ${p}$${josaOnly(p, "과/와")} 같아요. 먼저 $x$좌표를 구해요.`, `포물선의 방정식 $${eq("x", p)}$에 $x$좌표를 넣어요.`],
          explain: `준선까지의 거리 $x + ${p} = ${d}$에서 ${J(`x = ${x0}`, "이에요/예요")}. 포물선의 방정식은 $${eq("x", p)}$이니 $y^{2} = ${4 * p} \\times ${x0} = ${y0 * y0}$이고, 양수인 $y$는 ${josa(y0, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "build-shifted-eq",
      title: "꼭짓점과 초점으로 식 세우기",
      level: 2,
      make: (r) => {
        const p = r.pick([-3, -2, -1, 1, 2, 3]);
        const m = r.int(-4, 4);
        const n = r.int(-4, 4);
        need(m !== 0 && n !== 0);
        const axis = r.pick<Axis>(["x", "y"]);
        const f = axis === "x" ? [m + p, n] : [m, n + p];
        return choice(r, {
          prompt: `꼭짓점이 $${pt(m, n)}$이고 초점이 $${pt(f[0], f[1])}$인 포물선의 방정식은 무엇일까요?`,
          correct: `$${shifted(axis, p, m, n)}$`,
          wrong: [`$${shifted(axis, p, -m, -n)}$`, `$${shifted(other(axis), p, m, n)}$`, `$${shifted(axis, p, m, n, 1)}$`, `$${shifted(axis, -p, m, n)}$`],
          hints: [`초점이 꼭짓점의 ${dirWord(axis, p)}쪽에 있어요. 포물선은 그쪽으로 열려요.`, `꼭짓점에서 초점까지의 거리가 $|p|$예요. 꼭짓점이 $(m, n)$이면 $x$ 자리에 $x - m$, $y$ 자리에 $y - n$을 넣어요.`],
          explain: `초점이 꼭짓점에서 ${dirWord(axis, p)}${axis === "x" ? "으로" : "로"} ${Math.abs(p)}만큼 떨어져 있으니 ${J(`p = ${p}`, "이에요/예요")}. $${eq(axis, p)}$${josaOnly(axis, "을/를")} $x$축 방향으로 $${m}$, $y$축 방향으로 $${n}$만큼 평행이동하면 ${J(shifted(axis, p, m, n), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-point-sum",
      title: "두 점에서 초점까지의 거리",
      level: 3,
      make: (r) => {
        const p = r.int(1, 6);
        if (r.bool()) {
          const s = r.int(3, 15);
          return numeric({
            prompt: `포물선 $${eq("x", p)}$ 위의 두 점 A, B의 $x$좌표의 합이 ${s}예요. 초점을 F라 할 때, $\\overline{AF} + \\overline{BF}$의 값을 구하세요.`.replace(`${s}예요`, josa(s, "이에요/예요")),
            answer: s + 2 * p,
            hints: [`준선은 ${J(`x = ${-p}`, "이에요/예요")}. 초점까지의 거리를 준선까지의 거리로 바꿔요.`, `$x$좌표가 $x_1$인 점에서 초점까지의 거리는 $x_1 + ${p}$${josaOnly(p, "이에요/예요")}.`],
            explain: `준선이 $x = ${-p}$이니 $\\overline{AF} = x_1 + ${p}$, $\\overline{BF} = x_2 + ${p}$${josaOnly(p, "이에요/예요")}. 더하면 ${J(`(x_1 + x_2) + ${2 * p} = ${s} + ${2 * p} = ${s + 2 * p}`, "이에요/예요")}.`,
          });
        }
        const mid = r.int(2, 8);
        const total = 2 * mid + 2 * p;
        return numeric({
          prompt: `포물선 $${eq("x", p)}$ 위의 두 점 A, B와 초점 F에 대하여 ${J(`\\overline{AF} + \\overline{BF} = ${total}`, "이에요/예요")}. 선분 AB의 중점의 $x$좌표를 구하세요.`,
          answer: mid,
          hints: [`준선은 ${J(`x = ${-p}`, "이에요/예요")}. 초점까지의 거리를 준선까지의 거리로 바꿔요.`, "두 점의 $x$좌표의 합을 먼저 구하고 2로 나눠요."],
          explain: `$\\overline{AF} + \\overline{BF} = (x_1 + ${p}) + (x_2 + ${p}) = ${total}$에서 ${J(`x_1 + x_2 = ${total - 2 * p}`, "이에요/예요")}. 중점의 $x$좌표는 ${J(`\\frac{x_1 + x_2}{2} = ${mid}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "min-path",
      title: "초점을 거쳐 가는 가장 짧은 길",
      level: 3,
      make: (r) => {
        const p = r.int(1, 4);
        const ax = r.int(2, 9);
        const ay = r.nonzero(-4, 4);
        need(ay * ay < 4 * p * ax && ax !== p);
        return numeric({
          prompt: `포물선 $${eq("x", p)}$ 위를 움직이는 점 P와 초점 F, 점 $A${pt(ax, ay)}$에 대하여 $\\overline{PA} + \\overline{PF}$의 최솟값을 구하세요.`,
          answer: ax + p,
          hints: ["P에서 준선에 내린 수선의 발을 H라 하면 $\\overline{PF} = \\overline{PH}$예요.", "$\\overline{PA} + \\overline{PH}$는 A, P, H가 한 직선 위에 있을 때 가장 짧아요."],
          explain: `포물선 위에서 $\\overline{PF} = \\overline{PH}$이니 $\\overline{PA} + \\overline{PF} = \\overline{PA} + \\overline{PH}$예요. 이 길은 A에서 준선 $x = ${-p}$에 곧게 수직으로 갈 때 가장 짧고, 그 길이는 ${J(`${ax} - (${-p}) = ${ax + p}`, "이에요/예요")}. ($${ay * ay} < ${4 * p} \\times ${ax}$라서 A는 포물선 안쪽에 있어요.)`,
        });
      },
    },
  ],
};
export default set;
