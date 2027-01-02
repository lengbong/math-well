import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, linear, need, num, numeric, paren, pickOne, reduce } from "@/lib/practice";

const FR = " (정수가 아니면 분수로 답하세요.)";
/** 분수(또는 정수) 값 뒤에 조사를 붙인다 */
const fj = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
/** sec·csc·cot의 값이 정수인 각 */
const RECIP: { fn: "sec" | "csc" | "cot"; deg: number; v: number; base: string }[] = [
  { fn: "sec", deg: 0, v: 1, base: "\\cos 0^\\circ = 1" },
  { fn: "sec", deg: 60, v: 2, base: "\\cos 60^\\circ = \\frac{1}{2}" },
  { fn: "sec", deg: 120, v: -2, base: "\\cos 120^\\circ = -\\frac{1}{2}" },
  { fn: "sec", deg: 180, v: -1, base: "\\cos 180^\\circ = -1" },
  { fn: "sec", deg: 240, v: -2, base: "\\cos 240^\\circ = -\\frac{1}{2}" },
  { fn: "sec", deg: 300, v: 2, base: "\\cos 300^\\circ = \\frac{1}{2}" },
  { fn: "csc", deg: 30, v: 2, base: "\\sin 30^\\circ = \\frac{1}{2}" },
  { fn: "csc", deg: 90, v: 1, base: "\\sin 90^\\circ = 1" },
  { fn: "csc", deg: 150, v: 2, base: "\\sin 150^\\circ = \\frac{1}{2}" },
  { fn: "csc", deg: 210, v: -2, base: "\\sin 210^\\circ = -\\frac{1}{2}" },
  { fn: "csc", deg: 270, v: -1, base: "\\sin 270^\\circ = -1" },
  { fn: "csc", deg: 330, v: -2, base: "\\sin 330^\\circ = -\\frac{1}{2}" },
  { fn: "cot", deg: 45, v: 1, base: "\\tan 45^\\circ = 1" },
  { fn: "cot", deg: 135, v: -1, base: "\\tan 135^\\circ = -1" },
  { fn: "cot", deg: 225, v: 1, base: "\\tan 225^\\circ = 1" },
  { fn: "cot", deg: 315, v: -1, base: "\\tan 315^\\circ = -1" },
];
const SQ = { s2: "\\frac{\\sqrt{2}}{2}", s3: "\\frac{\\sqrt{3}}{2}", h: "\\frac{1}{2}" };
const SIN: Record<number, string> = { 30: SQ.h, 45: SQ.s2, 60: SQ.s3, 90: "1", 120: SQ.s3 };
const COS: Record<number, string> = { 30: SQ.s3, 45: SQ.s2, 60: SQ.h, 90: "0", 120: `-${SQ.h}` };
const par = (t: string) => (t.startsWith("-") ? `\\left(${t}\\right)` : t);
const EXACT = ["\\frac{\\sqrt{6} + \\sqrt{2}}{4}", "\\frac{\\sqrt{6} - \\sqrt{2}}{4}", "\\frac{\\sqrt{2} - \\sqrt{6}}{4}", "-\\frac{\\sqrt{6} + \\sqrt{2}}{4}"];
/** [함수, 각, A, B, A와 B 사이 부호(+1: A+B, -1: A-B), EXACT에서 정답 번호] */
const EXACT_ITEMS: ["sin" | "cos", number, number, number, 1 | -1, number][] = [
  ["sin", 15, 45, 30, -1, 1],
  ["cos", 15, 45, 30, -1, 0],
  ["sin", 75, 45, 30, 1, 0],
  ["cos", 75, 45, 30, 1, 1],
  ["sin", 105, 60, 45, 1, 0],
  ["cos", 105, 60, 45, 1, 2],
  ["sin", 165, 120, 45, 1, 1],
  ["cos", 165, 120, 45, 1, 3],
];
const ACUTE = "$0 < \\alpha < \\frac{\\pi}{2}$, $0 < \\beta < \\frac{\\pi}{2}$";

