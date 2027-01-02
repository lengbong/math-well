import type { PracticeSet } from "@/content/types";
import { josa, linear, need, num, numeric, paren, pickOne, poly, signed } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x = 3", "을/를") → "$x = 3$을" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const eq = (c: number[]) => `${poly(c)} = 0`;
const KINDS = ["서로 다른 두 실근", "중근", "서로 다른 두 허근"];

const set: PracticeSet = {
  conceptId: "h1-discriminant",
  templates: [
    {
      id: "compute-d",
      title: "판별식 계산하기",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3, -1]);
        const b = r.nonzero(-7, 7);
        const c = r.nonzero(-6, 6);
        const D = b * b - 4 * a * c;
        return numeric({
          prompt: `이차방정식 $${eq([a, b, c])}$의 판별식 $D$의 값을 구하세요.`,
          answer: D,
          hints: ["$ax^{2} + bx + c = 0$의 판별식은 $D = b^{2} - 4ac$예요.", `$a = ${num(a)}$, $b = ${num(b)}$, $c = ${num(c)}$. 부호에 주의해서 넣어요.`],
          explain: `${J(`D = ${paren(b)}^{2} - 4 \\times ${paren(a)} \\times ${paren(c)} = ${b * b} ${signed(-4 * a * c)} = ${num(D)}`)}.`,
        });
      },
    },
    {
      id: "classify",
      title: "근 판별하기",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        let c: number[];
        if (kind === 1) {
          const p = r.pick([1, 1, 1, 2, 3]);
          const q = r.nonzero(-7, 7);
          need(p === 1 || q % p !== 0);
          c = [p * p, -2 * p * q, q * q];
        } else {
          c = [r.pick([1, 1, 2, 3]), r.int(-8, 8), r.nonzero(-9, 9)];
        }
        const D = c[1] * c[1] - 4 * c[0] * c[2];
        need(kind === 0 ? D > 0 : kind === 1 ? D === 0 : D < 0);
        return pickOne({
          prompt: `이차방정식 $${eq(c)}$의 근을 판별하면?`,
          choices: KINDS,
          correct: KINDS[kind],
          hints: ["방정식을 풀지 않아도 돼요. 판별식 $D = b^{2} - 4ac$의 부호만 봐요.", "$D > 0$이면 서로 다른 두 실근, $D = 0$이면 중근, $D < 0$이면 서로 다른 두 허근이에요."],
          explain: `$D = ${paren(c[1])}^{2} - 4 \\times ${c[0]} \\times ${paren(c[2])} = ${num(D)}$. ${D > 0 ? "$D > 0$이므로 서로 다른 두 실근을 가져요." : D === 0 ? "$D = 0$이므로 중근을 가져요." : "$D < 0$이므로 서로 다른 두 허근을 가져요."}`,
        });
      },
    },
    {
      id: "quarter-d",
      title: "D/4로 가볍게 계산하기",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3]);
        const h = r.nonzero(-8, 8);
        const c = r.nonzero(-9, 9);
        const ans = h * h - a * c;
        return numeric({
          prompt: `이차방정식 $${eq([a, 2 * h, c])}$에서 $\\dfrac{D}{4}$의 값을 구하세요.`,
          answer: ans,
          hints: ["$x$의 계수가 짝수 $2b'$이면 $\\dfrac{D}{4} = b'^{2} - ac$예요.", `$x$의 계수 $${num(2 * h)}$의 절반은 ${J(`b' = ${num(h)}`)}.`],
          explain: `$x$의 계수의 절반은 $b' = ${num(h)}$. ${J(`\\dfrac{D}{4} = ${paren(h)}^{2} - ${paren(a)} \\times ${paren(c)} = ${h * h} ${signed(-a * c)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "double-root-k",
      title: "중근을 갖게 하는 상수",
      level: 2,
      make: (r) => {
        const v = r.int(0, 2);
        if (v === 0) {
          const h = r.nonzero(-9, 9);
          return numeric({
            prompt: `이차방정식 ${J(`x^{2} ${signed(2 * h)}x + k = 0`, "이/가")} 중근을 갖도록 하는 상수 $k$의 값을 구하세요.`,
            answer: h * h,
            hints: ["중근을 가지려면 판별식이 0이어야 해요.", `$\\dfrac{D}{4} = ${paren(h)}^{2} - k$`],
            explain: `$\\dfrac{D}{4} = ${paren(h)}^{2} - k = ${h * h} - k = 0$에서 ${J(`k = ${h * h}`)}. 이때 방정식은 $(x ${signed(h)})^{2} = 0$이 돼요.`,
          });
        }
        if (v === 1) {
          const m = r.int(1, 9);
          const pos = r.bool();
          const ans = pos ? 2 * m : -2 * m;
          return numeric({
            prompt: `이차방정식 ${J(`x^{2} + kx + ${m * m} = 0`, "이/가")} 중근을 갖도록 하는 ${pos ? "양수" : "음수"} $k$의 값을 구하세요.`,
            answer: ans,
            hints: ["중근을 가지려면 판별식이 0이어야 해요.", `$D = k^{2} - 4 \\times ${m * m}$`],
            explain: `$D = k^{2} - ${4 * m * m} = 0$에서 $k^{2} = ${4 * m * m}$, 곧 $k = \\pm ${2 * m}$. ${pos ? "양수" : "음수"}인 것은 ${J(`k = ${num(ans)}`)}.`,
          });
        }
        const a = r.pick([2, 3, 4]);
        const t = r.nonzero(-4, 4);
        const b = 2 * a * t;
        const k = a * t * t;
        return numeric({
          prompt: `이차방정식 ${J(`${a}x^{2} ${signed(b)}x + k = 0`, "이/가")} 중근을 갖도록 하는 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: ["중근을 가지려면 판별식이 0이어야 해요.", `$\\dfrac{D}{4} = ${paren(b / 2)}^{2} - ${a}k$`],
          explain: `$\\dfrac{D}{4} = ${paren(b / 2)}^{2} - ${a}k = ${(b * b) / 4} - ${a}k = 0$에서 ${J(`k = ${k}`)}.`,
        });
      },
    },
    {
      id: "two-real-count",
      title: "서로 다른 두 실근을 갖는 자연수의 개수",
      level: 2,
      make: (r) => {
        const b = r.int(3, 11) * r.pick([1, -1]);
        const count = Math.ceil((b * b) / 4) - 1;
        const bound = b % 2 === 0 ? num((b * b) / 4) : `\\dfrac{${b * b}}{4}`;
        return numeric({
          prompt: `이차방정식 ${J(`x^{2} ${signed(b)}x + k = 0`, "이/가")} 서로 다른 두 실근을 갖도록 하는 자연수 $k$는 모두 몇 개일까요?`,
          answer: count,
          unit: "개",
          hints: ["서로 다른 두 실근을 가지려면 $D > 0$이어야 해요.", `$D = ${b * b} - 4k > 0$을 $k$에 대해 풀어요.`],
          explain: `$D = ${paren(b)}^{2} - 4k = ${b * b} - 4k > 0$에서 $k < ${bound}$${b % 2 === 0 ? "" : ` $(= ${num((b * b) / 4)})$`}. 이것을 만족하는 자연수는 1부터 ${count}까지 모두 ${count}개예요.`,
        });
      },
    },
    {
      id: "imaginary-min-k",
      title: "허근을 갖게 하는 가장 작은 정수",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, 2]);
        const b = r.int(1, 12) * r.pick([1, -1]);
        const lim = (b * b) / (4 * a);
        const ans = Math.floor(lim) + 1;
        const bound = Number.isInteger(lim) ? num(lim) : `\\dfrac{${b * b}}{${4 * a}}`;
        const lhs = linear([[a, "x^{2}"], [b, "x"], [1, "k"]]);
        return numeric({
          prompt: `이차방정식 ${J(`${lhs} = 0`, "이/가")} 서로 다른 두 허근을 갖도록 하는 정수 $k$의 최솟값을 구하세요.`,
          answer: ans,
          hints: ["서로 다른 두 허근을 가지려면 $D < 0$이어야 해요.", `$D = ${b * b} - ${4 * a}k < 0$을 $k$에 대해 풀어요.`],
          explain: `$D = ${paren(b)}^{2} - 4 \\times ${a} \\times k = ${b * b} - ${4 * a}k < 0$에서 $k > ${bound}$${Number.isInteger(lim) ? "" : ` $(= ${num(lim)})$`}. 이보다 큰 정수 중 가장 작은 것은 ${J(num(ans))}.`,
        });
      },
    },
    {
      id: "fence",
      title: "만들 수 있는 꽃밭일까?",
      level: 2,
      make: (r) => {
        const g = r.int(3, 10);
        const kind = r.int(0, 2);
        const S = g * g + (kind === 0 ? -r.int(1, 8) : kind === 1 ? 0 : r.int(1, 8));
        const choices = ["만들 수 있어요(가로와 세로가 달라요)", "정사각형일 때만 만들 수 있어요", "만들 수 없어요"];
        return pickOne({
          prompt: `길이가 ${4 * g} m인 끈을 모두 써서 넓이가 ${S} m²인 직사각형 모양의 꽃밭 둘레를 두르려고 해요. 이런 꽃밭을 만들 수 있을까요?`,
          choices,
          correct: choices[kind],
          hints: [`가로를 $x$ m라 하면 세로는 $(${2 * g} - x)$ m예요. 넓이에 대한 식을 세워요.`, "세운 이차방정식이 실근을 갖는지 판별식으로 확인해요."],
          explain: `가로를 $x$ m라 하면 $x(${2 * g} - x) = ${S}$, 곧 $${eq([1, -2 * g, S])}$. $\\dfrac{D}{4} = ${g * g} - ${S} = ${num(g * g - S)}$. ${
            kind === 0
              ? "$D > 0$이라 서로 다른 두 실근이 있고, 두 근이 가로와 세로가 돼요."
              : kind === 1
                ? `$D = 0$이라 근은 중근 $x = ${g}$ 하나뿐이에요. 한 변이 ${g} m인 정사각형일 때만 돼요.`
                : "$D < 0$이라 실근이 없어요. 이런 꽃밭은 만들 수 없어요."
          }`,
        });
      },
    },
    {
      id: "real-root-condition",
      title: "실근을 가질 조건",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-4, 4);
        const t = r.int(-5, 5);
        const q = p * p + 2 * p * t;
        need(q !== 0 && Math.abs(q) <= 40);
        const isMin = p > 0;
        const lin = linear([[2 * p, "k"], [p * p - q, ""]]);
        return numeric({
          prompt: `이차방정식 ${J(`x^{2} + 2(k ${signed(p)})x + k^{2} ${signed(q)} = 0`, "이/가")} 실근을 갖도록 하는 실수 $k$의 ${isMin ? "최솟값" : "최댓값"}을 구하세요.`,
          answer: t,
          hints: ["실근을 가지려면 $D \\ge 0$이어야 해요. 중근도 실근이에요.", `$x$의 계수가 짝수이니 ${J(`\\dfrac{D}{4} = (k ${signed(p)})^{2} - (k^{2} ${signed(q)})`, "을/를")} 정리해요.`],
          explain: `$\\dfrac{D}{4} = (k ${signed(p)})^{2} - (k^{2} ${signed(q)}) = ${lin} \\ge 0$. ${isMin ? "" : "음수로 나누면 부등호의 방향이 바뀌어요. "}그래서 $k ${isMin ? "\\ge" : "\\le"} ${num(t)}$. $k$의 ${isMin ? "최솟값" : "최댓값"}은 ${J(num(t))}.`,
        });
      },
    },
    {
      id: "double-root-all-k",
      title: "중근이 되는 k 모두 찾기",
      level: 3,
      make: (r) => {
        const u = r.int(-5, 5);
        const v = r.int(-5, 6);
        need(u < v && u + v !== 0 && u * v !== 0);
        const sgn = r.pick([1, -1]);
        const cst = linear([[u + v, "k"], [-u * v, ""]]);
        const ask = r.pick(["합", "곱"] as const);
        const ans = ask === "합" ? u + v : u * v;
        const kq = poly([1, -(u + v), u * v], "k");
        return numeric({
          prompt: `이차방정식 ${J(`${linear([[1, "x^{2}"], [2 * sgn, "kx"], [u + v, "k"], [-u * v, ""]])} = 0`, "이/가")} 중근을 갖도록 하는 모든 실수 $k$의 값의 ${ask}을 구하세요.`,
          answer: ans,
          hints: ["중근을 가지려면 판별식이 0이어야 해요.", `${J(`\\dfrac{D}{4} = k^{2} - (${cst})`, "을/를")} 정리하면 $k$에 대한 이차방정식이 돼요.`],
          explain: `$\\dfrac{D}{4} = k^{2} - (${cst}) = ${kq} = 0$. 인수분해하면 $(k ${signed(-u)})(k ${signed(-v)}) = 0$, 곧 $k = ${num(u)}$ 또는 $k = ${num(v)}$. ${ask}은 ${J(num(ans))}.`,
        });
      },
    },
  ],
};
export default set;
