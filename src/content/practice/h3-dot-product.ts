import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, need, num, numeric, paren, pickOne, sqrtTex, type Rng } from "@/lib/practice";

const TRI: [number, number, number][] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17],
];
const E = (s: string | number) => josa(s, "이에요/예요");
const pt = (v: (number | string)[]) => `(${v.map((x) => (typeof x === "number" ? num(x) : x)).join(", ")})`;
const VA = "\\vec{a}";
const VB = "\\vec{b}";
const AB = `${VA} \\cdot ${VB}`;
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const sgn = (r: Rng, x: number) => (r.bool() ? x : -x);
const vec = (r: Rng, n: number, k = 5) => Array.from({ length: n }, () => r.nonzero(-k, k));
/** 성분끼리 곱해 더하는 식: 2 × 3 + (−1) × 4 */
const dotTex = (a: number[], b: number[]) => a.map((x, i) => `${paren(x)} \\times ${paren(b[i])}`).join(" + ");
const parallel = (a: number[], b: number[]) => a.every((_, i) => a.every((__, j) => a[i] * b[j] === a[j] * b[i]));
const COS: Record<number, string> = {
  0: "1", 30: "\\frac{\\sqrt{3}}{2}", 45: "\\frac{\\sqrt{2}}{2}", 60: "\\frac{1}{2}", 90: "0",
  120: "-\\frac{1}{2}", 135: "-\\frac{\\sqrt{2}}{2}", 150: "-\\frac{\\sqrt{3}}{2}", 180: "-1",
};
function tri2(r: Rng): [number[], number] {
  const [a, b, c] = r.pick(TRI);
  return [r.bool() ? [sgn(r, a), sgn(r, b)] : [sgn(r, b), sgn(r, a)], c];
}

