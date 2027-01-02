import type { PracticeSet } from "@/content/types";
import { choice, josa, lcm, linear, need, num, numeric, paren, pickOne, signed, term } from "@/lib/practice";

/** 일차식 ax + b */
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
/** 이어 붙이는 x항: "+ 3x", "- x" */
const signedX = (c: number) => `${c < 0 ? "-" : "+"} ${term(Math.abs(c), "x")}`;
/** ax + b에 x = s를 넣는 계산식 */
const sub = (a: number, b: number, s: number) => `${num(a)} \\times ${paren(s)} ${signed(b)}`.trim();

const KINDS = ["일차방정식이에요", "항등식이라 일차방정식이 아니에요", "$x^2$ 항이 남아 일차방정식이 아니에요", "$x$가 사라지고 거짓인 등식이 돼요"];

const set: PracticeSet = {
  conceptId: "m1-linear-equation",
  templates: [
    {
      id: "transpose",
      title: "바르게 이항하기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 8);
        const c = r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((v) => v !== a));
        const b = r.nonzero(-9, 9);
        const d = r.nonzero(-9, 9);
        const opt = (sc: number, sb: number) => `$${term(a, "x")} ${signedX(sc * c)} = ${num(d)} ${signed(sb * b)}$`;
        return choice(r, {
          prompt: `방정식 $${lin(a, b)} = ${lin(c, d)}$에서 $x$항은 좌변으로, 상수항은 우변으로 이항한 식은 무엇일까요?`,
          correct: opt(-1, -1),
          wrong: [opt(1, -1), opt(-1, 1), opt(1, 1)],
          hints: ["이항하면 그 항의 부호가 바뀌어요.", `우변의 $${term(c, "x")}$와 좌변의 $${num(b)}$, 두 항이 자리를 옮겨요.`],
          explain: `우변의 $${term(c, "x")}$는 좌변으로 가며 $${term(-c, "x")}$가 되고, 좌변의 ${josa(`$${num(b)}$`, "은/는")} 우변으로 가며 ${josa(`$${num(-b)}$`, "이/가")} 돼요. 그래서 ${opt(-1, -1)}이고, 정리하면 ${josa(`$${term(a - c, "x")} = ${num(d - b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "solve-basic",
      title: "ax + b = c 풀기",
      level: 1,
      make: (r) => {
        const a = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]);
        const x = r.nonzero(-9, 9);
        const b = r.nonzero(-12, 12);
        const c = a * x + b;
        need(c !== 0);
        return numeric({
          prompt: `방정식 $${lin(a, b)} = ${num(c)}$의 해를 구해 보세요.`,
          answer: x,
          hints: [`상수항 ${josa(`$${num(b)}$`, "을/를")} 우변으로 이항해요.`, `그다음 양변을 $x$의 계수 ${josa(`$${num(a)}$`, "으로/로")} 나눠요.`],
          explain: `이항하면 $${term(a, "x")} = ${num(c)} ${signed(-b)} = ${num(c - b)}$이고, 양변을 ${josa(`$${num(a)}$`, "으로/로")} 나누면 ${josa(`$x = ${num(x)}$`, "이에요/예요")}. 확인: ${josa(`$${sub(a, b, x)} = ${num(c)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "solve-both-sides",
      title: "양변에 x가 있는 방정식",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-5, 8);
        const c = r.nonzero(-5, 6);
        const x = r.nonzero(-8, 8);
        const b = r.nonzero(-12, 12);
        const d = (a - c) * x + b;
        need(a !== c && Math.abs(a - c) !== 1 && d !== 0 && Math.abs(d) <= 20);
        const left = r.bool(0.3) ? linear([[b, ""], [a, "x"]]) : lin(a, b);
        return numeric({
          prompt: `방정식 $${left} = ${lin(c, d)}$의 해를 구해 보세요.`,
          answer: x,
          hints: ["$x$항은 좌변으로, 상수항은 우변으로 이항해요. 건너가는 항은 부호가 바뀌어요.", "양변을 정리해 $ax = b$ 꼴로 만든 다음 $a$로 나눠요."],
          explain: `이항하면 $${term(a, "x")} ${signedX(-c)} = ${num(d)} ${signed(-b)}$, 정리하면 $${term(a - c, "x")} = ${num(d - b)}$이므로 ${josa(`$x = ${num(x)}$`, "이에요/예요")}. 확인: 양변의 값이 모두 ${josa(`$${num(a * x + b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "classify",
      title: "일차방정식인지 가려내기",
      level: 2,
      make: (r) => {
        const kind = r.pick([0, 0, 1, 2, 3]);
        const a = r.int(2, 7);
        const b = r.nonzero(-8, 8);
        const d = r.nonzero(-8, 8);
        need(b !== d);
        let eq: string;
        let why: string;
        if (kind === 0) {
          if (r.bool()) {
            const c = r.int(1, 6);
            need(c !== a);
            eq = `${lin(a, b)} = ${lin(c, d)}`;
            why = `모든 항을 좌변으로 옮겨 정리하면 $${lin(a - c, b - d)} = 0$이에요. (일차식) $= 0$ 꼴이니 일차방정식이에요.`;
          } else {
            eq = `x^2 ${signedX(a)} = x^2 ${signed(d)}`;
            why = `$x^2$이 보이지만 모든 항을 좌변으로 옮기면 $x^2$끼리 사라져 $${lin(a, -d)} = 0$이 돼요. (일차식) $= 0$ 꼴이니 일차방정식이에요.`;
          }
        } else if (kind === 1) {
          if (r.bool()) {
            eq = `${lin(a, b)} = ${linear([[b, ""], [a, "x"]])}`;
          } else {
            eq = `${a}(x ${signed(b)}) = ${lin(a, a * b)}`;
          }
          why = "양변을 정리하면 좌변과 우변이 똑같은 식이에요. 모든 항을 좌변으로 옮기면 $0 = 0$이 되는 항등식이라 일차방정식이 아니에요.";
        } else if (kind === 2) {
          if (r.bool()) {
            eq = `x^2 ${signed(b)} = 0`;
            why = "좌변에 차수가 2인 항 $x^2$이 그대로 남아 있어요. (일차식) $= 0$ 꼴이 아니라서 일차방정식이 아니에요.";
          } else {
            eq = `x^2 = ${lin(a, b)}`;
            why = `모든 항을 좌변으로 옮기면 $x^2 ${signedX(-a)} ${signed(-b)} = 0$이에요. 차수가 2인 항이 남아서 일차방정식이 아니에요.`;
          }
        } else {
          eq = `${lin(a, b)} = ${lin(a, d)}`;
          why = `모든 항을 좌변으로 옮기면 $x$항이 사라지고 $${num(b - d)} = 0$이 남아요. $x$에 어떤 수를 넣어도 거짓이라 일차방정식이 아니에요.`;
        }
        return pickOne({
          prompt: `등식 ${josa(`$${eq}$`, "을/를")} 정리해 보고, 알맞은 설명을 골라 보세요.`,
          choices: KINDS,
          correct: KINDS[kind],
          hints: ["모든 항을 좌변으로 옮겨 정리해요.", "정리한 식이 $ax + b = 0$ ($a \\ne 0$) 꼴이면 일차방정식이에요."],
          explain: why,
        });
      },
    },
    {
      id: "parentheses",
      title: "괄호가 있는 방정식",
      level: 2,
      make: (r) => {
        const k = r.pick([-4, -3, -2, 2, 3, 4, 5, 6]);
        const m = r.nonzero(-6, 6);
        const x = r.nonzero(-7, 9);
        const c = r.pick([-3, -2, -1, 1, 2, 3, 4].filter((v) => v !== k));
        const twoSided = r.bool(0.4);
        // k(x + m) = cx + d  또는  k(x + m) = c(x + n)
        const d = k * (x + m) - c * x;
        const n = d / c;
        need(d !== 0 && Math.abs(d) <= 30);
        need(!twoSided || (Math.abs(c) !== 1 && Number.isInteger(n) && Math.abs(n) <= 9));
        const right = twoSided ? `${num(c)}(x ${signed(n)})` : lin(c, d);
        return numeric({
          prompt: `방정식 $${num(k)}(x ${signed(m)}) = ${right}$의 해를 구해 보세요.`,
          answer: x,
          hints: ["분배법칙으로 괄호부터 풀어요. 괄호 안의 모든 항에 곱해요.", "그다음은 이항 → 정리 → 나누기예요."],
          explain: `괄호를 풀면 $${lin(k, k * m)} = ${lin(c, d)}$ 꼴이에요. 이항하면 $${term(k - c, "x")} = ${num(d - k * m)}$이므로 ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "decimal",
      title: "계수가 소수인 방정식",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const c = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== a));
        const x = r.nonzero(-6, 9);
        const b = r.nonzero(-25, 25);
        const d = (a - c) * x + b;
        need(b % 10 !== 0 && d % 10 !== 0 && Math.abs(d) <= 40 && Math.abs(b) !== 1 && Math.abs(d) !== 1);
        const dec = (p: number, q: number) => linear([[p / 10, "x"], [q / 10, ""]]);
        return numeric({
          prompt: `방정식 $${dec(a, b)} = ${dec(c, d)}$의 해를 구해 보세요.`,
          answer: x,
          hints: ["양변에 10을 곱해 계수를 모두 정수로 바꿔요.", "모든 항에 빠짐없이 10을 곱해요."],
          explain: `양변에 10을 곱하면 $${lin(a, b)} = ${lin(c, d)}$ 꼴이에요. 이항하면 $${term(a - c, "x")} = ${num(d - b)}$이므로 ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "clear-denominators",
      title: "분모 없애기",
      level: 2,
      make: (r) => {
        const [m, n] = r.pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [2, 4], [4, 2], [3, 6], [6, 3], [4, 6], [6, 4], [3, 5]] as const);
        const L = lcm(m, n);
        const b = r.nonzero(-5, 5);
        const d = r.nonzero(-5, 5);
        need(b !== d);
        const eq = `\\frac{x}{${m}} ${signed(b)} = \\frac{x}{${n}} ${signed(d)}`;
        const opt = (p: number, q: number, u: number, v: number) => `$${lin(p, u)} = ${lin(q, v)}$`;
        return choice(r, {
          prompt: `방정식 $${eq}$의 양변에 ${josa(L, "을/를")} 곱한 식은 무엇일까요?`,
          correct: opt(L / m, L / n, L * b, L * d),
          wrong: [opt(L / m, L / n, b, d), opt(L / m, L / n, L * b, d), opt(L / m, L / n, b, L * d), opt(m, n, L * b, L * d)],
          hints: [`곱하는 수는 두 분모 ${m}, ${n}의 최소공배수예요.`, "분수가 아닌 상수항에도 똑같이 곱해야 해요."],
          explain: `$\\frac{x}{${m}} \\times ${L} = ${term(L / m, "x")}$, $\\frac{x}{${n}} \\times ${L} = ${term(L / n, "x")}$이고, 상수항도 $${paren(b)} \\times ${L} = ${num(L * b)}$, ${josa(`$${paren(d)} \\times ${L} = ${num(L * d)}$`, "으로/로")} 바뀌어요. 상수항에 곱하는 것을 빠뜨리기 쉬워요.`,
        });
      },
    },
    {
      id: "fraction-numerator",
      title: "분자가 일차식인 방정식",
      level: 3,
      make: (r) => {
        const [m, n] = r.pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3]] as const);
        const L = m * n;
        const [a, c] = [r.int(1, 4), r.int(1, 3)];
        const x = r.nonzero(-7, 9);
        const s = r.bool(0.65) ? -1 : 1;
        // 두 분자가 각각 분모로 나누어떨어지게 상수항을 고른다
        const bs = [-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7];
        const bc = bs.filter((v) => (a * x + v) % m === 0);
        const dc = bs.filter((v) => (c * x + v) % n === 0);
        need(bc.length > 0 && dc.length > 0);
        const b = r.pick(bc);
        const d = r.pick(dc);
        const e = (a * x + b) / m + (s * (c * x + d)) / n;
        const k1 = n * a + s * m * c;
        const k0 = n * b + s * m * d;
        need(k1 !== 0 && Math.abs(k1) !== 1 && e !== 0 && Math.abs(e) <= 9);
        const op = s < 0 ? "-" : "+";
        return numeric({
          prompt: `다음 방정식의 해를 구해 보세요.\n\n$$\\frac{${lin(a, b)}}{${m}} ${op} \\frac{${lin(c, d)}}{${n}} = ${num(e)}$$`,
          answer: x,
          hints: [`양변에 두 분모의 최소공배수 ${josa(L, "을/를")} 곱해요.`, "분자가 식이면 괄호를 씌운 채로 곱한 뒤 분배법칙으로 풀어요."],
          explain: `양변에 ${josa(L, "을/를")} 곱하면 $${n}(${lin(a, b)}) ${op} ${m}(${lin(c, d)}) = ${num(e * L)}$ 꼴이에요. 괄호를 풀어 정리하면 $${lin(k1, k0)} = ${num(e * L)}$, 곧 $${term(k1, "x")} = ${num(e * L - k0)}$이므로 ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "constant-from-solution",
      title: "해가 주어졌을 때 상수 구하기",
      level: 3,
      make: (r) => {
        const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
        const s = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const c = r.pick([1, 2, 3, 4, 5].filter((v) => v !== a));
        const b = r.nonzero(-9, 9);
        const d = a * s + b - c * s;
        need(d !== 0 && Math.abs(d) <= 25);
        const rhs = c * s + d;
        return numeric({
          prompt: `$x$에 대한 일차방정식 $ax ${signed(b)} = ${lin(c, d)}$의 해가 ${josa(`$x = ${num(s)}$`, "일/일")} 때, 상수 $a$의 값을 구해 보세요.`,
          answer: a,
          hints: [`해를 방정식에 넣으면 참이 돼요. $x$ 자리에 ${josa(`$${num(s)}$`, "을/를")} 넣어요.`, "그러면 $a$에 대한 일차방정식이 돼요."],
          explain: `${josa(`$x = ${num(s)}$`, "을/를")} 대입하면 $${term(s, "a")} ${signed(b)} = ${sub(c, d, s)} = ${num(rhs)}$ 꼴이에요. 이항하면 $${term(s, "a")} = ${num(rhs - b)}$이므로 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
