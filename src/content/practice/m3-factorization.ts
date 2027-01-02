import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, linear, need, numeric, pickOne, poly, signed, term, type Rng } from "@/lib/practice";

/** 식 뒤의 조사. 제곱(^{2})으로 끝나는 식은 "…의 제곱"으로 읽으므로 받침이 있는 쪽을 쓴다 */
const J = (tex: string, pair: `${string}/${string}`) => (/\^\{?\d\}?\)*\$$/.test(tex) ? tex + pair.split("/")[0] : josa(tex, pair));
const md = (tex: string) => `$${tex}$`;
const lin = (a: number, b: number, v = "x") => linear([[a, v], [b, ""]]);
/** 문자 두 개의 거듭제곱. 예: vars(2, 1, "x", "y") → "x^{2}y" */
const vars = (i: number, j: number, u: string, w: string) => [[u, i], [w, j]].map(([v, e]) => (e === 0 ? "" : e === 1 ? `${v}` : `${v}^{${e}}`)).join("");
const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));

/** "인수분해한 것인가?"를 묻는 등식 하나 */
function equation(r: Rng): { eq: string; ok: boolean; why: string } {
  const kind = r.int(0, 6);
  const a = r.nonzero(-7, 7);
  const b = r.nonzero(-7, 7);
  need(a !== b && a + b !== 0);
  const quad = poly([1, a + b, a * b]);
  const prod = `(${lin(1, a)})(${lin(1, b)})`;
  const g = r.int(2, 6);
  const mono = `${g}x(${lin(1, a)})`;
  const monoExp = poly([g, g * a, 0]);
  if (kind === 0) return { eq: `${quad} = ${prod}`, ok: true, why: "합으로 된 다항식을 두 일차식의 **곱**으로 나타냈으니 인수분해예요." };
  if (kind === 1) return { eq: `${prod} = ${quad}`, ok: false, why: "곱을 풀어서 합의 꼴로 나타냈어요. 이것은 인수분해의 반대인 **전개**예요." };
  if (kind === 2) return { eq: `${quad} = x(${lin(1, a + b)}) ${signed(a * b)}`, ok: false, why: `오른쪽에 ${josa(`$${signed(a * b)}$`, "이/가")} 따로 남아 있어서 전체가 곱의 꼴이 아니에요. 일부만 묶은 것은 인수분해가 아니에요.` };
  if (kind === 3) return { eq: `${monoExp} = ${mono}`, ok: true, why: `공통인수 $${g}x$로 묶어 전체를 **곱**으로 나타냈으니 인수분해예요.` };
  if (kind === 4) return { eq: `${mono} = ${monoExp}`, ok: false, why: "분배법칙으로 괄호를 풀어 합의 꼴로 나타냈어요. 이것은 **전개**예요." };
  if (kind === 5) {
    const k = Math.abs(a) + 1;
    return { eq: `${poly([1, 0, -k * k])} = (${lin(1, k)})(${lin(1, -k)})`, ok: true, why: "합(차)으로 된 다항식을 두 일차식의 **곱**으로 나타냈으니 인수분해예요." };
  }
  return { eq: `${poly([1, 2 * a, a * a])} = (${lin(1, a)})^{2}`, ok: true, why: `${J(`$(${lin(1, a)})^{2}$`, "은/는")} $(${lin(1, a)})(${lin(1, a)})$, 곧 곱의 꼴이에요. 합을 곱으로 나타냈으니 인수분해예요.` };
}

