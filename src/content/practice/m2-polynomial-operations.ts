import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, numeric, paren, poly, term, type Rng } from "@/lib/practice";

type Vars = readonly [string, string];
const vars = (r: Rng): Vars => r.pick([["x", "y"], ["a", "b"]] as const);
const lin = (p: number, q: number, [u, w]: Vars) => linear([[p, u], [q, w]]);
/** 조사 붙이기. 거듭제곱으로 끝나는 식은 "…제곱"으로 읽으니 받침 있는 쪽을 쓴다 */
const josaX = (w: string | number, pair: `${string}/${string}`) =>
  /\^\{\d+\}$/.test(String(w).replace(/(\\right\)|[$)\s])+$/, "")) ? String(w) + pair.split("/")[0] : josa(w, pair);
/** 괄호 앞에 곱하는 수: 1이면 숨긴다. 예: k(2, "x + 1") → 2(x + 1) */
const times = (k: number, inner: string) => `${k === 1 ? "" : k === -1 ? "-" : k}(${inner})`;
const nz = (r: Rng, lo: number, hi: number) => r.nonzero(lo, hi);
const sq = (v: string) => `${v}^{2}`;

const set: PracticeSet = {
  conceptId: "m2-polynomial-operations",
  templates: [
    {
      id: "add",
      title: "다항식의 덧셈",
      level: 1,
      make: (r) => {
        const vs = vars(r);
        const [a, b, c, d] = [nz(r, -6, 7), nz(r, -7, 7), nz(r, -6, 7), nz(r, -7, 7)];
        need(a + c !== 0 && b + d !== 0 && (b < 0 || d < 0) && a !== 1 && c !== 1);
        return choice(r, {
          prompt: `$(${lin(a, b, vs)}) + (${lin(c, d, vs)})$를 간단히 하면 어느 것일까요?`,
          correct: `$${lin(a + c, b + d, vs)}$`,
          wrong: [`$${lin(a + c, b - d, vs)}$`, `$${lin(a + c, -(b + d), vs)}$`, `$${lin(a - c, b + d, vs)}$`, `$${term(a + b + c + d, vs[0] + vs[1])}$`, `$${lin(a + c, Math.abs(b) + Math.abs(d), vs)}$`].filter((w) => !w.includes("$0")),
          hints: ["괄호를 풀고 동류항끼리 모아요.", `$${vs[0]}$항은 $${vs[0]}$항끼리, $${vs[1]}$항은 $${vs[1]}$항끼리 계수를 더해요.`],
          explain: `$${vs[0]}$의 계수는 $${a} + ${paren(c)} = ${a + c}$, $${vs[1]}$의 계수는 ${josa(`$${b} + ${paren(d)} = ${b + d}$`, "이에요/예요")}. 그래서 ${josa(`$${lin(a + c, b + d, vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "subtract",
      title: "다항식의 뺄셈",
      level: 1,
      make: (r) => {
        const vs = vars(r);
        const [a, b, c, d] = [nz(r, -6, 8), nz(r, -7, 7), nz(r, 1, 6), nz(r, -7, 7)];
        need(a !== c && b !== d && b + d !== 0 && a !== 1);
        return choice(r, {
          prompt: `$(${lin(a, b, vs)}) - (${lin(c, d, vs)})$를 간단히 하면 어느 것일까요?`,
          correct: `$${lin(a - c, b - d, vs)}$`,
          wrong: [`$${lin(a - c, b + d, vs)}$`, `$${lin(a + c, b + d, vs)}$`, `$${lin(a - c, d - b, vs)}$`, `$${lin(a + c, b - d, vs)}$`, `$${lin(c - a, b - d, vs)}$`],
          hints: ["괄호 앞의 −는 괄호 안의 모든 항에 곱해져요.", `$-(${lin(c, d, vs)}) = ${lin(-c, -d, vs)}$`],
          explain: `빼는 식의 각 항의 부호를 바꾸어 더해요. $${lin(a, b, vs)} ${lin(-c, -d, vs).startsWith("-") ? lin(-c, -d, vs).replace(/^-/, "- ") : `+ ${lin(-c, -d, vs)}`}$에서 동류항끼리 모으면 ${josa(`$${lin(a - c, b - d, vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "distribute",
      title: "단항식과 다항식의 곱셈",
      level: 1,
      make: (r) => {
        const [u, w] = vars(r);
        const m = r.pick([-4, -3, -2, -1, 2, 3, 4, 5]);
        const [p, q] = [nz(r, -5, 5), nz(r, -5, 5)];
        const s = r.pick([0, 0, nz(r, -4, 4)]);
        need(Math.abs(p) + Math.abs(q) > 2);
        const inner = linear([[p, u], [q, w], [s, ""]]);
        const out = (c1: number, c2: number, c3: number, v1 = sq(u), v2 = u + w, v3 = u) => `$${linear([[c1, v1], [c2, v2], [c3, v3]])}$`;
        return choice(r, {
          prompt: `${josa(`$${term(m, u)}(${inner})$`, "을/를")} 전개하면 어느 것일까요?`,
          correct: out(m * p, m * q, m * s),
          wrong: [out(m * p, q, s, sq(u), w, ""), out(m * p, -m * q, -m * s), out(m * p, m * q, m * s, u, w, ""), ...(s !== 0 ? [out(m * p, m * q, s, sq(u), u + w, "")] : []), out(m * p, m * q, m * s, sq(u), w, ""), out(m + p, m * q, m * s)],
          hints: ["단항식을 괄호 안의 모든 항에 한 번씩 곱해요.", `$${term(m, u)} \\times ${p < 0 ? `(${term(p, u)})` : term(p, u)}$부터 계산해요.`],
          explain: `분배법칙으로 $${term(m, u)}$를 항마다 곱해요. $${term(m, u)} \\times ${p < 0 ? `(${term(p, u)})` : term(p, u)} = ${term(m * p, sq(u))}$, $${term(m, u)} \\times ${q < 0 ? `(${term(q, w)})` : term(q, w)} = ${term(m * q, u + w)}$${
            s !== 0 ? `, $${term(m, u)} \\times ${paren(s)} = ${term(m * s, u)}$` : ""
          }이므로 ${josa(out(m * p, m * q, m * s), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quadratic-subtract",
      title: "이차식의 덧셈과 뺄셈",
      level: 2,
      make: (r) => {
        const v = r.pick(["x", "a"]);
        const k = r.pick([1, 1, 2, 3]);
        const m = r.pick([1, 2, 3]);
        const A = [r.pick([1, 2, 3, -1]), nz(r, -5, 5), nz(r, -5, 5)];
        const B = [r.pick([1, 2, -1, -2]), nz(r, -5, 5), nz(r, -5, 5)];
        const plus = r.bool(0.25);
        const sg = plus ? 1 : -1;
        const res = A.map((x, i) => k * x + sg * m * B[i]);
        need(res.filter((x) => x !== 0).length >= 2 && !(k === 1 && m === 1 && plus));
        const P = (c: number[]) => `$${poly(c, v)}$`;
        return choice(r, {
          prompt: `${josa(`$${times(k, poly(A, v))} ${plus ? "+" : "-"} ${times(m, poly(B, v))}$`, "을/를")} 간단히 하면 어느 것일까요?`,
          correct: P(res),
          wrong: [
            P([k * A[0] + sg * m * B[0], k * A[1] - sg * m * B[1], k * A[2] - sg * m * B[2]]),
            P(A.map((x, i) => k * x - sg * m * B[i])),
            P([k * A[0] + sg * m * B[0], A[1] + sg * B[1], A[2] + sg * B[2]]),
            P([res[0], res[1], -res[2]]),
            P([res[0], -res[1], res[2]]),
            P([res[0] + 1, res[1], res[2]]),
          ].filter((w) => w !== "$0$"),
          hints: ["괄호 앞의 수를 괄호 안의 모든 항에 곱해 괄호를 풀어요.", "이차항, 일차항, 상수항끼리 따로 모아요. 차수가 다르면 동류항이 아니에요."],
          explain: `괄호를 풀면 ${josa(`$${poly(A.map((x) => k * x), v)} ${poly(B.map((x) => sg * m * x), v).replace(/^-/, "- ").replace(/^(?!- )/, "+ ")}$`, "이에요/예요")}. 차수가 같은 항끼리 모으면 ${josaX(P(res), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "divide",
      title: "다항식을 단항식으로 나누기",
      level: 2,
      make: (r) => {
        const [u, w] = vars(r);
        const c = r.pick([2, 3, 4, 5, -2, -3]);
        const [m, n] = [nz(r, -5, 6), nz(r, -5, 6)];
        const two = r.bool();
        // (cm·u²w + cn·uw²) ÷ c·uw = m·u + n·w   또는   (cm·u² + cn·u) ÷ c·u = m·u + n
        const dividend = two ? linear([[c * m, sq(u) + w], [c * n, u + sq(w)]]) : linear([[c * m, sq(u)], [c * n, u]]);
        const divisor = term(c, two ? u + w : u);
        const second = two ? w : "";
        const out = (p: number, q: number, v1 = u, v2 = second) => `$${linear([[p, v1], [q, v2]])}$`;
        need(Math.abs(m) !== 1 || Math.abs(n) !== 1);
        return choice(r, {
          prompt: `$(${dividend}) \\div ${c < 0 ? `(${divisor})` : divisor}$를 계산하면 어느 것일까요?`,
          correct: out(m, n),
          wrong: [out(m, c * n), out(m, -n), out(m, n, sq(u), two ? sq(w) : u), out(m, c * n, u, two ? u + sq(w) : u), out(-m, n), out(c * m, n)],
          hints: ["다항식의 모든 항을 단항식으로 나눠요.", `$\\dfrac{${term(c * m, two ? sq(u) + w : sq(u))}}{${divisor}}$와 $\\dfrac{${term(c * n, two ? u + sq(w) : u)}}{${divisor}}$를 각각 약분해요.`],
          explain: `항마다 나누면 $\\dfrac{${term(c * m, two ? sq(u) + w : sq(u))}}{${divisor}} = ${term(m, u)}$, ${josa(`$\\dfrac{${term(c * n, two ? u + sq(w) : u)}}{${divisor}} = ${term(n, second)}$`, "이에요/예요")}. 그래서 ${josa(out(m, n), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "divide-by-fraction",
      title: "분수 계수의 단항식으로 나누기",
      level: 2,
      make: (r) => {
        const v = r.pick(["a", "x", "y"]);
        const [p, q] = r.pick([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [1, 2], [1, 3], [3, 5]]);
        const [m, n] = [nz(r, -3, 4), nz(r, -4, 4)];
        const [P, Q] = [p * m, p * n];
        need(P > 0 && Math.abs(m * q) <= 20 && Math.abs(n * q) <= 20);
        const out = (c1: number, c2: number, v1 = v, v2 = "") => `$${linear([[c1, v1], [c2, v2]])}$`;
        const divisor = `\\dfrac{${p}}{${q}}${v}`;
        return choice(r, {
          prompt: `$(${linear([[P, sq(v)], [Q, v]])}) \\div ${divisor}$를 계산하면 어느 것일까요?`,
          correct: out(m * q, n * q),
          wrong: [out(m * q, n * q, `${v}^{3}`, sq(v)), out(m * q, Q), out(m * q, -n * q), out(m, n), out(m * q, n * q, sq(v), v), out(m * q, n)],
          hints: ["나눗셈을 역수의 곱셈으로 바꿔요.", `$${divisor} = \\dfrac{${term(p, v)}}{${q}}$라서 역수는 $\\dfrac{${q}}{${term(p, v)}}$이에요. 문자도 분모로 내려가요.`],
          explain: `$(${linear([[P, sq(v)], [Q, v]])}) \\times \\dfrac{${q}}{${term(p, v)}}$로 바꿔 항마다 곱해요. $${term(P, sq(v))} \\times \\dfrac{${q}}{${term(p, v)}} = ${term(m * q, v)}$, ${josa(`$${Q < 0 ? `(${term(Q, v)})` : term(Q, v)} \\times \\dfrac{${q}}{${term(p, v)}} = ${n * q}$`, "이에요/예요")}. 그래서 ${josa(out(m * q, n * q), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "둘레의 길이를 식으로",
      level: 2,
      make: (r) => {
        const vs = vars(r);
        const [a, b] = [r.int(2, 6), r.int(1, 5)];
        const [c, d] = [r.int(1, 5), nz(r, -4, 4)];
        need(b + d !== 0 && a + d > 0 && a !== c);
        const W = lin(a, b, vs);
        const H = lin(c, d, vs);
        return choice(r, {
          prompt: `가로의 길이가 $${W}$, 세로의 길이가 $${H}$인 직사각형의 둘레의 길이를 나타내는 식은 어느 것일까요?`,
          correct: `$${lin(2 * (a + c), 2 * (b + d), vs)}$`,
          wrong: [`$${lin(a + c, b + d, vs)}$`, `$${lin(2 * (a + c), b + d, vs)}$`, `$${lin(2 * (a + c), 2 * (b - d), vs)}$`, `$${lin(2 * a + c, 2 * b + d, vs)}$`, `$${lin(a + c, 2 * (b + d), vs)}$`].filter((w) => !w.includes("$0")),
          hints: ["(둘레의 길이) = 2 × {(가로) + (세로)}예요.", `먼저 $(${W}) + (${H})$를 간단히 하고, 2를 모든 항에 곱해요.`],
          explain: `가로와 세로의 합은 ${josa(`$(${W}) + (${H}) = ${lin(a + c, b + d, vs)}$`, "이에요/예요")}. 둘레는 그 2배라서 ${josa(`$2(${lin(a + c, b + d, vs)}) = ${lin(2 * (a + c), 2 * (b + d), vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed",
      title: "섞인 계산",
      level: 3,
      make: (r) => {
        const v = r.pick(["x", "a"]);
        const a = r.pick([2, 3, 4, -2, -3]);
        const b = nz(r, -4, 4);
        const e = r.pick([2, 3, 4]);
        const [m, n] = [nz(r, -3, 4), nz(r, -4, 4)];
        const plus = r.bool(0.3);
        const sg = plus ? 1 : -1;
        const res = [a + sg * m, a * b + sg * n, 0];
        need(res[0] !== 0 || res[1] !== 0);
        const first = `${term(a, v)}(${linear([[1, v], [b, ""]])})`;
        const second = `(${linear([[e * m, `${v}^{3}`], [e * n, sq(v)]])}) \\div ${term(e, v)}`;
        const P = (c: number[]) => `$${poly(c, v)}$`;
        return choice(r, {
          prompt: `$${first} ${plus ? "+" : "-"} ${second}$를 간단히 하면 어느 것일까요?`,
          correct: P(res),
          wrong: [P([a + sg * m, a * b - sg * n, 0]), P([a - sg * m, a * b - sg * n, 0]), P([a + sg * m, b + sg * n, 0]), P([a + sg * m, a * b + sg * n, 0, 0]), P([a + sg * m, a * b + sg * e * n, 0]), P([res[0] + 1, res[1], 0]), P([res[0], res[1] + 1, 0])].filter((w) => w !== "$0$"),
          hints: ["곱셈과 나눗셈을 먼저 하고, 그다음 동류항끼리 모아요.", `$${first} = ${poly([a, a * b, 0], v)}$, $${second} = ${poly([m, n, 0], v)}$`],
          explain: `$${first} = ${poly([a, a * b, 0], v)}$이고 ${josaX(`$${second} = ${poly([m, n, 0], v)}$`, "이에요/예요")}. 그래서 ${josaX(`$${poly([a, a * b, 0], v)} ${plus ? "+" : "-"} (${poly([m, n, 0], v)}) = ${poly(res, v)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "wrong-operation",
      title: "잘못 계산한 식 바로잡기",
      level: 3,
      make: (r) => {
        const vs = vars(r);
        const [a, b] = [nz(r, -4, 5), nz(r, -5, 5)];
        const [p, q] = [nz(r, -6, 7), nz(r, -6, 7)];
        const shouldSubtract = r.bool(0.6);
        // 어떤 식 X = (p, q). 바른 계산: X ∓ A, 잘못한 계산: X ± A
        const sg = shouldSubtract ? 1 : -1;
        const wrongRes = [p + sg * a, q + sg * b];
        const right = [p - sg * a, q - sg * b];
        need(wrongRes.every((x) => x !== 0) && right.every((x) => x !== 0) && Math.abs(a) + Math.abs(b) > 2);
        const A = lin(a, b, vs);
        const L = (c: number[]) => `$${lin(c[0], c[1], vs)}$`;
        return choice(r, {
          prompt: `어떤 식${shouldSubtract ? `에서 $${A}$를 빼야` : `에 $${A}$를 더해야`} 할 것을 잘못하여 ${shouldSubtract ? "더했더니" : "뺐더니"} ${josa(L(wrongRes), "이/가")} 되었어요. 바르게 계산한 식은 어느 것일까요?`,
          correct: L(right),
          wrong: [L([p, q]), L([p + 2 * sg * a, q + 2 * sg * b]), L([right[0], wrongRes[1]]), L([wrongRes[0], right[1]]), L([-right[0], -right[1]])],
          hints: ["먼저 '어떤 식'을 구해요. 잘못한 계산을 거꾸로 되돌리면 돼요.", `어떤 식은 $(${lin(wrongRes[0], wrongRes[1], vs)}) ${shouldSubtract ? "-" : "+"} (${A})$예요.`],
          explain: `어떤 식은 ${josa(`$(${lin(wrongRes[0], wrongRes[1], vs)}) ${shouldSubtract ? "-" : "+"} (${A}) = ${lin(p, q, vs)}$`, "이에요/예요")}. 바르게 계산하면 ${josa(`$(${lin(p, q, vs)}) ${shouldSubtract ? "-" : "+"} (${A}) = ${lin(right[0], right[1], vs)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "vanishing-term",
      title: "사라지는 항",
      level: 3,
      make: (r) => {
        const v = "x";
        const k1 = r.pick([2, 3, 4, 5]);
        const k2 = r.pick([2, 3, 4]);
        const ans = nz(r, -5, 5);
        need(k1 !== k2 && (k2 * ans) % k1 === 0);
        const b = (k2 * ans) / k1;
        const [a1, c1] = [r.pick([1, 2, 3]), nz(r, -4, 4)];
        const [a2, c2] = [r.pick([1, 2]), nz(r, -4, 4)];
        const lead = k1 * a1 - k2 * a2;
        const cons = k1 * c1 - k2 * c2;
        need(lead !== 0 && b !== ans);
        const second = `${term(a2, sq(v))} + kx ${c2 > 0 ? `+ ${c2}` : `- ${-c2}`}`;
        return numeric({
          prompt: `$${k1}(${poly([a1, b, c1], v)}) - ${k2}(${second})$를 간단히 하면 $x$항이 사라져요. 상수 $k$의 값을 구하세요.`,
          answer: ans,
          hints: ["괄호를 풀었을 때 $x$항만 모아 보세요.", `$x$의 계수는 $${k1} \\times ${paren(b)} - ${k2}k$예요. 이 값이 0이 되어야 해요.`],
          explain: `괄호를 풀면 $x$항은 $${term(k1 * b, "x")} - ${k2}kx$예요. $x$항이 사라지려면 $${k1 * b} - ${k2}k = 0$이어야 하니 ${josa(`$k = ${ans}$`, "이에요/예요")}. 이때 식은 ${josa(`$${poly([lead, 0, cons], v)}$`, "이/가")} 돼요.`,
        });
      },
    },
  ],
};
export default set;
