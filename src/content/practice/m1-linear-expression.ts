import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, linear, need, num, paren, term } from "@/lib/practice";

/** 일차식 ax + b */
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
/** 곱셈식 가운데 들어가는 항: 음수면 괄호 */
const pterm = (c: number, v: string) => (c < 0 ? `(${term(c, v)})` : term(c, v));

const set: PracticeSet = {
  conceptId: "m1-linear-expression",
  templates: [
    {
      id: "coef-const",
      title: "계수와 상수항",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const b = r.nonzero(-9, 9);
        need(Math.abs(a) !== Math.abs(b));
        return choice(r, {
          prompt: `일차식 $${lin(a, b)}$에서 $x$의 계수와 상수항을 차례로 쓴 것은 무엇일까요?`,
          correct: `$${num(a)}$, $${num(b)}$`,
          wrong: [`$${num(-a)}$, $${num(b)}$`, `$${num(a)}$, $${num(-b)}$`, `$${num(b)}$, $${num(a)}$`, `$${num(-a)}$, $${num(-b)}$`],
          hints: ["계수는 $x$에 곱해진 수, 상수항은 수로만 된 항이에요.", "앞에 붙은 부호까지 함께 읽어요."],
          explain: `$x$에 곱해진 수는 $${num(a)}$${Math.abs(a) === 1 ? `($${term(a, "x")} = ${paren(a)} \\times x$)` : ""}이고, 수로만 된 항은 ${josa(`$${num(b)}$`, "이에요/예요")}. 계수와 상수항에는 부호도 함께 붙어요.`,
        });
      },
    },
    {
      id: "like-term",
      title: "동류항 찾기",
      level: 1,
      make: (r) => {
        const c = r.nonzero(-9, 9);
        const c2 = r.nonzero(-9, 9);
        need(c !== c2 && Math.abs(c) !== 1);
        return choice(r, {
          prompt: `다음 중 $${term(c, "x")}$와 동류항인 것은 무엇일까요?`,
          correct: `$${term(c2, "x")}$`,
          wrong: [`$${term(c, "x^2")}$`, `$${num(c)}$`, `$${term(c, "y")}$`, `$${term(c2, "x^2")}$`],
          hints: ["동류항은 문자와 차수가 모두 같은 항이에요.", "계수는 달라도 괜찮아요."],
          explain: `$${term(c, "x")}$는 문자가 $x$이고 차수가 1인 항이에요. $${term(c2, "x")}$도 문자 $x$, 차수 1이라 동류항이에요. $${term(c, "x^2")}$은 차수가 다르고, $${term(c, "y")}$는 문자가 다르고, ${josa(`$${num(c)}$`, "은/는")} 상수항이에요.`,
        });
      },
    },
    {
      id: "combine-like",
      title: "동류항끼리 모으기",
      level: 1,
      make: (r) => {
        const [a, c] = [r.nonzero(-7, 9), r.nonzero(-7, 9)];
        const [b, d] = [r.nonzero(-9, 9), r.nonzero(-9, 9)];
        need(a + c !== 0 && b + d !== 0 && a - c !== 0 && b - d !== 0 && a + b + c + d !== 0);
        const expr = linear([[a, "x"], [b, ""], [c, "x"], [d, ""]]);
        return choice(r, {
          prompt: `다음 식을 간단히 한 것은 무엇일까요?\n\n$$${expr}$$`,
          correct: `$${lin(a + c, b + d)}$`,
          wrong: [`$${term(a + b + c + d, "x")}$`, `$${lin(a - c, b + d)}$`, `$${lin(a + c, b - d)}$`, `$${lin(a - c, b - d)}$`],
          hints: ["$x$가 있는 항끼리, 상수항끼리 따로 모아요.", `$${term(a, "x")}$와 $${term(c, "x")}$의 계수를 더해요.`],
          explain: `$x$ 항끼리 모으면 $${term(a, "x")} ${c < 0 ? "-" : "+"} ${term(Math.abs(c), "x")} = ${term(a + c, "x")}$, 상수항끼리 모으면 ${josa(`$${num(b)} ${d < 0 ? "-" : "+"} ${Math.abs(d)} = ${num(b + d)}$`, "이에요/예요")}. 그래서 ${josa(`$${lin(a + c, b + d)}$`, "이에요/예요")}. $x$ 항과 상수항은 합칠 수 없어요.`,
        });
      },
    },
    {
      id: "distribute",
      title: "괄호 풀기(분배법칙)",
      level: 2,
      make: (r) => {
        const k = r.pick([-6, -5, -4, -3, -2, -1, -1, 2, 3, 4, 5, 6]);
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-7, 7);
        const expr = `${k === -1 ? "-" : num(k)}(${lin(a, b)})`;
        return choice(r, {
          prompt: `$${expr}$의 괄호를 풀어 계산한 것은 무엇일까요?`,
          correct: `$${lin(k * a, k * b)}$`,
          wrong: [`$${lin(k * a, b)}$`, `$${lin(k * a, -k * b)}$`, `$${lin(-k * a, k * b)}$`, `$${lin(a, k * b)}$`],
          hints: [k === -1 ? "괄호 앞의 $-$는 $-1$을 곱한다는 뜻이에요. 괄호 안의 **모든 항**에 곱해요." : "괄호 앞의 수를 괄호 안의 **모든 항**에 곱해요.", `$${paren(k)} \\times ${paren(b)}$의 부호를 잘 봐요.`],
          explain: `$${paren(k)} \\times ${pterm(a, "x")} = ${term(k * a, "x")}$, ${josa(`$${paren(k)} \\times ${paren(b)} = ${num(k * b)}$`, "이라서/라서")} ${josa(`$${expr} = ${lin(k * a, k * b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "add-subtract",
      title: "일차식의 덧셈과 뺄셈",
      level: 2,
      make: (r) => {
        const k = r.pick([-1, -2, -3, -4, -2, -3, 2, 3]);
        const [a, c] = [r.nonzero(-5, 6), r.nonzero(-4, 4)];
        const [b, d] = [r.nonzero(-8, 8), r.nonzero(-6, 6)];
        need(a + k * c !== 0 && a - k * c !== 0 && b + k * d !== 0 && b - k * d !== 0);
        const ak = Math.abs(k);
        const expr = `(${lin(a, b)}) ${k < 0 ? "-" : "+"} ${ak === 1 ? "" : ak}(${lin(c, d)})`;
        const opened = linear([[a, "x"], [b, ""], [k * c, "x"], [k * d, ""]]);
        return choice(r, {
          prompt: `다음 식을 간단히 한 것은 무엇일까요?\n\n$$${expr}$$`,
          correct: `$${lin(a + k * c, b + k * d)}$`,
          wrong: [`$${lin(a + k * c, b - k * d)}$`, `$${lin(a - k * c, b - k * d)}$`, `$${lin(a - k * c, b + k * d)}$`, `$${lin(a + k * c, b + d)}$`],
          hints: ["먼저 괄호를 풀어요. 빼는 괄호는 안의 부호가 모두 바뀌어요.", "그다음 $x$ 항끼리, 상수항끼리 모아요."],
          explain: `괄호를 풀면 ${josa(`$${opened}$`, "이에요/예요")}. 동류항끼리 모으면 ${josa(`$${lin(a + k * c, b + k * d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fraction-coef",
      title: "분수가 곱해진 식",
      level: 2,
      make: (r) => {
        const q = r.int(2, 5);
        const p = r.pick([1, 1, 2, 3, 4, -1, -2, -3]);
        need(gcd(p, q) === 1);
        const a = r.nonzero(-4, 4);
        const b = r.nonzero(-5, 5);
        const expr = `${frac(p, q)}(${lin(q * a, q * b)})`;
        return choice(r, {
          prompt: `$${expr}$의 괄호를 풀어 계산한 것은 무엇일까요?`,
          correct: `$${lin(p * a, p * b)}$`,
          wrong: [`$${lin(p * a, q * b)}$`, `$${lin(p * a, -p * b)}$`, `$${lin(p * q * a, p * q * b)}$`, `$${lin(-p * a, p * b)}$`, `$${lin(q * a, p * b)}$`],
          hints: ["분수도 수예요. 괄호 안의 모든 항에 곱해요.", `$${frac(p, q)} \\times ${pterm(q * a, "x")}$부터 계산해 봐요.`],
          explain: `$${frac(p, q)} \\times ${pterm(q * a, "x")} = ${term(p * a, "x")}$, ${josa(`$${frac(p, q)} \\times ${paren(q * b)} = ${num(p * b)}$`, "이라서/라서")} ${josa(`$${lin(p * a, p * b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "도형의 둘레를 식으로",
      level: 2,
      make: (r) => {
        const [a, c] = [r.int(1, 4), r.int(1, 4)];
        const [b, d] = [r.int(1, 7), r.int(1, 7)];
        need(a !== c || b !== d);
        return choice(r, {
          prompt: `가로가 $(${lin(a, b)})$ cm, 세로가 $(${lin(c, d)})$ cm인 직사각형이 있어요. 이 직사각형의 둘레를 나타낸 식은 무엇일까요? (단위는 cm)`,
          correct: `$${lin(2 * (a + c), 2 * (b + d))}$`,
          wrong: [`$${lin(a + c, b + d)}$`, `$${lin(2 * (a + c), b + d)}$`, `$${lin(2 * a + c, 2 * b + d)}$`, `$${lin(a + c, 2 * (b + d))}$`],
          hints: ["직사각형의 둘레는 (가로 + 세로) × 2예요.", "가로와 세로를 먼저 더한 다음, 2를 모든 항에 곱해요."],
          explain: `가로와 세로의 합은 $(${lin(a, b)}) + (${lin(c, d)}) = ${lin(a + c, b + d)}$ 꼴이에요. 둘레는 그 2배라서 ${josa(`$2(${lin(a + c, b + d)}) = ${lin(2 * (a + c), 2 * (b + d))}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "wrong-operation",
      title: "잘못 계산한 식 바로잡기",
      level: 3,
      make: (r) => {
        const [p, u] = [r.nonzero(-4, 5), r.nonzero(-6, 8)];
        const [q, v] = [r.nonzero(-6, 6), r.nonzero(-8, 8)];
        const added = r.bool(); // 빼야 할 것을 더했다
        const s = added ? -1 : 1;
        need([u - p, u + p, u - 2 * p, u + 2 * p].every((x) => x !== 0) && [v - q, v + q, v - 2 * q, v + 2 * q].every((x) => x !== 0));
        const P = lin(p, q);
        const Q = lin(u, v);
        const orig = lin(u + s * p, v + s * q);
        const right = lin(u + 2 * s * p, v + 2 * s * q);
        return choice(r, {
          prompt: added
            ? `어떤 일차식에서 ${josa(`$${P}$`, "을/를")} **빼야** 할 것을 잘못하여 **더했더니** ${josa(`$${Q}$`, "이/가")} 되었어요. 바르게 계산한 식은 무엇일까요?`
            : `어떤 일차식에 ${josa(`$${P}$`, "을/를")} **더해야** 할 것을 잘못하여 **뺐더니** ${josa(`$${Q}$`, "이/가")} 되었어요. 바르게 계산한 식은 무엇일까요?`,
          correct: `$${right}$`,
          wrong: [`$${orig}$`, `$${lin(u - 2 * s * p, v - 2 * s * q)}$`, `$${lin(u - s * p, v - s * q)}$`, `$${lin(u + 2 * s * p, v - 2 * s * q)}$`],
          hints: [
            `먼저 '어떤 일차식'을 구해요. (어떤 식) $${added ? "+" : "-"}$ $(${P})$ $=$ $${Q}$`,
            `구한 식${added ? "에서" : "에"} ${josa(`$${P}$`, "을/를")} 바르게 ${added ? "빼요" : "더해요"}.`,
          ],
          explain: `어떤 식은 $(${Q}) ${added ? "-" : "+"} (${P}) = ${orig}$ 꼴이에요. 여기서 바르게 계산하면 ${josa(`$(${orig}) ${added ? "-" : "+"} (${P}) = ${right}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fraction-form",
      title: "분수 꼴의 일차식",
      level: 3,
      make: (r) => {
        const [m, n] = r.pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [2, 7]] as const);
        const [a, c] = [r.int(1, 3), r.int(1, 3)];
        const [b, d] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const s = r.bool(0.6) ? -1 : 1;
        const n1 = n * a + s * m * c;
        const n0 = n * b + s * m * d;
        const L = m * n;
        need(n1 !== 0 && n0 !== 0 && n * b - s * m * d !== 0 && gcd(gcd(n1, n0), L) === 1);
        // 분모를 더한 오답이 우연히 정답과 같은 값이 되지 않게
        need(n1 * (m + n) !== (a + s * c) * L || n0 * (m + n) !== (b + s * d) * L);
        const op = s < 0 ? "-" : "+";
        const expr = `\\frac{${lin(a, b)}}{${m}} ${op} \\frac{${lin(c, d)}}{${n}}`;
        return choice(r, {
          prompt: `다음 식을 간단히 한 것은 무엇일까요?\n\n$$${expr}$$`,
          correct: `$\\frac{${lin(n1, n0)}}{${L}}$`,
          wrong: [
            `$\\frac{${lin(n1, n * b - s * m * d)}}{${L}}$`,
            `$\\frac{${lin(a + s * c, b + s * d)}}{${L}}$`,
            `$\\frac{${lin(n1, b + s * d)}}{${L}}$`,
            `$\\frac{${lin(a + s * c, b + s * d)}}{${m + n}}$`,
          ],
          hints: [`두 분모 ${m}, ${n}의 최소공배수 ${josa(L, "으로/로")} 통분해요.`, "분자 전체에 곱해야 하니 분자에 괄호를 씌워요."],
          explain: `통분하면 $\\frac{${n}(${lin(a, b)}) ${op} ${m}(${lin(c, d)})}{${L}}$ 꼴이에요. 분자의 괄호를 풀면 ${josa(`$${linear([[n * a, "x"], [n * b, ""], [s * m * c, "x"], [s * m * d, ""]])}$`, "이고/이고")}, 동류항끼리 모으면 ${josa(`$${lin(n1, n0)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
