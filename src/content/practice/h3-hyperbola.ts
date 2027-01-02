import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, numeric, reduce, sqrtTex } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
/** 쌍곡선 x²/A − y²/B = ±1 */
const hyp = (A: number, B: number, sign: 1 | -1 = 1) => `\\frac{x^{2}}{${A}} - \\frac{y^{2}}{${B}} = ${sign}`;
/** (a, b, c): a² + b² = c² */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15],
];
const onX = (c: string) => `(\\pm ${c},\\ 0)`;
const onY = (c: string) => `(0,\\ \\pm ${c})`;
/** 점근선 y = ±(n/d)x */
const asym = (n: number, d: number) => {
  const [a, b] = reduce(n, d);
  return `y = \\pm ${b === 1 ? (a === 1 ? "" : a) : `\\frac{${a}}{${b}}`}x`;
};

const set: PracticeSet = {
  conceptId: "h3-hyperbola",
  templates: [
    {
      id: "other-string",
      title: "다른 쪽 줄의 길이",
      level: 1,
      make: (r) => {
        const D = r.pick([2, 4, 6, 8, 10]);
        const shorter = r.bool();
        const s = shorter ? D + r.int(2, 12) : r.int(2, 12);
        const ans = shorter ? s - D : s + D;
        return numeric({
          prompt: `두 초점 F, F′에서의 거리의 차가 ${D}인 쌍곡선 위의 점 P에 대하여 $\\overline{PF} = ${s}$이고, $\\overline{PF'}$은 $\\overline{PF}$보다 ${shorter ? "짧아요" : "길어요"}. $\\overline{PF'}$의 값을 구하세요.`,
          answer: ans,
          hints: ["쌍곡선 위의 점은 두 초점까지의 거리의 차가 늘 같아요.", `긴 쪽에서 짧은 쪽을 빼면 ${josa(D, "이에요/예요")}.`],
          explain: shorter
            ? `$\\overline{PF} - \\overline{PF'} = ${D}$이니 ${J(`\\overline{PF'} = ${s} - ${D} = ${ans}`, "이에요/예요")}.`
            : `$\\overline{PF'} - \\overline{PF} = ${D}$이니 ${J(`\\overline{PF'} = ${s} + ${D} = ${ans}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "focus-gap",
      title: "두 초점 사이의 거리",
      level: 1,
      make: (r) => {
        const [a, b, c] = r.pick(TRIPLES.slice(0, 8));
        const sign = r.pick<1 | -1>([1, 1, -1]);
        return numeric({
          prompt: `쌍곡선 $${hyp(a * a, b * b, sign)}$의 두 초점 사이의 거리를 구하세요.`,
          answer: 2 * c,
          hints: ["쌍곡선에서는 $c^{2} = a^{2} + b^{2}$이에요. 두 분모를 더해요.", "두 초점은 중심의 양쪽에 $c$만큼씩 떨어져 있어요."],
          explain: `$c^{2} = ${a * a} + ${b * b} = ${c * c}$이니 ${J(`c = ${c}`, "이에요/예요")}. 초점은 $${sign === 1 ? onX(`${c}`) : onY(`${c}`)}$이고, 두 초점 사이의 거리는 ${J(`2c = ${2 * c}`, "이에요/예요")}. 타원과 달리 빼지 않고 더해요.`,
        });
      },
    },
    {
      id: "major-axis",
      title: "주축의 길이",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        need(a !== b);
        const sign = r.pick<1 | -1>([1, 1, -1]);
        const v = sign === 1 ? a : b;
        return numeric({
          prompt: `쌍곡선 $${hyp(a * a, b * b, sign)}$의 주축의 길이를 구하세요.`,
          answer: 2 * v,
          hints: [sign === 1 ? "오른쪽이 1이니 좌우로 열린 쌍곡선이에요. 꼭짓점은 $x$축 위에 있어요." : "오른쪽이 $-1$이니 위아래로 열린 쌍곡선이에요. 꼭짓점은 $y$축 위에 있어요.", "주축은 두 꼭짓점을 잇는 선분이에요."],
          explain:
            sign === 1
              ? `$y = 0$을 넣으면 $x^{2} = ${a * a}$이니 꼭짓점은 $${onX(`${a}`)}$이에요. 주축의 길이는 ${J(`2 \\times ${a} = ${2 * a}`, "이에요/예요")}.`
              : `$x = 0$을 넣으면 $y^{2} = ${b * b}$이니 꼭짓점은 $${onY(`${b}`)}$이에요. 주축의 길이는 ${J(`2 \\times ${b} = ${2 * b}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "asymptote",
      title: "점근선의 방정식",
      level: 2,
      make: (r) => {
        const a = r.int(2, 8);
        const b = r.int(2, 8);
        need(a !== b);
        const sign = r.pick<1 | -1>([1, 1, -1]);
        return choice(r, {
          prompt: `쌍곡선 $${hyp(a * a, b * b, sign)}$의 점근선의 방정식은 무엇일까요?`,
          correct: `$${asym(b, a)}$`,
          wrong: [`$${asym(a, b)}$`, `$${asym(b * b, a * a)}$`, `$${asym(a * a, b * b)}$`, `$${asym(b, a + b)}$`],
          hints: ["가로 $2a$, 세로 $2b$인 상자의 대각선이 점근선이에요.", `$a = ${a}$, $b = ${b}$${josaOnly(b, "이에요/예요")}. 기울기는 $\\pm\\frac{b}{a}$예요.`],
          explain: `$a^{2} = ${a * a}$, $b^{2} = ${b * b}$에서 $a = ${a}$, $b = ${b}$${josaOnly(b, "이에요/예요")}. 점근선은 $y = \\pm\\frac{b}{a}x$, 곧 $${asym(b, a)}$예요. 오른쪽이 $1$이든 $-1$이든 점근선은 같아요.`,
        });
      },
    },
    {
      id: "focus-position",
      title: "초점의 좌표",
      level: 2,
      make: (r) => {
        const A = r.int(2, 20);
        const B = r.int(2, 20);
        need(A !== B);
        const sign = r.pick<1 | -1>([1, -1]);
        const c = sqrtTex(A + B);
        const d = sqrtTex(Math.abs(A - B));
        const [me, you] = sign === 1 ? [onX, onY] : [onY, onX];
        const v = sqrtTex(sign === 1 ? A : B);
        return choice(r, {
          prompt: `쌍곡선 $${hyp(A, B, sign)}$의 초점의 좌표는 무엇일까요?`,
          correct: `$${me(c)}$`,
          wrong: [`$${you(c)}$`, `$${me(d)}$`, `$${you(d)}$`, `$${me(v)}$`],
          hints: [sign === 1 ? "오른쪽이 1이면 좌우로 열려요. 초점은 $x$축 위에 있어요." : "오른쪽이 $-1$이면 위아래로 열려요. 초점은 $y$축 위에 있어요.", "쌍곡선에서는 $c^{2} = a^{2} + b^{2}$이에요."],
          explain: `오른쪽이 $${sign}$이라 ${sign === 1 ? "좌우" : "위아래"}로 열리고 초점은 $${sign === 1 ? "x" : "y"}$축 위에 있어요. $c^{2} = ${A} + ${B} = ${A + B}$이니 초점은 ${J(me(c), "이에요/예요")}. 분모를 빼는 것은 타원일 때예요.`,
        });
      },
    },
    {
      id: "from-focus-asymptote",
      title: "초점과 점근선으로 식 찾기",
      level: 2,
      make: (r) => {
        const [a, b, c] = r.pick(TRIPLES);
        const askA = r.bool();
        const [n, d] = reduce(b, a);
        return numeric({
          prompt: `쌍곡선 $\\frac{x^{2}}{a^{2}} - \\frac{y^{2}}{b^{2}} = 1$의 초점이 $${onX(`${c}`)}$이고 점근선이 ${J(asym(b, a), "이에요/예요")}. $${askA ? "a" : "b"}^{2}$의 값을 구하세요.`,
          answer: askA ? a * a : b * b,
          hints: [`점근선의 기울기에서 $\\frac{b}{a} = \\frac{${n}}{${d}}$, 초점에서 $a^{2} + b^{2} = ${c * c}$${josaOnly(c * c, "이에요/예요")}.`, `$b = \\frac{${n}}{${d}}a$를 $a^{2} + b^{2} = ${c * c}$에 넣어요.`],
          explain: `$b = \\frac{${n}}{${d}}a$이고 $a^{2} + b^{2} = ${c * c}$${josaOnly(c * c, "이에요/예요")}. $a^{2} + \\frac{${n * n}}{${d * d}}a^{2} = \\frac{${n * n + d * d}}{${d * d}}a^{2} = ${c * c}$에서 $a^{2} = ${a * a}$, ${J(`b^{2} = ${c * c} - ${a * a} = ${b * b}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "b2-from-definition",
      title: "초점과 거리의 차로 식 찾기",
      level: 2,
      make: (r) => {
        const c = r.int(3, 9);
        const a = r.int(1, c - 1);
        return numeric({
          prompt: `두 초점이 $${onX(`${c}`)}$이고 두 초점까지의 거리의 차가 ${2 * a}인 쌍곡선의 방정식을 $\\frac{x^{2}}{a^{2}} - \\frac{y^{2}}{b^{2}} = 1$이라 할 때, $b^{2}$의 값을 구하세요.`,
          answer: c * c - a * a,
          hints: [`거리의 차가 $2a$예요. $2a = ${2 * a}$에서 $a$를 구해요.`, "$c^{2} = a^{2} + b^{2}$이니 $b^{2} = c^{2} - a^{2}$이에요."],
          explain: `$2a = ${2 * a}$에서 $a = ${a}$이고 ${J(`c = ${c}`, "이에요/예요")}. ${J(`b^{2} = c^{2} - a^{2} = ${c * c} - ${a * a} = ${c * c - a * a}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "right-angle-product",
      title: "직각으로 벌린 두 줄",
      level: 3,
      make: (r) => {
        const A = r.int(2, 16);
        const B = r.int(2, 16);
        need(A !== B);
        const sign = r.pick<1 | -1>([1, 1, -1]);
        const a2 = sign === 1 ? A : B; // 주축 쪽
        const b2 = sign === 1 ? B : A;
        return numeric({
          prompt: `쌍곡선 $${hyp(A, B, sign)}$의 두 초점 F, F′과 쌍곡선 위의 점 P에 대하여 $\\angle FPF' = 90^\\circ$예요. $\\overline{PF} \\times \\overline{PF'}$의 값을 구하세요.`,
          answer: 2 * b2,
          hints: [`$\\overline{PF} = s$, $\\overline{PF'} = t$라 하면 $|s - t|$는 주축의 길이와 같아요. $(s - t)^{2} = 4 \\times ${a2}$${josaOnly(a2, "이에요/예요")}.`, "직각삼각형이니 $s^{2} + t^{2} = \\overline{FF'}^{2}$이에요. $(s - t)^{2} = s^{2} + t^{2} - 2st$를 써요."],
          explain: `$(s - t)^{2} = 4 \\times ${a2} = ${4 * a2}$이고, $c^{2} = ${A} + ${B} = ${A + B}$이니 $s^{2} + t^{2} = (2c)^{2} = ${4 * (A + B)}$${josaOnly(4 * (A + B), "이에요/예요")}. $2st = ${4 * (A + B)} - ${4 * a2} = ${4 * b2}$에서 ${J(`st = ${2 * b2}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "triangle-perimeter",
      title: "초점 삼각형의 둘레",
      level: 3,
      make: (r) => {
        const [a, b, c] = r.pick(TRIPLES.slice(0, 6));
        const s = a + c + r.int(1, 8);
        const t = s - 2 * a;
        return numeric({
          prompt: `쌍곡선 $${hyp(a * a, b * b)}$ 위의 점 P와 두 초점 F, F′에 대하여 $\\overline{PF'} = ${s}$이고 $\\overline{PF} < \\overline{PF'}$이에요. 삼각형 $PFF'$의 둘레의 길이를 구하세요.`,
          answer: s + t + 2 * c,
          hints: [`두 초점까지의 거리의 차는 주축의 길이 ${josa(2 * a, "이에요/예요")}. $\\overline{PF}$를 먼저 구해요.`, "남은 한 변 $\\overline{FF'}$은 두 초점 사이의 거리 $2c$예요. $c^{2} = a^{2} + b^{2}$이에요."],
          explain: `$a = ${a}$이니 ${J(`\\overline{PF} = ${s} - ${2 * a} = ${t}`, "이에요/예요")}. $c^{2} = ${a * a} + ${b * b} = ${c * c}$에서 $c = ${c}$이니 $\\overline{FF'} = ${2 * c}$${josaOnly(2 * c, "이에요/예요")}. 둘레는 ${J(`${s} + ${t} + ${2 * c} = ${s + t + 2 * c}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
