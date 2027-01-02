import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, lcm, linear, need, num, numeric, paren, signed, type Rng } from "@/lib/practice";

/** 일차방정식 ax + by = c */
interface Eq {
  a: number;
  b: number;
  c: number;
}
const lhs = (a: number, b: number) => linear([[a, "x"], [b, "y"]]);
const eqTex = (e: Eq) => `${lhs(e.a, e.b)} = ${num(e.c)}`;
const sys = (e1: string, e2: string) => `\\begin{cases} ${e1} \\\\ ${e2} \\end{cases}`;
const sysOf = (e1: Eq, e2: Eq) => sys(eqTex(e1), eqTex(e2));
/** (p, q)를 해로 갖는 방정식 */
const through = (a: number, b: number, p: number, q: number): Eq => ({ a, b, c: a * p + b * q });
const det = (e1: Eq, e2: Eq) => e1.a * e2.b - e1.b * e2.a;
const xy = (p: number, q: number) => `$x = ${p}$, $y = ${q}$`;
/** 식에 수를 곱한 것. 예: scaled(e, 2) → 4x + 6y = 26 */
const scaled = (e: Eq, m: number): Eq => ({ a: e.a * m, b: e.b * m, c: e.c * m });
const point = (r: Rng): [number, number] => {
  const p = r.nonzero(-4, 6);
  const q = r.nonzero(-4, 6);
  need(p !== q);
  return [p, q];
};
/** 해를 넣은 좌변. 예: 3 \\times 4 - 2 \\times (-1). 계수 1은 쓰지 않는다 */
function plugged(e: Eq, p: number, q: number): string {
  const first = e.a === 1 ? num(p) : e.a === -1 ? `-${paren(p)}` : `${e.a} \\times ${paren(p)}`;
  const second = Math.abs(e.b) === 1 ? paren(q) : `${Math.abs(e.b)} \\times ${paren(q)}`;
  return `${first} ${e.b < 0 ? "-" : "+"} ${second}`;
}
/** 한 문자만 남은 식. 예: one(13, "x", 26) → 13x = 26 */
const one = (k: number, v: string, c: number) => `${linear([[k, v]])} = ${num(c)}`;

