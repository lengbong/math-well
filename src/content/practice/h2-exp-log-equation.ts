import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, poly, signed, type Rng } from "@/lib/practice";

/** 밑: inv면 1/b */
interface Base {
  b: number;
  inv: boolean;
}
const baseTex = (a: Base) => (a.inv ? `\\frac{1}{${a.b}}` : `${a.b}`);
const powTex = (a: Base, e: string) => (a.inv ? `\\left(\\frac{1}{${a.b}}\\right)^{${e}}` : `${a.b}^{${e}}`);
const pickBase = (r: Rng, bs: number[] = [2, 3], invP = 0.45): Base => ({ b: r.pick(bs), inv: r.bool(invP) });
/** a^t 의 값을 식으로(정수나 분수) */
const valTex = (a: Base, t: number) => {
  const k = a.inv ? -t : t;
  return k >= 0 ? `${a.b ** k}` : `\\frac{1}{${a.b ** -k}}`;
};
type Sign = "<" | ">" | "\\le" | "\\ge";
const FLIP: Record<Sign, Sign> = { "<": ">", ">": "<", "\\le": "\\ge", "\\ge": "\\le" };
const isPowerOf = (x: number, a: number) => {
  let v = 1;
  while (v < x) v *= a;
  return v === x;
};
/** x + p (p = 0이면 x) */
const xp = (p: number) => linear([[1, "x"], [p, ""]]);
/** 상용로그 값(소수 넷째 자리까지) */
const RATES: [number, string, string][] = [
  [2, "1.02", "0.0086"], [3, "1.03", "0.0128"], [4, "1.04", "0.0170"], [5, "1.05", "0.0212"], [6, "1.06", "0.0253"],
  [7, "1.07", "0.0294"], [8, "1.08", "0.0334"], [10, "1.1", "0.0414"], [20, "1.2", "0.0792"], [50, "1.5", "0.1761"],
];
const TARGETS: [number, string][] = [[2, "0.3010"], [3, "0.4771"], [5, "0.6990"], [10, "1"]];

