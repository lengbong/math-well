import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, linear, need, numeric, paren, poly, signed } from "@/lib/practice";

/** 식 뒤의 조사. 제곱(^{2})으로 끝나는 식은 "…의 제곱"으로 읽으므로 받침이 있는 쪽을 쓴다 */
const J = (tex: string, pair: `${string}/${string}`) => (/\^\{?\d\}?\)*\$$/.test(tex) ? tex + pair.split("/")[0] : josa(tex, pair));
/** 일차식 ax + b */
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const md = (tex: string) => `$${tex}$`;

const set: PracticeSet = {
  conceptId: "m3-polynomial-multiplication",
  templates: [
    {
      id: "square-of-binomial",
      title: "(x ± a)² 전개하기",
      level: 1,
      make: (r) => {
        const a = r.pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]);
        const v = r.pick(["x", "x", "y"]);
        const P = (c: number[]) => md(poly(c, v));
        const expr = `(${linear([[1, v], [a, ""]])})^{2}`;
        return choice(r, {
          prompt: `${J(md(expr), "을/를")} 전개하면 어느 것일까요?`,
          correct: P([1, 2 * a, a * a]),
          wrong: [P([1, 0, a * a]), P([1, a, a * a]), P([1, -2 * a, a * a]), P([1, 2 * a, -a * a]), P([1, 2 * a, 2 * Math.abs(a)])],
          hints: ["$(a + b)^{2} = a^{2} + 2ab + b^{2}$, $(a - b)^{2} = a^{2} - 2ab + b^{2}$이에요.", "가운데 항(두 수의 곱의 2배)을 빼먹지 않도록 해요."],
          explain: `가운데 항은 $2 \\times ${v} \\times ${paren(a)} = ${poly([2 * a, 0], v)}$, 끝 항은 ${josa(`$${paren(a)}^{2} = ${a * a}$`, "이에요/예요")}. 그래서 ${josa(`$${expr} = ${poly([1, 2 * a, a * a], v)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-times-difference",
      title: "합과 차의 곱",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3, 4, 5]);
        const b = r.int(1, 9);
        need(gcd(a, b) === 1 && !(a === 1 && b === 1));
        const expr = r.bool() ? `(${lin(a, b)})(${lin(a, -b)})` : `(${lin(a, -b)})(${lin(a, b)})`;
        const P = (c: number[]) => md(poly(c));
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 전개하면 어느 것일까요?`,
          correct: P([a * a, 0, -b * b]),
          wrong: [P([a * a, 0, b * b]), P([a * a, -2 * a * b, b * b]), P([a * a, -2 * a * b, -b * b]), P([a, 0, -b * b]), P([a * a, 0, -2 * b])],
          hints: ["$(a + b)(a - b) = a^{2} - b^{2}$이에요.", "가운데 두 항은 크기가 같고 부호가 반대라서 지워져요."],
          explain: `합과 차의 곱은 제곱의 차예요. ${josa(`$${expr} = ${a === 1 ? "x" : `(${a}x)`}^{2} - ${b}^{2} = ${poly([a * a, 0, -b * b])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "x-plus-a-x-plus-b",
      title: "(x + a)(x + b) 전개하기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const b = r.nonzero(-9, 9);
        need(a !== b && a + b !== 0);
        const expr = `(${lin(1, a)})(${lin(1, b)})`;
        const P = (c: number[]) => md(poly(c));
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 전개하면 어느 것일까요?`,
          correct: P([1, a + b, a * b]),
          wrong: [P([1, a * b, a + b]), P([1, a + b, -a * b]), P([1, -(a + b), a * b]), P([1, a - b, a * b]), P([1, 0, a * b])],
          hints: ["$(x + a)(x + b) = x^{2} + (a + b)x + ab$예요.", "$x$의 계수는 두 상수항의 합, 상수항은 두 상수항의 곱이에요."],
          explain: `$x$의 계수는 $${paren(a)} + ${paren(b)} = ${a + b}$, 상수항은 ${josa(`$${paren(a)} \\times ${paren(b)} = ${a * b}$`, "이에요/예요")}. 그래서 ${josa(`$${expr} = ${poly([1, a + b, a * b])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "coefficient-of-x",
      title: "(ax + b)(cx + d)에서 x의 계수",
      level: 2,
      make: (r) => {
        const a = r.int(2, 5);
        const c = r.int(1, 4);
        const b = r.nonzero(-7, 7);
        const d = r.nonzero(-7, 7);
        const ans = a * d + b * c;
        need(ans !== 0);
        const expr = `(${lin(a, b)})(${lin(c, d)})`;
        return numeric({
          prompt: `${josa(md(expr), "을/를")} 전개했을 때 $x$의 계수를 구해 보세요.`,
          answer: ans,
          hints: ["$x$ 항은 (앞 × 뒤)와 (뒤 × 앞), 두 군데에서 생겨요.", `${josa(`$${poly([a, 0])} \\times ${paren(d)}$`, "과/와")} $${paren(b)} \\times ${poly([c, 0])}$를 더해요.`],
          explain: `$x$ 항은 $${poly([a, 0])} \\times ${paren(d)} = ${poly([a * d, 0])}$와 $${paren(b)} \\times ${poly([c, 0])} = ${poly([b * c, 0])}$예요. 더하면 $${poly([ans, 0])}$이니 $x$의 계수는 ${josa(`$${ans}$`, "이에요/예요")}. 전개식은 ${J(`$${poly([a * c, ans, b * d])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "square-general",
      title: "(ax ± b)² 전개하기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.nonzero(-7, 7);
        need(gcd(a, b) === 1);
        const expr = `(${lin(a, b)})^{2}`;
        const P = (c: number[]) => md(poly(c));
        return choice(r, {
          prompt: `${J(md(expr), "을/를")} 전개하면 어느 것일까요?`,
          correct: P([a * a, 2 * a * b, b * b]),
          wrong: [P([a * a, 0, b * b]), P([a, 2 * a * b, b * b]), P([a * a, a * b, b * b]), P([a * a, -2 * a * b, b * b]), P([a * a, 2 * b, b * b])],
          hints: [`$${a}x$를 한 덩어리로 보고 공식을 써요.`, `첫 항은 $(${a}x)^{2}$이라 계수도 제곱해요.`],
          explain: `첫 항은 $(${a}x)^{2} = ${poly([a * a, 0, 0])}$, 가운데 항은 $2 \\times ${a}x \\times ${paren(b)} = ${poly([2 * a * b, 0])}$, 끝 항은 ${josa(`$${paren(b)}^{2} = ${b * b}$`, "이에요/예요")}. 그래서 ${josa(`$${expr} = ${poly([a * a, 2 * a * b, b * b])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-constants",
      title: "전개식에서 상수 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-8, 8);
        const t = r.nonzero(-8, 8);
        need(a !== t && a + 2 * t !== 0 && Math.abs(a) !== 1 && Math.abs(t) !== 1);
        const q = a * t;
        return numeric({
          prompt: `$(${lin(1, a)})(x + A) = x^{2} + Bx ${signed(q)}$일 때, 수 $A$, $B$에 대하여 $A + B$의 값을 구해 보세요.`,
          answer: a + 2 * t,
          hints: ["왼쪽을 전개하면 상수항은 두 상수항의 곱이에요. 먼저 $A$를 구해요.", "$x$의 계수 $B$는 두 상수항의 합이에요."],
          explain: `상수항을 비교하면 $${paren(a)} \\times A = ${q}$이니 ${josa(`$A = ${t}$`, "이에요/예요")}. $x$의 계수는 ${josa(`$B = ${paren(a)} + ${paren(t)} = ${a + t}$`, "이에요/예요")}. 그래서 ${josa(`$A + B = ${a + 2 * t}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "number-calculation",
      title: "곱셈 공식으로 수 계산하기",
      level: 2,
      make: (r) => {
        const h = r.pick([30, 40, 50, 60, 70, 80, 90, 100, 200, 300]);
        const d = r.int(1, 4);
        const kind = r.pick(["diff", "plus", "minus"] as const);
        if (kind === "diff") {
          const [x, y] = r.bool() ? [h + d, h - d] : [h - d, h + d];
          return numeric({
            prompt: `곱셈 공식을 이용해 ${josa(`$${x} \\times ${y}$`, "을/를")} 계산해 보세요.`,
            answer: h * h - d * d,
            hints: [`두 수를 $${h} + ${d}$, ${josa(`$${h} - ${d}$`, "으로/로")} 나타내요.`, "$(a + b)(a - b) = a^{2} - b^{2}$을 써요."],
            explain: `${josa(`$${x} \\times ${y} = (${h} ${x > y ? "+" : "-"} ${d})(${h} ${x > y ? "-" : "+"} ${d}) = ${h}^{2} - ${d}^{2} = ${h * h} - ${d * d} = ${h * h - d * d}$`, "이에요/예요")}.`,
          });
        }
        const s = kind === "plus" ? 1 : -1;
        const x = h + s * d;
        const op = s > 0 ? "+" : "-";
        const ans = x * x;
        return numeric({
          prompt: `곱셈 공식을 이용해 $${x}^{2}$을 계산해 보세요.`,
          answer: ans,
          hints: [`${josa(`$${x} = ${h} ${op} ${d}$`, "으로/로")} 나타내요.`, `$(a ${op} b)^{2} = a^{2} ${op} 2ab + b^{2}$을 써요.`],
          explain: `${josa(`$${x}^{2} = (${h} ${op} ${d})^{2} = ${h}^{2} ${op} 2 \\times ${h} \\times ${d} + ${d}^{2} = ${h * h} ${op} ${2 * h * d} + ${d * d} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-and-product",
      title: "합과 곱으로 제곱의 합 구하기",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-5, 9);
        const b = r.nonzero(-5, 9);
        need(a > b && a + b !== 0);
        const [s, p, d] = [a + b, a * b, a - b];
        const kind = r.int(0, 2);
        if (kind === 0) {
          return numeric({
            prompt: `$a + b = ${s}$, $ab = ${p}$일 때 $a^{2} + b^{2}$의 값을 구해 보세요.`,
            answer: s * s - 2 * p,
            hints: ["$(a + b)^{2} = a^{2} + 2ab + b^{2}$에서 시작해요.", "$a^{2} + b^{2} = (a + b)^{2} - 2ab$예요."],
            explain: `$(a + b)^{2} = a^{2} + 2ab + b^{2}$이므로 ${josa(`$a^{2} + b^{2} = (a + b)^{2} - 2ab = ${paren(s)}^{2} - 2 \\times ${paren(p)} = ${s * s - 2 * p}$`, "이에요/예요")}.`,
          });
        }
        if (kind === 1) {
          return numeric({
            prompt: `$a - b = ${d}$, $ab = ${p}$일 때 $a^{2} + b^{2}$의 값을 구해 보세요.`,
            answer: d * d + 2 * p,
            hints: ["$(a - b)^{2} = a^{2} - 2ab + b^{2}$에서 시작해요.", "$a^{2} + b^{2} = (a - b)^{2} + 2ab$예요."],
            explain: `$(a - b)^{2} = a^{2} - 2ab + b^{2}$이므로 ${josa(`$a^{2} + b^{2} = (a - b)^{2} + 2ab = ${d}^{2} + 2 \\times ${paren(p)} = ${d * d + 2 * p}$`, "이에요/예요")}.`,
          });
        }
        return numeric({
          prompt: `$a + b = ${s}$, $ab = ${p}$일 때 $(a - b)^{2}$의 값을 구해 보세요.`,
          answer: d * d,
          hints: ["$(a + b)^{2}$과 $(a - b)^{2}$을 각각 전개해 비교해요.", "$(a - b)^{2} = (a + b)^{2} - 4ab$예요."],
          explain: `$(a + b)^{2} = a^{2} + 2ab + b^{2}$, $(a - b)^{2} = a^{2} - 2ab + b^{2}$이라 두 식은 $4ab$만큼 달라요. ${josa(`$(a - b)^{2} = (a + b)^{2} - 4ab = ${paren(s)}^{2} - 4 \\times ${paren(p)} = ${d * d}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "expand-and-combine",
      title: "전개한 뒤 정리하기",
      level: 3,
      make: (r) => {
        const P = (c: number[]) => md(poly(c));
        if (r.bool()) {
          const a = r.nonzero(-7, 7);
          const b = r.int(1, 7);
          const expr = `(${lin(1, a)})^{2} - (${lin(1, b)})(${lin(1, -b)})`;
          return choice(r, {
            prompt: `${josa(md(expr), "을/를")} 간단히 하면 어느 것일까요?`,
            correct: P([2 * a, a * a + b * b]),
            wrong: [P([2 * a, a * a - b * b]), P([-2 * a, a * a + b * b]), P([0, a * a + b * b]), P([a, a * a + b * b]), P([0, a * a - b * b])],
            hints: ["두 곱을 각각 공식으로 전개해요.", "뒤의 전개식은 괄호로 묶어서 빼요. 괄호 안의 부호가 모두 바뀌어요."],
            explain: `$(${lin(1, a)})^{2} = ${poly([1, 2 * a, a * a])}$이고, ${J(`$(${lin(1, b)})(${lin(1, -b)}) = ${poly([1, 0, -b * b])}$`, "이에요/예요")}. 빼면 ${josa(`$(${poly([1, 2 * a, a * a])}) - (${poly([1, 0, -b * b])}) = ${poly([2 * a, a * a + b * b])}$`, "이에요/예요")}.`,
          });
        }
        const a = r.nonzero(-7, 7);
        const b = r.nonzero(-7, 7);
        const c = r.nonzero(-6, 6);
        need(a !== b && a + b !== 0 && a + b - 2 * c !== 0 && a * b - c * c !== 0 && c !== a && c !== b);
        const expr = `(${lin(1, a)})(${lin(1, b)}) - (${lin(1, c)})^{2}`;
        return choice(r, {
          prompt: `${J(md(expr), "을/를")} 간단히 하면 어느 것일까요?`,
          correct: P([a + b - 2 * c, a * b - c * c]),
          wrong: [P([a + b - 2 * c, a * b + c * c]), P([a + b + 2 * c, a * b - c * c]), P([a + b, a * b - c * c]), P([a + b - c, a * b - c * c]), P([a + b + 2 * c, a * b + c * c])],
          hints: ["두 곱을 각각 공식으로 전개해요.", "뒤의 전개식은 괄호로 묶어서 빼요. 괄호 안의 부호가 모두 바뀌어요."],
          explain: `$(${lin(1, a)})(${lin(1, b)}) = ${poly([1, a + b, a * b])}$이고, ${josa(`$(${lin(1, c)})^{2} = ${poly([1, 2 * c, c * c])}$`, "이에요/예요")}. 빼면 ${josa(`$(${poly([1, a + b, a * b])}) - (${poly([1, 2 * c, c * c])}) = ${poly([a + b - 2 * c, a * b - c * c])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "chain",
      title: "공식을 이어 쓰기",
      level: 3,
      make: (r) => {
        const p = r.pick([1, 1, 2, 3]);
        const q = r.int(1, 5);
        need(gcd(p, q) === 1);
        const [f1, f2] = r.bool() ? [lin(p, q), lin(p, -q)] : [lin(p, -q), lin(p, q)];
        const third = poly([p * p, 0, q * q]);
        const expr = r.bool() ? `(${f1})(${f2})(${third})` : `(${third})(${f1})(${f2})`;
        const [p2, q2, p4, q4] = [p * p, q * q, p ** 4, q ** 4];
        const P = (c: number[]) => md(poly(c));
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 전개하면 어느 것일까요?`,
          correct: P([p4, 0, 0, 0, -q4]),
          wrong: [P([p4, 0, 0, 0, q4]), P([p4, 0, -2 * p2 * q2, 0, q4]), P([p4, 0, 2 * p2 * q2, 0, q4]), P([p4, 0, 0, 0, -q2]), P([p2, 0, 0, 0, -q4]), P([p4, 0, 0, 0, -2 * q2])],
          hints: ["먼저 합과 차의 곱인 두 일차식부터 곱해요.", `그 결과와 $${third}$도 다시 합과 차의 곱이에요.`],
          explain: `${josa(`$(${f1})(${f2}) = ${poly([p2, 0, -q2])}$`, "이에요/예요")}. 다시 합과 차의 곱이라 ${josa(`$(${poly([p2, 0, -q2])})(${third}) = ${p === 1 ? "(x^{2})" : `(${p2}x^{2})`}^{2} - ${q2}^{2} = ${poly([p4, 0, 0, 0, -q4])}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
