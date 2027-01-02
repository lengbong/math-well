import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, linear, need, num, numeric, poly, signed, term } from "@/lib/practice";

/** 일차식 인수 (x − p). p가 0이면 x */
const fac = (p: number) => (p === 0 ? "x" : `(x ${signed(-p)})`);
/** "x = a 또는 x = b"(작은 것부터). 같은 수면 하나만 */
const either = (a: number, b: number) => {
  const [s, t] = a <= b ? [a, b] : [b, a];
  return s === t ? `$x = ${num(s)}$` : `$x = ${num(s)}$ 또는 $x = ${num(t)}$`;
};
/** 근이 p, q인 x² 계수 1짜리 이차식 */
const quad = (p: number, q: number) => poly([1, -(p + q), p * q]);

const set: PracticeSet = {
  conceptId: "m3-quadratic-equation",
  templates: [
    {
      id: "factored-roots",
      title: "곱이 0이 되는 수",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-9, 9);
        const q = r.nonzero(-9, 9);
        need(p !== q && p !== -q);
        return choice(r, {
          prompt: `이차방정식 $${fac(p)}${fac(q)} = 0$의 해는 무엇일까요?`,
          correct: either(p, q),
          wrong: [either(-p, -q), either(p, -q), either(-p, q), `$x = ${num(p * q)}$`],
          hints: ["$AB = 0$이면 $A = 0$ 또는 $B = 0$이에요.", `$x ${signed(-p)} = 0$ 또는 $x ${signed(-q)} = 0$을 풀어요.`],
          explain: `$x ${signed(-p)} = 0$에서 $x = ${num(p)}$, $x ${signed(-q)} = 0$에서 ${josa(`$x = ${num(q)}$`, "이에요/예요")}. 그래서 해는 ${josa(either(p, q), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "root-to-coefficient",
      title: "해를 넣어 상수 구하기",
      level: 1,
      make: (r) => {
        const k = r.nonzero(-6, 6);
        const m = r.nonzero(-7, 7);
        const a = -(k + m);
        const c = k * m;
        need(a !== 0 && k !== m && Math.abs(k) !== 1);
        const ka = `${k < 0 ? "-" : "+"} ${term(Math.abs(k), "a")}`;
        return numeric({
          prompt: `${josa(`$x = ${num(k)}$`, "이/가")} 이차방정식 $x^2 + ax ${signed(c)} = 0$의 해일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: ["해라는 것은 $x$에 그 수를 넣으면 등식이 참이 된다는 뜻이에요.", `$x$에 ${josa(`$${num(k)}$`, "을/를")} 넣어 $a$에 대한 일차방정식을 만들어요.`],
          explain: `${josa(`$x = ${num(k)}$`, "을/를")} 넣으면 $${k * k} ${ka} ${signed(c)} = 0$, 곧 $${term(k, "a")} = ${num(-(k * k + c))}$이라서 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "solve-by-factoring",
      title: "인수분해로 풀기",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-9, 9);
        const q = r.nonzero(-9, 9);
        need(p < q && p + q !== 0);
        const big = r.bool();
        return numeric({
          prompt: `이차방정식 $${quad(p, q)} = 0$의 두 근 중 **${big ? "큰" : "작은"} 근**을 구하세요.`,
          answer: big ? q : p,
          hints: [`곱해서 $${num(p * q)}$, 더해서 $${num(-(p + q))}$인 두 수를 찾아 좌변을 인수분해해요.`, "인수분해한 두 일차식이 각각 0이 되는 $x$를 구해요."],
          explain: `$${quad(p, q)} = ${fac(p)}${fac(q)} = 0$이라서 ${josa(either(p, q), "이에요/예요")}. ${big ? "큰" : "작은"} 근은 ${josa(`$${num(big ? q : p)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "nonzero-right-side",
      title: "우변이 0이 아닐 때",
      level: 2,
      make: (r) => {
        const p = r.int(-8, 8);
        const q = r.int(-8, 8);
        const s = r.nonzero(-7, 7);
        const t = p + q - s;
        const k = s * t - p * q;
        need(p < q && p + q !== 0 && t !== 0 && s !== t && k !== 0 && Math.abs(k) <= 30 && Math.abs(t) <= 9);
        return choice(r, {
          prompt: `이차방정식 $${fac(s)}${fac(t)} = ${num(k)}$의 해는 무엇일까요?`,
          correct: either(p, q),
          wrong: [either(s, t), either(s + k, t + k), either(-p, -q), either(-s, -t)],
          hints: ["우변이 0이 아니면 '둘 중 하나가 0'이라고 할 수 없어요.", "좌변을 전개하고 모든 항을 좌변으로 옮긴 뒤 다시 인수분해해요."],
          explain: `좌변을 전개하면 $${quad(s, t)} = ${num(k)}$, 이항하면 $${quad(p, q)} = 0$이에요. $${fac(p)}${fac(q)} = 0$이라서 ${josa(either(p, q), "이에요/예요")}. 우변이 0이 아닌데 ${josa(either(s, t), "이라고/라고")} 하면 틀려요.`,
        });
      },
    },
    {
      id: "leading-coefficient",
      title: "x²의 계수가 1이 아닐 때",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5]);
        const n = r.nonzero(-7, 7);
        const m = r.nonzero(-5, 5);
        need(gcd(a, n) === 1);
        const eq = poly([a, -(a * m + n), n * m]);
        const f1 = linear([[a, "x"], [-n, ""]]);
        return numeric({
          prompt: `이차방정식 $${eq} = 0$의 두 근 중 정수가 아닌 근을 분수로 답하세요.`,
          answer: n / a,
          hints: [`좌변을 $(${a}x + \\square)(x + \\square)$ 꼴로 인수분해해요.`, `$(${f1})${fac(m)} = 0$이에요.`],
          explain: `$${eq} = (${f1})${fac(m)} = 0$이에요. $${f1} = 0$에서 $x = ${frac(n, a)}$, $x ${signed(-m)} = 0$에서 $x = ${num(m)}$이니 정수가 아닌 근은 $${frac(n, a)}$${josaOnly(Math.abs(n), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "other-root",
      title: "다른 한 근",
      level: 2,
      make: (r) => {
        const k = r.nonzero(-6, 6);
        const m = r.nonzero(-9, 9);
        const a = -(k + m);
        need(k !== m && a !== 0 && Math.abs(k) !== 1);
        const ka = `${k < 0 ? "-" : "+"} ${term(Math.abs(k), "a")}`;
        return numeric({
          prompt: `이차방정식 $x^2 + ax ${signed(k * m)} = 0$의 한 근이 $x = ${num(k)}$일 때, **다른 한 근**을 구하세요. ($a$는 상수)`,
          answer: m,
          hints: [`먼저 ${josa(`$x = ${num(k)}$`, "을/를")} 넣어 $a$의 값을 구해요.`, "구한 $a$를 넣은 이차방정식을 인수분해해요."],
          explain: `${josa(`$x = ${num(k)}$`, "을/를")} 넣으면 $${k * k} ${ka} ${signed(k * m)} = 0$이라 ${josa(`$a = ${num(a)}$`, "이에요/예요")}. $${quad(k, m)} = ${fac(k)}${fac(m)} = 0$이라서 다른 한 근은 ${josa(`$x = ${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "double-root",
      title: "중근을 가질 조건",
      level: 2,
      make: (r) => {
        const m = r.nonzero(-10, 10);
        if (r.bool(0.6)) {
          return numeric({
            prompt: `이차방정식 $x^2 ${signed(-2 * m)}x + k = 0$이 중근을 가질 때, 상수 $k$의 값을 구하세요.`,
            answer: m * m,
            hints: ["중근을 가지려면 좌변이 완전제곱식이어야 해요.", "상수항이 $x$의 계수의 절반의 제곱이면 완전제곱식이에요."],
            explain: `$x$의 계수 $${num(-2 * m)}$의 절반은 $${num(-m)}$이고, 그 제곱은 $${m * m}$이에요. $k = ${m * m}$이면 $${fac(m)}^2 = 0$이 되어 중근 ${josa(`$x = ${num(m)}$`, "을/를")} 가져요.`,
          });
        }
        const pos = m > 0;
        const c = m * m;
        return numeric({
          prompt: `이차방정식 $x^2 + kx + ${c} = 0$이 중근을 가질 때, ${pos ? "양수" : "음수"} $k$의 값을 구하세요.`,
          answer: 2 * m,
          hints: ["중근을 가지려면 좌변이 완전제곱식이어야 해요.", `$${c} = ${Math.abs(m)}^2$이니 좌변은 $(x + ${Math.abs(m)})^2$ 또는 $(x - ${Math.abs(m)})^2$이어야 해요.`],
          explain: `$(x \\pm ${Math.abs(m)})^2 = x^2 \\pm ${2 * Math.abs(m)}x + ${c}$이므로 $k = \\pm ${2 * Math.abs(m)}$일 때 중근을 가져요. $k$가 ${pos ? "양수" : "음수"}이니 ${josa(`$k = ${num(2 * m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "no-dividing",
      title: "나누면 잃어버리는 해",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const b = r.nonzero(-9, 9);
        need(a !== b && a + b !== 0 && Math.abs(b) !== 1);
        return choice(r, {
          prompt: `이차방정식 $x${fac(a)} = ${num(b)}${fac(a)}$의 해를 모두 구한 것은 무엇일까요?`,
          correct: either(a, b),
          wrong: [`$x = ${num(b)}$`, `$x = ${num(a)}$`, either(a, -b), either(-a, -b), either(-a, b)],
          hints: [`양변을 ${josa(`$x ${signed(-a)}$`, "으로/로")} 나누고 싶어지지만, 그 식의 값이 0일 수도 있어요.`, `우변을 좌변으로 이항하면 두 항에 $${fac(a)}$ 인수가 똑같이 들어 있어요. 이 인수로 묶어요.`],
          explain: `이항하면 $x${fac(a)} ${signed(-b)}${fac(a)} = 0$, 곧 $${fac(a)}${fac(b)} = 0$이라서 ${josa(either(a, b), "이에요/예요")}. 양변을 ${josa(`$x ${signed(-a)}$`, "으로/로")} 나누면 $x = ${num(b)}$만 남아 해 ${josa(`$x = ${num(a)}$`, "을/를")} 잃어버려요.`,
        });
      },
    },
    {
      id: "common-root",
      title: "두 방정식의 공통인 해",
      level: 3,
      make: (r) => {
        const [p, q, s] = r.sample([-8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8], 3);
        need(p + q !== 0 && p + s !== 0);
        return numeric({
          prompt: `두 이차방정식 $${quad(p, q)} = 0$과 $${quad(p, s)} = 0$의 공통인 해를 구하세요.`,
          answer: p,
          hints: ["두 방정식을 각각 인수분해해서 풀어요.", "두 방정식의 해에 모두 들어 있는 수를 찾아요."],
          explain: `첫째는 $${fac(p)}${fac(q)} = 0$이라 ${either(p, q)}, 둘째는 $${fac(p)}${fac(s)} = 0$이라 ${josa(either(p, s), "이에요/예요")}. 두 방정식을 모두 참이 되게 하는 수는 ${josa(`$x = ${num(p)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
