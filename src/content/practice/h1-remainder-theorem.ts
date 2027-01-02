import type { PracticeSet } from "@/content/types";
import { evalPoly, frac, josa, linear, need, num, numeric, paren, pickOne, poly, signed } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x - 3", "으로/로") → "$x - 3$으로" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const mul = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
/** x − a 꼴 일차식 */
const xm = (a: number) => poly([1, -a]);
/** f(a)를 항별 값의 합으로 보여 준다. 예: "8 - 12 + 5" */
const termValues = (c: number[], a: number) => linear(c.map((k, i) => [k * a ** (c.length - 1 - i), ""] as [number, string]));

const set: PracticeSet = {
  conceptId: "h1-remainder-theorem",
  templates: [
    {
      id: "remainder-basic",
      title: "나머지정리로 나머지 구하기",
      level: 1,
      make: (r) => {
        const c = [r.pick([1, 1, 2, -1]), r.int(-4, 4), r.int(-5, 5), r.nonzero(-6, 6)];
        const a = r.nonzero(-3, 3);
        need(c.filter((x) => x !== 0).length >= 3);
        const ans = evalPoly(c, a);
        return numeric({
          prompt: `다항식 ${J(poly(c), "을/를")} ${J(xm(a), "으로/로")} 나눈 나머지를 구하세요.`,
          answer: ans,
          hints: ["나눗셈을 직접 하지 않아도 돼요. $f(x)$를 $x - a$로 나눈 나머지는 $f(a)$예요.", `${J(xm(a), "이/가")} 0이 되는 ${J(`x = ${num(a)}`, "을/를")} 식에 넣어요.`],
          explain: `나머지정리에서 나머지는 ${J(`f(${num(a)})`)}. ${J(`f(${num(a)}) = ${termValues(c, a)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "identity-coefs",
      title: "항등식의 계수 비교",
      level: 1,
      make: (r) => {
        const m = r.nonzero(-5, 5);
        const k = r.bool(0.4) ? 0 : r.nonzero(-5, 5);
        const n = r.nonzero(-6, 6);
        const p = r.nonzero(-5, 5);
        const b = k - p;
        const ans = m + b + n;
        return numeric({
          prompt: `등식 ${J(`ax^{2} + (b ${signed(p)})x + c = ${poly([m, k, n])}`, "이/가")} $x$에 대한 항등식일 때, $a + b + c$의 값을 구하세요.`,
          answer: ans,
          hints: ["항등식은 양쪽에서 같은 차수의 계수가 서로 같아요.", k === 0 ? "오른쪽에 $x$항이 없으니 $x$의 계수는 0이에요." : `$x$의 계수끼리 비교하면 $b ${signed(p)} = ${num(k)}$`],
          explain: `계수를 비교하면 $a = ${num(m)}$, $b ${signed(p)} = ${num(k)}$에서 $b = ${num(b)}$, $c = ${num(n)}$. 그래서 ${J(`a + b + c = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "identity-pick",
      title: "항등식인지 가려내기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const b = r.int(2, 6);
        need(a !== b);
        type Item = { eq: string; L: (x: number) => number; R: (x: number) => number; why?: string };
        const good: Item[] = [
          { eq: `(x + ${a})^{2} = ${poly([1, 2 * a, a * a])}`, L: (x) => (x + a) ** 2, R: (x) => x * x + 2 * a * x + a * a, why: "좌변을 전개하면 우변과 똑같아요." },
          { eq: `${a}(x + ${b}) = ${poly([a, a * b])}`, L: (x) => a * (x + b), R: (x) => a * x + a * b, why: "좌변의 괄호를 풀면 우변과 똑같아요." },
          { eq: `(x + ${a})(x - ${a}) = ${poly([1, 0, -a * a])}`, L: (x) => (x + a) * (x - a), R: (x) => x * x - a * a, why: "좌변을 전개하면 우변과 똑같아요." },
          { eq: `(x + ${a})(x + ${b}) = ${poly([1, a + b, a * b])}`, L: (x) => (x + a) * (x + b), R: (x) => x * x + (a + b) * x + a * b, why: "좌변을 전개하면 우변과 똑같아요." },
          { eq: `(x - ${a})^{2} = ${poly([1, -2 * a, a * a])}`, L: (x) => (x - a) ** 2, R: (x) => x * x - 2 * a * x + a * a, why: "좌변을 전개하면 우변과 똑같아요." },
        ];
        const bad: Item[] = [
          { eq: `(x + ${a})^{2} = ${poly([1, 0, a * a])}`, L: (x) => (x + a) ** 2, R: (x) => x * x + a * a },
          { eq: `${a}(x + ${b}) = ${poly([a, b])}`, L: (x) => a * (x + b), R: (x) => a * x + b },
          { eq: `(x + ${a})(x + ${b}) = ${poly([1, 0, a * b])}`, L: (x) => (x + a) * (x + b), R: (x) => x * x + a * b },
          { eq: `(x - ${a})^{2} = ${poly([1, 0, -a * a])}`, L: (x) => (x - a) ** 2, R: (x) => x * x - a * a },
          { eq: `${poly([2, a])} = ${poly([1, b])}`, L: (x) => 2 * x + a, R: (x) => x + b },
        ];
        const isId = r.bool();
        const it = r.pick(isId ? good : bad);
        const x0 = [1, 2, 3].find((x) => it.L(x) !== it.R(x)) ?? 1;
        return pickOne({
          prompt: `등식 ${J(it.eq, "은/는")} $x$에 대한 항등식일까요?`,
          choices: ["항등식이에요", "항등식이 아니에요"],
          correct: isId ? "항등식이에요" : "항등식이 아니에요",
          hints: ["항등식은 $x$에 어떤 값을 넣어도 참인 등식이에요.", "좌변을 전개하거나 정리해서 우변과 완전히 같은지 봐요."],
          explain: isId
            ? `${it.why} 그래서 $x$에 어떤 값을 넣어도 성립하는 항등식이에요.`
            : `${J(`x = ${x0}`, "을/를")} 넣으면 좌변의 값은 $${num(it.L(x0))}$, 우변의 값은 $${num(it.R(x0))}$. 두 값이 다르니 모든 $x$에서 성립하지는 않아요. 항등식이 아니에요.`,
        });
      },
    },
    {
      id: "remainder-linear-coef",
      title: "ax + b 꼴로 나눈 나머지",
      level: 2,
      make: (r) => {
        const p = r.pick([2, 2, 3]);
        const q = r.pick([-2, -1, 1, 2].filter((v) => v % p !== 0));
        const quo = [1, r.int(-3, 3), r.nonzero(-3, 3)];
        const rem = r.nonzero(-7, 7);
        const f = mul(quo, [p, q]);
        f[3] += rem;
        need(f.filter((x) => x !== 0).length >= 3 && f[3] !== rem);
        const deg = f.length - 1;
        const vals = f
          .map((k, i) => ({ n: k * (-q) ** (deg - i), d: p ** (deg - i) }))
          .filter((t) => t.n !== 0)
          .map((t, i) => {
            const s = frac(t.n, t.d);
            return i === 0 ? s : s.startsWith("-") ? `- ${s.slice(1)}` : `+ ${s}`;
          })
          .join(" ");
        const x0 = frac(-q, p);
        return numeric({
          prompt: `다항식 ${J(poly(f), "을/를")} ${J(poly([p, q]), "으로/로")} 나눈 나머지를 구하세요.`,
          answer: rem,
          hints: [`나누는 식 ${J(poly([p, q]), "이/가")} 0이 되는 $x$의 값을 찾아요.`, `$x = ${x0}$일 때의 식의 값이 나머지예요.`],
          explain: `$${poly([p, q])} = 0$이 되는 값은 $x = ${x0}$. 이 값을 넣으면 ${J(`f\\left(${x0}\\right) = ${vals} = ${num(rem)}`)}.`,
        });
      },
    },
    {
      id: "find-k",
      title: "나머지로 상수 찾기",
      level: 2,
      make: (r) => {
        const k = r.nonzero(-5, 5);
        const c1 = r.bool(0.4) ? 0 : r.nonzero(-5, 5);
        const c0 = r.nonzero(-6, 6);
        const a = r.pick([-3, -2, -1, 1, 2, 3]);
        const rem = evalPoly([1, k, c1, c0], a);
        const rest = a ** 3 + c1 * a + c0;
        need(rem !== 0 && rest !== 0);
        const f = linear([[1, "x^{3}"], [1, "kx^{2}"], [c1, "x"], [c0, ""]]);
        return numeric({
          prompt: `다항식 ${J(f, "을/를")} ${J(xm(a), "으로/로")} 나눈 나머지가 $${num(rem)}$일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`나머지정리에서 ${J(`f(${num(a)}) = ${num(rem)}`)}.`,`식에 ${J(`x = ${num(a)}`, "을/를")} 넣어 $k$에 대한 방정식을 만들어요.`],
          explain: `${J(`f(${num(a)}) = ${linear([[a * a, "k"], [rest, ""]])}`, "이고/이고")} 이 값이 ${J(num(rem), "이어야/여야")} 해요. ${a * a === 1 ? "" : `$${linear([[a * a, "k"]])} = ${num(rem - rest)}$에서 `}${J(`k = ${num(k)}`)}.`,
        });
      },
    },
    {
      id: "shifted-identity",
      title: "값을 넣어 계수 정하기",
      level: 2,
      make: (r) => {
        const L = r.pick([1, 1, 2, 3]);
        const p = r.nonzero(-5, 5);
        const q = r.int(-6, 6);
        const m = r.nonzero(-3, 3);
        const f = [L, p, q];
        const c = evalPoly(f, m);
        const b = 2 * L * m + p;
        const s = evalPoly(f, m + 1);
        const ask = r.pick(["b", "c", "a + b + c"] as const);
        const ans = ask === "b" ? b : ask === "c" ? c : s;
        need(b !== 0 && c !== 0 && ans !== 0);
        const u = `(${xm(m)})`;
        return numeric({
          prompt: `등식 $${poly(f)} = a${u}^{2} + b${u} + c$가 $x$에 대한 항등식일 때, $${ask}$의 값을 구하세요.`,
          answer: ans,
          hints: [`${J(`x = ${num(m)}`, "을/를")} 넣으면 우변에는 $c$만 남아요.`, ask === "c" ? "좌변에 같은 값을 넣어 계산해요." : `${J(`x = ${num(m + 1)}`, "을/를")} 넣으면 괄호 안이 1이 되어 우변이 $a + b + c$가 돼요.`],
          explain:
            `${J(`x = ${num(m)}`, "을/를")} 넣으면 $c = ${termValues(f, m)} = ${num(c)}$. ` +
            (ask === "c"
              ? `그래서 ${J(`c = ${num(c)}`)}.`
              : `${J(`x = ${num(m + 1)}`, "을/를")} 넣으면 $a + b + c = ${num(s)}$. ` +
                (ask === "b" ? `$x^{2}$의 계수를 비교하면 ${J(`a = ${num(L)}`, "이므로/이므로")} ${J(`b = ${num(s)} - ${paren(L)} - ${paren(c)} = ${num(b)}`)}.` : `그래서 ${J(`a + b + c = ${num(s)}`)}.`)),
        });
      },
    },
    {
      id: "division-identity",
      title: "나눗셈의 등식 쓰기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const b = r.int(-5, 5);
        const qv = r.nonzero(-6, 6);
        const rem = r.nonzero(-9, 9);
        need(b !== a && Math.abs(b - a) !== 1);
        const ans = (b - a) * qv + rem;
        need(ans !== rem && ans !== 0);
        return numeric({
          prompt: `다항식 $f(x)$를 ${J(xm(a), "으로/로")} 나눈 몫이 $Q(x)$, 나머지가 ${J(num(rem))}. $Q(${num(b)}) = ${num(qv)}$일 때, $f(${num(b)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`나눗셈을 등식으로 쓰면 $f(x) = (${xm(a)})Q(x) ${signed(rem)}$`, `이 등식은 항등식이라 ${J(`x = ${num(b)}`, "을/를")} 넣어도 성립해요.`],
          explain: `$f(x) = (${xm(a)})Q(x) ${signed(rem)}$에 ${J(`x = ${num(b)}`, "을/를")} 넣으면 ${J(`f(${num(b)}) = ${paren(b - a)} \\times ${paren(qv)} ${signed(rem)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "two-remainders",
      title: "이차식으로 나눈 나머지",
      level: 3,
      make: (r) => {
        const [a, b] = r.sample([-3, -2, -1, 1, 2, 3, 4], 2).sort((x, y) => x - y);
        const m = r.nonzero(-4, 4);
        const n = r.int(-6, 6);
        const c = r.pick([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter((v) => v !== a && v !== b));
        const [r1, r2] = [m * a + n, m * b + n];
        const ans = m * c + n;
        need(r1 !== 0 && r2 !== 0);
        return numeric({
          prompt: `다항식 $f(x)$를 ${J(xm(a), "으로/로")} 나눈 나머지는 $${num(r1)}$, ${J(xm(b), "으로/로")} 나눈 나머지는 ${J(num(r2))}. $f(x)$를 ${J(`(${xm(a)})(${xm(b)})`, "으로/로")} 나눈 나머지를 $R(x)$라 할 때, $R(${num(c)})$의 값을 구하세요.`,
          answer: ans,
          hints: ["이차식으로 나눈 나머지는 일차 이하의 식이에요. $R(x) = px + q$로 놓아요.", `$f(${num(a)}) = ${num(r1)}$, $f(${num(b)}) = ${num(r2)}$ 두 조건으로 $p$, $q$를 구해요.`],
          explain: `$R(x) = px + q$로 놓으면 $f(x) = (${xm(a)})(${xm(b)})Q(x) + px + q$예요. ${J(`x = ${num(a)}`, "을/를")} 넣으면 $${linear([[a, "p"], [1, "q"]])} = ${num(r1)}$, ${J(`x = ${num(b)}`, "을/를")} 넣으면 $${linear([[b, "p"], [1, "q"]])} = ${num(r2)}$. 연립하면 $p = ${num(m)}$, ${J(`q = ${num(n)}`, "이라/라")} $R(x) = ${linear([[m, "x"], [n, ""]])}$, 그래서 ${J(`R(${num(c)}) = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "two-conditions",
      title: "나머지 조건 두 개로 계수 찾기",
      level: 3,
      make: (r) => {
        const [p, q] = r.sample([1, -1, 2, -2], 2);
        const a = r.nonzero(-4, 4);
        const b = r.nonzero(-4, 4);
        const c0 = r.int(-5, 5);
        const f = [1, a, b, c0];
        const [r1, r2] = [evalPoly(f, p), evalPoly(f, q)];
        need(r1 !== r2);
        const fx = linear([[1, "x^{3}"], [1, "ax^{2}"], [1, "bx"], [c0, ""]]);
        const eq = (v: number, rv: number) => `${linear([[v * v, "a"], [v, "b"]])} = ${num(rv - v ** 3 - c0)}`;
        return numeric({
          prompt: `다항식 ${J(fx, "을/를")} ${J(xm(p), "으로/로")} 나눈 나머지는 $${num(r1)}$, ${J(xm(q), "으로/로")} 나눈 나머지는 ${J(num(r2))}. 상수 $a$, $b$에 대하여 $ab$의 값을 구하세요.`,
          answer: a * b,
          hints: [`나머지정리에서 $f(${num(p)}) = ${num(r1)}$, $f(${num(q)}) = ${num(r2)}$`, "두 식을 $a$, $b$에 대한 연립방정식으로 풀어요."],
          explain: `$f(${num(p)}) = ${num(r1)}$에서 $${eq(p, r1)}$, $f(${num(q)}) = ${num(r2)}$에서 $${eq(q, r2)}$. 연립하면 $a = ${num(a)}$, ${J(`b = ${num(b)}`, "이므로/이므로")} ${J(`ab = ${num(a * b)}`)}.`,
        });
      },
    },
  ],
};
export default set;
