import type { PracticeSet } from "@/content/types";
import { frac, isPrime, josa, josaOnly, need, num, numeric, range, reduce } from "@/lib/practice";

/** 식으로 구한 값과 하나하나 세어 본 값이 다르면 틀을 잘못 쓴 것이다(버리지 않고 오류를 낸다) */
function same(formula: number, counted: number, where: string): number {
  if (formula !== counted) throw new Error(`m2-probability/${where}: 식 ${formula} ≠ 센 값 ${counted}`);
  return counted;
}
/** 확률 n/d를 기약분수 수식으로 쓰고 조사를 붙인다(분수는 분자로 읽는다) */
const pj = (n: number, d: number, pair: `${string}/${string}` = "이에요/예요") => `$${frac(n, d)}$${josaOnly(reduce(n, d)[0], pair)}`;
/** 약분 전 → 약분 후를 보여 주는 수식 */
const shown = (n: number, d: number) => (reduce(n, d)[1] === d ? `\\frac{${n}}{${d}}` : `\\frac{${n}}{${d}} = ${frac(n, d)}`);
const FRACTION = " 분수로 답하세요.";
const DICE: [number, number][] = range(1, 6).flatMap((x) => range(1, 6).map((y) => [x, y] as [number, number]));
const pairs = (ps: number[][]) => ps.map((p) => `(${p.join(", ")})`).join(", ");
function sequences<T>(items: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return items.flatMap((x) => sequences(items, k - 1).map((rest) => [x, ...rest]));
}
const COLORS = ["빨간", "파란", "노란", "흰", "검은", "초록"];

