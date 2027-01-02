import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, need, numeric, reduce, round, term } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
/** 분수(또는 정수) 값 뒤에 조사 붙이기. 분수는 분자로 읽는다 */
const FJ = (lhs: string, n: number, d: number, pair: `${string}/${string}`) => {
  const [a, b] = reduce(n, d);
  return b === 1 ? J(`${lhs}${a}`, pair) : `$${lhs}${frac(a, b)}$${josaOnly(Math.abs(a), pair)}`;
};
/** 막대 오른쪽 끝의 위치 a + (L k)/n. a가 0이면 뒤만 */
const at = (a: number, L: number) => {
  const step = L === 1 ? "\\frac{k}{n}" : `\\frac{${L}k}{n}`;
  return a === 0 ? step : `${a} + ${step}`;
};
const pw = (inner: string, p: number) => (p === 1 ? `\\left(${inner}\\right)` : `\\left(${inner}\\right)^{${p}}`);
/** 급수 lim Σ (w/n) f(inner) */
const series = (w: number, body: string) => `\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{${w}}{n}${body}`;
const xp = (p: number) => (p === 1 ? "x" : `x^{${p}}`);
const NOTE = "(정수가 아니면 분수로 답하세요.)";

const set: PracticeSet = {
  conceptId: "h3-riemann-sum",
  templates: [
    {
      id: "bar-width",
      title: "막대 하나의 폭",
      level: 1,
      make: (r) => {
        const a = r.int(0, 5);
        const L = r.int(2, 7);
        const b = a + L;
        return choice(r, {
          prompt: `구간 $${a} \\le x \\le ${b}$${josaOnly(b, "을/를")} 똑같이 $n$칸으로 나눌 때, 막대 하나의 폭 $\\Delta x$는 무엇일까요?`,
          correct: `$\\frac{${L}}{n}$`,
          wrong: [`$\\frac{1}{n}$`, `$\\frac{${b}}{n}$`, `$\\frac{n}{${L}}$`, `$\\frac{${a + b}}{n}$`, `$\\frac{${L}}{n^{2}}$`],
          hints: ["먼저 구간의 길이를 구해요.", "구간의 길이를 $n$으로 나눠요."],
          explain: `구간의 길이 $${b} - ${a} = ${L}$${josaOnly(L, "을/를")} $n$등분하니 $\\Delta x = \\frac{${L}}{n}$이에요.`,
        });
      },
    },
    {
      id: "bars-sum",
      title: "막대 넓이의 합",
      level: 1,
      make: (r) => {
        const sq = r.bool(0.6);
        const a = r.int(0, 2);
        const half = r.bool(0.4);
        const N = half ? r.pick([2, 4]) : r.pick([2, 3, 4]);
        const w2 = half ? 1 : r.pick([2, 2, 4]); // 폭의 2배
        const right = r.bool(0.6);
        const ks = Array.from({ length: N }, (_, i) => (right ? i + 1 : i));
        // x_k = (2a + k·w2)/2
        const xs2 = ks.map((k) => 2 * a + k * w2);
        const hTex = xs2.map((x2) => (sq ? frac(x2 * x2, 4) : frac(x2, 2)));
        const hSumNum = xs2.reduce((s, x2) => s + (sq ? x2 * x2 : x2), 0);
        const den = (sq ? 4 : 2) * 2;
        const ansN = w2 * hSumNum;
        need(ansN > 0);
        const b = a + (N * w2) / 2;
        const side = right ? "오른쪽 끝" : "왼쪽 끝";
        const curve = sq ? "곡선 $y = x^{2}$" : "직선 $y = x$";
        return numeric({
          prompt: `${curve} 아래, $${a} \\le x \\le ${b}$${josaOnly(b, "을/를")} ${N}칸으로 똑같이 나누고 **${side}**에서 높이를 잰 막대 ${N}개의 넓이의 합은 얼마일까요? ${NOTE}`,
          answer: ansN / den,
          hints: [`막대 하나의 폭은 $${frac(w2, 2)}$${josaOnly(reduce(w2, 2)[0], "이에요/예요")}.`, `막대의 높이는 칸마다 ${side}의 $x$값을 ${sq ? "$y = x^{2}$" : "$y = x$"}에 넣은 값이에요.`],
          explain: `폭은 $${frac(w2, 2)}$이고 높이는 차례로 $${hTex.join(",\\ ")}$${josaOnly(reduce(xs2[N - 1] * (sq ? xs2[N - 1] : 1), sq ? 4 : 2)[0], "이에요/예요")}. 합은 ${FJ(`${frac(w2, 2)} \\times ${pw(hTex.join(" + "), 1)} = `, ansN, den, "이에요/예요")}. ${right ? "막대가 위로 삐져나와 실제 넓이보다 커요." : "막대가 모자라서 실제 넓이보다 작아요."}`,
        });
      },
    },
    {
      id: "right-left-diff",
      title: "오른쪽 끝 합 − 왼쪽 끝 합",
      level: 1,
      make: (r) => {
        const p = r.pick([2, 3]);
        const a = r.int(0, 2);
        const b = r.int(a + 1, 4);
        const n = r.pick([2, 4, 5, 10, 20, 50, 100]);
        const rise = b ** p - a ** p;
        const ans = round((rise * (b - a)) / n);
        return numeric({
          prompt: `$y = ${xp(p)}$, $${a} \\le x \\le ${b}$${josaOnly(b, "을/를")} 막대 ${n}개로 나눌 때, (오른쪽 끝 막대 합) − (왼쪽 끝 막대 합)은 얼마일까요? (정수가 아니면 소수나 분수로 답하세요.)`,
          answer: ans,
          hints: ["두 합의 차이는 칸마다 남는 조각을 한 줄로 쌓은 기둥의 넓이예요.", `기둥의 높이는 $f(${b}) - f(${a})$, 폭은 막대 하나의 폭이에요.`],
          explain: `쌓은 기둥의 높이는 $f(${b}) - f(${a}) = ${b ** p} - ${a ** p} = ${rise}$, 폭은 막대 하나의 폭($\\frac{${b - a}}{${n}}$)이에요. 그래서 차이는 ${FJ(`${rise} \\times \\frac{${b - a}}{${n}} = `, rise * (b - a), n, "이에요/예요")}. 막대를 늘릴수록 이 차이는 0에 다가가요.`,
        });
      },
    },
    {
      id: "kth-height",
      title: "k번째 막대의 높이",
      level: 2,
      make: (r) => {
        const a = r.int(1, 4);
        const L = r.int(2, 5);
        const p = r.pick([2, 3]);
        const b = a + L;
        return choice(r, {
          prompt: `곡선 $y = ${xp(p)}$ 아래, $${a} \\le x \\le ${b}$${josaOnly(b, "을/를")} $n$칸으로 똑같이 나누고 오른쪽 끝에서 높이를 재요. $k$번째 막대의 높이는 무엇일까요?`,
          correct: `$${pw(at(a, L), p)}$`,
          wrong: [`$${pw(at(a, 1), p)}$`, `$${pw(at(0, L), p)}$`, `$${pw(at(a, b), p)}$`, `$${pw(`${a} + \\frac{${L}}{n}`, p)}$`, `$${pw(at(0, b), p)}$`],
          hints: [`막대 하나의 폭은 $\\Delta x = \\frac{${L}}{n}$이에요.`, `$k$번째 막대의 오른쪽 끝은 시작점 ${a}에서 폭을 $k$번 간 곳이에요.`],
          explain: `폭이 $\\frac{${L}}{n}$이니 $k$번째 막대의 오른쪽 끝은 $x_k = ${at(a, L)}$이에요. 높이는 이 값을 $y = ${xp(p)}$에 넣은 $${pw(at(a, L), p)}$이에요.`,
        });
      },
    },
    {
      id: "integral-to-series",
      title: "정적분을 막대 합의 극한으로",
      level: 2,
      make: (r) => {
        const a = r.int(1, 3);
        const L = r.int(2, 4);
        const p = r.pick([2, 3]);
        const b = a + L;
        const S = (w: number, aa: number, LL: number) => `$${series(w, pw(at(aa, LL), p))}$`;
        return choice(r, {
          prompt: `$\\int_{${a}}^{${b}} ${xp(p)}\\,dx$를 구분구적법으로 나타낸 것은 무엇일까요?`,
          correct: S(L, a, L),
          wrong: [S(1, a, L), S(L, 0, L), S(L, a, 1), S(b, a, b)],
          hints: [`구간의 길이가 ${L}이니 막대의 폭은 $\\Delta x = \\frac{${L}}{n}$이에요.`, `$k$번째 막대의 오른쪽 끝은 $x_k = ${at(a, L)}$이에요.`],
          explain: `$\\Delta x = \\frac{${L}}{n}$, $x_k = ${at(a, L)}$이니 높이 × 폭 $${pw(at(a, L), p)} \\times \\frac{${L}}{n}$을 모두 더해 극한을 보내요. 괄호 안에 ${a}${josaOnly(a, "이/가")} 없으면 시작점이 0인 구간이 되고, 폭이 $\\frac{1}{n}$이면 간격과 맞지 않아요.`,
        });
      },
    },
    {
      id: "series-to-integral",
      title: "급수를 정적분으로 읽기",
      level: 2,
      make: (r) => {
        const a = r.int(1, 4);
        const L = r.int(2, 5);
        const kind = r.pick(["sq", "cube", "sqrt"] as const);
        const b = a + L;
        const body = kind === "sqrt" ? `\\sqrt{${at(a, L)}}` : pw(at(a, L), kind === "sq" ? 2 : 3);
        const f = kind === "sqrt" ? "\\sqrt{x}" : kind === "sq" ? "x^{2}" : "x^{3}";
        const I = (lo: number, hi: number, c = "") => `$${c}\\int_{${lo}}^{${hi}} ${f}\\,dx$`;
        need(L !== a);
        return choice(r, {
          prompt: `급수 $${series(L, body)}$${kind === "sqrt" ? "를" : "을"} 정적분으로 나타낸 것은 무엇일까요?`,
          correct: I(a, b),
          wrong: [I(0, L), I(0, b), I(a, b, `${L}`), I(Math.min(a, L), Math.max(a, L))],
          hints: ["맨 앞의 폭 $\\frac{(\\text{수})}{n}$에서 구간의 길이를 읽어요.", "괄호(근호) 안에서 $k$가 없는 수가 시작점이에요."],
          explain: `폭 $\\frac{${L}}{n}$에서 구간의 길이는 ${L}, 안쪽의 $${at(a, L)}$에서 시작점은 ${josa(a, "이에요/예요")}. 그래서 구간은 $${a} \\le x \\le ${b}$이고 급수는 $\\int_{${a}}^{${b}} ${f}\\,dx$와 같아요.`,
        });
      },
    },
    {
      id: "series-value",
      title: "급수의 값 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(0, 3);
        const L = r.int(1, 3);
        const p = r.pick([1, 2, 3]);
        const b = a + L;
        need(!(a === 0 && L === 1 && p === 1));
        const top = b ** (p + 1) - a ** (p + 1);
        return numeric({
          prompt: `$${series(L, pw(at(a, L), p))}$의 값을 구하세요. ${NOTE}`,
          answer: top / (p + 1),
          hints: [`폭 $\\frac{${L}}{n}$에서 구간의 길이가 ${L}, 괄호 안에서 시작점이 ${a}인 것을 읽어요.`, `구간 $${a} \\le x \\le ${b}$에서 $y = ${xp(p)}$의 정적분을 계산해요.`],
          explain: `구간 $${a} \\le x \\le ${b}$의 막대 합이니 $\\int_{${a}}^{${b}} ${xp(p)}\\,dx = \\Big[\\frac{x^{${p + 1}}}{${p + 1}}\\Big]_{${a}}^{${b}} = \\frac{${b ** (p + 1)} - ${a ** (p + 1)}}{${p + 1}}$이에요. 값은 ${FJ("", top, p + 1, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mismatch-width",
      title: "폭과 간격이 다른 급수",
      level: 3,
      make: (r) => {
        const L = r.pick([2, 3, 4]);
        const c = r.pick([1, 2, 3, 4, 6].filter((x) => x !== L));
        const a = r.int(0, 2);
        const p = r.pick([1, 2]);
        const b = a + L;
        const top = c * (b ** (p + 1) - a ** (p + 1));
        const den = L * (p + 1);
        return numeric({
          prompt: `$${series(c, pw(at(a, L), p))}$의 값을 구하세요. ${NOTE}`,
          answer: top / den,
          hints: [`괄호 안의 간격은 $\\frac{${L}}{n}$인데 앞의 폭은 $\\frac{${c}}{n}$이라 서로 달라요.`, `$\\frac{${c}}{n} = ${frac(c, L)} \\times \\frac{${L}}{n}$로 고쳐서 읽어요.`],
          explain: `$\\frac{${c}}{n} = ${frac(c, L)} \\times \\frac{${L}}{n}$이니 급수는 $${frac(c, L) === "1" ? "" : frac(c, L)}\\int_{${a}}^{${b}} ${xp(p)}\\,dx$예요. $\\int_{${a}}^{${b}} ${xp(p)}\\,dx = ${frac(b ** (p + 1) - a ** (p + 1), p + 1)}$이니 값은 ${FJ("", top, den, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "power-sum",
      title: "거듭제곱의 합의 극한",
      level: 3,
      make: (r) => {
        const p = r.int(1, 5);
        const c = r.int(1, 9);
        need(c !== p + 1);
        const sumTex = p === 1 ? "1 + 2 + 3 + \\cdots + n" : `1^{${p}} + 2^{${p}} + 3^{${p}} + \\cdots + n^{${p}}`;
        const top = c === 1 ? sumTex : `${c}(${sumTex})`;
        return numeric({
          prompt: `$\\lim_{n\\to\\infty} \\frac{${top}}{n^{${p + 1}}}$의 값을 구하세요. ${NOTE}`,
          answer: c / (p + 1),
          hints: [`$\\frac{k^{${p}}}{n^{${p + 1}}} = \\frac{1}{n} \\times \\left(\\frac{k}{n}\\right)^{${p}}$으로 쪼개요.`, "$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{1}{n} f\\left(\\frac{k}{n}\\right) = \\int_{0}^{1} f(x)\\,dx$예요."],
          explain: `식은 $${term(c, "")}\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{1}{n}${pw("\\frac{k}{n}", p)}$ 꼴로 쓸 수 있어요. 이것은 구간 $0 \\le x \\le 1$의 막대 합이니 $\\int_{0}^{1} ${xp(p)}\\,dx = \\frac{1}{${p + 1}}$이고, 값은 ${FJ("", c, p + 1, "이에요/예요")}.`.replace("$1\\lim", "$\\lim"),
        });
      },
    },
    {
      id: "log-sum",
      title: "분수의 합의 극한",
      level: 3,
      make: (r) => {
        const a = r.int(1, 4);
        const c = r.int(1, 3);
        const an = term(a, "n");
        const correct = a === 1 ? term(c, "\\ln 2") : term(c, `\\ln\\frac{${a + 1}}{${a}}`);
        return choice(r, {
          prompt: `$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{${c}}{${an} + k}$의 값은 무엇일까요?`,
          correct: `$${correct}$`,
          wrong: [`$${term(c, `\\ln ${a + 1}`)}$`, `$${frac(c, a + 1)}$`, `$${frac(c, a)}$`, `$${term(c, `\\ln ${a === 1 ? 3 : a}`)}$`, `$${term(c, `\\ln ${2 * a + 1}`)}$`],
          hints: [`분모와 분자를 $n$으로 나누면 $\\frac{${c}}{${an} + k} = \\frac{1}{n} \\times \\frac{${c}}{${a} + \\frac{k}{n}}$이에요.`, `폭 $\\frac{1}{n}$, 시작점 ${a}인 막대 합이에요. 구간 $${a} \\le x \\le ${a + 1}$에서 적분해요.`],
          explain: `$\\frac{${c}}{${an} + k} = \\frac{1}{n} \\times \\frac{${c}}{${a} + \\frac{k}{n}}$이니 급수는 $\\int_{${a}}^{${a + 1}} \\frac{${c}}{x}\\,dx$예요. $\\Big[${term(c, "\\ln x")}\\Big]_{${a}}^{${a + 1}} = ${a === 1 ? `${term(c, "\\ln 2")} - ${term(c, "\\ln 1")}` : `${term(c, `\\ln ${a + 1}`)} - ${term(c, `\\ln ${a}`)}`}$이니 답은 ${a === 1 ? J(correct, "이에요/예요") : `$${correct}$${josaOnly(a + 1, "이에요/예요")}`}.`,
        });
      },
    },
  ],
};
export default set;
