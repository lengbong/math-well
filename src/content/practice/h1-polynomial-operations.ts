import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, poly, signed, term, type Rng } from "@/lib/practice";

/** 다항식의 곱(계수는 높은 차수부터) */
const mul = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
/** 다항식의 합(차수가 달라도 됨) */
const add = (a: number[], b: number[]) => {
  const n = Math.max(a.length, b.length);
  const pa = [...Array(n - a.length).fill(0), ...a];
  const pb = [...Array(n - b.length).fill(0), ...b];
  return pa.map((x, i) => x + pb[i]);
};
const neg = (a: number[]) => a.map((x) => -x);
const xpow = (e: number) => (e === 0 ? "" : e === 1 ? "x" : `x^{${e}}`);
const coefs = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.nonzero(lo, hi));

const set: PracticeSet = {
  conceptId: "h1-polynomial-operations",
  templates: [
    {
      id: "degree-lead",
      title: "차수와 최고차항의 계수",
      level: 1,
      make: (r) => {
        const deg = r.pick([3, 4, 5]);
        const exps = [deg, ...r.sample([...Array(deg).keys()], 3)];
        const terms = r.shuffle(exps.map((e) => ({ e, c: r.nonzero(-9, 9) })));
        const lead = terms.find((t) => t.e === deg)!.c;
        const first = terms[0];
        need(first.e !== deg && first.c !== lead && Math.abs(lead) !== 1);
        const expr = linear(terms.map((t) => [t.c, xpow(t.e)] as [number, string]));
        const opt = (d: number, c: number) => `${d}, $${num(c)}$`;
        return choice(r, {
          prompt: `다항식 $${expr}$의 차수와 최고차항의 계수를 차례로 쓴 것은?`,
          correct: opt(deg, lead),
          wrong: [opt(first.e, first.c), opt(deg, first.c), opt(first.e, lead), opt(deg, -lead), opt(terms.length, lead)],
          hints: ["맨 앞에 쓰인 항이 아니라, $x$의 지수가 가장 큰 항을 찾아요.", "그 항의 지수가 차수, 앞에 곱해진 수가 계수예요."],
          explain: `지수가 가장 큰 항은 ${josa(`$${term(lead, xpow(deg))}$`, "이에요/예요")}. 그래서 차수는 ${deg}, 최고차항의 계수는 ${josa(`$${num(lead)}$`, "이에요/예요")}. 내림차순으로 정리하면 $${poly(
            Array.from({ length: deg + 1 }, (_, i) => terms.find((t) => t.e === deg - i)?.c ?? 0),
          )}$, 이렇게 쓸 수 있어요.`,
        });
      },
    },
    {
      id: "subtract",
      title: "다항식의 뺄셈",
      level: 1,
      make: (r) => {
        const a = coefs(r, 3, -6, 6);
        const b = coefs(r, 3, -6, 6);
        const d = add(a, neg(b));
        need(d[0] !== 0 && d.filter((x) => x !== 0).length >= 2);
        return choice(r, {
          prompt: `$(${poly(a)}) - (${poly(b)})$를 간단히 하면?`,
          correct: `$${poly(d)}$`,
          wrong: [
            `$${poly([a[0] - b[0], a[1] + b[1], a[2] + b[2]])}$`,
            `$${poly(add(a, b))}$`,
            `$${poly([a[0] - b[0], a[1] - b[1], a[2] + b[2]])}$`,
            `$${poly([a[0] - b[0], a[1] + b[1], a[2] - b[2]])}$`,
            `$${poly([a[0] + b[0], a[1] - b[1], a[2] - b[2]])}$`,
          ],
          hints: ["빼는 식의 모든 항의 부호를 바꿔서 더해요.", "같은 차수의 항끼리 모아요."],
          explain: `빼는 식의 부호를 모두 바꾸면 $(${poly(a)}) + (${poly(neg(b))})$. 같은 차수끼리 모으면 ${josa(`$${poly(d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "expand-coef",
      title: "전개식의 계수",
      level: 1,
      make: (r) => {
        const [a, b, c] = coefs(r, 3, -5, 5);
        const askSq = r.bool();
        const ans = askSq ? a + c : a * c + b;
        need(ans !== 0);
        const f = poly([1, a, b]);
        const g = poly([1, c]);
        return numeric({
          prompt: `${josa(`$(${f})(${g})$`, "을/를")} 전개했을 때 ${askSq ? "$x^2$" : "$x$"}의 계수를 구하세요.`,
          answer: ans,
          hints: [
            askSq ? "곱해서 $x^2$이 되는 짝만 골라요. $x^2 \\times (\\text{상수})$와 $x \\times x$ 꼴이에요." : "곱해서 $x$가 되는 짝만 골라요. $x \\times (\\text{상수})$와 $(\\text{상수}) \\times x$ 꼴이에요.",
            "전부 전개하지 않아도 돼요.",
          ],
          explain: askSq
            ? `$x^2$이 나오는 곱은 $x^{2} \\times ${paren(c)}$, $${term(a, "x")} \\times x$예요. 계수는 ${josa(`$${num(c)} ${signed(a)} = ${num(ans)}$`, "이에요/예요")}.`
            : `$x$가 나오는 곱은 $${term(a, "x")} \\times ${paren(c)}$, $${paren(b)} \\times x$예요. 계수는 ${josa(`$${num(a * c)} ${signed(b)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-variables",
      title: "한 문자에 대해 정리하기",
      level: 2,
      make: (r) => {
        const [p, q, s, t, u] = coefs(r, 5, -6, 6);
        const terms = r.shuffle<[number, string]>([
          [1, "x^{2}"],
          [p, "xy"],
          [q, "x"],
          [s, "y^{2}"],
          [t, "y"],
          [u, ""],
        ]);
        need(terms[0][1] !== "x^{2}" && p !== q && Math.abs(p) !== 1);
        const askCoef = r.bool();
        const coef = linear([[p, "y"], [q, ""]]);
        const rest = linear([[s, "y^{2}"], [t, "y"], [u, ""]]);
        const sorted = `x^{2} + (${coef})x ${s > 0 ? "+ " : ""}${rest.replace(/^-/, "- ")}`;
        return choice(r, {
          prompt: `다항식 ${josa(`$${linear(terms)}$`, "을/를")} $x$에 대하여 내림차순으로 정리할 때, ${askCoef ? "$x$의 계수는?" : "$x$가 없는 항을 모두 모은 것(상수항)은?"}`,
          correct: `$${askCoef ? coef : rest}$`,
          wrong: askCoef
            ? [`$${num(q)}$`, `$${term(p, "y")}$`, `$${num(p + q)}$`, `$${linear([[q, "y"], [p, ""]])}$`, `$${linear([[p, "y"], [-q, ""]])}$`]
            : [`$${num(u)}$`, `$${linear([[t, "y"], [u, ""]])}$`, `$${linear([[s, "y^{2}"], [u, ""]])}$`, `$${linear([[s, "y^{2}"], [t, "y"]])}$`, `$${linear([[q, "x"], [u, ""]])}$`],
          hints: ["$x$에 대하여 정리할 때 $y$는 수처럼 다뤄요.", askCoef ? "$x$가 한 번 곱해진 항을 모두 모아 $x$로 묶어요." : "$x$가 들어 있지 않은 항은 $y$가 있어도 모두 상수항이에요."],
          explain: `$x$에 대하여 정리하면 ${josa(`$${sorted}$`, "이에요/예요")}. ${
            askCoef ? `$${term(p, "xy")}$와 $${term(q, "x")}$를 $x$로 묶으면 계수는 ${josa(`$${coef}$`, "이에요/예요")}.` : `$x$가 없는 항을 모두 모으면 ${josa(`$${rest}$`, "이에요/예요")}.`
          }`,
        });
      },
    },
    {
      id: "long-division",
      title: "일차식으로 나눈 몫과 나머지",
      level: 2,
      make: (r) => {
        const q = [r.pick([1, 1, 2, 3]), r.nonzero(-4, 4), r.nonzero(-4, 4)];
        const k = r.nonzero(-3, 3);
        const rem = r.nonzero(-9, 9);
        const f = add(mul(q, [1, -k]), [rem]);
        // 나누는 식의 부호를 거꾸로 본 실수: x + k로 나눈 결과
        const q2 = [f[0], f[1] - k * f[0]];
        q2.push(f[2] - k * q2[1]);
        const rem2 = f[3] - k * q2[2];
        const opt = (qq: number[], rr: number) => `몫 $${poly(qq)}$, 나머지 $${num(rr)}$`;
        return choice(r, {
          prompt: `$(${poly(f)}) \\div (${poly([1, -k])})$의 몫과 나머지는?`,
          correct: opt(q, rem),
          wrong: [opt(q2, rem2), opt(q, -rem), opt([q[0], -q[1], q[2]], rem), opt([q[0], q[1], q[2] + 1], rem), opt([q[0], q[1], -q[2]], -rem)],
          hints: [`최고차항부터 차례로 지워요. 먼저 $${term(f[0], "x^{3}")}$을 만들려면 몫의 첫 항은 $${term(q[0], "x^{2}")}$이에요.`, "끝나면 (나누는 식) × (몫) + (나머지)로 검산해요."],
          explain: `세로셈으로 나누면 몫은 $${poly(q)}$, 나머지는 ${josa(`$${num(rem)}$`, "이에요/예요")}. 검산하면 $(${poly([1, -k])})(${poly(q)}) ${signed(rem)} = ${poly(f)}$. 처음 식과 같아요.`,
        });
      },
    },
    {
      id: "expand-find-constant",
      title: "계수로 상수 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-6, 6);
        const c = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const m = a * c + b;
        need(m !== 0 && m !== a);
        return numeric({
          prompt: `$(x^{2} + ax ${signed(b)})(${poly([1, c])})$의 전개식에서 $x$의 계수가 $${num(m)}$일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: ["$x$가 나오는 곱만 골라요. $ax \\times (\\text{상수})$와 $(\\text{상수}) \\times x$예요.", `$x$의 계수를 $a$로 나타내면 ${josa(`$${linear([[c, "a"], [b, ""]])}$`, "이에요/예요")}.`],
          explain: `$x$항은 $ax \\times ${paren(c)} + ${paren(b)} \\times x = (${linear([[c, "a"], [b, ""]])})x$이므로 $${linear([[c, "a"], [b, ""]])} = ${num(m)}$에서 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "division-check",
      title: "몫과 나머지로 처음 식 찾기",
      level: 2,
      make: (r) => {
        const q = [r.pick([1, 1, 2]), r.nonzero(-4, 4), r.nonzero(-5, 5)];
        const k = r.nonzero(-4, 4);
        const rem = r.nonzero(-9, 9);
        const prod = mul(q, [1, -k]);
        const f = add(prod, [rem]);
        return choice(r, {
          prompt: `다항식 $f(x)$를 ${josa(`$${poly([1, -k])}$`, "으로/로")} 나누었더니 몫이 $${poly(q)}$, 나머지가 ${josa(`$${num(rem)}$`, "이었어요/였어요")}. $f(x)$는?`,
          correct: `$${poly(f)}$`,
          wrong: [`$${poly(prod)}$`, `$${poly(add(prod, [-rem]))}$`, `$${poly(add(mul(q, [1, k]), [rem]))}$`, `$${poly(add(q, [1, -k + rem]))}$`, `$${poly(mul(q, [1, k]))}$`],
          hints: ["(나누어지는 식) = (나누는 식) × (몫) + (나머지)예요.", "곱한 다음 나머지를 더하는 것을 잊지 마세요."],
          explain: `$f(x) = (${poly([1, -k])})(${poly(q)}) ${signed(rem)}$에서, 곱한 결과 $${poly(prod)}$에 나머지 ${josa(`$${num(rem)}$`, "을/를")} 더하면 ${josa(`$f(x) = ${poly(f)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quadratic-divisor-coefs",
      title: "이차식으로 나눈 나머지로 계수 찾기",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-3, 3);
        const q = r.pick([-2, -1, 1, 2, 3]);
        const m = r.nonzero(-4, 4);
        const s = r.nonzero(-5, 5);
        const t = r.int(-5, 5);
        const div = [1, p, q];
        const f = add(mul(div, [1, m]), [s, t]);
        const [, a, b, c0] = f;
        need(c0 !== 0 && a !== 0 && b !== 0 && a + b !== 0);
        const remTex = linear([[s, "x"], [t, ""]]);
        return numeric({
          prompt: `${josa(`$x^{3} + ax^{2} + bx ${signed(c0)}$`, "을/를")} ${josa(`$${poly(div)}$`, "으로/로")} 나눈 나머지가 ${josa(`$${remTex}$`, "이에요/예요")}. $a + b$의 값을 구하세요.`,
          answer: a + b,
          hints: ["삼차식을 이차식으로 나누면 몫은 일차식이에요. 최고차항을 보면 몫은 $x + m$ 꼴이에요.", "(나누는 식) × (몫) + (나머지)를 세우고 상수항부터 비교해요."],
          explain: `몫을 $x + m$이라 하면 $(${poly(div)})(x + m) ${t === 0 ? `${s > 0 ? "+" : "-"} ${term(Math.abs(s), "x")}` : `+ (${remTex})`}$, 이 식이 처음 식과 같아요. 상수항을 비교하면 $${linear([[q, "m"], [t, ""]])} = ${num(c0)}$에서 $m = ${num(m)}$. 전개하면 $${poly(f)}$이므로 $a = ${num(a)}$, $b = ${num(b)}$이고 ${josa(`$a + b = ${num(a + b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "area-expression",
      title: "넓이를 식으로 나타내기",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3]);
        const b = r.int(2, 7);
        const c = r.int(3, 8);
        const d = r.int(1, 5);
        need(d < b && d < c && b !== c);
        const rect = mul([a, b], [1, c]);
        const sq = [1, 2 * d, d * d];
        const ans = add(rect, neg(sq));
        return choice(r, {
          prompt: `가로가 $(${poly([a, b])})$ m, 세로가 $(${poly([1, c])})$ m인 직사각형 모양의 바닥에서 한 변이 $(${poly([1, d])})$ m인 정사각형 모양의 자리를 빼고 타일을 깔아요. 타일을 까는 넓이(m²)를 식으로 나타내면?`,
          correct: `$${poly(ans)}$`,
          wrong: [`$${poly(add(rect, neg([1, 0, d * d])))}$`, `$${poly(add(rect, sq))}$`, `$${poly(rect)}$`, `$${poly(add(rect, neg([1, d, d * d])))}$`, `$${poly(add(rect, [-1, 2 * d, d * d]))}$`],
          hints: ["(직사각형의 넓이) − (정사각형의 넓이)예요. 두 넓이를 각각 전개해요.", `$(${poly([1, d])})^2$을 전개하면 가운데 항 $${term(2 * d, "x")}$가 생겨요. 뺄 때는 모든 항의 부호가 바뀌어요.`],
          explain: `직사각형의 넓이는 $(${poly([a, b])})(${poly([1, c])}) = ${poly(rect)}$, 정사각형의 넓이는 $(${poly([1, d])})^2 = ${poly(sq)}$. 빼면 ${josa(`$(${poly(rect)}) - (${poly(sq)}) = ${poly(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
