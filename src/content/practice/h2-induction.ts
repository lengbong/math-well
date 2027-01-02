import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, range } from "@/lib/practice";

/** a_{n+1} = p·a_n + q 를 첫째항부터 n항까지 실제로 돌린 수열 */
function run(a1: number, p: number, q: number, n: number): number[] {
  const xs = [a1];
  while (xs.length < n) xs.push(p * xs[xs.length - 1] + q);
  return xs;
}
const rule = (p: number, q: number) => `a_{n+1} = ${linear([[p, "a_n"], [q, ""]])}`;

/** 수학적 귀납법 (ii)단계에서 양변에 더하는 항 */
const ADD_TERM: { p: string; add: string; wrong: string[] }[] = [
  { p: "1 + 2 + 3 + \\cdots + n = \\frac{n(n+1)}{2}", add: "k + 1", wrong: ["k", "k + 2", "2k + 1", "(k+1)^2"] },
  { p: "1 + 3 + 5 + \\cdots + (2n-1) = n^2", add: "2k + 1", wrong: ["2k - 1", "k + 1", "(k+1)^2", "2k + 3"] },
  { p: "2 + 4 + 6 + \\cdots + 2n = n(n+1)", add: "2(k+1)", wrong: ["2k", "k + 1", "2k + 1", "2(k+2)"] },
  { p: "1^2 + 2^2 + 3^2 + \\cdots + n^2 = \\frac{n(n+1)(2n+1)}{6}", add: "(k+1)^2", wrong: ["k^2", "k + 1", "2k + 1", "(k+2)^2"] },
  { p: "1^3 + 2^3 + 3^3 + \\cdots + n^3 = \\left\\{\\frac{n(n+1)}{2}\\right\\}^2", add: "(k+1)^3", wrong: ["k^3", "(k+1)^2", "3k + 1", "(k+2)^3"] },
  { p: "1 \\cdot 2 + 2 \\cdot 3 + \\cdots + n(n+1) = \\frac{n(n+1)(n+2)}{3}", add: "(k+1)(k+2)", wrong: ["k(k+1)", "(k+1)^2", "k + 2", "(k+2)(k+3)"] },
  { p: "1 + 2 + 2^2 + \\cdots + 2^{n-1} = 2^n - 1", add: "2^k", wrong: ["2^{k+1}", "2^{k-1}", "2k", "2^k - 1"] },
  { p: "1 + 4 + 7 + \\cdots + (3n-2) = \\frac{n(3n-1)}{2}", add: "3k + 1", wrong: ["3k - 2", "3k - 1", "3k + 3", "k + 1"] },
  { p: "\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\cdots + \\frac{1}{n(n+1)} = \\frac{n}{n+1}", add: "\\frac{1}{(k+1)(k+2)}", wrong: ["\\frac{1}{k(k+1)}", "\\frac{1}{k+1}", "\\frac{1}{k+2}", "\\frac{k+1}{k+2}"] },
  { p: "3 + 3^2 + 3^3 + \\cdots + 3^n = \\frac{3(3^n - 1)}{2}", add: "3^{k+1}", wrong: ["3^k", "3(k+1)", "3^{k+2}", "3^k + 1"] },
  { p: "1 + 5 + 9 + \\cdots + (4n-3) = n(2n-1)", add: "4k + 1", wrong: ["4k - 3", "4k - 1", "4k + 4", "k + 1"] },
  { p: "1 \\cdot 3 + 2 \\cdot 4 + \\cdots + n(n+2) = \\frac{n(n+1)(2n+7)}{6}", add: "(k+1)(k+3)", wrong: ["k(k+2)", "(k+1)(k+2)", "(k+2)^2", "(k+2)(k+4)"] },
];

