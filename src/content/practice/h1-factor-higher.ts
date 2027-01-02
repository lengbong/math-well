import type { PracticeSet } from "@/content/types";
import { choice, divisors, evalPoly, gcd, josa, josaOnly, linear, need, num, numeric, poly, term, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x - 3", "으로/로") → "$x - 3$으로" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const mul = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
/** x − a 꼴 일차식 */
const xm = (a: number) => poly([1, -a]);
/** 근으로 만든 다항식 (x − a)(x − b)… */
const fromRoots = (roots: number[]) => roots.reduce((acc, a) => mul(acc, [1, -a]), [1]);
/** 인수분해한 꼴 (x − a)(x − b)… */
const factored = (roots: number[]) => roots.map((a) => `(${xm(a)})`).join("");
/** 0이 아닌 서로 다른 정수 n개 */
const distinct = (r: Rng, n: number, lo: number, hi: number) => {
  const pool: number[] = [];
  for (let v = lo; v <= hi; v++) if (v !== 0) pool.push(v);
  return r.sample(pool, n);
};
/** f(a)를 항별 값의 합으로. 예: "8 - 12 + 4" */
const termValues = (c: number[], a: number) => linear(c.map((k, i) => [k * a ** (c.length - 1 - i), ""] as [number, string]));

const set: PracticeSet = {
  conceptId: "h1-factor-higher",
  templates: [
    {
      id: "factor-from-zero",
      title: "f(a) = 0이면 인수는?",
      level: 1,
      make: (r) => {
        const roots = distinct(r, 3, -5, 5);
        const a = roots[0];
        const f = fromRoots(roots);
        need(Math.abs(f[3]) <= 40);
        const wrong = [-a, a + 1, a - 1, 2 * a, 0].filter((v) => evalPoly(f, v) !== 0).map((v) => `$${xm(v)}$`);
        return choice(r, {
          prompt: `$f(x) = ${poly(f)}$에서 ${J(`f(${num(a)}) = 0`)}. 다음 중 $f(x)$의 인수는?`,
          correct: `$${xm(a)}$`,
          wrong,
          hints: ["인수정리: $f(a) = 0$이면 $x - a$가 $f(x)$의 인수예요.", `$a = ${num(a)}$일 때 $x - a$를 써 봐요. 부호에 주의해요.`],
          explain: `$f(${num(a)}) = 0$이므로 인수정리에서 ${a < 0 ? `$x - (${num(a)})$, 곧 ` : ""}${J(xm(a), "이/가")} 인수예요.`,
        });
      },
    },
    {
      id: "candidate-count",
      title: "넣어 볼 후보의 개수",
      level: 1,
      make: (r) => {
        const c = r.int(2, 30) * r.pick([1, -1]);
        const f = [1, r.int(-6, 6), r.int(-9, 9), c];
        need(f[1] !== 0 || f[2] !== 0);
        const ds = divisors(Math.abs(c));
        return numeric({
          prompt: `다항식 $${poly(f)}$의 인수 $x - a$를 찾으려고 해요. 상수항을 보고 정할 때, 넣어 볼 정수 $a$의 후보는 모두 몇 개일까요?`,
          answer: 2 * ds.length,
          unit: "개",
          hints: [`후보는 상수항 $${num(c)}$의 약수예요.`, "양수와 음수를 모두 세요."],
          explain: `${Math.abs(c)}의 약수는 ${ds.join(", ")}${josaOnly(ds[ds.length - 1], "으로/로")} ${ds.length}개예요. 여기에 $\\pm$를 붙이면 후보는 모두 $${ds.length} \\times 2 = ${2 * ds.length}$(개)예요.`,
        });
      },
    },
    {
      id: "synthetic-division",
      title: "조립제법으로 나누기",
      level: 1,
      make: (r) => {
        const q = [1, r.int(-4, 4), r.nonzero(-5, 5)];
        const k = r.nonzero(-3, 3);
        const rem = r.nonzero(-9, 9);
        const f = mul(q, [1, -k]);
        f[3] += rem;
        // 부호를 거꾸로 넣은 실수: −k를 넣고 조립제법
        const q2 = [f[0], f[1] - k * f[0]];
        q2.push(f[2] - k * q2[1]);
        const rem2 = f[3] - k * q2[2];
        const opt = (qq: number[], rr: number) => `몫 $${poly(qq)}$, 나머지 $${num(rr)}$`;
        return choice(r, {
          prompt: `조립제법으로 ${J(`(${poly(f)}) \\div (${xm(k)})`, "을/를")} 하면 몫과 나머지는?`,
          correct: opt(q, rem),
          wrong: [opt(q2, rem2), opt(q, -rem), opt([q[0], q[1], q[2] + k], rem), opt([q[0], q[1] + 1, q[2]], rem), opt(f.slice(0, 3), rem)],
          hints: [`조립제법의 윗줄에는 계수 $${f.map(num).join(",\\ ")}$, 왼쪽에는 $${num(k)}$. 빈 차수가 있으면 그 자리에 0을 써요.`, "맨 앞 계수를 그대로 내리고, '곱해서 올리고 더해서 내리기'를 되풀이해요."],
          explain: `$a = ${num(k)}$일 때 조립제법의 아랫줄은 $${[...q, rem].map(num).join(",\\ ")}$ 순서로 나와요. 앞의 세 수가 몫 $${poly(q)}$의 계수이고, 마지막 수 ${J(num(rem), "이/가")} 나머지예요.`,
        });
      },
    },
    {
      id: "divisible-find-a",
      title: "나누어떨어지게 하는 상수",
      level: 2,
      make: (r) => {
        const k = r.pick([-3, -2, -1, 1, 2, 3]);
        const a = r.nonzero(-5, 5);
        const c1 = r.int(-6, 6);
        const c0 = -(k ** 3 + a * k * k + c1 * k);
        need(c0 !== 0 && Math.abs(c0) <= 30);
        const rest = k ** 3 + c1 * k + c0;
        const fx = linear([[1, "x^{3}"], [1, "ax^{2}"], [c1, "x"], [c0, ""]]);
        return numeric({
          prompt: `다항식 ${J(fx, "이/가")} ${J(xm(k), "으로/로")} 나누어떨어질 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`나누어떨어진다는 것은 나머지가 0, 곧 $f(${num(k)}) = 0$이라는 뜻이에요.`, `식에 ${J(`x = ${num(k)}`, "을/를")} 넣어 $a$에 대한 방정식을 만들어요.`],
          explain: `인수정리에서 $f(${num(k)}) = 0$이어야 해요. $f(${num(k)}) = ${linear([[k * k, "a"], [rest, ""]])} = 0$에서 ${J(`a = ${num(a)}`)}.`,
        });
      },
    },
    {
      id: "pick-factor",
      title: "인수 고르기",
      level: 2,
      make: (r) => {
        const roots = distinct(r, 3, -4, 4);
        const f = fromRoots(roots);
        const p = roots[0];
        const others = r.shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((v) => !roots.includes(v)));
        // 부호만 바꾼 것(−p)이 근이 아니면 꼭 오답에 넣는다
        const wrongVals = roots.includes(-p) ? others.slice(0, 3) : [-p, ...others.filter((v) => v !== -p).slice(0, 2)];
        const sorted = [...roots].sort((x, y) => x - y);
        return choice(r, {
          prompt: `다음 중 다항식 $${poly(f)}$의 인수는?`,
          correct: `$${xm(p)}$`,
          wrong: wrongVals.map((v) => `$${xm(v)}$`),
          hints: ["$x - a$가 인수인지는 $f(a) = 0$인지로 확인해요.", "$x + 2$가 인수인지 보려면 $f(-2)$를 계산해요. 부호가 반대예요."],
          explain: `${J(`f(${num(p)}) = ${termValues(f, p)} = 0`, "이라/라")} ${J(xm(p), "이/가")} 인수예요. ${wrongVals.map((v) => `$f(${num(v)}) = ${num(evalPoly(f, v))}$`).join(", ")}처럼 다른 보기는 0이 되지 않아요. 전체는 ${J(factored(sorted))}.`,
        });
      },
    },
    {
      id: "full-factor",
      title: "일차식의 곱으로 모두 쪼개기",
      level: 2,
      make: (r) => {
        const roots = distinct(r, 3, -4, 4).sort((x, y) => x - y);
        const f = fromRoots(roots);
        const [p, q, s] = roots;
        const show = (rs: number[]) => `$${factored([...rs].sort((x, y) => x - y))}$`;
        const first = roots.find((v) => Math.abs(v) === Math.min(...roots.map(Math.abs)))!;
        const rest = roots.filter((v) => v !== first);
        return choice(r, {
          prompt: `${J(poly(f), "을/를")} 인수분해하면?`,
          correct: show(roots),
          wrong: [show([-p, -q, -s]), show([-p, q, s]), show([p, q, -s]), show([p, -q, s]), show([p, q, s + 1])],
          hints: ["상수항의 약수를 넣어 $f(a) = 0$이 되는 $a$를 하나 찾아요.", "찾은 $x - a$로 조립제법을 하고, 몫인 이차식을 다시 인수분해해요."],
          explain: `$f(${num(first)}) = 0$이므로 ${J(xm(first), "이/가")} 인수예요. 조립제법으로 나누면 몫은 $${poly(fromRoots(rest))} = ${factored(rest)}$. 그래서 ${J(`${poly(f)} = ${factored(roots)}`)}.`,
        });
      },
    },
    {
      id: "biquadratic",
      title: "x²을 한 덩어리로 보기",
      level: 2,
      make: (r) => {
        const a = r.int(1, 6);
        const pm = (k: number) => `(x + ${k})(x - ${k})`;
        if (r.bool(0.6)) {
          const b = r.int(2, 7);
          need(a < b);
          const f = [1, 0, -(a * a + b * b), 0, a * a * b * b];
          return choice(r, {
            prompt: `${J(poly(f), "을/를")} 인수분해하면?`,
            correct: `$${pm(a)}${pm(b)}$`,
            wrong: [`$${pm(a)}(x^{2} + ${b * b})$`, `$(x^{2} + ${a * a})${pm(b)}$`, `$(x^{2} + ${a * a})(x^{2} + ${b * b})$`, `$(x - ${a})^{2}(x - ${b})^{2}$`],
            hints: ["$x^{2} = t$로 놓으면 $t$에 대한 이차식이 돼요.", `${J(poly([1, -(a * a + b * b), a * a * b * b], "t"), "을/를")} 인수분해한 다음 $t$를 $x^{2}$으로 되돌려요.`],
            explain: `$x^{2} = t$로 놓으면 $${poly([1, -(a * a + b * b), a * a * b * b], "t")} = (t - ${a * a})(t - ${b * b})$. 되돌리면 $(x^{2} - ${a * a})(x^{2} - ${b * b})$이고, 두 식 모두 제곱의 차라서 ${J(`${pm(a)}${pm(b)}`)}.`,
          });
        }
        const c = r.int(1, 7);
        need(c !== a * a);
        const f = [1, 0, c - a * a, 0, -a * a * c];
        return choice(r, {
          prompt: `${J(poly(f), "을/를")} 인수분해하면?`,
          correct: `$${pm(a)}(x^{2} + ${c})$`,
          wrong: [`$${pm(a)}(x^{2} - ${c})$`, `$(x^{2} + ${a * a})(x^{2} - ${c})$`, `$(x^{2} + ${a * a})(x^{2} + ${c})$`, `$(x - ${a})^{2}(x^{2} + ${c})$`],
          hints: ["$x^{2} = t$로 놓으면 $t$에 대한 이차식이 돼요.", `${J(poly([1, c - a * a, -a * a * c], "t"), "을/를")} 인수분해한 다음 $t$를 $x^{2}$으로 되돌려요.`],
          explain: `$x^{2} = t$로 놓으면 $${poly([1, c - a * a, -a * a * c], "t")} = (t - ${a * a})(t + ${c})$. 되돌리면 $(x^{2} - ${a * a})(x^{2} + ${c})$이고, 앞의 식만 제곱의 차로 더 쪼개져서 ${J(`${pm(a)}(x^{2} + ${c})`)}.`,
        });
      },
    },
    {
      id: "cube-formula",
      title: "세제곱의 합·차 공식",
      level: 2,
      make: (r) => {
        const m = r.pick([1, 1, 1, 2, 3]);
        const n = r.int(1, 5);
        const plus = r.bool();
        need(gcd(m, n) === 1);
        const f = poly([m ** 3, 0, 0, plus ? n ** 3 : -(n ** 3)]);
        const lin = (s: number) => poly([m, s * n]);
        const quad = (mid: number) => poly([m * m, mid, n * n]);
        const sg = plus ? 1 : -1;
        const A = term(m, "x");
        return choice(r, {
          prompt: `${J(f, "을/를")} 인수분해하면?`,
          correct: `$(${lin(sg)})(${quad(-sg * m * n)})$`,
          wrong: [`$(${lin(sg)})(${quad(sg * m * n)})$`, `$(${lin(sg)})(${quad(-sg * 2 * m * n)})$`, `$(${lin(-sg)})(${quad(sg * m * n)})$`, `$(${lin(sg)})^{3}$`, `$(${lin(sg)})(${poly([m * m, 0, n * n])})$`],
          hints: [`$${f} = (${A})^{3} ${plus ? "+" : "-"} ${n}^{3}$으로 봐요.`, plus ? "$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$" : "$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$"],
          explain: `${plus ? "$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$" : "$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$"}에 $a = ${A}$, ${J(`b = ${n}`, "을/를")} 넣으면 ${J(`(${lin(sg)})(${quad(-sg * m * n)})`)}. 가운데 항의 부호는 일차식의 부호와 반대예요.`,
        });
      },
    },
    {
      id: "leading-two",
      title: "최고차항의 계수가 2일 때",
      level: 3,
      make: (r) => {
        const [a, c] = distinct(r, 2, -3, 3);
        const p = r.pick([-5, -3, -1, 1, 3, 5]);
        const quad = mul([2, p], [1, -c]);
        const f = mul([1, -a], quad);
        need(Math.abs(f[3]) <= 40 && Math.abs(a) <= Math.abs(c));
        return numeric({
          prompt: `${J(poly(f), "을/를")} 계수가 정수인 일차식 세 개의 곱으로 인수분해하면, 그중 하나는 $2x + p$ 꼴이에요. $p$의 값을 구하세요.`,
          answer: p,
          hints: [`먼저 $f(a) = 0$이 되는 정수 $a$를 찾아요. ${J(`f(${num(a)})`, "을/를")} 계산해 봐요.`, `${J(xm(a), "으로/로")} 나눈 몫은 $x^{2}$의 계수가 2인 이차식이에요. 이것을 다시 인수분해해요.`],
          explain: `$f(${num(a)}) = 0$이라 ${J(xm(a), "이/가")} 인수예요. 조립제법으로 나누면 몫은 $${poly(quad)} = (${poly([2, p])})(${xm(c)})$. 그래서 $${poly(f)} = (${xm(a)})(${poly([2, p])})(${xm(c)})$이고 ${J(`p = ${num(p)}`)}.`,
        });
      },
    },
    {
      id: "two-factors",
      title: "두 인수로 계수 찾기",
      level: 3,
      make: (r) => {
        const [p, q] = r.sample([-3, -2, 2, 3], 2).sort((x, y) => x - y);
        const t = r.pick([-4, -3, -2, -1, 1, 2, 3, 4].filter((v) => v !== p && v !== q));
        const f = fromRoots([p, q, t]);
        const [, a, b, c0] = f;
        need(a !== 0 && b !== 0 && a + b !== 0);
        const fx = linear([[1, "x^{3}"], [1, "ax^{2}"], [1, "bx"], [c0, ""]]);
        return numeric({
          prompt: `다항식 ${J(fx, "이/가")} ${J(`(${xm(p)})(${xm(q)})`, "으로/로")} 나누어떨어질 때, 상수 $a$, $b$에 대하여 $a + b$의 값을 구하세요.`,
          answer: a + b,
          hints: ["삼차식이 이차식으로 나누어떨어지면 몫은 일차식 $x - k$ 꼴이에요.", `$(${xm(p)})(${xm(q)})(x - k)$의 상수항이 ${J(num(c0), "이/가")} 되는 $k$를 찾아요.`],
          explain: `몫을 $x - k$라 하면 $f(x) = (${xm(p)})(${xm(q)})(x - k)$예요. 상수항을 비교하면 $${term(-p * q, "k")} = ${num(c0)}$에서 $k = ${num(t)}$. 전개하면 $${poly(f)}$이므로 $a = ${num(a)}$, ${J(`b = ${num(b)}`, "이고/이고")} ${J(`a + b = ${num(a + b)}`)}.`,
        });
      },
    },
  ],
};
export default set;
