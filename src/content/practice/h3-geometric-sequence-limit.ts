import type { PracticeSet } from "@/content/types";
import { frac, gcd, josa, josaOnly, need, num, numeric, pickOne, reduce, signed } from "@/lib/practice";

const LIM = "\\lim_{n \\to \\infty}";
const FR = " (정수가 아니면 분수로 답하세요.)";
/** (p/q)^n 꼴. 음수·분수는 괄호 */
const pw = (p: number, q = 1, e = "n") => (q === 1 && p > 0 ? `${p}^{${e}}` : q === 1 ? `(${p})^{${e}}` : `\\left(${frac(p, q)}\\right)^{${e}}`);
/** 계수 × 거듭제곱 꼴의 항들을 더한 식. 계수 1은 숨기고, 나머지는 ×로 잇는다. v가 ""이면 상수 */
function sumTex(terms: [number | string, string][]): string {
  const parts: string[] = [];
  for (const [c, v] of terms) {
    if (c === 0) continue;
    const neg = typeof c === "number" && c < 0;
    const abs = typeof c === "number" ? Math.abs(c) : c;
    const body = !v ? String(abs) : abs === 1 ? v : `${abs} \\times ${v}`;
    parts.push(parts.length === 0 ? (neg ? `-${body}` : body) : `${neg ? "-" : "+"} ${body}`);
  }
  return parts.join(" ");
}
/** 분수(또는 정수) 값 뒤에 조사를 붙인다 */
const fj = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
const RN = ["0에 수렴", "1에 수렴", "양의 무한대로 발산", "진동(발산)"];
const rnAnswer = (v: number) => (Math.abs(v) < 1 ? RN[0] : v > 1 ? RN[2] : RN[3]);
const rnWhy = (v: number) =>
  Math.abs(v) < 1
    ? "공비의 절댓값이 1보다 작으니 곱할수록 0에 한없이 가까워져요"
    : v > 1
      ? "공비가 1보다 크니 곱할수록 한없이 커져요"
      : v === -1
        ? "$-1$과 $1$을 끝없이 오가요"
        : "공비가 $-1$보다 작으니 부호를 바꿔 가며 절댓값이 한없이 커져요";