const set: PracticeSet = {
  conceptId: "m2-probability",
  templates: [
    {
      id: "balls",
      title: "주머니 속의 공",
      level: 1,
      make: (r) => {
        const k = r.pick([2, 2, 3]);
        const colors = r.sample(COLORS, k);
        const counts = colors.map(() => r.int(1, 9));
        const total = counts.reduce((x, y) => x + y, 0);
        need(new Set(counts).size === k && total >= 5);
        const i = r.int(0, k - 1);
        return numeric({
          prompt: `모양과 크기가 같은 ${colors.map((c, j) => `${c} 공 ${counts[j]}개`).join(", ")}가 든 주머니에서 공 한 개를 꺼낼 때, **${colors[i]} 공**이 나올 확률을 구해 보세요.${FRACTION}`,
          answer: counts[i] / total,
          hints: ["먼저 공이 모두 몇 개인지 세어요. 이것이 모든 경우의 수예요.", `${colors[i]} 공의 개수를 전체 공의 개수로 나눠요.`],
          explain: `공은 모두 $${counts.join(" + ")} = ${total}$개이고 그중 ${colors[i]} 공은 ${counts[i]}개예요. 확률은 $${shown(counts[i], total)}$${josaOnly(reduce(counts[i], total)[0], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "cards",
      title: "수 카드 뽑기",
      level: 1,
      make: (r) => {
        const N = r.int(8, 30);
        const k = r.int(2, 7);
        const t = r.int(3, N - 2);
        const v = r.pick([
          { text: `${k}의 배수`, ok: (x: number) => x % k === 0 },
          { text: `${k}의 배수`, ok: (x: number) => x % k === 0 },
          { text: "소수", ok: (x: number) => isPrime(x) },
          { text: `${N}의 약수`, ok: (x: number) => N % x === 0 },
          { text: `${t} 이하의 수`, ok: (x: number) => x <= t },
          { text: `${t}보다 큰 수`, ok: (x: number) => x > t },
        ]);
        const hit = range(1, N).filter(v.ok);
        need(hit.length >= 2 && hit.length <= 12);
        return numeric({
          prompt: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${v.text}**가 나올 확률을 구해 보세요.${FRACTION}`,
          answer: hit.length / N,
          hints: [`모든 경우의 수는 ${N}${josaOnly(N, "이에요/예요")}.`, `${v.text}에 해당하는 카드를 빠짐없이 적어 세어 봐요.`],
          explain: `모든 경우의 수는 ${N}이고, ${v.text}는 ${hit.join(", ")}의 ${hit.length}가지예요. 확률은 $${shown(hit.length, N)}$${josaOnly(reduce(hit.length, N)[0], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "zero-one",
      title: "확률이 0인 사건, 1인 사건",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        need(a !== b);
        const [c1, c2, c3] = r.sample(COLORS, 3);
        const N = r.int(8, 20);
        const over = N + r.int(1, 5);
        const s0 = r.int(13, 15);
        const d0 = r.int(6, 8);
        const k0 = r.int(7, 9);
        const v = r.pick([
          { q: `${c1} 공 ${a}개와 ${c2} 공 ${b}개가 든 주머니에서 공 한 개를 꺼낼 때, **${c3} 공**이 나올 확률`, ans: 0, why: `주머니에 ${c3} 공이 없으니 ${c3} 공이 나오는 경우는 0가지예요.` },
          { q: `${c1} 공 ${a}개와 ${c2} 공 ${b}개가 든 주머니에서 공 한 개를 꺼낼 때, **${c1} 공 또는 ${c2} 공**이 나올 확률`, ans: 1, why: `주머니에는 ${c1} 공과 ${c2} 공뿐이라, ${a + b}가지 경우 모두 이 사건에 해당해요.` },
          { q: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${over} 이상의 수**가 나올 확률`, ans: 0, why: `가장 큰 수가 ${N}이라서 ${over} 이상의 수가 나오는 경우는 0가지예요.` },
          { q: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${over} 미만의 수**가 나올 확률`, ans: 1, why: `카드의 수는 모두 ${N} 이하라서 ${N}가지 경우 모두 ${over} 미만이에요.` },
          { q: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 합이 **${s0}**일 확률`, ans: 0, why: `두 눈의 수의 합은 가장 커도 $6 + 6 = 12$예요. 합이 ${s0}인 경우는 0가지예요.` },
          { q: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 합이 **${s0} 미만**일 확률`, ans: 1, why: `두 눈의 수의 합은 가장 커도 12라서, 36가지 경우 모두 합이 ${s0} 미만이에요.` },
          { q: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 차가 **${d0}**일 확률`, ans: 0, why: `두 눈의 수의 차는 가장 커도 $6 - 1 = 5$예요. 차가 ${d0}인 경우는 0가지예요.` },
          { q: `주사위 한 개를 던질 때, **${k0} 이상의 눈**이 나올 확률`, ans: 0, why: `주사위의 눈은 1부터 6까지라서 ${k0} 이상의 눈이 나오는 경우는 0가지예요.` },
          { q: `주사위 한 개를 던질 때, **${k0} 미만의 눈**이 나올 확률`, ans: 1, why: `주사위의 눈은 1부터 6까지라서 6가지 경우 모두 ${k0} 미만이에요.` },
          { q: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 곱이 **${s0 + 24}보다 클** 확률`, ans: 0, why: `두 눈의 수의 곱은 가장 커도 $6 \\times 6 = 36$이에요. 곱이 ${s0 + 24}보다 큰 경우는 0가지예요.` },
        ]);
        return numeric({
          prompt: `${v.q}을 구해 보세요.`,
          answer: v.ans,
          hints: ["이 사건이 일어나는 경우가 몇 가지인지 세어 봐요.", "절대로 일어나지 않는 사건의 확률은 0, 반드시 일어나는 사건의 확률은 1이에요."],
          explain: `${v.why} ${v.ans === 0 ? "절대로 일어나지 않는 사건의 확률은 0이에요." : "반드시 일어나는 사건의 확률은 1이에요."}`,
        });
      },
    },
    {
      id: "two-dice",
      title: "두 주사위의 확률",
      level: 2,
      make: (r) => {
        const v = r.pick([
          ...range(3, 11).map((s) => ({ text: `합이 **${s}**일`, ok: (x: number, y: number) => x + y === s })),
          ...range(4, 6).map((s) => ({ text: `합이 **${s} 이하**일`, ok: (x: number, y: number) => x + y <= s })),
          ...range(9, 11).map((s) => ({ text: `합이 **${s} 이상**일`, ok: (x: number, y: number) => x + y >= s })),
          ...range(1, 4).map((d) => ({ text: `차가 **${d}**일`, ok: (x: number, y: number) => Math.abs(x - y) === d })),
          ...[4, 6, 12].map((p) => ({ text: `곱이 **${p}**일`, ok: (x: number, y: number) => x * y === p })),
          ...[3, 4, 5].map((k) => ({ text: `합이 **${k}의 배수**일`, ok: (x: number, y: number) => (x + y) % k === 0 })),
          { text: "곱이 **홀수**일", ok: (x: number, y: number) => (x * y) % 2 === 1 },
        ]);
        const hit = DICE.filter(([x, y]) => v.ok(x, y));
        need(hit.length >= 2 && hit.length <= 15);
        return numeric({
          prompt: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 ${v.text} 확률을 구해 보세요.${FRACTION}`,
          answer: hit.length / 36,
          hints: ["모든 경우의 수는 $6 \\times 6 = 36$이에요.", "한 주사위의 눈을 1부터 차례로 키워 가며 조건에 맞는 경우를 빠짐없이 찾아요."],
          explain: `모든 경우의 수는 36이에요. 조건에 맞는 경우는 ${pairs(hit)}의 ${hit.length}가지예요. 확률은 $${shown(hit.length, 36)}$${josaOnly(reduce(hit.length, 36)[0], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "coins",
      title: "동전 여러 개",
      level: 2,
      make: (r) => {
        const m = r.int(2, 4);
        const k = r.int(0, m);
        const face = r.pick(["앞면", "뒷면"]);
        const ch = face === "앞면" ? "앞" : "뒤";
        const all = sequences(["앞", "뒤"], m);
        const hit = all.filter((s) => s.filter((x) => x === ch).length === k);
        const what = k === 0 ? `${face}이 **한 개도 나오지 않을**` : k === m ? `**모두 ${face}**이 나올` : `${face}이 **정확히 ${k}개** 나올`;
        return numeric({
          prompt: `서로 다른 동전 ${m}개를 동시에 던질 때, ${what} 확률을 구해 보세요.${FRACTION}`,
          answer: hit.length / all.length,
          hints: [`모든 경우의 수는 $${Array(m).fill(2).join(" \\times ")} = ${all.length}$${josaOnly(all.length, "이에요/예요")}.`, "(앞, 뒤)와 (뒤, 앞)은 서로 다른 경우예요. 수형도로 빠짐없이 적어 봐요."],
          explain: `모든 경우의 수는 $${Array(m).fill(2).join(" \\times ")} = ${all.length}$${josaOnly(all.length, "이에요/예요")}. 조건에 맞는 경우는 ${pairs(hit as unknown as number[][])}의 ${hit.length}가지예요. 확률은 $${shown(hit.length, all.length)}$${josaOnly(reduce(hit.length, all.length)[0], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "relative-frequency",
      title: "상대도수로 확률 어림하기",
      level: 2,
      make: (r) => {
        const N = r.pick([200, 250, 400, 500, 800, 1000, 2000]);
        const f = r.int(12, 88) / 100;
        const M = Math.round(N * f);
        need(Math.abs(M - N * f) < 1e-9 && f !== 0.5 && (f * 100) % 10 !== 0);
        const c = r.pick([
          { thing: "윷가락 한 개", ev: "평평한 면이 위로", out: "나왔어요", will: "나올" },
          { thing: "병뚜껑 한 개", ev: "뒤집힌 채로", out: "떨어졌어요", will: "떨어질" },
          { thing: "압정 한 개", ev: "뾰족한 끝이 위로", out: "놓였어요", will: "놓일" },
          { thing: "종이컵 한 개", ev: "옆으로 누운 채로", out: "떨어졌어요", will: "떨어질" },
        ]);
        return numeric({
          prompt: `${josa(c.thing, "을/를")} ${num(N)}번 던졌더니 ${c.ev} ${M}번 ${c.out}. 이 실험 결과로 어림하면, ${josa(c.thing, "을/를")} 던질 때 ${c.ev} ${c.will} 확률은 얼마일까요? 소수로 답하세요.`,
          answer: f,
          hints: ["모양이 고르지 않아 '똑같이 일어난다'고 볼 수 없을 때는 상대도수로 확률을 어림해요.", "(상대도수) = (그 사건이 일어난 횟수) ÷ (전체 횟수)예요."],
          explain: `여러 번 되풀이한 실험에서 상대도수가 가까워지는 값이 확률이에요. 상대도수는 $\\frac{${M}}{${N}} = ${num(f)}$이므로 확률을 ${josa(num(f), "으로/로")} 어림할 수 있어요.`,
        });
      },
    },
    {
      id: "reverse-count",
      title: "확률로 개수 구하기",
      level: 2,
      make: (r) => {
        const d = r.int(3, 9);
        const n = r.int(1, d - 1);
        need(reduce(n, d)[1] === d);
        const t = r.int(2, 6);
        const total = d * t;
        const red = n * t;
        const [c1, c2] = r.sample(COLORS, 2);
        const askTotal = r.bool(0.35);
        return numeric({
          prompt: askTotal
            ? `${c1} 공과 ${c2} 공만 든 주머니에 ${c1} 공이 ${red}개 있어요. 이 주머니에서 공 한 개를 꺼낼 때 ${c1} 공이 나올 확률이 ${pj(n, d, "이라면/라면")}, 주머니 속의 공은 모두 몇 개일까요?`
            : `${c1} 공과 ${c2} 공이 모두 ${total}개 든 주머니에서 공 한 개를 꺼낼 때, ${c1} 공이 나올 확률이 ${pj(n, d)}. ${c1} 공은 몇 개일까요?`,
          answer: askTotal ? total : red,
          unit: "개",
          hints: [`(확률) = (${c1} 공의 수) ÷ (전체 공의 수)예요.`, askTotal ? `$\\frac{${red}}{□} = ${frac(n, d)}$이 되는 □를 찾아요.` : `$\\frac{□}{${total}} = ${frac(n, d)}$이 되는 □를 찾아요.`],
          explain: askTotal
            ? `전체 공의 수를 □라고 하면 $\\frac{${red}}{□} = ${frac(n, d)}$예요. 분자가 ${n}의 ${t}배이니 분모도 ${d}의 ${t}배여야 해요. $${d} \\times ${t} = ${total}$(개)예요.`
            : `${c1} 공의 수를 □라고 하면 $\\frac{□}{${total}} = ${frac(n, d)}$예요. 분모가 ${d}의 ${t}배이니 분자도 ${n}의 ${t}배여야 해요. $${n} \\times ${t} = ${red}$(개)예요.`,
        });
      },
    },
    {
      id: "card-number",
      title: "카드로 만든 수의 확률",
      level: 3,
      make: (r) => {
        const n = r.int(4, 6);
        const cards = range(1, n);
        const all = cards.flatMap((x) => cards.filter((y) => y !== x).map((y) => [x, y]));
        const total = same(n * (n - 1), all.length, "card-number-total");
        const t = r.int(2, n - 1);
        const evens = cards.filter((x) => x % 2 === 0);
        const odds = cards.filter((x) => x % 2 === 1);
        const v = r.pick([
          { text: "짝수", ok: (x: number, y: number) => y % 2 === 0, formula: evens.length * (n - 1), why: `짝수가 되려면 일의 자리가 ${evens.join(", ")} 중 하나여야 해요(${evens.length}가지). 그 각각에 대해 십의 자리에는 남은 ${n - 1}장이 올 수 있으니 $${evens.length} \\times ${n - 1} = ${evens.length * (n - 1)}$가지예요.` },
          { text: "홀수", ok: (x: number, y: number) => y % 2 === 1, formula: odds.length * (n - 1), why: `홀수가 되려면 일의 자리가 ${odds.join(", ")} 중 하나여야 해요(${odds.length}가지). 그 각각에 대해 십의 자리에는 남은 ${n - 1}장이 올 수 있으니 $${odds.length} \\times ${n - 1} = ${odds.length * (n - 1)}$가지예요.` },
          { text: `${t}0보다 큰 수`, ok: (x: number) => x >= t, formula: (n - t + 1) * (n - 1), why: `${t}0보다 크려면 십의 자리가 ${t} 이상이어야 해요(${n - t + 1}가지). 그 각각에 대해 일의 자리에는 남은 ${n - 1}장이 올 수 있으니 $${n - t + 1} \\times ${n - 1} = ${(n - t + 1) * (n - 1)}$가지예요.` },
          { text: `${t + 1}0보다 작은 수`, ok: (x: number) => x <= t, formula: t * (n - 1), why: `${t + 1}0보다 작으려면 십의 자리가 ${t} 이하여야 해요(${t}가지). 그 각각에 대해 일의 자리에는 남은 ${n - 1}장이 올 수 있으니 $${t} \\times ${n - 1} = ${t * (n - 1)}$가지예요.` },
        ]);
        const hit = same(v.formula, all.filter(([x, y]) => v.ok(x, y)).length, "card-number");
        need(hit < total);
        return numeric({
          prompt: `${cards.join(", ")}${josaOnly(n, "이/가")} 하나씩 적힌 카드 ${n}장 중에서 서로 다른 2장을 뽑아 두 자리 자연수를 만들 때, 그 수가 **${v.text}**일 확률을 구해 보세요.${FRACTION}`,
          answer: hit / total,
          hints: [`만들 수 있는 두 자리 자연수는 모두 $${n} \\times ${n - 1}$개예요.`, "조건을 정하는 자리(일의 자리 또는 십의 자리)부터 먼저 가짓수를 세어요."],
          explain: `모든 경우의 수는 $${n} \\times ${n - 1} = ${total}$${josaOnly(total, "이에요/예요")}. ${v.why} 확률은 $${shown(hit, total)}$${josaOnly(reduce(hit, total)[0], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "times-as-likely",
      title: "몇 배나 잘 나올까",
      level: 3,
      make: (r) => {
        const count = (s: number) => DICE.filter(([x, y]) => x + y === s).length;
        const a = r.int(2, 12);
        const b = r.int(2, 12);
        const [ca, cb] = [count(a), count(b)];
        need(a !== b && ca > cb && ca % cb === 0);
        return numeric({
          prompt: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 합이 ${a}일 확률은 합이 ${b}일 확률의 몇 배일까요?`,
          answer: ca / cb,
          unit: "배",
          hints: ["합이 같은 경우가 몇 가지씩인지 각각 세어요.", "분모가 36으로 같으니, 경우의 수끼리 견주면 돼요."],
          explain: `합이 ${a}인 경우는 ${pairs(DICE.filter(([x, y]) => x + y === a))}의 ${ca}가지라 확률이 $\\frac{${ca}}{36}$이고, 합이 ${b}인 경우는 ${pairs(DICE.filter(([x, y]) => x + y === b))}의 ${cb}가지라 확률이 $\\frac{${cb}}{36}$이에요. $${ca} \\div ${cb} = ${ca / cb}$이므로 ${ca / cb}배예요.`,
        });
      },
    },
  ],
};
export default set;