const set: PracticeSet = {
  conceptId: "h3-trig-addition",
  templates: [
    {
      id: "reciprocal-values",
      title: "sec, csc, cot의 값",
      level: 1,
      make: (r) => {
        const [x, y] = r.sample(RECIP, 2);
        need(x.fn !== y.fn);
        const [p, q] = [r.int(1, 4), r.nonzero(-4, 4)];
        const ans = p * x.v + q * y.v;
        const tx = `\\${x.fn} ${x.deg}^\\circ`;
        const ty = `\\${y.fn} ${y.deg}^\\circ`;
        const defs = { sec: "\\sec\\theta = \\frac{1}{\\cos\\theta}", csc: "\\csc\\theta = \\frac{1}{\\sin\\theta}", cot: "\\cot\\theta = \\frac{1}{\\tan\\theta}" };
        return numeric({
          prompt: `$${linear([[p, tx], [q, ty]])}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$${defs[x.fn]}$, $${defs[y.fn]}$예요.`, `$${x.base}$, $${y.base}$에서 역수를 구해요.`],
          explain: `$${x.base}$이므로 $${tx} = ${x.v}$이고, $${y.base}$이므로 ${josa(`$${ty} = ${y.v}$`, "이에요/예요")}. 그래서 ${josa(`$${p} \\times ${paren(x.v)} ${q > 0 ? "+" : "-"} ${Math.abs(q)} \\times ${paren(y.v)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "pythag-identity",
      title: "1 + tan²θ = sec²θ 쓰기",
      level: 1,
      make: (r) => {
        const t = r.int(2, 9) * r.pick([1, 1, -1]);
        const kind = r.int(0, 3);
        const [given, ask, ans, rule] = [
          [`\\tan\\theta = ${t}`, "\\sec^2\\theta", 1 + t * t, "1 + \\tan^2\\theta = \\sec^2\\theta"],
          [`\\cot\\theta = ${t}`, "\\csc^2\\theta", 1 + t * t, "1 + \\cot^2\\theta = \\csc^2\\theta"],
          [`\\sec\\theta = ${t}`, "\\tan^2\\theta", t * t - 1, "1 + \\tan^2\\theta = \\sec^2\\theta"],
          [`\\csc\\theta = ${t}`, "\\cot^2\\theta", t * t - 1, "1 + \\cot^2\\theta = \\csc^2\\theta"],
        ][kind] as [string, string, number, string];
        return numeric({
          prompt: `$${given}$일 때, $${ask}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$${rule}$를 써요.`, "각 $\\theta$를 구할 필요는 없어요. 제곱한 값만 넣으면 돼요."],
          explain:
            kind <= 1
              ? `$${rule}$에 넣으면 ${josa(`$${ask} = 1 + ${paren(t)}^2 = ${ans}$`, "이에요/예요")}.`
              : `$${rule}$에서 ${josa(`$${ask} = ${paren(t)}^2 - 1 = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "formula-recognize",
      title: "덧셈정리 거꾸로 읽기",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 3); // 0: sin(A+B), 1: sin(A-B), 2: cos(A+B), 3: cos(A-B)
        const T = r.pick([30, 45, 60, 90]);
        const sum = kind === 0 || kind === 2;
        const B = sum ? r.int(7, T - 7) : r.int(8, 55);
        const A = sum ? T - B : T + B;
        need(![30, 45, 60, 90].includes(A) && ![30, 45, 60, 90].includes(B) && A !== B);
        const [a, b] = [`${A}^\\circ`, `${B}^\\circ`];
        const expr = [
          `\\sin ${a} \\cos ${b} + \\cos ${a} \\sin ${b}`,
          `\\sin ${a} \\cos ${b} - \\cos ${a} \\sin ${b}`,
          `\\cos ${a} \\cos ${b} - \\sin ${a} \\sin ${b}`,
          `\\cos ${a} \\cos ${b} + \\sin ${a} \\sin ${b}`,
        ][kind];
        const isSin = kind <= 1;
        const val = (isSin ? SIN : COS)[T];
        const other = (isSin ? COS : SIN)[T];
        const folded = `\\${isSin ? "sin" : "cos"}(${a} ${sum ? "+" : "-"} ${b}) = \\${isSin ? "sin" : "cos"} ${T}^\\circ`;
        return choice(r, {
          prompt: `$${expr}$의 값은 무엇일까요?`,
          correct: `$${val}$`,
          wrong: [`$${other}$`, `$${SQ.h}$`, `$${SQ.s2}$`, `$${SQ.s3}$`, "$1$", "$0$"],
          hints: ["각각의 값을 구하려 하지 말고, 식의 모양이 어떤 덧셈정리와 같은지 봐요.", isSin ? "$\\sin\\alpha\\cos\\beta \\pm \\cos\\alpha\\sin\\beta = \\sin(\\alpha \\pm \\beta)$" : "$\\cos\\alpha\\cos\\beta \\mp \\sin\\alpha\\sin\\beta = \\cos(\\alpha \\pm \\beta)$"],
          explain: `이 식은 ${isSin ? "sin" : "cos"}의 덧셈정리를 거꾸로 읽은 것이라 $${folded}$로 묶여요. 그 값은 $${val}$${val === "1" || val === "0" || val === SQ.h ? "이에요" : "예요"}.${isSin ? "" : " cos에서는 가운데 부호가 각의 부호와 반대예요."}`,
        });
      },
    },
    {
      id: "sec-from-sin",
      title: "삼각비에서 sec, csc, cot 구하기",
      level: 2,
      make: (r) => {
        const [x, y, h] = r.pick(TRIPLES);
        const [o, a] = r.bool() ? [x, y] : [y, x];
        const givenSin = r.bool();
        const q = r.pick([1, 2]); // 2: 부호가 바뀌는 사분면
        const sinV = givenSin ? o : q === 1 ? o : -o;
        const cosV = givenSin ? (q === 1 ? a : -a) : a;
        const range = q === 1 ? "0 < \\theta < \\frac{\\pi}{2}" : givenSin ? "\\frac{\\pi}{2} < \\theta < \\pi" : "\\frac{3\\pi}{2} < \\theta < 2\\pi";
        const ask = r.pick(givenSin ? (["sec", "cot"] as const) : (["csc", "cot"] as const));
        const [n, d] = ask === "sec" ? [h, cosV] : ask === "csc" ? [h, sinV] : [cosV, sinV];
        const given = givenSin ? `\\sin\\theta = \\frac{${o}}{${h}}` : `\\cos\\theta = \\frac{${a}}{${h}}`;
        const found = givenSin ? `\\cos\\theta = ${frac(cosV, h)}` : `\\sin\\theta = ${frac(sinV, h)}`;
        const def = { sec: "\\sec\\theta = \\frac{1}{\\cos\\theta}", csc: "\\csc\\theta = \\frac{1}{\\sin\\theta}", cot: "\\cot\\theta = \\frac{\\cos\\theta}{\\sin\\theta}" }[ask];
        return numeric({
          prompt: `$${range}$이고 $${given}$일 때, $\\${ask}\\theta$의 값을 분수로 답하세요.`,
          answer: n / d,
          hints: [`$\\sin^2\\theta + \\cos^2\\theta = 1$로 ${givenSin ? "$\\cos\\theta$" : "$\\sin\\theta$"}부터 구해요. 각의 범위에서 부호를 정해요.`, `$${def}$예요.`],
          explain: `$\\sin^2\\theta + \\cos^2\\theta = 1$과 각의 범위에서 $${found}$${josaOnly(Math.abs(givenSin ? cosV : sinV), "이에요/예요")}. $${def}$이므로 $\\${ask}\\theta = ${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exact-values",
      title: "15°, 75°, 105°의 삼각함수",
      level: 2,
      make: (r) => {
        const [fn, ang, A, B, sg, idx] = r.pick(EXACT_ITEMS);
        const op = sg === 1 ? "+" : "-";
        const expand =
          fn === "sin"
            ? `\\sin ${A}^\\circ \\cos ${B}^\\circ ${op} \\cos ${A}^\\circ \\sin ${B}^\\circ = ${SIN[A]} \\times ${COS[B]} ${op} ${par(COS[A])} \\times ${SIN[B]}`
            : `\\cos ${A}^\\circ \\cos ${B}^\\circ ${sg === 1 ? "-" : "+"} \\sin ${A}^\\circ \\sin ${B}^\\circ = ${par(COS[A])} \\times ${COS[B]} ${sg === 1 ? "-" : "+"} ${SIN[A]} \\times ${SIN[B]}`;
        return pickOne({
          prompt: `$\\${fn} ${ang}^\\circ$의 값은 무엇일까요?`,
          choices: EXACT.map((t) => `$${t}$`),
          correct: `$${EXACT[idx]}$`,
          hints: [`$${ang}^\\circ = ${A}^\\circ ${op} ${B}^\\circ$로 나눠요.`, fn === "sin" ? "$\\sin(\\alpha \\pm \\beta) = \\sin\\alpha\\cos\\beta \\pm \\cos\\alpha\\sin\\beta$" : "$\\cos(\\alpha \\pm \\beta) = \\cos\\alpha\\cos\\beta \\mp \\sin\\alpha\\sin\\beta$"],
          explain: `$\\${fn} ${ang}^\\circ = \\${fn}(${A}^\\circ ${op} ${B}^\\circ) = ${expand}$ 순서로 풀어 써요. 이것을 계산한 값이 보기의 $${EXACT[idx]}$ 꼴이에요.`,
        });
      },
    },
    {
      id: "tan-addition",
      title: "tan의 덧셈정리",
      level: 2,
      make: (r) => {
        const [a, b] = [r.nonzero(-5, 6), r.nonzero(-5, 6)];
        const plus = r.bool();
        const n = plus ? a + b : a - b;
        const d = plus ? 1 - a * b : 1 + a * b;
        need(d !== 0 && n !== 0 && a !== b);
        const op = plus ? "+" : "-";
        return numeric({
          prompt: `$\\tan\\alpha = ${a}$, $\\tan\\beta = ${b}$일 때, $\\tan(\\alpha ${op} \\beta)$의 값을 구하세요.${FR}`,
          answer: n / d,
          hints: [`$\\tan(\\alpha ${op} \\beta) = \\frac{\\tan\\alpha ${op} \\tan\\beta}{1 ${plus ? "-" : "+"} \\tan\\alpha\\tan\\beta}$`, "분모의 부호는 분자의 부호와 반대예요."],
          explain: `$\\tan(\\alpha ${op} \\beta) = \\frac{${num(a)} ${op} ${paren(b)}}{1 ${plus ? "-" : "+"} ${paren(a)} \\times ${paren(b)}} = \\frac{${n}}{${d}}$이므로 값은 ${fj(n, d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sin-cos-from-triples",
      title: "분수로 된 덧셈정리",
      level: 3,
      make: (r) => {
        const [t1, t2] = r.sample(TRIPLES, 2);
        const [o1, a1] = r.bool() ? [t1[0], t1[1]] : [t1[1], t1[0]];
        const [o2, a2] = r.bool() ? [t2[0], t2[1]] : [t2[1], t2[0]];
        const [h1, h2] = [t1[2], t2[2]];
        const g1 = r.bool(); // α는 sin으로 주어짐
        const g2 = r.bool();
        const kind = r.int(0, 3); // sin(α+β), sin(α−β), cos(α+β), cos(α−β)
        const N = [o1 * a2 + a1 * o2, o1 * a2 - a1 * o2, a1 * a2 - o1 * o2, a1 * a2 + o1 * o2][kind];
        const D = h1 * h2;
        need(N !== 0);
        const name = ["\\sin(\\alpha + \\beta)", "\\sin(\\alpha - \\beta)", "\\cos(\\alpha + \\beta)", "\\cos(\\alpha - \\beta)"][kind];
        const rule = [
          "\\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta",
          "\\sin\\alpha\\cos\\beta - \\cos\\alpha\\sin\\beta",
          "\\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta",
          "\\cos\\alpha\\cos\\beta + \\sin\\alpha\\sin\\beta",
        ][kind];
        const f = (x: number, y: number) => `\\frac{${x}}{${y}}`;
        const nums = [
          `${f(o1, h1)} \\times ${f(a2, h2)} + ${f(a1, h1)} \\times ${f(o2, h2)}`,
          `${f(o1, h1)} \\times ${f(a2, h2)} - ${f(a1, h1)} \\times ${f(o2, h2)}`,
          `${f(a1, h1)} \\times ${f(a2, h2)} - ${f(o1, h1)} \\times ${f(o2, h2)}`,
          `${f(a1, h1)} \\times ${f(a2, h2)} + ${f(o1, h1)} \\times ${f(o2, h2)}`,
        ][kind];
        const giv1 = g1 ? `\\sin\\alpha = ${f(o1, h1)}` : `\\cos\\alpha = ${f(a1, h1)}`;
        const giv2 = g2 ? `\\sin\\beta = ${f(o2, h2)}` : `\\cos\\beta = ${f(a2, h2)}`;
        const fnd1 = g1 ? `\\cos\\alpha = ${f(a1, h1)}` : `\\sin\\alpha = ${f(o1, h1)}`;
        const fnd2 = g2 ? `\\cos\\beta = ${f(a2, h2)}` : `\\sin\\beta = ${f(o2, h2)}`;
        return numeric({
          prompt: `${ACUTE}이고 $${giv1}$, $${giv2}$일 때, $${name}$의 값을 분수로 답하세요.`,
          answer: N / D,
          hints: ["$\\sin^2\\theta + \\cos^2\\theta = 1$로 주어지지 않은 쪽의 값을 먼저 구해요. 예각이니 모두 양수예요.", `$${name} = ${rule}$`],
          explain: `두 각이 모두 예각이므로 $${fnd1}$, $${fnd2}$${josaOnly(g2 ? a2 : o2, "이에요/예요")}. 덧셈정리에 넣으면 $${name} = ${nums} = ${frac(N, D)}$${josaOnly(Math.abs(reduce(N, D)[0]), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-lines",
      title: "두 직선이 이루는 각",
      level: 3,
      make: (r) => {
        const [m1, m2] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        need(m1 !== m2 && 1 + m1 * m2 !== 0);
        const [b1, b2] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const n = Math.abs(m1 - m2);
        const d = Math.abs(1 + m1 * m2);
        return numeric({
          prompt: `두 직선 $y = ${linear([[m1, "x"], [b1, ""]])}$, $y = ${linear([[m2, "x"], [b2, ""]])}$${josaOnly(b2, "이/가")} 이루는 예각의 크기를 $\\theta$라 할 때, $\\tan\\theta$의 값을 구하세요.${FR}`,
          answer: n / d,
          hints: ["직선이 $x$축의 양의 방향과 이루는 각을 $\\alpha$라 하면 기울기는 $\\tan\\alpha$예요.", "두 각의 차에 tan의 덧셈정리를 쓰고, 예각이니 절댓값을 붙여요."],
          explain: `두 직선이 $x$축의 양의 방향과 이루는 각을 $\\alpha$, $\\beta$라 하면 $\\tan\\alpha = ${m1}$, ${josa(`$\\tan\\beta = ${m2}$`, "이에요/예요")}. $\\tan\\theta = \\left|\\frac{${num(m1)} - ${paren(m2)}}{1 + ${paren(m1)} \\times ${paren(m2)}}\\right| = \\left|\\frac{${m1 - m2}}{${1 + m1 * m2}}\\right|$이므로 값은 ${fj(n, d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "angle-sum",
      title: "두 예각의 합",
      level: 3,
      make: (r) => {
        const [p, q] = r.sample([1, 2, 3, 4, 5, 6, 7], 2);
        need(gcd(p, q) === 1);
        // tan α = p/q. p < q이면 합이 45°, p > q이면 합이 135°가 되는 tan β를 고른다
        const [bn, bd] = p < q ? reduce(q - p, q + p) : reduce(p + q, p - q);
        const ans = p < q ? 45 : 135;
        const swap = r.bool();
        const ta = frac(p, q);
        const tb = frac(bn, bd);
        const [first, second] = swap ? [tb, ta] : [ta, tb];
        return numeric({
          prompt: `$0^\\circ < \\alpha < 90^\\circ$, $0^\\circ < \\beta < 90^\\circ$이고 $\\tan\\alpha = ${first}$, $\\tan\\beta = ${second}$일 때, $\\alpha + \\beta$는 몇 도일까요?`,
          answer: ans,
          unit: "°",
          hints: ["$\\tan(\\alpha + \\beta)$의 값을 먼저 구해요.", "$0^\\circ < \\alpha + \\beta < 180^\\circ$에서 그 tan 값을 갖는 각을 찾아요."],
          explain: `$\\tan(\\alpha + \\beta) = \\frac{${first} + ${second}}{1 - ${first} \\times ${second}} = ${p < q ? 1 : -1}$이에요. $0^\\circ < \\alpha + \\beta < 180^\\circ$에서 tan 값이 $${p < q ? 1 : -1}$인 각은 $${ans}^\\circ$뿐이에요.`,
        });
      },
    },
  ],
};
export default set;
