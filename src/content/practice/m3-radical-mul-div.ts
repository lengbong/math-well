import type { PracticeSet } from "@/content/types";
import { choice, divisors, josa, need, num, numeric, reduce, round, sqrtTex } from "@/lib/practice";

/** 간단히 하지 않은 그대로의 c√n (계수 1은 숨긴다) */
const rad = (c: number, n: number) => `${c === 1 ? "" : c}\\sqrt{${n}}`;
/** (p/q)√b를 가장 간단한 꼴로. b는 제곱인 인수가 없는 수 */
function radFrac(p: number, q: number, b: number): string {
  const [n, d] = reduce(p, q);
  return d === 1 ? rad(n, b) : `\\dfrac{${rad(n, b)}}{${d}}`;
}
/** 약분한 분수(\dfrac) */
function dfrac(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  return d === 1 ? `${n}` : `\\dfrac{${n}}{${d}}`;
}
const FREE = [2, 3, 5, 6, 7, 10, 11];
const APPROX: [number, string, string][] = [
  [2, "1.414", "4.472"],
  [3, "1.732", "5.477"],
  [5, "2.236", "7.071"],
  [6, "2.449", "7.746"],
  [7, "2.646", "8.367"],
];

const set: PracticeSet = {
  conceptId: "m3-radical-mul-div",
  templates: [
    {
      id: "mul-to-integer",
      title: "근호끼리 곱하기",
      level: 1,
      make: (r) => {
        const p = r.pick([2, 3, 5, 6, 7]);
        const [s, t] = r.sample([1, 2, 3, 4, 5], 2);
        const [a, b] = [p * s * s, p * t * t];
        const ans = p * s * t;
        need(a <= 75 && b <= 75 && ans <= 40);
        const explain = `$\\sqrt{${a}} \\times \\sqrt{${b}} = \\sqrt{${a} \\times ${b}} = \\sqrt{${a * b}}$이고 $${ans}^2 = ${a * b}$이니 값은 ${josa(`$${ans}$`, "이에요/예요")}.`;
        const hints = ["$\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}$예요. 근호 안의 수끼리 곱해요.", `${josa(`$${a} \\times ${b} = ${a * b}$`, "은/는")} 어떤 수의 제곱일까요?`];
        if (r.bool(0.4)) {
          return numeric({
            prompt: `가로가 $\\sqrt{${a}}$ cm, 세로가 $\\sqrt{${b}}$ cm인 직사각형의 넓이는 몇 cm²일까요?`,
            answer: ans,
            unit: "cm²",
            hints,
            explain: `넓이는 (가로) × (세로)예요. ${explain}`,
          });
        }
        return numeric({ prompt: `$\\sqrt{${a}} \\times \\sqrt{${b}}$의 값을 구해 보세요.`, answer: ans, hints, explain });
      },
    },
    {
      id: "simplify",
      title: "근호 밖으로 꺼내기",
      level: 1,
      make: (r) => {
        const s = r.int(2, 7);
        const f = r.pick(FREE);
        const n = s * s * f;
        need(n <= 300);
        return choice(r, {
          prompt: `${josa(`$\\sqrt{${n}}$`, "을/를")} $a\\sqrt{b}$ 꼴로 나타낸 것은 어느 것일까요? ($b$는 가장 작은 자연수)`,
          correct: `$${rad(s, f)}$`,
          wrong: [`$${rad(s * s, f)}$`, `$${rad(f, s)}$`, `$${rad(s, s * f)}$`, `$${rad(s, f + s)}$`],
          hints: [`${josa(`$${n}$`, "을/를")} 소인수분해해서 제곱인 인수를 찾아요.`, `${josa(`$${n} = ${s}^2 \\times ${f}$`, "이에요/예요")}.`],
          explain: `${josa(`$\\sqrt{${n}} = \\sqrt{${s}^2 \\times ${f}} = ${rad(s, f)}$`, "이에요/예요")}. 근호 안의 $${s}^2$이 밖으로 나오면 ${josa(`$${s}$`, "이/가")} 돼요.`,
        });
      },
    },
    {
      id: "into-root",
      title: "근호 안으로 넣기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.pick([2, 3, 5, 6, 7, 10]);
        return numeric({
          prompt: `$${rad(a, b)} = \\sqrt{\\square}$일 때 $\\square$ 안에 알맞은 수를 구해 보세요.`,
          answer: a * a * b,
          hints: ["근호 밖의 수는 근호 안으로 들어가면 제곱이 돼요.", `${josa(`$${a} = \\sqrt{${a}^2} = \\sqrt{${a * a}}$`, "이에요/예요")}.`],
          explain: `${josa(`$${rad(a, b)} = \\sqrt{${a}^2 \\times ${b}} = \\sqrt{${a * a} \\times ${b}} = \\sqrt{${a * a * b}}$`, "이에요/예요")}. 근호 안으로 들어가는 것은 ${josa(`$${a}$`, "이/가")} 아니라 ${josa(`$${a}^2 = ${a * a}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "divide",
      title: "근호끼리 나누기",
      level: 2,
      make: (r) => {
        const b = r.pick([2, 3, 5, 6, 7]);
        const q = r.int(2, 6);
        const den = r.int(1, 3);
        const j = r.int(1, 4);
        const top = den * j;
        const a = b * q * q;
        need(a <= 200);
        const inner = `\\sqrt{\\dfrac{${a}}{${b}}}`;
        return numeric({
          prompt: `$${rad(top, a)} \\div ${rad(den, b)}$의 값을 구해 보세요.`,
          answer: j * q,
          hints: ["$\\sqrt{a} \\div \\sqrt{b} = \\sqrt{\\dfrac{a}{b}}$예요. 근호 안의 수끼리 나눠요.", top === 1 && den === 1 ? `$${a} \\div ${b}$의 몫은 어떤 수의 제곱일까요?` : "근호 밖의 수끼리, 근호 안의 수끼리 따로 나눠요."],
          explain:
            top === 1 && den === 1
              ? `${josa(`$\\sqrt{${a}} \\div \\sqrt{${b}} = ${inner} = \\sqrt{${q * q}} = ${q}$`, "이에요/예요")}.`
              : `근호 밖은 $${top} \\div ${den} = ${j}$, 근호 안은 ${josa(`$${inner} = \\sqrt{${q * q}} = ${q}$`, "이에요/예요")}. 그래서 값은 ${josa(`$${j} \\times ${q} = ${j * q}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mul-with-coefficients",
      title: "계수가 있는 곱셈",
      level: 2,
      make: (r) => {
        const [m, n] = [r.int(1, 5), r.int(2, 5)];
        const [a, b] = r.sample([2, 3, 5, 6, 7, 10], 2);
        const correct = sqrtTex(a * b, m * n);
        const raw = rad(m * n, a * b);
        return choice(r, {
          prompt: `${josa(`$${rad(m, a)} \\times ${rad(n, b)}$`, "을/를")} 간단히 하면 어느 것일까요?`,
          correct: `$${correct}$`,
          wrong: [sqrtTex(a * b, m + n), sqrtTex(a + b, m * n), sqrtTex(a * b * m * n), sqrtTex(a * b), sqrtTex(a + b, m + n)].map((x) => `$${x}$`),
          hints: ["근호 밖의 수끼리, 근호 안의 수끼리 곱해요.", "곱한 뒤 근호 안에 제곱인 인수가 있으면 밖으로 꺼내요."],
          explain:
            `${josa(`$${rad(m, a)} \\times ${rad(n, b)} = (${m} \\times ${n}) \\times \\sqrt{${a} \\times ${b}} = ${raw}$`, "이에요/예요")}. ` +
            (raw === correct ? "근호 안에 제곱인 인수가 없으니 더 간단히 할 수 없어요." : `근호 안의 제곱인 인수를 꺼내면 ${josa(`$${raw} = ${correct}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "rationalize",
      title: "분모의 유리화",
      level: 2,
      make: (r) => {
        const a = r.int(1, 12);
        const f = r.pick([2, 3, 5, 6, 7]);
        const s = r.pick([1, 1, 1, 2, 3]);
        const d = s * s * f;
        const correct = radFrac(a, s * f, f);
        const mid = `\\dfrac{${rad(a, f)}}{${s * f}}`;
        const tail = mid === correct ? "" : ` = ${correct}`;
        return choice(r, {
          prompt: `$\\dfrac{${a}}{\\sqrt{${d}}}$의 분모를 유리화한 것은 어느 것일까요?`,
          correct: `$${correct}$`,
          wrong: [radFrac(a, 1, f), dfrac(a, s * f), radFrac(a, d, f), radFrac(1, a, f), radFrac(a, f * f * s, f)].map((x) => `$${x}$`),
          hints: [
            s === 1 ? `분자와 분모에 똑같이 ${josa(`$\\sqrt{${f}}$`, "을/를")} 곱해요.` : `먼저 분모를 ${josa(`$\\sqrt{${d}} = ${rad(s, f)}$`, "으로/로")} 간단히 해요.`,
            "분모의 근호가 없어진 뒤 약분할 수 있으면 약분해요.",
          ],
          explain:
            s === 1
              ? `분자와 분모에 ${josa(`$\\sqrt{${f}}$`, "을/를")} 곱하면 다음과 같아요. $\\dfrac{${a}}{\\sqrt{${f}}} = \\dfrac{${a} \\times \\sqrt{${f}}}{\\sqrt{${f}} \\times \\sqrt{${f}}} = ${mid}${tail}$`
              : `$\\sqrt{${d}} = ${rad(s, f)}$이므로 분자와 분모에 ${josa(`$\\sqrt{${f}}$`, "을/를")} 곱하면 다음과 같아요. $\\dfrac{${a}}{${rad(s, f)}} = \\dfrac{${a} \\times \\sqrt{${f}}}{${rad(s, f)} \\times \\sqrt{${f}}} = ${mid}${tail}$`,
        });
      },
    },
    {
      id: "largest-smallest",
      title: "근호 안으로 넣어 비교하기",
      level: 2,
      make: (r) => {
        const pairs: [number, number][] = [];
        for (const m of [2, 3, 4, 5]) for (const a of [2, 3, 5, 6, 7]) pairs.push([m, a]);
        const [m1, a1] = r.pick(pairs);
        const S = m1 * m1 * a1;
        const near = pairs.filter(([m, a]) => m * m * a !== S && Math.abs(m * m * a - S) <= 16);
        need(near.length > 0);
        const [m2, a2] = r.pick(near);
        const k = Math.round(Math.sqrt(S));
        const n = S + r.nonzero(-7, 7);
        need(n > 1 && !Number.isInteger(Math.sqrt(n)));
        const items = [
          { tex: rad(m1, a1), sq: S },
          { tex: rad(m2, a2), sq: m2 * m2 * a2 },
          { tex: `${k}`, sq: k * k },
          { tex: `\\sqrt{${n}}`, sq: n },
        ];
        need(new Set(items.map((i) => i.sq)).size === 4);
        const big = r.bool();
        const sorted = [...items].sort((x, y) => x.sq - y.sq);
        const ans = big ? sorted[3] : sorted[0];
        return choice(r, {
          prompt: `다음 가운데 가장 ${big ? "큰" : "작은"} 수는 어느 것일까요?\n\n${r.shuffle(items).map((i) => `$${i.tex}$`).join(", ")}`,
          correct: `$${ans.tex}$`,
          wrong: items.filter((i) => i !== ans).map((i) => `$${i.tex}$`),
          hints: ["모두 $\\sqrt{\\square}$ 꼴로 바꿔 근호 안의 수를 비교해요.", "근호 밖의 수는 근호 안으로 들어가면 제곱이 돼요."],
          explain: `${items
            .slice(0, 3)
            .map((i) => `$${i.tex} = \\sqrt{${i.sq}}$`)
            .join(", ")} — 이렇게 바꿔 근호 안을 비교해요. 근호 안의 수가 가장 ${big ? "큰" : "작은"} 것은 $\\sqrt{${ans.sq}}$, 곧 $${ans.tex}$ 쪽이에요.`,
        });
      },
    },
    {
      id: "approximate",
      title: "어림값 옮기기",
      level: 3,
      make: (r) => {
        const [a, v1, v10] = r.pick(APPROX);
        const e = r.pick([-4, -3, -2, -1, 2, 3, 4, 5]);
        const even = e % 2 === 0;
        const B = even ? a : 10 * a;
        const val = Number(even ? v1 : v10);
        const h = even ? e / 2 : (e - 1) / 2;
        const X = num(round(a * 10 ** e, 6));
        const ans = round(val * 10 ** h, 6);
        const [p100, p10] = [10 ** (2 * Math.abs(h)), 10 ** Math.abs(h)];
        const steps =
          h < 0
            ? `\\sqrt{${X}} = \\sqrt{\\dfrac{${B}}{${p100}}} = \\dfrac{\\sqrt{${B}}}{${p10}} = \\dfrac{${num(val)}}{${p10}} = ${num(ans)}`
            : `\\sqrt{${X}} = \\sqrt{${B} \\times ${p100}} = ${p10}\\sqrt{${B}} = ${p10} \\times ${num(val)} = ${num(ans)}`;
        return numeric({
          prompt: `$\\sqrt{${a}} = ${v1}$, ${josa(`$\\sqrt{${10 * a}} = ${v10}$`, "으로/로")} 계산할 때, $\\sqrt{${X}}$의 값을 소수로 답하세요.`,
          answer: ans,
          hints: [
            h < 0 ? `${josa(`$${X}$`, "을/를")} 분모가 $100$, $10000$ 같은 수인 분수로 나타내요.` :`${josa(`$${X}$`, "을/를")} $\\square \\times 100$ 또는 $\\square \\times 10000$ 꼴로 나타내요.`,
            "$\\sqrt{100} = 10$, $\\sqrt{10000} = 100$이라 근호 밖으로 꺼낼 수 있어요.",
          ],
          explain: `${josa(`$${steps}$`, "이에요/예요")}. 소수점이 두 자리씩 옮겨질 때마다 제곱근의 소수점은 한 자리씩 옮겨져요.`,
        });
      },
    },
    {
      id: "mixed",
      title: "곱셈과 나눗셈이 섞인 식",
      level: 3,
      make: (r) => {
        const c = r.pick([2, 3, 5, 6]);
        const R = r.pick([8, 12, 18, 20, 24, 27, 28, 32, 40, 45, 48, 50, 54, 72, 75]);
        const u = r.pick(divisors(R).filter((x) => x > 1 && x < R));
        const [a, b] = [c * u, R / u];
        const square = (x: number) => Number.isInteger(Math.sqrt(x));
        need(a !== b && a <= 150 && a !== c && b !== c && !square(a) && !square(b));
        const mulFirst = r.bool();
        const expr = mulFirst ? `\\sqrt{${a}} \\times \\sqrt{${b}} \\div \\sqrt{${c}}` : `\\sqrt{${a}} \\div \\sqrt{${c}} \\times \\sqrt{${b}}`;
        const correct = sqrtTex(R);
        return choice(r, {
          prompt: `${josa(`$${expr}$`, "을/를")} 간단히 하면 어느 것일까요?`,
          correct: `$${correct}$`,
          wrong: [sqrtTex(a * b * c), sqrtTex(R * c), sqrtTex(R, 2), sqrtTex(a + b + c), sqrtTex(R * 2)].map((x) => `$${x}$`),
          hints: ["곱하는 수는 분자에, 나누는 수는 분모에 놓고 하나의 근호로 합쳐요.", "합친 뒤 근호 안에 제곱인 인수가 있으면 밖으로 꺼내요."],
          explain: `하나의 근호로 합치면 ${josa(`$\\sqrt{\\dfrac{${a} \\times ${b}}{${c}}} = \\sqrt{${R}}$`, "이에요/예요")}. 제곱인 인수를 꺼내면 ${josa(`$\\sqrt{${R}} = ${correct}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
