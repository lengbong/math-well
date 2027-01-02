import type { PracticeSet } from "@/content/types";
import { josa, need, num, numeric, paren, pickOne, type Rng } from "@/lib/practice";

/** 거듭제곱근 기호. n = 2면 지수를 쓰지 않는다 */
const rt = (n: number, a: number | string) => (n === 2 ? `\\sqrt{${a}}` : `\\sqrt[${n}]{${a}}`);
const ROOT_NAME: Record<number, string> = { 2: "제곱근", 3: "세제곱근", 4: "네제곱근", 5: "다섯제곱근", 6: "여섯제곱근" };
/** x가 자연수의 n제곱인가 */
const isPower = (x: number, n: number) => {
  const b = Math.round(Math.pow(x, 1 / n));
  return [b - 1, b, b + 1].some((k) => k >= 1 && k ** n === x);
};
/** b를 n번 곱한 식 */
const times = (b: number, n: number) => Array(n).fill(paren(b)).join(" \\times ");

interface Piece {
  tex: string;
  value: number;
  /** 풀이 한 줄(수식, 달러 없이) */
  work: string;
}
/** ⁿ√a × ⁿ√b = c (a, b는 n제곱수가 아님) */
function productPiece(r: Rng): Piece {
  const n = r.pick([3, 3, 4]);
  const c = r.int(2, n === 3 ? 6 : 5);
  const total = c ** n;
  const a = r.int(2, total / 2);
  need(total % a === 0);
  const b = total / a;
  need(a !== b && !isPower(a, n) && !isPower(b, n) && b !== 1);
  return {
    tex: `${rt(n, a)} \\times ${rt(n, b)}`,
    value: c,
    work: `${rt(n, a)} \\times ${rt(n, b)} = ${rt(n, `${a} \\times ${b}`)} = ${rt(n, total)} = ${c}`,
  };
}
/** ⁿ√a ÷ ⁿ√b = c */
function quotientPiece(r: Rng): Piece {
  const n = r.pick([2, 3, 3, 4]);
  const c = r.int(2, n === 4 ? 3 : 5);
  const b = r.int(2, 7);
  need(!isPower(b, n));
  const a = c ** n * b;
  need(a <= 900);
  return {
    tex: `\\dfrac{${rt(n, a)}}{${rt(n, b)}}`,
    value: c,
    work: `\\dfrac{${rt(n, a)}}{${rt(n, b)}} = ${rt(n, `\\dfrac{${a}}{${b}}`)} = ${rt(n, c ** n)} = ${c}`,
  };
}
/** ᵐ√(ⁿ√a) = b */
function nestedPiece(r: Rng): Piece {
  const [m, n] = r.pick([[2, 2], [2, 2], [2, 3], [3, 2], [2, 4], [4, 2], [2, 5], [5, 2], [3, 3]]);
  const b = r.int(2, 5);
  const a = b ** (m * n);
  need(a <= 1100);
  return {
    tex: rt(m, rt(n, a)),
    value: b,
    work: `${rt(m, rt(n, a))} = ${rt(m * n, a)} = ${b}`,
  };
}

