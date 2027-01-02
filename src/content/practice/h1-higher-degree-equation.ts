import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, pickOne, poly, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x = 3", "을/를") → "$x = 3$을" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const mul = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
const fromRoots = (roots: number[]) => roots.reduce((acc, a) => mul(acc, [1, -a]), [1]);
/** 인수분해 꼴. 근이 0이면 x */
const factored = (roots: number[]) => roots.map((a) => (a === 0 ? "x" : `(${poly([1, -a])})`)).join("");
const eq = (c: number[]) => `${poly(c)} = 0`;
const distinct = (r: Rng, n: number, lo: number, hi: number) => {
  const pool: number[] = [];
  for (let v = lo; v <= hi; v++) if (v !== 0) pool.push(v);
  return r.sample(pool, n);
};
/** p ± qi 표기 */
const pmi = (p: number, q: number) => `${p === 0 ? "" : `${num(p)} `}\\pm ${q === 1 ? "" : q}i`;
/** 대각선이 자연수인 직사각형 [짧은 변, 긴 변, 대각선] */
const TRIPLES = [
  [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20],
  [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34],
];

const set: PracticeSet = {
  conceptId: "h1-higher-degree-equation",
  templates: [
    {
      id: "cubic-roots",
      title: "삼차방정식 풀기",
      level: 1,
      make: (r) => {
        const roots = distinct(r, 3, -4, 5).sort((x, y) => x - y);
        const f = fromRoots(roots);
        need(Math.abs(f[3]) <= 40);
        const askBig = r.bool();
        const first = [...roots].sort((x, y) => Math.abs(x) - Math.abs(y))[0];
        const rest = roots.filter((v) => v !== first);
        return numeric({
          prompt: `삼차방정식 $${eq(f)}$의 세 근 중 가장 ${askBig ? "큰" : "작은"} 것을 구하세요.`,
          answer: askBig ? roots[2] : roots[0],
          hints: ["상수항의 약수를 넣어 식의 값이 0이 되는 수를 하나 찾아요.", "찾은 일차식으로 조립제법을 하고, 몫인 이차식을 인수분해해요."],
          explain: `${J(`x = ${num(first)}`, "을/를")} 넣으면 0이 되므로 조립제법으로 나누면 $(${poly([1, -first])})(${poly(fromRoots(rest))}) = 0$, 곧 $${factored(roots)} = 0$. 근은 ${J(roots.map(num).join(",\\ "), "이고/이고")} 가장 ${askBig ? "큰" : "작은"} 것은 ${J(num(askBig ? roots[2] : roots[0]))}.`,
        });
      },
    },
    {
      id: "biquadratic-roots",
      title: "x²을 한 덩어리로 보는 사차방정식",
      level: 1,
      make: (r) => {
        const a = r.int(1, 6);
        const b = r.int(2, 7);
        need(a < b);
        const f = [1, 0, -(a * a + b * b), 0, a * a * b * b];
        const askSum = r.bool(0.6);
        return numeric({
          prompt: `사차방정식 $${eq(f)}$의 근 중 ${askSum ? "양수인 것을 모두 더한 값" : "가장 작은 것"}을 구하세요.`,
          answer: askSum ? a + b : -b,
          hints: ["$x^{2} = t$로 놓으면 $t$에 대한 이차방정식이 돼요.", `$${poly([1, -(a * a + b * b), a * a * b * b], "t")} = 0$을 풀어요.`],
          explain: `$x^{2} = t$로 놓으면 $(t - ${a * a})(t - ${b * b}) = 0$. $x^{2} = ${a * a}$ 또는 ${J(`x^{2} = ${b * b}`, "이므로/이므로")} $x = \\pm ${a}$, $x = \\pm ${b}$. ${askSum ? `양수인 근은 $${a}$, ${J(`${b}`, "이고/이고")} 합은 ${J(`${a + b}`)}.` : `가장 작은 근은 ${J(num(-b))}.`}`,
        });
      },
    },
    {
      id: "cubic-real-count",
      title: "서로 다른 실근의 개수",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const kind = r.int(0, 2);
        let q: number[];
        if (kind === 1) {
          const m = r.nonzero(-5, 5);
          need(m !== a);
          q = [1, -2 * m, m * m];
        } else {
          q = [1, r.int(-6, 6), r.nonzero(-9, 9)];
        }
        const D = q[1] * q[1] - 4 * q[2];
        need(kind === 0 ? D < 0 : kind === 1 ? D === 0 : D > 0);
        need(a * a + q[1] * a + q[2] !== 0);
        const choices = ["1개", "2개", "3개"];
        return pickOne({
          prompt: `방정식 $(${poly([1, -a])})(${poly(q)}) = 0$의 서로 다른 실근은 몇 개일까요?`,
          choices,
          correct: choices[kind],
          hints: [`$${poly([1, -a])} = 0$에서 실근 하나는 바로 나와요.`, `남은 $${eq(q)}$의 실근이 몇 개인지 판별식으로 확인해요.`],
          explain: `$${poly([1, -a])} = 0$에서 $x = ${num(a)}$. $${eq(q)}$의 판별식은 $D = ${num(D)}$. ${
            D < 0
              ? "$D < 0$이라 이 이차방정식의 두 근은 허근이에요. 그래서 실근은 1개예요."
              : D === 0
                ? `$D = 0$이라 중근 $x = ${num(-q[1] / 2)}$ 하나가 더 있어요. 그래서 서로 다른 실근은 2개예요.`
                : `$D > 0$이라 서로 다른 두 실근이 더 있고, 둘 다 ${J(num(a), "과는/와는")} 다른 수예요. 그래서 서로 다른 실근은 3개예요.`
          }`,
        });
      },
    },
    {
      id: "biquadratic-real-count",
      title: "사차방정식의 실근의 개수",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const a = r.int(1, 5);
        const c = r.int(1, 6);
        // t = x²에 대한 두 근 [t1, t2]
        const ts = kind === 0 ? [-c, -(c + r.int(1, 4))] : kind === 1 ? [a * a, -c] : [a * a, (a + r.int(1, 3)) ** 2];
        const f = [1, 0, -(ts[0] + ts[1]), 0, ts[0] * ts[1]];
        const choices = ["0개", "2개", "4개"];
        const side = (t: number) => (t > 0 ? `$x^{2} = ${t}$에서 $x = \\pm ${Math.sqrt(t)}$` : `$x^{2} = ${num(t)}$의 근은 실수가 아니에요`);
        return pickOne({
          prompt: `사차방정식 $${eq(f)}$의 서로 다른 실근은 몇 개일까요?`,
          choices,
          correct: choices[kind],
          hints: ["$x^{2} = t$로 놓고 $t$에 대한 이차방정식을 풀어요.", "$x^{2} = (\\text{양수})$이면 실근이 2개, $x^{2} = (\\text{음수})$이면 실근이 없어요."],
          explain: `$x^{2} = t$로 놓으면 $${poly([1, -(ts[0] + ts[1]), ts[0] * ts[1]], "t")} = 0$, 곧 $t = ${num(ts[0])}$ 또는 $t = ${num(ts[1])}$. ${side(ts[0])}. ${side(ts[1])}. 그래서 실근은 ${choices[kind]}예요.`,
        });
      },
    },
    {
      id: "complex-roots",
      title: "삼차방정식의 허근",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-3, 3);
        const p = r.nonzero(-3, 3);
        const q = r.int(1, 4);
        const quad = [1, -2 * p, p * p + q * q];
        const f = mul([1, -a], quad);
        need(Math.abs(f[3]) <= 60);
        const opt = (pp: number, qq: number) => `$x = ${pmi(pp, qq)}$`;
        return choice(r, {
          prompt: `삼차방정식 $${eq(f)}$의 허근은?`,
          correct: opt(p, q),
          wrong: [opt(-p, q), opt(q, Math.abs(p)), opt(p, 2 * q), opt(-p, 2 * q), opt(2 * p, q)],
          hints: [`${J(`x = ${num(a)}`, "을/를")} 넣으면 식의 값이 0이에요. 조립제법으로 나눠요.`, "몫인 이차방정식은 근의 공식으로 풀어요."],
          explain: `${J(`x = ${num(a)}`, "이/가")} 근이므로 $(${poly([1, -a])})(${poly(quad)}) = 0$. $${eq(quad)}$에 근의 공식을 쓰면 $x = ${num(p)} \\pm \\sqrt{${p * p} - ${p * p + q * q}} = ${num(p)} \\pm \\sqrt{${-q * q}}$, 곧 ${J(`x = ${pmi(p, q)}`)}.`,
        });
      },
    },
    {
      id: "omega",
      title: "x³ = 1의 허근 ω",
      level: 2,
      make: (r) => {
        const mode = r.pick([0, 0, 0, 1, 1, 1, 1, 2, 2, 2]);
        const exp = (res: number) => res + 3 * r.int(1, 9);
        const exps = mode === 0 ? r.shuffle([exp(0), exp(1), exp(2)]) : mode === 1 ? r.shuffle([exp(1), exp(2)]) : [exp(0) + 3];
        const ans = mode === 0 ? 0 : mode === 1 ? -1 : 1;
        const w = (e: number) => (e === 0 ? "1" : e === 1 ? "\\omega" : `\\omega^{${e}}`);
        const expr = exps.map(w).join(" + ");
        const reduced = exps.map((e) => w(e % 3)).join(" + ");
        return numeric({
          prompt: `방정식 $x^{3} = 1$의 한 허근을 $\\omega$라 할 때, $${expr}$의 값을 구하세요.`,
          answer: ans,
          hints: ["$\\omega^{3} = 1$이라서 지수를 3으로 나눈 나머지만 남겨도 돼요.", "$\\omega$는 $x^{2} + x + 1 = 0$의 근이라 $\\omega^{2} + \\omega + 1 = 0$이에요."],
          explain:
            `$\\omega^{3} = 1$이므로 지수를 3으로 나눈 나머지만 남기면 $${expr} = ${reduced}$. ` +
            (mode === 2 ? "그래서 답은 $1$이에요." : mode === 0 ? "$\\omega^{2} + \\omega + 1 = 0$이므로 답은 $0$이에요." : "$\\omega^{2} + \\omega + 1 = 0$에서 $\\omega^{2} + \\omega = -1$이므로 답은 $-1$이에요."),
        });
      },
    },
    {
      id: "system-sum",
      title: "일차식과 이차식의 연립방정식",
      level: 2,
      make: (r) => {
        const x = r.nonzero(-5, 7);
        const y = r.nonzero(-6, 6);
        need(x > y);
        const [s, t] = [x + y, x * x + y * y];
        need(s !== 0);
        return numeric({
          prompt: `연립방정식 $x + y = ${num(s)}$, $x^{2} + y^{2} = ${t}$의 해 중에서 $x > y$인 해의 $x$의 값을 구하세요.`,
          answer: x,
          hints: [`일차식을 ${J(`y = ${linear([[-1, "x"], [s, ""]])}`, "으로/로")} 고쳐 이차식에 넣어요.`, "$x$에 대한 이차방정식을 풀고, 각 $x$에 맞는 $y$를 구해요."],
          explain: `${J(`y = ${linear([[-1, "x"], [s, ""]])}`, "을/를")} 넣으면 $x^{2} + (${linear([[-1, "x"], [s, ""]])})^{2} = ${t}$. 정리하면 $${eq([1, -s, x * y])}$, 곧 $${factored([y, x])} = 0$. 해는 $(${num(y)},\\ ${num(x)})$, $(${num(x)},\\ ${num(y)})$. 이 중 $x > y$인 것은 ${J(`x = ${num(x)}`)}.`,
        });
      },
    },
    {
      id: "rectangle",
      title: "둘레와 대각선으로 변의 길이 찾기",
      level: 2,
      make: (r) => {
        const [a, b, d] = r.pick(TRIPLES);
        const askLong = r.bool();
        const P = 2 * (a + b);
        return numeric({
          prompt: `둘레가 ${P} m이고 대각선의 길이가 ${d} m인 직사각형 모양의 땅이 있어요. 이 땅의 ${askLong ? "긴" : "짧은"} 변의 길이는 몇 m일까요?`,
          answer: askLong ? b : a,
          unit: "m",
          hints: [`가로를 $x$ m, 세로를 $y$ m라 하면 둘레에서 $x + y = ${a + b}$`, `대각선에서 피타고라스 정리로 $x^{2} + y^{2} = ${d}^{2}$`],
          explain: `가로를 $x$ m, 세로를 $y$ m라 하면 $x + y = ${a + b}$, $x^{2} + y^{2} = ${d * d}$. $y = ${a + b} - x$를 넣어 정리하면 $${eq([1, -(a + b), a * b])}$, 곧 $${factored([a, b])} = 0$. 두 변은 ${a} m, ${b} m이고 ${askLong ? "긴" : "짧은"} 변은 ${askLong ? b : a} m예요.`,
        });
      },
    },
    {
      id: "remaining-root",
      title: "두 근으로 나머지 근과 계수 찾기",
      level: 3,
      make: (r) => {
        const [p, q, t] = distinct(r, 3, -4, 5);
        need(p < q);
        const f = fromRoots([p, q, t]);
        const [, a, , c0] = f;
        need(a !== 0 && Math.abs(c0) <= 60);
        const askRoot = r.bool(0.6);
        const fx = linear([[1, "x^{3}"], [1, "ax^{2}"], [1, "bx"], [c0, ""]]);
        return numeric({
          prompt: `삼차방정식 $${fx} = 0$의 두 근이 $${num(p)}$, $${num(q)}$일 때, ${askRoot ? "나머지 한 근을" : "상수 $a$의 값을"} 구하세요.`,
          answer: askRoot ? t : a,
          hints: [`나머지 한 근을 $k$라 하면 좌변은 $${factored([p, q])}(x - k)$와 같아요.`, "양변의 상수항을 비교해 $k$부터 구해요."],
          explain: `나머지 한 근을 $k$라 하면 $${fx} = ${factored([p, q])}(x - k)$. 상수항을 비교하면 $${linear([[-p * q, "k"]])} = ${num(c0)}$에서 $k = ${num(t)}$.${askRoot ? "" : ` 전개하면 ${J(poly(f), "이므로/이므로")} ${J(`a = ${num(a)}`)}.`}`,
        });
      },
    },
    {
      id: "substitution",
      title: "같은 덩어리를 한 글자로",
      level: 3,
      make: (r) => {
        const k = r.pick([1, -1, 2, -2, 3]);
        const m = r.int(1, 4);
        const u = m * (m + k);
        need(u !== 0);
        const hasReal = r.bool();
        let v: number;
        let extra: number[] = [];
        if (hasReal) {
          const n = r.int(1, 5);
          v = n * (n + k);
          need(n !== m && v !== 0 && v !== u);
          extra = [n, -n - k];
        } else {
          v = -r.int(1, 6);
          need(k * k + 4 * v < 0);
        }
        need(u + v !== 0);
        const inner = poly([1, k, 0]);
        const lhs = linear([[1, `(${inner})^{2}`], [-(u + v), `(${inner})`], [u * v, ""]]);
        const reals = [m, -m - k, ...extra];
        need(new Set(reals).size === reals.length);
        const askBig = r.bool();
        const ans = askBig ? Math.max(...reals) : Math.min(...reals);
        const solve = (tv: number, roots: number[]) =>
          roots.length
            ? `$${inner} = ${num(tv)}$에서 $${factored(roots)} = 0$, 곧 $x = ${num(roots[0])}$ 또는 $x = ${num(roots[1])}$.`
            : `$${inner} = ${num(tv)}$에서 $${eq([1, k, -tv])}$의 판별식은 $${k * k} - ${-4 * tv} < 0$이라 실근이 없어요.`;
        return numeric({
          prompt: `방정식 $${lhs} = 0$의 실근 중 가장 ${askBig ? "큰" : "작은"} 것을 구하세요.`,
          answer: ans,
          hints: [`$${inner} = t$로 놓으면 $t$에 대한 이차방정식이 돼요.`, "구한 $t$의 값마다 $x$에 대한 이차방정식을 풀어요. 실근이 없는 경우도 있어요."],
          explain: `$${inner} = t$로 놓으면 $${poly([1, -(u + v), u * v], "t")} = 0$, 곧 $t = ${num(u)}$ 또는 $t = ${num(v)}$. ${solve(u, [m, -m - k])} ${solve(v, extra)} 실근 중 가장 ${askBig ? "큰" : "작은"} 것은 ${J(num(ans))}.`,
        });
      },
    },
  ],
};
export default set;
