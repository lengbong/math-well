import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, paren, pickOne, poly, signed, sqrtTex } from "@/lib/practice";

const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
/** x = p ± (근호 식) */
const pm = (p: number, root: string) => `$x = ${p === 0 ? "" : `${num(p)} `}\\pm ${root}$`;
/** (x − p)² */
const sq = (p: number) => `(x ${signed(-p)})^2`;

const set: PracticeSet = {
  conceptId: "m3-quadratic-formula",
  templates: [
    {
      id: "square-root-integer",
      title: "제곱근으로 풀기(정수인 근)",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-9, 9);
        const m = r.int(2, 12);
        const big = r.bool();
        need(p + m !== 0 && p - m !== 0);
        return numeric({
          prompt: `이차방정식 $${sq(p)} = ${m * m}$의 두 근 중 **${big ? "큰" : "작은"} 근**을 구하세요.`,
          answer: big ? p + m : p - m,
          hints: [`${josa(`$x ${signed(-p)}$`, "을/를")} 한 덩어리로 보면, 제곱해서 ${josa(m * m, "이/가")} 되는 수예요.`, `${josa(`$x ${signed(-p)} = \\pm ${m}$`, "이에요/예요")}. 양수와 음수 두 경우를 모두 풀어요.`],
          explain: `${josa(`$x ${signed(-p)} = \\pm ${m}$`, "이라서/라서")} $x = ${num(p)} + ${m} = ${num(p + m)}$ 또는 ${josa(`$x = ${num(p)} - ${m} = ${num(p - m)}$`, "이에요/예요")}. ${big ? "큰" : "작은"} 근은 ${josa(`$${num(big ? p + m : p - m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "square-root-solve",
      title: "제곱근으로 풀기(근호가 남는 근)",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-9, 9);
        const q = r.int(2, 30);
        need(!isSquare(q) && q !== Math.abs(p));
        const s = sqrtTex(q);
        return choice(r, {
          prompt: `이차방정식 $${sq(p)} = ${q}$의 해는 무엇일까요?`,
          correct: pm(p, s),
          wrong: [pm(-p, s), `$x = ${num(p)} + ${s}$`, pm(p, String(q)), pm(-p, String(q))],
          hints: ["제곱해서 어떤 양수가 되는 수는 양수와 음수 두 개예요.", `$x ${signed(-p)} = \\pm\\sqrt{${q}}$에서 $x$만 남겨요.`],
          explain: `$x ${signed(-p)} = \\pm\\sqrt{${q}}${s === `\\sqrt{${q}}` ? "" : ` = \\pm ${s}`}$이므로 ${pm(p, s)}, 곧 $x = ${num(p)} + ${s}$ 또는 ${josa(`$x = ${num(p)} - ${s}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "complete-the-square-number",
      title: "완전제곱식이 되게 더할 수",
      level: 1,
      make: (r) => {
        const h = r.nonzero(-12, 12);
        return numeric({
          prompt: `$x^2 ${signed(2 * h)}x$에 어떤 수를 더하면 완전제곱식이 될까요?`,
          answer: h * h,
          hints: ["$x$의 계수의 절반을 구해요.", "그 절반을 제곱한 수를 더해요."],
          explain: `$x$의 계수 $${num(2 * h)}$의 절반은 $${num(h)}$이고, 그 제곱은 ${josa(`$${h * h}$`, "이에요/예요")}. $x^2 ${signed(2 * h)}x + ${h * h} = ${sq(-h)}$이에요.`,
        });
      },
    },
    {
      id: "radicand",
      title: "근호 안의 수 b² − 4ac",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3, 4]);
        const b = r.nonzero(-9, 9);
        const c = r.nonzero(-6, 6);
        const d = b * b - 4 * a * c;
        need(d > 0 && d <= 150);
        return numeric({
          prompt: `이차방정식 $${poly([a, b, c])} = 0$을 근의 공식으로 풀 때, 근호 안의 수 $b^2 - 4ac$의 값을 구하세요.`,
          answer: d,
          hints: [`$a = ${a}$, $b = ${num(b)}$, ${josa(`$c = ${num(c)}$`, "이에요/예요")}. 부호까지 함께 넣어요.`, "$b^2$은 $b$가 음수여도 양수예요."],
          explain: `$a = ${a}$, $b = ${num(b)}$, $c = ${num(c)}$이므로 $b^2 - 4ac = ${paren(b)}^2 - 4 \\times ${a} \\times ${paren(c)} = ${b * b} ${signed(-4 * a * c)} = ${d}$${josaOnly(d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "complete-the-square-form",
      title: "(x + p)² = q 꼴로 고치기",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-8, 8);
        const c = r.nonzero(-12, 12);
        const q = p * p - c;
        need(q > 0 && q !== -c);
        return numeric({
          prompt: `이차방정식 $${poly([1, 2 * p, c])} = 0$을 $(x + p)^2 = q$ 꼴로 고칠 때, $p + q$의 값을 구하세요. ($p$, $q$는 상수)`,
          answer: p + q,
          hints: ["상수항을 우변으로 이항해요.", `양변에 $x$의 계수의 절반의 제곱인 ${josa(p * p, "을/를")} 더해요.`],
          explain: `상수항을 이항하면 $x^2 ${signed(2 * p)}x = ${num(-c)}$, 양변에 ${josa(p * p, "을/를")} 더하면 ${josa(`$${sq(-p)} = ${q}$`, "이에요/예요")}. $p = ${num(p)}$, $q = ${q}$이니 ${josa(`$p + q = ${num(p + q)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "formula-odd",
      title: "근의 공식으로 풀기",
      level: 2,
      make: (r) => {
        const b = r.pick([-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]);
        const c = r.nonzero(-9, 9);
        const d = b * b - 4 * c;
        const d2 = b * b + 4 * c;
        need(d > 0 && !isSquare(d));
        const s = sqrtTex(d);
        const wrong = [`$x = \\frac{${num(b)} \\pm ${s}}{2}$`, `$x = ${num(-b)} \\pm \\frac{${s}}{2}$`, `$x = ${num(-b)} \\pm ${s}$`];
        if (d2 > 0 && !isSquare(d2)) wrong.splice(1, 0, `$x = \\frac{${num(-b)} \\pm ${sqrtTex(d2)}}{2}$`);
        return choice(r, {
          prompt: `이차방정식 $${poly([1, b, c])} = 0$의 해는 무엇일까요?`,
          correct: `$x = \\frac{${num(-b)} \\pm ${s}}{2}$`,
          wrong,
          hints: ["근의 공식 $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$에 넣어요.", `$a = 1$, $b = ${num(b)}$, $c = ${num(c)}$에서 근호 안의 수는 ${josa(`$${b * b} ${signed(-4 * c)} = ${d}$`, "이에요/예요")}.`],
          explain: `$x = \\frac{-${paren(b)} \\pm \\sqrt{${paren(b)}^2 - 4 \\times 1 \\times ${paren(c)}}}{2} = \\frac{${num(-b)} \\pm \\sqrt{${d}}}{2}${s === `\\sqrt{${d}}` ? "" : ` = \\frac{${num(-b)} \\pm ${s}}{2}`}$ 꼴이 돼요. 분모 2는 분자 전체를 나눠요.`,
        });
      },
    },
    {
      id: "formula-even",
      title: "공식으로 풀고 약분하기",
      level: 2,
      make: (r) => {
        const h = r.nonzero(-7, 7);
        const c = r.nonzero(-12, 12);
        const n = h * h - c;
        const n2 = h * h + c;
        need(n > 1 && !isSquare(n));
        const wrong = [pm(h, sqrtTex(n)), pm(-2 * h, sqrtTex(4 * n)), pm(-h, sqrtTex(4 * n))];
        if (n2 > 1 && !isSquare(n2)) wrong.splice(1, 0, pm(-h, sqrtTex(n2)));
        return choice(r, {
          prompt: `이차방정식 $${poly([1, 2 * h, c])} = 0$의 해는 무엇일까요?`,
          correct: pm(-h, sqrtTex(n)),
          wrong,
          hints: ["근의 공식에 넣은 다음, 분모 2로 분자 전체를 약분해요.", `근호 안의 수는 $${4 * h * h} ${signed(-4 * c)} = ${4 * n}$이고 ${josa(`$\\sqrt{${4 * n}} = ${sqrtTex(4 * n)}$`, "이에요/예요")}.`],
          explain: `$x = \\frac{${num(-2 * h)} \\pm \\sqrt{${4 * n}}}{2} = \\frac{${num(-2 * h)} \\pm ${sqrtTex(4 * n)}}{2}$이고, 분자의 두 항을 모두 2로 나누면 ${pm(-h, sqrtTex(n))} 꼴이 돼요. 완전제곱식으로 풀어도 $${sq(-h)} = ${n}$에서 같은 해가 나와요.`,
        });
      },
    },
    {
      id: "root-count",
      title: "근의 개수",
      level: 2,
      make: (r) => {
        const kind = r.pick([2, 2, 1, 0, 0]);
        let a: number, b: number, c: number;
        if (kind === 1) {
          const u = r.pick([1, 1, 2, 3]);
          const v = r.nonzero(-6, 6);
          [a, b, c] = [u * u, 2 * u * v, v * v];
        } else {
          [a, b, c] = [r.pick([1, 1, 2, 3, 4]), r.nonzero(-9, 9), r.nonzero(-9, 9)];
        }
        const d = b * b - 4 * a * c;
        need(kind === 2 ? d > 0 : kind === 1 ? d === 0 : d < 0);
        const choices = ["서로 다른 근이 2개", "근이 1개(중근)", "해가 없어요"];
        return pickOne({
          prompt: `이차방정식 $${poly([a, b, c])} = 0$의 근은 몇 개일까요?`,
          choices,
          correct: choices[2 - kind],
          hints: ["근의 공식의 근호 안의 수 $b^2 - 4ac$를 계산해요.", "그 수가 양수면 2개, 0이면 1개(중근), 음수면 해가 없어요."],
          explain: `$b^2 - 4ac = ${paren(b)}^2 - 4 \\times ${a} \\times ${paren(c)} = ${num(d)}$${d > 0 ? ", 곧 양수라서 서로 다른 근이 2개예요." : d === 0 ? "이라서 근이 1개(중근)예요." : ", 곧 음수예요. 제곱해서 음수가 되는 수는 없으니 해가 없어요."}`,
        });
      },
    },
    {
      id: "double-root-constant",
      title: "중근이 되게 하는 상수",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5]);
        const m = r.nonzero(-5, 5);
        const b = -2 * a * m;
        const c = a * m * m;
        return numeric({
          prompt: `이차방정식 $${a}x^2 ${signed(b)}x + c = 0$이 중근을 가질 때, 상수 $c$의 값을 구하세요.`,
          answer: c,
          hints: ["근이 하나뿐(중근)인 것은 근호 안의 수 $b^2 - 4ac$가 0일 때예요.", `$${paren(b)}^2 - 4 \\times ${a} \\times c = 0$을 풀어요.`],
          explain: `근호 안의 수가 0이어야 하니 $${b * b} - ${4 * a}c = 0$, 곧 ${josa(`$c = ${c}$`, "이에요/예요")}. 그러면 $${poly([a, b, c])} = ${a}${sq(m)} = 0$이라서 중근 ${josa(`$x = ${num(m)}$`, "을/를")} 가져요.`,
        });
      },
    },
    {
      id: "formula-p-plus-q",
      title: "공식 끝까지",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3, 4]);
        const b = r.nonzero(-9, 9);
        const c = r.nonzero(-6, 6);
        const d = b * b - 4 * a * c;
        need(d > 0 && d <= 150 && sqrtTex(d) === `\\sqrt{${d}}`);
        return numeric({
          prompt: `이차방정식 $${poly([a, b, c])} = 0$의 해를 $x = \\frac{p \\pm \\sqrt{q}}{${2 * a}}$ 꼴로 나타낼 때, $p + q$의 값을 구하세요. ($p$는 정수, $q$는 자연수)`,
          answer: -b + d,
          hints: ["근의 공식에서 $p$는 $-b$, $q$는 근호 안의 수 $b^2 - 4ac$예요.", `${josa(`$b = ${num(b)}$`, "이니/이니")} ${josa(`$-b = ${num(-b)}$`, "이에요/예요")}. 부호에 주의해요.`],
          explain: `$x = \\frac{-${paren(b)} \\pm \\sqrt{${paren(b)}^2 - 4 \\times ${a} \\times ${paren(c)}}}{${2 * a}} = \\frac{${num(-b)} \\pm \\sqrt{${d}}}{${2 * a}}$ 꼴이에요. $p = ${num(-b)}$, $q = ${d}$이니 ${josa(`$p + q = ${num(-b + d)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