const STATEMENTS: { s: string; ok: boolean; why: string }[] = [
  { s: "$\\sqrt[4]{16} = \\pm 2$", ok: false, why: "기호 $\\sqrt[4]{16}$은 16의 네제곱근 중 **양수**인 2 하나만 가리켜요. $\\sqrt[4]{16} = 2$예요." },
  { s: "16의 네제곱근 중 실수인 것은 2와 $-2$예요.", ok: true, why: "$2^{4} = 16$, $(-2)^{4} = 16$이라서 실수인 네제곱근은 2와 $-2$ 두 개예요." },
  { s: "$-27$의 세제곱근 중 실수인 것은 없어요.", ok: false, why: "$(-3)^{3} = -27$이라서 $-3$이 있어요. n이 홀수이면 음수의 n제곱근 중 실수인 것도 하나 있어요." },
  { s: "$-16$의 네제곱근 중 실수인 것은 없어요.", ok: true, why: "실수를 네 번 곱하면 음수가 될 수 없어요. n이 짝수이고 a가 음수이면 실수인 n제곱근은 없어요." },
  { s: "$\\sqrt[3]{-8} = -2$", ok: true, why: "$(-2)^{3} = -8$이고, n이 홀수일 때 실수인 세제곱근은 하나뿐이라 $\\sqrt[3]{-8} = -2$예요." },
  { s: "n이 홀수이면 실수 a의 n제곱근 중 실수인 것은 언제나 1개예요.", ok: true, why: "n이 홀수이면 곡선 $y = x^{n}$이 왼쪽 아래에서 오른쪽 위로 이어져서, 가로줄 $y = a$와 딱 한 점에서 만나요." },
  { s: "n이 짝수이면 실수 a의 n제곱근 중 실수인 것은 언제나 2개예요.", ok: false, why: "n이 짝수일 때 a가 양수이면 2개지만, $a = 0$이면 1개, a가 음수이면 없어요." },
  { s: "$\\sqrt[3]{2} \\times \\sqrt[3]{4} = 2$", ok: true, why: "$\\sqrt[3]{2} \\times \\sqrt[3]{4} = \\sqrt[3]{8} = 2$예요." },
  { s: "$\\sqrt[3]{2} + \\sqrt[3]{6} = \\sqrt[3]{8}$", ok: false, why: "거듭제곱근의 성질은 곱셈과 나눗셈에만 있어요. 덧셈은 근호 안의 수끼리 더할 수 없어요." },
  { s: "$\\sqrt{\\sqrt[3]{5}} = \\sqrt[5]{5}$", ok: false, why: "나누고 또 나누면 묶음 수가 **곱해져요**. $\\sqrt{\\sqrt[3]{5}} = \\sqrt[6]{5}$예요." },
  { s: "5의 세제곱근 중 실수인 것은 $\\sqrt[3]{5}$ 하나예요.", ok: true, why: "n = 3은 홀수라 실수인 세제곱근은 하나뿐이고, 그것을 $\\sqrt[3]{5}$로 써요." },
  { s: "81의 네제곱근 중 실수인 것은 $\\sqrt[4]{81}$ 하나예요.", ok: false, why: "n = 4는 짝수이고 81은 양수라서 실수인 네제곱근은 $\\sqrt[4]{81} = 3$과 $-\\sqrt[4]{81} = -3$ 두 개예요." },
  { s: "0의 네제곱근은 0 하나예요.", ok: true, why: "네 번 곱해서 0이 되는 수는 0뿐이에요." },
  { s: "$\\sqrt[4]{3} \\times \\sqrt[4]{27} = 3$", ok: true, why: "$\\sqrt[4]{3} \\times \\sqrt[4]{27} = \\sqrt[4]{81} = 3$이에요." },
];

