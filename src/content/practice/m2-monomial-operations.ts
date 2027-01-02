import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, need, numeric, paren, type Rng } from "@/lib/practice";

/** 단항식: 계수 c, 두 문자의 지수 [첫째, 둘째] */
interface Mono {
  c: number;
  e: [number, number];
}
type Vars = readonly [string, string];
const pw = (v: string, n: number) => (n === 0 ? "" : n === 1 ? v : `${v}^{${n}}`);
/** 표기. 예: tex({ c: -6, e: [3, 1] }, ["x", "y"]) → -6x^{3}y */
function tex(m: Mono, vs: Vars): string {
  const body = pw(vs[0], m.e[0]) + pw(vs[1], m.e[1]);
  if (!body) return String(m.c);
  return `${m.c === 1 ? "" : m.c === -1 ? "-" : m.c}${body}`;
}
const M = (c: number, a: number, b: number): Mono => ({ c, e: [a, b] });
const mul = (p: Mono, q: Mono): Mono => M(p.c * q.c, p.e[0] + q.e[0], p.e[1] + q.e[1]);
/** 나누어떨어질 때만 쓴다 */
const div = (p: Mono, q: Mono): Mono => M(p.c / q.c, p.e[0] - q.e[0], p.e[1] - q.e[1]);
const valid = (m: Mono) => Number.isInteger(m.c) && m.c !== 0 && m.e[0] >= 0 && m.e[1] >= 0;
const vars = (r: Rng): Vars => r.pick([["x", "y"], ["a", "b"]] as const);
/** 조사 붙이기. 거듭제곱으로 끝나는 식은 "…제곱"으로 읽으니 받침 있는 쪽을 쓴다 */
const josaX = (w: string | number, pair: `${string}/${string}`) =>
  /\^\{\d+\}$/.test(String(w).replace(/(\\right\)|[$)\s])+$/, "")) ? String(w) + pair.split("/")[0] : josa(w, pair);
/** 보기로 쓸 수 있는 단항식만 골라 수식 글자로 */
const opts = (ms: Mono[], vs: Vars) => ms.filter(valid).map((m) => `$${tex(m, vs)}$`);
/** 식 가운데 들어가는 단항식: 음수 계수면 괄호 */
const mid = (m: Mono, vs: Vars) => (m.c < 0 ? `(${tex(m, vs)})` : tex(m, vs));
const coef = (r: Rng, lo = 2, hi = 5) => r.pick([1, 1, 1, -1]) * r.int(lo, hi);

