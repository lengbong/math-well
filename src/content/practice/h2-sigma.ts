import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, poly, range, reduce, signed, sum } from "@/lib/practice";

/** Σ 기호(글 속에서도 위아래 번호가 제자리에 오도록 displaystyle) */
const sig = (lo: number | string, hi: number | string, body: string) => `\\displaystyle\\sum_{k=${lo}}^{${hi}} ${body}`;
/** k = lo..hi에 대해 f(k)를 실제로 더한 값 */
const add = (lo: number, hi: number, f: (k: number) => number) => sum(range(lo, hi).map(f));
const tri = (n: number) => (n * (n + 1)) / 2;
const sq = (n: number) => (n * (n + 1) * (2 * n + 1)) / 6;

const set: PracticeSet = {
  conceptId: "h2-sigma",
  templates: [
    {
      id: "expand",
      title: "Σ를 펼쳐 쓰기",
      level: 1,
      make: (r) => {
        const n = r.int(4, 5);
        const p = r.int(2, 5);
        const q = r.nonzero(-3, 4);
        need(p + q > 0);
        const body = linear([[p, "k"], [q, ""]]);
        const f = (k: number) => p * k + q;
        const row = (ks: number[], g: (k: number) => number) => `$${ks.map(g).join(" + ")}$`;
        return choice(r, {
          prompt: `$${sig(1, n, `(${body})`)}$의 뜻을 펼쳐 쓴 것은?`,
          correct: row(range(1, n), f),
          wrong: [row(range(0, n - 1), f), row(range(1, n), (k) => p * k), row(range(1, n), (k) => p + q * k), row(range(2, n + 1), f), row(range(1, n), (k) => k + q)].filter((w) => !w.includes("-") && !w.includes(" 0")),
          hints: [`$k$에 1부터 ${n}까지 차례로 넣어 $${body}$의 값을 계산해요.`, `첫 항은 $k = 1$일 때의 값 ${josa(`$${p} \\times 1 ${signed(q)} = ${f(1)}$`, "이에요/예요")}.`],
          explain: `$k = 1$이면 $${f(1)}$, $k = 2$이면 $${f(2)}$, …, $k = ${n}$이면 ${josa(`$${f(n)}$`, "이에요/예요")}. 그래서 $${range(1, n).map(f).join(" + ")}$이고, 더한 값은 ${josa(add(1, n, f), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-multiples",
      title: "자연수의 합 공식",
      level: 1,
      make: (r) => {
        const c = r.pick([1, 1, 2, 3, 4, 5, 6]);
        const n = r.int(8, 40);
        const ans = add(1, n, (k) => c * k);
        need(ans === c * tri(n));
        return numeric({
          prompt: `$${sig(1, n, c === 1 ? "k" : `${c}k`)}$의 값을 구하세요.`,
          answer: ans,
          hints: [c === 1 ? "1부터 $n$까지의 합은 $\\frac{n(n+1)}{2}$예요." : `곱해진 ${josa(c, "은/는")} Σ 밖으로 꺼낼 수 있어요.`, `$${sig(1, n, "k")} = \\frac{${n} \\times ${n + 1}}{2}$`],
          explain: `${josa(`$${sig(1, n, "k")} = \\frac{${n} \\times ${n + 1}}{2} = ${tri(n)}$`, "이에요/예요")}.` + (c === 1 ? "" : ` ${josa(c, "을/를")} 밖으로 꺼내면 ${josa(`$${c} \\times ${tri(n)} = ${ans}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "linear-sum",
      title: "일차식의 합",
      level: 1,
      make: (r) => {
        const n = r.int(6, 20);
        const p = r.int(2, 6);
        const q = r.nonzero(-5, 9);
        const ans = add(1, n, (k) => p * k + q);
        need(ans === p * tri(n) + q * n);
        return numeric({
          prompt: `$${sig(1, n, `(${linear([[p, "k"], [q, ""]])})`)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$${p}k$ 부분과 상수 $${num(q)}$ 부분으로 나눠 세요.`, `상수 ${josa(`$${num(q)}$`, "을/를")} ${n}번 더하면 ${josa(`$${paren(q)} \\times ${n}$`, "이에요/예요")}.`],
          explain: `${josa(`$${p}${sig(1, n, "k")} ${q < 0 ? "-" : "+"} ${Math.abs(q)} \\times ${n} = ${p} \\times ${tri(n)} ${signed(q * n)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-sum",
      title: "곱으로 된 식의 합",
      level: 2,
      make: (r) => {
        const n = r.int(4, 12);
        const c = r.int(1, 5);
        const ans = add(1, n, (k) => k * (k + c));
        need(ans === sq(n) + c * tri(n));
        return numeric({
          prompt: `$${sig(1, n, `k(k + ${c})`)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$k(k + ${c}) = ${poly([1, c, 0], "k")}$로 펼친 뒤 나눠 세요.`, `$${sig(1, n, "k^2")} = \\frac{${n} \\times ${n + 1} \\times ${2 * n + 1}}{6}$`],
          explain: `$k(k + ${c}) = ${poly([1, c, 0], "k")}$예요. $${sig(1, n, "k^2")} = \\frac{${n} \\times ${n + 1} \\times ${2 * n + 1}}{6} = ${sq(n)}$, $${sig(1, n, "k")} = ${tri(n)}$이니 ${josa(`$${sq(n)} + ${c === 1 ? "" : `${c} \\times `}${tri(n)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "start-not-one",
      title: "1이 아닌 번호부터 더하기",
      level: 2,
      make: (r) => {
        const m = r.int(3, 8);
        const n = m + r.int(3, 8);
        const square = r.bool(0.6);
        const f = (k: number) => (square ? k * k : k);
        const F = square ? sq : tri;
        const body = square ? "k^2" : "k";
        const ans = add(m, n, f);
        need(ans === F(n) - F(m - 1));
        return numeric({
          prompt: `$${sig(m, n, body)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`1부터 ${n}까지의 합에서 1부터 ${m - 1}까지의 합을 빼요.`, square ? "$\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$" : "$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}$"],
          explain: `${josa(`$${sig(1, n, body)} - ${sig(1, m - 1, body)} = ${F(n)} - ${F(m - 1)} = ${ans}$`, "이에요/예요")}. 빼는 쪽의 끝 번호는 ${josa(m, "이/가")} 아니라 ${josa(m - 1, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "odd-sum",
      title: "홀수의 합",
      level: 2,
      make: (r) => {
        const n = r.int(8, 40);
        const last = 2 * n - 1;
        const ans = add(1, n, (k) => 2 * k - 1);
        need(ans === n * n);
        return numeric({
          prompt: `$1 + 3 + 5 + \\cdots + ${last}$의 값을 구하세요.`,
          answer: ans,
          hints: [`${josa(last, "은/는")} 몇 번째 홀수일까요? ${josa(`$2k - 1 = ${last}$`, "을/를")} 풀어요.`, "1부터 시작하는 홀수 $n$개의 합은 $n^2$이에요."],
          explain: `$2k - 1 = ${last}$에서 $k = ${n}$이니 홀수 ${n}개의 합이에요. ${josa(`$${sig(1, n, "(2k - 1)")} = ${n}^2 = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "properties",
      title: "Σ의 성질",
      level: 2,
      make: (r) => {
        const n = r.int(5, 20);
        const A = r.int(-10, 30);
        const B = r.int(-10, 30);
        const p = r.int(2, 5);
        const q = r.nonzero(-3, 3);
        const c = r.nonzero(-4, 5);
        need(A !== 0 && B !== 0 && A !== B);
        const ans = p * A + q * B + c * n;
        const body = linear([[p, "a_k"], [q, "b_k"], [c, ""]]);
        return numeric({
          prompt: `$${sig(1, n, "a_k")} = ${num(A)}$, $${sig(1, n, "b_k")} = ${num(B)}$일 때, $${sig(1, n, `(${body})`)}$의 값을 구하세요.`,
          answer: ans,
          hints: ["Σ는 더한 것끼리 나눠 셀 수 있고, 곱해진 상수는 밖으로 꺼낼 수 있어요.", `상수 $${num(c)}$의 합은 ${josa(`$${num(c)}$`, "이/가")} 아니에요. ${n}번 더하니 ${josa(`$${paren(c)} \\times ${n}$`, "이에요/예요")}.`],
          explain: `$${p}${sig(1, n, "a_k")} ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}${sig(1, n, "b_k")} ${c < 0 ? "-" : "+"} ${Math.abs(c)} \\times ${n}$ 꼴로 나눠 세요. ${josa(`$${p} \\times ${paren(A)} ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : `${Math.abs(q)} \\times `}${paren(B)} ${signed(c * n)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-n",
      title: "합으로 끝 번호 찾기",
      level: 2,
      make: (r) => {
        const n = r.int(8, 30);
        const T = add(1, n, (k) => k);
        return numeric({
          prompt: `$${sig(1, "n", "k")} = ${T}$${josaOnly(T, "을/를")} 만족하는 자연수 $n$의 값을 구하세요.`,
          answer: n,
          hints: [`$\\frac{n(n+1)}{2} = ${T}$이니 ${josa(`$n(n+1) = ${2 * T}$`, "이에요/예요")}.`, `곱해서 ${josa(2 * T, "이/가")} 되는 이웃한 두 자연수를 찾아요.`],
          explain: `$\\frac{n(n+1)}{2} = ${T}$에서 $n(n+1) = ${2 * T} = ${n} \\times ${n + 1}$이니 ${josa(`$n = ${n}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "telescoping",
      title: "분수꼴의 합",
      level: 3,
      make: (r) => {
        const odd = r.bool(0.45);
        const n = odd ? r.int(4, 25) : r.int(5, 40);
        const [top, bottom] = odd ? reduce(n, 2 * n + 1) : reduce(n, n + 1);
        const ans = top / bottom;
        const actual = add(1, n, (k) => (odd ? 1 / ((2 * k - 1) * (2 * k + 1)) : 1 / (k * (k + 1))));
        need(Math.abs(actual - ans) < 1e-9);
        const body = odd ? "\\frac{1}{(2k-1)(2k+1)}" : "\\frac{1}{k(k+1)}";
        return numeric({
          prompt: `$${sig(1, n, body)}$의 값을 분수로 답하세요.`,
          answer: ans,
          hints: odd
            ? ["$\\frac{1}{2k-1} - \\frac{1}{2k+1}$을 통분하면 $\\frac{2}{(2k-1)(2k+1)}$예요. 그래서 반을 곱해야 해요.", "차례로 더하면 이웃한 분수끼리 지워지고 맨 앞과 맨 뒤만 남아요."]
            : ["$\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$로 쪼개요.", "차례로 더하면 이웃한 분수끼리 지워지고 맨 앞과 맨 뒤만 남아요."],
          explain: odd
            ? `$\\frac{1}{(2k-1)(2k+1)} = \\frac{1}{2}\\left(\\frac{1}{2k-1} - \\frac{1}{2k+1}\\right)$이에요. 더하면 가운데가 지워져 $\\frac{1}{2}\\left(1 - \\frac{1}{${2 * n + 1}}\\right) = \\frac{1}{2} \\times \\frac{${2 * n}}{${2 * n + 1}} = \\frac{${top}}{${bottom}}$만 남아요.`
            : `$\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$이에요. 더하면 가운데가 지워져 $1 - \\frac{1}{${n + 1}} = \\frac{${top}}{${bottom}}$만 남아요.`,
        });
      },
    },
    {
      id: "cube-sum",
      title: "세제곱의 합",
      level: 3,
      make: (r) => {
        const n = r.int(4, 10);
        const c = r.pick([0, 0, 1, 2, 3, -1, -2, -3]);
        const ans = add(1, n, (k) => k ** 3 + c * k);
        need(ans === tri(n) ** 2 + c * tri(n));
        const body = c === 0 ? "k^3" : `(${poly([1, 0, c, 0], "k").replace("k^{3}", "k^3")})`;
        return numeric({
          prompt: `$${sig(1, n, body)}$의 값을 구하세요.`,
          answer: ans,
          hints: ["세제곱의 합은 1부터 $n$까지의 합을 제곱한 것과 같아요: $\\sum_{k=1}^{n} k^3 = \\left\\{\\frac{n(n+1)}{2}\\right\\}^2$", `$${sig(1, n, "k")} = ${tri(n)}$`],
          explain:
            `$${sig(1, n, "k")} = \\frac{${n} \\times ${n + 1}}{2} = ${tri(n)}$이니 ${josa(`$${sig(1, n, "k^3")} = ${tri(n)}^2 = ${tri(n) ** 2}$`, "이에요/예요")}.` +
            (c === 0 ? "" : ` 여기에 $${c < 0 ? "-" : ""}${Math.abs(c) === 1 ? "" : Math.abs(c)}${sig(1, n, "k")} = ${num(c * tri(n))}$${josaOnly(c * tri(n), "을/를")} 더하면 ${josa(`$${tri(n) ** 2} ${signed(c * tri(n))} = ${ans}$`, "이에요/예요")}.`),
        });
      },
    },
  ],
};
export default set;
