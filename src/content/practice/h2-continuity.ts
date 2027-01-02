import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, linear, need, num, numeric, paren, pickOne, poly, range, signed } from "@/lib/practice";

const xMinus = (p: number) => linear([[1, "x"], [-p, ""]]);
const cases = (rows: [string, string][]) => `\\begin{cases} ${rows.map(([f, c]) => `${f} & (${c})`).join(" \\\\ ")} \\end{cases}`;

const set: PracticeSet = {
  conceptId: "h2-continuity",
  templates: [
    {
      id: "join-pieces",
      title: "이음매 맞추기",
      level: 1,
      make: (r) => {
        const a = r.int(-2, 3);
        const m = r.pick([1, 2, 3, -1, -2]);
        const p = r.nonzero(-5, 6);
        const L = m * a + p;
        const quad = r.bool();
        // 오른쪽 조각: x² + k 또는 nx + k
        const n = r.pick([2, 3, -1, -2, -3].filter((v) => v !== m));
        const base = quad ? a * a : n * a;
        const k = L - base;
        need(k !== 0 && Math.abs(k) <= 12);
        const right = quad ? "x^2 + k" : `${linear([[n, "x"]])} + k`;
        const rightAt = quad ? `${paren(a)}^2 + k` : `${n} \\times ${paren(a)} + k`;
        const leftAt = `${m === 1 ? "" : m === -1 ? "-" : `${m} \\times `}${paren(a)} ${signed(p)}`;
        return numeric({
          prompt: `함수 $f(x) = ${cases([[linear([[m, "x"], [p, ""]]), `x < ${num(a)}`], [right, `x \\ge ${num(a)}`]])}$에 대하여, $f(x)$가 $x = ${num(a)}$에서 연속이 되도록 하는 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`왼쪽 조각은 $x$가 $${num(a)}$에 다가갈 때 높이가 얼마로 다가가나요?`, `오른쪽 조각의 $x = ${num(a)}$에서의 값 $${rightAt}$가 그 높이와 같아야 해요.`],
          explain: `좌극한은 ${josa(`$${leftAt} = ${num(L)}$`, "이에요/예요")}. 우극한과 함숫값은 $${rightAt}$, 곧 $${linear([[base, ""], [1, "k"]])}$예요. 둘이 같아야 하니 $${linear([[base, ""], [1, "k"]])} = ${num(L)}$에서 ${josa(`$k = ${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rational-breaks",
      title: "유리함수가 끊어지는 곳",
      level: 1,
      make: (r) => {
        const p = r.int(-5, 5);
        const q = r.int(-5, 5);
        const c = r.int(-6, 6);
        need(p < q && c !== p && c !== q && c !== 0 && p + q !== 0 && p * q !== 0);
        const bottom = [1, -(p + q), p * q];
        const at = (...xs: number[]) => xs.map((x) => `$x = ${num(x)}$`).join(", ");
        const sorted = [p, q, c].sort((x, y) => x - y);
        return choice(r, {
          prompt: `함수 $f(x) = \\frac{${xMinus(c)}}{${poly(bottom)}}$에서 $f(x)$가 불연속인 $x$의 값을 모두 고른 것은?`,
          correct: at(p, q),
          wrong: [at(c), at(...sorted), at(-q, -p), at(p), at(q)],
          hints: ["유리함수는 분모가 0이 되는 곳에서만 끊어져요.", `분모를 인수분해하면 $${poly(bottom)} = (${xMinus(p)})(${xMinus(q)})$`],
          explain: `분모 $${poly(bottom)} = (${xMinus(p)})(${xMinus(q)})$의 값이 0이 되는 $x = ${num(p)}$, $x = ${num(q)}$에서 함숫값이 없어 불연속이에요. ${josa(`$x = ${num(c)}$`, "은/는")} 분자가 0이 될 뿐, 함숫값 0이 있으니 연속이에요.`,
        });
      },
    },
    {
      id: "which-condition",
      title: "연속의 세 조건",
      level: 1,
      make: (r) => {
        const a = r.int(-3, 4);
        const g = [r.pick([1, 2, -1, 3]), r.nonzero(-5, 5)];
        const L = evalPoly(g, a);
        const kind = r.pick(["undefined", "jump", "mismatch", "ok"]);
        const choices = ["조건 ①: 함숫값이 정의되지 않아서", "조건 ②: 극한값이 존재하지 않아서", "조건 ③: 극한값과 함숫값이 달라서", "불연속이 아니에요. 연속이에요"];
        const A = `$x = ${num(a)}$`;
        const fa = `$f(${num(a)})$`;
        const ask = (fx: string) => `함수 $f(x) = ${fx}$에 대하여, $f(x)$는 ${A}에서 불연속일까요? 불연속이라면 그 까닭은?`;
        const head = "연속이려면 ① 함숫값이 있고 ② 극한값이 있고 ③ 둘이 같아야 해요.";
        if (kind === "undefined") {
          const q = r.nonzero(-5, 5);
          need(q !== -a);
          const top = [1, q - a, -a * q];
          return pickOne({
            prompt: ask(`\\frac{${poly(top)}}{${xMinus(a)}}`),
            choices,
            correct: choices[0],
            hints: [head, `${josa(A, "을/를")} 넣으면 분모가 어떻게 되나요?`],
            explain: `${josa(A, "을/를")} 넣으면 분모가 0이라 함숫값 ${josa(fa, "이/가")} 정의되지 않아요. 약분하면 극한값 ${josa(`$${num(a + q)}$`, "은/는")} 있지만, 조건 ①부터 만족하지 않아 불연속이에요.`,
          });
        }
        if (kind === "jump") {
          const h = [r.pick([1, 2, -1, -2]), r.nonzero(-5, 5)];
          const R = evalPoly(h, a);
          need(R !== L && poly(h) !== poly(g));
          return pickOne({
            prompt: ask(cases([[poly(g), `x < ${num(a)}`], [poly(h), `x \\ge ${num(a)}`]])),
            choices,
            correct: choices[1],
            hints: [head, "좌극한과 우극한을 따로 구해 비교해요."],
            explain: `좌극한은 $${num(L)}$, 우극한은 ${josa(`$${num(R)}$`, "으로/로")} 서로 달라요. 극한값이 존재하지 않으니 조건 ②를 만족하지 않아 불연속이에요. (함숫값 ${josa(`$f(${num(a)}) = ${num(R)}$`, "은/는")} 정의되어 있어요.)`,
          });
        }
        const c = kind === "ok" ? L : L + r.nonzero(-4, 4);
        return pickOne({
          prompt: ask(cases([[poly(g), `x \\ne ${num(a)}`], [num(c), `x = ${num(a)}`]])),
          choices,
          correct: kind === "ok" ? choices[3] : choices[2],
          hints: [head, `함숫값 ${josa(fa, "과/와")} 극한값 $\\lim_{x \\to ${num(a)}} f(x)$의 값을 각각 구해 비교해요.`],
          explain:
            kind === "ok"
              ? `함숫값은 $f(${num(a)}) = ${num(c)}$, 극한값도 $${poly(g)}$에 ${josa(A, "을/를")} 넣은 ${josa(`$${num(L)}$`, "이에요/예요")}. 세 조건을 모두 만족하니 연속이에요.`
              : `함숫값은 ${josa(`$f(${num(a)}) = ${num(c)}$`, "으로/로")} 정의되어 있고, 극한값은 $${poly(g)}$에 ${josa(A, "을/를")} 넣은 ${josa(`$${num(L)}$`, "으로/로")} 존재해요. 하지만 두 값이 달라서 조건 ③을 만족하지 않아 불연속이에요.`,
        });
      },
    },
    {
      id: "fill-hole",
      title: "구멍 메우기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-4, 5);
        const q = r.nonzero(-6, 6);
        need(q !== -a);
        const top = [1, q - a, -a * q];
        return numeric({
          prompt: `함수 $f(x) = ${cases([[`\\frac{${poly(top)}}{${xMinus(a)}}`, `x \\ne ${num(a)}`], ["k", `x = ${num(a)}`]])}$에 대하여, $f(x)$가 모든 실수에서 연속이 되도록 하는 상수 $k$의 값을 구하세요.`,
          answer: a + q,
          hints: [`$x = ${num(a)}$에서 연속이려면 $k$가 극한값과 같아야 해요.`, `분자를 인수분해하면 $(${xMinus(a)})(${xMinus(-q)})$`],
          explain: `$x \\ne ${num(a)}$일 때 $f(x) = \\frac{(${xMinus(a)})(${xMinus(-q)})}{${xMinus(a)}} = ${xMinus(-q)}$ 꼴이라 극한값은 ${josa(`$${num(a)} ${signed(q)} = ${num(a + q)}$`, "이에요/예요")}. 연속이려면 함숫값이 극한값과 같아야 하니 ${josa(`$k = ${num(a + q)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ivt-interval",
      title: "실근이 있는 구간",
      level: 2,
      make: (r) => {
        const p = r.int(1, 5);
        const q = r.int(-12, 12);
        const c = [1, 0, p, q];
        const f = (x: number) => evalPoly(c, x);
        const xs = range(-2, 2);
        need(xs.every((x) => f(x) !== 0) && f(-2) < 0 && f(2) > 0);
        const i = range(0, 3).find((k) => f(xs[k]) < 0 && f(xs[k + 1]) > 0) ?? -1;
        need(i >= 0);
        const choices = range(0, 3).map((k) => `$(${num(xs[k])}, ${num(xs[k + 1])})$`);
        return pickOne({
          prompt: `방정식 $${poly(c)} = 0$의 실근이 반드시 있는 구간은?`,
          choices,
          correct: choices[i],
          hints: [`${josa(`$f(x) = ${poly(c)}$`, "으로/로")} 놓고 구간의 양 끝을 넣어 부호를 봐요.`, "다항함수는 연속이니, 양 끝의 부호가 다른 구간에 실근이 있어요."],
          explain: `${josa(`$f(x) = ${poly(c)}$`, "이라/라")} 하면 ${josa(xs.map((x) => `$f(${num(x)}) = ${num(f(x))}$`).join(", "), "이에요/예요")}. ${josa(`$f(${num(xs[i])})$`, "은/는")} 음수, ${josa(`$f(${num(xs[i + 1])})$`, "은/는")} 양수로 부호가 다르고 $f(x)$는 연속이니, 사잇값 정리로 ${choices[i]}에 실근이 있어요.`,
        });
      },
    },
    {
      id: "ivt-value",
      title: "반드시 지나는 높이",
      level: 2,
      make: (r) => {
        const a = r.int(-3, 3);
        const b = a + r.int(2, 5);
        const fa = r.int(-9, 9);
        const fb = r.int(-9, 9);
        const [lo, hi] = [Math.min(fa, fb), Math.max(fa, fb)];
        need(hi - lo >= 3);
        const inside = r.int(lo + 1, hi - 1);
        const v = (x: number) => `$${num(x)}$`;
        return choice(r, {
          prompt: `함수 $f(x)$가 닫힌구간 $[${num(a)}, ${num(b)}]$에서 연속이고 $f(${num(a)}) = ${num(fa)}$, ${josa(`$f(${num(b)}) = ${num(fb)}$`, "이에요/예요")}. 다음 중 $f(c) = k$인 $c$가 열린구간 $(${num(a)}, ${num(b)})$에 **반드시** 있다고 말할 수 있는 $k$의 값은?`,
          correct: v(inside),
          wrong: [v(hi + r.int(1, 3)), v(lo - r.int(1, 3)), v(hi + 5), v(lo - 5)],
          hints: ["사잇값 정리: 연속인 함수는 양 끝의 함숫값 사이에 있는 모든 값을 적어도 한 번 지나요.", `${josa(v(lo), "과/와")} ${v(hi)} 사이에 있는 값을 찾아요.`],
          explain: `${josa(v(inside), "은/는")} ${josa(`$f(${num(a)}) = ${num(fa)}$`, "과/와")} $f(${num(b)}) = ${num(fb)}$ 사이의 값이니, 사잇값 정리로 $f(c) = ${num(inside)}$인 $c$가 적어도 하나 있어요. 나머지 값은 두 함숫값 사이에 있지 않아서 보장되지 않아요.`,
        });
      },
    },
    {
      id: "count-roots",
      title: "부호 변화로 실근 세기",
      level: 2,
      make: (r) => {
        const start = r.int(-3, 1);
        const n = r.int(4, 5);
        const xs = range(start, start + n);
        const vals = xs.map(() => r.nonzero(-7, 7));
        const changes = range(0, n - 1).filter((i) => vals[i] * vals[i + 1] < 0);
        need(changes.length >= 2);
        return numeric({
          prompt: `연속함수 $f(x)$에 대하여 ${xs.map((x, i) => `$f(${num(x)}) = ${num(vals[i])}$`).join(", ")}일 때, 방정식 $f(x) = 0$은 열린구간 $(${num(xs[0])}, ${num(xs[n])})$에서 적어도 몇 개의 실근을 가질까요?`,
          answer: changes.length,
          unit: "개",
          hints: ["이웃한 두 함숫값의 부호가 다르면 그 사이에 실근이 적어도 하나 있어요.", "부호가 바뀌는 구간이 몇 개인지 세요."],
          explain: `부호가 바뀌는 구간을 찾으면 ${changes.map((i) => `$(${num(xs[i])}, ${num(xs[i + 1])})$`).join(", ")}, 모두 ${changes.length}개예요. $f(x)$가 연속이니 사잇값 정리로 구간마다 실근이 적어도 하나씩 있어서, 실근은 적어도 ${changes.length}개예요.`,
        });
      },
    },
    {
      id: "bisection",
      title: "반씩 좁혀 근 가두기",
      level: 3,
      make: (r) => {
        const N = r.int(2, 40);
        const m = Math.floor(Math.sqrt(N));
        need(m * m !== N);
        const steps = r.int(2, 3);
        const f = (x: number) => x * x - N;
        let [lo, hi] = [m, m + 1];
        const log: string[] = [];
        for (let i = 0; i < steps; i++) {
          const mid = (lo + hi) / 2;
          const neg = f(mid) < 0;
          if (neg) lo = mid;
          else hi = mid;
          log.push(`가운데 $${num(mid)}$에서 ${josa(`$f(${num(mid)}) = ${num(f(mid))}$`, "으로/로")} ${neg ? "음수" : "양수"}이니 ${neg ? "오른쪽" : "왼쪽"} 반인 $[${num(lo)}, ${num(hi)}]$만 남겨요.`);
        }
        const askLeft = r.bool();
        return numeric({
          prompt: `함수 ${josa(`$f(x) = x^2 - ${N}$`, "은/는")} $f(${m}) < 0$, $f(${m + 1}) > 0$이에요. 닫힌구간 $[${m}, ${m + 1}]$에서 시작해, 구간을 반으로 나눠 양 끝의 부호가 다른 쪽을 고르는 일을 ${steps}번 했어요. 남은 구간의 ${askLeft ? "왼쪽" : "오른쪽"} 끝을 소수로 답하세요.`,
          answer: askLeft ? lo : hi,
          hints: ["가운데 값을 $f(x)$에 넣어 부호를 봐요.", "가운데 값이 음수면 오른쪽 반을, 양수면 왼쪽 반을 남겨요. 양 끝의 부호가 달라야 하니까요."],
          explain: `${log.join(" ")} 그래서 남은 구간의 ${askLeft ? "왼쪽" : "오른쪽"} 끝은 ${josa(`$${num(askLeft ? lo : hi)}$`, "이에요/예요")}. 근 ${josa(`$\\sqrt{${N}}$`, "이/가")} 이 구간 안에 있어요.`,
        });
      },
    },
    {
      id: "two-constants",
      title: "구멍을 메우는 두 상수",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-3, 4);
        const c = r.nonzero(-6, 6);
        const [a, e, b] = [c - p, -p * c, p + c];
        need(a !== 0 && c !== -p && Math.abs(a) !== 1);
        const ask = r.pick(["a + b", "a + b", "ab"]);
        const ans = ask === "ab" ? a * b : a + b;
        const top = `x^2 + ax ${signed(e)}`;
        return numeric({
          prompt: `함수 $f(x) = ${cases([[`\\frac{${top}}{${xMinus(p)}}`, `x \\ne ${num(p)}`], ["b", `x = ${num(p)}`]])}$에 대하여, $f(x)$가 $x = ${num(p)}$에서 연속일 때 상수 $a$, $b$에 대하여 $${ask}$의 값을 구하세요.`,
          answer: ans,
          hints: [`분모가 0으로 가는데 극한값이 있으려면 분자도 $x = ${num(p)}$에서 0이어야 해요.`, "그렇게 구한 $a$를 넣고 약분해서 극한값을 구해요. 그 값이 $b$예요."],
          explain: `연속이면 극한값이 있어야 하니 분자가 $x = ${num(p)}$에서 0이에요. $${paren(p)}^2 + ${paren(p)} \\times a ${signed(e)} = 0$에서 ${josa(`$a = ${num(a)}$`, "이에요/예요")}. 그러면 $\\frac{${poly([1, a, e])}}{${xMinus(p)}} = ${xMinus(-c)}$ 꼴이라 극한값은 $${num(p)} ${signed(c)} = ${num(b)}$이고, 연속이려면 ${josa(`$b = ${num(b)}$`, "이에요/예요")}. 그래서 ${josa(`$${ask} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