const set: PracticeSet = {
  conceptId: "m2-monomial-operations",
  templates: [
    {
      id: "product",
      title: "단항식의 곱셈",
      level: 1,
      make: (r) => {
        const vs = vars(r);
        const p = M(coef(r), r.int(1, 3), r.int(0, 2));
        const q = M(coef(r, 2, 6), r.int(0, 3), r.int(1, 3));
        need(p.e[0] + q.e[0] >= 2 || p.e[1] + q.e[1] >= 2);
        const ans = mul(p, q);
        const [a, b] = ans.e;
        return choice(r, {
          prompt: `${josaX(`$${tex(p, vs)} \\times ${mid(q, vs)}$`, "을/를")} 계산하면 어느 것일까요?`,
          correct: `$${tex(ans, vs)}$`,
          wrong: opts(
            [
              M(ans.c, Math.max(p.e[0], q.e[0]), Math.max(p.e[1], q.e[1])),
              M(p.c + q.c, a, b),
              M(-ans.c, a, b),
              M(ans.c, p.e[0] * q.e[0] || a + 1, p.e[1] * q.e[1] || b + 1),
              M(ans.c, a + 1, b),
              M(ans.c, a, b + 1),
            ],
            vs,
          ),
          hints: ["계수는 계수끼리, 문자는 문자끼리 곱해요.", "같은 문자끼리 곱할 때는 지수를 더해요."],
          explain: `계수는 ${josa(`$${p.c} \\times ${paren(q.c)} = ${ans.c}$`, "이에요/예요")}. 문자는 ${[0, 1]
            .filter((i) => ans.e[i] > 0)
            .map((i) => (p.e[i] && q.e[i] ? `$${pw(vs[i], p.e[i])} \\times ${pw(vs[i], q.e[i])} = ${pw(vs[i], ans.e[i])}$` : `$${pw(vs[i], ans.e[i])}$`))
            .join(", ")}이므로 답은 ${josaX(`$${tex(ans, vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "division",
      title: "단항식의 나눗셈",
      level: 1,
      make: (r) => {
        const vs = vars(r);
        const d = M(coef(r), r.int(1, 3), r.int(0, 2));
        const ans = M(coef(r, 2, 6), r.int(0, 3), r.int(0, 2));
        need(ans.e[0] + ans.e[1] >= 1);
        const p = mul(d, ans);
        return choice(r, {
          prompt: `${josaX(`$${tex(p, vs)} \\div ${mid(d, vs)}$`, "을/를")} 계산하면 어느 것일까요?`,
          correct: `$${tex(ans, vs)}$`,
          wrong: opts(
            [
              M(p.c - d.c, ans.e[0], ans.e[1]),
              M(ans.c, p.e[0], p.e[1]),
              M(-ans.c, ans.e[0], ans.e[1]),
              M(ans.c, p.e[0] + d.e[0], p.e[1] + d.e[1]),
              M(ans.c, ans.e[0] + 1, ans.e[1]),
              M(p.c * d.c, ans.e[0], ans.e[1]),
            ],
            vs,
          ),
          hints: [`분수 $\\dfrac{${tex(p, vs)}}{${tex(d, vs)}}$로 놓고 약분해요.`, "계수는 계수끼리 나누고, 같은 문자는 지수를 빼요."],
          explain: `$\\dfrac{${tex(p, vs)}}{${tex(d, vs)}}$에서 계수는 $${paren(p.c)} \\div ${paren(d.c)} = ${ans.c}$이고, 문자는 같은 것끼리 약분해요. 그래서 ${josaX(`$${tex(ans, vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "area-volume",
      title: "넓이와 부피",
      level: 1,
      make: (r) => {
        const vs = vars(r);
        const box = r.bool(0.45);
        const sides = Array.from({ length: box ? 3 : 2 }, () => M(r.int(1, 5), r.int(0, 2), r.int(0, 2)));
        need(sides.every((s) => s.e[0] + s.e[1] >= 1) && sides.filter((s) => s.c === 1).length <= 1 && new Set(sides.map((s) => tex(s, vs))).size === sides.length);
        const ans = sides.reduce(mul);
        need(ans.e[0] >= 1 && ans.e[1] >= 1 && (ans.e[0] >= 2 || ans.e[1] >= 2));
        const csum = sides.reduce((a, s) => a + s.c, 0);
        const names = box ? ["가로", "세로", "높이"] : ["가로", "세로"];
        return choice(r, {
          prompt: `${names.map((n, i) => `${n}의 길이가 $${tex(sides[i], vs)}$`).join(", ")}인 ${box ? "직육면체의 부피" : "직사각형의 넓이"}를 나타내는 식은 어느 것일까요?`,
          correct: `$${tex(ans, vs)}$`,
          wrong: opts(
            [
              M(csum, ans.e[0], ans.e[1]),
              M(ans.c, Math.max(...sides.map((s) => s.e[0])), Math.max(...sides.map((s) => s.e[1]))),
              M(ans.c, ans.e[0] + 1, ans.e[1]),
              M(ans.c, ans.e[0], ans.e[1] + 1),
              M(ans.c * 2, ans.e[0], ans.e[1]),
            ],
            vs,
          ),
          hints: [box ? "(직육면체의 부피) = (가로) × (세로) × (높이)" : "(직사각형의 넓이) = (가로) × (세로)", "계수는 계수끼리, 문자는 문자끼리 곱해요."],
          explain: `$${sides.map((s) => tex(s, vs)).join(" \\times ")}$에서 계수는 $${sides.map((s) => s.c).join(" \\times ")} = ${ans.c}$, 문자는 같은 것끼리 지수를 더해요. 그래서 ${josaX(`$${tex(ans, vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "power-then-product",
      title: "거듭제곱 먼저",
      level: 2,
      make: (r) => {
        const v = r.pick(["x", "a", "y"]);
        const c = r.pick([-3, -2, -2, 2, 3, -1]);
        const n = r.pick([2, 3]);
        const a = r.int(1, 3);
        const d = coef(r, 2, 5);
        const b = r.int(1, 4);
        const inner = `${c === -1 ? "-" : c}${pw(v, a)}`;
        const cn = c ** n;
        const total = a * n + b;
        return numeric({
          prompt: `$(${inner})^{${n}} \\times ${d < 0 ? `(${d}${pw(v, b)})` : `${d}${pw(v, b)}`} = \\square\\, ${v}^{${total}}$에서 $\\square$에 알맞은 수는 무엇일까요?`,
          answer: cn * d,
          hints: [`거듭제곱 $(${inner})^{${n}}$부터 계산해요. 괄호 밖의 지수는 계수에도 걸려요.`, `${josa(`$(${c})^{${n}} = ${cn}$`, "이에요/예요")}.`],
          explain: `$(${inner})^{${n}} = ${cn === 1 ? "" : cn === -1 ? "-" : cn}${pw(v, a * n)}$이에요. 여기에 ${josaX(`$${d}${pw(v, b)}$`, "을/를")} 곱하면 계수는 $${paren(cn)} \\times ${paren(d)} = ${cn * d}$이므로 ${josaX(`$${cn * d}${v}^{${total}}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "divide-by-fraction",
      title: "분수 계수로 나누기",
      level: 2,
      make: (r) => {
        const v = r.pick(["x", "a", "y", "b"]);
        const [p, q] = r.pick([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [1, 2], [1, 3], [4, 5]]);
        const k = r.pick([1, 2, 3, 4, -1, -2, -3]);
        const neg = r.bool(0.3);
        const n = r.int(1, 2);
        const m = n + r.int(1, 3);
        const c1 = p * k;
        const res = (k * q) / 1;
        const ans = neg ? -res : res;
        const f = (c: number, e: number) => `$${c === 1 ? "" : c === -1 ? "-" : c}${pw(v, e)}$`;
        const fr = (num: number, den: number, e: number) => {
          const t = frac(num, den);
          return t.includes("frac") ? `$${t.replace("\\frac", "\\dfrac")}${pw(v, e)}$` : f(Number(t), e);
        };
        const divisor = `${neg ? "-" : ""}\\dfrac{${p}}{${q}}${pw(v, n)}`;
        return choice(r, {
          prompt: `${josaX(`$${c1}${pw(v, m)} \\div ${neg ? `\\left(${divisor}\\right)` : divisor}$`, "을/를")} 계산하면 어느 것일까요?`,
          correct: f(ans, m - n),
          wrong: [f(ans, m + n), fr((neg ? -1 : 1) * c1 * p, q, m - n), f(ans, m), f(-ans, m - n), fr((neg ? -1 : 1) * c1 * p, q, m + n), f(neg ? -k : k, m - n)],
          hints: ["나눗셈은 역수의 곱셈으로 바꿔요.", `$${divisor.replace("-", "")} = \\dfrac{${p}${pw(v, n)}}{${q}}$라서 역수는 $\\dfrac{${q}}{${p}${pw(v, n)}}$이에요. 문자도 분모로 내려가요.`],
          explain: `$${c1}${pw(v, m)} \\times ${neg ? "\\left(-" : ""}\\dfrac{${q}}{${p}${pw(v, n)}}${neg ? "\\right)" : ""} = ${ans < 0 ? "-" : ""}\\dfrac{${Math.abs(c1 * q)}${pw(v, m)}}{${p}${pw(v, n)}}$이에요. 약분하면 ${josaX(f(ans, m - n), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed",
      title: "곱셈과 나눗셈이 섞인 계산",
      level: 2,
      make: (r) => {
        const vs = vars(r);
        const c2 = r.pick([2, 3, 4, -2, -3]);
        const c3 = r.pick([2, 3, -2, 5]);
        const k = r.pick([1, 2, 3, -1]);
        const B = M(c2, r.int(1, 2), 0);
        const C = M(c3, 0, r.int(1, 2));
        const A = M(c2 * c3 * k, B.e[0] + r.int(1, 2), C.e[1] + r.int(0, 2));
        const ans = mul(div(A, B), C);
        return choice(r, {
          prompt: `${josaX(`$${tex(A, vs)} \\div ${mid(B, vs)} \\times ${mid(C, vs)}$`, "을/를")} 계산하면 어느 것일까요?`,
          correct: `$${tex(ans, vs)}$`,
          wrong: opts(
            [
              div(A, mul(B, C)),
              M(ans.c, ans.e[0], A.e[1]),
              M(-ans.c, ans.e[0], ans.e[1]),
              M(ans.c, A.e[0] + B.e[0], ans.e[1]),
              M(c3 * k, ans.e[0], ans.e[1]),
              M(ans.c, ans.e[0], ans.e[1] + 1),
            ],
            vs,
          ),
          hints: ["앞에서부터 차례로 계산해요. 나누는 것은 바로 뒤의 식 하나뿐이에요.", `나눗셈을 곱셈으로 바꾸면 $${tex(A, vs)} \\times \\dfrac{1}{${tex(B, vs)}} \\times ${mid(C, vs)}$예요.`],
          explain: `$${tex(A, vs)} \\div ${mid(B, vs)} = ${tex(div(A, B), vs)}$이고, 여기에 ${josaX(`$${tex(C, vs)}$`, "을/를")} 곱하면 ${josaX(`$${tex(ans, vs)}$`, "이에요/예요")}. 뒤의 ${josaX(`$${tex(B, vs)} \\times ${mid(C, vs)}$`, "을/를")} 먼저 계산하면 안 돼요.`,
        });
      },
    },
    {
      id: "find-blank",
      title: "빈칸에 알맞은 식",
      level: 2,
      make: (r) => {
        const vs = vars(r);
        const X = M(coef(r, 2, 5), r.int(0, 3), r.int(0, 3));
        const K = M(coef(r, 2, 4), r.int(1, 2), r.int(0, 2));
        need(X.e[0] + X.e[1] >= 1);
        const P = mul(X, K);
        const form = r.pick(["times", "divide"] as const);
        const eq = form === "times" ? `${tex(K, vs)} \\times \\square = ${tex(P, vs)}` : `${tex(P, vs)} \\div \\square = ${tex(K, vs)}`;
        return choice(r, {
          prompt: `$${eq}$일 때, $\\square$에 알맞은 식은 어느 것일까요?`,
          correct: `$${tex(X, vs)}$`,
          wrong: opts([mul(P, K), M(P.c - K.c, X.e[0], X.e[1]), M(-X.c, X.e[0], X.e[1]), M(X.c, P.e[0], P.e[1]), M(X.c, X.e[0] + 1, X.e[1]), M(X.c, X.e[0], X.e[1] + 1)], vs),
          hints: [form === "times" ? `$\\square = ${tex(P, vs)} \\div ${mid(K, vs)}$로 구해요.` : `$\\square = ${tex(P, vs)} \\div ${mid(K, vs)}$로 구해요. 나누는 식과 몫을 바꿔도 등식이 성립해요.`, "계수는 계수끼리 나누고, 같은 문자는 지수를 빼요."],
          explain: `$\\square = ${tex(P, vs)} \\div ${mid(K, vs)} = \\dfrac{${tex(P, vs)}}{${tex(K, vs)}} = ${tex(X, vs)}$${josaX(`$${tex(X, vs)}$`, "이에요/예요").slice(`$${tex(X, vs)}$`.length)}. ${form === "times" ? `확인: $${tex(K, vs)} \\times ${mid(X, vs)} = ${tex(P, vs)}$` : `확인: $${tex(P, vs)} \\div ${mid(X, vs)} = ${tex(K, vs)}$`}`,
        });
      },
    },
    {
      id: "evaluate",
      title: "간단히 한 뒤 값 구하기",
      level: 2,
      make: (r) => {
        const vs = vars(r);
        const d = M(coef(r), r.int(1, 2), r.int(1, 2));
        const ans = M(coef(r, 2, 4), r.int(0, 2), r.int(0, 2));
        need(ans.e[0] >= 1 && ans.e[1] >= 1 && ans.e[0] + ans.e[1] <= 3);
        const p = mul(d, ans);
        const x = r.pick([-3, -2, -1, 2, 3]);
        const y = r.pick([-3, -2, -1, 2, 3]);
        need(x !== y);
        const val = ans.c * x ** ans.e[0] * y ** ans.e[1];
        const sub = (v: number, e: number) => (e === 1 ? paren(v) : `${paren(v)}^{${e}}`);
        return numeric({
          prompt: `$${vs[0]} = ${x}$, $${vs[1]} = ${y}$일 때, $${tex(p, vs)} \\div ${mid(d, vs)}$의 값을 구하세요.`,
          answer: val,
          hints: ["바로 넣지 말고, 먼저 식을 간단히 해요.", `$${tex(p, vs)} \\div ${mid(d, vs)} = ${tex(ans, vs)}$`],
          explain: `식을 간단히 하면 ${josaX(`$${tex(ans, vs)}$`, "이에요/예요")}. 여기에 값을 넣으면 ${josa(`$${ans.c} \\times ${sub(x, ans.e[0])} \\times ${sub(y, ans.e[1])} = ${val}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-length",
      title: "넓이·부피에서 길이 구하기",
      level: 3,
      make: (r) => {
        const vs = vars(r);
        const box = r.bool();
        if (box) {
          const w = M(r.int(1, 4), r.int(0, 2), r.int(0, 1));
          const l = M(r.int(2, 4), r.int(0, 1), r.int(0, 2));
          const h = M(r.int(2, 5), r.int(0, 2), r.int(0, 2));
          need(w.e[0] + w.e[1] >= 1 && l.e[0] + l.e[1] >= 1 && h.e[0] + h.e[1] >= 1 && tex(w, vs) !== tex(l, vs));
          const base = mul(w, l);
          const V = mul(base, h);
          return choice(r, {
            prompt: `밑면의 가로가 $${tex(w, vs)}$, 세로가 $${tex(l, vs)}$인 직육면체의 부피가 $${tex(V, vs)}$일 때, 높이를 나타내는 식은 어느 것일까요?`,
            correct: `$${tex(h, vs)}$`,
            wrong: opts([mul(div(V, w), l), div(V, w), div(V, l), M(V.c - base.c, h.e[0], h.e[1]), M(h.c, h.e[0] + 1, h.e[1]), M(h.c, h.e[0], h.e[1] + 1), M(h.c + 1, h.e[0], h.e[1])], vs),
            hints: ["(부피) = (가로) × (세로) × (높이)예요.", `밑넓이 $${tex(w, vs)} \\times ${tex(l, vs)} = ${tex(base, vs)}$로 부피를 나눠요.`],
            explain: `밑넓이는 ${josaX(`$${tex(w, vs)} \\times ${tex(l, vs)} = ${tex(base, vs)}$`, "이에요/예요")}. 높이는 (부피) ÷ (밑넓이)라서 ${josaX(`$${tex(V, vs)} \\div ${tex(base, vs)} = ${tex(h, vs)}$`, "이에요/예요")}.`,
          });
        }
        const b = M(r.int(2, 5), r.int(0, 2), r.int(0, 2));
        const h = M(2 * r.int(1, 4), r.int(0, 2), r.int(0, 2));
        need(b.e[0] + b.e[1] >= 1 && h.e[0] + h.e[1] >= 1);
        const S = M((b.c * h.c) / 2, b.e[0] + h.e[0], b.e[1] + h.e[1]);
        const twoS = M(S.c * 2, S.e[0], S.e[1]);
        return choice(r, {
          prompt: `밑변의 길이가 $${tex(b, vs)}$인 삼각형의 넓이가 $${tex(S, vs)}$일 때, 높이를 나타내는 식은 어느 것일까요?`,
          correct: `$${tex(h, vs)}$`,
          wrong: opts([M(h.c / 2, h.e[0], h.e[1]), M(h.c * 2, h.e[0], h.e[1]), M(h.c, S.e[0], S.e[1]), M(h.c / 2, S.e[0], S.e[1]), M(h.c, h.e[0] + 1, h.e[1]), M(h.c, h.e[0], h.e[1] + 1)], vs),
          hints: ["(삼각형의 넓이) = (밑변) × (높이) ÷ 2예요.", `넓이의 2배인 ${josaX(`$${tex(twoS, vs)}$`, "을/를")} 밑변으로 나눠요.`],
          explain: `(밑변) × (높이) = (넓이) × 2이므로 (밑변) × (높이)는 ${josaX(`$${tex(twoS, vs)}$`, "이에요/예요")}. 높이는 ${josaX(`$${tex(twoS, vs)} \\div ${tex(b, vs)} = ${tex(h, vs)}$`, "이에요/예요")}. 2를 곱하는 것을 빠뜨리면 ${josaX(`$${tex(M(h.c / 2, h.e[0], h.e[1]), vs)}$`, "이/가")} 나와서 틀려요.`,
        });
      },
    },
    {
      id: "blank-with-power",
      title: "거듭제곱이 섞인 빈칸",
      level: 3,
      make: (r) => {
        const vs = vars(r);
        const c = r.pick([-3, -2, 2, 3, -4, 4]);
        const inner = M(c, r.int(1, 2), r.int(1, 2));
        const P = M(c * c, inner.e[0] * 2, inner.e[1] * 2);
        const E = r.bool() ? M(r.pick([2, 3, -2]), 1, 0) : M(r.pick([2, 3, -2]), 0, 1);
        const X = M(coef(r, 2, 6), r.int(0, 3), r.int(0, 4));
        const R = div(mul(P, E), X);
        need(valid(R) && X.e[0] + X.e[1] >= 1 && R.e[0] + R.e[1] >= 1 && Math.abs(R.c) <= 24);
        const PE = mul(P, E);
        const notSquared = div(mul(M(c, P.e[0], P.e[1]), E), R);
        const added = div(mul(M(P.c, inner.e[0] + 2, inner.e[1] + 2), E), R);
        return choice(r, {
          prompt: `$(${tex(inner, vs)})^{2} \\div \\square \\times ${mid(E, vs)} = ${tex(R, vs)}$일 때, $\\square$에 알맞은 식은 어느 것일까요?`,
          correct: `$${tex(X, vs)}$`,
          wrong: opts([notSquared, added, M(-X.c, X.e[0], X.e[1]), div(P, mul(R, E)), M(X.c, X.e[0] + 1, X.e[1]), M(X.c, X.e[0], X.e[1] + 1), M(X.c, X.e[0], X.e[1] - 1)], vs),
          hints: [`먼저 $(${tex(inner, vs)})^{2} = ${tex(P, vs)}$로 고쳐요.`, `$${tex(P, vs)} \\times ${mid(E, vs)} \\div \\square = ${tex(R, vs)}$로 보면 $\\square = ${tex(PE, vs)} \\div ${mid(R, vs)}$예요.`],
          explain: `$(${tex(inner, vs)})^{2} = ${tex(P, vs)}$이고 $${tex(P, vs)} \\times ${mid(E, vs)} = ${tex(PE, vs)}$이에요. $${tex(PE, vs)} \\div \\square = ${tex(R, vs)}$이므로 ${josaX(`$\\square = ${tex(PE, vs)} \\div ${mid(R, vs)} = ${tex(X, vs)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