const set: PracticeSet = {
  conceptId: "m2-simultaneous-equations",
  templates: [
    {
      id: "check-solution",
      title: "연립방정식의 해 고르기",
      level: 1,
      make: (r) => {
        const [p, q] = point(r);
        const e1 = through(r.int(1, 3), r.pick([-2, -1, 1, 2]), p, q);
        const e2 = through(r.int(1, 3), r.pick([-3, -1, 1, 2, 3]), p, q);
        need(det(e1, e2) !== 0);
        const ok = (x: number, y: number) => e1.a * x + e1.b * y === e1.c && e2.a * x + e2.b * y === e2.c;
        const cands: [number, number][] = [
          [p + e1.b, q - e1.a],
          [p + e2.b, q - e2.a],
          [p - e1.b, q + e1.a],
          [q, p],
          [p - e2.b, q + e2.a],
        ];
        return choice(r, {
          prompt: `다음 중 연립방정식 $${sysOf(e1, e2)}$의 해는 무엇일까요?`,
          correct: xy(p, q),
          wrong: cands.filter(([x, y]) => !ok(x, y)).map(([x, y]) => xy(x, y)),
          hints: ["연립방정식의 해는 두 방정식을 **동시에** 만족해요.", "보기의 값을 두 식에 모두 넣어 확인해요. 한 식만 맞으면 해가 아니에요."],
          explain: `${josa(xy(p, q), "을/를")} 넣으면 첫째 식은 $${plugged(e1, p, q)} = ${num(e1.c)}$, 둘째 식은 $${plugged(e2, p, q)} = ${num(e2.c)}$${josaOnly(Math.abs(e2.c), "으로/로")} 둘 다 성립해요. 나머지 보기는 한 식만 만족하거나 둘 다 만족하지 않아요.`,
        });
      },
    },
    {
      id: "add-or-subtract",
      title: "바로 더하거나 빼기",
      level: 1,
      make: (r) => {
        const [p, q] = point(r);
        const killY = r.bool();
        const k = r.pick([1, 1, 2, 3]);
        const same = r.bool();
        const [u1, u2] = [r.nonzero(-4, 5), r.nonzero(-4, 5)];
        // 없앨 미지수의 계수는 k와 ±k, 남는 미지수의 계수는 u1, u2
        const e1 = killY ? through(u1, k, p, q) : through(k, u1, p, q);
        const e2 = killY ? through(u2, same ? k : -k, p, q) : through(same ? k : -k, u2, p, q);
        const left = same ? u1 - u2 : u1 + u2;
        need(left !== 0 && Math.abs(u1) !== k && Math.abs(u2) !== k && u1 !== u2);
        const keep = killY ? "x" : "y";
        const gone = killY ? "y" : "x";
        const val = killY ? p : q;
        const rhs = same ? e1.c - e2.c : e1.c + e2.c;
        return numeric({
          prompt: `연립방정식 $${sysOf(e1, e2)}$의 해에서 $${keep}$의 값을 구하세요.`,
          answer: val,
          hints: [`두 식에서 $${gone}$의 계수를 견주어 보세요. 절댓값이 같아요.`, same ? `부호가 같으니 두 식을 변끼리 빼면 $${gone}$가 사라져요.` : `부호가 다르니 두 식을 변끼리 더하면 $${gone}$가 사라져요.`],
          explain: `$${gone}$의 계수가 ${same ? "같으니 첫째 식에서 둘째 식을 변끼리 빼요" : "부호만 다르니 두 식을 변끼리 더해요"}. 그러면 ${josa(`$${one(left, keep, rhs)}$`, "이/가")} 되어 ${josa(`$${keep} = ${val}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "substituted-form",
      title: "대입한 식",
      level: 1,
      make: (r) => {
        const m = r.pick([-3, -2, -1, 1, 2, 3]);
        const k = r.nonzero(-6, 6);
        const a = r.nonzero(-4, 5);
        const b = r.pick([-3, -2, 2, 3]);
        const c = r.int(-9, 20);
        need(a + b * m !== 0 && a + m !== 0 && a - b * m !== 0 && Math.abs(a) !== 1);
        const yEq = `y = ${linear([[m, "x"], [k, ""]])}`;
        const second = `${lhs(a, b)} = ${num(c)}`;
        const form = (cx: number, k0: number) => `$${linear([[cx, "x"], [k0, ""]])} = ${num(c)}$`;
        return choice(r, {
          prompt: `연립방정식 $${sys(yEq, second)}$에서 첫째 식을 둘째 식에 대입해 정리한 식은 무엇일까요?`,
          correct: form(a + b * m, b * k),
          wrong: [form(a + b * m, k), form(a + b * m, -b * k), form(a + m, b * k), form(a - b * m, b * k), form(a + m, k)],
          hints: [`둘째 식의 $y$ 자리에 $${linear([[m, "x"], [k, ""]])}$${josaOnly(Math.abs(k), "을/를")} 괄호째 넣어요.`, `$${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${linear([[m, "x"], [k, ""]])}) = ${num(c)}$에서 괄호를 풀어요.`],
          explain: `대입하면 ${josa(`$${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${linear([[m, "x"], [k, ""]])}) = ${num(c)}$`, "이에요/예요")}. 괄호를 풀면 $${a}x ${signed(b * m)}x ${signed(b * k)} = ${num(c)}$이고, 정리하면 ${josa(form(a + b * m, b * k), "이에요/예요")}. 괄호 앞의 수를 괄호 안의 모든 항에 곱해야 해요.`,
        });
      },
    },
    {
      id: "elimination",
      title: "가감법으로 풀기",
      level: 2,
      make: (r) => {
        const [p, q] = point(r);
        const e1 = through(r.pick([2, 3, 4, 5]), r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), p, q);
        const e2 = through(r.pick([2, 3, 4, 5, 7]), r.pick([-5, -3, -2, 2, 3, 5]), p, q);
        need(det(e1, e2) !== 0 && e1.a !== e2.a && Math.abs(e1.b) !== Math.abs(e2.b) && Math.abs(e1.c) <= 40 && Math.abs(e2.c) <= 40 && gcd(e1.a, e1.b) === 1 && gcd(e2.a, e2.b) === 1);
        const ask = r.pick(["x", "y"] as const);
        // y를 없애는 길을 풀이로 보인다
        const L = lcm(e1.b, e2.b);
        const [m1, m2] = [L / Math.abs(e1.b), L / Math.abs(e2.b)];
        const s1 = scaled(e1, m1);
        const s2 = scaled(e2, m2);
        const same = Math.sign(e1.b) === Math.sign(e2.b);
        const kx = same ? s1.a - s2.a : s1.a + s2.a;
        const rc = same ? s1.c - s2.c : s1.c + s2.c;
        need(kx !== 0 && m1 !== 1 && m2 !== 1);
        return numeric({
          prompt: `연립방정식 $${sysOf(e1, e2)}$의 해에서 $${ask}$의 값을 구하세요.`,
          answer: ask === "x" ? p : q,
          hints: [`$y$의 계수 $${e1.b}$${josaOnly(Math.abs(e1.b), "과/와")} $${e2.b}$의 절댓값을 ${josa(L, "으로/로")} 맞춰 보세요.`, `첫째 식에 ${m1}, 둘째 식에 ${josa(m2, "을/를")} 곱한 다음 ${same ? "빼요" : "더해요"}.`],
          explain: `첫째 식 $\\times ${m1}$${josaOnly(m1, "은/는")} $${eqTex(s1)}$, 둘째 식 $\\times ${m2}$${josaOnly(m2, "은/는")} ${josa(`$${eqTex(s2)}$`, "이에요/예요")}. ${same ? "빼면" : "더하면"} $${one(kx, "x", rc)}$, ${josa(`$x = ${p}$`, "이에요/예요")}. 첫째 식에 넣으면 $${e1.a * p} ${signed(e1.b)}y = ${num(e1.c)}$에서 ${josa(`$y = ${q}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "substitution",
      title: "대입법으로 풀기",
      level: 2,
      make: (r) => {
        const [p, q] = point(r);
        const xForm = r.bool();
        // xForm: x = m·y + k,  아니면 y = m·x + k
        const m = r.pick([-3, -2, 2, 3, -1]);
        const k = xForm ? p - m * q : q - m * p;
        const e2 = through(r.pick([2, 3, 4, -2, 1]), r.pick([1, 2, 3, -2, -3]), p, q);
        const [v, w] = xForm ? ["x", "y"] : ["y", "x"];
        const coefV = xForm ? e2.a : e2.b;
        const coefW = xForm ? e2.b : e2.a;
        const merged = coefV * m + coefW;
        need(k !== 0 && merged !== 0 && Math.abs(k) <= 12 && Math.abs(e2.c) <= 30 && Math.abs(coefV) !== 1);
        const first = `${v} = ${linear([[m, w], [k, ""]])}`;
        const inner = linear([[m, w], [k, ""]]);
        const ask = r.pick(["x", "y"] as const);
        const wVal = xForm ? q : p;
        const vVal = xForm ? p : q;
        const put = xForm ? `${coefV}(${inner}) ${signed(coefW)}${w} = ${num(e2.c)}` : `${linear([[coefW, w]])} ${coefV < 0 ? "-" : "+"} ${Math.abs(coefV)}(${inner}) = ${num(e2.c)}`;
        return numeric({
          prompt: `연립방정식 $${sys(first, eqTex(e2))}$의 해에서 $${ask}$의 값을 구하세요.`,
          answer: ask === "x" ? p : q,
          hints: [`첫째 식이 '$${v} = \\cdots$' 꼴이에요. 둘째 식의 $${v}$ 자리에 통째로 넣어요.`, `넣으면 ${josa(`$${put}$`, "이에요/예요")}. 괄호를 꼭 써요.`],
          explain: `둘째 식의 $${v}$ 자리에 $${inner}$${josaOnly(Math.abs(k), "을/를")} 넣으면 ${josa(`$${put}$`, "이에요/예요")}. 괄호를 풀어 정리하면 $${one(merged, w, e2.c - coefV * k)}$, ${josa(`$${w} = ${wVal}$`, "이에요/예요")}. 첫째 식에 넣으면 ${josa(`$${v} = ${m} \\times ${paren(wVal)} ${signed(k)} = ${vVal}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-operation",
      title: "미지수를 없애는 계산",
      level: 2,
      make: (r) => {
        const [p, q] = point(r);
        const e1 = through(r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), p, q);
        const e2 = through(r.pick([2, 3, 4, 5, 6]), r.pick([-6, -5, -3, -2, 2, 3, 5, 6]), p, q);
        const gone = r.pick(["x", "y"] as const);
        const [c1, c2] = gone === "x" ? [e1.a, e2.a] : [e1.b, e2.b];
        const L = lcm(c1, c2);
        const [m1, m2] = [L / Math.abs(c1), L / Math.abs(c2)];
        need(det(e1, e2) !== 0 && m1 !== m2 && Math.abs(e1.c) <= 40 && Math.abs(e2.c) <= 40);
        const same = Math.sign(c1) === Math.sign(c2);
        const part = (n: string, m: number) => (m === 1 ? n : `${n} × ${m}`);
        const opt = (a: number, b: number, minus: boolean) => `${part("①", a)} ${minus ? "−" : "+"} ${part("②", b)}`;
        return choice(r, {
          prompt: `연립방정식 $${sysOf(e1, e2)}$에서 위의 식을 ①, 아래 식을 ②라 해요. $${gone}$를 없애려면 어떤 계산을 해야 할까요?`,
          correct: opt(m1, m2, same),
          wrong: [opt(m1, m2, !same), opt(m2, m1, same), opt(m2, m1, !same)],
          hints: [`$${gone}$의 계수 $${c1}$${josaOnly(Math.abs(c1), "과/와")} $${c2}$의 절댓값이 같아지도록 각 식에 수를 곱해요.`, "계수의 부호가 같으면 빼고, 다르면 더해요."],
          explain: `${m1 === 1 ? `②에 ${josa(m2, "을/를")}` : m2 === 1 ? `①에 ${josa(m1, "을/를")}` : `①에 ${m1}, ②에 ${josa(m2, "을/를")}`} 곱하면 $${gone}$의 계수가 $${c1 * m1}$${josaOnly(Math.abs(c1 * m1), "과/와")} ${josa(`$${c2 * m2}$`, "이/가")} 돼요. 부호가 ${same ? "같으니 빼면" : "다르니 더하면"} $${gone}$가 사라져요. 그래서 ${opt(m1, m2, same)}예요.`,
        });
      },
    },
    {
      id: "fractions-decimals",
      title: "분수·소수 계수",
      level: 2,
      make: (r) => {
        const [p, q] = point(r);
        const e2 = through(r.pick([1, 2, 3]), r.pick([-2, -1, 1, 2, 3]), p, q);
        const ask = r.pick(["x", "y"] as const);
        const second = eqTex(e2);
        if (r.bool()) {
          // x/d1 + y/d2 = w  →  양변에 d1·d2를 곱하면 d2·x + d1·y = d1·d2·w
          const [d1, d2] = r.pick([[2, 3], [3, 2], [2, 4], [4, 2], [2, 5], [3, 4], [4, 3], [3, 6], [5, 2]]);
          const minus = r.bool(0.3);
          const L = lcm(d1, d2);
          const cleared: Eq = through(L / d1, (minus ? -1 : 1) * (L / d2), p, q);
          need(cleared.c % L === 0 && det(cleared, e2) !== 0);
          const first = `\\dfrac{x}{${d1}} ${minus ? "-" : "+"} \\dfrac{y}{${d2}} = ${num(cleared.c / L)}`;
          return numeric({
            prompt: `연립방정식 $${sys(first, second)}$의 해에서 $${ask}$의 값을 구하세요.`,
            answer: ask === "x" ? p : q,
            hints: [`첫째 식의 양변에 분모 ${d1}${josaOnly(d1, "과/와")} ${d2}의 최소공배수 ${josa(L, "을/를")} 곱해요.`, `그러면 ${josa(`$${eqTex(cleared)}$`, "이/가")} 돼요. 이제 가감법이나 대입법으로 풀어요.`],
            explain: `첫째 식의 양변에 ${josa(L, "을/를")} 곱하면 ${josa(`$${eqTex(cleared)}$`, "이에요/예요")}. 이것과 $${second}$${josaOnly(Math.abs(e2.c), "을/를")} 연립해 풀면 ${josa(xy(p, q), "이에요/예요")}.`,
          });
        }
        const A = r.int(2, 9);
        const B = r.nonzero(-9, 9);
        const cleared = through(A, B, p, q);
        need(det(cleared, e2) !== 0 && cleared.c !== 0 && Math.abs(cleared.c) <= 60 && !(A === e2.a && B === e2.b));
        const first = `${linear([[A / 10, "x"], [B / 10, "y"]])} = ${num(cleared.c / 10)}`;
        return numeric({
          prompt: `연립방정식 $${sys(first, second)}$의 해에서 $${ask}$의 값을 구하세요.`,
          answer: ask === "x" ? p : q,
          hints: ["첫째 식의 양변에 10을 곱해 계수를 정수로 만들어요.", `그러면 ${josa(`$${eqTex(cleared)}$`, "이/가")} 돼요. 이제 가감법이나 대입법으로 풀어요.`],
          explain: `첫째 식의 양변에 10을 곱하면 ${josa(`$${eqTex(cleared)}$`, "이에요/예요")}. 이것과 $${second}$${josaOnly(Math.abs(e2.c), "을/를")} 연립해 풀면 ${josa(xy(p, q), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-constants",
      title: "해에서 두 상수 찾기",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-4, 5);
        const b = r.nonzero(-4, 5);
        const p = r.int(1, 4);
        const q = r.nonzero(-3, 4);
        need(a !== b && p !== q && a + b !== 0);
        const c1 = a * p + b * q;
        const c2 = b * p - a * q;
        const ea = `${linear([[p, "a"], [q, "b"]])} = ${num(c1)}`;
        const eb = `${linear([[-q, "a"], [p, "b"]])} = ${num(c2)}`;
        return numeric({
          prompt: `연립방정식 $${sys(`ax + by = ${num(c1)}`, `bx - ay = ${num(c2)}`)}$의 해가 ${xy(p, q)}일 때, 상수 $a$, $b$에 대하여 $a + b$의 값을 구하세요.`,
          answer: a + b,
          hints: [`${josa(xy(p, q), "을/를")} 두 식에 넣으면 $a$, $b$에 대한 연립방정식이 돼요.`, `$${sys(ea, eb)}$를 풀어요.`],
          explain: `해를 두 식에 넣으면 $${sys(ea, eb)}$이에요. 이 연립방정식을 풀면 $a = ${a}$, ${josa(`$b = ${b}$`, "이에요/예요")}. 그래서 ${josa(`$a + b = ${num(a + b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "shared-solution",
      title: "다른 방정식도 만족하는 해",
      level: 3,
      make: (r) => {
        const [p, q] = point(r);
        const e1 = through(r.pick([1, 2, 3]), r.pick([-2, -1, 1, 2]), p, q);
        const e3 = through(r.pick([1, 2, 3, 4]), r.pick([-3, -1, 1, 3]), p, q);
        const a = r.nonzero(-4, 5);
        const b2 = r.pick([-3, -2, -1, 1, 2, 3]);
        const c2 = a * p + b2 * q;
        need(det(e1, e3) !== 0 && Math.abs(a) !== 1 && c2 !== 0);
        const second = `ax ${signed(b2)}y = ${num(c2)}`.replace(/([+-]) 1y/, "$1 y");
        return numeric({
          prompt: `연립방정식 $${sys(eqTex(e1), second)}$의 해가 일차방정식 $${eqTex(e3)}$${josaOnly(Math.abs(e3.c), "을/를")} 만족시킬 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`해는 $${eqTex(e1)}$${josaOnly(Math.abs(e1.c), "과/와")} $${eqTex(e3)}$${josaOnly(Math.abs(e3.c), "을/를")} 모두 만족해요. 먼저 이 둘을 연립해 풀어요.`, "구한 해를 $a$가 있는 식에 넣어요."],
          explain: `$a$가 없는 두 식 $${sysOf(e1, e3)}$${josaOnly(Math.abs(e3.c), "을/를")} 풀면 ${josa(xy(p, q), "이에요/예요")}. 이것을 $${second}$에 넣으면 $${p === 1 ? "" : p === -1 ? "-" : p}a ${signed(b2 * q)} = ${num(c2)}$에서 ${josa(`$a = ${a}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