const set: PracticeSet = {
  conceptId: "h3-dot-product",
  templates: [
    {
      id: "size-and-angle",
      title: "크기와 각으로 내적 구하기",
      level: 1,
      make: (r) => {
        const p = r.int(2, 9);
        const q = r.int(2, 9);
        const deg = r.pick([60, 60, 120, 120, 180, 0]);
        need(deg % 180 === 0 || (p * q) % 2 === 0);
        const ans = deg === 0 ? p * q : deg === 180 ? -p * q : deg === 60 ? (p * q) / 2 : (-p * q) / 2;
        return numeric({
          prompt: `$|${VA}| = ${p}$, $|${VB}| = ${q}$이고 두 벡터가 이루는 각이 $${deg}^\\circ$일 때 $${AB}$는 얼마일까요?`,
          answer: ans,
          hints: [`$${AB} = |${VA}||${VB}|\\cos\\theta$예요.`, `$\\cos ${deg}^\\circ = ${COS[deg]}$이에요.`],
          explain: `${E(`$${p} \\times ${q} \\times \\cos ${deg}^\\circ = ${p * q} \\times ${deg < 90 ? COS[deg] : `\\left(${COS[deg]}\\right)`} = ${num(ans)}$`)}.${deg > 90 ? " 둔각이라 내적이 음수예요." : ""}`,
        });
      },
    },
    {
      id: "components",
      title: "성분으로 내적 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([2, 2, 3]);
        const a = vec(r, n, 6);
        const b = vec(r, n, 6);
        const ans = dot(a, b);
        need(ans !== 0);
        return numeric({
          prompt: `${n === 3 ? "공간벡터 " : ""}$${VA} = ${pt(a)}$, $${VB} = ${pt(b)}$일 때 $${AB}$는 얼마일까요?`,
          answer: ans,
          hints: ["같은 자리의 성분끼리 곱해요.", "곱한 것을 모두 더해 수 하나로 만들어요."],
          explain: `${E(`$${dotTex(a, b)} = ${num(ans)}$`)}. 내적의 결과는 벡터가 아니라 수예요.`,
        });
      },
    },
    {
      id: "angle-kind",
      title: "내적의 부호로 각 판단하기",
      level: 1,
      make: (r) => {
        const want = r.pick(["예각", "직각", "둔각"]);
        const n = r.pick([2, 2, 3]);
        let a: number[] = [];
        let b: number[] = [];
        let kind = "";
        for (let i = 0; i < 60 && kind !== want; i++) {
          a = vec(r, n, 6);
          b = vec(r, n, 6);
          const d = dot(a, b);
          kind = parallel(a, b) ? "" : d > 0 ? "예각" : d < 0 ? "둔각" : "직각";
        }
        need(kind === want);
        const d = dot(a, b);
        return pickOne({
          prompt: `${n === 3 ? "공간벡터 " : ""}$${VA} = ${pt(a)}$, ${josa(`$${VB} = ${pt(b)}$`, "이/가")} 이루는 각은 예각, 직각, 둔각 가운데 무엇일까요?`,
          choices: ["예각", "직각", "둔각"],
          correct: kind,
          hints: ["각의 크기를 구하지 않아도 돼요. 내적의 부호만 보면 돼요.", "내적이 양수이면 예각, 0이면 직각, 음수이면 둔각이에요."],
          explain: `${E(`$${AB} = ${dotTex(a, b)} = ${num(d)}$`)}. 내적이 ${d > 0 ? "양수" : d < 0 ? "음수" : "0"}이므로 두 벡터가 이루는 각은 ${kind}이에요.`,
        });
      },
    },
    {
      id: "perpendicular-unknown",
      title: "수직이 되는 k",
      level: 2,
      make: (r) => {
        const n = r.pick([2, 3]);
        const slot = r.int(0, n - 1);
        let a: number[] = [];
        let b: number[] = [];
        let ok = false;
        for (let i = 0; i < 300 && !ok; i++) {
          a = vec(r, n, 5);
          b = vec(r, n, 6);
          const others = dot(a, b) - a[slot] * b[slot];
          if (others % a[slot] !== 0 || others === 0) continue;
          b[slot] = -others / a[slot];
          ok = Math.abs(b[slot]) <= 12;
        }
        need(ok && dot(a, b) === 0);
        const k = b[slot];
        const shown = b.map((x, i) => (i === slot ? "k" : x));
        const rest = dot(a, b) - a[slot] * k;
        return numeric({
          prompt: `두 ${n === 3 ? "공간" : ""}벡터 $${VA} = ${pt(a)}$, ${josa(`$${VB} = ${pt(shown)}$`, "이/가")} 서로 수직일 때 $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["영벡터가 아닌 두 벡터가 수직이면 내적이 0이에요.", "성분끼리 곱해 더한 식을 0으로 놓고 $k$를 구해요."],
          explain: `${E(`$${AB} = ${a[slot] === 1 ? "" : a[slot] === -1 ? "-" : num(a[slot])}k ${rest >= 0 ? "+" : "-"} ${Math.abs(rest)} = 0$`)}. 그래서 ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
    {
      id: "pick-perpendicular",
      title: "수직인 벡터 고르기",
      level: 2,
      make: (r) => {
        const a = vec(r, 2, 7);
        need(Math.abs(a[0]) !== Math.abs(a[1]));
        const g = gcd(a[0], a[1]);
        const m = r.pick([1, -1, 2, -2].filter((x) => g === 1 || Math.abs(x) === 1));
        const c = [(m * a[1]) / g, (-m * a[0]) / g];
        need(Math.abs(c[0]) <= 9 && Math.abs(c[1]) <= 9);
        return choice(r, {
          prompt: `$${VA} = ${pt(a)}$에 수직인 벡터는 어느 것일까요?`,
          correct: `$${pt(c)}$`,
          wrong: [`$${pt([a[1], a[0]])}$`, `$${pt([a[0], -a[1]])}$`, `$${pt([-a[0], -a[1]])}$`, `$${pt([-a[1], -a[0]])}$`],
          hints: [`$${VA}$와의 내적이 0인 벡터를 찾아요.`, "가로·세로 성분을 바꾸고 한쪽 부호만 뒤집으면 수직이에요."],
          explain: `${E(`$${dotTex(a, c)} = 0$`)}. 내적이 0이니 ${josa(`$${pt(c)}$`, "이/가")} $${VA}$에 수직이에요. 다른 보기는 내적이 0이 아니에요.`,
        });
      },
    },
    {
      id: "cos-fraction",
      title: "두 벡터가 이루는 각의 cos",
      level: 2,
      make: (r) => {
        const [a, la] = tri2(r);
        const [b, lb] = tri2(r);
        const d = dot(a, b);
        need(d !== 0 && Math.abs(d) !== la * lb);
        return numeric({
          prompt: `$${VA} = ${pt(a)}$, ${josa(`$${VB} = ${pt(b)}$`, "이/가")} 이루는 각을 $\\theta$라 할 때, $\\cos\\theta$의 값을 분수로 답하세요.`,
          answer: d / (la * lb),
          hints: [`$\\cos\\theta = \\frac{${AB}}{|${VA}||${VB}|}$예요.`, `$|${VA}| = ${la}$, ${E(`$|${VB}| = ${lb}$`)}. 내적은 성분으로 구해요.`],
          explain: `$${AB} = ${dotTex(a, b)} = ${num(d)}$이고 $|${VA}| = ${la}$, ${E(`$|${VB}| = ${lb}$`)}. 그래서 $\\cos\\theta = \\frac{${num(d)}}{${la} \\times ${lb}} = ${frac(d, la * lb)}$${josaOnly(Math.abs(d) / gcd(d, la * lb), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "angle-degrees",
      title: "내적으로 각의 크기 구하기",
      level: 3,
      make: (r) => {
        const n = r.pick([2, 3, 3]);
        let a: number[] = [];
        let b: number[] = [];
        let deg = -1;
        for (let i = 0; i < 400 && deg < 0; i++) {
          a = Array.from({ length: n }, () => r.int(-3, 3));
          b = Array.from({ length: n }, () => r.int(-3, 3));
          const d = dot(a, b);
          const nn = dot(a, a) * dot(b, b);
          if (nn === 0 || d === 0 || parallel(a, b)) continue;
          const base = 4 * d * d === nn ? 60 : 2 * d * d === nn ? 45 : 4 * d * d === 3 * nn ? 30 : -1;
          if (base > 0) deg = d > 0 ? base : 180 - base;
        }
        need(deg > 0);
        const d = dot(a, b);
        const [na, nb] = [dot(a, a), dot(b, b)];
        return numeric({
          prompt: `${n === 3 ? "공간벡터 " : ""}$${VA} = ${pt(a)}$, ${josa(`$${VB} = ${pt(b)}$`, "이/가")} 이루는 각의 크기는 몇 도일까요?`,
          answer: deg,
          unit: "°",
          hints: [`$\\cos\\theta = \\frac{${AB}}{|${VA}||${VB}|}$예요. 내적과 두 크기를 구해요.`, "$\\cos\\theta$가 음수이면 둔각이에요. $\\cos 120^\\circ = -\\frac{1}{2}$, $\\cos 135^\\circ = -\\frac{\\sqrt{2}}{2}$, $\\cos 150^\\circ = -\\frac{\\sqrt{3}}{2}$"],
          explain: `$${AB} = ${num(d)}$, $|${VA}| = ${sqrtTex(na)}$, $|${VB}| = ${sqrtTex(nb)}$이므로 $\\cos\\theta = \\frac{${num(d)}}{${sqrtTex(na)} \\times ${sqrtTex(nb)}} = ${COS[deg]}$, $\\theta = ${deg}^\\circ$예요.`,
        });
      },
    },
    {
      id: "size-to-dot",
      title: "크기에서 내적 찾기",
      level: 3,
      make: (r) => {
        const p = r.int(2, 6);
        const q = r.int(2, 6);
        const d = r.nonzero(-p * q + 1, p * q - 1);
        const plus = r.bool();
        const N = p * p + q * q + (plus ? 2 : -2) * d;
        need(N > 0);
        return numeric({
          prompt: `$|${VA}| = ${p}$, $|${VB}| = ${q}$, $|${VA} ${plus ? "+" : "-"} ${VB}| = ${sqrtTex(N)}$일 때 $${AB}$의 값은 얼마일까요?`,
          answer: d,
          hints: [`$|${VA} ${plus ? "+" : "-"} ${VB}|^2$을 자기 자신과의 내적으로 펼쳐요.`, `$|${VA} ${plus ? "+" : "-"} ${VB}|^2 = |${VA}|^2 ${plus ? "+" : "-"} 2${AB} + |${VB}|^2$이에요.`],
          explain: `$|${VA} ${plus ? "+" : "-"} ${VB}|^2 = |${VA}|^2 ${plus ? "+" : "-"} 2${AB} + |${VB}|^2$에 넣으면 $${N} = ${p * p} ${plus ? "+" : "-"} 2${AB} + ${q * q}$ 꼴이 돼요. 그래서 ${E(`$${AB} = ${num(d)}$`)}.`,
        });
      },
    },
    {
      id: "sum-size",
      title: "내적으로 합과 차의 크기 구하기",
      level: 3,
      make: (r) => {
        const p = r.int(1, 6);
        const q = r.int(1, 6);
        need(p !== q);
        const deg = r.pick([60, 120]);
        const plus = r.bool();
        const d2 = deg === 60 ? p * q : -p * q; // 2(a·b)
        const N = p * p + q * q + (plus ? d2 : -d2);
        const other = p * p + q * q - (plus ? d2 : -d2);
        return choice(r, {
          prompt: `$|${VA}| = ${p}$, $|${VB}| = ${q}$이고 두 벡터가 이루는 각이 $${deg}^\\circ$일 때 $|${VA} ${plus ? "+" : "-"} ${VB}|$는 무엇일까요?`,
          correct: `$${sqrtTex(N)}$`,
          wrong: [`$${sqrtTex(other)}$`, `$${sqrtTex(p * p + q * q)}$`, `$${p + q}$`, `$${N}$`, `$${Math.abs(p - q)}$`],
          hints: [`먼저 $${AB} = ${p} \\times ${q} \\times \\cos ${deg}^\\circ$를 구해요.`, `$|${VA} ${plus ? "+" : "-"} ${VB}|^2 = |${VA}|^2 ${plus ? "+" : "-"} 2${AB} + |${VB}|^2$이에요.`],
          explain: `$${AB} = ${p} \\times ${q} \\times \\cos ${deg}^\\circ = ${frac(d2, 2)}$, 그리고 $|${VA} ${plus ? "+" : "-"} ${VB}|^2 = ${p * p} ${plus ? "+" : "-"} 2 \\times ${d2 < 0 ? `\\left(${frac(d2, 2)}\\right)` : frac(d2, 2)} + ${q * q} = ${N}$이므로 크기는 ${E(`$${sqrtTex(N)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