const set: PracticeSet = {
  conceptId: "h2-induction",
  templates: [
    {
      id: "recursive-compute",
      title: "다음 항 기계 돌리기",
      level: 1,
      make: (r) => {
        const p = r.pick([2, 2, 3, -2]);
        const q = r.nonzero(-5, 5);
        const a1 = r.int(1, 5);
        const n = r.int(4, 5);
        const xs = run(a1, p, q, n);
        need(new Set(xs).size === n && Math.abs(xs[n - 1]) <= 500);
        return numeric({
          prompt: `$a_1 = ${a1}$, ${josa(`$${rule(p, q)}$`, "으로/로")} 정의된 수열에서 $a_{${n}}$의 값을 구하세요.`,
          answer: xs[n - 1],
          hints: [`${josa(`$a_1 = ${a1}$`, "을/를")} 규칙에 넣으면 ${josa(`$a_2 = ${p} \\times ${a1} ${q < 0 ? "-" : "+"} ${Math.abs(q)} = ${num(xs[1])}$`, "이에요/예요")}.`, "나온 항을 다시 규칙에 넣어 다음 항을 구해요."],
          explain: `${range(2, n)
            .map((k) => `$a_{${k}} = ${p} \\times ${paren(xs[k - 2])} ${q < 0 ? "-" : "+"} ${Math.abs(q)} = ${num(xs[k - 1])}$`)
            .join(", ")} 차례로 구해요. 답은 ${josa(`$a_{${n}} = ${num(xs[n - 1])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "identify",
      title: "어떤 수열인지 알아보기",
      level: 1,
      make: (r) => {
        const arith = r.bool();
        const a1 = r.int(1, 9);
        const v = arith ? r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]) : r.pick([-3, -2, 2, 3, 4, 5]);
        need(a1 !== v && a1 !== -v);
        const alt = r.bool();
        const ruleTex = arith
          ? alt
            ? `a_{n+1} - a_n = ${num(v)}`
            : `a_{n+1} = ${linear([[1, "a_n"], [v, ""]])}`
          : alt
            ? `a_{n+1} \\div a_n = ${num(v)}`
            : `a_{n+1} = ${num(v)}a_n`;
        const ar = (x: number) => `공차가 $${num(x)}$인 등차수열`;
        const ge = (x: number) => `공비가 $${num(x)}$인 등비수열`;
        const xs = range(0, 3).map((k) => (arith ? a1 + k * v : a1 * v ** k));
        return choice(r, {
          prompt: `$a_1 = ${a1}$, ${josa(`$${ruleTex}$`, "으로/로")} 정의된 수열은 어떤 수열일까요?`,
          correct: arith ? ar(v) : ge(v),
          wrong: arith ? [ge(v), ar(a1), ar(-v), ge(a1)] : [ar(v), ge(a1), ge(-v), ar(a1)],
          hints: ["규칙이 앞의 항에 무엇을 하나요? 더하기인가요, 곱하기인가요?", "$a_{n+1} - a_n$이 일정하면 등차수열, $a_{n+1} \\div a_n$이 일정하면 등비수열이에요."],
          explain: arith
            ? `앞의 항에 늘 ${josa(`$${num(v)}$`, "을/를")} 더하니 첫째항 ${a1}, ${ar(v)}이에요. 실제로 ${josa(`$${xs.map(num).join(", ")}, \\dots$`, "이에요/예요")}.`
            : `앞의 항에 늘 ${josa(`$${num(v)}$`, "을/를")} 곱하니 첫째항 ${a1}, ${ge(v)}이에요. 실제로 ${josa(`$${xs.map(num).join(", ")}, \\dots$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-term-rule",
      title: "앞의 두 항을 쓰는 규칙",
      level: 1,
      make: (r) => {
        const a1 = r.int(1, 5);
        const a2 = r.int(1, 6);
        const n = r.int(6, 8);
        const xs = [a1, a2];
        while (xs.length < n) xs.push(xs[xs.length - 1] + xs[xs.length - 2]);
        return numeric({
          prompt: `$a_1 = ${a1}$, $a_2 = ${a2}$, $a_{n+2} = a_{n+1} + a_n$으로 정의된 수열에서 $a_{${n}}$의 값을 구하세요.`,
          answer: xs[n - 1],
          hints: ["바로 앞의 두 항을 더하면 다음 항이에요.", `${josa(`$a_3 = ${a2} + ${a1} = ${xs[2]}$`, "이에요/예요")}. 이어서 $a_4$는 $a_3 + a_2$예요.`],
          explain: `앞의 두 항을 더해 가면 ${josa(`$${xs.join(", ")}$`, "이에요/예요")}. 그래서 ${josa(`$a_{${n}} = ${xs[n - 3]} + ${xs[n - 2]} = ${xs[n - 1]}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "reverse",
      title: "첫째항 거꾸로 찾기",
      level: 2,
      make: (r) => {
        const p = r.pick([2, 2, 3]);
        const q = r.nonzero(-4, 4);
        const a1 = r.int(1, 6);
        const n = r.int(4, 5);
        const xs = run(a1, p, q, n);
        need(new Set(xs).size === n && xs.every((x) => x > 0) && xs[n - 1] <= 600);
        const back = range(1, n - 1)
          .reverse()
          .map((k) => `$a_{${k}} = (${xs[k]} ${q < 0 ? "+" : "-"} ${Math.abs(q)}) \\div ${p} = ${xs[k - 1]}$`)
          .join(", ");
        return numeric({
          prompt: `수열 $\\{a_n\\}$은 ${josa(`$${rule(p, q)}$`, "을/를")} 만족해요. $a_{${n}} = ${xs[n - 1]}$일 때, $a_1$의 값을 구하세요.`,
          answer: a1,
          hints: [`끝에서 거꾸로 가요. $${linear([[p, `a_{${n - 1}}`], [q, ""]])} = ${xs[n - 1]}$이면 $a_{${n - 1}}$의 값은 얼마일까요?`, `거꾸로 가는 규칙은 '${josa(Math.abs(q), "을/를")} ${q < 0 ? "더하고" : "빼고"} ${josa(p, "으로/로")} 나누기'예요.`],
          explain: `거꾸로 가는 규칙은 '${josa(Math.abs(q), "을/를")} ${q < 0 ? "더하고" : "빼고"} ${josa(p, "으로/로")} 나누기'예요. ${back} 차례로 구하면 ${josa(`$a_1 = ${a1}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "add-term",
      title: "귀납법에서 더하는 항",
      level: 2,
      make: (r) => {
        const t = r.pick(ADD_TERM);
        return choice(r, {
          prompt: `모든 자연수 $n$에 대하여 $${t.p}$임을 수학적 귀납법으로 증명하려고 해요. $n = k$일 때 성립한다고 가정한 등식의 양변에 무엇을 더하면 좌변이 $n = k + 1$일 때의 좌변이 될까요?`,
          correct: `$${t.add}$`,
          wrong: t.wrong.map((w) => `$${w}$`),
          hints: ["좌변의 마지막 항에 $n = k + 1$을 넣으면 새로 더해지는 항이 보여요.", "$n = k$일 때의 마지막 항을 한 번 더 더하는 것이 아니에요."],
          explain: `$n = k + 1$일 때의 좌변은 $n = k$일 때의 좌변에 **다음 항** 하나가 더 붙은 것이에요. 좌변의 마지막 항에 $n = k + 1$을 넣으면 $${t.add}$ 꼴이니, 이것을 양변에 더하고 우변이 $n = k + 1$일 때의 우변과 같아지는지 확인해요.`,
        });
      },
    },
    {
      id: "domino-break",
      title: "끊긴 도미노",
      level: 2,
      make: (r) => {
        const j = r.int(3, 40);
        return numeric({
          prompt: `명제 $P(n)$에 대하여 $P(1)$이 참임을 확인했어요. 그리고 "$P(k)$가 참이면 $P(k+1)$도 참이다"를 $k = ${j}$일 때만 빼고 모든 자연수 $k$에 대하여 보였어요. 이것만으로 참이라고 확신할 수 있는 것은 $P(1)$부터 $P(m)$까지예요. $m$의 값을 구하세요.`,
          answer: j,
          hints: ["도미노로 생각해요. 첫 도미노를 밀었는데, 한 곳의 간격이 멀어요.", `간격이 먼 곳은 도미노 ${j}번과 ${j + 1}번 사이예요. 몇 번까지 쓰러질까요?`],
          explain: `$P(1)$에서 출발해 $P(2), P(3), \\dots$으로 차례로 이어지다가, $k = ${j}$에서 '$P(${j})$이면 $P(${j + 1})$'을 보이지 못해 끊겨요. 그래서 $P(${j})$까지만 확신할 수 있고 ${josa(`$m = ${j}$`, "이에요/예요")}. $P(${j + 1})$부터는 참인지 알 수 없어요.`,
        });
      },
    },
    {
      id: "start-domino",
      title: "첫 도미노의 자리",
      level: 2,
      make: (r) => {
        const m = r.int(3, 14);
        const low = m - r.int(1, 2);
        const far = m + r.pick([10, 20, 50, 100]);
        const P = (x: number) => `$P(${x})$`;
        return choice(r, {
          prompt: `명제 $P(n)$에 대하여 ${josa(`$P(${m})$`, "이/가")} 참임을 확인했고, $k \\ge ${m}$인 모든 자연수 $k$에 대하여 "$P(k)$가 참이면 $P(k+1)$도 참이다"를 보였어요. 다음 중 참이라고 확신할 수 **없는** 것은?`,
          correct: P(low),
          wrong: [P(m), P(m + 1), P(far), P(m + r.int(2, 6))],
          hints: [`첫 도미노는 ${josa(`$P(${m})$`, "이에요/예요")}. 어느 쪽 도미노들이 쓰러질까요?`, "첫 도미노보다 앞에 있는 도미노는 쓰러지지 않아요."],
          explain: `$P(${m})$에서 출발해 $P(${m + 1}), P(${m + 2}), \\dots$으로 이어지니 $n \\ge ${m}$인 모든 자연수에서 참이에요. 하지만 ${josa(P(low), "은/는")} 첫 도미노보다 앞에 있어서, 이 증명만으로는 참인지 알 수 없어요.`,
        });
      },
    },
    {
      id: "growing-step",
      title: "점점 더 많이 더하는 규칙",
      level: 3,
      make: (r) => {
        const c = r.int(1, 4);
        const a1 = r.int(1, 6);
        const N = r.int(8, 20);
        const xs = [a1];
        for (let n = 1; n < N; n++) xs.push(xs[n - 1] + c * n);
        const ans = xs[N - 1];
        const s = ((N - 1) * N) / 2;
        need(ans === a1 + c * s);
        const cn = c === 1 ? "n" : `${c}n`;
        const ck = c === 1 ? "k" : `${c}k`;
        return numeric({
          prompt: `$a_1 = ${a1}$, $a_{n+1} = a_n + ${cn}$으로 정의된 수열에서 $a_{${N}}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$a_2 = a_1 + ${c === 1 ? "1" : `${c} \\times 1`}$, $a_3 = a_2 + ${c === 1 ? "2" : `${c} \\times 2`}$, …처럼 더하는 수가 점점 커져요.`, `$a_{${N}} = a_1 + \\displaystyle\\sum_{k=1}^{${N - 1}} ${ck}$`],
          explain: `$a_{${N}}$의 값은 $a_1$에 $n = 1$부터 $n = ${N - 1}$까지의 $${cn}$을 모두 더한 값이에요. ${josa(`$a_{${N}} = ${a1} + \\displaystyle\\sum_{k=1}^{${N - 1}} ${ck} = ${a1} + ${c === 1 ? "" : `${c} \\times `}\\frac{${N - 1} \\times ${N}}{2} = ${a1} + ${c * s} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "first-domino",
      title: "첫 도미노 찾기",
      level: 3,
      make: (r) => {
        const kind = r.pick(["2n", "2n", "3n", "sq"]);
        const c = kind === "2n" ? r.int(3, 40) : kind === "3n" ? r.int(4, 80) : r.int(1, 60);
        const lhs = (n: number) => (kind === "3n" ? 3 ** n : 2 ** n);
        const rhs = (n: number) => (kind === "sq" ? n * n + c : c * n);
        const holds = (n: number) => lhs(n) > rhs(n);
        const lastFalse = Math.max(...range(1, 40).filter((n) => !holds(n)));
        const m = lastFalse + 1;
        need(m >= 3 && range(m, 40).every(holds) && !holds(1));
        const base = kind === "3n" ? 3 : 2;
        const right = kind === "sq" ? `n^2 + ${c}` : `${c}n`;
        const rightAt = (n: number) => (kind === "sq" ? `${n}^2 + ${c}` : `${c} \\times ${n}`);
        return numeric({
          prompt: `부등식 ${josa(`$${base}^n > ${right}$`, "은/는")} $n$이 작을 때는 성립하지 않아요. "$n \\ge m$인 모든 자연수 $n$에 대하여 $${base}^n > ${right}$"임을 수학적 귀납법으로 증명하려고 할 때, 첫 도미노로 잡을 수 있는 가장 작은 자연수 $m$의 값을 구하세요.`,
          answer: m,
          hints: ["$n = 1, 2, 3, \\dots$을 차례로 넣어 부등식이 성립하는지 확인해요.", "마지막으로 성립하지 않는 $n$의 바로 다음 수가 첫 도미노예요."],
          explain: `$n = ${lastFalse}$일 때 $${base}^{${lastFalse}} = ${lhs(lastFalse)}$, $${rightAt(lastFalse)} = ${rhs(lastFalse)}$이므로 성립하지 않아요. $n = ${m}$일 때는 $${base}^{${m}} = ${lhs(m)}$, $${rightAt(m)} = ${rhs(m)}$이므로 성립하고, 그 뒤로는 좌변이 ${base}배씩 커져서 계속 성립해요. 그래서 (i)을 $n = ${m}$에서 확인하면 되고 ${josa(`$m = ${m}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
