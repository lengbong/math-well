import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, pickOne, type Rng } from "@/lib/practice";

/** 거듭제곱 표기. 지수 1은 숨긴다. 예: pw("x", 3) → x^{3}, pw("x", 1) → x */
const pw = (v: string, n: number) => (n === 1 ? v : `${v}^{${n}}`);
/** 계수 × 문자들. 예: mono(-8, [["x", 6], ["y", 3]]) → -8x^{6}y^{3} */
function mono(c: number, vars: [string, number][]): string {
  const body = vars
    .filter(([, n]) => n !== 0)
    .map(([v, n]) => pw(v, n))
    .join("");
  if (!body) return String(c);
  return `${c === 1 ? "" : c === -1 ? "-" : c}${body}`;
}
/** 조사 붙이기. 거듭제곱으로 끝나는 식은 "…제곱"으로 읽으니 받침 있는 쪽을 쓴다 */
const josaX = (w: string | number, pair: `${string}/${string}`) => (/\^\{\d+\}\}?\$$/.test(String(w)) ? String(w) + pair.split("/")[0] : josa(w, pair));
const letter = (r: Rng) => r.pick(["a", "x", "y", "b"]);
const nonzero = (v: string) => `(단, $${v} \\neq 0$)`;

const set: PracticeSet = {
  conceptId: "m2-exponent-laws",
  templates: [
    {
      id: "product",
      title: "거듭제곱의 곱셈",
      level: 1,
      make: (r) => {
        const v = letter(r);
        const ns = Array.from({ length: r.pick([2, 2, 3]) }, () => r.int(1, 8));
        need(ns.filter((n) => n === 1).length <= 1 && ns.some((n) => n > 1));
        const total = ns.reduce((a, b) => a + b, 0);
        const hasOne = ns.includes(1);
        return numeric({
          prompt: `$${ns.map((n) => pw(v, n)).join(" \\times ")} = ${v}^{\\square}$에서 $\\square$에 알맞은 수는 무엇일까요?`,
          answer: total,
          hints: ["밑이 같은 거듭제곱을 곱하면 지수끼리 더해요.", hasOne ? `$${v}$는 $${v}^{1}$이에요.` : `$${v}$를 모두 몇 번 곱하는지 세어 보세요.`],
          explain: `$${v}$를 ${ns.join("번, ")}번 곱한 것을 이어 곱하니 모두 $${ns.join(" + ")} = ${total}$번 곱해요. 그래서 ${josaX(`$${v}^{${total}}$`, "이에요/예요")}.${hasOne ? ` 지수가 보이지 않는 $${v}$는 $${v}^{1}$이에요.` : ""}`,
        });
      },
    },
    {
      id: "power-of-power",
      title: "거듭제곱의 거듭제곱",
      level: 1,
      make: (r) => {
        const v = letter(r);
        const m = r.int(2, 7);
        const n = r.int(2, 6);
        need(!(m === 2 && n === 2));
        return choice(r, {
          prompt: `$(${v}^{${m}})^{${n}}$을 간단히 하면 어느 것일까요?`,
          correct: `$${v}^{${m * n}}$`,
          wrong: [`$${v}^{${m + n}}$`, `$${v}^{${m ** n > 99 ? m * n + 1 : m ** n}}$`, `$${n}${v}^{${m}}$`, `$${v}^{${m * n - 1}}$`],
          hints: [`$${v}^{${m}}$을 ${n}번 곱한 거예요.`, "거듭제곱의 거듭제곱은 지수끼리 곱해요."],
          explain: `$(${v}^{${m}})^{${n}}$은 $${v}^{${m}}$을 ${n}번 곱한 것이니 지수는 ${josaX(`$${m} \\times ${n} = ${m * n}$`, "이에요/예요")}. 그래서 ${josaX(`$${v}^{${m * n}}$`, "이에요/예요")}. 지수를 더해 $${v}^{${m + n}}$이라고 하면 틀려요.`,
        });
      },
    },
    {
      id: "quotient",
      title: "거듭제곱의 나눗셈",
      level: 1,
      make: (r) => {
        const v = letter(r);
        const m = r.int(2, 9);
        const n = r.int(2, 9);
        need(m !== n || r.bool(0.15));
        const k = Math.abs(m - n);
        const over = `$\\dfrac{1}{${pw(v, k)}}$`;
        const correct = m > n ? `$${pw(v, k)}$` : m === n ? "$1$" : over;
        const wrong =
          m > n
            ? [over, m % n === 0 && m / n !== k ? `$${pw(v, m / n)}$` : `$${pw(v, k + 1)}$`, `$${pw(v, m + n)}$`, "$1$"]
            : m === n
              ? ["$0$", `$${v}$`, `$${pw(v, m + n)}$`, `$\\dfrac{1}{${v}}$`]
              : [`$${pw(v, k)}$`, `$\\dfrac{1}{${pw(v, m + n)}}$`, `$-${pw(v, k)}$`, "$0$"];
        return choice(r, {
          prompt: `$${v}^{${m}} \\div ${v}^{${n}}$을 간단히 하면 어느 것일까요? ${nonzero(v)}`,
          correct,
          wrong,
          hints: [`분수 $\\dfrac{${v}^{${m}}}{${v}^{${n}}}$로 놓고 약분해요.`, "분자와 분모 가운데 어느 쪽에 더 많이 남나요?"],
          explain:
            m > n
              ? `분자의 $${v}$ ${m}개와 분모의 $${v}$ ${n}개를 약분하면 분자에 $${m} - ${n} = ${k}$개 남아요. 그래서 ${josaX(`$${pw(v, k)}$`, "이에요/예요")}.`
              : m === n
                ? `분자와 분모가 똑같아서 모두 약분돼요. 남는 것은 0이 아니라 1이에요.`
                : `분자의 $${v}$ ${m}개가 모두 약분되고 분모에 $${n} - ${m} = ${k}$개 남아요. 그래서 $\\dfrac{1}{${pw(v, k)}}$이에요.`,
        });
      },
    },
    {
      id: "power-of-product",
      title: "곱의 거듭제곱",
      level: 2,
      make: (r) => {
        const [u, w] = r.pick([["x", "y"], ["a", "b"]] as const);
        const c = r.pick([-3, -2, -1, 2, 3, -2, 2]);
        const n = r.pick([2, 3, 3, 4]);
        const p = r.int(1, 4);
        const q = r.int(0, 3);
        need(Math.abs(c ** n) <= 81 && (Math.abs(c) > 1 || q > 0));
        const inside = mono(c, [[u, p], [w, q]]);
        const cn = c ** n;
        const vars = (a: number, b: number): [string, number][] => [[u, a], [w, b]];
        return choice(r, {
          prompt: `$(${inside})^{${n}}$을 간단히 하면 어느 것일까요?`,
          correct: `$${mono(cn, vars(p * n, q * n))}$`,
          wrong: [
            `$${mono(c, vars(p * n, q * n))}$`,
            `$${mono(-cn, vars(p * n, q * n))}$`,
            `$${mono(cn, vars(p + n, q === 0 ? 0 : q + n))}$`,
            `$${mono(c * n, vars(p * n, q * n))}$`,
            `$${mono(cn, vars(p * n, q))}$`,
            `$${mono(cn, vars(p, q * n))}$`,
          ],
          hints: ["괄호 밖의 지수는 괄호 안의 모든 것에 걸려요.", c < 0 ? `음수를 ${n}번 곱하면 부호가 어떻게 되나요?` : `${c}도 ${n}번 곱해야 해요.`],
          explain: `괄호 안의 수와 문자를 하나씩 ${n}제곱해요. $${c < 0 ? `(${c})` : c}^{${n}} = ${cn}$${[[u, p], [w, q]]
            .filter(([, e]) => Number(e) > 1)
            .map(([s, e]) => `, $(${pw(String(s), Number(e))})^{${n}} = ${pw(String(s), Number(e) * n)}$`)
            .join("")}이므로 ${josaX(`$${mono(cn, vars(p * n, q * n))}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fraction-power",
      title: "분수의 거듭제곱",
      level: 2,
      make: (r) => {
        const [u, w] = r.pick([["x", "y"], ["a", "b"], ["y", "x"], ["b", "a"]] as const);
        const n = r.pick([2, 3, 3, 4]);
        const p = r.int(1, 4);
        const q = r.int(1, 4);
        const c = r.pick([1, 1, 2, 3, -1, -2]);
        need(Math.abs(c ** n) <= 81 && !(p === 1 && q === 1 && c === 1 && r.bool(0.7)));
        const neg = c < 0;
        const a = Math.abs(c);
        const f = (sign: boolean, cc: number, e1: number, e2: number) => `$${sign ? "-" : ""}\\dfrac{${pw(u, e1)}}{${mono(cc, [[w, e2]])}}$`;
        const resNeg = neg && n % 2 === 1;
        const an = a ** n;
        return choice(r, {
          prompt: `$\\left(${neg ? "-" : ""}\\dfrac{${pw(u, p)}}{${mono(a, [[w, q]])}}\\right)^{${n}}$을 간단히 하면 어느 것일까요? ${nonzero(w)}`,
          correct: f(resNeg, an, p * n, q * n),
          wrong: [
            f(resNeg, an, p * n, q),
            f(resNeg, an, p + n, q + n),
            ...(neg ? [f(!resNeg, an, p * n, q * n)] : []),
            ...(a > 1 ? [f(resNeg, a, p * n, q * n), f(resNeg, a * n, p * n, q * n)] : []),
            f(resNeg, an, p, q * n),
            f(resNeg, an, p * n, q * n + 1),
          ],
          hints: ["분자는 분자끼리, 분모는 분모끼리 거듭제곱해요.", neg ? `음수를 ${n}번 곱하면 부호가 어떻게 되는지도 살펴요.` : "분모에 있는 것도 빠짐없이 거듭제곱해요."],
          explain: `분자는 ${p === 1 ? `$${pw(u, n)}$` : `$(${pw(u, p)})^{${n}} = ${pw(u, p * n)}$`}, 분모는 $(${mono(a, [[w, q]])})^{${n}} = ${mono(an, [[w, q * n]])}$이에요.${neg ? ` 음수를 ${n}번 곱하면 ${resNeg ? "음수" : "양수"}예요.` : ""} 그래서 ${f(resNeg, an, p * n, q * n)}이에요.`,
        });
      },
    },
    {
      id: "mixed",
      title: "섞인 계산",
      level: 2,
      make: (r) => {
        const v = letter(r);
        const m = r.int(2, 5);
        const n = r.int(2, 4);
        const c = r.int(2, 9);
        const d = r.int(1, 6);
        const timesFirst = r.bool();
        need(m * n - c >= 1 && m * n - c + d !== c && c !== d);
        const ans = m * n - c + d;
        const expr = timesFirst ? `(${v}^{${m}})^{${n}} \\times ${pw(v, d)} \\div ${v}^{${c}}` : `(${v}^{${m}})^{${n}} \\div ${v}^{${c}} \\times ${pw(v, d)}`;
        return numeric({
          prompt: `$${expr} = ${v}^{\\square}$에서 $\\square$에 알맞은 수는 무엇일까요? ${nonzero(v)}`,
          answer: ans,
          hints: ["괄호의 거듭제곱부터 계산해요.", "그다음 앞에서부터 차례로, 곱하면 지수를 더하고 나누면 지수를 빼요."],
          explain: timesFirst
            ? `$(${v}^{${m}})^{${n}} = ${v}^{${m * n}}$, $${v}^{${m * n}} \\times ${pw(v, d)} = ${v}^{${m * n + d}}$, ${josaX(`$${v}^{${m * n + d}} \\div ${v}^{${c}} = ${pw(v, ans)}$`, "이에요/예요")}.`
            : `$(${v}^{${m}})^{${n}} = ${v}^{${m * n}}$, $${v}^{${m * n}} \\div ${v}^{${c}} = ${pw(v, m * n - c)}$, ${josaX(`$${pw(v, m * n - c)} \\times ${pw(v, d)} = ${pw(v, ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-exponent",
      title: "빈칸의 지수 찾기",
      level: 2,
      make: (r) => {
        const v = letter(r);
        const kind = r.pick(["product", "power", "quotient", "under"] as const);
        const hints = ["$\\square$에 들어갈 수를 $n$이라 하고 지수법칙으로 식을 세워요."];
        if (kind === "product") {
          const n = r.int(2, 8);
          const a = r.int(2, 8);
          return numeric({
            prompt: `$${v}^{\\square} \\times ${v}^{${a}} = ${v}^{${n + a}}$에서 $\\square$에 알맞은 수는 무엇일까요?`,
            answer: n,
            hints: [...hints, "곱하면 지수끼리 더해요."],
            explain: `지수끼리 더하면 $\\square + ${a} = ${n + a}$이어야 하니 ${josaX(`$\\square = ${n}$`, "이에요/예요")}.`,
          });
        }
        if (kind === "power") {
          const n = r.int(2, 7);
          const a = r.int(2, 6);
          return numeric({
            prompt: `$(${v}^{\\square})^{${a}} = ${v}^{${n * a}}$에서 $\\square$에 알맞은 수는 무엇일까요?`,
            answer: n,
            hints: [...hints, "거듭제곱의 거듭제곱은 지수끼리 곱해요."],
            explain: `지수끼리 곱하면 $\\square \\times ${a} = ${n * a}$이어야 하니 ${josaX(`$\\square = ${n}$`, "이에요/예요")}.`,
          });
        }
        if (kind === "quotient") {
          const n = r.int(2, 7);
          const k = r.int(2, 7);
          return numeric({
            prompt: `$${v}^{${n + k}} \\div ${v}^{\\square} = ${v}^{${k}}$에서 $\\square$에 알맞은 수는 무엇일까요? ${nonzero(v)}`,
            answer: n,
            hints: [...hints, "나누면 약분하고 남는 만큼이 지수가 돼요."],
            explain: `${n + k}개에서 $\\square$개를 약분해 ${k}개가 남아야 하니 ${josaX(`$\\square = ${n + k} - ${k} = ${n}$`, "이에요/예요")}.`,
          });
        }
        const a = r.int(2, 6);
        const k = r.int(2, 6);
        return numeric({
          prompt: `$${v}^{${a}} \\div ${v}^{\\square} = \\dfrac{1}{${v}^{${k}}}$에서 $\\square$에 알맞은 수는 무엇일까요? ${nonzero(v)}`,
          answer: a + k,
          hints: [...hints, `분자의 ${a}개가 모두 약분되고 분모에 ${k}개가 남아야 해요.`],
          explain: `분자의 $${v}$ ${a}개를 모두 약분하고도 분모에 ${k}개가 남아야 하니, 분모에는 처음에 $${a} + ${k} = ${a + k}$개 있어야 해요.`,
        });
      },
    },
    {
      id: "right-or-wrong",
      title: "옳은 계산일까",
      level: 2,
      make: (r) => {
        const v = letter(r);
        const ok = r.bool(0.4);
        const kind = r.pick(["product", "power", "quotient", "same", "coef", "sign"] as const);
        let lhs = "";
        let right = "";
        let bad = "";
        let why = "";
        if (kind === "product") {
          const [m, n] = [r.int(2, 6), r.int(2, 6)];
          need(m * n !== m + n);
          [lhs, right, bad] = [`${v}^{${m}} \\times ${v}^{${n}}`, `${v}^{${m + n}}`, `${v}^{${m * n}}`];
          why = "곱하면 지수끼리 더해요. 곱하는 것이 아니에요.";
        } else if (kind === "power") {
          const [m, n] = [r.int(2, 6), r.int(2, 5)];
          need(m * n !== m + n);
          [lhs, right, bad] = [`(${v}^{${m}})^{${n}}`, `${v}^{${m * n}}`, `${v}^{${m + n}}`];
          why = "거듭제곱의 거듭제곱은 지수끼리 곱해요. 더하는 것이 아니에요.";
        } else if (kind === "quotient") {
          const n = r.int(2, 4);
          const m = n * r.int(2, 4);
          need(m / n !== m - n);
          [lhs, right, bad] = [`${v}^{${m}} \\div ${v}^{${n}}`, `${v}^{${m - n}}`, `${v}^{${m / n}}`];
          why = `${m}개에서 ${n}개를 약분하면 ${m - n}개가 남아요. 지수끼리 나누는 것이 아니에요.`;
        } else if (kind === "same") {
          const m = r.int(2, 9);
          [lhs, right, bad] = [`${v}^{${m}} \\div ${v}^{${m}}`, "1", "0"];
          why = "분자와 분모가 같으면 모두 약분되어 1이 남아요. 0이 아니에요.";
        } else if (kind === "coef") {
          const c = r.pick([2, 3, 4, 5]);
          const n = r.pick([2, 3]);
          [lhs, right, bad] = [`(${c}${v})^{${n}}`, `${c ** n}${v}^{${n}}`, `${c}${v}^{${n}}`];
          why = `괄호 밖의 지수는 ${c}에도 걸려요. $${c}^{${n}} = ${c ** n}$이에요.`;
        } else {
          const n = r.int(2, 7);
          const sign = n % 2 === 0 ? "" : "-";
          [lhs, right, bad] = [`(-${v})^{${n}}`, `${sign}${v}^{${n}}`, `${sign ? "" : "-"}${v}^{${n}}`];
          why = `음수를 ${n}번 곱하면 ${n % 2 === 0 ? "양수" : "음수"}예요.`;
        }
        const needNonzero = kind === "quotient" || kind === "same";
        return pickOne({
          prompt: `다음 계산이 옳으면 ○, 옳지 않으면 ×를 고르세요.${needNonzero ? ` ${nonzero(v)}` : ""}\n\n$$${lhs} = ${ok ? right : bad}$$`,
          choices: ["○", "×"],
          correct: ok ? "○" : "×",
          hints: ["같은 문자를 몇 번 곱했는지 세어 확인해 보세요."],
          explain: ok ? `옳아요. ${why}` : `옳지 않아요. ${why} 바른 계산은 ${josaX(`$${lhs} = ${right}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "digit-count",
      title: "몇 자리 수일까",
      level: 3,
      make: (r) => {
        const small = r.int(3, 9);
        const extra = r.int(1, 4);
        const twoMore = r.bool(0.6);
        const [a, b] = twoMore ? [small + extra, small] : [small, small + extra];
        const base = twoMore ? 2 : 5;
        const head = base ** extra;
        const digits = String(head).length + small;
        return numeric({
          prompt: `$2^{${a}} \\times 5^{${b}}$은 몇 자리의 자연수일까요?`,
          answer: digits,
          unit: "자리",
          hints: ["2와 5를 하나씩 짝지으면 10이 돼요.", `$2^{${small}} \\times 5^{${small}} = 10^{${small}}$으로 묶고, 남은 ${josaX(`$${pw(String(base), extra)}$`, "을/를")} 따로 계산해요.`],
          explain: `$2^{${a}} \\times 5^{${b}} = ${pw(String(base), extra)} \\times (2^{${small}} \\times 5^{${small}}) = ${head} \\times 10^{${small}}$이에요. ${head} 뒤에 0이 ${small}개 붙으니 ${digits}자리 수예요.`,
        });
      },
    },
    {
      id: "same-base",
      title: "밑을 같게 만들기",
      level: 3,
      make: (r) => {
        const [base, bigs] = r.pick([
          [2, [[4, 2], [8, 3], [16, 4]]],
          [3, [[9, 2], [27, 3]]],
          [5, [[25, 2]]],
        ] as [number, [number, number][]][]);
        const [B1, k1] = r.pick(bigs);
        const m = r.int(2, 6);
        const second = r.pick(["times-big", "times-small", "div-small"] as const);
        const [B2, k2] = second === "times-big" ? r.pick(bigs) : [base, 1];
        const n = r.int(2, 7);
        const div = second === "div-small";
        const ans = div ? k1 * m - n : k1 * m + k2 * n;
        need(ans >= 2 && (B1 !== B2 || bigs.length === 1) && !(div && k1 * m - n === n));
        const op = div ? "\\div" : "\\times";
        return numeric({
          prompt: `$${B1}^{${m}} ${op} ${B2}^{${n}} = ${base}^{\\square}$에서 $\\square$에 알맞은 수는 무엇일까요?`,
          answer: ans,
          hints: [`$${B1} = ${base}^{${k1}}$${B2 !== base ? `, $${B2} = ${base}^{${k2}}$` : ""}임을 써서 밑을 ${josaX(base, "으로/로")} 맞춰요.`, "거듭제곱의 거듭제곱은 지수끼리 곱해요."],
          explain: `$${B1}^{${m}} = (${base}^{${k1}})^{${m}} = ${base}^{${k1 * m}}$${B2 !== base ? `, $${B2}^{${n}} = (${base}^{${k2}})^{${n}} = ${base}^{${k2 * n}}$` : ""}이에요. 그래서 ${josaX(`$${base}^{${k1 * m}} ${op} ${base}^{${k2 * n}} = ${pw(String(base), ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