const set: PracticeSet = {
  conceptId: "m3-factorization",
  templates: [
    {
      id: "common-monomial",
      title: "공통인수로 묶기",
      level: 1,
      make: (r) => {
        const g = r.int(2, 7);
        const p = r.int(1, 5);
        const q = r.nonzero(-7, 7);
        const v = r.pick(["x", "x", "a"]);
        need(gcd(p, q) === 1);
        const expr = poly([g * p, g * q, 0], v);
        const f = (c: number, inner: string) => md(`${term(c, v)}(${inner})`);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 공통인수를 모두 묶어 내어 인수분해하면 어느 것일까요?`,
          correct: f(g, lin(p, q, v)),
          wrong: [f(g, lin(p, g * q, v)), f(g, lin(p, -q, v)), f(g, lin(g * p, q, v)), f(1, lin(g * p, q, v)), f(g, lin(p + 1, q, v))],
          hints: ["계수의 최대공약수와, 두 항에 공통으로 들어 있는 문자를 찾아요.", `각 항을 공통인수 $${g}${v}$로 나눈 몫이 괄호 안에 남아요.`],
          explain: `두 항의 공통인수는 $${g}${v}$예요. $${term(g * p, `${v}^{2}`)} \\div ${g}${v} = ${term(p, v)}$, $${term(g * q, v)} \\div ${g}${v} = ${q}$이므로 ${josa(`$${expr} = ${g}${v}(${lin(p, q, v)})$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "not-a-factor",
      title: "인수 찾기",
      level: 1,
      make: (r) => {
        const g = r.int(2, 7);
        const c = r.nonzero(-9, 9);
        const v = r.pick(["x", "a"]);
        const chunk = lin(1, c, v);
        const expr = `${g}${v}(${chunk})`;
        const factors = r.sample([`${g}`, v, `${g}${v}`, chunk, `${v}(${chunk})`, `${g}(${chunk})`], 3);
        const non = r.pick([`${v}^{2}`, lin(g, c, v), lin(1, -c, v), ...(g !== c ? [lin(1, g, v)] : []), `${v}^{2} ${signed(c)}`]);
        return choice(r, {
          prompt: `다음 중 $${expr}$의 인수가 **아닌** 것은 어느 것일까요?`,
          correct: md(non),
          wrong: factors.map(md),
          hints: ["곱을 이루는 각각의 식이 인수예요.", `${josa(md(expr), "은/는")} $${g}$, $${v}$, $${chunk}$의 곱이에요. 이들끼리 곱한 것도 인수예요.`],
          explain: `${josa(md(expr), "은/는")} ${josa(`$${g} \\times ${v} \\times (${chunk})$`, "이에요/예요")}. ${factors.map(md).join(", ")} — 이 셋은 그 가운데 하나이거나 몇 개를 곱한 것이라 모두 인수예요. 하지만 ${J(md(non), "은/는")} 이렇게 만들 수 없어서 인수가 아니에요.`,
        });
      },
    },
    {
      id: "is-it-factoring",
      title: "인수분해인지 가려내기",
      level: 1,
      make: (r) => {
        const e = equation(r);
        return pickOne({
          prompt: `다음 등식에서 왼쪽 식을 오른쪽 식으로 고친 것은 인수분해일까요?\n\n$${e.eq}$`,
          choices: ["인수분해예요", "인수분해가 아니에요"],
          correct: e.ok ? "인수분해예요" : "인수분해가 아니에요",
          hints: ["인수분해는 다항식을 두 개 이상의 다항식의 **곱**으로 나타내는 것이에요.", "오른쪽 식 전체가 곱의 꼴인지 살펴봐요."],
          explain: e.why,
        });
      },
    },
    {
      id: "two-variables",
      title: "문자가 두 개인 식 묶기",
      level: 2,
      make: (r) => {
        const [u, w] = r.pick([["x", "y"], ["a", "b"]]);
        const g = r.int(2, 6);
        const p = r.int(1, 5);
        const q = r.nonzero(-5, 5);
        const [i1, j1, i2, j2] = [r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3)];
        need(gcd(p, q) === 1 && (i1 !== i2 || j1 !== j2) && i1 >= i2 && i1 + j1 <= 4 && i2 + j2 <= 4);
        const [mi, mj] = [Math.min(i1, i2), Math.min(j1, j2)];
        const common = `${g}${vars(mi, mj, u, w)}`;
        const expr = linear([[g * p, vars(i1, j1, u, w)], [g * q, vars(i2, j2, u, w)]]);
        const inner = (cp: number, cq: number, reduceExp = true) =>
          linear([[cp, reduceExp ? vars(i1 - mi, j1 - mj, u, w) : vars(i1, j1, u, w)], [cq, reduceExp ? vars(i2 - mi, j2 - mj, u, w) : vars(i2, j2, u, w)]]);
        const f = (c: string, inn: string) => md(`${c}(${inn})`);
        return choice(r, {
          prompt: `${J(md(expr), "을/를")} 공통인수를 모두 묶어 내어 인수분해하면 어느 것일까요?`,
          correct: f(common, inner(p, q)),
          wrong: [f(common, inner(p, -q)), f(common, inner(g * p, q)), f(common, inner(p, q, false)), f(`${g}`, inner(p, q)), f(common, inner(p, g * q))],
          hints: ["계수는 최대공약수를, 문자는 두 항에 모두 들어 있는 것을 차수가 낮은 쪽으로 골라요.", `공통인수는 ${J(md(common), "이에요/예요")}. 각 항을 이것으로 나눈 몫을 괄호 안에 써요.`],
          explain: `계수 $${g * p}$, $${Math.abs(g * q)}$의 최대공약수는 $${g}$, 공통인 문자는 ${J(md(vars(mi, mj, u, w)), "이라서/라서")} 공통인수는 ${J(md(common), "이에요/예요")}. 각 항을 나누면 ${J(`$${expr} = ${common}(${inner(p, q)})$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "three-terms",
      title: "세 항을 공통인수로 묶기",
      level: 2,
      make: (r) => {
        const g = r.int(2, 6);
        const p = r.int(1, 3);
        const q = r.nonzero(-5, 5);
        const c = r.pick([1, -1, 1, -1, 2, -2, 3, -3]);
        const disc = q * q - 4 * p * c;
        need(gcd(gcd(p, q), c) === 1 && !isSquare(disc));
        const expr = poly([g * p, g * q, g * c, 0]);
        const f = (head: string, inner: number[]) => md(`${head}(${poly(inner)})`);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 공통인수를 모두 묶어 내어 인수분해하면 어느 것일까요?`,
          correct: f(`${g}x`, [p, q, c]),
          wrong: [f(`${g}x`, [p, q, 0]), f(`${g}x`, [p, q, g * c]), f(`${g}x`, [p, -q, c]), f(`${g}x^{2}`, [p, q, c]), f("x", [g * p, q, c])],
          hints: ["세 항에 모두 들어 있는 수와 문자를 찾아요.", `마지막 항 $${term(g * c, "x")}$를 공통인수로 나눈 몫도 괄호 안에 남아요.`],
          explain: `세 항의 공통인수는 $${g}x$예요. 각 항을 $${g}x$로 나누면 $${poly([p, 0, 0])}$, $${term(q, "x")}$, ${josa(md(`${c}`), "이/가")} 남아요. 그래서 ${josa(`$${expr} = ${g}x(${poly([p, q, c])})$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "number-calculation",
      title: "인수분해로 수 계산하기",
      level: 2,
      make: (r) => {
        const k = r.int(12, 98);
        need(k % 10 !== 0);
        if (r.bool(0.6)) {
          const total = r.pick([100, 100, 100, 50, 200]);
          const a = r.int(11, total - 11);
          const b = total - a;
          need(a !== b && a % 10 !== 0);
          const expr = r.bool() ? `${k} \\times ${a} + ${k} \\times ${b}` : `${a} \\times ${k} + ${b} \\times ${k}`;
          return numeric({
            prompt: `인수분해를 이용해 ${josa(md(expr), "을/를")} 계산해 보세요.`,
            answer: k * total,
            hints: [`두 곱에 공통으로 들어 있는 ${josa(`$${k}$`, "으로/로")} 묶어요.`, `괄호 안은 ${josa(`$${a} + ${b}$`, "이에요/예요")}.`],
            explain: `공통인수 ${josa(`$${k}$`, "으로/로")} 묶으면 ${josa(`$${k} \\times (${a} + ${b}) = ${k} \\times ${total} = ${k * total}$`, "이에요/예요")}.`,
          });
        }
        const diff = r.pick([10, 100, 100]);
        const b = r.int(11, 89);
        const a = b + diff;
        return numeric({
          prompt: `인수분해를 이용해 ${josa(`$${k} \\times ${a} - ${k} \\times ${b}$`, "을/를")} 계산해 보세요.`,
          answer: k * diff,
          hints: [`두 곱에 공통으로 들어 있는 ${josa(`$${k}$`, "으로/로")} 묶어요.`, `괄호 안은 ${josa(`$${a} - ${b}$`, "이에요/예요")}.`],
          explain: `공통인수 ${josa(`$${k}$`, "으로/로")} 묶으면 ${josa(`$${k} \\times (${a} - ${b}) = ${k} \\times ${diff} = ${k * diff}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "common-chunk",
      title: "덩어리 공통인수",
      level: 2,
      make: (r) => {
        const c = r.nonzero(-9, 9);
        const k = r.int(2, 9);
        const plus = r.bool();
        const op = plus ? "+" : "-";
        const flip = plus ? "-" : "+";
        if (r.bool()) {
          const chunk = lin(1, c, "x");
          const expr = `a(${chunk}) ${op} ${k}(${chunk})`;
          return choice(r, {
            prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
            correct: md(`(${chunk})(a ${op} ${k})`),
            wrong: [md(`(${chunk})(a ${flip} ${k})`), md(`(${chunk})^{2}(a ${op} ${k})`), md(`${k}a(${chunk})`), md(`(${lin(1, -c, "x")})(a ${op} ${k})`)],
            hints: [`두 항에 똑같이 들어 있는 덩어리 ${josa(md(chunk), "을/를")} 찾아요.`, `${josa(md(chunk), "을/를")} 한 글자 $A$로 바꾸면 $aA ${op} ${k}A$예요.`],
            explain: `${josa(md(chunk), "을/를")} $A$로 바꾸면 ${josa(`$aA ${op} ${k}A = A(a ${op} ${k})$`, "이에요/예요")}. $A$를 되돌리면 ${josa(md(`(${chunk})(a ${op} ${k})`), "이에요/예요")}.`,
          });
        }
        const chunk = lin(1, c, "a");
        const expr = `(${chunk})x ${op} (${chunk})y`;
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(`(${chunk})(x ${op} y)`),
          wrong: [md(`(${chunk})(x ${flip} y)`), md(`(${chunk})^{2}(x ${op} y)`), md(`(${chunk})xy`), md(`(${lin(1, -c, "a")})(x ${op} y)`)],
          hints: [`두 항에 똑같이 들어 있는 덩어리 ${josa(md(chunk), "을/를")} 찾아요.`, `${josa(md(chunk), "을/를")} 한 글자 $A$로 바꾸면 $Ax ${op} Ay$예요.`],
          explain: `${josa(md(chunk), "을/를")} $A$로 바꾸면 $Ax ${op} Ay = A(x ${op} y)$예요. $A$를 되돌리면 ${josa(md(`(${chunk})(x ${op} y)`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sign-chunk",
      title: "부호를 바꿔 덩어리 찾기",
      level: 3,
      make: (r) => {
        const [o, v] = r.pick([["a", "b"], ["x", "y"], ["a", "x"]]);
        const c = r.int(1, 9);
        const k = r.int(2, 9);
        const plus = r.bool();
        const op = plus ? "+" : "-";
        const res = plus ? "-" : "+";
        const A = `${v} - ${c}`;
        const B = `${c} - ${v}`;
        const expr = `${o}(${A}) ${op} ${k}(${B})`;
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(`(${A})(${o} ${res} ${k})`),
          wrong: [md(`(${A})(${o} ${op} ${k})`), md(`(${B})(${o} ${res} ${k})`), md(`(${B})(${o} ${op} ${k})`), md(`(${A})(${k} - ${o})`)],
          hints: [`${josa(md(B), "을/를")} ${josa(md(A), "을/를")} 써서 나타내 봐요.`, `${josa(`$${B} = -(${A})$`, "이에요/예요")}.`],
          explain: `$${B} = -(${A})$이라 ${josa(`$${op}${k}(${B}) = ${res}${k}(${A})$`, "이에요/예요")}. 그래서 ${josa(`$${o}(${A}) ${res} ${k}(${A}) = (${A})(${o} ${res} ${k})$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rectangle-perimeter",
      title: "넓이에서 둘레 구하기",
      level: 3,
      make: (r) => {
        const g = r.int(2, 6);
        const p = r.int(1, 4);
        const q = r.int(1, 7);
        need(gcd(p, q) === 1);
        const area = poly([g * p, g * q, 0]);
        const P = (c: number[]) => md(poly(c));
        return choice(r, {
          prompt: `넓이가 $${area}$이고 가로의 길이가 $${g}x$인 직사각형이 있어요. 이 직사각형의 둘레의 길이를 나타낸 식은 어느 것일까요?`,
          correct: P([2 * (g + p), 2 * q]),
          wrong: [P([g + p, q]), P([p, q]), P([2 * p, 2 * q]), P([2 * (g + p), q]), P([2 * g + p, q])],
          hints: ["넓이는 (가로) × (세로)예요. 넓이를 가로로 묶어 내면 세로가 보여요.", "둘레는 (가로 + 세로) × 2예요."],
          explain: `$${area} = ${g}x(${lin(p, q)})$이므로 세로는 ${josa(md(lin(p, q)), "이에요/예요")}. 둘레는 ${josa(`$2 \\times \\{${g}x + (${lin(p, q)})\\} = 2(${lin(g + p, q)}) = ${poly([2 * (g + p), 2 * q])}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