const set: PracticeSet = {
  conceptId: "h3-geometric-sequence-limit",
  templates: [
    {
      id: "rn-classify",
      title: "rⁿ의 수렴과 발산",
      level: 1,
      make: (r) => {
        let tex = "";
        let v = 0;
        let rt = "";
        if (r.bool(0.3)) {
          v = r.pick([0.9, 0.99, 1.01, 1.1, -0.9, -1.1, 0.5, 1.5, -0.5, -1.5, 0.1, -0.1, 1.2, -1.2, 0.8, -0.8, -1, 2.5, -2.5]);
          tex = v < 0 ? `(${v})^n` : `${v}^n`;
          rt = String(v);
        } else {
          const [p, q] = [r.int(1, 7), r.int(1, 7)];
          need(p !== q && gcd(p, q) === 1);
          const s = r.pick([1, 1, -1]);
          v = (s * p) / q;
          tex = pw(s * p, q).replace("^{n}", "^n");
          rt = frac(s * p, q);
        }
        return pickOne({
          prompt: `수열 $\\left\\{ ${tex} \\right\\}$은 어떻게 될까요?`,
          choices: RN,
          correct: rnAnswer(v),
          hints: ["공비가 $-1$, $1$과 비교해 어디에 있는지 봐요.", "$-1 < r < 1$이면 0에 수렴, $r > 1$이면 양의 무한대로 발산, $r \\le -1$이면 진동이에요."],
          explain: `이 수열은 공비가 $${rt}$인 등비수열이에요. ${rnWhy(v)}. 그래서 ${rnAnswer(v) === RN[3] ? "진동해요(발산)" : `${rnAnswer(v)}해요`}.`,
        });
      },
    },
    {
      id: "small-ratio-fraction",
      title: "0으로 가는 항 지우기",
      level: 1,
      make: (r) => {
        const q = r.int(2, 6);
        const p = r.int(1, q - 1);
        need(gcd(p, q) === 1);
        const R = pw(r.bool(0.25) ? -p : p, q).replace("^{n}", "^n");
        const d = r.nonzero(-5, 5);
        const k = r.nonzero(-6, 6);
        const [a, c] = [r.nonzero(-6, 6), r.nonzero(-4, 4)];
        need(Math.abs(d) > Math.abs(c) && Math.abs(k) !== 1);
        const b = k * d;
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\frac{${sumTex([[a, R], [b, ""]])}}{${sumTex([[c, R], [d, ""]])}}$$`,
          answer: k,
          hints: [`$${R}$은 $n$이 커지면 어디로 갈까요?`, "공비의 절댓값이 1보다 작은 등비수열은 0에 수렴해요."],
          explain: `공비의 절댓값이 1보다 작으니 $${LIM} ${R} = 0$이에요. 이 항들이 사라지면 극한값은 ${josa(`$\\frac{${b}}{${d}} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "largest-base",
      title: "가장 큰 밑으로 나누기",
      level: 1,
      make: (r) => {
        const P = r.int(3, 7);
        const Q = r.int(2, P - 1);
        const c = r.int(1, 4);
        const k = r.nonzero(-5, 6);
        const [b, d] = [r.nonzero(-5, 5), r.int(1, 5)];
        need(k * c !== b && c !== d);
        const [X, Y] = [`${P}^n`, `${Q}^n`];
        const swap = r.bool();
        const top = swap ? sumTex([[b, Y], [k * c, X]]) : sumTex([[k * c, X], [b, Y]]);
        const bot = swap ? sumTex([[d, Y], [c, X]]) : sumTex([[c, X], [d, Y]]);
        return numeric({
          prompt: `다음 극한값을 구하세요.\n\n$$${LIM} \\frac{${top}}{${bot}}$$`,
          answer: k,
          hints: [`밑이 가장 큰 $${X}$으로 분모와 분자를 나눠요.`, `$\\frac{${Y}}{${X}} = \\left(\\frac{${Q}}{${P}}\\right)^n$은 0에 수렴해요.`],
          explain: `분모와 분자를 $${X}$으로 나누면 $\\left(\\frac{${Q}}{${P}}\\right)^n$이 들어간 항은 0에 수렴해요. 남는 것은 $${X}$의 계수뿐이라 극한값은 ${josa(`$\\frac{${k * c}}{${c}} = ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "shifted-exponent",
      title: "지수가 n+1인 항이 섞인 극한",
      level: 2,
      make: (r) => {
        const P = r.int(3, 6);
        const Q = r.int(2, P - 1);
        const [i, j] = r.pick([[1, 0], [2, 0], [0, 1], [1, 0], [0, 2]]);
        const m = r.int(1, 3);
        const b = r.nonzero(-3, 3);
        const e = (s: number) => (s === 0 ? "n" : `n+${s}`);
        const top = sumTex([[1, `${P}^{${e(i)}}`], [b, `${Q}^{n}`]]);
        const bot = sumTex([[m, `${P}^{${e(j)}}`], [1, `${Q}^{${e(r.int(0, 1))}}`]]);
        const [tn, bn] = [P ** i, m * P ** j];
        const shifted = i > 0 ? `${P}^{${e(i)}} = ${tn} \\times ${P}^n` : `${P}^{${e(j)}} = ${P ** j} \\times ${P}^n`;
        return numeric({
          prompt: `다음 극한값을 구하세요.${FR}\n\n$$${LIM} \\frac{${top}}{${bot}}$$`,
          answer: tn / bn,
          hints: [`먼저 $${shifted}$으로 고쳐 써요.`, `그다음 밑이 가장 큰 $${P}^n$으로 분모와 분자를 나눠요.`],
          explain: `$${shifted}$이에요. 분모와 분자를 $${P}^n$으로 나누면 밑이 $${Q}$인 항은 0에 수렴하고, 분자에는 $${tn}$, 분모에는 ${josa(`$${bn}$`, "이/가")} 남아요. 그래서 극한값은 ${fj(tn, bn, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "converge-range",
      title: "수렴하게 하는 정수 x",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.int(2, 6);
        const kind = r.pick(["count", "max", "min"] as const);
        const ask = kind === "count" ? "정수 $x$의 개수를" : kind === "max" ? "정수 $x$ 가운데 가장 큰 값을" : "정수 $x$ 가운데 가장 작은 값을";
        const ans = kind === "count" ? 2 * b : kind === "max" ? a + b : a - b + 1;
        const tail =
          kind === "count"
            ? `이 범위의 정수는 $${a - b + 1}$부터 $${a + b}$까지 ${2 * b}개예요.`
            : kind === "max"
              ? `오른쪽 끝 $${a + b}$도 들어가니 가장 큰 정수는 ${josa(`$${a + b}$`, "이에요/예요")}.`
              : `왼쪽 끝 ${josa(`$${a - b}$`, "은/는")} 들어가지 않으니 가장 작은 정수는 ${josa(`$${a - b + 1}$`, "이에요/예요")}.`;
        return numeric({
          prompt: `수열 $\\left\\{ \\left(\\frac{x ${signed(-a)}}{${b}}\\right)^n \\right\\}$이 수렴하도록 하는 ${ask} 구하세요.`,
          answer: ans,
          hints: ["등비수열 $\\{r^n\\}$이 수렴할 조건은 $-1 < r \\le 1$이에요.", `$-1 < \\frac{x ${signed(-a)}}{${b}} \\le 1$을 풀어요. 양 끝의 등호에 주의해요.`],
          explain: `공비가 $\\frac{x ${signed(-a)}}{${b}}$이니 $-1 < \\frac{x ${signed(-a)}}{${b}} \\le 1$이어야 해요. 각 변에 ${josa(`$${b}$`, "을/를")} 곱하고 정리하면 ${josa(`$${num(a - b)} < x \\le ${num(a + b)}$`, "이에요/예요")}. ${tail}`,
        });
      },
    },
    {
      id: "disguised-ratio",
      title: "공비를 찾아 판단하기",
      level: 2,
      make: (r) => {
        const [p, q] = r.sample([2, 3, 4, 5, 6, 7], 2);
        const form = r.int(0, 4);
        let tex = "";
        let rn = 1;
        let rd = 1;
        let how = "";
        if (form === 0) {
          const neg = r.bool(0.4);
          tex = `\\frac{${neg ? `(-${p})` : p}^n}{${q}^n}`;
          [rn, rd] = [neg ? -p : p, q];
          how = `분모와 분자의 지수가 같으니 $\\left(${frac(rn, rd)}\\right)^n$으로 묶을 수 있어요`;
        } else if (form === 1) {
          tex = `\\frac{${p}^n}{${q}^{2n}}`;
          [rn, rd] = [p, q * q];
          how = `$${q}^{2n} = ${q * q}^n$이니 $\\left(${frac(rn, rd)}\\right)^n$이에요`;
        } else if (form === 2) {
          tex = `\\frac{${p}^{2n}}{${q}^n}`;
          [rn, rd] = [p * p, q];
          how = `$${p}^{2n} = ${p * p}^n$이니 $\\left(${frac(rn, rd)}\\right)^n$이에요`;
        } else if (form === 3) {
          tex = `\\frac{${p}^{n+1}}{${q}^n}`;
          [rn, rd] = [p, q];
          how = `$${p}^{n+1} = ${p} \\times ${p}^n$이니 $${p} \\times \\left(${frac(rn, rd)}\\right)^n$이에요`;
        } else {
          tex = `\\frac{${p}^n}{${q}^{n+1}}`;
          [rn, rd] = [p, q];
          how = `$${q}^{n+1} = ${q} \\times ${q}^n$이니 $\\frac{1}{${q}} \\times \\left(${frac(rn, rd)}\\right)^n$이에요`;
        }
        need(Math.abs(rn) !== rd);
        const v = rn / rd;
        return pickOne({
          prompt: `수열 $\\{a_n\\}$의 일반항이 $a_n = ${tex}$일 때, 이 수열은 어떻게 될까요?`,
          choices: RN,
          correct: rnAnswer(v),
          hints: ["$r^n$ 꼴로 고쳐 써서 공비 $r$을 찾아요.", "공비가 $-1 < r < 1$이면 0에 수렴해요."],
          explain: `${how}. 공비는 ${fj(rn, rd, "이에요/예요")}. ${rnWhy(v)}. 그래서 ${rnAnswer(v) === RN[3] ? "진동해요(발산)" : `${rnAnswer(v)}해요`}.`,
        });
      },
    },
    {
      id: "reverse-constant",
      title: "극한값으로 상수 정하기",
      level: 3,
      make: (r) => {
        const P = r.int(3, 6);
        const Q = r.int(2, P - 1);
        const up = r.bool();
        const a = up ? r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]) : P * r.pick([-4, -3, -2, 2, 3, 4]);
        const L = up ? a * P : a / P;
        const top = up ? `a \\times ${P}^{n+1} + ${Q}^n` : `a \\times ${P}^n + ${Q}^n`;
        const bot = up ? `${P}^n + ${Q}^n` : `${P}^{n+1} + ${Q}^n`;
        return numeric({
          prompt: `상수 $a$에 대하여 다음이 성립할 때, $a$의 값을 구하세요.\n\n$$${LIM} \\frac{${top}}{${bot}} = ${num(L)}$$`,
          answer: a,
          hints: [`$${P}^{n+1} = ${P} \\times ${P}^n$으로 고쳐 쓰고, 분모와 분자를 $${P}^n$으로 나눠요.`, "극한값을 $a$가 들어간 식으로 나타낸 다음 방정식을 풀어요."],
          explain: up
            ? `분모와 분자를 $${P}^n$으로 나누면 극한값은 $\\frac{${P}a + 0}{1 + 0} = ${P}a$예요. $${P}a = ${num(L)}$이므로 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`
            : `분모와 분자를 $${P}^n$으로 나누면 극한값은 $\\frac{a + 0}{${P} + 0} = \\frac{a}{${P}}$예요. $\\frac{a}{${P}} = ${num(L)}$이므로 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "x-cases",
      title: "x에 따라 달라지는 극한",
      level: 3,
      make: (r) => {
        const a = r.pick([3, 9, 15, -3, -9, -15, 21]);
        const s = r.pick([1, -1]);
        const x1 = r.pick([1, -1]);
        const k = r.pick([2, 3, 4, 5, -2, -3, -4, -5]);
        const f1 = (a * x1) / 3;
        const f2 = (s * (1 + a)) / 2;
        const ans = f1 + f2 + k;
        const x1Tex = `${x1 < 0 ? "-" : ""}\\frac{1}{3}`;
        return numeric({
          prompt: `함수 $f(x) = ${LIM} \\frac{x^{2n+1} ${a > 0 ? "+" : "-"} ${Math.abs(a)}x}{x^{2n} + 1}$에 대하여 $f\\left(${x1Tex}\\right) + f(${s}) + f(${k})$의 값을 구하세요.`,
          answer: ans,
          hints: ["$|x| < 1$, $|x| = 1$, $|x| > 1$로 나누어 생각해요.", "$|x| < 1$이면 $x^{2n}$은 0에 수렴해요. $|x| > 1$이면 분모와 분자를 $x^{2n}$으로 나눠요."],
          explain:
            `$|x| < 1$이면 $x^{2n}$과 $x^{2n+1}$이 0에 수렴해서 $f(x) = ${num(a)}x$이고, ${josa(`$f\\left(${x1Tex}\\right) = ${num(f1)}$`, "이에요/예요")}. ` +
            `$x = ${s}$이면 $x^{2n} = 1$, $x^{2n+1} = ${s}$이라 ${josa(`$f(${s}) = \\frac{${s * (1 + a)}}{2} = ${num(f2)}$`, "이에요/예요")}. ` +
            `$|x| > 1$이면 분모와 분자를 $x^{2n}$으로 나누어 $f(x) = x$이고 ${josa(`$f(${k}) = ${k}$`, "이에요/예요")}. 합은 ${josa(`$${num(f1)} ${signed(f2)} ${signed(k)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-over-term",
      title: "등비수열의 합과 일반항의 비",
      level: 3,
      make: (r) => {
        const a = r.int(1, 9);
        const q = r.int(2, 7);
        return numeric({
          prompt: `첫째항이 ${a}, 공비가 ${q}인 등비수열 $\\{a_n\\}$의 첫째항부터 제$n$항까지의 합을 $S_n$이라 할 때, $${LIM} \\frac{S_n}{a_n}$의 값을 구하세요.${FR}`,
          answer: q / (q - 1),
          hints: [`$a_n = ${sumTex([[a, `${q}^{n-1}`]])}$, $S_n = \\frac{${a}(${q}^n - 1)}{${q} - 1}$이에요.`, `분모와 분자를 $${q}^n$으로 나눠요.`],
          explain: `$\\frac{S_n}{a_n} = \\frac{${q}^n - 1}{${q - 1} \\times ${q}^{n-1}}$이에요. 분모와 분자를 $${q}^{n-1}$으로 나누면 $\\frac{${q} - \\left(\\frac{1}{${q}}\\right)^{n-1}}{${q - 1}}$이고, $\\left(\\frac{1}{${q}}\\right)^{n-1}$은 0에 수렴하니 극한값은 ${fj(q, q - 1, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