const set: PracticeSet = {
  conceptId: "h2-nth-root",
  templates: [
    {
      id: "root-value",
      title: "거듭제곱근의 값",
      level: 1,
      make: (r) => {
        const n = r.pick([3, 3, 4, 5, 6]);
        const b = r.int(2, n === 3 ? 10 : n === 4 ? 6 : 3);
        const a = b ** n;
        return numeric({
          prompt: `$${rt(n, a)}$의 값을 구하세요.`,
          answer: b,
          hints: [`${n}번 곱해서 ${josa(a, "이/가")} 되는 양수를 찾아요.`, `${josa(a, "을/를")} 소인수분해해 보세요.`],
          explain: `$${times(b, n)} = ${a}$, 곧 ${josa(`$${b}^{${n}} = ${a}$`, "이에요/예요")}. 그래서 ${josa(`$${rt(n, a)} = ${b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-real-roots",
      title: "실수인 n제곱근의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(2, 9);
        const a = r.bool(0.12) ? 0 : r.nonzero(-60, 60);
        const even = n % 2 === 0;
        const count = !even ? 1 : a > 0 ? 2 : a === 0 ? 1 : 0;
        return pickOne({
          prompt: `$${num(a)}$의 ${n}제곱근 중 실수인 것은 모두 몇 개일까요?`,
          choices: ["0개", "1개", "2개", `${n}개`],
          correct: `${count}개`,
          hints: ["n이 홀수인지 짝수인지부터 봐요.", "n이 짝수이면 a의 부호에 따라 2개, 1개, 0개로 갈려요."],
          explain: even
            ? `${josa(n, "은/는")} 짝수예요. ` +
              (a > 0
                ? `${josa(`$${a}$`, "은/는")} 양수라서 실수인 ${n}제곱근은 양수 하나, 음수 하나로 **2개**예요.`
                : a === 0
                  ? `${n}번 곱해서 0이 되는 수는 0뿐이라 **1개**예요.`
                  : `실수를 짝수 번 곱하면 음수가 될 수 없어서 $${num(a)}$의 실수인 ${n}제곱근은 없어요(**0개**).`)
            : `${josa(n, "은/는")} 홀수예요. n이 홀수이면 a가 무엇이든 실수인 n제곱근은 딱 **1개**예요.`,
        });
      },
    },
    {
      id: "real-roots-list",
      title: "실수인 거듭제곱근 찾기",
      level: 1,
      make: (r) => {
        const n = r.pick([2, 3, 4, 5, 6]);
        const b = r.int(2, n <= 3 ? 6 : n === 4 ? 4 : 3);
        const neg = r.bool(0.45);
        const a = (neg ? -1 : 1) * b ** n;
        const even = n % 2 === 0;
        need(!(n === 2 && !neg && r.bool(0.7)));
        const both = `${josa(`$${b}$`, "과/와")} $-${b}$`;
        const correct = even ? (neg ? "없어요" : both) : neg ? `$-${b}$` : `$${b}$`;
        return pickOne({
          prompt: `$${num(a)}$의 ${ROOT_NAME[n]} 중 실수인 것을 모두 고르면?`,
          choices: [`$${b}$`, `$-${b}$`, both, "없어요"],
          correct,
          hints: [`${n}번 곱해서 ${josa(`$${num(a)}$`, "이/가")} 되는 실수를 찾아요.`, "n이 짝수이면 양수와 음수 둘 다 되는지, n이 홀수이면 부호가 어떻게 되는지 확인해요."],
          explain: even
            ? neg
              ? `실수를 ${n}번(짝수 번) 곱하면 음수가 될 수 없어요. 그래서 $${num(a)}$의 ${ROOT_NAME[n]} 중 실수인 것은 없어요.`
              : `$${b}^{${n}} = ${a}$이고 ${josa(`$(-${b})^{${n}} = ${a}$`, "이에요/예요")}. 짝수 번 곱하면 부호가 사라지니 ${both} 둘 다예요.`
            : neg
              ? `${josa(`$(-${b})^{${n}} = ${num(a)}$`, "이에요/예요")}. 홀수 번 곱하면 부호가 남으니 실수인 것은 $-${b}$ 하나예요.`
              : `${josa(`$${b}^{${n}} = ${a}$`, "이에요/예요")}. ${josa(`$(-${b})^{${n}} = -${a}$`, "이라서/라서")} ${josa(`$-${b}$`, "은/는")} 안 돼요. 실수인 것은 $${b}$ 하나예요.`,
        });
      },
    },
    {
      id: "product-rule",
      title: "거듭제곱근의 곱",
      level: 2,
      make: (r) => {
        const p = productPiece(r);
        return numeric({
          prompt: `$${p.tex}$의 값을 구하세요.`,
          answer: p.value,
          hints: ["$\\sqrt[n]{a}\\,\\sqrt[n]{b} = \\sqrt[n]{ab}$를 써요.", "근호 안의 수끼리 곱한 다음, 그 수가 어떤 수의 거듭제곱인지 봐요."],
          explain: `근호 안의 수끼리 곱해요. ${josa(`$${p.work}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quotient-rule",
      title: "거듭제곱근의 나눗셈",
      level: 2,
      make: (r) => {
        const p = quotientPiece(r);
        return numeric({
          prompt: `$${p.tex}$의 값을 구하세요.`,
          answer: p.value,
          hints: ["$\\dfrac{\\sqrt[n]{a}}{\\sqrt[n]{b}} = \\sqrt[n]{\\dfrac{a}{b}}$를 써요.", "근호 안의 수끼리 먼저 나눠요."],
          explain: `근호 안의 수끼리 나눠요. ${josa(`$${p.work}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "nested-root",
      title: "거듭제곱근의 거듭제곱근",
      level: 2,
      make: (r) => {
        const p = nestedPiece(r);
        return numeric({
          prompt: `$${p.tex}$의 값을 구하세요.`,
          answer: p.value,
          hints: ["$\\sqrt[m]{\\sqrt[n]{a}} = \\sqrt[mn]{a}$예요. 나누고 또 나누면 묶음 수가 곱해져요.", "제곱근 $\\sqrt{\\phantom{a}}$는 $\\sqrt[2]{\\phantom{a}}$와 같아요."],
          explain: `묶음 수를 곱해요. ${josa(`$${p.work}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "true-false",
      title: "옳은 설명 가려내기",
      level: 2,
      make: (r) => {
        const q = r.pick(STATEMENTS);
        return pickOne({
          prompt: `다음 설명이 옳은지 틀린지 고르세요.\n\n${q.s}`,
          choices: ["옳아요", "틀려요"],
          correct: q.ok ? "옳아요" : "틀려요",
          hints: ["'n제곱근 중 실수인 것'과 기호 $\\sqrt[n]{a}$가 가리키는 수를 구별해요."],
          explain: q.why,
        });
      },
    },
    {
      id: "mixed-sum",
      title: "여러 거듭제곱근의 계산",
      level: 2,
      make: (r) => {
        const one = () => {
          const n = r.pick([2, 3, 3, 4, 5]);
          const b = r.int(2, n === 2 ? 9 : n === 3 ? 5 : n === 4 ? 4 : 2);
          const neg = n % 2 === 1 && r.bool(0.5);
          return { n, a: (neg ? -1 : 1) * b ** n, v: neg ? -b : b };
        };
        const ts = [one(), one(), one()];
        need(new Set(ts.map((t) => t.n)).size === 3 && ts.some((t) => t.v < 0));
        const ops = [1, r.pick([1, -1]), r.pick([1, -1])];
        const ans = ts.reduce((acc, t, i) => acc + ops[i] * t.v, 0);
        need(ans !== 0);
        const expr = ts.map((t, i) => `${i === 0 ? "" : ops[i] > 0 ? "+ " : "- "}${rt(t.n, t.a)}`).join(" ");
        const vals = ts.map((t, i) => `${i === 0 ? "" : ops[i] > 0 ? "+ " : "- "}${i === 0 ? num(t.v) : paren(t.v)}`).join(" ");
        return numeric({
          prompt: `$${expr}$의 값을 구하세요.`,
          answer: ans,
          hints: ["항마다 따로 값을 구해요.", "n이 홀수이면 음수의 n제곱근은 음수예요. 예: $\\sqrt[3]{-8} = -2$"],
          explain: `${josa(ts.map((t) => `$${rt(t.n, t.a)} = ${num(t.v)}$`).join(", "), "이에요/예요")}. 그래서 ${josa(`$${vals} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "combined-properties",
      title: "성질을 이어 쓰는 계산",
      level: 3,
      make: (r) => {
        const kinds = r.sample([productPiece, quotientPiece, nestedPiece], 2);
        const [p, q] = [kinds[0](r), kinds[1](r)];
        const plus = r.bool(0.6);
        const ans = plus ? p.value + q.value : p.value - q.value;
        need(ans !== 0);
        return numeric({
          prompt: `$${p.tex} ${plus ? "+" : "-"} ${q.tex}$의 값을 구하세요.`,
          answer: ans,
          hints: ["앞부분과 뒷부분을 따로 간단히 해요.", "곱·나눗셈은 근호 안의 수끼리, 근호가 겹치면 묶음 수를 곱해요."],
          explain: `$${p.work}$이고 ${josa(`$${q.work}$`, "이에요/예요")}. 그래서 ${josa(`$${p.value} ${plus ? "+" : "-"} ${q.value} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-sum",
      title: "실수인 n제곱근의 개수의 합",
      level: 3,
      make: (r) => {
        const k = r.int(3, 9);
        const hi = r.int(Math.max(k + 1, 6), Math.min(k + 5, 12));
        const f = (n: number) => (n % 2 === 1 ? 1 : n - k > 0 ? 2 : n === k ? 1 : 0);
        const ns = Array.from({ length: hi - 1 }, (_, i) => i + 2);
        const ans = ns.reduce((acc, n) => acc + f(n), 0);
        const odd = ns.filter((n) => n % 2 === 1).length;
        const evenNeg = ns.filter((n) => n % 2 === 0 && n < k);
        const evenPos = ns.filter((n) => n % 2 === 0 && n > k);
        const parts = [
          `n이 홀수(${odd}개)일 때는 언제나 1개씩이라 모두 ${odd}개`,
          evenNeg.length ? `n이 짝수이고 $n < ${k}$(${evenNeg.join(", ")})일 때는 ${josa(`$n - ${k}$`, "이/가")} 음수라 0개` : "",
          k % 2 === 0 ? `$n = ${k}$일 때는 0의 n제곱근이라 1개` : "",
          evenPos.length ? `n이 짝수이고 $n > ${k}$(${evenPos.join(", ")})일 때는 양수라 2개씩 모두 ${evenPos.length * 2}개` : "",
        ].filter(Boolean);
        return numeric({
          prompt: `2 이상 ${hi} 이하인 자연수 n에 대해, $n - ${k}$의 n제곱근 중 실수인 것의 개수를 $f(n)$이라 해요. $f(2) + f(3) + \\cdots + f(${hi})$의 값을 구하세요.`,
          answer: ans,
          hints: ["n이 홀수이면 $f(n) = 1$이에요.", `n이 짝수이면 $n - ${k}$의 부호(양수, 0, 음수)에 따라 2, 1, 0이에요.`],
          explain: `${parts.join(", ")}예요. 모두 더하면 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