const set: PracticeSet = {
  conceptId: "h2-exp-log-equation",
  templates: [
    {
      id: "exp-equation-basic",
      title: "밑을 같게 하는 지수방정식",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 2, 3, 5]);
        const c = r.pick([1, 1, 2, 3]);
        const x = r.nonzero(-3, 5);
        const p = r.nonzero(-5, 5);
        const e = c * x + p;
        need(e !== 0 && e !== 1 && e >= -3 && a ** Math.abs(e) <= 700);
        const rhs = e > 0 ? `${a ** e}` : `\\frac{1}{${a ** -e}}`;
        const ex = linear([[c, "x"], [p, ""]]);
        return numeric({
          prompt: `방정식 $${a}^{${ex}} = ${rhs}$의 해를 구하세요.`,
          answer: x,
          hints: [`오른쪽 수를 ${a}의 거듭제곱으로 나타내요.`, "밑이 같으면 지수끼리 같아요."],
          explain: `$${rhs} = ${a}^{${e}}$이니 지수끼리 같아서 ${josa(`$${ex} = ${num(e)}$`, "이에요/예요")}. 풀면 ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "log-equation-basic",
      title: "로그방정식의 기본",
      level: 1,
      make: (r) => {
        const a = r.int(2, 5);
        const c = r.int(1, 4);
        const p = r.nonzero(-7, 7);
        const v = a ** c;
        const x = v - p;
        need(v <= 130 && x !== 0);
        return numeric({
          prompt: `방정식 $\\log_{${a}}(${xp(p)}) = ${c}$의 해를 구하세요.`,
          answer: x,
          hints: ["$\\log_{a} N = c$이면 $N = a^{c}$이에요.", "구한 해가 진수를 양수로 만드는지도 확인해요."],
          explain: `로그의 뜻에서 ${josa(`$${xp(p)} = ${a}^{${c}} = ${v}$`, "이에요/예요")}. 그래서 $x = ${num(x)}$이고, 이때 진수는 ${josa(v, "으로/로")} 양수라서 해가 맞아요.`,
        });
      },
    },
    {
      id: "exp-to-log",
      title: "밑을 같게 할 수 없을 때",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const k = r.int(2, 30);
        need(a !== k && !isPowerOf(k, a) && !isPowerOf(a, k));
        return choice(r, {
          prompt: `방정식 $${a}^{x} = ${k}$의 해는?`,
          correct: `$x = \\log_{${a}} ${k}$`,
          wrong: [`$x = \\log_{${k}} ${a}$`, `$x = \\frac{${k}}{${a}}$`, `$x = \\sqrt[${a}]{${k}}$`, `$x = ${k}^{${a}}$`, `$x = ${k - a}$`],
          hints: [`${josa(k, "은/는")} ${a}의 거듭제곱으로 딱 떨어지지 않아요.`, "$a^{x} = k$의 해는 로그의 뜻 그대로 $x = \\log_{a} k$예요."],
          explain: `${josa(a, "을/를")} 몇 제곱해야 ${josa(k, "이/가")} 되는지가 바로 ${josa(`$\\log_{${a}} ${k}$`, "이에요/예요")}. $k > 0$이면 $a^{x} = k$의 해는 $x = \\log_{a} k$ 하나예요.`,
        });
      },
    },
    {
      id: "exp-equation-two-bases",
      title: "밑이 다른 지수방정식",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 2, 3]);
        const [i, j] = [r.int(1, a === 2 ? 5 : 4), r.int(1, a === 2 ? 5 : 4)];
        const [p, q] = [r.int(-5, 5), r.int(-5, 5)];
        need(i !== j && p !== q && (j * q - i * p) % (i - j) === 0);
        const x = (j * q - i * p) / (i - j);
        need(x !== 0 && Math.abs(x) <= 12 && (i !== 1 || j !== 1));
        const side = (k: number, s: number) => (k === 1 ? xp(s) : s === 0 ? `${k}x` : `${k}(${xp(s)})`);
        return numeric({
          prompt: `방정식 $${a ** i}^{${xp(p)}} = ${a ** j}^{${xp(q)}}$의 해를 구하세요.`,
          answer: x,
          hints: [`${josa(a ** i, "과/와")} ${a ** j} 모두 ${a}의 거듭제곱이에요.`, "양쪽의 밑을 같게 만든 다음 지수끼리 같다고 놓아요."],
          explain: `양쪽을 밑 ${josa(a, "으로/로")} 쓰면 $${a}^{${side(i, p)}} = ${a}^{${side(j, q)}}$이에요. 지수끼리 같으니 $${side(i, p)} = ${side(j, q)}$이고, 풀면 ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exp-inequality",
      title: "지수부등식",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3, 5]);
        const s = r.pick<Sign>(["<", ">", "\\le", "\\ge"]);
        const t = r.nonzero(-3, 4);
        const p = r.bool(0.4) ? 0 : r.nonzero(-4, 4);
        const v = t - p;
        need(v !== 0 && a.b ** Math.abs(t) <= 130);
        const out = a.inv ? FLIP[s] : s;
        return choice(r, {
          prompt: `부등식 $${powTex(a, xp(p))} ${s} ${valTex(a, t)}$의 해는?`,
          correct: `$x ${out} ${num(v)}$`,
          wrong: [`$x ${FLIP[out]} ${num(v)}$`, `$x ${out} ${num(-v)}$`, `$x ${FLIP[out]} ${num(-v)}$`, `$x ${out} ${num(t + p)}$`],
          hints: [`오른쪽 수를 밑이 $${baseTex(a)}$인 거듭제곱으로 나타내요.`, a.inv ? "밑이 1보다 작으면 지수를 비교할 때 부등호 방향이 바뀌어요." : "밑이 1보다 크면 지수를 비교해도 부등호 방향이 그대로예요."],
          explain: `$${valTex(a, t)} = ${powTex(a, num(t))}$이니 $${powTex(a, xp(p))} ${s} ${powTex(a, num(t))}$이에요. 밑이 1보다 ${a.inv ? "작아서 부등호 방향이 **바뀌어**" : "커서 부등호 방향이 그대로라"} ${josa(`$${xp(p)} ${out} ${num(t)}$${p === 0 ? "" : `, 곧 $x ${out} ${num(v)}$`}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "log-equation-extraneous",
      title: "가짜 해를 걸러내는 로그방정식",
      level: 2,
      make: (r) => {
        const [a, c, u, v] = r.pick([
          [2, 2, 1, 4], [2, 2, 4, 1], [2, 3, 1, 8], [2, 3, 2, 4], [2, 3, 4, 2], [2, 4, 2, 8], [2, 4, 8, 2], [2, 4, 1, 16], [3, 1, 1, 3], [3, 2, 1, 9], [3, 2, 9, 1],
          [3, 3, 3, 9], [3, 3, 9, 3], [6, 1, 2, 3], [6, 1, 1, 6], [6, 2, 4, 9], [6, 2, 3, 12], [6, 2, 2, 18], [10, 1, 2, 5], [10, 1, 5, 2], [10, 2, 4, 25], [10, 2, 5, 20], [5, 1, 1, 5],
        ]);
        const x0 = r.nonzero(-3, 7);
        const [p, q] = [u - x0, v - x0];
        const x1 = x0 - u - v;
        need(x1 !== 0);
        const arg = (s: number) => (s === 0 ? "x" : `(${xp(s)})`);
        const lower = Math.max(-p, -q);
        return numeric({
          prompt: `방정식 $\\log_{${a}} ${arg(p)} + \\log_{${a}} ${arg(q)} = ${c}$의 해를 구하세요.`,
          answer: x0,
          hints: ["먼저 진수 조건(두 진수가 모두 양수)을 적어 둬요.", "로그의 합을 진수의 곱으로 묶어 이차방정식을 풀고, 진수 조건에 맞지 않는 해는 버려요."],
          explain: `진수 조건은 ${josa(`$x > ${num(lower)}$`, "이에요/예요")}. 로그를 묶으면 $${q === 0 ? `x${arg(p)}` : `${arg(p)}${arg(q)}`} = ${a ** c}$, 곧 $${poly([1, p + q, p * q - a ** c])} = 0$이고 $(${xp(-x0)})(${xp(-x1)}) = 0$이에요. ${josa(`$x = ${num(x1)}$`, "은/는")} 진수 조건에 맞지 않으니 해는 $x = ${num(x0)}$뿐이에요.`,
        });
      },
    },
    {
      id: "log-inequality",
      title: "로그부등식",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3]);
        const s = r.pick<Sign>(["<", ">", "\\le", "\\ge"]);
        const e = r.int(1, 4);
        const c = a.inv ? -e : e;
        const p = r.int(-5, 5);
        const K = p + a.b ** e;
        need(a.b ** e <= 81 && K !== 0 && p !== 0);
        const out = a.inv ? FLIP[s] : s;
        const bounded = out === "<" || out === "\\le";
        const arg = `(${xp(-p)})`;
        const correct = bounded ? `$${num(p)} < x ${out} ${num(K)}$` : `$x ${out} ${num(K)}$`;
        return choice(r, {
          prompt: `부등식 $\\log_{${baseTex(a)}} ${arg} ${s} ${num(c)}$의 해는?`,
          correct,
          wrong: bounded
            ? [`$x ${out} ${num(K)}$`, `$x ${FLIP[out]} ${num(K)}$`, `$x > ${num(p)}$`, `$${num(p)} < x ${out} ${num(p + e)}$`]
            : [`$x ${FLIP[out]} ${num(K)}$`, `$${num(p)} < x ${FLIP[out]} ${num(K)}$`, `$x > ${num(p)}$`, `$x ${out} ${num(-K)}$`],
          hints: ["진수 조건부터 적어요. 진수는 양수여야 해요.", a.inv ? "밑이 1보다 작으면 진수를 비교할 때 부등호 방향이 바뀌어요." : "밑이 1보다 크면 진수를 비교해도 부등호 방향이 그대로예요."],
          explain:
            `진수 조건은 ${josa(`$x > ${num(p)}$`, "이에요/예요")}. $${num(c)} = \\log_{${baseTex(a)}} ${a.b ** e}$이고 밑이 1보다 ${a.inv ? "작아서 부등호 방향이 **바뀌니**" : "커서 부등호 방향이 그대로이니"} $${xp(-p)} ${out} ${a.b ** e}$, 곧 ${josa(`$x ${out} ${num(K)}$`, "이에요/예요")}. ` +
            (bounded ? `진수 조건과 함께 쓰면 ${josa(correct, "이에요/예요")}.` : `이 범위는 진수 조건도 만족해요.`),
        });
      },
    },
    {
      id: "substitution",
      title: "한 덩어리로 보는 지수방정식",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 2, 3]);
        const two = r.bool(0.5);
        const i = r.int(two ? 0 : 1, a === 2 ? 4 : 2);
        const j = r.int(1, a === 2 ? 4 : 3);
        const n = r.int(1, 6);
        need(!two || i < j);
        const t1 = a ** i;
        const t2 = two ? a ** j : -n;
        const [S, P] = [t1 + t2, t1 * t2];
        need(S !== 0 && Math.abs(P) <= 300);
        const mid = Math.abs(S) === 1 ? `${a}^{x}` : `${Math.abs(S)} \\cdot ${a}^{x}`;
        const eq = `${a * a}^{x} ${S > 0 ? "-" : "+"} ${mid} ${signed(P)} = 0`;
        const fact = `(t ${signed(-t1)})(t ${signed(-t2)}) = 0`;
        return numeric({
          prompt: `방정식 $${eq}$의 ${two ? "모든 실근의 합을" : "실근을"} 구하세요.`,
          answer: two ? i + j : i,
          hints: [`$${a * a}^{x} = (${a}^{x})^{2}$이에요. $${a}^{x} = t$로 놓아 보세요.`, `$t = ${a}^{x}$는 언제나 양수예요.`],
          explain:
            `$${a}^{x} = t$ ($t > 0$)라 하면 $${poly([1, -S, P], "t")} = 0$, 곧 $${fact}$이에요. ` +
            (two
              ? `$t = ${t1}$ 또는 $t = ${t2}$이고 둘 다 양수예요. $${a}^{x} = ${t1}$에서 $x = ${i}$, $${a}^{x} = ${t2}$에서 $x = ${j}$이니 합은 ${josa(i + j, "이에요/예요")}.`
              : `$t = ${t1}$ 또는 $t = ${num(t2)}$인데, $t > 0$이어야 하니 $t = ${t1}$만 돼요. $${a}^{x} = ${t1}$에서 ${josa(`$x = ${i}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "growth-years",
      title: "몇 배가 되는 데 걸리는 시간",
      level: 3,
      make: (r) => {
        const [pct, rate, lr] = r.pick(RATES);
        const [K, lk] = r.pick(TARGETS);
        const ratio = Number(lk) / Number(lr);
        const n = Math.ceil(ratio);
        const part = ratio - Math.floor(ratio);
        need(part > 0.05 && part < 0.95 && n <= 60 && Math.ceil(Math.log(K) / Math.log(Number(rate))) === n);
        const given = K === 10 ? josa(`$\\log ${rate} = ${lr}$`, "으로/로") : `$\\log ${K} = ${lk}$, ${josa(`$\\log ${rate} = ${lr}$`, "으로/로")}`;
        const deposit = `어느 예금은 해마다 ${pct}%씩 이자가 붙어(복리) 해마다 $${rate}$배가 돼요. 예금이 처음의 ${K}배 이상이 되는 것은 최소 몇 년 뒤일까요?`;
        const grow = (what: string, short: string) => `${what} 해마다 ${pct}%씩 늘어 해마다 $${rate}$배가 돼요. ${short} 처음의 ${K}배 이상이 되는 것은 최소 몇 년 뒤일까요?`;
        const story = r.pick(
          pct <= 5
            ? [deposit, grow("어느 도시의 인구가", "인구가")]
            : pct <= 10
              ? [deposit, grow("어느 회사의 매출이", "매출이")]
              : [grow("어느 누리집의 회원 수가", "회원 수가"), grow("어느 회사의 매출이", "매출이")],
        );
        return numeric({
          prompt: `${story} (단, ${given} 계산해요.)`,
          answer: n,
          unit: "년",
          hints: [`$n$년 뒤에는 처음의 $${rate}^{n}$배예요. 부등식 $${rate}^{n} \\ge ${K}$에서 $n$의 범위를 구해요.`, "양변에 상용로그를 취하면 지수 $n$이 앞으로 나와요."],
          explain: `$${rate}^{n} \\ge ${K}$의 양변에 상용로그를 취하면 $n \\times ${lr} \\ge ${lk}$, 곧 $n \\ge ${(Math.floor(ratio * 100) / 100).toFixed(2)}\\cdots$이에요. $n$은 자연수이니 최소 ${n}년이에요.`,
        });
      },
    },
  ],
};
export default set;
